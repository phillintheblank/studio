// ---------- a recipe configures the case it is built on ----------
// Applied once, here: after the simulator's cases are made and before the page starts. The page then plays that one
// recipe. Nothing of the engine is replaced: a recipe changes a case's words and, for a lesson, gives the anatomy case
// its own list of stops, built with the engine's own stop-maker (axStep). A recipe that names something the simulator
// does not have is refused whole, before anything is changed.

// A lesson: the anatomy case with the lesson's stops in place of the engine's 54. Each stop shows one of the
// simulator's structures. The structure keeps its place in the simulator's list, which is how the picture, the labels
// and the pointer know it; so its name, its text and its view are the lesson's while its stop is the one in hand, and
// the simulator's again afterwards (lessonWear).
const LESSON = { stops: [], worn: null, seed: 1, // stops: { q: the structure, side, own: the lesson's words for it, px: it is a finding added to the pelvis }
  how: 'Nothing is operated on here: the scope and the uterus are moved for you from one stop to the next, and you can move both yourself. <b>Tour</b> shows each stop in turn, with where to find it and why it matters. <b>Find it</b> names a structure and you click on it. <b>Name it</b> marks one and you choose its name.' }; // said after a lesson's own introduction
function lessonWear(s) {
  const w = LESSON.worn; if (w) Object.assign(w.q, w.was);
  LESSON.worn = null; if (!s || !s.own) return;
  const was = {}; for (const k in s.own) was[k] = s.q[k];
  LESSON.worn = { q: s.q, was }; Object.assign(s.q, s.own);
}
function lessonBuild() {
  const tour = AX.mode === 'tour', rnd = axRand(LESSON.seed), views = Object.keys(AXV);
  let items = LESSON.stops.filter(s => tour || !s.px).map(s => { // a finding is in the pelvis only on a tour
    const v = (s.own && s.own.v) || s.q.v, k = !s.q.bi ? null : s.side || (tour ? (AX_MID[v] ? null : 'R') : rnd(2) ? 'R' : 'L');
    return { s, q: s.q, k, v, note: tour && k === 'L' && !(s.own && s.own.f) ? s.q.left : null };
  });
  if (!tour) { // a test walks round the pelvis as the engine's does, and takes what is seen from each place in a fresh order
    items = items.map(it => ({ it, r: views.indexOf(it.v) + rnd(1000) / 1000 })).sort((a, b) => a.r - b.r).map(x => x.it);
    if (AX.mode === 'name') for (const it of items) { // three wrong names beside the right one: from its own group first
      const q = it.q, right = (it.s.own && it.s.own.n) || q.n, pool = AXS.filter(o => o !== q && o.t === q.t && o.g === q.g).concat(AXS.filter(o => o !== q && o.t === q.t && o.g !== q.g)).map(o => o.n).filter(n => n !== right), wrong = [];
      for (let i = 0, m = Math.min(pool.length, 7); wrong.length < 3 && i < 40; i++) { const c = pool[rnd(m)]; if (!wrong.includes(c)) wrong.push(c); }
      it.opts = wrong.concat([right]).map(t => ({ t, r: rnd(1000) })).sort((a, b) => a.r - b.r).map(x => x.t); it.right = right;
    }
  }
  AX.steps = items.map((it, i) => { lessonWear(it.s); const st = axStep(it, i, items.length), enter = st.enter; st.enter = () => { lessonWear(it.s); enter(); }; return st; });
  lessonWear(items.length ? items[0].s : null); // the first stop is the one shown before the lesson is begun
}

(function () {
  const R = STUDIO.raw; if (!R) return;
  const no = msg => { STUDIO.error = msg; STUDIO.raw = STUDIO.tier = STUDIO.ref = null; }, C = CASES[R.base], has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  STUDIO.base = C.name; // what the case is called before the recipe gives it a title of its own
  if (R.kind === 'remix') { // an operation in the recipe's words
    for (const k in R.steps || {}) if (!C.steps.some(st => st.id === k)) return no('The recipe changes a step called "' + k + '", and the ' + C.name.toLowerCase() + ' has no step of that name.');
    const T = STUDIO.recipe = recipeShown(R);
    C.name = T.title; C.tag = ''; if (T.summary) C.blurb = C.sub = T.summary; if (T.brief) C.brief = T.brief;
    for (const st of C.steps) if (T.steps && has(T.steps, st.id)) Object.assign(st, T.steps[st.id]);
    return;
  }
  // a lesson: what it adds to the pelvis, then its stops, each checked against the simulator's menu
  const P = R.pathology || {}, fib = P.fibroids || [], cys = P.cysts || [], menu = new Map(), added = new Set();
  for (const t of fib) if (!AX.FIGO.some(f => f.t === t)) return no('The recipe adds a fibroid of type "' + t + '", which the simulator does not have.');
  for (const c of cys) if (!AX.CYSTS.some(x => x.id === c)) return no('The recipe adds a cyst called "' + c + '", which the simulator does not have.');
  for (const q of AXS) menu.set(q.id, q);
  for (const x of AX.FIGO.filter(f => fib.includes(f.t)).concat(AX.CYSTS.filter(c => cys.includes(c.id)))) { menu.set(x.q.id, x.q); added.add(x.q.id); }
  for (const [i, s] of R.stops.entries()) {
    const q = menu.get(s.structure), w = 'Stop ' + (i + 1);
    if (!q) return no(w + ' shows "' + s.structure + '", which is not a structure the simulator has or a finding the recipe adds to the pelvis.');
    if (s.view && !has(AXV, s.view)) return no(w + ' asks for a view called "' + s.view + '", which the simulator does not have.');
    if (s.side && !q.bi) return no(w + ' gives a side for the ' + q.n.toLowerCase() + ', of which there is one.');
  }
  const T = STUDIO.recipe = recipeShown(R);
  LESSON.stops = T.stops.map(s => {
    const own = {}; if (s.name) own.n = s.name; if (s.find) own.f = s.find; if (s.why) own.w = s.why; if (s.view) own.v = s.view;
    return { q: menu.get(s.structure), side: s.side || null, own: Object.keys(own).length ? own : null, px: added.has(s.structure) };
  });
  AX.mode = 'tour'; AX.path = (fib.length ? ['fib'] : []).concat(cys.length ? ['cyst'] : []); AX.figo = fib; AX.cyst = cys;
  const modes = Object.assign({}, AX_OPTS[0], { opts: AX_OPTS[0].opts.filter(o => o[0] === 'tour' || LESSON.stops.some(s => !s.px)), get: () => AX.mode, set(v) { AX.mode = v; lessonBuild(); } }), score = ANAT.score;
  Object.defineProperty(ANAT, 'options', { get: () => [modes] });
  Object.assign(ANAT, {
    name: T.title, blurb: T.summary || '', sub: T.summary || '', brief: (T.intro || []).concat([LESSON.how]),
    state() { AX.res = []; AX.miss = null; AXM.key = ''; if (AX.mode !== 'tour') LESSON.seed++; lessonBuild(); STEPS = AX.steps; buildChecklist(); }, // a test is in a fresh order each time
    score() { const s = score(); s.grade = AX.res.filter(r => r && r.ok).length + ' of ' + STEPS.length + ' right first time. ' + (AX.mode === 'find' ? 'Find it' : 'Name it') + '.'; return s; } // the engine's line names its own two tiers, which a lesson does not have
  });
  lessonBuild();
})();
