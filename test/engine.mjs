// Runs the simulator's own tests against the studio's page, to see that with no recipe it is still the simulator.
//   TLH=/path/to/a/checkout/of/phillintheblank/tlh node test/engine.mjs [names...]
// The checkout must be at the commit engine/<build>/ENGINE.json names; it is only read. Each test is the engine's
// script (test/steps/<name>.mjs there) run by the engine's own harness with ROOT set to this repository's docs/.
// Left out: the tests of hand control, of the review site and of the lab, none of which the studio's page has.
// The studio's page differs from the simulator's in two ways that the engine's tests notice: it saves settings under
// names of its own, and it starts with Auto depth on. Checks that look for the simulator's saved names, and the one
// test that takes manual depth as the start (free), therefore fail on the page as published. PLAIN=1 runs the tests
// on a copy of the page with those two things put back (test/out/plain/), to show that nothing else differs.
// Two at a time, which is as many as a machine with two cores carries. Never build while it runs.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ENGINE } from '../build.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..'), out = path.join(here, process.env.PLAIN ? 'out/engine-plain' : 'out/engine'), tlh = process.env.TLH && path.resolve(process.env.TLH);
const E = JSON.parse(fs.readFileSync(path.join(root, 'engine', ENGINE, 'ENGINE.json'), 'utf8'));
if (!tlh || execFileSync('git', ['-C', tlh, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() !== E.commit) { console.log('set TLH to a checkout of phillintheblank/tlh at ' + E.commit.slice(0, 7) + ' (' + E.branch + ')'); process.exit(1); }
let site = path.join(root, 'docs');
if (process.env.PLAIN) {
  site = path.join(here, 'out/plain'); fs.rmSync(site, { recursive: true, force: true }); fs.cpSync(path.join(root, 'docs'), site, { recursive: true });
  let html = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
  for (const [from, to, n] of [["'studio.' + k", "k", 2], ['DEPTH.auto = true;', 'DEPTH.auto = false;', 1]]) { if (html.split(from).length - 1 !== n) throw new Error('the page no longer has "' + from + '" ' + n + ' times'); html = html.split(from).join(to); }
  fs.writeFileSync(path.join(site, 'index.html'), html);
}
const flow = (q, mode) => ({ script: 'flow', env: Object.assign({ MODE: mode || 'mouse' }, q ? { QUERY: q } : {}) });
const TESTS = {
  tlh: {}, hazards: {}, lsh: {}, scp: {}, cyst: {}, ect: {}, myo: {}, free: {}, limits: {}, anat: {}, anatquiz: {}, fib: {}, ovcyst: {}, drape: {}, adnexa: {},
  'flow-tlh': flow(), 'flow-scp': flow('case=scp'), 'flow-lsh': flow('case=lsh'), 'flow-myo': flow('case=myo'), 'flow-ect': flow('case=ect'), 'flow-cyst': flow('case=cyst'), 'flow-free': flow('', 'free'),
  'flow-remix': flow('r=community/ectopic-short-prompts') // the example remix, played through by the engine's scripted player
};
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TESTS);
fs.mkdirSync(out, { recursive: true }); console.log('the engine\'s tests on ' + (process.env.PLAIN ? 'a copy of the studio\'s page with the simulator\'s saved names and manual depth put back' : 'the studio\'s page as published'));
const run = name => new Promise(done => {
  const t = TESTS[name], t0 = Date.now(), p = spawn(process.execPath, ['test/shot.mjs', path.join(out, name + '.png'), 'test/steps/' + (t.script || name) + '.mjs'], { cwd: tlh, env: Object.assign({}, process.env, t.env, { ROOT: site }) }); let text = '';
  p.stdout.on('data', d => { text += d; }); p.stderr.on('data', d => { text += d; });
  p.on('close', code => { fs.writeFileSync(path.join(out, name + '.txt'), text);
    const pass = (text.match(/^PASS /gm) || []).length, fail = text.split('\n').filter(l => /^FAIL |^SCRIPT ERROR|^CONSOLE:|^NO PROGRESS/.test(l)).concat(t.script === 'flow' && !/"score":\{"pts":100/.test(text) ? ['the play-through did not end at 100'] : []), score = t.script === 'flow' ? (text.match(/"score":\{"pts":(\d+)/) || [])[1] || 'none: it did not finish' : '';
    done({ name, pass, fail, code, score, s: Math.round((Date.now() - t0) / 1000) }); });
});
const queue = want.slice(), results = [];
await Promise.all([0, 1].map(async () => { while (queue.length) { const r = await run(queue.shift()); results.push(r); console.log((r.fail.length || r.code ? 'FAILED ' : 'passed ') + r.name.padEnd(11) + String(r.pass).padStart(3) + ' checks' + (r.score ? '  score ' + r.score : '') + '  ' + r.s + ' s' + r.fail.map(l => '\n    ' + l.slice(0, 260)).join('')); } }));
const bad = results.filter(r => r.fail.length || r.code);
console.log(results.reduce((n, r) => n + r.pass, 0) + ' of the engine\'s checks passed in ' + results.length + ' tests' + (bad.length ? '; with failures: ' + bad.map(r => r.name).join(', ') : '') + '. Each test\'s lines are in ' + path.relative(root, out) + '/<name>.txt');
