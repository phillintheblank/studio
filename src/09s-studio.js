// ---------- the studio's own part of the page ----------
// Run once the simulator has started. With a recipe: the page plays that recipe alone, and says whose it is, what it
// was made from and which tier of the library it stands in. Without one: the simulator's own cases, a list of what is
// in the library, a way to open a recipe someone has sent as a file, and the way into the lesson builder. In the
// builder (the address has ?make) the rest is 09t-make.js's. Everything a recipe says is put into the page as plain text.
const TIERS = { // what each tier is called, and what the page says of it
  official: ['Official', 'In the laparoscape library, chosen by its editor.'],
  reviewed: ['Expert-reviewed', 'In the laparoscape library, and reviewed by a surgeon other than its authors.'],
  validated: ['Validated', 'In the laparoscape library, with published evidence that it teaches what it sets out to.'],
  community: ['Community', 'Not reviewed by laparoscape. Anyone can make one and share it.']
};
const HOME = location.pathname; // the studio's front page
const sEl = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const sBtn = (cls, text, fn) => { const b = sEl('button', cls, text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; };
const sCard = sEl('div', 'rcp'); // the studio's card at the head of the start sheet
// A recipe out of the page: its address copied (or, where the browser will not copy, shown to be copied by hand), and
// the recipe saved as a file. say: where to report it; after: what to show the address under.
async function recipeCopy(url, say, after) {
  try { await navigator.clipboard.writeText(url); say.textContent = 'Link copied.'; }
  catch (_) { say.textContent = 'Copy the link below.'; let f = after.parentNode.querySelector('.rcp-url'); if (!f) { f = sEl('input', 'rcp-url'); f.readOnly = true; f.setAttribute('aria-label', 'Link to this recipe'); after.after(f); } f.value = url; f.focus(); f.select(); }
}
function recipeSave(R, say) { const a = sEl('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(R, null, 2) + '\n'], { type: 'application/json' })); a.download = recipeSlug(R.title) + '.json'; a.click(); URL.revokeObjectURL(a.href); say.textContent = 'Saved.'; }
(function () {
  const R = STUDIO.raw, say = sEl('span', 'rcp-said'), top = sEl('div', 'eyebrow'); say.setAttribute('role', 'status'); say.setAttribute('aria-live', 'polite');
  const tierChip = t => { const e = sEl('span', 'tier ' + t, TIERS[t][0]); e.title = TIERS[t][1]; return e; };
  top.append(sEl('span', null, STUDIO.name), sEl('span', null, STUDIO.label)); sCard.append(top);
  if (STUDIO.error) sCard.append(sEl('p', 'notice', 'That recipe could not be opened. ' + STUDIO.error + ' The simulator\'s own cases are below.'));
  document.querySelector('#startCard .sheet').prepend(sCard);
  // A recipe is applied as the page starts, so opening one, or leaving it, is going to an address. A browser does not
  // load a page again when only what follows the # of its address changes (a link pasted into the address bar of a tab
  // that is already on the studio, or a file opened from the front page), so the page does that itself.
  window.addEventListener('hashchange', () => location.reload());
  window.__studio = { STUDIO, LESSON, recipeRead, recipeShown, recipePack, recipeUnpack }; // for the automated checks
  if (STUDIO.make) return;

  if (R) { // ---- the page plays one recipe ----
    const T = STUDIO.tier, head = sEl('div', 'rcp-head'), cta = sEl('div', 'cta'), all = sEl('a', 'mini', 'All simulations'); all.href = HOME;
    document.body.classList.add('recipe'); document.title = R.title + ' \u00b7 ' + STUDIO.name;
    setCase(R.base); // whatever case was used last, this page is the recipe's
    head.append(tierChip(T), sEl('span', 'rcp-kind', (R.kind === 'lesson' ? 'A lesson on the simulator\'s ' : 'A remix of the simulator\'s ') + STUDIO.base.toLowerCase())); sCard.append(head);
    sCard.append(sEl('p', 'rcp-by', 'By ' + R.authors.join(', ') + (R.version ? ' \u00b7 version ' + R.version : '') + (R.updated ? ' \u00b7 ' + R.updated : '')));
    if (R.basedOn) { const b = R.basedOn, p = sEl('p', 'rcp-line', 'Based on '); p.append(sEl('i', null, b.title), (b.by ? ' by ' + b.by : '') + (b.version ? ', version ' + b.version : '') + '.'); sCard.append(p); }
    if (R.changes) sCard.append(sEl('p', 'rcp-line', 'What was changed: ' + R.changes));
    // who reviewed it and what evidence it has are a library's to say: a recipe from a link or a file cannot claim them
    if (T !== 'community' && R.review) sCard.append(sEl('p', 'rcp-line', 'Reviewed by ' + R.review.map(r => r.by + (r.date ? ' (' + r.date + ')' : '')).join(', ') + '.'));
    if (T !== 'community' && R.evidence) for (const ev of R.evidence) { const p = sEl('p', 'rcp-line', 'Evidence: ' + ev.citation + ' '); if (ev.doi) { const a = sEl('a', null, 'doi:' + ev.doi); a.href = 'https://doi.org/' + ev.doi; a.target = '_blank'; a.rel = 'noopener'; p.append(a); } sCard.append(p); }
    sCard.append(sEl('p', 'rcp-tier', TIERS[T][1] + (STUDIO.ref ? '' : ' This one was opened from a link or a file.') + ' It plays on simulator build ' + STUDIO.engine + '.'));
    cta.append(sBtn('mini', 'Copy a link to this', async () => recipeCopy(location.origin + HOME + (STUDIO.ref ? '?r=' + STUDIO.ref : '#r=' + await recipePack(R)), say, cta)), sBtn('mini', 'Save it as a file', () => recipeSave(R, say)));
    if (R.kind === 'lesson') { const own = sEl('a', 'mini', 'Make my own from this'); own.href = HOME + '?make' + (STUDIO.ref ? '&r=' + STUDIO.ref : '') + location.hash; cta.append(own); } // into the builder, with this lesson to start from
    cta.append(all, say); sCard.append(cta);
    document.querySelector('.brand').append(tierChip(T));
  } else { // ---- the studio's front page ----
    const list = sEl('div', 'lib'), cta = sEl('div', 'cta'), make = sEl('a', 'primary', 'Make a lesson'), file = sEl('input'); make.href = HOME + '?make'; file.type = 'file'; file.accept = '.json,application/json'; file.hidden = true;
    sCard.append(sEl('h3', null, 'Made with the studio'), list);
    fetch('./library/index.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : [])).catch(() => []).then(items => {
      if (!items.length) list.append(sEl('p', 'fine', 'Nothing is in the library yet.'));
      for (const it of items) { const a = sEl('a', 'lib-row'), d = sEl('span'); a.href = HOME + '?r=' + it.ref; d.append(sEl('b', null, it.title), sEl('small', null, (it.summary ? it.summary + ' ' : '') + 'By ' + it.authors.join(', ') + '.')); a.append(tierChip(it.tier), d); list.append(a); }
    });
    file.addEventListener('change', async () => {
      const f = file.files[0]; file.value = ''; if (!f) return;
      let got; try { got = f.size > RECIPE_MAX * 4 ? { error: 'This recipe is too large.' } : recipeRead(JSON.parse(await f.text())); } catch (_) { got = { error: 'This file is not a laparoscape recipe.' }; }
      if (got.error) say.textContent = 'That file could not be opened. ' + got.error; else location.href = HOME + '#r=' + await recipePack(got.recipe);
    });
    cta.append(make, sBtn('mini', 'Open a recipe file', () => file.click()), file, say); sCard.append(cta, sEl('h3', null, 'The simulator\'s own cases'));
  }
})();
