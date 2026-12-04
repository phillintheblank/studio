// ---------- a recipe configures the case it is built on ----------
// A recipe in the page's address is applied once, here: after the simulator's cases are made and before the page
// starts. The page then plays that one recipe. Nothing of the engine is replaced: a recipe changes a case's words and,
// for a lesson, gives the anatomy case its own list of stops, built with the engine's own stop-maker (axStep). A recipe
// that names something the simulator does not have is refused whole, before anything is changed.

// A lesson: the anatomy case with the lesson's stops in place of the engine's 54. Each stop shows one of the
// simulator's structures. The structure keeps its place in the simulator's list, which is how the picture, the labels
// and the pointer know it; so its name, its text and its view are the lesson's while its stop is the one in hand, and
// the simulator's again afterwards (lessonWear). The builder (09t-make.js) gives the case a new lesson each time its
// maker changes something, which is why a lesson is set by a function (lessonSet) and not once for all.
const LESSON = { on: false, stops: [], worn: null, seed: 1, look: null, // stops: { q: the structure, side, own: the lesson's words for it, look: how the picture is set for it, px: it is a finding added to the pelvis }
  hold: false, entered: null, clicked: null, // for the builder: the tour is held at one stop; and what to call when a stop is entered, and when the picture is clicked
  how: 'Nothing is operated on here: the scope and the uterus are moved for you from one stop to the next, and you can move both yourself. <b>Tour</b> shows each stop in turn, with where to find it and why it matters. <b>Find it</b> names a structure and you click on it. <b>Name it</b> marks one and you choose its name.' }; // said after a lesson's own introduction
function lessonWear(s) {
  const w = LESSON.worn; if (w) Object.assign(w.q, w.was);
  LESSON.worn = null; if (!s || !s.own) return;
  const was = {}; for (const k in s.own) was[k] = s.q[k];
  LESSON.worn = { q: s.q, was }; Object.assign(s.q, s.own);
}
const lessonOwn = (q, k) => (LESSON.worn && LESSON.worn.q === q && k in LESSON.worn.was ? LESSON.worn.was[k] : q[k]); // the simulator's own name (n), text (f, w) or view (v) for a structure, whatever it is wearing
// A stop's look: how its maker left the picture. The uterus and the P key (the peritoneum put back, or a fibroid seen
// through) are set as the stop is entered; where the scope is aimed and how far in it is, a moment later, because the
// engine sets those to nothing once a stop has been entered. From then on the learner can move everything, as at any stop.
function lessonLook(entering) {
  const L = LESSON.look;
  if (entering) { if (L.uterus) setPoseGoal(L.uterus); if (L.pressP) axPeelToggle(); return; }
  if (L.pan) CAM.pan.set(clamp(L.pan[0], -5, 5), clamp(L.pan[1], -4, 4), 0);
  if (L.zoom != null) CAM.userIns = clamp(L.zoom, -5, 6);
  LESSON.look = null;
}
function lessonBuild() {
  const tour = AX.mode === 'tour', rnd = axRand(LESSON.seed), views = Object.keys(AXV);
  let items = LESSON.stops.filter(s => tour || !s.px).map(s => { // a finding is in the pelvis only on a tour
    const v = (s.own && s.own.v) || lessonOwn(s.q, 'v'), k = !s.q.bi ? null : s.side || (tour ? (AX_MID[v] ? null : 'R') : rnd(2) ? 'R' : 'L');
    return { s, q: s.q, k, v, note: tour && k === 'L' && !(s.own && s.own.f) ? s.q.left : null };
  });
  if (!tour) { // a test walks round the pelvis as the engine's does, and takes what is seen from each place in a fresh order
    items = items.map(it => ({ it, r: views.indexOf(it.v) + rnd(1000) / 1000 })).sort((a, b) => a.r - b.r).map(x => x.it);
    if (AX.mode === 'name') for (const it of items) { // three wrong names beside the right one: from its own group first
      const q = it.q, right = (it.s.own && it.s.own.n) || lessonOwn(q, 'n'), pool = AXS.filter(o => o !== q && o.t === q.t && o.g === q.g).concat(AXS.filter(o => o !== q && o.t === q.t && o.g !== q.g)).map(o => lessonOwn(o, 'n')).filter(n => n !== right), wrong = [];
      for (let i = 0, m = Math.min(pool.length, 7); wrong.length < 3 && i < 40; i++) { const c = pool[rnd(m)]; if (!wrong.includes(c)) wrong.push(c); }
      it.opts = wrong.concat([right]).map(t => ({ t, r: rnd(1000) })).sort((a, b) => a.r - b.r).map(x => x.t); it.right = right;
    }
  }
  AX.steps = items.map((it, i) => {
    lessonWear(it.s); const st = axStep(it, i, items.length), enter = st.enter, tick = st.tick, click = st.click;
    st.enter = () => { lessonWear(it.s); enter(); LESSON.look = tour && it.s.look ? it.s.look : null; if (LESSON.look) lessonLook(true); if (LESSON.entered) LESSON.entered(i); };
    st.tick = dt => { if (LESSON.look) lessonLook(false); tick(dt); };
    st.click = h => (LESSON.clicked && LESSON.clicked(h)) || click(h);
    return st;
  });
  lessonWear(items.length ? items[0].s : null); // the first stop is the one shown before the lesson is begun
}
// Give the anatomy case a lesson. R: the recipe as written, already read (recipeRead). Returns what in it the simulator
// does not have, in words, having changed nothing; or nothing, with the lesson in place.
function lessonSet(R) {
  const P = R.pathology || {}, fib = P.fibroids || [], cys = P.cysts || [], menu = new Map(), added = new Set(), has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  for (const t of fib) if (!AX.FIGO.some(f => f.t === t)) return 'The recipe adds a fibroid of type "' + t + '", which the simulator does not have.';
  for (const c of cys) if (!AX.CYSTS.some(x => x.id === c)) return 'The recipe adds a cyst called "' + c + '", which the simulator does not have.';
  for (const q of AXS) menu.set(q.id, q);
  for (const x of AX.FIGO.filter(f => fib.includes(f.t)).concat(AX.CYSTS.filter(c => cys.includes(c.id)))) { menu.set(x.q.id, x.q); added.add(x.q.id); }
  for (const [i, s] of R.stops.entries()) {
    const q = menu.get(s.structure), w = 'Stop ' + (i + 1);
    if (!q) return w + ' shows "' + s.structure + '", which is not a structure the simulator has or a finding the recipe adds to the pelvis.';
    if (s.view && !has(AXV, s.view)) return w + ' asks for a view called "' + s.view + '", which the simulator does not have.';
    if (s.side && !q.bi) return w + ' gives a side for the ' + lessonOwn(q, 'n').toLowerCase() + ', of which there is one.';
  }
  const T = STUDIO.recipe = recipeShown(R);
  lessonWear(null);
  LESSON.stops = T.stops.map(s => {
    const own = {}; if (s.name) own.n = s.name; if (s.find) own.f = s.find; if (s.why) own.w = s.why; if (s.view) own.v = s.view;
    return { q: menu.get(s.structure), side: s.side || null, own: Object.keys(own).length ? own : null, look: s.look || null, px: added.has(s.structure) };
  });
  AX.path = (fib.length ? ['fib'] : []).concat(cys.length ? ['cyst'] : []); AX.figo = fib; AX.cyst = cys;
  if (!LESSON.on) { // once: the anatomy case's own choices, list of stops, result line and keys become a lesson's
    const score = ANAT.score, key = ANAT.key, modes = Object.assign({}, AX_OPTS[0], { get: () => AX.mode, set(v) { AX.mode = v; lessonBuild(); } });
    LESSON.on = true; AX.mode = 'tour';
    Object.defineProperty(ANAT, 'options', { get: () => [Object.assign({}, modes, { opts: AX_OPTS[0].opts.filter(o => o[0] === 'tour' || LESSON.stops.some(s => !s.px)) })] });
    Object.assign(ANAT, {
      state() { AX.res = []; AX.miss = null; AXM.key = ''; if (AX.mode !== 'tour') LESSON.seed++; lessonBuild(); STEPS = AX.steps; buildChecklist(); }, // a test is in a fresh order each time
      score() { const s = score(); s.grade = AX.res.filter(r => r && r.ok).length + ' of ' + STEPS.length + ' right first time. ' + (AX.mode === 'find' ? 'Find it' : 'Name it') + '.'; return s; }, // the engine's line names its own two tiers, which a lesson does not have
      key: k => (LESSON.hold && [' ', 'enter', 'n', 'b'].includes(k)) || key(k) // held at a stop by the builder, the keys that go on and back do nothing
    });
  }
  Object.assign(ANAT, { name: T.title, blurb: T.summary || '', sub: T.summary || '', brief: (T.intro || []).concat([LESSON.how]) });
  lessonBuild();
}

(function () {
  const R = STUDIO.raw; if (!R) return;
  const no = msg => { STUDIO.error = msg; STUDIO.raw = STUDIO.tier = STUDIO.ref = null; STUDIO.make = false; }, C = CASES[R.base];
  STUDIO.base = C.name; // what the case is called before the recipe gives it a title of its own
  if (R.kind === 'lesson') { const wrong = lessonSet(R); if (wrong) no(wrong); return; }
  // a remix: an operation in the recipe's words
  for (const k in R.steps || {}) if (!C.steps.some(st => st.id === k)) return no('The recipe changes a step called "' + k + '", and the ' + C.name.toLowerCase() + ' has no step of that name.');
  const T = STUDIO.recipe = recipeShown(R);
  C.name = T.title; C.tag = ''; if (T.summary) C.blurb = C.sub = T.summary; if (T.brief) C.brief = T.brief;
  for (const st of C.steps) if (T.steps && Object.prototype.hasOwnProperty.call(T.steps, st.id)) Object.assign(st, T.steps[st.id]);
  STUDIO.make = false; // the builder makes lessons so far
})();
