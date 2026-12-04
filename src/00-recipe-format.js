// ---------- the recipe: the studio's file format ----------
// A recipe is a small text file that describes one simulation made with the studio: which of the simulator's cases it
// is built on, its maker's words, and choices from the simulator's own menu. It holds no code, no pictures and no
// addresses. This file is the whole of the format: what a recipe may contain (recipeRead), how its words are made
// safe to show (recipeShown), and how one is packed into a link and unpacked again (recipePack, recipeUnpack). It uses
// nothing of the page, so the build and the checks run it as well.
const RECIPE_FORMAT = 'laparoscape-recipe/2'; // what the studio writes. Format 1 is read too: it is format 2 without a stop's look
const RECIPE_TIERS = ['official', 'reviewed', 'validated', 'community']; // a recipe's tier is the folder of the library it is kept in; one that comes in a link or a file is community
const RECIPE_BASES = { anat: 'lesson', tlh: 'remix', myo: 'remix', ect: 'remix', cyst: 'remix', lsh: 'remix', scp: 'remix' }; // the simulator's cases, and the kind of recipe each can carry
const RECIPE_MAX = 120000; // the most a recipe may be, as text, in characters
const RECIPE_REF = /^(official|reviewed|validated|community)\/([a-z0-9-]{1,60})$/; // a recipe's address in the library

// Words as a recipe keeps them: one line, with no control characters, none that override the direction of the writing
// and none of the marks recipeSafe adds, and no spaces at the ends.
const recipeText = s => s.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2060-\u2069\ufeff]/g, ' ').replace(/ {2,}/g, ' ').trim();

// Read what claims to be a recipe. Returns { recipe }, a fresh copy holding only what the format knows, or { error },
// a sentence a clinician can act on. Whether its names (a step, a structure, a view) exist is for the page to say,
// once the simulator's cases are made (08s-recipe.js).
function recipeRead(src) {
  const bad = msg => { throw new Error(msg); };
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const only = (o, keys, where) => { for (const k of Object.keys(o)) if (!keys.includes(k)) bad(where + ' has a part this studio does not know: "' + String(k).slice(0, 40) + '".'); };
  const text = (v, max, what, need) => {
    if (v != null && typeof v !== 'string') bad(what + ' must be words.');
    const t = v == null ? '' : recipeText(v);
    if (!t) { if (need) bad(what + ' is missing.'); return undefined; }
    if (t.length > max) bad(what + ' is too long: ' + t.length + ' characters, and the most is ' + max + '.');
    return t;
  };
  const lines = (v, max, n, what, need) => {
    if (typeof v === 'string') v = [v];
    if (v != null && !Array.isArray(v)) bad(what + ' must be a list of lines.');
    if (!v || !v.length) { if (need) bad(what + ' is missing.'); return undefined; }
    if (v.length > n) bad(what + ' has ' + v.length + ' lines, and the most is ' + n + '.');
    return v.map((x, i) => text(x, max, what + ', line ' + (i + 1), true));
  };
  const name = (v, what, need) => { // a name from the simulator's menu
    if (v == null) { if (need) bad(what + ' is missing.'); return undefined; }
    if (typeof v !== 'string' || !/^[A-Za-z0-9-]{1,24}$/.test(v)) bad(what + ' is not a name the simulator uses.');
    return v;
  };
  const names = (v, n, what) => { if (v == null) return undefined; if (!Array.isArray(v) || v.length > n) bad(what + ' must be a short list of names.'); return v.map(x => name(x, what, true)); };
  const num = (v, what) => { if (v == null) return undefined; if (typeof v !== 'number' || !isFinite(v) || Math.abs(v) > 20) bad(what + ' must be given in small numbers.'); return Math.round(v * 100) / 100; };
  const date = (v, what) => { if (v == null) return undefined; if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) bad(what + ' must be a date written as 2026-12-31.'); return v; };
  const list = (v, n, what, each) => { if (v == null) return undefined; if (!Array.isArray(v)) bad(what + ' must be a list.'); if (v.length > n) bad(what + ' has ' + v.length + ' entries, and the most is ' + n + '.'); return v.map((x, i) => { if (!isObj(x)) bad(what + ', entry ' + (i + 1) + ', is not filled in.'); return each(x, what + ', entry ' + (i + 1)); }); };
  const put = (o, k, v) => { if (v !== undefined) o[k] = v; };
  try {
    if (!isObj(src) || typeof src.format !== 'string' || !/^laparoscape-recipe\/[1-9]\d{0,3}$/.test(src.format)) bad('This is not a laparoscape recipe.');
    const fmt = +src.format.split('/')[1];
    if (fmt > +RECIPE_FORMAT.split('/')[1]) bad('This recipe was made with a newer studio than this page.');
    if (JSON.stringify(src).length > RECIPE_MAX) bad('This recipe is too large.');
    const base = name(src.base, 'The case the recipe is built on', true), kind = RECIPE_BASES[base];
    if (!Object.prototype.hasOwnProperty.call(RECIPE_BASES, base)) bad('The recipe is built on "' + base + '", which is not one of the simulator\'s cases.');
    if (src.kind !== kind) bad('A recipe built on that case must be a ' + kind + '.');
    const common = ['format', 'engine', 'kind', 'base', 'title', 'summary', 'authors', 'version', 'updated', 'basedOn', 'changes', 'review', 'evidence'];
    only(src, common.concat(kind === 'lesson' ? ['intro', 'pathology', 'stops'] : ['brief', 'steps']), 'The recipe');
    const out = { format: src.format, engine: text(src.engine, 8, 'The simulator build the recipe was made on', true), kind, base, title: text(src.title, 120, 'The title', true) };
    if (!/^\d+\.\d+$/.test(out.engine)) bad('The simulator build the recipe was made on must be a number such as 2.2.');
    put(out, 'summary', text(src.summary, 240, 'The summary'));
    out.authors = lines(src.authors, 100, 8, 'The list of authors', true);
    put(out, 'version', text(src.version, 20, 'The version'));
    put(out, 'updated', date(src.updated, 'The date it was updated'));
    if (src.basedOn != null) {
      if (!isObj(src.basedOn)) bad('What the recipe is based on is not filled in.');
      only(src.basedOn, ['title', 'by', 'version', 'ref'], 'What the recipe is based on');
      const b = { title: text(src.basedOn.title, 120, 'The title of what the recipe is based on', true) };
      put(b, 'by', text(src.basedOn.by, 200, 'The authors of what the recipe is based on')); put(b, 'version', text(src.basedOn.version, 20, 'The version of what the recipe is based on'));
      if (src.basedOn.ref != null) { if (typeof src.basedOn.ref !== 'string' || !RECIPE_REF.test(src.basedOn.ref)) bad('The library address of what the recipe is based on is not written as one.'); b.ref = src.basedOn.ref; }
      out.basedOn = b;
    }
    put(out, 'changes', text(src.changes, 600, 'The note of what was changed'));
    put(out, 'review', list(src.review, 12, 'The list of reviewers', (x, w) => { only(x, ['by', 'date'], w); const r = { by: text(x.by, 100, w + ': the reviewer\'s name', true) }; put(r, 'date', date(x.date, w + ': the date')); return r; }));
    put(out, 'evidence', list(src.evidence, 12, 'The list of evidence', (x, w) => {
      only(x, ['citation', 'doi'], w); const r = { citation: text(x.citation, 400, w + ': the citation', true) };
      if (x.doi != null) { if (typeof x.doi !== 'string' || !/^10\.\d{4,9}\/[A-Za-z0-9._;()/:-]{1,100}$/.test(x.doi)) bad(w + ': the DOI must be written like 10.1000/abc123.'); r.doi = x.doi; }
      return r;
    }));
    if (kind === 'lesson') {
      put(out, 'intro', lines(src.intro, 1200, 6, 'The introduction'));
      if (src.pathology != null) {
        if (!isObj(src.pathology)) bad('The pathology is not filled in.');
        only(src.pathology, ['fibroids', 'cysts'], 'The pathology');
        const p = {}; put(p, 'fibroids', names(src.pathology.fibroids, 10, 'The list of fibroids')); put(p, 'cysts', names(src.pathology.cysts, 10, 'The list of cysts'));
        out.pathology = p;
      }
      out.stops = list(src.stops, 80, 'The list of stops', (x, w) => {
        only(x, ['structure', 'side', 'view', 'name', 'find', 'why'].concat(fmt > 1 ? ['look'] : []), w);
        const s = { structure: name(x.structure, w + ': the structure', true) };
        if (x.side != null) { if (x.side !== 'R' && x.side !== 'L') bad(w + ': the side must be R or L.'); s.side = x.side; }
        put(s, 'view', name(x.view, w + ': the view')); put(s, 'name', text(x.name, 80, w + ': the name'));
        put(s, 'find', lines(x.find, 500, 6, w + ': where to find it')); put(s, 'why', text(x.why, 900, w + ': why it matters'));
        if (x.look != null) { // how the picture is set on arriving at the stop, where its maker changed it from the view's own
          const L = x.look, l = {}, v = w + ': the look of the picture';
          if (!isObj(L)) bad(v + ' is not filled in.');
          only(L, ['pan', 'zoom', 'uterus', 'pressP'], v);
          if (L.pan != null) { if (!Array.isArray(L.pan) || L.pan.length !== 2) bad(v + ': where the scope is aimed must be two numbers.'); l.pan = L.pan.map(n => num(n, v)); }
          put(l, 'zoom', num(L.zoom, v));
          if (L.uterus != null) { if (!isObj(L.uterus)) bad(v + ': the position of the uterus is not filled in.'); only(L.uterus, ['yaw', 'pitch', 'push'], v); const u = {}; for (const k of ['yaw', 'pitch', 'push']) put(u, k, num(L.uterus[k], v)); l.uterus = u; }
          if (L.pressP != null) { if (typeof L.pressP !== 'boolean') bad(v + ': whether P is pressed must be yes or no.'); if (L.pressP) l.pressP = true; }
          if (Object.keys(l).length) s.look = l;
        }
        return s;
      });
      if (!out.stops || !out.stops.length) bad('A lesson needs at least one stop.');
    } else {
      put(out, 'brief', lines(src.brief, 1200, 6, 'The case description'));
      if (src.steps != null) {
        if (!isObj(src.steps)) bad('The steps are not filled in.');
        const steps = {};
        for (const k of Object.keys(src.steps)) {
          name(k, 'The name of a step', true); const x = src.steps[k], w = 'Step "' + k + '"';
          if (!isObj(x)) bad(w + ' is not filled in.');
          only(x, ['title', 'short', 'text', 'pearl'], w);
          const s = {}; put(s, 'title', text(x.title, 140, w + ': its title')); put(s, 'short', text(x.short, 80, w + ': its name in the list')); put(s, 'text', lines(x.text, 500, 8, w + ': its instructions')); put(s, 'pearl', text(x.pearl, 900, w + ': its pearl'));
          steps[k] = s;
        }
        out.steps = steps;
      }
    }
    return { recipe: out };
  } catch (e) { return { error: e.message }; }
}

// A recipe's words go into a page that the simulator fills as markup. Following each < and & with a character that
// has no width and cannot begin a tag or a character reference leaves them as the plain characters they were written
// as, wherever they land: in the page's markup, in its plain text, or drawn on the picture.
const recipeSafe = s => s.replace(/[<&]/g, c => c + '\u2060');
const recipeShown = v => (typeof v === 'string' ? recipeSafe(v) : Array.isArray(v) ? v.map(recipeShown) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, recipeShown(x)])) : v);

// ---------- a recipe in a link ----------
// The recipe as text, squeezed, then written in the 64 characters an address can carry: "z." before a squeezed one,
// "u." before one that is not (a browser that cannot squeeze). It goes after the # of the address, which a browser
// keeps to itself: the recipe is not sent to the site, or stored by it.
const recipeB64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const recipeUnB64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function recipePipe(bytes, through, most) { // bytes through a squeezer or an unsqueezer, and no more than `most` of them out
  const rd = new Blob([bytes]).stream().pipeThrough(through).getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > most) { rd.cancel(); throw new Error('This recipe is too large.'); } parts.push(value); }
  const out = new Uint8Array(n); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out;
}
async function recipePack(recipe) {
  const bytes = new TextEncoder().encode(JSON.stringify(recipe));
  if (typeof CompressionStream === 'function') try { return 'z.' + recipeB64(await recipePipe(bytes, new CompressionStream('deflate-raw'), RECIPE_MAX * 4)); } catch (_) {}
  return 'u.' + recipeB64(bytes);
}
async function recipeUnpack(packed) {
  const m = /^([zu])\.([A-Za-z0-9_-]+)$/.exec(packed);
  try {
    if (!m) throw 0;
    let bytes = recipeUnB64(m[2]);
    if (m[1] === 'z') bytes = await recipePipe(bytes, new DecompressionStream('deflate-raw'), RECIPE_MAX * 4);
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch (e) { throw new Error(e && e.message === 'This recipe is too large.' ? e.message : 'This link is damaged: part of the recipe in it is missing or changed.'); }
}
// A name for a recipe's file, from its title.
const recipeSlug = title => (title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'recipe');
