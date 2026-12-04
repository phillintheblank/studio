// ---------- the studio: what is settled before the simulator's own files run ----------
// The studio's page is the simulator (the engine: engine/<build>/, unmodified) with the studio's files joined to it,
// in name order like the engine's own. Two things have to come first. What the engine saves in the browser goes under
// names of the studio's own, because the studio's page shares a web address with the simulator's and must not change
// what someone has set there. And the recipe to play, if the address names one, is read before the cases are made: a
// recipe is applied to its case before the page starts (08s-recipe.js).
const STUDIO = { name: 'laparoscape studio', label: 'Preview 0.2', engine: ENGINE, raw: null, recipe: null, tier: null, ref: null, error: null, // raw: the recipe as it was written; recipe: the same, safe to show; tier and ref: where in the library it came from (a link or a file: community, and no ref)
  make: new URLSearchParams(location.search).has('make') }; // make: the address asks for the lesson builder (09t-make.js), to start a lesson or to make one from the recipe it names
const localStorage = { getItem: k => window.localStorage.getItem('studio.' + k), setItem: (k, v) => window.localStorage.setItem('studio.' + k, v) };

// Which recipe: ?r=tier/name is a file in the library; #r=... carries the recipe in the link itself, and wins.
await (async () => {
  try {
    const inLink = /^#r=(.+)$/.exec(location.hash), ref = new URLSearchParams(location.search).get('r');
    let src, tier = 'community', at = null;
    if (inLink) src = await recipeUnpack(inLink[1]);
    else if (ref != null) {
      const m = RECIPE_REF.exec(ref); if (!m) throw new Error('That address does not name a recipe in the library.');
      const res = await fetch('./library/' + m[1] + '/' + m[2] + '.json', { cache: 'no-cache' }); if (!res.ok) throw new Error('There is no recipe at that address in the library.');
      try { src = await res.json(); } catch (_) { throw new Error('The recipe at that address could not be read.'); }
      tier = m[1]; at = ref;
    } else return;
    const got = recipeRead(src); if (got.error) throw new Error(got.error);
    if (got.recipe.engine !== STUDIO.engine) throw new Error('This recipe was made on simulator build ' + got.recipe.engine + ', and this page plays build ' + STUDIO.engine + '.');
    STUDIO.raw = got.recipe; STUDIO.tier = tier; STUDIO.ref = at;
  } catch (e) { STUDIO.error = e.message || 'The recipe could not be read.'; STUDIO.make = false; }
})();
