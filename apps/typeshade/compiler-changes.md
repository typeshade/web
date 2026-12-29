# Compiler changes this site has handled

A change to the compiler that alters what this site shows is agreed first as a proposal in the
compiler's `changes/` directory (the compiler's `changes/README.md` explains the process). Each
proposal lists, under `downstream`, the work it will owe this repository.

When a pull request moves the compiler pin (`vendor/shader-dsl`) past a proposal that names
`typeshade.github.io`, `scripts/downstream-impact.ts` fails the pull request until the proposal's
work is done on that branch and its id is recorded below. Record one list item per proposal: the
id first, then the pull request that did the work.

- 0001: a `for` loop takes a runtime bound and `while` is an open loop: the constructs page,
  the TS8006 and TS8007 copy and the TS8006 example, handled in #60.
- 0005: an array's `map`, `forEach`, `some`, `every` and `reduce` compile: the control-flow page's
  loop copy and its item on array methods (en and ko), and the array-methods example in the
  gallery, the Playground picker, the stills and the Korean blurbs, handled in #77.
- 0006: a storage binding's access mode is its second type argument: every
  `declare let x: storage<T>` the site shows, the resources page's access table and its copy,
  the uniform refusal line in both locales, the other copy that tied `let` to a writable binding, and the
  target-mapping type probes, handled in #77.
- 0007: a `switch` case body that would fall through is refused (`TS8017`), and the vector types
  are interfaces whose members include the swizzles: the control-flow page's switch row and the
  from-WGSL statements note in both locales, and the language reference, which reads an
  interface and folds its swizzles into one line, handled in #82.
- 0011: WGSL's `matCxRf` aliases are types and constructors: the nine names join the language
  reference's constructors family, handled in #83.
- 0012: a `"use typeshade"` directive after another statement is `TS8069`: its error-code page
  with a trigger and a fix, and the `TS8001` line, which now means no directive at all, in both
  locales, handled in #83.
- 0014: `console` calls reach the host from WebGPU under `console: 'gpu'`: the Playground's
  Console tab fed by the CPU run's sink and by the WebGPU run's decoded console buffer (and the
  f32 rounding the CPU run's storage inputs were missing), the `gpu-console` example in the
  gallery, the picker and the Korean blurbs, a `TS8071` page compiled with the option, a Console
  category in the API reference, and glossary terms kept apart from the driver log, handled in
  #83.
- 0009: ordinary TypeScript can import callable `.shade.ts` exports through the generated host view; the site-facing host-import copy and documentation are updated in #89.
- 0019: the Playground Console pane supports `console.table` events and the related method copy/checks are updated in #89.
- 0020: the class-builder documentation follows the compiler's `this`-parameter spelling in #89.
- 0008: a diagnostic says what the program is: the `TS8012` example goes, since its trigger is
  `TS8022` now, and its page says the number is retired, as `TS8011`'s does, once the registry
  reads "8011 and 8012 are retired"; no copy quoted a message with `struct:`, `vec3<f32>` or
  the `new` sentences, and the error-code pages compile their triggers at the pin, handled in
  #97.
- 0022: a shader file imports another: the `TS8004` page's fix imports the function from the
  file that declares it, a new `TS8072` page with a trigger and a fix, each showing the file it
  imports, in both locales; the copy that called a file a compilation unit or the whole
  program; the gallery's build-time compile and the Playground's language worker read an
  import through `readDocument`, and the toolbar names the file an example imports; the
  language service page names `readDocument` and `resolveImport`; the `imported-noise` example
  in the gallery, the picker and the Korean blurbs; and the Korean guide's two new sections,
  handled in #97.
- 0016: a host file calls a `@compute` entry and draws a full-screen `@fragment` entry, so the
  import the site held back is shown with its GPU call: the WebGPU and WebGL2 concept page's
  lead, ownership table and runtime section, and a new section on importing a module; the
  familiar-concepts row on Web APIs and the paragraph on where WebGPU fits; a front-page row for
  the host call; and the quick start's host section, which compiles the file today and imports
  it from 0.1.0 (the Vite plugin, the two `tsconfig.json` lines, `tshc sync` in `prepare`, and a
  host file that draws `hello.shade.ts`), in both locales, handled in #104.
- 0023: the command is `tshc`: the Korean translation of the guide section The CPU oracle, read
  again at the pin, and the quick start's import setup, which runs `tshc sync`, handled in #104.
- 0013: a loop that runs as a kernel: the control-flow page gains the kernel function, the
  proof's rules in one paragraph and the `TS8070` warning (en and ko); the WebGPU and WebGL2
  concept page's runtime copy gains the tiers, `configure({ prefer })` and `Resident`; the four
  loop examples, their gallery group, picker rows, Korean blurbs and the API reference's Runtime
  category came with #97, handled in #113.
- 0024: a shader module imports a package's by the package's name: the language service page's
  paragraph on imports (en and ko) names packages and the `package.json` reads; the Korean guide
  section The CPU oracle translated again from the pinned AUTHORING.md; the `TS8072` page reads
  the registry's sentences; the Playground has no `node_modules`, so it needs nothing, handled in
  #113.
- 0026: an example drawn in several passes: `src/lib/shader-runtime.ts` draws a pass list into
  canvas-sized `rgba16float` textures on WebGPU and WebGL2 (`RGBA8` where WebGL2 cannot render
  to floats, which the Playground's note says), two a pass, so a reader gets this frame's output
  of an earlier pass and the frame before's of itself or a later one; the live-shader contract
  gains `frame` and `timeDelta`, restated in DESIGN.md; the Playground draws a workspace file as
  a pass from the Pass toggle on its tab, opens an example's passes on, shows a texture named
  like a pass as its output in the bindings panel, shows a pass's own emit on its tab, carries
  the graph in the link and clears it on Restart; the CPU oracle draws the passes in order at
  frame 0; separable-blur and feedback-trail join the gallery, the picker, the Korean titles
  and lines and the stills (a still of a program with passes is the frame after a second of
  them); check-playground opens both on every engine, handled in #117.
- 0027: WebGL2 gives WGSL's answer for integer division, remainder and shift, and for a float's
  conversion to an integer: the Korean guide's values-and-mutation section says a float converts
  the same way on every target, through `_f2i` and `_f2u` on GLSL (Rule 11.12); no page shows
  GLSL's spelling of an integer operator, handled in #124.
- 0031: value parameters can be reassigned without changing the caller's value: the functions
  copy and a compiled parameter reassignment row (en and ko), and the TS8018 trigger now
  demonstrates a write to a temporary component, handled in #132.
- 0032: legal TypeScript variable and parameter names are escaped for a shader backend: the
  functions scope guidance (en and ko) follows surface section 62, while the TS8068 struct-field
  trigger keeps the remaining interface naming restriction, handled in #132.
- 0035: fieldless classes can be constructed and have methods: the class boundary copy and a
  compiled method-only class row (en and ko) explain the empty host object and internal GPU
  storage footprint. The TS8010 missing-field and TS8035 static-block examples still describe
  their remaining refusals, handled in #132.
- 0036: a direct declared nongeneric function argument can determine an integer-written local's
  scalar type: the integer-literal mapping row and its en/ko guidance describe integer demand,
  conflicting demands and the unchanged f32 default. Playground diagnostic regressions cover
  inference and disagreement, handled in #132.
- 0025: the WebGPU render and compute runners load compiled manifests into the public program
  runtime and bind resources by name, while the site keeps its WebGL2 path. Build-time,
  edited live and Playground payloads carry their manifests. Frame and pixel console captures
  use the runtime sink and keep source events; the API reference includes `typeshade/emit`
  and `repack` beside the runtime pages and concept guidance introduced in #125, handled in #132.
- 0028: render overrides use `RenderState.constants` and compute overrides use the pipeline's
  `constants`; console captures read dropped-call counts from `Frame.submit()`. Playground
  manifests are packed under the reader's emit options. English and Korean program-loading
  guidance explains overrides, console counts and the optional load-time emitter; focused
  regressions and browser probes check the migrated execution, handled in #132.
- 0037: integer-written locals take concrete declared demands from constructors, methods,
  typed initializers and simple assignments. The compiled mapping and English/Korean numeric
  guidance explain the contexts and unchanged conflict/default policy. Compiler/editor tests
  check constructor and method calls, assignment and hover agreement.
- 0038: a derived material may supply a proved read-only, dispatch-equivalent base view.
  The compiled class mapping and English/Korean class guidance explain accepted views and
  remaining override, receiver-write and alias-mutation limits. Compiler/editor fixtures
  accept the material view and retain the unsafe-override diagnostic.
- 0039: parameters and body locals may shadow module values while closures resolve the
  nearest declaration. The compiled function mapping and English/Korean scope guidance explain
  lexical shadowing and same-scope duplicate errors; focused fixtures check both behaviors.
- 0040: a parameter declared `Ref<T>` names the caller's variable, passed as `ref(x)`: the
  functions guide's parameters section and its sample, the reference-parameter and alias
  cards on the TypeScript mapping page with the WGSL they emit and the `TS8074` refusal, the
  parameter-reassignment card, the Korean translation of the authoring guide's new section,
  the glossary row, `ref` in the language reference, and the reference-parameters example in
  the gallery, the Playground picker, the stills and the Korean blurbs. The third amendment
  replaces that spelling with the parameter decorators `@inout` and `@out` and an unmarked
  argument: the functions guide's parameters section and its sample (`swap`, `add` with `@out`
  into a `let` with no value) and a local function that reads and writes a qualified parameter
  around it, in both locales; the `@inout` card, a new `@out` card and the
  alias card on the TypeScript mapping page; the parameter-reassignment card; the set of
  attributes on the types page; the Korean translation of the authoring guide's section,
  translated again from the pinned AUTHORING.md; the glossary rows (되돌려 쓰는 매개변수,
  한정자, 참조); `ref` gone from the language reference, where `inout` and `out` join the
  attributes; and the example's Korean title and blurb. The example's still is kept: the program
  computes the same colours as before. The fourth amendment removes `@in`: no page offers it, and
  the Korean authoring guide says, as the English does, that there is none. The Playground's
  hover is the language service's and needs no site change; the compiler delivers no inlay hint,
  so the Playground shows none. Handled in #145.
- 0043: a read of a local before it is assigned on every path is refused as `TS8075`, and GLSL
  ES 3.00 starts a local with no initializer at zero: the local `let` card on the TypeScript
  mapping page and the `var` note on the WGSL mapping page, which said WGSL zeroes the value
  and GLSL leaves it undefined, in both locales; a refused read-before-assignment card on the
  TypeScript mapping page; and the `TS8075` page in the error-code reference, with a trigger
  and a fix compiled at the pin, handled in #145.
- 0044: `bitcast` takes a vector, one neutral id per width (`bitcastVec2U32` to
  `bitcastVec4F32`): `src/lib/builtin-table.ts` gives each a category (`casts`) and an arity of 1;
  the builtins page, the language reference's `bitcast` entry and the packing-bitcast example
  read the rest from the pin, handled in the pull request that pins the compiler at fd39ba3.
- 0045: a NaN or subnormal `f32` word has no portable `bitcast`: the reference page for
  `bitcast` reads the new sentence from the compiler's JSDoc, with no change here, handled in
  the same pull request.
- 0046: a GLSL storage struct array with an integer field is an R32UI data texture, and
  `BindEntry` gains `glslDataTexture`: the API reference reads the field from its JSDoc; the
  Korean guide's `layouts-and-resources` section is translated again for the changed Storage
  buffers paragraph (and for the `"use typeshade"` uniform and storage blocks of typeshade#481),
  handled in the same pull request.
- 0047: `array<T, N>()` is the zero value of a fixed-size array: the language reference's `array`
  entry reads the new hover sentence from `FUNCTION_DOCS`, and the `packing-bitcast` example page
  reads the new line from the example, with no change of their own, handled in the pull request
  that pins the compiler at 596c805.
- 0054: the program runtime executes supported `@compute` entries on WebGL2 through
  GLSL ES 3.00 passes, transform feedback and data textures. The WebGPU and WebGL2 concept
  page, target comparison, quick start, first-page host row and Playground's compute-only
  note now distinguish native compute from lowered compute. Existing render stills remain
  keyed to their renderable examples; the pinned compiler carries the emitted WGSL and GLSL
  golden files. The WebGL2 compute runner and its numeric checks remain in the compiler.
- 0030: the program runtime's `Program`, `ComputePipeline` and `RenderPipeline`
  expose binding types per entry. The API reference reads these types from the pinned
  compiler; the host examples already pass bindings by their declared names and need
  no copied type definitions. Reviewed in #130.
- 0053: the runtime's `Geometry` accepts resident vertex and index data without repeated
  uploads. The API reference reads its definition and JSDoc from the pinned compiler.
  The site's existing examples do not use that resource form. Reviewed in #130.
- 0057: named `override<u32>` values can set `@compute` dimensions and a workgroup array's
  outer length. The shader stages, resources and WGSL mapping pages show the syntax; host
  TypeScript selects values through `program.compute(..., { constants })` and reads the
  resolved `workgroupShape`. The new compiler example appears in the compute gallery and
  Playground picker. Pinned at compiler commit `b0e489b3a3991278973916933a991e807e00318d`;
  handled in #154.
- 0060: the package root no longer exports the IR builder (Rule 11.19), which stays at
  `typeshade/core/ir`. `src/lib/language-reference.ts` and `src/lib/target-mapping.ts` import
  `WGSL_BUILTIN_NAMES` and `WGSL_BUILTIN_TYPES` from `typeshade/core/ir`; the API reference
  reads `typeshade/core/ir` as an entry point, so a builder name's page imports it from there
  and no page lists it under `typeshade`. AUTHORING.md teaches `"use typeshade"` alone: the
  section Raw statements is gone, and `/guide/internals/raw-statements/` and
  `/guide/authoring/raw-statements/` (and their Korean twins) redirect to the reference page of
  `rawStmt` (`src/lib/retired-guide-sections.mjs`); its Korean translation is removed. No page
  of the site linked to a renamed or removed heading of the guide. The front page, the quick
  start, the examples page, the example pages, the Playground picker and the stills already
  show only `"use typeshade"` files. The Korean guide sections the rewrite leaves stale are
  shown in English until they are translated again from the pinned AUTHORING.md, in a pull
  request of their own. Handled in the pull request that pins the compiler at 48e3951.
- 0061: the host examples. The examples page gains a group, Host examples, after the
  `.shade.ts` groups, which reads `hostExamples` from the pinned compiler; each host example
  has a page at `/guide/examples/<id>/` in English and Korean that shows the module and its
  `host.ts` under two tabs, and the tiers its host runs on (`src/lib/host-example-pages.ts`,
  `src/components/pages/HostExamplePage.astro`). The Korean dictionary carries each title, line
  and paragraph. The pages run no host: the live run of `host-draw` and `host-program` needs the
  Vite plugin's generated module and `typeshade/runtime` in the page, which the site's canvas
  does not load, and is left for a later pull request. Handled in the pull request that pins
  the compiler at 48e3951.
- 0058: a host fuses a chain of kernel calls with `fuse` from `typeshade/fuse`: the
  control-flow page's kernel-function paragraph (en and ko) names the fuse scope, the option
  `typeshade({ fuse: true })` and the report; the WebGPU concept page's load-time emitter
  paragraph names `typeshade/fuse` beside the emitter; the API reference reads `typeshade/fuse`
  (`fuse`, `FuseReport`, `FuseScope`); the Korean guide gains the new subsection of the CPU
  oracle section, and the Korean blurb of `loop-fuse` follows its fifth function, `total`. The
  gallery, the Playground picker and the stills gained `loop-fuse` in the pull request that
  pinned the compiler at 48e3951. Handled in the pull request that pins the compiler at
  c89f6b2.
- 0062: `hostFace` is public from `typeshade/language-service`: the API reference reads
  `hostFace`, `HostFace`, `HostFaceOptions` and `HostExport` from that entry point, handled in
  the pull request that pins the compiler at c89f6b2. The Playground had no deep import of
  `src/compiler/ts/host-face.ts` to replace: its language worker computed no host face until
  the editable `host.ts` tab, which imports `hostFace` from the subpath's entry
  (`src/language-service/index.ts`) to type-check and run `host.ts`, handled in the pull
  request that adds that tab.
- 0063: a builtin's scalar overload returns `ScalarOf<P0, …>` in place of the inlined chain
  over the brand symbols, so the Syntax frame of 49 function pages prints a short signature.
  `isHandle` in `src/lib/language-reference.ts` now takes a brand tag only in key position
  (`[textureTag]`) for an opaque handle, so `ScalarOf`, which reads the tags in a condition,
  is listed beside `Numeric` under the types the ambient file declares for its own use.
  Handled in the pull request that pins the compiler at the merge of typeshade/typeshade#625.
- 0069: an entry call in a `fuse` body is recorded and runs as a group of its own: the Korean
  API entry of `fuse` is translated again from the pinned JSDoc, the control-flow page's new
  section on a chain of calls says so in both locales, and the Korean guide section The CPU
  oracle is translated again for it; the site has no page that copies §67 or §71 whole, and a
  tiled-matmul page waits for the compiler's decision Q7. Handled in #212, which pins the
  compiler at 91df8e2.
- 0071: the device owner: the WebGPU concept page gains a paragraph on `createDevice()` with
  `device.array()`, `device.fuse()` and one owner for each `Resident` (en and ko), the
  control-flow page's chain-of-calls section gains `device.array()`, `device.fuse()`,
  `device.release()`, and `FuseReport` and `mergeReports` on `typeshade/runtime` (Amendment 2),
  and the API reference files `src/runtime/device.ts`, `src/core/fuse-report.ts`,
  `src/core/host-entry.ts` and `src/runtime/chunk.ts` under Runtime, with a Korean entry for each
  new export. Handled in #212.
- 0072: the common modules: a guide page each for `typeshade/algorithms` and `typeshade/random`
  (`/guide/language/algorithms/`, `/guide/language/random/`, en and ko) teaches the host face
  inside and outside `fuse` and the device face, and the control-flow page links both; the API
  reference does not read the two subpaths, since their host faces export `add`, `abs`, `sqrt`
  and other names that `typeshade/core/ir` exports as other declarations and the reference has
  one page for each name, which stays open until the reference gives a page to a name under each
  entry point. Handled in #212.
- 0073: the flavor of the emulated double at run time: the Korean API entries of `configure`,
  `createDevice` and `recommendFp64Flavor` are translated from the pinned JSDoc, the examples
  page's emulated-double section gains a paragraph on `createDevice({ fp64Flavor })`,
  `configure({ fp64Flavor })` and `recommendFp64Flavor` (en and ko), and the WebGPU concept
  page's device-owner paragraph names the option. Handled in #212.
- 0074: the time budget: the Korean API entries of `createDevice`, `Device`, `DeviceOptions`,
  `FuseReport` and `ChunkRate` are translated from the pinned JSDoc, and the control-flow page's
  chain-of-calls section and the WebGPU concept page's device-owner paragraph gain
  `timeBudgetMs`, `chunkSize`, `fuse(body, { chunk })` and `chunkRates` (en and ko). Handled in
  #212.
- 0075: the indirect workgroup count: the WebGPU concept page's import paragraph gains
  `{ indirect, offset }` (§67), and the control-flow page's chain-of-calls section gains the
  indirect count and the group's `indirect: true` (§65 and §71), in both locales; the Korean API
  entry of `FuseReport` is translated from the pinned JSDoc. Handled in #212.
- 0078: `push` in a kernel function's loop: the control-flow page, which carries the
  kernel-function and the array-methods copy, gains `out.push(v)`, its order, the capacity of the
  host array and `out.length` after the loop with a sample, says that a loop that pushes runs as
  a group of its own in a `fuse` plan, and lists `kernel-push` beside the other kernel examples in
  the gallery, the Playground picker and the Korean titles and lines (en and ko). Handled in #212.
- 0079: an array's methods on a kernel function's array: the control-flow page's loop list and
  boundary list name the six new methods, and its new section gives the methods on a kernel
  function's array, what runs on the GPU and the tree order of a floating-point `reduce` with a
  sample, and lists `kernel-array-methods` in the gallery, the Playground picker and the Korean
  titles and lines (en and ko). Handled in #212.

- 0080, this pull request: collection loops now describe WebGPU execution, the CPU fallback and the WebGL2 refusal. The host example translation covers lookups.
- 0081, this pull request: pin `91df8e2` moves to `94203d3c` (typeshade/typeshade#733). English and Korean pages teach key types, dense numeric Records and the host contract. The TypeScript string row links to the key page, and collection copy explains string conversions. The registered host example has both translations. D1 remains open upstream.
- 0082, #205: pin `85b803f9` includes the first private input projection from compiler #738. English and Korean control-flow guidance describes eligibility, full logical validation and layout fallbacks. The unified benchmark adds actual one/four/eight-field host calls, separate validation/packing probes, input/upload bytes and device intervals. Controlled physical-device evidence remains pending upstream.
- 0083, #205: pin `85b803f9` includes runtime information from compiler #736, merged as `72049d09`. The generated API reference has all new exports and translated JSDoc. English and Korean host guidance explains immutable snapshots and nullable provenance. The benchmark uses its candidate owner's `Device.info`, retaining independent adapter/WebGL observations and compiler/artifact/workload hashes. Source archives truthfully report `revision: null`.

- 0084: pin `3b40e065e17fd4d6929d4c30ab45656da73f0fcd` includes
  typeshade/typeshade#743 and its completed `host-compute` example. The English and Korean
  WebGPU concept, shader-stage and control-flow pages explain the optional `{ constants }`
  argument, authored defaults, dispatch counts, normalized pipeline caches, owner-selected fp64,
  selected report shapes and CPU/WebGL2 limits. All three changed authoring-guide sections are
  translated again; the gallery shows the executed default, direct and planned calls in both
  locales. Rule fingerprints record review against the pinned contracts. The pin also includes
  typeshade/typeshade#742's merged fp64 workgroup-array correctness fix. PR #743 awaits merge;
  this site change depends on it and does not claim deployment or native GPU performance.
  On 2026-10-22 UTC the assistant validated the preceding `c5fd951c` pin on Node 24.19.0 / Bun 1.4.4: the complete
  build (2,514 generated pages), host/Worker typechecks, all 15 Korean guide translations,
  25 shader samples, all 515 Korean API entries, 90 regression tests and the built reference
  notes passed. Formatting, compiler impact, IfChange, SEO and Worker-route checks passed.
  The Playground browser check also executes `runSpecialized()` and compares both direct
  and planned outputs; its result is recorded in the pull request.
  The versioned comparison catalog was regenerated and reproduced with Bun 1.4.3 for
  `94203d3c` against `c5fd951c`, retaining all prior catalogs and runtime artifacts. Workload
  and measurement identities did not change; `docs/benchmark-regressions.md` records the pin.

  On 2026-10-23 UTC, this branch integrates site main `6f2985d` (#205). The current pin retains
  0082 input projection and 0083 runtime information alongside 0084. English/Korean host guidance,
  all runtime-information API translations and actual projection benchmarks remain present.
  The current comparison advances `85b803f9` to `3b40e065` with the unchanged `applications-3`
  workload and `unified-2` instrument from main. All five previously committed comparison
  catalogs and their artifacts remain. The new catalog is reproducible with Bun 1.4.3;
  integration checks and production deployment are recorded in PR #218.

  The integrated browser run exposed a collector assumption that every baseline held the full
  input layout. The generator now records each exact build's projection capability; record
  validation and real-browser assertions use it. Tests retain the older full-input baseline,
  accept already projected baselines and reject incorrect input sizes. All prior catalogs
  remain immutable. This correction changes validation provenance without changing the workload.

- 0085 (partial): pin `eb5c3378` includes automatic fp64 selection, mutually exclusive
  device-source types, ordinary-call owner inference and automatic loading for `device.fuse()`.
  English and Korean runtime, control-flow and fp64 guidance describe those delivered behaviors.
  Fusion facts still require `fuse: true`, which still disables ordinary-call input projection.
  Default fusion facts, projection separation, instance-local capability options, `tshc init` and
  retained console variants are not included in this pin. Existing explicit setup and console
  repacking guidance remains applicable. Existing benchmark cohorts and their provenance remain unchanged.
- 0086: pin `eb5c3378` supports function-local fixed-array and homogeneous-tuple binding
  patterns. English and Korean TypeScript and array guidance describes omissions, nesting,
  value copies, literal inference and unsupported forms. The compiled destructuring example
  now includes an omitted array position. Playground examples remain sourced directly from
  the compiler; its diagnostic fixtures contained no blanket array-pattern refusal to replace.
  Integration and browser validation are recorded in this pin pull request.
- 0088: pin `a21f7024` carries `T | undefined`, the optional value. The types page's boundary
  and the from-TypeScript rows describe the positions that hold one and the ones that refuse it,
  the TS8003 line names the un-narrowed read, the `optional-values` example joins the values
  group, and the `optionalMember` row of the from-TypeScript table is accepted, with its copy in
  both locales. Handled in this pin's pull request.
- 0093: pin `a21f7024` lets a struct field, an array element and an optional parameter `x?: T`
  hold an optional value in function scope. The TS8020 program is the required-after-optional
  shape the compiler still refuses, the `optional-fields` example joins the values group, and
  the types page's boundary names the positions. Handled in this pin's pull request.
- 0096: pin `a21f7024`: the kernel-function paragraph of the control-flow page says, in both
  locales, what the idle lanes of a dispatch's last workgroup do and that the results do not
  change. Handled in this pin's pull request.
- 0097: pin `a21f7024`: the ternary sentences of the control-flow page, the from-TypeScript
  control-flow row and the WGSL mapping row say, in both locales, that a costly arm is lowered to
  an `if` and a cheap one stays `select`. Handled in this pin's pull request.

- 0098: this pin adds null-only and three-state optional values. The types, functions and
  from-TypeScript guides describe classes, members, accessors, callbacks, generics,
  initialization and refused boundaries in both languages. The Korean authoring section
  follows the new source. TS8003 has a nullable-read trigger and a loose-null-check repair;
  generated diagnostic sites and replacement pairs come from the compiler. The `null-values`
  example joins the values group with Korean copy. `check-null-values.mjs` exercises its
  Playground rendering and nullable diagnostics in both locales and GPU backends.
- 0099: the optional-result guide describes bare return and fall-through. Null-only results
  produce null; results admitting undefined produce undefined. Plain-valued bare returns
  remain TS8021, including the error reference's existing trigger and repair.
- 0103: a method reads its object in place when the receiver is a place. The classes page's
  struct lesson (en and ko) says `r.at(t)` calls `Ray_at(&r, t)` for a `let` receiver and
  `Ray_at(r, t)` for a `const` one (Rule 8.28); the lowering rows that pick `Ray_at` and `hit`
  read the pinned emit. Handled in #14.
- 0106: a swizzle of distinct components is an assignment target. The WGSL-versus-GLSL page's
  swizzle paragraph (en and ko) says the compiler writes each destination component in turn and
  that only a repeated component is `TS8018`; the error reference's `TS8018` example is a write
  through a temporary, not a swizzle. Handled in #14.
- 0109: an exported class is a value of the host face. The page that copied the §64 table no
  longer carries a struct-as-interface row at this pin; the classes page's boundary list and the
  fieldless-class lowering row (en and ko) say a result is an instance of the class when the
  module exports it (Rule 8.21). Handled in #14.
- 0110: a class is its struct and its functions. The classes page (§26), the kernel-function
  paragraph (§65) and the fuse paragraph (§71), in both languages, carry Rule 8.29's paragraph
  and the sentence on a changing method called on an element. Handled in #14.
- 0117: the subgroup built-in functions and `subgroup_id`/`num_subgroups`. The language
  reference reads the 21 functions and the two values from the compiler's tables at the pin, in
  a `subgroups` family of the builtins page (en and ko); the Korean sections `capabilities-extensions`
  and `diagnostics` are translated again from the pinned `AUTHORING.md`; the `subgroup-reduce`
  example joins the compute group, the Playground picker and the stills' no-GLSL list with its
  Korean title and description; the three new exports are translated. Handled in #14. The
  unified benchmark's four fixed WGSL cases become TypeShade source in #22, which waits on this pin.
- 0107: a function's numerical contract, `numerics([...], f)` and a stage call's `numerics`
  option. The language reference lists `numerics` with the stage calls (en and ko), read from
  the compiler's `STAGE_CALL_DOCS`; `TS8078` has an error-code page with a trigger (an unknown
  class) and a fix; the pages generated from Rules 6.7 and 11.22 were read against the rules at
  the pin; the export that typed the class list and the `numerics` member of `FuncDecl` are
  translated (change 0131 removes both). Handled in
  #25.
- 0108: a host view carries the author's JSDoc. No page of this site copies the host-view
  listing of surface §64; the quick start's host setup (en and ko) says that a view carries the
  comment written above each export. Handled in #25.
- 0111: an entry and its inputs and outputs in plain TypeScript. Every `"use typeshade"`
  program the site holds (guide and concept samples, error-code triggers and fixes, mapping
  snippets, Playground starters, the live-shader prelude, the front page) is rewritten with the
  compiler's `migrateSource`; the copy in both dictionaries names stage calls and attribute
  types; the language reference gains a Stage calls family and reads the attribute types; the
  Korean guide sections the new `AUTHORING.md` changed are translated again. typeplot v0.2.1's
  shader files are read through the same codemod until a typeplot release writes the new form
  (`src/lib/typeplot-shaders.ts`). Handled in #25.
- 0112: one spelling. `Math.pow` replaces `pow` in the TS8003 line, the TS8004 line names a
  removed builtin and Rule 9.9 (en and ko); the function demos, lessons and stills of `log10`,
  `log1p`, `expm1`, `cbrt` and `hypot`, and the operation lessons of `arrayLength`, `none` and
  `sum`, go with their reference pages; the reference note on `pow` is retired with its entry
  (open: a note for `Math.pow` and `**`); typeplot's `pow` calls are read as `**` by
  `src/lib/typeplot-shaders.ts`. Handled in #25.
- 0116: the host type family. The 48 host types of `typeshade/runtime` are API reference pages in
  the Runtime category, with Korean translations, and a name two entry points give to two
  declarations (`f32` of the IR builder and of the runtime) gets a page for each; no page copies
  the §64 host values table, and the quick start (en and ko) says that a view spells each type
  with the shader's own name. Handled in #25.
- 0118: each fuse group names its tier. The control-flow page's fuse report paragraph (en and
  ko) says each group names its `tier` and why it ran on a later tier than the plan's, and the
  `FuseReport` reference and its Korean translation read the new field. Handled in #25.
- 0119: pin `34cea187`: a kernel function's integer reduction folds inside a subgroup as a variant
  the runtime selects. The regression catalog compiles its 26 cases at `e30bbe57` and at
  `34cea187`; `DeviceInfo.subgroups` and `DeviceStatistics.variants` are translated. Open: the
  benchmark record does not name the variant each row ran, and the method copy does not explain
  the comparison. Handled in #52.
- 0120: pin `34cea187`: accepted, and its Amendment A2 moves every obligation to 0138. Nothing is
  done under this id. Recorded in #52.
- 0121: each fuse group counts its dispatches. The control-flow page's fuse report paragraph (en
  and ko) says what `dispatches` counts and that it is not a workgroup shape; `FuseReport` and
  `mergeReports` are translated again. Handled in #52.
- 0122: a portable fusion origin. `HostFaceOptions.origin` is an API reference member with its
  Korean translation; `src/scripts/playground-host-service.ts` passes a URI `fileName` and keeps
  the default. No page explains the Vite `originNamespace` option. Handled in #52.
- 0123: scalar `f64` module constants. The English guide reads the pinned `AUTHORING.md`, and
  the Korean sections `fp64` and `values-and-mutation` are translated again. Open: the
  from-TypeScript rows have no module-level `f64` row. Handled in #52.
- 0124: `maxSteps` in a debug launch configuration. The English overview reads the pinned
  `AUTHORING.md`, and the Korean `overview` section is translated again. Handled in #52.
- 0125: the empty bindings object is optional. The quick start writes `fs(canvas)`; the
  Playground's starter (`src/scripts/playground-host-default.ts`) omits `{}` for a fragment entry
  with no binding; the host-call copy of the quick start and of the WebGPU and WebGL2 page says so
  (en and ko). Open: the Korean `the-cpu-oracle` section is shown in English, as it was at
  `e30bbe57`. Handled in #52.
- 0126: a pure alias root. The English guide reads the pinned `AUTHORING.md`. Open: the Korean
  `the-cpu-oracle` section is shown in English, and `scripts/playground-diagnostics.test.ts` and
  `scripts/check-playground.mjs` have no alias chain. Recorded in #52.
- 0127: a bare uniform runs on WebGL2. `hello-uniform` counts as renderable (77 of the examples);
  its Korean description follows the pinned English; the from-GLSL uniform row shows the std140
  block the pin emits for a bare scalar; the TS8015 example and the Playground
  diagnostics test use a module with two fragment entries, since a bare uniform no longer warns.
  Open: the example page shows no still, since the page supplies no value for the bare `scale`
  (`scripts/artifacts.mjs`, reason `uniform`); a still and a WebGL2 playback check are owed.
  Handled in #52.
- 0128: WebGPU scratch metrics in a fuse report. The fuse report paragraph (en and ko) names the
  four counters, says that a report without `webgpuScratch` is unknown and how `mergeReports`
  sums them; the `FuseReport` and `mergeReports` translations follow. Handled in #52.
- 0129: failed `Resident` contents propagate. The WebGPU and WebGL2 page gains a paragraph (en and
  ko) on the rejected call, the recovery by a write-only call and the calls that continue; the
  `Resident`, `fuse` and `Device.fuse` translations follow. Handled in #52.
- 0130: a stage is an attribute on the function declaration. Every `"use typeshade"` program the
  site holds (page samples, error-code triggers and fixes, mapping and lowering rows, Playground
  starters and checks, the live-shader prelude) is rewritten with the pinned compiler's
  `migrateSource`; both dictionaries say "stage attribute" for "stage call"; the language
  reference drops the Stage calls family and lists `@vertex`, `@fragment`, `@compute` and
  `@workgroup_size` with the attributes. The lessons of `vertex`, `fragment`, `compute` and
  `workgroup_size` (en and ko) are written again in the attribute form and shown on the four
  attribute pages, each with a model whose program the build compiles; the `numerics` lesson
  left with change 0131. The benchmark sources write `builtin<N>` in the short form, and the
  regression catalog records the four subgroup-suite cases as refused on the baseline build
  `e30bbe57`, which predates that form (`src/lib/benchmarks/subgroups.ts`). Twelve of the 13
  Korean guide sections the pinned `AUTHORING.md` changed are translated again. The pages
  `/reference/functions/vertex/`, `fragment/`, `compute/` and `workgroup_size/` redirect to their
  attribute pages, and `numerics/` to Rule 6.7, which says that change 0131 removed it
  (`src/lib/retired-reference-pages.mjs`). Open: `the-cpu-oracle` is shown in English, as it
  was at `e30bbe57`. Handled in #52.
- 0131: `numerics` is removed. The `TS8078` example, the `numerics` lesson (en and ko) and its
  model, `content/api/ko/numericsclass.json`, the `numerics` member of `FuncDecl` and the
  `contract` sentence of `DeterminismKind` are removed; `TS8078` is listed as retired. Handled in
  #52.
- 0132: the diagnostic filter is removed. The Korean title of `sample-branch` follows the pinned
  English; the `directives` member of `CompileTsSourceResult` is removed; the `TS8052` example is
  a sample the compiler cannot rewrite, in a loop left by a `break`; the lowering table passes no
  `diagnostics`. Handled in #52.
- 0134: a written number takes its type from its uses. The `TS8053` example is removed and the
  code is listed as retired; the `deprecations` option's translations say that no window is open.
  Open: no snippet that writes a cast or a decimal point only to type a literal is rewritten.
  Handled in #52. Pin `68b57a03`: Amendment A3 records the owner's decisions only. The bug fix it
  asked for first (compiler #1217, no proposal: a scalar cast of a written number is a value of
  its type, so `u32(7) / 2` is 3) changes no snippet, example or still of this site; the Korean
  guide and the `TS8003` lines (en and ko) were read against Rule 5.3's new fingerprint. Handled
  in #56. Pin `42550b11`: Amendment A4 records the owner's decisions on the third review. The
  counter fix of the same range (an integer conversion that starts a `for` counter declares its
  type, Rule 7.5) changes no sample of this site: no `for` header here starts at `u32(…)`,
  `i32(…)` or `f32(…)`. Recorded in #61.
- 0135: a built-in value takes its type from WGSL, and the compiler gives a user-defined value
  its location. The types page (en and ko) says so, with the options as the second argument of
  `builtin<N, O>`; every sample writes `builtin<"position">`; the `TS8029` example is a
  user-defined input of a compute entry; `EntryIoField.location` and `VertexAttr.location` are
  translated again. Handled in #52.
- 0136: every `for` header compiles, and an entry's result is inferred. The lines of `TS8006`,
  `TS8007` and `TS8008` (en and ko) state the refusals that remain, with examples that produce
  them at the pin; the from-WGSL `for` note and the CPU and GPU page's loop sentence say that a
  `for` means what it means in TypeScript. The Korean `control-flow` section takes the pinned
  code. Handled in #52.
- 0137: a parameter qualifier is written before the parameter. `@inout a: T` and `@out c: T`
  replace `inout<T>` and `out<T>` in both dictionaries, the lowering rows, the functions page and
  the fenced code of the Korean guide; `let s: f32` replaces `let s!: f32`. Handled in #52.
- 0138: host resources, milestone 1 with Amendments A1 to A3. The quick start gains "Keeping data
  for the GPU" (en and ko) with a shader file the build compiles and a host file run against the
  module the pinned compiler generates; the WebGPU and WebGL2 page says what `uniform`, `zeros`,
  `array`, an exported binding, `resize`, `createDevice` and `device.use()` do, that `resident()`
  and `configure()` are deprecated, and that no call takes a resource at this pin; `uniform`,
  `zeros`, `array`, `texture`, `Buffer`, `Uniform` and `Device.use` are API reference pages with
  Korean translations. Open: milestones 2 to 9 are not implemented in the compiler (milestone 2
  is carried out under 0042), and the site's own renderer stays. Handled in #52. Pin `42550b11`:
  the slices of milestone 3 are in (Amendments A5 to A8). Amendment A9, merged after the pin as
  `0975a3d8`, records that at `42550b11` every slice of A7's plan is done or moved (slice 2c to
  milestone 5), and that deviation D-i, a kernel function that returns a value on a resource,
  stays open for milestone 4. A kernel function that returns nothing and a `@compute` entry take
  a `Buffer` or a `Uniform`, an exported binding among them; such a call is recorded and returns
  nothing, and the host reads what it wrote with `await buffer.read()`. Data decides the device
  of a call, `device.use()` makes the device in use, and on WebGL2 a `read()` of what such a call
  wrote waits on a fence (the WebGL2 tier still reads back inside the call: deviation D-c, open).
  The quick start's host file calls `age({ camera, particles }, 1)` and reads the result (run on
  the CPU tier against the module the pin generates); the resource, owner and devices paragraphs
  of the WebGPU and WebGL2 page and of the control-flow page say so (en and ko); `TS8079` has an
  example; the `array`, `zeros`, `uniform`, `Uniform`, `Buffer` and `Device` translations follow.
  Open: milestones 2 and 4 to 9, a kernel function that returns a value on a resource (D-i), a
  call on a resource inside `fuse()`, the WebGL2 read back inside the call (D-c), and the site's
  own renderer. Handled in #61.
- 0140: the stage calls are refused at once. The `TS8028` example is a refused stage call with
  the attribute as its fix. The work is the work of 0130. Handled in #52.
- 0042: the compiler's libm. Pin `34cea187`: `sin` and `cos` on the CPU; the WebGPU and WebGL2
  page gained its paragraph (en and ko). Handled in #52. Pin `50234ad6`: twelve of the nineteen
  functions are the libm's (`sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `atan2`, `exp`, `exp2`,
  `log`, `log2`, `ldexp`). The paragraph names them and says what Amendments A1 to A3 and the
  changelog state: the same results on Node and Bun, an error under 1 ULP on every operand
  measured (samples, no proof), `ldexp` correctly rounded, no monotonic promise, and a GPU's
  functions remain the driver's. Handled in #55. Pin `68b57a03`: all nineteen functions are the
  libm's (`sinh`, `cosh`, `tanh`, `asinh`, `acosh`, `atanh` and `pow` joined; `tan` has a new
  kernel). The paragraph names the nineteen, drops the sentence on the engine's `Math`, and says
  what Amendment A4 and the changelog state: `pow` keeps ECMAScript's special values, and on Tint
  and WebGL2 over SwiftShader eleven special pairs give other values. Open: the WebAssembly tier
  is not implemented, so no page names it. Handled in #56. Pin `42550b11`: Amendments A5 and A6
  record where the `pow` record of Rule 11.2 stands and that milestone 3 of 0138 comes first.
  Nothing changes on the site. Recorded in #61.
- 0142 (stage 1), 0143, 0145 (the learning path) and 0150, with the pin `df9dd3ab` (#63; the pin
  moved 1828 compiler commits, 395 of them on the first-parent line, from `42550b11`):
  - 0142: objects are references and `@inout` and `@out` are removed. The lowering rows, the
    functions page, the kernel-function, fuse and struct copy and the glossary say that an object
    parameter a function writes is the caller's object and that a number, a vector or a matrix is
    a value (en and ko). Owed: `content/guide/ko/the-cpu-oracle.md` and
    `migrating-a-glsl-shader.md` still teach the old form and are shown in English until they are
    translated again from the pinned `AUTHORING.md`.
  - 0143: the language-service page names the optional `ambientLibUri` (en and ko). The editor
    page's list of features already says go to definition and stays as it is.
  - 0145: the examples page, the Playground picker and the example pages show the learning path
    first, step by step, then the gallery in the compiler's groups (works, high precision,
    feature examples, inspired); the Playground opens a step with its `host.ts`; the 13 steps
    published at this pin have English and Korean titles and lines. Owed: a still for each
    step (`bun run capture:stills` needs a browser build); steps 9 to 11 and 16, which the
    compiler has not published; the inspired group, which has no example; the nine host
    examples keep their own pages and are not in the groups.
  - 0150: the ternary copy says that an explicit `select(f, t, c)` is a call that evaluates all
    three arguments in order (en and ko).
  - Rules 5.1, 6.2, 6.10, 7.5, 8.22, 8.23, 8.25, 8.28, 8.29, 11.8, 11.11 and 11.13 changed copy
    (en and ko); `Resident` and `resident()` no longer appear in the copy (change 0138). The
    other rules that changed at this pin were read and left as they were.
- Owed at `df9dd3ab`, accepted proposals that name this site, not handled in #63:
  - 0142 (stages 2 and 3): the reference pages for Rules 8.8, 8.23 and 8.25 are generated.
    `TS8074` and `TS8099` are "not supported yet" refusals at this pin, and stages 2 and 3 lift
    them; owed, when they do.
  - 0144: the host-call, kernel-function, fuse and runtime pages (en and ko) say where a call's
    scratch and a made array live (the arena); owed.
  - 0146: each page that says WebGL2 has no atomics, no workgroup memory or no storage buffer;
    owed, not searched.
  - 0148: the kernel-function page, "Where it runs", on a loop that binds more storage buffers
    than the device allows; owed.
  - 0149: the pages that quote surface §27, §40 and §51 on a `bool` and a two-row matrix in a
    uniform; owed.
  - 0151: the generated Korean pages of `BindEntry`, `OverrideInfo` and `PackBinding` say that
    `emittedGlsl` is present only when it differs from `emitted`; owed.
- 0143: the language-service page names the optional `ambientLibUri` beside `readDocument` (en and
  ko), and the editor page's feature list already says go to definition and stays as it is. The
  work was done in #63 at the pin `df9dd3ab`. The record was nested under another item there, and
  `scripts/downstream-impact.ts` reads only an item that starts with the id. Recorded again in
  #64 as an item of its own, with the pin `4b8cc9dd`.
- 0150: the ternary copy says that an explicit `select(f, t, c)` is a call that evaluates all
  three arguments in order (en and ko). The work was done in #63 at the pin `df9dd3ab`, and this
  item records it in the form the check reads (see 0143 above). Recorded in #64.
- Pin `4b8cc9dd` (#64; the pin moved from `df9dd3ab`): the compiler's S-series split of large
  files and PR #1768 (the eager runtime chunk shrinks). `TsCompilerDiagnostic` now lives in
  `src/compiler/ts/diagnostic.ts` and `wgslType` in `src/core/backends/wgsl/spelling.ts`; both
  files joined `CATEGORY_BY_FILE` in `src/lib/api.ts`, in the category of the file they left.
  Rule 11.11 changed only in its list of linked files (a test moved), and its text did not
  change; the WebGPU and WebGL2 concept page was read against it and stays as it is. PR #1742
  added `RUN_CALLS` (`examples/run-calls.ts` of the compiler), which the Playground's host
  frame reads instead of its own table of calls.
- 0159: `number` and `boolean` written as types are accepted (Rule 4.6, surface §28): the two
  construct rows on the TypeScript constructs page compile and show the emit instead of a
  refusal, and say that a `number` is inferred from its uses and is `f32` where none decides, and
  that a `boolean` is `bool`; the language reference's note on widths and the learning path's row
  and paragraph on `number` say that `f32`, `i32` and `u32` fix a width (en and ko). The TS8002
  listing needed no change: its trigger writes `float` and its line never named `number` or
  `boolean`. Rule 4.6 left the Korean rule record, since the TS8002 line no longer explains it, and
  Rule 12.7 was read again after it gained a test reference. Handled in #79.
- 0156: a constant call outside a builtin's domain is bound at run time when it reaches the call
  through a helper. The site was searched: no page quotes the bullet of surface §52, and the
  `TS8003` line still names `Math.pow(-2., 2.)`, which the compiler still refuses when written in
  the call (checked at the pin `af54ddad`). No copy changed. Handled in #79.
- Pin `af54ddad` (#79; the pin moved from `cddff54d`): the compiler's BufferPool fix (#1925). The
  runtime returns its pooled buffers before `destroy()`, so the macrotask that `compute-runner.ts`
  and `render-runtime.ts` waited for before `destroy()` is removed. `scripts/downstream-impact.ts`
  runs with `--compiler vendor/shader-dsl --old cddff54d --new af54ddad` and lists nothing; with
  `--submodule` it stops at `git rev-parse origin/main:vendor/shader-dsl`, because the site lives
  at `apps/typeshade` in the monorepo.
- 0168: a crossed clamp, a division by zero, a shift amount past 31 and a constant past the range of
  f32 compile where the author writes the constants. The site was searched: no page quotes surface
  §22 or the bullet of §52, and the one copy that showed the refusal is the `TYPE_MISMATCH` line of
  the error-code dictionary (`docs.errors.lines`, en and ko). It now says that only an f32 literal
  past its range is refused (`TS8003`, checked at the pin `c99b151c`), that the other forms take the
  value the run-time form takes (Rule 7.4), and that a float division or remainder by a constant zero
  at module scope is not supported yet. Handled in this pin move.
- Pin `c99b151c` (the pin moved from `af54ddad`, 357 compiler commits): proposal 0145 A1 (a module
  with one `@fragment` entry and no `@vertex` entry is renderable, and the runtime supplies a
  fullscreen vertex, `src/core/fullscreen-vertex.ts`). `src/lib/fullscreen-vertex.ts` adds that
  vertex the way `src/runtime/host/draw-manifest.ts` does (the WGSL text after the module's, an
  entry record in the manifest, the GLSL text as the vertex stage) for `src/lib/hero-shader.ts`,
  the live shaders and the Playground's GPU program. A bare `declare const size: uniform<vec2>` is a
  uniform block of one field (`<name>_block_` in GLSL), and a block after the first now takes the
  page's controls (`size` is the drawing-buffer size). Proposal 0145 A22 (learning-path steps 12 and
  13 are kernel functions, step 15 shows what the compiler writes underneath): the gallery copy of
  those steps. Proposal 0163 (a recursive function compiles when it writes its result type, Rule
  8.4): the recursion row of the TypeScript guide, the `TS8031` page and the dictionary lines that
  said recursion is refused. Proposals 0162 (function values, Rules 8.17 and 8.18) and 0166 (a
  base-typed value carries a tag, Rule 8.9): the functions and classes lines of the language
  reference. The rule readings of the pin (`READ_AGAINST` in `src/lib/design-rules.ts` and
  `content/guide/ko/rules.json`) were read against the rule text of each changed rule. Eight Korean
  guide sections are stale against the pinned `AUTHORING.md` and are shown in English until they are
  translated again.
- 0169: a module constant and a module variable whose initializer needs a run-time value compile: the `TS8003` line says so for module scope in both locales, with the one form that stays unsupported, a scalar `f64` constant divided by a proven zero, handled in this pin pull request.
- 0173: a host that dispatches or draws into a pass of its own names the encoder that began it: the host calls in the program-runtime concept page in both locales and the `ComputePipeline` and `RenderPipeline` API pages, handled in this pin pull request. The site's own examples call no host pass.
- 0178: a GLSL uniform block has its own name, `BindEntry.glslBlock`: the API pages of `BindEntry` in both locales, and every WebGL2 host path of the site that bound a block by its struct name (the hero figures, the live shader and the Playground), which binds `glslBlock` now, handled in this pin pull request.
- 0179: `typeshade/compiler` is the entry of a Node build script: the API reference lists it beside `typeshade` for each of its names, and the language-service page's packaging paragraph says which entry a build script imports and that `typeshade` needs the DOM lib, in both locales, handled in this pin pull request.
- 0181: `compile()` takes `resources`, and `reflect()` reports `textureFormat` and `samplerState`: the API pages of `CompileOptions`, `BindEntry`, `BindingDecl`, `PackBinding`, `ResourceDeclaration` and `SamplerState`, and one sentence of the reflection section of the WebGPU and WebGL2 concept page, in both locales, handled in this pin pull request. The compiler has not listed this site as owed yet; the work is recorded so it is not lost.
- 0050: a host writes bytes into a texture: the API reference pages of `Texture` and their Korean,
  handled in this pin pull request.
- 0164: a host call may omit a trailing parameter that has a default: the sentence on importing a
  module in the WebGPU and WebGL2 concept page (en and ko), and the Korean guide's host sections,
  handled in this pin pull request.
- 0177: mip levels of a runtime texture: the API reference pages of `Texture`, `TextureOptions`,
  `SamplerOptions`, `TextureView`, `Frame` and `PassTargets` and their Korean, handled in this pin
  pull request.
- 0182: strict consumer options: the API reference rows, and the language service page no longer
  tells a strict consumer to type-check the built declarations (en and ko), handled in this pin
  pull request.
- 0184: the comments of a host view read like a library's: no page of this site copies the
  host-view paragraph or listings, so no text changes, handled in this pin pull request.
- 0186: compressed texture blocks: the API reference pages of `Device`, `Texture` and
  `TextureOptions` and their Korean, handled in this pin pull request.
- 0187: compact shader text in production: no page of this site states the sizes of the ocean
  demo's bundle or shows the text of a built face, so no text changes, handled in this pin pull
  request.
- 0189: a `select` of integer-written values takes its type from its uses: the integer literal row
  of the TypeScript mapping (en and ko), handled in this pin pull request.
- 0197: the Prettier plugin: a formatting section with the `.prettierrc` text on the language
  service page (en and ko), handled in this pin pull request.
- 0198: the compiler on TypeScript 7.1: the API reference takes `typeshade/wasm` and its Korean,
  the language service page states the direct `typescript` dependency and `initCompiler()` (en
  and ko), and the run-time compile of the Playground and of an edited live example loads the wasm
  build, handled in this pin pull request.
- 0174: `createDevice()` and `Device` replace `createRuntime`, `runtime()` and `Runtime`: the
  concept page's Device copy and the Korean guide, the API pages of the removed names, and the
  site's own runtime code (`compute-runner.ts`, `render-runtime.ts`, the regression catalog),
  handled in this pin pull request.
- 0194: `atomic<vec2u>` with `atomicStoreMax` and `atomicStoreMin`: the lessons and the worked
  cases of the two functions in both locales, the `TS8050` line on the directive that the type turns
  on by itself, and the Playground's buffer editor, which reads and writes such an element as two
  words, handled in this pin pull request.
- 0204: the command is `typeshade`, installed by `@typeshade/cli`: the Korean guide's mentions of
  `tshc` and the `init` text, and the Korean API pages of `hostFace`, handled in #96. The quick
  start already runs the source entry through `tsx`, so its commands do not change.
- 0207: a `for` counter with no written type is read as a float where one is wanted: the Korean
  guide's loop and value sections and the integer literal row of the TypeScript mapping (en and
  ko), handled in #96.
- 0202: a written integer type no longer chooses between the two readings of a value: the integer
  literal row of the TypeScript mapping and the rule fingerprints were read, handled in #96.
- 0205: `typeshade init` writes a section for coding agents: the Korean guide's `init` text,
  handled in #96.
- 0208: a shader file imports the constants of a plain TypeScript file: the `TS8072` line, the
  language page's sentence on a shader file and the guide's `TS8072` sentence (en and ko),
  handled in #96.
- 0201: F12 on a built-in name opens the declaration file read-only in the Playground, and the
  reference reads the declarations' TSDoc: parameter and return descriptions, the specification's
  remarks with the W3C notice, examples and see-also links, handled in #102.
- 0203: the lost-write warning is `TS8082`: its error-code page with a trigger and a fix in both
  locales, handled in #81. No page of the site quotes surface §24.
- 0209: host-supplied symbols: the functions page's `declare function`, the resources page's
  `extern<T>` global and the GLSL migration table's loose-uniform row (en and ko), handled in #81.
- 0210: one layout file for a shared group: the resources page's and the WGSL mapping's slot
  paragraphs, and the Korean guide's layout-file section (en and ko), handled in #81.
- 0211: `typeshade explain`: a section of the language service page with one report (en and ko),
  handled in #81.
- 0214: a constant with a function type at the top of a file: one example on the functions page
  (en and ko), handled in #81.
- 0215: a constant names the length of an array: the GPU types page's array paragraph (en and
  ko), handled in #81.
- 0216: an expression of written numbers has one value (Rule 5.6): the `TS8003` line says in both
  locales that such an expression with a finite value is that number, so `Math.pow(-2., 2.)` is 4,
  and that an `f64` constant whose written numbers give no finite value is not supported; the
  Korean guide's values-and-mutation section is translated again. The language guide and the f64
  pages were searched for a constant that keeps its builtin call and for an `f64` constant that
  rounds each `f32` operation; no sentence of the site says either. Handled in #109.
- 0217 (section 3): a file with no `import` or `export` may not redeclare a library type: the
  `TS8023` line in both locales. No text of the site said that a builtin type name wins over a
  declaration of the file. Handled in #109.
- Pin `87313c7d` (#109; the pin moved from `d5224fd4`, by way of `0eac9d5e` on the branch).
  Destructuring patterns in parameters (#3254): the `TS8020` line and the destructuring row of the
  TypeScript mapping (en and ko). `typeshade check` no longer repeats the `TS8015` warning for a
  file with several entries of a stage, and `minify()`, `prune()`, `inline({ maxGrowth })` and the
  `obfuscate()` preset changed: the Korean translations of the guide sections overview,
  values-and-mutation, emitting-and-reflection, conditional-programs and production-emit, and the
  Korean API pages of `EmitPlugin` and `SemanticDiffOptions`. Rule 5.6 is new and Rules 1.3, 3.2,
  3.4, 4.2, 5.1, 6.3, 7.4, 8.12, 8.25, 11.27, 12.3 and 12.7 changed; the pages that explain them
  were read, and `READ_AGAINST`, `content/guide/ko/rules.json` and the guide front matter record
  the fingerprints. Changes 0218, 0219 and 0220 are proposals in this range, and the site does not
  describe them.
- Pin `2727944b` (#115; the pin moved from `87313c7d`, by way of `27e58fa4` on the branch). The
  sections below record each change of the range that changes what an author sees. Rules 4.2, 6.6,
  6.7, 6.12, 7.1, 7.9, 7.10, 8.17, 8.18, 11.9, 11.10, 11.11 and 12.7 have new fingerprints: each was
  read against its diff, and `READ_AGAINST`, the guide front matter and
  `content/guide/ko/rules.json` record them.
  The Korean API pages of `ExternFnDecl`, `HostFace`, `HostFaceOptions`, `initCompiler` and `Pack`
  were translated again, and the guide sections migrating-a-glsl-shader and the-cpu-oracle.
- 0218: `@pure declare function`: the host-function row and a paragraph with its example in the
  GLSL migration guide (ko), the functions page's helper paragraph, the attribute list's text, the
  `TS8006` and `TS8028` lines (en and ko), `ExternFnDecl.pure` (ko API page), and `pure` in the
  attributes that the code colouring marks. No other sentence of the site said that each host call
  runs as often as it is written. Handled in #115.
- 0221: two function values compare with `===`: one sentence on the functions page of the
  TypeScript mapping (en and ko). No sentence of the site said that the comparison is refused.
  Handled in #115.
- 0222: `TS8083`: its error-code page with a trigger and a fix, in both locales. The pages that
  quote surface §76 (the optional-value copy and the values-and-mutation guide section) state the
  `TS8003` of a read that nothing narrowed, which did not change. Handled in #115.
- 0217 (stage 2): a type that a module declares under a builtin type name is the file's: the
  `TS8023` line says so (en and ko). Handled in #115.
- 0220 and 0223: the runtime paragraph and the program-loading paragraph of the WebGPU and WebGL2
  concept page say what a production build of the Vite plugin leaves out (en and ko). The site was
  searched for sizes of the runtime and found none. Handled in #115.
- 0193: the host rows of the determinism report. The reference pages of `hostDeterminism` and
  `HostDeterminismEntry` are on the site in both locales. The pages of `determinismReport` and
  `Geometry` are generated from the compiler's JSDoc, which does not mention the rows, so they do
  not link to them: open, and the text is the compiler's to add.
- Also in the range: a call of a class, an enum or a namespace is `TS8004`, and the `TS8004` line
  says so (en and ko).
- 0220, on this site's own build: the Vite plugin adds a runtime part to any module that holds one
  of the part's words, and it takes no option to leave one out. The home pictures' own host code
  holds `write`, and `array` in its WGSL strings, so the home page's first load took the runtime and
  the early-picture check stopped the build. `scripts/pictures-without-parts.mjs` leaves
  `src/pictures/` out. Handled in #115.
- 0220, after the pin at `2727944`: the live shaders use no part of the runtime, but their code held
  the word `write`, so 92 pages loaded about 4.8 KB more (Brotli). `src/scripts/live-shader.ts` and
  `src/lib/shader-runtime.ts` now say `setNumber` and `put`. No site copy changed.
- Pin `73933830` (the pin moved from `2727944b`). The pages that explain Rules 3.2, 6.12, 8.12,
  8.13, 8.16, 8.17, 8.29 and 11.11 were read against the changed rule and still hold. One error
  line was incomplete: `TS8004` is now also the call of a constant, a variable or a parameter that
  holds no function (en and ko, `docs.errors.lines.UNKNOWN_FN`). The other fixes of the range
  change no sentence of the site: the scope of a name in a `case` clause, the nearest static member
  of a class chain (so more comparisons of 0221 compile), a call whose value is dropped, the names
  of generated structs, a struct that holds itself through a union, a `return` under an unknown
  value, a derivative beside a `@pure` host function, and the names a debugger pause shows.
- 0220, amended 2026-12-28: a production build gives a part of the runtime only to a page that loads
  the runtime. The home page's pictures therefore load no part, and
  `scripts/pictures-without-parts.mjs` (#115) is removed. The names of #116 and the build check of
  #117 stay. No site copy changed.

Proposal 0226 (a compute entry writes a 3D texture) is accepted at `73933830` and not implemented.
The site does not describe it, and it is deliberately not listed above as handled, so that the
downstream check asks for its work when a later pin implements it.
