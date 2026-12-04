// Builds the studio's page: docs/index.html.
//   engine/<build>/   the simulator's source, copied unmodified from a named checkpoint of phillintheblank/tlh
//                     (engine/<build>/ENGINE.json says which, with a checksum of every file). Never edited here.
//   src/              the studio's own files. Its .js files are joined with the engine's in name order, as the engine
//                     joins its own, into one script inside the engine's page template.
//   docs/             what GitHub Pages serves: the page, the 3D library the engine uses (docs/vendor/, the engine's
//                     own built copy), and the library of recipes (docs/library/<tier>/<name>.json, written by hand or
//                     by the studio, and docs/library/index.json, which is made here from them).
// The page is the simulator's working page (every case), mouse only. What the template has for hand control is cut
// out below, each cut checked to have found exactly what it expects, so that a new engine build that moves any of it
// stops the build instead of passing unnoticed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
export const ENGINE = '2.2';
const edir = path.join(root, 'engine', ENGINE), sdir = path.join(root, 'src'), out = path.join(root, 'docs');
const read = f => fs.readFileSync(f, 'utf8'), list = d => fs.readdirSync(d).filter(f => f.endsWith('.js')).map(f => path.join(d, f));
const byName = (a, b) => path.basename(a).localeCompare(path.basename(b));

// The engine's template keeps what belongs to one of its sites between <!--@site--> markers: the studio takes the
// working simulator's ("main").
const only = (html, keep) => ['main', 'review', 'lab'].reduce((h, v) => (v === keep ? h.replace(new RegExp('<!--@/?' + v + '-->', 'g'), '') : h.replace(new RegExp('<!--@' + v + '-->[\\s\\S]*?<!--@/' + v + '-->', 'g'), '')), html);
const CONTROLS = `<div id="helpStd">
            <h3>Controls</h3>
            <ul class="keys">
              <li><b>Move</b><span>Swings the selected instrument about its port</span></li>
              <li><b>Auto depth</b><span>On to start: the tip follows the tissue under the pointer and the wheel moves the scope. A switch in the panel on the right turns it off.</span></li>
              <li><b>Wheel</b><span>With Auto depth off, slides the instrument in and out along its shaft (two fingers on a trackpad)</span></li>
              <li><b>Click, hold</b><span>Grasp, seal, cut with the hook, aspirate, place a bite</span></li>
              <li><b>Right-click or C</b><span>Fires the bipolar cut blade</span></li>
              <li><b>Space or X</b><span>Switch hands; the other holds its position</span></li>
              <li><b>Esc</b><span>Frees the cursor for the panels. Click the picture to take the instruments again.</span></li>
              <li><b id="keyNums">1 to 5</b><span>Change the selected hand's instrument</span></li>
              <li><b>W A S D, Q E</b><span>Uterine manipulator: tilt, deviate, push cephalad</span></li>
              <li><b>+ and &minus;, arrows</b><span>Advance and aim the scope</span></li>
            </ul>
            </div>`;
// Each: what it is, what to find (text, or a pattern), what to put there, and words the found part must contain.
const CUTS = [
  ['the page\'s title', '<title>MIGS Simulator</title>', '<title>laparoscape studio</title>\n<meta name="robots" content="noindex, nofollow">\n<meta name="description" content="laparoscape studio: surgical simulations made and shared by clinicians. An early preview.">'],
  ['the name in the bar', '<h1>MIGS Simulator</h1>', '<h1>laparoscape studio</h1>'],
  ['the hand-control switch in the bar', /^ *<button type="button" id="btnHands"[^\n]*\n/m, ''],
  ['the two Begin buttons', '<button type="button" class="primary" id="btnBeginHands">Begin with hand control</button><button type="button" class="ghost" id="btnBegin">Begin with the mouse</button>', '<button type="button" id="btnBeginHands" hidden></button><button type="button" class="primary" id="btnBegin">Begin</button>'], // the engine looks both up; a case that is mouse only keeps the first hidden
  ['the start sheet\'s controls', /<div id="helpStd">[\s\S]*?<\/div>/, CONTROLS, ['With your hands', 'With the mouse', 'id="keyNums"']],
  ['the hand-control calibration sheet and its cameras', / *<div id="calModal"[\s\S]*?<video id="camVideo2"[^>]*><\/video>\n/, '', ['calCanvas', 'camVideo"']],
  ['the note on mouse and hands', /<p class="ht-status" id="msNote">[^<]*<\/p>/, '<p class="ht-status" id="msNote">Move to swing the instrument about its port. With Auto depth on, the tip follows the tissue under the pointer and the wheel moves the scope; with it off, the wheel slides the instrument in and out.</p>', ['Hands:']],
  ['the hand-control panel', / *<section class="block handpanel">[\s\S]*?<\/section>\n/, '', ['htStatus', 'htOn']],
  ['the end of the head', '</head>', () => '<style>\n' + read(path.join(sdir, 'studio.css')) + '</style>\n</head>']
];
function cut(html) {
  for (const [what, find, put, must] of CUTS) {
    const all = typeof find === 'string' ? html.split(find).length - 1 : (html.match(new RegExp(find.source, find.flags + 'g')) || []).length;
    if (all !== 1) throw new Error('build: expected ' + what + ' once in the engine\'s template, and found it ' + all + ' times');
    const got = typeof find === 'string' ? find : html.match(find)[0];
    for (const m of must || []) if (!got.includes(m)) throw new Error('build: ' + what + ' is not what it was: "' + m + '" is not in it');
    html = html.replace(find, typeof put === 'function' ? put : () => put);
  }
  return html;
}

// The recipes in the library, each read by the studio's own reader (src/00-recipe-format.js, which uses nothing of the page).
export function recipeTools() { return new Function(read(path.join(sdir, '00-recipe-format.js')) + '\nreturn { RECIPE_FORMAT, RECIPE_TIERS, RECIPE_BASES, RECIPE_REF, recipeRead, recipeShown, recipePack, recipeUnpack, recipeSlug };')(); }
export function library(lib = path.join(out, 'library')) {
  const { RECIPE_TIERS, RECIPE_REF, recipeRead } = recipeTools(), items = [];
  for (const tier of RECIPE_TIERS) {
    const d = path.join(lib, tier); if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d).sort()) {
      const ref = tier + '/' + f.replace(/\.json$/, ''), got = RECIPE_REF.test(ref) && f.endsWith('.json') ? recipeRead(JSON.parse(read(path.join(d, f)))) : { error: 'its name must be small letters, digits and hyphens, ending .json' };
      if (got.error) throw new Error('library: ' + tier + '/' + f + ': ' + got.error);
      const r = got.recipe;
      if (r.engine !== ENGINE) throw new Error('library: ' + ref + ' was made on build ' + r.engine + ', and the page plays ' + ENGINE);
      if (tier === 'reviewed' && !(r.review && r.review.length && r.review.every(v => v.date && !r.authors.includes(v.by)))) throw new Error('library: ' + ref + ' is in the reviewed tier, so it must name its reviewers, none of them one of its authors, each with the date');
      if (tier === 'validated' && !(r.evidence && r.evidence.length)) throw new Error('library: ' + ref + ' is in the validated tier and cites no evidence');
      items.push({ ref, tier, kind: r.kind, base: r.base, title: r.title, summary: r.summary || '', authors: r.authors, version: r.version || '', updated: r.updated || '' });
    }
  }
  return JSON.stringify(items, null, 1) + '\n';
}
export function page() {
  const files = list(path.join(edir, 'js')).concat(list(sdir)).sort(byName);
  const js = 'const SITE = null, ENGINE = ' + JSON.stringify(ENGINE) + ';\n' + files.map(read).join('\n'); // SITE: the engine builds several sites from its source, and null is the working simulator
  return { html: cut(only(read(path.join(edir, 'template.html')), 'main')).replace('/*__JS__*/', () => js), order: files.map(f => path.basename(f)) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const p = page();
  fs.mkdirSync(path.join(out, 'library'), { recursive: true });
  fs.writeFileSync(path.join(out, 'index.html'), p.html);
  fs.writeFileSync(path.join(out, '.nojekyll'), '');
  fs.writeFileSync(path.join(out, 'library/index.json'), library());
  console.log('built docs/index.html', (p.html.length / 1024).toFixed(1) + ' KiB', 'on engine ' + ENGINE + (fs.existsSync(path.join(out, 'vendor/three.module.min.js')) ? '' : '  MISSING: docs/vendor/three.module.min.js'));
  console.log('script order:', p.order.join(' '));
}
