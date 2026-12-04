// The lesson builder, from the front page's Make a lesson to a shared link that plays: a new lesson with one stop;
// its title and author; typing that is only typing; stops added from the list and by clicking the picture, put in
// order, taken out, given a side, a view and words of their own, with the picture following; findings added to the
// pelvis; the picture kept as its maker left it; the draft kept in the browser; sharing only once three things are
// confirmed; the learner's view; and a lesson made from another, which says what it was made from.
import fs from 'node:fs';
export default async function (page) {
  const ev = (fn, a) => page.evaluate(fn, a);
  const ok = (name, pass, info) => console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : ''));
  const T = dt => ev(n => { for (let i = 0; i < n; i++) window.__sim.tick(0.033); }, Math.ceil(dt / 0.033));
  const typed = async () => { await page.waitForTimeout(280); await T(0.2); }; // what is typed reaches the picture a moment later
  const st = () => ev(() => { const s = window.__sim, m = window.__studio.make, x = s.STEPS[s.S.step], q = id => document.getElementById(id); s.ui();
    return { draft: JSON.parse(JSON.stringify(m.draft)), sel: m.sel, building: m.building, step: s.S.step, n: s.STEPS.length, id: x.id, title: x.title, text: x.text, pearl: x.pearl, mark: x.q.n, view: x.q.v, run: s.S.running, card: !q('startCard').hidden, list: [...document.querySelectorAll('#mkStops .mk-name')].map(b => b.textContent), on: [...document.querySelectorAll('#mkStops li')].findIndex(l => l.classList.contains('on')), head: q('mkStopHead').textContent, err: q('mkErr').hidden ? '' : q('mkErr').textContent, kept: q('mkSaved').textContent, toast: q('toast').textContent, pan: [+s.CAM.pan.x.toFixed(2), +s.CAM.pan.y.toFixed(2)], zoom: +s.CAM.userIns.toFixed(2), pose: { yaw: +s.S.poseGoal.yaw.toFixed(2), pitch: +s.S.poseGoal.pitch.toFixed(2), push: +s.S.poseGoal.push.toFixed(2) }, peel: s.AX.peel, stored: localStorage.getItem('studio.draft.lesson') }; });
  const addFromList = async (search, name) => { if (await ev(() => document.getElementById('mkPick').hidden)) await page.click('#mkAdd'); await page.fill('#mkSearch', search); await page.click('#mkMenu .mk-opt:has-text("' + name + '")'); await T(0.4); };
  const pickStop = async i => { await page.click('#mkStops li:nth-child(' + (i + 1) + ') .mk-name'); await T(0.4); };
  await ev(() => localStorage.clear());
  // ---- in from the front page ----
  await page.open(''); await page.waitForSelector('.lib-row');
  let m = await ev(() => { const a = document.querySelector('.rcp .cta a.primary'); return { text: a.textContent, href: a.getAttribute('href') }; });
  ok('the front page offers Make a lesson', m.text === 'Make a lesson' && /\?make$/.test(m.href), m);
  await Promise.all([page.waitForEvent('load'), page.click('.rcp .cta a.primary')]); await page.waitForFunction(() => window.__simBooted && window.__studio && window.__studio.make); await T(0.5);
  let a = await st();
  m = await ev(() => { const shown = x => getComputedStyle(document.querySelector(x)).display !== 'none'; return { cls: document.body.className, panel: shown('#mk'), card: shown('.stepcard'), list: shown('.checklist'), restart: shown('#btnRestart'), chip: document.querySelector('.brand .tier').textContent, title: document.title, id: window.__sim.CASE.id, hold: window.__studio.LESSON.hold, about: document.getElementById('mkAbout').open }; });
  ok('the builder opens on a new lesson of one stop, the whole pelvis, held in the picture, with its panel in place of the learner\'s card and list', a.building && a.run && !a.card && a.n === 1 && a.id === 'fundus' && JSON.stringify(a.draft) === '{"format":"laparoscape-recipe/2","engine":"2.2","kind":"lesson","base":"anat","title":"","authors":[],"stops":[{"structure":"fundus"}]}' && m.panel && !m.card && !m.list && !m.restart && m.chip === 'Draft' && m.title === 'Lesson builder · laparoscape studio' && m.id === 'anat' && m.hold && /make/.test(m.cls) && /build/.test(m.cls), { a: a.draft, m });
  ok('nothing is kept in the browser until something is changed', a.stored === null && a.kept === '', { stored: a.stored, kept: a.kept });
  // ---- title and author ----
  await page.fill('#mkTitle', 'The ureter in three stops'); await page.fill('#mkAuthors', 'Dr A. Maker\nDr B. Second'); await typed(); a = await st();
  m = await ev(() => ({ brand: document.getElementById('brandSub').textContent, sheet: document.getElementById('caseTitle').textContent }));
  ok('a title and two authors typed in are the lesson\'s, in the bar and on its start sheet, and the draft is kept in this browser under the studio\'s name', a.draft.title === 'The ureter in three stops' && a.draft.authors.join('|') === 'Dr A. Maker|Dr B. Second' && m.brand === 'Build 2.2 · the ureter in three stops' && m.sheet === 'The ureter in three stops' && a.kept === 'Kept in this browser' && JSON.parse(a.stored).draft.title === 'The ureter in three stops', { brand: m.brand, kept: a.kept });
  // ---- stops from the list ----
  await page.click('#mkAdd'); await page.fill('#mkSearch', 'ureter');
  m = await ev(() => ({ opts: [...document.querySelectorAll('#mkMenu .mk-opt')].map(b => b.textContent), heads: [...document.querySelectorAll('#mkMenu h4')].map(h => h.textContent) }));
  ok('Add a stop lists the simulator\'s structures under its regions, and the search narrows them', m.opts.length >= 4 && m.opts.length < 12 && m.heads.length === 2 && m.opts.every(t => /ureter/i.test(t)) && m.opts.includes('Ureter at the pelvic brim') && m.opts.some(t => /under the peritoneum$/.test(t)), m);
  await addFromList('ureter', 'Ureter at the pelvic brim'); await T(2.5); a = await st();
  ok('a structure chosen there is the next stop, on the right, in hand, and the picture goes to it', a.draft.stops.length === 2 && JSON.stringify(a.draft.stops[1]) === '{"structure":"urbrim","side":"R"}' && a.sel === 1 && a.step === 1 && a.id === 'urbrimR' && a.title === 'Right ureter at the pelvic brim' && a.view === 'brim' && a.on === 1 && a.list.join('|') === '1. Uterine fundus|2. Right ureter at the pelvic brim' && a.head === 'Stop 2: Ureter at the pelvic brim', { stops: a.draft.stops, id: a.id, list: a.list, head: a.head });
  await addFromList('uterosacral', 'Uterosacral ligament'); await addFromList('under the uterine', 'Ureter under the uterine artery'); await T(1); a = await st();
  ok('a structure seen from the middle is added without a side, to show both; four stops now', JSON.stringify(a.draft.stops[2]) === '{"structure":"usl"}' && a.draft.stops[3].structure === 'urua' && a.n === 4 && a.sel === 3 && a.id === 'uruaR', a.draft.stops);
  // ---- words of its own ----
  await pickStop(1);
  m = await ev(() => ({ name: document.getElementById('mkName').placeholder, find: document.getElementById('mkFind').placeholder, why: document.getElementById('mkWhy').placeholder, val: document.getElementById('mkName').value + document.getElementById('mkFind').value + document.getElementById('mkWhy').value }));
  ok('the stop in hand shows the simulator\'s own name and text in grey, where the lesson\'s would go', m.name === 'Ureter at the pelvic brim' && /^A pale tube crossing over the iliac vessels/.test(m.find) && /^The first of the three places/.test(m.why) && m.val === '', m);
  await ev(() => { const s = window.__sim; s.CAM.pan.set(1.5, -0.5, 0); s.CAM.userIns = 2; s.setPoseGoal({ pitch: 0.6 }); }); await T(0.3);
  await page.fill('#mkName', 'Ureter where it crosses the brim'); await page.fill('#mkFind', 'First line of mine.\n\n  Second line of mine.  '); await page.fill('#mkWhy', 'Why, in my words: it is < 2 cm from the ligament & easily caught.'); await typed(); a = await st();
  ok('a name, two lines on where to find it and a note on why it matters, typed in, are on the learner\'s card and on the mark in the picture', JSON.stringify(a.draft.stops[1]) === '{"structure":"urbrim","side":"R","name":"Ureter where it crosses the brim","find":["First line of mine.","Second line of mine."],"why":"Why, in my words: it is < 2 cm from the ligament & easily caught."}' && a.title === 'Right ureter where it crosses the brim' && a.text.join('|') === 'First line of mine.|Second line of mine.' && a.pearl.replace(/⁠/g, '') === 'Why, in my words: it is < 2 cm from the ligament & easily caught.' && a.mark === 'Ureter where it crosses the brim' && a.list[1] === '2. Right ureter where it crosses the brim', { stop: a.draft.stops[1], title: a.title, text: a.text, mark: a.mark });
  ok('typing words leaves the picture where its maker put it: the scope and the uterus are not moved', a.pan.join() === '1.5,-0.5' && a.zoom === 2 && a.pose.pitch === 0.6 && a.step === 1, { pan: a.pan, zoom: a.zoom, pose: a.pose });
  // ---- typing is only typing ----
  await page.click('#mkWhy'); await page.keyboard.press('End'); await page.keyboard.type(' wasd qe b p n 12'); await page.keyboard.press('Enter'); await typed(); const b = await st();
  ok('typed into the panel, the simulator\'s keys do nothing to the picture: the uterus, the stop and the peritoneum stay', /wasd qe b p n 12$/.test(b.draft.stops[1].why) && b.step === 1 && JSON.stringify(b.pose) === JSON.stringify(a.pose) && b.peel === a.peel, { why: b.draft.stops[1].why.slice(-20), step: b.step, pose: b.pose });
  await page.fill('#mkWhy', ''); await typed();
  await ev(() => document.activeElement.blur()); await page.mouse.move(300, 300); await page.keyboard.down('d'); await T(0.6); await page.keyboard.up('d'); await page.keyboard.press('Space'); await page.keyboard.press('Enter'); await T(0.3); const c = await st();
  ok('with the picture in hand they still work the uterus; and Space and Enter do not walk off the stop being built', c.pose.yaw > a.pose.yaw + 0.2 && c.step === 1 && c.sel === 1 && c.run && !c.card, { yaw: [a.pose.yaw, c.pose.yaw], step: c.step });
  // ---- side and view ----
  await page.click('#mkSide button:has-text("Left")'); await T(0.5); a = await st();
  ok('Left puts the stop on the left', a.draft.stops[1].side === 'L' && a.id === 'urbrimL' && a.title === 'Left ureter where it crosses the brim', { side: a.draft.stops[1].side, id: a.id });
  await pickStop(2); m = await ev(() => [...document.querySelectorAll('#mkSide button')].map(x => x.textContent + (x.classList.contains('on') ? '*' : '')));
  await page.click('#mkSide button:has-text("Right")'); await T(0.3); a = await st();
  await page.selectOption('#mkView', 'adnex'); await T(0.6); const v2 = await st(), sides = await ev(() => [...document.querySelectorAll('#mkSide button')].map(x => x.textContent));
  await page.selectOption('#mkView', ''); await page.click('#mkSide button:has-text("Both")'); await T(0.4); const v3 = await st();
  ok('a structure seen from the middle can be shown on the right, the left or both; in another of the simulator\'s views it is shown there, on one side; and back', m.join() === 'Right,Left,Both*' && a.id === 'uslR' && v2.draft.stops[2].view === 'adnex' && v2.view === 'adnex' && sides.join() === 'Right,Left' && v2.draft.stops[2].side === 'R' && JSON.stringify(v3.draft.stops[2]) === '{"structure":"usl"}' && v3.view === 'post' && v3.id === 'usl', { sides: m, id: a.id, v2: v2.draft.stops[2], v3: v3.draft.stops[2] });
  m = await ev(() => [...document.querySelectorAll('#mkView option')].map(o => o.textContent));
  ok('the views are offered by name, the structure\'s own first', m.length === 17 && /^The simulator's view for it: behind the uterus/.test(m[0]) && m.includes('The pelvic brim') && m.includes('The opened sidewall: beside the cervix'), m.slice(0, 3));
  // ---- order, and taking out ----
  await page.click('#mkStops li:nth-child(4) .mk-ic:nth-of-type(2)'); await T(0.4); a = await st(); // the fourth stop, one earlier
  ok('a stop moved earlier changes places with the one before it, and the stop in hand stays in hand', a.draft.stops.map(s => s.structure).join() === 'fundus,urbrim,urua,usl' && a.sel === 3 && a.id === 'usl' && a.list[2] === '3. Right ureter under the uterine artery', { order: a.draft.stops.map(s => s.structure), sel: a.sel });
  await page.click('#mkStops li:nth-child(1) .mk-ic:nth-of-type(4)'); await T(0.4); a = await st();
  ok('a stop taken out is gone, and the one in hand is still the one in hand', a.draft.stops.map(s => s.structure).join() === 'urbrim,urua,usl' && a.sel === 2 && a.id === 'usl' && a.n === 3, { order: a.draft.stops.map(s => s.structure), sel: a.sel });
  // ---- by clicking the picture ----
  const box = await page.locator('#ov').boundingBox();
  const at = (id, k) => ev(([id, k]) => { const s = window.__sim, q = s.AXS.find(q => q.id === id), p = s.proj(q.at(k, new s.THREE.Vector3()).toArray()); return p; }, [id, k]);
  const click = async p => { await page.mouse.move(box.x + p.x, box.y + p.y, { steps: 2 }); await T(0.4); await page.mouse.down(); await page.mouse.up(); await T(0.3); };
  await T(3); let p = await at('rectum', null); await click(p); const before = await st();
  await page.click('#mkPoint'); await T(3); p = await at('rectum', null); await click(p); a = await st();
  ok('with Add by clicking the picture on, a click on a structure makes it the next stop; with it off, a click only names it', before.n === 3 && /rectosigmoid/i.test(before.toast) && a.n === 4 && a.draft.stops[3].structure === 'rectum' && a.sel === 3 && a.id === 'rectum' && /^Added: Rectosigmoid/.test(a.toast), { before: before.toast, after: a.toast, stops: a.draft.stops.map(s => s.structure) });
  await pickStop(2); await T(3); p = await at('usl', 'L'); await click(p); a = await st();
  ok('a click on the left one of a pair adds it on the left', a.n === 5 && JSON.stringify(a.draft.stops[3]) === '{"structure":"usl","side":"L"}' && a.id === 'uslL', { stops: a.draft.stops.map(s => s.structure + (s.side || '')), toast: a.toast });
  await page.click('#mkPoint'); await page.click('#mkStops li:nth-child(4) .mk-ic:nth-of-type(4)'); await page.click('#mkStops li:nth-child(4) .mk-ic:nth-of-type(4)'); await T(0.3);
  // ---- findings ----
  await ev(() => { document.getElementById('mkAbout').open = true; }); await page.click('#mkFib button:has-text("5")'); await page.click('#mkCyst button:has-text("Dermoid")'); await T(0.5); a = await st();
  await page.click('#mkAdd'); await page.fill('#mkSearch', ''); m = await ev(() => ({ head: document.querySelector('#mkMenu h4').textContent, first: [...document.querySelectorAll('#mkMenu .mk-opt')].slice(0, 2).map(x => x.textContent), figo: window.__sim.AX.figo.join(), on: window.__sim.AX.fib.on, items: window.__sim.AX.px.items().map(q => q.id) }));
  ok('a fibroid and a cyst chosen under the lesson\'s findings are in the pelvis, and head the list of what a stop can show', JSON.stringify(a.draft.pathology) === '{"fibroids":["5"],"cysts":["dermoid"]}' && m.head === 'Findings added to the pelvis' && /^Fibroid, FIGO type 5/.test(m.first[0]) && /dermoid/i.test(m.first[1]) && m.figo === '5' && m.items.join() === 'figo5,cystdermoid', m);
  await page.click('#mkMenu .mk-opt >> nth=0'); await T(1); a = await st();
  ok('the fibroid made a stop', a.draft.stops[a.sel].structure === 'figo5' && a.id === 'figo5' && a.n === 4, { id: a.id, n: a.n });
  await page.click('#mkFib button:has-text("5")'); await T(0.5); a = await st();
  ok('taken out of the pelvis again, it takes its stop with it', a.n === 3 && !a.draft.stops.some(s => s.structure === 'figo5') && JSON.stringify(a.draft.pathology) === '{"cysts":["dermoid"]}' && a.sel <= 2, { stops: a.draft.stops.map(s => s.structure), px: a.draft.pathology });
  await page.click('#mkCyst button:has-text("Dermoid")'); await T(0.3);
  // ---- the picture kept as its maker left it ----
  await pickStop(1); await T(2); a = await st();
  await ev(() => { const s = window.__sim; s.CAM.pan.set(1.2, 0.4, 0); s.CAM.userIns = 2.5; s.setPoseGoal({ pitch: 0.6, push: 0.4 }); }); await ev(() => document.activeElement.blur()); await page.mouse.move(300, 300); await page.keyboard.press('p'); await T(0.5);
  const moved = await st(); await page.click('#mkKeep'); await typed(); const kept = await st();
  ok('at a stop with the sidewall opened, the scope aimed and advanced, the uterus moved and the peritoneum put back are kept for the stop by Keep the picture as it is now', a.id === 'uruaR' && a.peel === 1 && moved.peel === 0 && JSON.stringify(kept.draft.stops[1].look) === '{"pan":[1.2,0.4],"zoom":2.5,"uterus":{"yaw":' + moved.pose.yaw + ',"pitch":0.6,"push":0.4},"pressP":true}' && kept.pan.join() === '1.2,0.4' && kept.zoom === 2.5, { look: kept.draft.stops[1].look, pose: moved.pose });
  await pickStop(0); await T(1); const away = await st(); await pickStop(1); await T(1); const again = await st();
  ok('leaving the stop and coming back, the picture arrives as it was kept', away.pan.join() === '0,0' && away.zoom === 0 && again.pan.join() === '1.2,0.4' && again.zoom === 2.5 && again.pose.pitch === 0.6 && again.pose.push === 0.4 && again.peel === 0, { away: [away.pan, away.zoom], again: [again.pan, again.zoom, again.pose, again.peel] });
  await page.click('#mkUnkeep'); await T(1); a = await st();
  ok('Back to the view\'s own picture forgets it', !a.draft.stops[1].look && a.pan.join() === '0,0' && a.zoom === 0 && a.peel === 1 && a.pose.push === 0 && await ev(() => document.getElementById('mkUnkeep').hidden), { look: a.draft.stops[1].look, pan: a.pan, peel: a.peel });
  await ev(() => { const s = window.__sim; s.CAM.pan.set(-0.8, 0, 0); s.CAM.userIns = 1.5; }); await page.click('#mkKeep'); await typed();
  // ---- a mistake is said, and the picture waits ----
  await ev(() => { document.getElementById('mkAbout').open = true; }); await page.fill('#mkIntro', [1, 2, 3, 4, 5, 6, 7].map(n => 'Paragraph ' + n + '.').join('\n\n')); await typed(); a = await st();
  await page.fill('#mkIntro', 'An introduction of mine.\nStill the first paragraph.\n\nThe second.'); await page.fill('#mkSummary', 'Three stops along the ureter.'); await typed(); const fixed = await st();
  ok('an introduction of seven paragraphs is one too many: the panel says so, the draft is not kept like that, and putting it right clears it', /^The introduction has 7 lines, and the most is 6\./.test(a.err) && a.kept === 'Not kept: see below' && JSON.parse(a.stored).draft.intro === undefined && fixed.err === '' && fixed.kept === 'Kept in this browser' && fixed.draft.intro.join('|') === 'An introduction of mine. Still the first paragraph.|The second.' && fixed.draft.summary === 'Three stops along the ureter.', { err: a.err, intro: fixed.draft.intro });
  // ---- kept in the browser ----
  const draft = fixed.draft; await page.open('?make'); await T(0.5); a = await st();
  ok('opened again, the builder has the lesson as it was left, at the stop that was in hand', JSON.stringify(a.draft) === JSON.stringify(draft) && a.sel === 1 && a.id === 'uruaR' && a.list.length === 3 && await ev(() => document.getElementById('mkTitle').value === 'The ureter in three stops' && document.getElementById('mkAuthors').value === 'Dr A. Maker\nDr B. Second'), { sel: a.sel, id: a.id });
  // ---- the learner's view ----
  await page.click('#mkPreview'); await T(0.3);
  m = await ev(() => { const q = x => document.querySelector(x), shown = x => getComputedStyle(q(x)).display !== 'none'; return { cls: document.body.className, card: !q('#startCard').hidden, panel: shown('#mk'), back: shown('#mkBack'), title: q('#caseTitle').textContent, sub: q('#caseSub').textContent, brief: [...document.querySelectorAll('#caseBrief p')].map(p => p.textContent.slice(0, 24)), say: q('.rcp-by').textContent, run: window.__sim.S.running, opts: [...document.querySelectorAll('#caseOpts button')].map(x => x.textContent).join(), list: [...document.querySelectorAll('#checklist li')].length, hold: window.__studio.LESSON.hold }; });
  ok('See it as a learner shows the lesson\'s start sheet as a learner will meet it, with the builder put away', m.card && !m.panel && m.back && !m.run && /preview/.test(m.cls) && !/build/.test(m.cls) && m.title === 'The ureter in three stops' && m.sub === 'Three stops along the ureter.' && m.brief.length === 3 && /^An introduction of mine/.test(m.brief[0]) && m.say === 'This is your lesson as a learner will see it.' && m.opts === 'Tour,Find it,Name it' && m.list === 3 && !m.hold, m);
  await page.click('#btnBegin'); await T(0.5); await page.keyboard.press('Space'); await T(1.5); a = await st();
  ok('begun there, it is the tour: Space goes on to the second stop, which arrives with the picture as it was kept', a.run && a.step === 1 && a.id === 'uruaR' && a.pan.join() === '-0.8,0' && a.zoom === 1.5, { step: a.step, pan: a.pan, zoom: a.zoom });
  await page.click('#btnRestart'); await page.click('#caseOpts button:has-text("Find it")'); await page.waitForTimeout(60); await page.click('#btnBegin'); await T(0.3);
  await ev(() => { const s = window.__sim; s.axGo(s.STEPS.findIndex(x => x.q.id === 'urua')); }); await T(1); a = await st();
  ok('in a test the same stop is shown in the view\'s own picture, not the one kept for the tour', /^Point to the /.test(a.title) && a.pan.join() === '0,0' && a.zoom === 0, { title: a.title, pan: a.pan, zoom: a.zoom });
  await page.click('#mkBack'); await T(0.5); a = await st();
  ok('Back to building returns to the builder, on a tour again, at the stop that was in hand', a.building && a.run && !a.card && a.sel === 1 && a.id === 'uruaR' && a.title === 'Right ureter under the uterine artery' && await ev(() => window.__sim.AX.mode === 'tour' && /build/.test(document.body.className)), { sel: a.sel, id: a.id, title: a.title });
  // ---- sharing ----
  await page.click('#mkShare');
  m = await ev(() => ({ box: !document.getElementById('mkShareBox').hidden, needs: document.getElementById('mkNeeds').hidden, link: document.getElementById('mkLink').disabled, file: document.getElementById('mkFile').disabled, ticks: [...document.querySelectorAll('.mk-check')].map(l => l.textContent.slice(0, 60)) }));
  ok('Share asks three things first: no patient information, nothing internal to an institution, the right to share; until all are ticked there is no link and no file', m.box && m.needs && m.link && m.file && m.ticks.length === 3 && /no patient information/.test(m.ticks[0]) && /nothing internal to a hospital/.test(m.ticks[1]) && /right to share/.test(m.ticks[2]), m);
  await page.check('.mk-check >> nth=0'); await page.check('.mk-check >> nth=1'); const two = await ev(() => document.getElementById('mkLink').disabled); await page.check('.mk-check >> nth=2');
  await page.fill('#mkVersion', '1.1'); const three = await ev(() => document.getElementById('mkLink').disabled || document.getElementById('mkFile').disabled);
  await page.click('#mkLink'); await page.waitForFunction(() => document.getElementById('mkShared').textContent);
  m = await ev(async () => ({ said: document.getElementById('mkShared').textContent, clip: await navigator.clipboard.readText().catch(() => null), shown: (document.querySelector('#mk .rcp-url') || {}).value || null, here: location.origin + location.pathname }));
  const url = m.clip || m.shown, here = m.here, today = await ev(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  const out = await ev(u => window.__studio.recipeUnpack(u.split('#r=')[1]), url), expect = await ev(([d, today]) => JSON.stringify(window.__studio.recipeRead(Object.assign({}, d, { updated: today, version: '1.1' })).recipe), [draft, today]);
  ok('with all three ticked, Copy a link gives a link that carries the whole lesson, dated today, with the version given', two && !three && url.startsWith(here + '#r=z.') && JSON.stringify(out) === expect && out.updated === today && out.version === '1.1' && out.format === 'laparoscape-recipe/2' && /^Link copied\. It is [\d,]+ characters long\.$|^Copy the link below\. It is/.test(m.said), { said: m.said, len: url.length });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#mkFile')]);
  ok('Save as a file saves the same lesson, under a name made from its title', dl.suggestedFilename() === 'the-ureter-in-three-stops.json' && JSON.stringify(JSON.parse(fs.readFileSync(await dl.path(), 'utf8'))) === expect, { name: dl.suggestedFilename() });
  await page.fill('#mkTitle', ''); await typed();
  m = await ev(() => ({ needs: document.getElementById('mkNeeds').textContent, link: document.getElementById('mkLink').disabled, ticks: [...document.querySelectorAll('.mk-check input')].filter(c => c.checked).length }));
  ok('a change after that unticks the three, and a lesson with no title is not shared: the panel says what it needs', m.needs === 'Give the lesson a title.' && m.link && m.ticks === 0, m);
  await page.fill('#mkTitle', 'The ureter in three stops'); await typed();
  // ---- the link, played ----
  await page.open(url.slice(here.length)); await page.click('#btnBegin'); await T(0.5); await page.keyboard.press('Space'); await T(1.5); a = await ev(() => { const s = window.__sim, st = window.__studio.STUDIO, x = s.STEPS[s.S.step]; s.ui(); return { tier: st.tier, make: !!window.__studio.make, n: s.STEPS.length, id: x.id, title: x.title, pan: [+s.CAM.pan.x.toFixed(2), +s.CAM.pan.y.toFixed(2)], zoom: +s.CAM.userIns.toFixed(2), by: document.querySelector('.rcp-by').textContent, own: !!document.querySelector('.rcp .cta a[href*="make"]') }; });
  ok('the link opens in the player as a community lesson by its two authors, and its second stop arrives with the picture as it was kept', a.tier === 'community' && !a.make && a.n === 3 && a.id === 'uruaR' && a.pan.join() === '-0.8,0' && a.zoom === 1.5 && a.by === 'By Dr A. Maker, Dr B. Second · version 1.1 · ' + today && a.own, a);
  // ---- a lesson made from another ----
  const mine = await ev(() => localStorage.getItem('studio.draft.lesson'));
  await page.open('?r=community/ureter-at-hysterectomy'); m = await ev(() => { const l = document.querySelector('.rcp .cta a[href*="make"]'); return { text: l.textContent, href: l.getAttribute('href') }; });
  await Promise.all([page.waitForEvent('load'), page.click('.rcp .cta a[href*="make"]')]); await page.waitForFunction(() => window.__simBooted && window.__studio && window.__studio.make); await T(0.5); a = await st();
  const k = await ev(() => ({ kept: document.getElementById('mkKept').hidden ? '' : document.getElementById('mkKept').textContent, from: document.getElementById('mkFromBox').hidden ? '' : document.getElementById('mkFrom').textContent, authors: document.getElementById('mkAuthors').value }));
  ok('a lesson\'s card offers Make my own from this, which opens the builder on a copy of it: its nine stops and words, no author yet, and a note of what it was made from', m.text === 'Make my own from this' && /\?make&r=community\/ureter-at-hysterectomy$/.test(m.href) && a.building && a.n === 9 && a.draft.stops.length === 9 && a.draft.stops[2].name === 'Infundibulopelvic ligament, with the ovarian vessels' && a.draft.authors.length === 0 && k.authors === '' && JSON.stringify(a.draft.basedOn) === '{"title":"The ureter at hysterectomy","by":"laparoscape studio (an example)","version":"1","ref":"community/ureter-at-hysterectomy"}' && !a.draft.changes && !a.draft.updated && a.draft.format === 'laparoscape-recipe/2' && /^Made from "The ureter at hysterectomy" by laparoscape studio \(an example\)\. Your lesson's card will say so\.$/.test(k.from), { href: m.href, n: a.n, basedOn: a.draft.basedOn, from: k.from });
  ok('the lesson left unfinished is still kept, and the panel says that changing this one will replace it', a.stored === mine && /^Your unfinished lesson "The ureter in three stops" is still kept in this browser\. Changing this one will replace it\. Open my unfinished lesson instead\.$/.test(k.kept), { kept: k.kept, same: a.stored === mine });
  await page.fill('#mkAuthors', 'Dr C. Remixer'); await ev(() => { document.getElementById('mkAbout').open = true; }); await page.fill('#mkChanges', 'Shortened to my own order.'); await typed(); await page.click('#mkStops li:nth-child(9) .mk-ic:nth-of-type(4)'); await T(0.3); a = await st();
  await page.click('#mkShare'); for (let i = 0; i < 3; i++) await page.check('.mk-check >> nth=' + i); await page.click('#mkLink'); await page.waitForFunction(() => document.getElementById('mkShared').textContent);
  const url2 = await ev(async () => (await navigator.clipboard.readText().catch(() => null)) || document.querySelector('#mk .rcp-url').value);
  await page.open(url2.slice(here.length));
  m = await ev(() => ({ n: window.__sim.STEPS.length, by: document.querySelector('.rcp-by').textContent, lines: [...document.querySelectorAll('.rcp-line')].map(e => e.textContent) }));
  ok('changed and shared, its card names its new author, what it was based on and what was changed', a.n === 8 && JSON.parse(a.stored).draft.authors[0] === 'Dr C. Remixer' && m.n === 8 && /^By Dr C\. Remixer/.test(m.by) && m.lines[0] === 'Based on The ureter at hysterectomy by laparoscape studio (an example), version 1.' && m.lines[1] === 'What was changed: Shortened to my own order.', m);
  // from a lesson carried in a link; and a remix, which the builder does not take yet
  await page.open('?make' + url.slice(url.indexOf('#'))); await T(0.3); a = await st();
  await page.open('?make&r=community/ectopic-short-prompts'); const r = await ev(() => ({ make: !!window.__studio.make, id: window.__sim.CASE.id, own: !!document.querySelector('.rcp .cta a[href*="make"]'), cls: document.body.className }));
  ok('the builder also starts from a lesson carried in a link; asked to start from a remix of an operation, the page plays the remix, which has no such offer', a.building && a.n === 3 && a.draft.basedOn.title === 'The ureter in three stops' && a.draft.basedOn.by === 'Dr A. Maker, Dr B. Second' && a.draft.basedOn.version === '1.1' && !a.draft.basedOn.ref && !r.make && r.id === 'ect' && !r.own && !/make/.test(r.cls), { basedOn: a.draft.basedOn, r });
  // a draft in the browser that names what this simulator does not have (kept by another build, or damaged) is not used
  await ev(() => localStorage.setItem('studio.draft.lesson', JSON.stringify({ draft: { format: 'laparoscape-recipe/2', engine: '2.2', kind: 'lesson', base: 'anat', title: 'Old', authors: ['X'], stops: [{ structure: 'spleen' }] }, sel: 3 })));
  await page.open('?make'); await T(0.3); a = await st(); await ev(d => localStorage.setItem('studio.draft.lesson', d), mine);
  ok('a kept draft that names a structure the simulator does not have is left aside for a new lesson', a.building && a.n === 1 && a.id === 'fundus' && a.draft.title === '' && a.err === '', { n: a.n, id: a.id, err: a.err });
  // ---- a new lesson ----
  await page.open('?make&r=community/ureter-at-hysterectomy'); await page.fill('#mkAuthors', 'Dr D'); await typed(); await page.open('?make'); await T(0.3); a = await st(); await page.click('#mkNew'); const asked = await ev(() => document.getElementById('mkNew').textContent);
  await Promise.all([page.waitForEvent('load'), page.click('#mkNew')]); await page.waitForFunction(() => window.__simBooted && window.__studio && window.__studio.make); await T(0.3); const fresh = await st();
  ok('Start a new lesson asks once more, then discards the lesson in hand for a new one of one stop', a.n === 9 && asked === 'Discard this lesson and start a new one?' && fresh.n === 1 && fresh.draft.title === '' && fresh.draft.stops.length === 1 && fresh.stored === 'null' && await ev(() => location.search === '?make' && !location.hash), { asked, n: fresh.n });
  // ---- what is typed is only ever words ----
  const X = '<img src=x onerror="window.__pwned=1"><script>window.__pwned=1</script>';
  await page.fill('#mkTitle', 'T ' + X); await page.fill('#mkAuthors', X.slice(0, 90)); await page.fill('#mkName', '<img src=x onerror=window.__pwned=2>'); await page.fill('#mkFind', 'F ' + X); await page.fill('#mkWhy', 'W ' + X); await typed(); await ev(() => window.__sim.render()); await page.click('#mkPreview'); await T(0.2); await page.click('#btnBegin'); await T(0.5); await ev(() => window.__sim.render());
  m = await ev(() => { const n = t => document.querySelectorAll(t).length; return { img: n('img'), script: n('script'), pwned: window.__pwned, seen: document.body.textContent.replace(/⁠/g, '').includes('F <img src=x onerror="window.__pwned=1">'), title: document.getElementById('stepTitle').textContent.replace(/⁠/g, '') }; });
  ok('tags typed into the builder are shown as the characters typed, in the builder and to the learner, and nothing is made of them', m.img === 0 && m.script === 2 && m.pwned === undefined && m.seen && m.title === '<img src=x onerror=window.__pwned=2>', m);
  ok('throughout, the browser\'s storage has only the studio\'s own names', await ev(() => Object.keys(localStorage).every(k => k.startsWith('studio.')) && Object.keys(localStorage).includes('studio.draft.lesson')), await ev(() => Object.keys(localStorage)));
  // ---- a lesson with a kept picture is format 2: the page kept from Preview 0.1 says it is newer than it ----
  await page.open('v0.1/' + url.slice(url.indexOf('#'))); m = await ev(() => ({ notice: (document.querySelector('.rcp .notice') || {}).textContent || '', raw: window.__studio.STUDIO.raw }));
  ok('the page kept from Preview 0.1, given the new lesson, says it was made with a newer studio and shows its front page', /made with a newer studio than this page/.test(m.notice) && m.raw === null, m);
}
