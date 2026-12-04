// The studio's front page, with no recipe: the simulator's seven cases, mouse only, Auto depth on to start; the list of
// what is in the library; settings kept under the studio's own names, leaving alone what the simulator has saved at the
// same web address; an address that names no recipe; and opening a recipe from a file.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const LIB = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../docs/library/community/');
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const ok = (name, pass, info) => console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : ''));
  const T = dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.ceil(dt / 0.033));
  const others = () => ev(() => JSON.stringify(Object.keys(localStorage).filter(k => !k.startsWith('studio.')).sort().map(k => [k, localStorage.getItem(k)])));
  // as if the simulator, at the same address, had saved settings of its own
  await ev(() => { localStorage.clear(); localStorage.setItem('tlh.case.v1', 'myo'); localStorage.setItem('tlh.depth.v1', JSON.stringify({ auto: false, fulcrum: true, flip: true, wheel: 2 })); localStorage.setItem('tlh.anat.v1', JSON.stringify({ mode: 'name', set: 'retro', path: ['fib'], figo: ['5'], cyst: [] })); localStorage.setItem('tlh.quality.v1', 'low'); });
  const theirs = await others();
  await page.open(''); await page.waitForSelector('.lib-row');
  let m = await ev(() => { const s = window.__sim, st = window.__studio.STUDIO, q = x => document.querySelector(x), all = x => [...document.querySelectorAll(x)];
    return { id: s.CASE.id, cases: all('#caseList .case').map(b => b.querySelector('b').textContent), list: getComputedStyle(q('#caseList')).display, rows: all('.lib-row').map(a => [a.querySelector('.tier').textContent, a.querySelector('b').textContent, a.getAttribute('href')]), raw: st.raw, tier: st.tier, err: st.error, heads: all('.rcp h3').map(h => h.textContent), eyebrow: q('.rcp .eyebrow').textContent, auto: s.DEPTH.auto, autoOn: q('#btnAuto').classList.contains('on'), fulcrum: s.DEPTH.fulcrum, wheel: s.DEPTH.wheel, qual: q('#selQ').value, mode: s.AX.mode, figo: s.AX.figo.length, title: document.title, brand: q('.brand h1').textContent, chip: !!q('.brand .tier'), build: q('#brandSub').textContent }; });
  ok('the front page is the simulator\'s seven cases under the studio\'s name, with no recipe in play', m.cases.length === 7 && m.list !== 'none' && m.raw === null && m.tier === null && !m.err && m.title === 'laparoscape studio' && m.brand === 'laparoscape studio' && !m.chip && /^Build 2\.2 /.test(m.build) && /Preview 0\.2$/.test(m.eyebrow), { cases: m.cases.length, title: m.title, build: m.build });
  ok('it lists what is in the library, each with its tier and an address of its own', m.rows.length === 2 && m.rows.every(r => r[0] === 'Community' && /\?r=community\/[a-z-]+$/.test(r[2])) && m.rows.some(r => r[1] === 'The ureter at hysterectomy') && m.heads.join('|') === 'Made with the studio|The simulator\'s own cases', m.rows);
  ok('what the simulator saved at this address is not used: the page opens on the hysterectomy, with Auto depth on, the tour and its own picture quality', m.id === 'tlh' && m.auto && m.autoOn && !m.fulcrum && m.wheel === 1 && m.qual === 'auto' && m.mode === 'tour' && m.figo === 0, { id: m.id, auto: m.auto, fulcrum: m.fulcrum, qual: m.qual, mode: m.mode });
  m = await ev(() => { const a = document.querySelector('.rcp .cta a.primary'), c = getComputedStyle(a); return { text: a.textContent, ink: c.color, on: c.backgroundColor, href: a.getAttribute('href') }; });
  ok('it offers Make a lesson, in letters that show on the button', m.text === 'Make a lesson' && m.ink !== m.on && /\?make$/.test(m.href), m);
  // ---- mouse only ----
  const begins = [];
  for (let i = 1; i <= 7; i++) { await page.click('#caseList .case:nth-child(' + i + ')'); begins.push(await ev(() => { const b = document.getElementById('btnBegin'), h = document.getElementById('btnBeginHands'); return [window.__sim.CASE.id, b.textContent, b.className, h.hidden && getComputedStyle(h).display === 'none']; })); }
  m = await ev(() => ({ hands: ['btnHands', 'htOn', 'calModal', 'camVideo'].filter(id => document.getElementById(id)), panel: !!document.querySelector('.handpanel'), status: window.__sim.HT.status, help: document.getElementById('helpStd').textContent, note: document.getElementById('msNote').textContent }));
  ok('every case has the one way to begin, with the mouse, and nothing of hand control is on the page', begins.map(b => b[0]).join() === 'tlh,myo,ect,cyst,lsh,scp,anat' && begins.every(b => b[1] === 'Begin' && b[2] === 'primary' && b[3]) && !m.hands.length && !m.panel && m.status === 'off' && !/hand control|camera/i.test(m.help + m.note) && /Auto depth/.test(m.help), { begins, hands: m.hands });
  // ---- settings under the studio's own names ----
  await page.click('#caseList .case:nth-child(3)'); await page.click('#btnAuto');
  m = await ev(() => ({ keys: Object.keys(localStorage).filter(k => k.startsWith('studio.')).sort(), depth: localStorage.getItem('studio.tlh.depth.v1'), kase: localStorage.getItem('studio.tlh.case.v1') }));
  ok('a case chosen and a depth setting changed are saved under the studio\'s names', m.kase === 'ect' && /"auto":false/.test(m.depth), m);
  await page.open('');
  m = await ev(() => ({ id: window.__sim.CASE.id, auto: window.__sim.DEPTH.auto }));
  ok('and are used the next time: Auto depth on is where it starts, not a rule', m.id === 'ect' && m.auto === false, m);
  await page.click('#btnAuto'); await page.click('#caseList .case:nth-child(1)');
  ok('what the simulator saved is as it was', (await others()) === theirs);
  // ---- the simulator itself ----
  await page.click('#btnBegin'); await T(1.2);
  m = await ev(() => { const s = window.__sim, n = s.next(); s.ui(); return { run: s.S.running, hidden: document.getElementById('startCard').hidden, steps: s.STEPS.length, act: n && n.act, no: document.getElementById('stepNo').textContent, insts: document.querySelectorAll('#insts .inst').length }; });
  ok('Begin starts the hysterectomy as the simulator has it: 21 steps, five instruments, the first prompt', m.run && m.hidden && m.steps === 21 && m.insts === 5 && !!m.act && m.no === 'Step 1 of 21', m);
  // ---- an address that names no recipe ----
  const said = async rest => { await page.open(rest); return ev(() => ({ notice: (document.querySelector('.rcp .notice') || {}).textContent || '', cases: document.querySelectorAll('#caseList .case').length, raw: window.__studio.STUDIO.raw, tier: window.__studio.STUDIO.tier, recipe: document.body.classList.contains('recipe') })); };
  const a = await said('?r=community/no-such-recipe'), b = await said('?r=..%2F..%2Fsecret'), c = await said('#r=z.AAAA'), d = await said('?r=community/Ureter');
  for (let i = page.studioErrors.length - 1; i >= 0; i--) if (/404/.test(page.studioErrors[i])) page.studioErrors.splice(i, 1); // the missing file is meant
  ok('an address for a recipe that is not in the library, is not written as one, or is damaged says so and shows the front page', /could not be opened\. There is no recipe at that address/.test(a.notice) && /does not name a recipe/.test(b.notice) && /does not name a recipe/.test(d.notice) && /This link is damaged/.test(c.notice) && [a, b, c, d].every(x => x.cases === 7 && x.raw === null && x.tier === null && !x.recipe), [a.notice, b.notice, c.notice]);
  // ---- a recipe from a file ----
  await page.open(''); await page.waitForSelector('.lib-row');
  await page.setInputFiles('.rcp input[type=file]', { name: 'notes.json', mimeType: 'application/json', buffer: Buffer.from('{"hello": 1}') }); await page.waitForFunction(() => document.querySelector('.rcp-said').textContent);
  const no1 = await ev(() => document.querySelector('.rcp-said').textContent);
  await ev(() => { document.querySelector('.rcp-said').textContent = ''; });
  await page.setInputFiles('.rcp input[type=file]', { name: 'photo.json', mimeType: 'application/json', buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]) }); await page.waitForFunction(() => document.querySelector('.rcp-said').textContent);
  const no2 = await ev(() => document.querySelector('.rcp-said').textContent);
  ok('a file that is not a recipe is refused in words, and the page stays as it is', /could not be opened\. This is not a laparoscape recipe/.test(no1) && /could not be opened\. This file is not a laparoscape recipe/.test(no2) && (await ev(() => window.__studio.STUDIO.raw)) === null, [no1, no2]);
  await Promise.all([page.waitForEvent('load'), page.setInputFiles('.rcp input[type=file]', LIB + 'ureter-at-hysterectomy.json')]);
  await page.waitForFunction(() => window.__simBooted && window.__studio);
  m = await ev(() => { const st = window.__studio.STUDIO; return { hash: location.hash.slice(0, 5), search: location.search, title: st.raw && st.raw.title, tier: st.tier, ref: st.ref, id: window.__sim.CASE.id, n: window.__sim.STEPS.length, card: document.querySelector('.rcp').textContent }; });
  ok('a recipe file opens as a recipe carried in the address: community, with no place in the library', m.hash === '#r=z.' && m.title === 'The ureter at hysterectomy' && m.tier === 'community' && m.ref === null && m.id === 'anat' && m.n === 9 && /opened from a link or a file/.test(m.card), { hash: m.hash, tier: m.tier, ref: m.ref, n: m.n });
  // ---- a link pasted into the address bar of a tab that is already on the studio ----
  await page.open(''); const packed = await ev(async () => window.__studio.recipePack(await (await fetch('./library/community/ectopic-short-prompts.json')).json()));
  await Promise.all([page.waitForEvent('load'), ev(h => { location.hash = h; }, 'r=' + packed)]); await page.waitForFunction(() => window.__simBooted && window.__studio);
  m = await ev(() => ({ id: window.__sim.CASE.id, tier: window.__studio.STUDIO.tier, title: window.__studio.STUDIO.raw && window.__studio.STUDIO.raw.title }));
  ok('an address that changes only after its # still opens the recipe it carries', m.id === 'ect' && m.tier === 'community' && /short prompts$/.test(m.title), m);
  ok('throughout, nothing but the studio\'s own names was written to the browser\'s storage', (await others()) === theirs && (await ev(() => Object.keys(localStorage).filter(k => k.startsWith('studio.')).sort().join())) === 'studio.tlh.case.v1,studio.tlh.depth.v1', await ev(() => Object.keys(localStorage)));
}
