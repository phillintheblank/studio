// The tiers of the library, on a copy of the site that has a recipe in each (test/run.mjs makes it and serves it:
// ROOT=test/out/tiers). A recipe's tier is the folder it is kept in. Official, expert-reviewed and validated recipes
// say who reviewed them and what evidence they have; the front page lists every tier; and a recipe's card gives a
// link to it, saves it as a file and leads back to the front page.
import fs from 'node:fs';
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const ok = (name, pass, info) => console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : ''));
  const look = () => ev(() => { const st = window.__studio.STUDIO, q = x => document.querySelector(x), all = x => [...document.querySelectorAll(x)]; return { tier: st.tier, ref: st.ref, chips: all('.tier').map(e => e.textContent + '|' + e.className + '|' + e.title), lines: all('.rcp-line').map(e => e.textContent), say: q('.rcp-tier') && q('.rcp-tier').textContent, doi: all('.rcp-line a').map(a => [a.textContent, a.href, a.target, a.rel]), id: window.__sim.CASE.id }; });
  await page.waitForSelector('.lib-row');
  let m = await ev(() => [...document.querySelectorAll('.lib-row')].map(a => a.querySelector('.tier').textContent + ': ' + a.querySelector('b').textContent + ' ' + a.getAttribute('href').replace(/^.*\?/, '?')));
  ok('the front page lists the library tier by tier: official, expert-reviewed, validated, then community', m.length === 5 && /^Official: An official lesson \?r=official\/an-official-lesson$/.test(m[0]) && /^Expert-reviewed: A reviewed remix/.test(m[1]) && /^Validated: A validated lesson/.test(m[2]) && /^Community: /.test(m[3]) && /^Community: /.test(m[4]), m);
  await page.click('.lib-row'); await page.waitForFunction(() => window.__simBooted && window.__studio && window.__studio.STUDIO.raw);
  let a = await look();
  ok('an official recipe is marked Official in the bar and on its card, and says who reviewed it and what evidence it has, with the DOI as a link', a.tier === 'official' && a.ref === 'official/an-official-lesson' && a.chips.length === 2 && a.chips.every(c => /^Official\|tier official\|In the laparoscape library, chosen by its editor\.$/.test(c)) && a.lines.includes('Reviewed by Dr A. Reviewer (2026-11-30), Dr B. Second.') && a.lines.some(l => /^Evidence: A. Author\. A validation study\. J Surg Educ 2026\. doi:10\.1000\/xyz123$/.test(l)) && JSON.stringify(a.doi) === '[["doi:10.1000/xyz123","https://doi.org/10.1000/xyz123","_blank","noopener"]]' && /^In the laparoscape library, chosen by its editor\. It plays on simulator build 2\.2\.$/.test(a.say), a);
  await page.open('?r=reviewed/a-reviewed-remix'); const b = await look();
  await page.open('?r=validated/a-validated-lesson'); const c = await look();
  ok('a reviewed recipe is marked Expert-reviewed and names its reviewer; a validated one is marked Validated and cites its evidence', b.tier === 'reviewed' && b.id === 'ect' && /^Expert-reviewed\|tier reviewed\|/.test(b.chips[0]) && b.lines.includes('Reviewed by Dr C. Third (2026-12-01).') && /reviewed by a surgeon other than its authors/.test(b.say) && c.tier === 'validated' && /^Validated\|tier validated\|/.test(c.chips[0]) && c.lines.some(l => /^Evidence: A study with no DOI\./.test(l)) && !c.doi.length && /published evidence/.test(c.say), { b, c });
  // the same file carried in a link is a community recipe, whatever it says of itself
  const raw = JSON.parse(fs.readFileSync(process.env.ROOT + '/library/official/an-official-lesson.json', 'utf8'));
  const packed = await ev(r => window.__studio.recipePack(r), raw), whole = await ev(r => JSON.stringify(window.__studio.recipeRead(r).recipe), raw); // whole: everything in it, in the order the studio keeps a recipe's parts
  await page.open('#r=' + packed); const d = await look();
  ok('the official recipe\'s own file, carried in a link, is Community: its reviewers and evidence are not shown', d.tier === 'community' && d.ref === null && /^Community\|tier community\|Not reviewed by laparoscape/.test(d.chips[0]) && !d.lines.some(l => /Reviewed by|Evidence/.test(l)) && !d.doi.length && /opened from a link or a file/.test(d.say), d);
  // ---- a link to it ----
  await page.click('.rcp .cta button:has-text("Copy a link")'); await page.waitForFunction(() => document.querySelector('.rcp-said').textContent || document.querySelector('.rcp-url'));
  m = await ev(async () => ({ said: document.querySelector('.rcp-said').textContent, clip: await navigator.clipboard.readText().catch(() => null), shown: (document.querySelector('.rcp-url') || {}).value || null, here: location.origin + location.pathname }));
  const url1 = m.clip || m.shown;
  ok('Copy a link, for a recipe that came in a link, gives a link that carries the whole recipe', !!url1 && url1.startsWith(m.here + '#r=z.') && JSON.stringify(await ev(u => window.__studio.recipeUnpack(u.split('#r=')[1]), url1)) === whole, { said: m.said, clip: !!m.clip, shown: !!m.shown, len: url1 && url1.length });
  await page.open('?r=official/an-official-lesson');
  await page.click('.rcp .cta button:has-text("Copy a link")'); await page.waitForFunction(() => document.querySelector('.rcp-said').textContent || document.querySelector('.rcp-url'));
  m = await ev(async () => ({ clip: await navigator.clipboard.readText().catch(() => null), shown: (document.querySelector('.rcp-url') || {}).value || null, here: location.origin + location.pathname }));
  ok('for a recipe in the library it gives the recipe\'s short address there', (m.clip || m.shown) === m.here + '?r=official/an-official-lesson', m);
  // ---- a file of it ----
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.rcp .cta button:has-text("Save it as a file")')]);
  const saved = fs.readFileSync(await dl.path(), 'utf8');
  ok('Save it as a file saves the whole recipe, under a name made from its title', dl.suggestedFilename() === 'an-official-lesson.json' && JSON.stringify(JSON.parse(saved)) === whole && (await ev(() => document.querySelector('.rcp-said').textContent)) === 'Saved.', { name: dl.suggestedFilename() });
  // ---- and back ----
  await Promise.all([page.waitForEvent('load'), page.click('.rcp .cta a:has-text("All simulations")')]); await page.waitForFunction(() => window.__simBooted && window.__studio);
  m = await ev(() => ({ raw: window.__studio.STUDIO.raw, search: location.search, hash: location.hash, cases: document.querySelectorAll('#caseList .case').length, shown: getComputedStyle(document.querySelector('#caseList')).display !== 'none', anat: window.__sim.CASES.anat.name }));
  ok('All simulations leads from a library recipe back to the front page, with the simulator as it was', m.raw === null && m.search === '' && m.hash === '' && m.cases === 7 && m.shown && m.anat === 'Pelvic anatomy', m);
  await page.open('#r=' + packed);
  await Promise.all([page.waitForEvent('load'), page.click('.rcp .cta a:has-text("All simulations")')]); await page.waitForFunction(() => window.__simBooted && window.__studio);
  m = await ev(() => ({ raw: window.__studio.STUDIO.raw, hash: location.hash, cases: document.querySelectorAll('#caseList .case').length, anat: window.__sim.CASES.anat.name }));
  ok('and from a recipe carried in a link', m.raw === null && m.hash === '' && m.cases === 7 && m.anat === 'Pelvic anatomy', m);
}
