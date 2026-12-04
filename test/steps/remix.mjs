// A remix of an operation from the library: the simulator's salpingectomy for a ruptured ectopic in the recipe's words.
// The front page is read first, for the simulator's own words; then the recipe. Its title, description and each step's
// instructions are the recipe's; everything it does not change (the other titles, the pearls, the tray, the rules) is
// the simulator's; and the other cases are untouched.
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const ok = (name, pass, info) => console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : ''));
  const T = dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.ceil(dt / 0.033));
  const read = () => ev(() => { const C = window.__sim.CASES, o = {}; for (const id in C) if (id !== 'anat') o[id] = { name: C[id].name, tag: C[id].tag, sub: C[id].sub, blurb: C[id].blurb, brief: C[id].brief, insts: C[id].insts, steps: C[id].steps.map(s => ({ id: s.id, title: s.title, short: s.short, text: s.text, pearl: s.pearl, phase: s.phase })) }; return o; });
  const base = await read();
  await page.open('?r=community/ectopic-short-prompts');
  const now = await read(), R = await ev(() => window.__studio.STUDIO.raw), e0 = base.ect, e1 = now.ect;
  let m = await ev(() => { const s = window.__sim, st = window.__studio.STUDIO, q = x => document.querySelector(x), all = x => [...document.querySelectorAll(x)]; s.ui();
    return { id: s.CASE.id, tier: st.tier, ref: st.ref, list: getComputedStyle(q('#caseList')).display, kind: q('.rcp-kind').textContent, lines: all('.rcp-line').map(e => e.textContent), title: q('#caseTitle').textContent, sub: q('#caseSub').textContent, brief: all('#caseBrief p').map(p => p.textContent), brand: q('#brandSub').textContent, tray: all('#insts .inst').length, list2: all('#checklist li').map(l => l.textContent.trim()), help: !q('#helpStd').hidden && q('#helpCase').hidden, keys: q('#keyNums').textContent, card: q('#stepTitle').textContent, text: all('#stepText li').map(l => l.textContent), pearl: q('#stepPearl').textContent }; });
  ok('the page plays the remix: the salpingectomy under the recipe\'s title, with its card', m.id === 'ect' && m.tier === 'community' && m.ref === 'community/ectopic-short-prompts' && m.list === 'none' && m.title === R.title && m.kind === 'A remix of the simulator\'s laparoscopic salpingectomy' && m.lines[0] === 'Based on Laparoscopic salpingectomy, ruptured right tubal ectopic by the simulator.' && m.brand === 'Build 2.2 · ' + R.title.toLowerCase(), { id: m.id, kind: m.kind, lines: m.lines, brand: m.brand });
  ok('the summary and the case description are the recipe\'s', m.sub === R.summary && m.brief.length === 2 && m.brief[0] === R.brief[0] && m.brief[1] === R.brief[1], { sub: m.sub });
  const ids = e1.steps.map(s => s.id);
  ok('every step\'s instructions are the recipe\'s one line', ids.join() === 'asp,ident,lift,meso,isth,bag,final' && e1.steps.every(s => s.text.length === 1 && s.text[0] === R.steps[s.id].text[0]) && e0.steps.every(s => s.text.length >= 2), e1.steps.map(s => s.text.length));
  ok('the one title the recipe changes is changed, and what it leaves alone is the simulator\'s: the other titles, the names in the list, the phases and every pearl', e1.steps[0].title === 'Clear the blood and clot' && e0.steps[0].title === 'Aspirate the blood and clot' && e1.steps.every((s, i) => (i === 0 || s.title === e0.steps[i].title) && s.short === e0.steps[i].short && s.phase === e0.steps[i].phase && s.pearl === e0.steps[i].pearl) && m.list2.join('|') === e0.steps.map(s => s.short).join('|'), { title: e1.steps[0].title });
  ok('the tray and the controls are the simulator\'s', m.tray === 3 && e1.insts.join() === e0.insts.join() && m.help && m.keys === '1 to 3', { tray: m.tray, keys: m.keys });
  ok('the card shows the first step in the recipe\'s words before it is begun', m.card === 'Clear the blood and clot' && m.text.length === 1 && m.text[0] === R.steps.asp.text[0] && m.pearl === e0.steps[0].pearl, { card: m.card, text: m.text });
  const same = Object.keys(base).filter(id => id !== 'ect' && JSON.stringify(base[id]) !== JSON.stringify(now[id]));
  ok('the other cases are as the simulator has them', !same.length && Object.keys(now).length === 6, same);
  // ---- it plays by the simulator's rules ----
  await page.click('#btnBegin'); await T(4);
  m = await ev(() => { const s = window.__sim, S = s.S, n = s.next(); s.ui(); return { run: S.running, pool: Math.round(S.pool), rate: S.ect.rate, act: n && n.act, label: n && n.label, step: s.STEPS[S.step].id, hud: document.getElementById('hudEBL').textContent }; });
  ok('begun, it is the same operation: 500 mL in the pelvis, the rupture bleeding at its rate, and the first prompt to aspirate', m.run && m.pool >= 500 && m.rate === 30 && m.act === 'suction' && m.step === 'asp', m);
  await ev(() => { const s = window.__sim; let g = 0; while (!s.S.ended && g++ < 40) { s.forceStep(); for (let i = 0; i < 60; i++) s.tick(0.033); } s.ui(); });
  m = await ev(() => ({ ended: window.__sim.S.ended, db: !document.getElementById('debrief').hidden, title: document.getElementById('dbTitle').textContent, score: +document.getElementById('dbScore').textContent, done: [...document.querySelectorAll('#checklist li.done')].length }));
  ok('taken through its seven steps it ends in the simulator\'s debrief', m.ended && m.db && m.title === 'Case debrief' && m.done === 7 && m.score > 0, m);
}
