import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
// The site-wide Google Analytics tag posts to these two collect endpoints; a benchmark record
// never goes there, and every other request with a body still counts.
export const siteAnalytics =
  /^https:\/\/(analytics\.google\.com|stats\.g\.doubleclick\.net)\/g\/collect\?v=2&(?:_ng=\d+&)?tid=G-PM5GB63EJ7&/;
export async function checkRegressions(page, url) {
  const active = JSON.parse(readFileSync('src/lib/benchmarks/regression-catalog.json', 'utf8'));
  // The page keeps every record in the browser: no run sends a request with a body.
  const posts = [];
  const countPost = (request) => {
    if (
      request.method() !== 'GET' &&
      request.method() !== 'HEAD' &&
      !siteAnalytics.test(request.url())
    )
      posts.push(`${request.method()} ${request.url()}`);
  };
  page.on('request', countPost);
  // Supply faults in the real nested-worker realm; Chromium does not route its script requests.
  const fault = async (patch) =>
    page.route('**/regression.worker-*.js', async (route) => {
      const response = await route.fetch();
      const bootstrap = `const NativeWorker=Worker;self.Worker=class extends NativeWorker {
      constructor(url,options) {
        const text='import '+JSON.stringify(String(url))+';\\nconst originalFetch=self.fetch.bind(self);self.fetch=(u,o)=>originalFetch(new URL(u,'+${JSON.stringify(JSON.stringify(url))}+'),o);\\n'+${JSON.stringify(patch)};
        super(URL.createObjectURL(new Blob([text],{type:'text/javascript'})),options);
      }
    };\n`;
      await route.fulfill({ response, body: bootstrap + (await response.text()) });
    });
  await page.goto(`${url}/benchmarks/`);
  const root = page.locator('[data-benchmarks]');
  const record = async () => JSON.parse(await root.locator('[data-record]').textContent());
  const run = async () => {
    await root.locator('[data-run]').click();
    await page.waitForFunction(
      () => document.querySelector('[data-benchmarks] [data-stop]').disabled,
      {},
      { timeout: 650000 },
    );
    return record();
  };
  const quick = await run();
  writeFileSync('shots/benchmarks/unified-quick.json', JSON.stringify(quick, null, 2));
  assert.equal(quick.status, 'complete', JSON.stringify(quick.results.at(-1)));
  assert.equal(quick.results.length, 68);
  // A row of a case that a build's compiler refused says so and measures nothing. At this pin
  // both builds (68b57a03 and 42550b11) compile every case, so no row is refused. Name the
  // cases here when a baseline refuses some again.
  const refusedIds = [];
  const refusedRow = (r) => r.build === 'baseline' && refusedIds.includes(r.id);
  assert.equal(quick.results.filter(refusedRow).length, refusedIds.length);
  assert(
    quick.results.every((r) =>
      refusedRow(r)
        ? r.status === 'failed' &&
          r.reason === 'refused' &&
          !r.corruptionDetected &&
          r.checkedValues === 0 &&
          r.wallMs.length === 0
        : r.status === 'passed' &&
          r.corruptionDetected &&
          r.checkedValues > 0 &&
          r.wallMs.length === 3,
    ),
  );
  assert(
    quick.results
      .filter((r) => r.kind === 'compiled' && !refusedRow(r))
      .every((r) => r.gpuSubmissions > 0),
  );
  assert(quick.results.some((r) => r.kind === 'resident' && r.readbackMs.length === 3));
  assert.equal(await root.locator('[data-section]:visible').count(), 4);
  assert.equal(quick.peers[1].runtime.tier, 'webgpu');
  assert.equal(quick.peers[1].runtime.build.revision, null);
  for (const count of [1, 4, 8]) {
    const pair = quick.results.filter((r) => r.id === `fields-${count}`);
    assert.equal(pair.length, 2);
    for (const row of pair) {
      assert.equal(row.checkedValues, row.n * 9);
      const build = active.builds[row.build === 'baseline' ? 0 : 1];
      assert.equal(row.inputBytes, row.n * (build.inputProjection ? count : 8) * 4);
      assert.equal(row.validationMs.length, 3);
      assert.equal(row.packingMs.length, 3);
      assert(row.uploadBytes.every((bytes) => bytes >= row.inputBytes + row.n * 4));
    }
  }
  for (const metric of ['validation', 'packing', 'upload']) {
    await root.locator('[data-metric]').selectOption(metric);
    assert.equal(await root.locator('[data-section="data"] [data-case^="fields-"]').count(), 3);
  }
  await root.locator('[data-metric]').selectOption('wall');
  await root.locator('[data-profile]').selectOption('extended');
  const extended = await run();
  assert.equal(extended.status, 'complete');
  assert.equal(extended.results.length, 204);
  assert.equal(extended.results.filter(refusedRow).length, refusedIds.length * 3);
  assert(
    extended.results.every((r) =>
      refusedRow(r)
        ? r.status === 'failed' && r.reason === 'refused' && r.wallMs.length === 0
        : r.wallMs.length === 15 && r.status === 'passed',
    ),
  );
  writeFileSync('shots/benchmarks/unified-extended.json', JSON.stringify(extended, null, 2));
  await root.locator('[data-profile]').selectOption('quick');
  // Each version worker reports an unsupported adapter instead of zero timings.
  await fault('GPU.prototype.requestAdapter=async()=>null;');
  const unsupported = await run();
  assert.equal(unsupported.status, 'unsupported');
  assert.equal(unsupported.results.length, 0);
  await page.unroute('**/regression.worker-*.js');
  // Artifact bytes are checked before importing a runtime.
  await fault(
    "const fetchArtifact=self.fetch;self.fetch=async(u,o)=>{const r=await fetchArtifact(u,o);return String(u).includes('/benchmarks/artifacts/')?new Response((await r.text())+'/* modified */',{headers:r.headers}):r;};",
  );
  const corrupt = await run();
  assert.equal(corrupt.status, 'failed');
  assert.equal(corrupt.results.length, 0);
  await page.unroute('**/regression.worker-*.js');
  // Timestamp support can be absent without failing application correctness.
  await fault(
    "const has=GPUSupportedFeatures.prototype.has;GPUSupportedFeatures.prototype.has=function(n){return n==='timestamp-query'?false:has.call(this,n)};const extension=WebGL2RenderingContext.prototype.getExtension;WebGL2RenderingContext.prototype.getExtension=function(n){return n==='WEBGL_debug_renderer_info'?null:extension.call(this,n)};",
  );
  const noTiming = await run();
  assert.equal(noTiming.status, 'complete');
  assert(noTiming.results.every((r) => r.gpuNs === null));
  assert.equal(noTiming.metadata.webgl.debugExtension, false);
  assert.equal(noTiming.metadata.webgl.unmaskedRenderer, null);
  await page.unroute('**/regression.worker-*.js');
  // A device without the subgroups extension skips the subgroup cases that either build
  // compiled as unsupported and still completes; the one case that needs no extension runs on
  // both builds.
  await fault(
    "const hasFeature=GPUSupportedFeatures.prototype.has;GPUSupportedFeatures.prototype.has=function(n){return n==='subgroups'?false:hasFeature.call(this,n)};const listFeatures=GPUSupportedFeatures.prototype[Symbol.iterator];GPUSupportedFeatures.prototype[Symbol.iterator]=function*(){for(const f of listFeatures.call(this))if(f!=='subgroups')yield f;};",
  );
  const noSubgroups = await run();
  assert.equal(noSubgroups.status, 'complete');
  assert.equal(noSubgroups.results.length, 68);
  assert.equal(noSubgroups.metadata.subgroups, null);
  assert.equal(
    await root.locator('[data-subgroups]').textContent(),
    'The adapter has no subgroups extension. The subgroup cases are skipped.',
  );
  const skipped = noSubgroups.results.filter((r) => r.reason === 'unsupported');
  assert.equal(skipped.length, 6);
  assert(skipped.every((r) => r.status === 'failed' && r.wallMs.length === 0));
  assert.deepEqual([...new Set(skipped.map((r) => r.build))].sort(), ['baseline', 'candidate']);
  assert.equal(noSubgroups.results.filter((r) => r.reason === 'refused').length, refusedIds.length);
  assert.deepEqual([...new Set(skipped.map((r) => r.id))].sort(), [
    'atomics-bins-1-subgroup',
    'reduction-subgroup',
    'reduction-subgroup-levels',
  ]);
  assert(
    noSubgroups.results
      .filter((r) => r.id === 'atomics-bins-1-workgroup')
      .every((r) => r.status === 'passed'),
  );
  await page.unroute('**/regression.worker-*.js');
  // A corrupt GPU program fails the run, and the record names the failed check.
  await fault(
    "const create=GPUDevice.prototype.createShaderModule;GPUDevice.prototype.createShaderModule=function(d){return create.call(this,{...d,code:d.code.replaceAll('out[i] = src[i].f0;','out[i] = src[i].f0 + 1.0;')});};",
  );
  const wrong = await run();
  assert.equal(wrong.status, 'failed');
  assert(wrong.results.some((r) => r.status === 'failed' && r.reason === 'validation'));
  await page.unroute('**/regression.worker-*.js');
  await root.locator('[data-profile]').selectOption('extended');
  await root.locator('[data-run]').click();
  await page.waitForFunction(
    () => document.querySelector('[data-benchmarks] [data-progress]').value > 0,
  );
  await root.locator('[data-stop]').click();
  const partial = await record();
  assert.equal(partial.status, 'cancelled');
  assert(partial.results.length > 0 && partial.results.length < 204);
  assert.equal(partial.results.length % 2, 0);
  assert.deepEqual(posts, [], 'requests that are not GET or HEAD:');
  page.off('request', countPost);
  console.log(
    'unified benchmarks: actual GPU, host calls, resident chains, integrity, absent timings, cancellation and no outgoing record passed',
  );
}
