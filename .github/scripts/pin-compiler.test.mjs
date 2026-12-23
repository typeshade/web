// pin-compiler.sh against scratch repositories: a bare "origin" with the compiler as a
// submodule, a fresh clone per run as the workflow has, and a stand-in for `gh`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const SCRIPT = new URL('./pin-compiler.sh', import.meta.url).pathname;
const SUB = 'apps/typeshade/vendor/shader-dsl';
const CATALOG = 'apps/typeshade/src/lib/benchmarks/regression-catalog.json';
const CATALOGS = 'apps/typeshade/src/lib/benchmarks/regression-catalogs.json';
const ARTIFACTS = 'apps/typeshade/public/benchmarks/artifacts';
const BOT = {
  GIT_AUTHOR_NAME: 'github-actions[bot]',
  GIT_AUTHOR_EMAIL: '41898282+github-actions[bot]@users.noreply.github.com',
  GIT_COMMITTER_NAME: 'github-actions[bot]',
  GIT_COMMITTER_EMAIL: '41898282+github-actions[bot]@users.noreply.github.com',
};
const PERSON = {
  GIT_AUTHOR_NAME: 'A Person',
  GIT_AUTHOR_EMAIL: 'person@example.com',
  GIT_COMMITTER_NAME: 'A Person',
  GIT_COMMITTER_EMAIL: 'person@example.com',
};

// A stand-in for the few `gh` calls the script makes, over one JSON file.
const FAKE_GH = `#!/usr/bin/env node
const fs = require('node:fs');
const args = process.argv.slice(2);
const state = JSON.parse(fs.readFileSync(process.env.GH_STATE, 'utf8'));
const save = () => fs.writeFileSync(process.env.GH_STATE, JSON.stringify(state));
const after = (flag) => args[args.indexOf(flag) + 1];
const field = (name) => args.find((a) => a.startsWith(name + '='))?.slice(name.length + 1);
state.calls.push(args);
if (state.failOn && args.join(' ').startsWith(state.failOn)) {
  save();
  process.exit(1);
}
let out = '';
if (args[0] === 'pr' && args[1] === 'list') {
  const merged = after('--state') === 'merged';
  out = state.prs.filter((p) => (merged ? p.merged : p.open))
    .filter((p) => !args.includes('--head') || p.headRefName === after('--head'));
} else if (args[0] === 'pr' && args[1] === 'create') {
  state.prs.push({ number: 100 + state.prs.length, headRefName: after('--head'), open: true });
} else if (args[0] === 'pr' && args[1] === 'edit') {
  const pr = state.prs.find((p) => p.number === +args[2]);
  pr.body = fs.readFileSync(after('--body-file'), 'utf8');
} else if (args[0] === 'pr') {
} else if (args[0] === 'api') {
  const method = args.includes('-X') ? after('-X') : 'GET';
  const url = args.find((a) => a.startsWith('repos/'));
  const comments = /issues\\/(\\d+)\\/comments/.exec(url);
  const comment = /issues\\/comments\\/(\\d+)/.exec(url);
  const issue = /issues\\/(\\d+)$/.exec(url);
  const pull = /pulls\\/(\\d+)$/.exec(url);
  if (pull) out = state.prs.find((p) => p.number === +pull[1]);
  else if (comment) state.comments.find((c) => c.id === +comment[1]).body = field('body');
  else if (comments && method === 'GET') out = state.comments.filter((c) => c.on === +comments[1]);
  else if (comments) state.comments.push({ id: state.comments.length + 1, on: +comments[1],
    body: field('body'), user: { login: 'github-actions[bot]' } });
  else if (issue) Object.assign(state.issues.find((i) => i.number === +issue[1]),
    field('state') ? { state: field('state') } : { body: field('body') });
  else if (method === 'GET') out = state.issues.filter((i) => i.state === 'open');
  else state.issues.push({ number: 500 + state.issues.length, title: field('title'),
    body: field('body'), state: 'open' });
}
save();
if (out !== '') process.stdout.write(JSON.stringify(out));
`;

function world(t) {
  const root = mkdtempSync(path.join(tmpdir(), 'pin-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const bin = path.join(root, 'bin');
  mkdirSync(bin);
  writeFileSync(path.join(bin, 'gh'), FAKE_GH);
  chmodSync(path.join(bin, 'gh'), 0o755);
  const statePath = path.join(root, 'gh.json');
  writeFileSync(statePath, JSON.stringify({ prs: [], comments: [], issues: [], calls: [] }));
  const env = {
    ...process.env,
    PATH: `${bin}:${process.env.PATH}`,
    GH_STATE: statePath,
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_COUNT: '2',
    GIT_CONFIG_KEY_0: 'protocol.file.allow',
    GIT_CONFIG_VALUE_0: 'always',
    GIT_CONFIG_KEY_1: 'init.defaultBranch',
    GIT_CONFIG_VALUE_1: 'main',
    RUN_URL: 'https://example.test/run/1',
  };
  const git = (dir, args, who = PERSON) =>
    execFileSync('git', ['-C', dir, ...args], {
      env: { ...env, ...who },
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  const write = (dir, file, text) => {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
  };
  const commit = (dir, files, message, who = PERSON) => {
    for (const [file, text] of Object.entries(files)) write(dir, file, text);
    git(dir, ['add', '-A'], who);
    git(dir, ['commit', '-qm', message], who);
    return git(dir, ['rev-parse', 'HEAD']);
  };

  const compiler = path.join(root, 'compiler');
  execFileSync('git', ['init', '-q', compiler], { env });
  commit(compiler, { 'v.txt': '1' }, 'compiler 1');

  const origin = path.join(root, 'origin.git');
  execFileSync('git', ['init', '-q', '--bare', origin], { env });
  const person = path.join(root, 'person');
  execFileSync('git', ['clone', '-q', origin, person], { env, stdio: 'ignore' });
  git(person, ['switch', '-qc', 'main']);
  git(person, ['submodule', 'add', '-q', compiler, SUB]);
  commit(
    person,
    { [CATALOG]: 'one\n', [CATALOGS]: 'one\n', [`${ARTIFACTS}/a.js`]: 'a', 'page.txt': 'page\n' },
    'site',
  );
  git(person, ['push', '-q', 'origin', 'main']);

  let runs = 0;
  const clone = () => {
    const dir = path.join(root, `run${++runs}`);
    execFileSync('git', ['clone', '-q', '--recurse-submodules', origin, dir], {
      env,
      stdio: 'ignore',
    });
    return dir;
  };
  const sh = (dir, mode, extra = {}) => {
    const out = path.join(root, 'out');
    writeFileSync(out, '');
    const result = spawnSync('bash', [SCRIPT, mode], {
      cwd: dir,
      env: { ...env, ...extra, GITHUB_OUTPUT: out },
      encoding: 'utf8',
    });
    const outputs = Object.fromEntries(
      readFileSync(out, 'utf8')
        .split('\n')
        .filter(Boolean)
        .map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]),
    );
    return { ...result, outputs };
  };
  // One whole run, with the catalog rebuild of the workflow faked between the two halves.
  const run = () => {
    const dir = clone();
    const prepared = sh(dir, 'prepare');
    if (prepared.status !== 0 || prepared.outputs.changed !== 'true') return { ...prepared, dir };
    const { branch, short, open, pr, lease, new: next } = prepared.outputs;
    const before = readFileSync(path.join(dir, CATALOGS), 'utf8');
    write(dir, CATALOG, `${short}\n`);
    write(dir, CATALOGS, `${before}${short}\n`);
    write(dir, `${ARTIFACTS}/${short}.js`, next);
    writeFileSync(path.join(root, 'body.md'), 'body');
    const published = sh(dir, 'publish', {
      BRANCH: branch,
      SHORT: short,
      OPEN: open,
      PR: pr,
      LEASE: lease,
      BODY_FILE: path.join(root, 'body.md'),
    });
    if (published.status === 0)
      sh(dir, 'mark-done', { NEW: next, BODY_FILE: path.join(root, 'body.md') });
    return { ...published, outputs: prepared.outputs, dir };
  };
  const state = () => JSON.parse(readFileSync(statePath, 'utf8'));
  const setState = (change) => {
    const s = state();
    change(s);
    writeFileSync(statePath, JSON.stringify(s));
  };
  const bump = (n) => commit(compiler, { 'v.txt': `${n}` }, `compiler ${n}`);
  const show = (ref, file) => git(origin, ['show', `${ref}:${file}`]);
  const pinAt = (ref) => git(origin, ['rev-parse', `${ref}:${SUB}`]);
  const tip = (ref) => git(origin, ['rev-parse', ref]);
  const push = (branch, files, message, who = PERSON) => {
    git(person, ['fetch', '-q', 'origin']);
    git(person, ['switch', '-qC', branch, `origin/${branch}`]);
    const sha = commit(person, files, message, who);
    git(person, ['push', '-q', 'origin', branch]);
    return sha;
  };
  const isAncestor = (a, b) =>
    spawnSync('git', ['-C', origin, 'merge-base', '--is-ancestor', a, b], { env }).status === 0;
  return { git, person, origin, clone, sh, run, state, setState, bump, show, pinAt, tip, push, isAncestor };
}

test('a current pin does nothing', (t) => {
  const w = world(t);
  const r = w.run();
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.outputs.changed, 'false');
  assert.equal(w.state().prs.length, 0);
});

test('with no branch, a pull request starts from main', (t) => {
  const w = world(t);
  const next = w.bump(2);
  const r = w.run();
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.outputs.open, 'false');
  assert.equal(w.pinAt('pin/compiler'), next);
  assert.ok(w.isAncestor(w.tip('main'), w.tip('pin/compiler')));
  assert.equal(w.state().prs[0].headRefName, 'pin/compiler');
});

test('an old merged branch is restarted from main', (t) => {
  const w = world(t);
  w.bump(2);
  assert.equal(w.run().status, 0);
  // Squash-merged: its commits are not in main, and the merged pull request names its head.
  const head = w.tip('pin/compiler');
  w.setState((s) => Object.assign(s.prs[0], { open: false, merged: true, headRefOid: head }));
  w.push('main', { 'page.txt': 'later\n' }, 'later');
  const next = w.bump(3);
  const r = w.run();
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.outputs.branch, 'pin/compiler');
  assert.equal(w.pinAt('pin/compiler'), next);
  assert.ok(!w.isAncestor(head, w.tip('pin/compiler')));
});

test('an open pull request keeps a person\'s commits and takes main in', (t) => {
  const w = world(t);
  w.bump(2);
  assert.equal(w.run().status, 0);
  const fix = w.push('pin/compiler', { 'fix.txt': 'fix\n' }, 'fix');
  w.push('main', { 'page.txt': 'later\n' }, 'later');
  const next = w.bump(3);
  const r = w.run();
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.outputs.open, 'true');
  assert.ok(w.isAncestor(fix, w.tip('pin/compiler')), 'the fix is still there');
  assert.ok(w.isAncestor(w.tip('main'), w.tip('pin/compiler')));
  assert.equal(w.pinAt('pin/compiler'), next);
  assert.equal(w.show('pin/compiler', 'fix.txt'), 'fix');
  assert.equal(w.state().prs.length, 1);
});

test('conflicts in the pin and the generated catalog are settled from main', (t) => {
  const w = world(t);
  w.bump(2);
  assert.equal(w.run().status, 0);
  const before = w.tip('pin/compiler');
  // main moves its own pin and its own catalog, as a hand-made pin pull request does.
  const mine = w.bump(3);
  w.git(w.person, ['switch', '-q', 'main']);
  w.git(path.join(w.person, SUB), ['pull', '-q', 'origin', 'main']);
  w.git(w.person, ['add', SUB]);
  w.git(w.person, ['commit', '-qm', 'pin by hand']);
  w.git(w.person, ['push', '-q', 'origin', 'main']);
  w.push('main', { [CATALOG]: 'hand\n', [CATALOGS]: 'one\nhand\n' }, 'catalog by hand');
  const next = w.bump(4);
  const r = w.run();
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.outputs.base, mine);
  assert.equal(w.pinAt('pin/compiler'), next);
  assert.ok(w.isAncestor(before, w.tip('pin/compiler')), 'nothing was rewritten');
  assert.equal(w.show('pin/compiler', CATALOGS), `one\nhand\n${next.slice(0, 7)}`);
  // The artifact of the comparison that never merged is gone; main's stays.
  const files = w.git(w.origin, ['ls-tree', '--name-only', 'pin/compiler', `${ARTIFACTS}/`]);
  assert.deepEqual(files.split('\n').sort(), [`${ARTIFACTS}/${next.slice(0, 7)}.js`, `${ARTIFACTS}/a.js`].sort());
});

test('any other conflict is said on the pull request, once, and the branch is left alone', (t) => {
  const w = world(t);
  w.bump(2);
  assert.equal(w.run().status, 0);
  const fix = w.push('pin/compiler', { 'page.txt': 'branch\n' }, 'fix');
  w.push('main', { 'page.txt': 'main\n' }, 'main edit');
  w.bump(3);
  for (let i = 0; i < 2; i++) {
    const r = w.run();
    assert.notEqual(r.status, 0);
    assert.equal(r.outputs.reported, 'true');
  }
  assert.equal(w.tip('pin/compiler'), fix);
  assert.equal(w.state().comments.length, 1);
  assert.match(w.state().comments[0].body, /`page\.txt`/);
  // Once a person merges main in, the next run goes on and says so.
  w.git(w.person, ['switch', '-q', 'pin/compiler']);
  w.git(w.person, ['merge', '-q', '-X', 'ours', 'origin/main', '-m', 'resolve']);
  w.git(w.person, ['push', '-q', 'origin', 'pin/compiler']);
  const r = w.run();
  assert.equal(r.status, 0, r.stderr);
  assert.match(w.state().comments[0].body, /Resolved/);
});

test('a closed pull request holding a person\'s commits is left, and another branch is used', (t) => {
  const w = world(t);
  w.bump(2);
  assert.equal(w.run().status, 0);
  const fix = w.push('pin/compiler', { 'fix.txt': 'fix\n' }, 'fix');
  w.setState((s) => (s.prs[0].open = false));
  const next = w.bump(3);
  const r = w.run();
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.outputs.branch, `pin/compiler-${next.slice(0, 7)}`);
  assert.equal(w.tip('pin/compiler'), fix);
  // And the next run adds to that pull request.
  const later = w.bump(4);
  const again = w.run();
  assert.equal(again.status, 0, again.stderr);
  assert.equal(again.outputs.branch, r.outputs.branch);
  assert.equal(w.pinAt(r.outputs.branch), later);
});

test('a pull request from a fork or another branch is not taken for the pin', (t) => {
  const w = world(t);
  w.setState((s) =>
    s.prs.push(
      { number: 7, headRefName: 'pin/compiler', isCrossRepository: true, open: true },
      { number: 8, headRefName: 'claude/ts71-pin', open: true },
      { number: 9, headRefName: 'pin/compiler-notes', open: true },
    ),
  );
  w.bump(2);
  const r = w.run();
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.outputs.open, 'false');
});

test('a run that failed after its push is done again, and a finished one is not', (t) => {
  const w = world(t);
  w.bump(2);
  assert.equal(w.run().status, 0);
  const next = w.bump(3);
  w.setState((s) => (s.failOn = 'pr edit'));
  assert.notEqual(w.run().status, 0);
  assert.equal(w.pinAt('pin/compiler'), next);
  w.setState((s) => delete s.failOn);
  const again = w.run();
  assert.equal(again.status, 0, again.stderr);
  assert.equal(again.outputs.changed, 'true');
  assert.equal(w.run().outputs.changed, 'false');
});

test('a failed run keeps one issue, and a good run closes it', (t) => {
  const w = world(t);
  const dir = w.clone();
  for (let i = 0; i < 2; i++) assert.equal(w.sh(dir, 'report-failure').status, 0);
  assert.equal(w.state().issues.length, 1);
  assert.equal(w.sh(dir, 'report-success').status, 0);
  assert.equal(w.state().issues[0].state, 'closed');
});
