// Takes a build of the simulator into engine/<build>/, unmodified, and writes down where it came from.
//   node tools/engine.mjs <path to a checkout of phillintheblank/tlh> <build> <its checkpoint branch>
//   node tools/engine.mjs ../tlh 2.2 checkpoint/v2.2-cul-de-sac-sheet
// The checkout must be at that branch's commit with nothing changed in it. Copied: every file of src/js except hand
// control (08-hands.js), the engine's own stand-in for hand control (src/review/08-hands-off.js), the page template,
// and the engine's built copy of the 3D library (to docs/vendor/, where the studio's page loads it from).
// engine/<build>/ENGINE.json records the commit and a checksum of each file; test/check.mjs holds the copy to it.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), [src, build, branch] = process.argv.slice(2);
if (!src || !build || !branch) { console.log('usage: node tools/engine.mjs <tlh checkout> <build> <checkpoint branch>'); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', src, ...a], { encoding: 'utf8' }).trim();
const commit = git('rev-parse', 'HEAD'), at = git('ls-remote', 'origin', 'refs/heads/' + branch).split(/\s+/)[0];
if (commit !== at) { console.log('the checkout is at ' + commit.slice(0, 7) + ', and ' + branch + ' is ' + (at ? at.slice(0, 7) : 'not a branch of its origin')); process.exit(1); }
if (git('status', '--porcelain', '--', 'src', 'docs/vendor')) { console.log('the checkout has changes in src/ or docs/vendor/'); process.exit(1); }
if (!fs.readFileSync(path.join(src, 'src/js/06z-cases.js'), 'utf8').includes("const BUILD = 'Build " + build + "';")) { console.log('that checkout is not Build ' + build); process.exit(1); }
const dst = path.join(root, 'engine', build), files = {}, sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const take = (from, to, name) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(src, from), to); files[name] = sha(to); };
fs.rmSync(dst, { recursive: true, force: true });
for (const f of fs.readdirSync(path.join(src, 'src/js')).filter(f => f.endsWith('.js') && f !== '08-hands.js').sort()) take('src/js/' + f, path.join(dst, 'js', f), 'js/' + f);
take('src/review/08-hands-off.js', path.join(dst, 'js/08-hands-off.js'), 'js/08-hands-off.js');
take('src/template.html', path.join(dst, 'template.html'), 'template.html');
const lib = path.join(root, 'docs/vendor/three.module.min.js'); fs.mkdirSync(path.dirname(lib), { recursive: true }); fs.copyFileSync(path.join(src, 'docs/vendor/three.module.min.js'), lib);
fs.writeFileSync(path.join(dst, 'ENGINE.json'), JSON.stringify({ build, from: 'https://github.com/phillintheblank/tlh', branch, commit, 'left out': 'src/js/08-hands.js (hand control); js/08-hands-off.js is src/review/08-hands-off.js, the engine\'s own stand-in for it', files, vendor: { 'docs/vendor/three.module.min.js': sha(lib) } }, null, 1) + '\n');
console.log('engine ' + build + ' taken from ' + commit.slice(0, 7) + ': ' + Object.keys(files).length + ' files');
