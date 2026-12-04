// ---------- the lesson builder ----------
// The address has ?make. The page is the anatomy case playing the maker's lesson, held at the stop being worked on, with
// the builder's panel in place of the learner's card and list: what is typed in the panel is in the picture a moment
// later. The lesson in hand is a recipe (the draft), kept in this browser as it is changed and nowhere else until its
// maker shares it, as a link or a file. With a lesson in the address the draft starts from that lesson, and says so.
const VIEW_NAMES = { // the simulator's views of the pelvis, as the builder offers them
  survey: 'The whole pelvis', adnex: 'The adnexa', ant: 'The front of the pelvis, over the bladder', post: 'Behind the uterus: the cul-de-sac', prom: 'The sacral promontory', brim: 'The pelvic brim',
  wall: 'The sidewall, at the surface', rif: 'The right iliac fossa', pre: 'The front of the sacrum, peritoneum opened', prs: 'The opened sidewall: the pararectal space', pvs: 'The opened sidewall: the obturator fossa',
  pvm: 'The opened sidewall: beside the bladder', para: 'The opened sidewall: beside the cervix', card: 'The cardinal ligament', vvs: 'The vesicovaginal space, bladder taken down', rvs: 'The rectovaginal space, opened'
};
(function () {
  if (!STUDIO.make) return;
  const KEY = 'draft.lesson', el = id => document.getElementById(id), body = document.body;
  const blank = () => ({ format: RECIPE_FORMAT, engine: STUDIO.engine, kind: 'lesson', base: 'anat', title: '', authors: [], stops: [{ structure: 'fundus' }] });
  const playable = () => Object.assign({}, D, { title: D.title || 'Untitled lesson', authors: D.authors.length ? D.authors : ['(no name yet)'] }); // the draft as a recipe that can be played before it has a title and a name
  const findings = () => AX.FIGO.filter(f => ((D.pathology || {}).fibroids || []).includes(f.t)).concat(AX.CYSTS.filter(c => ((D.pathology || {}).cysts || []).includes(c.id))).map(x => x.q);
  const structure = id => AXS.find(q => q.id === id) || AX.FIGO.concat(AX.CYSTS).map(x => x.q).find(q => q.id === id);
  const stopName = s => { const q = structure(s.structure), n = s.name || lessonOwn(q, 'n'); return q.bi && s.side ? CAP[s.side] + ' ' + axLow(n) : n; };
  const lines = v => v.split('\n').map(recipeText).filter(Boolean), paras = v => v.split(/\n\s*\n/).map(recipeText).filter(Boolean);
  const setOr = (o, k, v) => { if (v == null || v === '' || (Array.isArray(v) && !v.length)) delete o[k]; else o[k] = v; };
  let D, sel = 0, kept = null, touched = false, building = true, pointing = false, busy = false, timer = 0;

  // ---- the draft: the lesson in the address, or the one left unfinished in this browser, or a new one ----
  let saved = null; try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && o.draft && !recipeRead(Object.assign({}, o.draft, { title: o.draft.title || 'x', authors: o.draft.authors && o.draft.authors.length ? o.draft.authors : ['x'] })).error) saved = o; } catch (_) {}
  if (STUDIO.raw) {
    const X = STUDIO.raw; D = JSON.parse(JSON.stringify(X)); D.format = RECIPE_FORMAT; D.authors = []; for (const k of ['version', 'updated', 'review', 'evidence', 'changes']) delete D[k];
    D.basedOn = { title: X.title, by: X.authors.join(', ').slice(0, 200) }; if (X.version) D.basedOn.version = X.version; if (STUDIO.ref) D.basedOn.ref = STUDIO.ref; // what it was made from stays on its card
    kept = saved;
  } else if (saved) { D = saved.draft; sel = Math.max(0, Math.min(saved.sel | 0, D.stops.length - 1)); if (lessonSet(recipeRead(playable()).recipe)) { D = blank(); sel = 0; } } else D = blank(); // a draft kept by another build of the simulator may name what this one does not have: then a new lesson

  // ---- the panel ----
  const panel = sEl('section', 'mk'); panel.id = 'mk';
  panel.innerHTML = `<div class="mk-top"><h2>Lesson builder</h2><span id="mkSaved"></span></div>
<p class="fine">The picture is your lesson, at the stop you are working on: what you change here shows there. It is kept in this browser, and nobody else sees it until you share it.</p>
<p class="notice" id="mkKept" hidden></p><p class="notice" id="mkErr" hidden></p>
<label>Title<input id="mkTitle" maxlength="120" placeholder="Untitled lesson"></label>
<label>By (one name on each line)<textarea id="mkAuthors" rows="1"></textarea></label>
<h3>Stops <span id="mkCount"></span></h3><ol id="mkStops"></ol>
<div class="mk-row"><button type="button" class="mini" id="mkAdd">Add a stop from the list</button><button type="button" class="tog" id="mkPoint" title="Then click a structure in the picture to make it the next stop">Add by clicking the picture</button></div>
<div id="mkPick" hidden><input id="mkSearch" placeholder="Search the simulator's structures" aria-label="Search the simulator's structures"><div id="mkMenu"></div></div>
<div id="mkStop"><h3 id="mkStopHead"></h3>
<div class="mk-row" id="mkSide"></div>
<label>Name<input id="mkName" maxlength="80"></label>
<label>Where to find it (one point on each line)<textarea id="mkFind" rows="4"></textarea></label>
<label>Why it matters<textarea id="mkWhy" rows="4" maxlength="900"></textarea></label>
<p class="fine">Left empty, each of these three shows the simulator's own words, which are in grey here.</p>
<label>View<select id="mkView"></select></label>
<div class="mk-row"><button type="button" class="mini" id="mkKeep">Keep the picture as it is now</button><button type="button" class="mini" id="mkUnkeep">Back to the view's own picture</button></div>
<p class="fine" id="mkLook"></p></div>
<details id="mkAbout"><summary>More about the lesson: its summary and introduction, and findings to add to the pelvis</summary>
<label>Summary, in a line<input id="mkSummary" maxlength="240"></label>
<label>Introduction, shown before it begins (leave a line empty to start a new paragraph)<textarea id="mkIntro" rows="4"></textarea></label>
<div id="mkFromBox" hidden><p class="fine" id="mkFrom"></p><label>What you changed<textarea id="mkChanges" rows="2" maxlength="600"></textarea></label></div>
<p class="mk-lab">Findings to add to the pelvis. Each can then be a stop. They are shown on a tour, not in the tests.</p><div class="mk-row" id="mkFib"></div><div class="mk-row" id="mkCyst"></div>
</details>
<div class="mk-foot"><button type="button" class="primary" id="mkShare">Share</button><button type="button" class="ghost" id="mkPreview">See it as a learner</button><button type="button" class="ghost" id="mkNew">Start a new lesson</button><a class="ghost" id="mkLeave">Leave the builder</a></div>
<div id="mkShareBox" hidden><h3>Before you share</h3><p class="notice" id="mkNeeds" hidden></p>
<label class="mk-check"><input type="checkbox"><span>It holds no patient information: no names, dates, record numbers or details of a real case. Any case in it is invented or fully de-identified.</span></label>
<label class="mk-check"><input type="checkbox"><span>It holds nothing internal to a hospital or other institution.</span></label>
<label class="mk-check"><input type="checkbox"><span>I have the right to share what I wrote.</span></label>
<label>Version<input id="mkVersion" maxlength="20" value="1"></label>
<div class="mk-row"><button type="button" class="primary" id="mkLink" disabled>Copy a link</button><button type="button" class="ghost" id="mkFile" disabled>Save as a file</button><span class="rcp-said" id="mkShared" role="status" aria-live="polite"></span></div>
<p class="fine">A link carries the whole lesson and anyone who has it can open it. It is not sent to this site or kept by it. Some email systems cut long links: if one does not open for someone, send the file, which they open from the studio's front page.</p></div>`;
  el('side').prepend(panel); el('mkLeave').href = HOME;
  // typing in the panel is typing: the simulator's keys (W A S D for the uterus, Space for the next stop) are for the picture
  for (const t of ['keydown', 'keyup']) panel.addEventListener(t, e => e.stopPropagation());
  const back = sBtn('primary', 'Back to building', () => mode(true)); back.id = 'mkBack'; document.querySelector('.bar-ctl').prepend(back);
  const chip = sEl('span', 'tier draft', 'Draft'); chip.title = 'A lesson being built. It is kept in this browser and is not shared until you share it.'; document.querySelector('.brand').append(chip);
  sCard.append(sEl('p', 'rcp-by', 'This is your lesson as a learner will see it.'), sEl('p', 'rcp-tier', 'It is kept in this browser and is not shared until you share it.'), sBtn('mini', 'Back to building', () => mode(true)));
  body.classList.add('make', 'recipe'); document.title = 'Lesson builder \u00b7 ' + STUDIO.name;

  // ---- the draft into the picture ----
  // enter: the change is to which stop is shown or how (go to it afresh); otherwise it is to words alone, and the
  // picture is left as its maker has it.
  function live(enter) {
    const got = recipeRead(playable()), wrong = got.error || lessonSet(got.recipe);
    el('mkErr').hidden = !wrong; el('mkErr').textContent = wrong ? wrong + ' The picture shows the lesson as it was before that.' : '';
    if (wrong) { el('mkSaved').textContent = 'Not kept: see below'; return false; }
    if (touched) { try { localStorage.setItem(KEY, JSON.stringify({ draft: D, sel })); el('mkSaved').textContent = 'Kept in this browser'; } catch (_) { el('mkSaved').textContent = 'This browser will not keep it: save it as a file'; } }
    STEPS = AX.steps; buildCaseUI();
    if (building) { if (enter) enterStep(sel); else { lessonWear(LESSON.stops[sel]); uiDirty(true); } }
    return true;
  }
  const touch = enter => { touched = true; for (const c of panel.querySelectorAll('.mk-check input')) c.checked = false; shareState(); clearTimeout(timer); if (enter) live(true); else timer = setTimeout(() => live(false), 200); }; // a change: what was confirmed for sharing is asked again
  function mode(build) { // building, or looking at the lesson as a learner will
    clearTimeout(timer); building = LESSON.hold = build; body.classList.toggle('build', build); body.classList.toggle('preview', !build);
    if (build) AX.mode = 'tour';
    live(false); busy = true; resetWorld(build); busy = false; el('startCard').hidden = build; if (build && sel) enterStep(sel); // a world begun afresh begins at its first stop: the stop in hand is gone to after it
  }

  // ---- the lesson's own parts ----
  const about = { mkTitle: v => { D.title = recipeText(v); }, mkSummary: v => setOr(D, 'summary', recipeText(v)), mkAuthors: v => { D.authors = lines(v); }, mkIntro: v => setOr(D, 'intro', paras(v)), mkChanges: v => setOr(D, 'changes', recipeText(v)) };
  for (const id in about) el(id).addEventListener('input', e => { about[id](e.target.value); touch(false); });
  function drawAbout() {
    el('mkTitle').value = D.title || ''; el('mkSummary').value = D.summary || ''; el('mkAuthors').value = D.authors.join('\n'); el('mkIntro').value = (D.intro || []).join('\n\n'); el('mkChanges').value = D.changes || '';
    el('mkFromBox').hidden = !D.basedOn; if (D.basedOn) el('mkFrom').textContent = 'Made from "' + D.basedOn.title + '"' + (D.basedOn.by ? ' by ' + D.basedOn.by : '') + '. Your lesson\'s card will say so.';
    const row = (id, label, all, key, name) => { const r = el(id); r.textContent = ''; r.append(sEl('span', 'mk-lab', label)); for (const x of all) { const on = ((D.pathology || {})[key] || []).includes(x[0]), b = sBtn('tog' + (on ? ' on' : ''), x[1], () => finding(key, x[0])); b.title = x[2]; b.setAttribute('aria-pressed', on ? 'true' : 'false'); r.append(b); } };
    row('mkFib', 'Fibroids, by FIGO type', AX.FIGO.map(f => [f.t, f.t.replace('-', '\u2013'), f.tip]), 'fibroids'); row('mkCyst', 'Ovarian cysts', AX.CYSTS.map(c => [c.id, c.t, c.tip]), 'cysts');
  }
  function finding(key, id) { // put a finding into the pelvis, or take it out, with any stop that showed it
    const P = D.pathology || (D.pathology = {}), a = P[key] || (P[key] = []), i = a.indexOf(id);
    if (i < 0) a.push(id); else { a.splice(i, 1); const gone = (key === 'fibroids' ? 'figo' : 'cyst') + id; D.stops = D.stops.filter(s => s.structure !== gone); if (!D.stops.length) D.stops = blank().stops; sel = Math.min(sel, D.stops.length - 1); }
    for (const k of ['fibroids', 'cysts']) if (P[k] && !P[k].length) delete P[k]; if (!Object.keys(P).length) delete D.pathology;
    touch(true); drawAbout(); drawStops(); drawStop(); drawMenu();
  }

  // ---- its stops ----
  function drawStops() {
    const ol = el('mkStops'); ol.textContent = ''; el('mkCount').textContent = '(' + D.stops.length + ')';
    D.stops.forEach((s, i) => {
      const li = sEl('li', i === sel ? 'on' : ''), ic = (text, label, fn, off) => { const b = sBtn('mk-ic', text, fn); b.setAttribute('aria-label', label); b.title = label; b.disabled = !!off; return b; };
      li.append(sBtn('mk-name', (i + 1) + '. ' + stopName(s), () => { if (i !== sel) { sel = i; clearTimeout(timer); drawStops(); drawStop(); live(true); } }), ic('\u2191', 'Move it earlier', () => move(i, -1), i === 0), ic('\u2193', 'Move it later', () => move(i, 1), i === D.stops.length - 1), ic('\u00d7', 'Take this stop out', () => drop(i), D.stops.length < 2));
      ol.append(li);
    });
  }
  const move = (i, d) => { const s = D.stops.splice(i, 1)[0]; D.stops.splice(i + d, 0, s); sel = sel === i ? i + d : sel === i + d ? i : sel; touch(true); drawStops(); drawStop(); };
  const drop = i => { D.stops.splice(i, 1); sel = Math.min(sel > i ? sel - 1 : sel, D.stops.length - 1); touch(true); drawStops(); drawStop(); };
  function add(q, side) { // a new stop, after the one in hand: on the right, where there are two and the view shows one side
    const s = { structure: q.id }; if (q.bi && (side || !AX_MID[lessonOwn(q, 'v')])) s.side = side || 'R';
    D.stops.splice(sel + 1, 0, s); sel++; el('mkPick').hidden = true; touch(true); drawStops(); drawStop();
  }
  function drawMenu() { // the simulator's structures, under its regions, and the findings the lesson has added
    const m = el('mkMenu'), want = el('mkSearch').value.trim().toLowerCase(), groups = new Map(); m.textContent = '';
    for (const q of findings().concat(AXS)) { const n = lessonOwn(q, 'n'), g = findings().includes(q) ? 'Findings added to the pelvis' : q.g; if (want && !(n + ' ' + g).toLowerCase().includes(want)) continue; if (!groups.has(g)) groups.set(g, []); groups.get(g).push([q, n]); }
    for (const [g, qs] of groups) { m.append(sEl('h4', null, g)); for (const [q, n] of qs) { const b = sBtn('mk-opt', n, () => add(q)); if (q.t === 2) b.append(sEl('small', null, ' under the peritoneum')); m.append(b); } }
    if (!groups.size) m.append(sEl('p', 'fine', 'No structure of that name.'));
  }
  el('mkAdd').addEventListener('click', () => { el('mkPick').hidden = !el('mkPick').hidden; if (!el('mkPick').hidden) { drawMenu(); el('mkSearch').focus(); } });
  el('mkSearch').addEventListener('input', drawMenu);
  el('mkPoint').addEventListener('click', () => { pointing = !pointing; el('mkPoint').classList.toggle('on', pointing); el('mkPoint').setAttribute('aria-pressed', pointing ? 'true' : 'false'); });
  LESSON.clicked = h => { // a click on the picture, while adding by clicking: the structure under it is the next stop
    if (!building || !pointing) return false; const P = h.pick; if (!P.hit) return true;
    const k = P.side || ((P.ent === 'uterus' ? axLoc(P).x : P.point.x) >= 0 ? 'R' : 'L'), q = findings().find(q => q.hit(P)) || AXS.find(q => q.hit(P, q.bi ? k : null));
    if (q) { add(q, q.bi ? k : null); toast('Added: ' + stopName(D.stops[sel]), 'ok'); } else toast('The simulator has no structure of its own there. Choose from the list instead.', 'tech');
    return true;
  };
  LESSON.entered = i => { if (building && !busy && i !== sel && i < D.stops.length) { sel = i; drawStops(); drawStop(); } }; // however a stop comes to be in hand, the panel shows it

  // ---- the stop in hand ----
  const stop = { mkName: (s, v) => setOr(s, 'name', recipeText(v)), mkFind: (s, v) => setOr(s, 'find', lines(v)), mkWhy: (s, v) => setOr(s, 'why', recipeText(v)) };
  for (const id in stop) el(id).addEventListener('input', e => { stop[id](D.stops[sel], e.target.value); touch(false); if (id === 'mkName') drawStops(); });
  function drawStop() {
    const s = D.stops[sel], q = structure(s.structure), v = s.view || lessonOwn(q, 'v'), side = el('mkSide'), view = el('mkView');
    el('mkStopHead').textContent = 'Stop ' + (sel + 1) + ': ' + lessonOwn(q, 'n');
    el('mkName').value = s.name || ''; el('mkName').placeholder = lessonOwn(q, 'n'); el('mkFind').value = (s.find || []).join('\n'); el('mkFind').placeholder = lessonOwn(q, 'f').join('\n'); el('mkWhy').value = s.why || ''; el('mkWhy').placeholder = lessonOwn(q, 'w');
    side.textContent = ''; side.hidden = !q.bi;
    if (q.bi) { side.append(sEl('span', 'mk-lab', 'Side')); for (const [k, t] of [['R', 'Right'], ['L', 'Left']].concat(AX_MID[v] ? [[null, 'Both']] : [])) { const on = (s.side || null) === k; side.append(sBtn('tog' + (on ? ' on' : ''), t, () => { setOr(s, 'side', k); delete s.look; touch(true); drawStops(); drawStop(); })); } }
    view.textContent = ''; for (const [k, t] of [['', 'The simulator\'s view for it' + (VIEW_NAMES[lessonOwn(q, 'v')] ? ': ' + VIEW_NAMES[lessonOwn(q, 'v')].toLowerCase() : '')]].concat(Object.entries(VIEW_NAMES))) { const o = sEl('option', null, t); o.value = k; view.append(o); } view.value = s.view || '';
    el('mkUnkeep').hidden = !s.look; el('mkLook').textContent = s.look ? 'A learner arrives at this stop with the picture as you kept it, and can then move it.' : 'Move the scope (the arrow keys, + and \u2212, the wheel) and the uterus, press P where the peritoneum opens, then keep the picture: a learner will arrive at this stop with it so.';
  }
  el('mkView').addEventListener('change', e => { const s = D.stops[sel], q = structure(s.structure); setOr(s, 'view', e.target.value); delete s.look; if (q.bi && !s.side && !AX_MID[s.view || lessonOwn(q, 'v')]) s.side = 'R'; touch(true); drawStops(); drawStop(); });
  el('mkKeep').addEventListener('click', () => { // what its maker has changed from the view's own picture: where the scope is aimed, how far in it is, the uterus, the P key
    const v = axV(STEPS[S.step]), own = Object.assign({ yaw: 0, pitch: PITCH0, push: 0 }, v.pose), P = S.poseGoal, L = {}, r = n => Math.round(n * 100) / 100, far = (a, b) => Math.abs(a - b) > 0.015;
    if (far(CAM.pan.x, 0) || far(CAM.pan.y, 0)) L.pan = [r(CAM.pan.x), r(CAM.pan.y)];
    if (far(CAM.userIns, 0)) L.zoom = r(CAM.userIns);
    if (['yaw', 'pitch', 'push'].some(k => far(P[k], own[k]))) L.uterus = { yaw: r(P.yaw), pitch: r(P.pitch), push: r(P.push) };
    if ((v.win || v.thru != null) && AX.peel !== (v.thru == null ? 1 : v.thru)) L.pressP = true;
    setOr(D.stops[sel], 'look', Object.keys(L).length ? L : null); touch(false); drawStop();
  });
  el('mkUnkeep').addEventListener('click', () => { delete D.stops[sel].look; touch(true); drawStop(); });

  // ---- sharing, and the rest ----
  const ticks = () => [...panel.querySelectorAll('.mk-check input')];
  function shareState() {
    const needs = (D.title ? '' : 'Give the lesson a title. ') + (D.authors.length ? '' : 'Say who it is by. ') + (el('mkErr').hidden ? '' : 'Put right what is said at the top of this panel. ');
    el('mkNeeds').hidden = !needs; el('mkNeeds').textContent = needs.trim(); el('mkLink').disabled = el('mkFile').disabled = !!needs || !ticks().every(c => c.checked); el('mkShared').textContent = '';
  }
  for (const c of ticks()) c.addEventListener('change', shareState);
  const shared = () => { const now = new Date(), R = Object.assign({}, D, { updated: now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0') }); setOr(R, 'version', recipeText(el('mkVersion').value)); return recipeRead(R).recipe; }; // the lesson as it leaves: dated today
  el('mkShare').addEventListener('click', () => { clearTimeout(timer); live(false); el('mkShareBox').hidden = !el('mkShareBox').hidden; shareState(); if (!el('mkShareBox').hidden) el('mkShareBox').scrollIntoView({ block: 'nearest' }); });
  el('mkLink').addEventListener('click', async () => { const url = location.origin + HOME + '#r=' + await recipePack(shared()); await recipeCopy(url, el('mkShared'), el('mkLink').parentNode); el('mkShared').textContent += ' It is ' + url.length.toLocaleString('en') + ' characters long.'; });
  el('mkFile').addEventListener('click', () => recipeSave(shared(), el('mkShared')));
  el('mkPreview').addEventListener('click', () => mode(false));
  el('mkNew').addEventListener('click', e => { // asked twice: it discards the lesson in hand
    if (e.target.dataset.sure) { try { localStorage.setItem(KEY, 'null'); } catch (_) {} history.replaceState(null, '', HOME + '?make'); location.reload(); }
    else { e.target.dataset.sure = '1'; e.target.textContent = 'Discard this lesson and start a new one?'; setTimeout(() => { delete e.target.dataset.sure; e.target.textContent = 'Start a new lesson'; }, 6000); }
  });
  if (kept) { const k = el('mkKept'), a = sEl('a', null, 'Open my unfinished lesson instead'); a.href = HOME + '?make'; k.hidden = false; k.append('Your unfinished lesson "' + (kept.draft.title || 'Untitled lesson') + '" is still kept in this browser. Changing this one will replace it. ', a, '.'); }

  setCase('anat'); drawAbout(); drawStops(); drawStop(); mode(true);
  window.__studio.make = { get draft() { return D; }, get sel() { return sel; }, get building() { return building; } }; // for the automated checks
})();
