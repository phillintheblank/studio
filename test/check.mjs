// Checks that need no browser: that the engine is the copy it says it is, that the built page is what the source
// builds, that nothing of hand control is in it, and that the recipe format accepts and refuses what it should.
//   node test/check.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ENGINE, page, library, recipeTools } from '../build.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex');
let fails = 0; const ok = (name, pass, info) => { if (!pass) fails++; console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined && !pass ? ' ' + JSON.stringify(info) : '')); };

// ---- the engine ----
const E = JSON.parse(read('engine/' + ENGINE + '/ENGINE.json')), edir = 'engine/' + ENGINE + '/';
const changed = Object.keys(E.files).filter(f => !fs.existsSync(path.join(root, edir + f)) || sha(edir + f) !== E.files[f]);
const extra = fs.readdirSync(path.join(root, edir, 'js')).map(f => 'js/' + f).filter(f => !(f in E.files));
ok('the engine\'s files are the ones copied from ' + E.branch + ' (' + E.commit.slice(0, 7) + '), unchanged, and no others', E.build === ENGINE && !changed.length && !extra.length, { changed, extra });
ok('the 3D library is the engine\'s built copy', Object.keys(E.vendor).every(f => sha(f) === E.vendor[f]));
ok('the engine calls itself Build ' + ENGINE, read(edir + 'js/06z-cases.js').includes("const BUILD = 'Build " + ENGINE + "';"));

// ---- the built page ----
const p = page(), html = read('docs/index.html');
ok('docs/index.html is what the source builds', html === p.html, { built: p.html.length, onDisk: html.length });
ok('docs/library/index.json is what the library\'s recipes make', read('docs/library/index.json') === library());
const want = ['00-recipe-format.js', '00-s-first.js', '00-util.js', '01-scene.js', '02-post.js', '03-materials.js', '04-anatomy.js', '04b-retro.js', '05-instruments.js', '06-steps.js', '06a-hysterectomy.js', '06b-myomectomy.js', '06c-ectopic.js', '06d-cystectomy.js', '06e-supracervical.js', '06f-sacrocolpopexy.js', '06g-anatomy.js', '06h-pathology.js', '06z-cases.js', '07-ui.js', '08-hands-off.js', '08-mouse.js', '08s-recipe.js', '09-main.js', '09s-studio.js', '09t-make.js'];
ok('the script is the engine\'s files and the studio\'s in the order meant: the format and the recipe first, the recipe applied before the page starts, the studio\'s part and the builder last', JSON.stringify(p.order) === JSON.stringify(want), p.order);
const script = html.slice(html.indexOf('<script type="module">') + 22, html.lastIndexOf('</script>')), tmp = path.join(root, 'test/out/page-script.mjs');
fs.mkdirSync(path.dirname(tmp), { recursive: true }); fs.writeFileSync(tmp, script);
let parses = true; try { (await import('node:child_process')).execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); } catch (e) { parses = String(e.stderr).split('\n').slice(0, 6).join('\n'); }
ok('the page\'s script parses', parses === true, parses);
const ids = [...script.matchAll(/\$\('([A-Za-z0-9_-]+)'\)/g)].map(m => m[1]), missing = [...new Set(ids)].filter(id => !html.includes('id="' + id + '"') && !/^(cl-|inst-|hand|hudDev|dbH)$/.test(id) && !script.includes(".id = '" + id + "'"));
ok('every element the script looks up by name is in the page', !missing.length, missing);
const hands = ['mediapipe', 'getUserMedia', 'hand_landmarker', 'camVideo', 'calModal', 'calCanvas', 'id="btnHands"', 'id="htOn"', 'Begin with hand control', 'With your hands'].filter(w => html.includes(w));
ok('nothing of hand control is in the page: no camera code, no calibration sheet, no hand-control panel or button', !hands.length, hands);
ok('the page names itself, asks search engines not to list it, and loads nothing but its own files, the 3D library beside it and the typefaces', /<title>laparoscape studio<\/title>/.test(html) && html.includes('<meta name="robots" content="noindex, nofollow">') && JSON.stringify([...html.matchAll(/(?:src|href)="(https?:[^"]+)"/g)].map(m => m[1].split('/')[2])) === '["fonts.googleapis.com"]' && (script.match(/\bfetch\(/g) || []).length === 2 && !/XMLHttpRequest|sendBeacon|WebSocket|document\.cookie/.test(script));
const nonAscii = fs.readdirSync(path.join(root, 'src')).filter(f => /[^\x00-\x7f]/.test(read('src/' + f)));
ok('the studio\'s source is plain ASCII (special characters are written as escapes)', !nonAscii.length, nonAscii);

// ---- versions kept as they were published ----
// Each is its page as published, with the three addresses it loads from (the 3D library, a library recipe, the
// library's list) pointing one folder up.
const FROZEN = { 'v0.1': '419142e204057494158a796aab85a87f96026f0035ef65bcbaf87f4786aeb401' };
const moved = Object.keys(FROZEN).filter(v => !fs.existsSync(path.join(root, 'docs', v, 'index.html')) || sha('docs/' + v + '/index.html') !== FROZEN[v]);
ok('the versions kept under docs/ are as they were published: ' + Object.keys(FROZEN).join(', '), !moved.length, moved);

// ---- the recipe format ----
const T = recipeTools(), lesson = JSON.parse(read('docs/library/community/ureter-at-hysterectomy.json')), remix = JSON.parse(read('docs/library/community/ectopic-short-prompts.json'));
const err = (base, change) => { const r = JSON.parse(JSON.stringify(base)); change(r); return T.recipeRead(r).error || ''; };
ok('the two examples in the library are read whole', JSON.stringify(T.recipeRead(lesson).recipe) === JSON.stringify(lesson) && JSON.stringify(T.recipeRead(remix).recipe) === JSON.stringify(remix));
ok('what is not a recipe, or is from a newer format, is refused in words', /not a laparoscape recipe/.test(T.recipeRead(null).error) && /not a laparoscape recipe/.test(T.recipeRead([1]).error) && /not a laparoscape recipe/.test(T.recipeRead({ title: 'x' }).error) && /newer studio/.test(err(lesson, r => { r.format = 'laparoscape-recipe/3'; })) && /not a laparoscape recipe/.test(err(lesson, r => { r.format = 'laparoscape-recipe/0'; })));
ok('a part the format does not know is refused by name, at the top and inside a stop or a step', /does not know: "script"/.test(err(lesson, r => { r.script = 'alert(1)'; })) && /entry 2 has a part this studio does not know: "onclick"/.test(err(lesson, r => { r.stops[1].onclick = 'x'; })) && /Step "asp" has a part this studio does not know: "html"/.test(err(remix, r => { r.steps.asp.html = '<b>'; })) && /does not know: "__proto__"/.test(T.recipeRead(JSON.parse(JSON.stringify(lesson).replace('"title"', '"__proto__":{"x":1},"title"'))).error));
ok('a lesson cannot carry an operation\'s parts, nor a remix a lesson\'s; a case that is not the simulator\'s is refused', /does not know: "steps"/.test(err(lesson, r => { r.steps = {}; })) && /does not know: "stops"/.test(err(remix, r => { r.stops = []; })) && /must be a remix/.test(err(lesson, r => { r.base = 'tlh'; })) && /not one of the simulator's cases/.test(err(lesson, r => { r.base = 'constructor'; })) && /not one of the simulator's cases/.test(err(lesson, r => { r.base = 'lab'; })));
ok('what is missing or too long is said: title, authors, stops, a line of text', /title is missing/.test(err(lesson, r => { r.title = '  '; })) && /authors is missing/.test(err(lesson, r => { r.authors = []; })) && /at least one stop/.test(err(lesson, r => { r.stops = []; })) && /too long: 121 characters, and the most is 120/.test(err(lesson, r => { r.title = 'x'.repeat(121); })) && /has 9 lines, and the most is 8/.test(err(remix, r => { r.steps.asp.text = Array(9).fill('x'); })) && /has 81 entries/.test(err(lesson, r => { r.stops = Array(81).fill({ structure: 'ip' }); })) && /too large/.test(err(remix, r => { for (let i = 0; i < 40; i++) r.steps['s' + i] = { text: Array(8).fill('y'.repeat(499)) }; })));
ok('names from the simulator\'s menu must be written as names; a side is R or L; a date is a date; a DOI is a DOI', /not a name the simulator uses/.test(err(lesson, r => { r.stops[0].structure = 'ip<script>'; })) && /not a name the simulator uses/.test(err(remix, r => { r.steps['a b'] = {}; })) && /side must be R or L/.test(err(lesson, r => { r.stops[0].side = 'left'; })) && /date written as/.test(err(lesson, r => { r.updated = 'yesterday'; })) && /DOI must be written/.test(err(lesson, r => { r.evidence = [{ citation: 'A study', doi: 'javascript:alert(1)' }]; })) && /library address/.test(err(lesson, r => { r.basedOn.ref = '../../x'; })) && /must be words/.test(err(lesson, r => { r.title = { toString: 1 }; })));
const look = { pan: [1.234, -0.5], zoom: 2, uterus: { yaw: -0.4, pitch: 0.6, push: 0 }, pressP: true }, two = JSON.parse(JSON.stringify(lesson)); two.format = 'laparoscape-recipe/2'; two.stops[0].look = look;
const read2 = T.recipeRead(two).recipe;
ok('format 2 is format 1 with the look of the picture at a stop: read whole, its numbers kept to two places; a format 1 recipe is read as format 1 and cannot carry one', T.RECIPE_FORMAT === 'laparoscape-recipe/2' && T.recipeRead(lesson).recipe.format === 'laparoscape-recipe/1' && read2.format === 'laparoscape-recipe/2' && JSON.stringify(read2.stops[0].look) === '{"pan":[1.23,-0.5],"zoom":2,"uterus":{"yaw":-0.4,"pitch":0.6,"push":0},"pressP":true}' && /entry 1 has a part this studio does not know: "look"/.test(err(lesson, r => { r.stops[0].look = look; })));
ok('a look must be small numbers and nothing else', /small numbers/.test(err(two, r => { r.stops[0].look.zoom = 1e9; })) && /small numbers/.test(err(two, r => { r.stops[0].look.pan = ['1', 2]; })) && /two numbers/.test(err(two, r => { r.stops[0].look.pan = [1]; })) && /does not know: "script"/.test(err(two, r => { r.stops[0].look.script = 'x'; })) && /does not know: "roll"/.test(err(two, r => { r.stops[0].look.uterus.roll = 1; })) && /yes or no/.test(err(two, r => { r.stops[0].look.pressP = 'yes'; })) && !('look' in T.recipeRead(Object.assign({}, two, { stops: [{ structure: 'ip', look: {} }] })).recipe.stops[0]));
const messy = T.recipeRead(Object.assign({}, lesson, { title: '  The\tureter\n at‮ hysterectomy ⁠ ', summary: undefined })).recipe;
ok('words are kept on one line, without control characters or characters that reverse the writing', messy.title === 'The ureter at hysterectomy' && !('summary' in messy), messy.title);
const shown = T.recipeShown({ a: 'x < 2 cm & y > 3', b: ['<img src=x onerror=1>', '&lt;'], c: { d: 'AT&T', n: 3 } });
ok('shown, every < and & is followed by a mark that stops it starting a tag or a character reference, and nothing else is changed', shown.a === 'x <⁠ 2 cm &⁠ y > 3' && shown.b[0] === '<⁠img src=x onerror=1>' && shown.b[1] === '&⁠lt;' && shown.c.d === 'AT&⁠T' && shown.c.n === 3);
const link = await T.recipePack(lesson), back = await T.recipeUnpack(link), plain = 'u.' + Buffer.from(JSON.stringify(remix)).toString('base64url');
let damaged = []; for (const bad of [link.slice(0, -9), 'z.' + link.slice(9), link.replace('z.', 'q.'), 'z.!!!', '']) try { await T.recipeUnpack(bad); damaged.push('opened: ' + bad.slice(0, 12)); } catch (e) { if (!/damaged/.test(e.message)) damaged.push(e.message); }
ok('a recipe packed into a link comes back the same; one that could not be squeezed is read too; a damaged link is said to be damaged', link.startsWith('z.') && JSON.stringify(back) === JSON.stringify(lesson) && JSON.stringify(await T.recipeUnpack(plain)) === JSON.stringify(remix) && !damaged.length, damaged);
const zlib = await import('node:zlib'), bomb = 'z.' + zlib.deflateRawSync(Buffer.alloc(8e6, 32)).toString('base64url'); let bombed = ''; try { await T.recipeUnpack(bomb); } catch (e) { bombed = e.message; }
ok('a link that unpacks to something huge is stopped', /too large/.test(bombed), bombed);
console.log('links: the example lesson ' + (link.length + 3) + ' characters, the example remix ' + ((await T.recipePack(remix)).length + 3));
console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
