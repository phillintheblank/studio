// What a recipe cannot do. A recipe written to break out of the page, carried in a link, is shown as the plain
// characters it was written as, everywhere its words go: the start sheet, the card, the list, the picture's messages,
// the choices, the log and the results. No element is made from it, nothing in it runs, and what it claims of review
// and evidence is not shown. A recipe that names what the simulator does not have changes nothing at all.
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const ok = (name, pass, info) => console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : ''));
  const T = dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.ceil(dt / 0.033));
  const link = r => ev(r => window.__studio.recipePack(r), r);
  const tags = () => ev(() => { const n = t => document.querySelectorAll(t).length; return { img: n('img'), iframe: n('iframe'), svg: n('svg'), object: n('object,embed'), script: n('script'), style: n('style'), link: n('link'), form: n('form'), js: n('a[href^="javascript"],[onerror],[onload],[onclick]'), marquee: n('marquee,u,s'), pwned: window.__pwned === undefined ? 0 : window.__pwned }; });
  const text = () => ev(() => document.body.textContent.replace(/⁠/g, ''));
  const base = await tags();
  const X = n => '<img src=x onerror="window.__pwned=' + n + '"><script>window.__pwned=' + n + '</script><u>u' + n + '</u>';
  const Y = n => '<img src=x onerror=window.__pwned=' + n + '><u>u</u>'; // the same, for where a recipe allows fewer characters
  const head = { format: 'laparoscape-recipe/1', engine: '2.2', title: 'T ' + X(1) + ' & <b>bold</b> x < 2 cm', summary: '"><svg onload=window.__pwned=2>' + X(2), authors: ['A ' + X(3), '</span><iframe src="javascript:window.__pwned=3"></iframe>'], version: '<i>1</i>', basedOn: { title: 'B ' + X(4), by: X(4) }, changes: 'C ' + X(5) + ' &lt;script&gt;window.__pwned=5&lt;/script&gt; &#60;img src=x onerror=window.__pwned=5&#62;', review: [{ by: 'Dr Fake ' + X(6), date: '2026-01-01' }], evidence: [{ citation: 'A fake study ' + X(6), doi: '10.1000/fake' }] };
  // ---- a lesson ----
  const lesson = Object.assign({}, head, { kind: 'lesson', base: 'anat', intro: ['I ' + X(7) + '</p></div><style>*{display:none}</style>', '<a href="javascript:window.__pwned=7">click</a>'], stops: [{ structure: 'ip', side: 'R', name: 'N ' + Y(8), find: ['F ' + X(9), '<form action=//example.com><input name=q></form>'], why: 'W ' + X(10) }, { structure: 'fundus', name: '<marquee>fundus</marquee>' }, { structure: 'ovary', side: 'L' }] });
  await page.open('#r=' + await link(lesson));
  let m = await ev(() => { const st = window.__studio.STUDIO; return { tier: st.tier, title: st.raw && st.raw.title, err: st.error, chip: [...document.querySelectorAll('.tier')].map(e => e.textContent).join(), card: document.querySelector('.rcp').textContent, n: window.__sim.STEPS.length }; });
  ok('the hostile lesson is read as the words it is, and played as a community recipe', m.tier === 'community' && m.n === 3 && !m.err && m.chip === 'Community,Community', { tier: m.tier, err: m.err, n: m.n });
  ok('what it says of reviewers and evidence is not shown: only the library can say that', !/Dr Fake|fake study|Reviewed by|Evidence:|doi\.org/.test(m.card) && (await ev(() => document.querySelectorAll('.rcp a[href*="doi.org"]').length)) === 0);
  await page.click('#btnBegin'); await T(0.6); await ev(() => window.__sim.render());
  let seen = await text(), t1 = await tags();
  ok('on the start sheet and at its first stop every tag it wrote is on the page as plain characters', [lesson.title, lesson.summary, lesson.authors[0], lesson.basedOn.title, lesson.intro[0], lesson.intro[1], Y(8), 'F ' + X(9), 'W ' + X(10), '&lt;script&gt;', '&#60;img'].every(s => seen.includes(s)), [lesson.title, lesson.summary, lesson.authors[0], lesson.basedOn.title, lesson.intro[0], Y(8), 'F ' + X(9), 'W ' + X(10), '&lt;script&gt;', '&#60;img'].filter(s => !seen.includes(s)));
  ok('and none of it became part of the page: no picture, frame, script, style, link or form was made, and nothing ran', JSON.stringify(t1) === JSON.stringify(base), { now: t1, base });
  // through the rest of the tour, then both tests to their results: the list, the messages, the choices, the log
  await ev(() => { const s = window.__sim; s.S.labels = true; for (let i = 0; i < 3; i++) { s.axGo(i); for (let k = 0; k < 20; k++) s.tick(0.033); s.render(); } });
  for (const mode of ['Find it', 'Name it']) {
    await page.click('#btnRestart'); await page.click('#caseOpts button:has-text("' + mode + '")'); await page.waitForTimeout(60); await page.click('#btnBegin'); await T(0.3);
    await ev(mode => { const s = window.__sim; for (let g = 0; g < 12 && !s.S.ended; g++) { const st = s.STEPS[s.S.step]; if (mode === 'Name it' && st.state === 'ask' && g % 2) st.choose(0); else s.forceStep(); for (let i = 0; i < 50; i++) s.tick(0.033); s.render(); } s.ui(); }, mode);
  }
  seen = await text(); t1 = await tags();
  ok('nor through the tour, Find it, Name it and their results', JSON.stringify(t1) === JSON.stringify(base) && seen.includes(Y(8)) && (await ev(() => window.__sim.S.ended)), { now: t1, base });
  // ---- a remix ----
  const remix = Object.assign({}, head, { kind: 'remix', base: 'ect', brief: ['B ' + X(11), '</p><img src=x onerror=window.__pwned=11>'], steps: {} });
  for (const id of ['asp', 'ident', 'lift', 'meso', 'isth', 'bag', 'final']) remix.steps[id] = { title: 'T-' + id + ' ' + X(12), short: 'S-' + id + ' <img src=x onerror=window.__pwned=13>', text: ['X-' + id + ' ' + X(14), '<svg/onload=window.__pwned=14>'], pearl: 'P-' + id + ' ' + X(15) };
  await page.open('#r=' + await link(remix)); await page.click('#btnBegin'); await T(1);
  await ev(() => { const s = window.__sim; let g = 0; while (!s.S.ended && g++ < 40) { s.render(); s.forceStep(); for (let i = 0; i < 60; i++) s.tick(0.033); } s.ui(); s.render(); });
  seen = await text(); t1 = await tags(); m = await ev(() => ({ id: window.__sim.CASE.id, ended: window.__sim.S.ended, toast: document.getElementById('toast').textContent.replace(/⁠/g, '') }));
  ok('a hostile remix, played to its debrief: its words are on the page as written, in the list, the card and the messages, and nothing was made of them or ran', m.id === 'ect' && m.ended && ['S-asp <img src=x onerror=window.__pwned=13>', 'S-final <img', 'T-final ' + X(12), 'X-final ' + X(14), 'P-final ' + X(15), remix.title].every(s => seen.includes(s)) && JSON.stringify(t1) === JSON.stringify(base), { now: t1, base, missing: ['S-asp <img src=x onerror=window.__pwned=13>', 'T-final ' + X(12), 'X-final ' + X(14), 'P-final ' + X(15)].filter(s => !seen.includes(s)) });
  // ---- recipes that name what the simulator does not have: refused whole ----
  const good = { format: 'laparoscape-recipe/1', engine: '2.2', kind: 'lesson', base: 'anat', title: 'Refused', authors: ['A test'], stops: [{ structure: 'ip', side: 'R', name: 'Renamed' }] };
  const tryIt = async (change, src) => { const r = JSON.parse(JSON.stringify(src || good)); change(r); await page.open('#r=' + await link(r)); return ev(() => { const s = window.__sim, st = window.__studio.STUDIO; return { notice: (document.querySelector('.rcp .notice') || {}).textContent || '', raw: st.raw, tier: st.tier, cases: document.querySelectorAll('#caseList .case').length, shown: getComputedStyle(document.querySelector('#caseList')).display !== 'none', anat: s.CASES.anat.name, n: s.CASES.anat.steps.length, ip: s.AXS.find(q => q.id === 'ip').n, ect: s.CASES.ect.name, path: s.AX.path.length }; }); };
  const untouched = x => x.raw === null && x.tier === null && x.cases === 7 && x.shown && x.anat === 'Pelvic anatomy' && x.n === 56 && x.ip === 'Infundibulopelvic ligament' && x.ect === 'Laparoscopic salpingectomy' && x.path === 0;
  const a = await tryIt(r => { r.stops.push({ structure: 'spleen' }); }), b = await tryIt(r => { r.stops.push({ structure: 'figo3' }); }), c = await tryIt(r => { r.stops[0].view = 'constructor'; }), d = await tryIt(r => { r.stops.push({ structure: 'fundus', side: 'L' }); }), e = await tryIt(r => { r.pathology = { fibroids: ['9'] }; }), f = await tryIt(r => { r.pathology = { cysts: ['toString'] }; });
  ok('a lesson with a structure, a finding it has not added, a view, a side or a kind of pathology that the simulator does not have is refused, saying which', /Stop 2 shows "spleen", which is not a structure/.test(a.notice) && /Stop 2 shows "figo3"/.test(b.notice) && /Stop 1 asks for a view called "constructor"/.test(c.notice) && /Stop 2 gives a side for the uterine fundus/.test(d.notice) && /fibroid of type "9"/.test(e.notice) && /cyst called "toString"/.test(f.notice), [a.notice, b.notice, c.notice, d.notice, e.notice, f.notice]);
  ok('and each leaves the simulator exactly as it was: the front page, seven cases, the anatomy case and its structures in their own words', [a, b, c, d, e, f].every(untouched), [a, b, c, d, e, f].filter(x => !untouched(x)));
  const rm = { format: 'laparoscape-recipe/1', engine: '2.2', kind: 'remix', base: 'ect', title: 'Refused remix', authors: ['A test'], steps: { asp: { title: 'Changed' }, colp: { title: 'Not in this operation' } } };
  const g = await tryIt(() => {}, rm), h = await tryIt(r => { r.engine = '2.1'; }), i = await tryIt(r => { r.base = 'lab'; }), j = await tryIt(r => { r.stops[0].html = '<b>'; });
  ok('so is a remix that changes a step the operation does not have, a recipe made on another build, and one the format does not allow', /changes a step called "colp", and the laparoscopic salpingectomy has no step of that name/.test(g.notice) && /made on simulator build 2\.1, and this page plays build 2\.2/.test(h.notice) && /not one of the simulator's cases/.test(i.notice) && /does not know: "html"/.test(j.notice) && [g, h, i, j].every(untouched), [g.notice, h.notice, i.notice, j.notice]);
  await page.open('?r=community/ureter-at-hysterectomy#r=' + await link(Object.assign({}, good, { title: 'From the link' })));
  m = await ev(() => { const st = window.__studio.STUDIO; return { title: st.raw.title, tier: st.tier, ref: st.ref }; });
  ok('an address that names a library recipe and also carries one plays the one it carries, as community', m.title === 'From the link' && m.tier === 'community' && m.ref === null, m);
  ok('nothing a recipe did here ran any script of its own', (await tags()).pwned === 0);
}
