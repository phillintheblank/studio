// Runs the studio's checks: test/check.mjs, then each browser test, and prints what passed and what failed.
//   node test/run.mjs                 every test, one at a time
//   node test/run.mjs lesson safety   those tests only
//   STREAMS=2 node test/run.mjs       two at a time (no more, on a machine with two cores)
// Never build, or change docs/, while it runs.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { library } from '../build.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..'), out = path.join(here, 'out');
// A copy of the site with a recipe in each tier of its library, for tiers.mjs: the real library has none official,
// reviewed or validated yet.
function tiersRoot() {
  const dir = path.join(out, 'tiers'), base = { format: 'laparoscape-recipe/1', engine: '2.2', authors: ['A. Author, MD'], version: '2', updated: '2026-12-01' };
  fs.rmSync(dir, { recursive: true, force: true }); fs.cpSync(path.join(root, 'docs'), dir, { recursive: true });
  const put = (ref, r) => { const f = path.join(dir, 'library', ref + '.json'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(Object.assign({}, base, r), null, 2) + '\n'); };
  put('official/an-official-lesson', { kind: 'lesson', base: 'anat', title: 'An official lesson', stops: [{ structure: 'fundus' }, { structure: 'ovary', side: 'L' }], review: [{ by: 'Dr A. Reviewer', date: '2026-11-30' }, { by: 'Dr B. Second' }], evidence: [{ citation: 'A. Author. A validation study. J Surg Educ 2026.', doi: '10.1000/xyz123' }] });
  put('reviewed/a-reviewed-remix', { kind: 'remix', base: 'ect', title: 'A reviewed remix', steps: { asp: { title: 'Aspirate' } }, review: [{ by: 'Dr C. Third', date: '2026-12-01' }] });
  put('validated/a-validated-lesson', { kind: 'lesson', base: 'anat', title: 'A validated lesson', stops: [{ structure: 'bladder' }], evidence: [{ citation: 'A study with no DOI.' }] });
  fs.writeFileSync(path.join(dir, 'library/index.json'), library(path.join(dir, 'library')));
  return dir;
}
const TESTS = { home: {}, lesson: { QUERY: 'r=community/ureter-at-hysterectomy' }, remix: {}, safety: {}, tiers: { ROOT: () => tiersRoot() }, make: { QUERY: 'make' } };
const want = process.argv.slice(2).length ? process.argv.slice(2) : ['check'].concat(Object.keys(TESTS)), streams = Math.min(2, +process.env.STREAMS || 1);
const run = name => new Promise(done => {
  const env = Object.assign({}, process.env); for (const k in TESTS[name] || {}) env[k] = typeof TESTS[name][k] === 'function' ? TESTS[name][k]() : TESTS[name][k];
  const args = name === 'check' ? [path.join(here, 'check.mjs')] : [path.join(here, 'shot.mjs'), path.join(out, name + '.png'), path.join(here, 'steps', name + '.mjs')];
  const t0 = Date.now(), p = spawn(process.execPath, args, { env, cwd: root }); let text = '';
  p.stdout.on('data', d => { text += d; }); p.stderr.on('data', d => { text += d; });
  p.on('close', code => { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, name + '.txt'), text);
    const pass = (text.match(/^PASS /gm) || []).length, fail = text.split('\n').filter(l => /^FAIL |^SCRIPT ERROR|^CONSOLE:|^pageerror|^(error|warning): /.test(l));
    done({ name, pass, fail, code, s: Math.round((Date.now() - t0) / 1000) }); });
});
const queue = want.slice(), results = [];
await Promise.all(Array.from({ length: streams }, async () => { while (queue.length) { const r = await run(queue.shift()); results.push(r); console.log((r.fail.length || r.code ? 'FAILED ' : 'passed ') + r.name.padEnd(7) + String(r.pass).padStart(3) + ' checks  ' + r.s + ' s' + r.fail.map(l => '\n    ' + l.slice(0, 300)).join('')); } }));
const bad = results.filter(r => r.fail.length || r.code);
console.log(results.reduce((n, r) => n + r.pass, 0) + ' checks passed in ' + results.length + ' tests' + (bad.length ? '; FAILED: ' + bad.map(r => r.name).join(', ') : '') + '. Each test\'s lines are in test/out/<name>.txt');
process.exit(bad.length ? 1 : 0);
