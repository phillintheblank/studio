// ---------- the studio's own part of the page ----------
// Run once the simulator has started. With a recipe: the page plays that recipe alone, and says whose it is, what it
// was made from and which tier of the library it stands in. Without one: the simulator's own cases, a list of what is
// in the library, and a way to open a recipe someone has sent as a file. Everything a recipe says is put into the page
// as plain text.
const TIERS = { // what each tier is called, and what the page says of it
  official: ['Official', 'In the laparoscape library, chosen by its editor.'],
  reviewed: ['Expert-reviewed', 'In the laparoscape library, and reviewed by a surgeon other than its authors.'],
  validated: ['Validated', 'In the laparoscape library, with published evidence that it teaches what it sets out to.'],
  community: ['Community', 'Not reviewed by laparoscape. Anyone can make one and share it.']
};
(function () {
  const R = STUDIO.raw, sheet = document.querySelector('#startCard .sheet'), home = location.pathname;
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const tierChip = t => { const e = mk('span', 'tier ' + t, TIERS[t][0]); e.title = TIERS[t][1]; return e; };
  const box = mk('div', 'rcp'), say = mk('span', 'rcp-said'); say.setAttribute('role', 'status'); say.setAttribute('aria-live', 'polite');
  const top = mk('div', 'eyebrow'); top.append(mk('span', null, STUDIO.name), mk('span', null, STUDIO.label + ' \u00b7 player')); box.append(top);
  if (STUDIO.error) box.append(mk('p', 'notice', 'That recipe could not be opened. ' + STUDIO.error + ' The simulator\'s own cases are below.'));
  sheet.prepend(box);
  // A recipe is applied as the page starts, so opening one, or leaving it, is going to an address. A browser does not
  // load a page again when only what follows the # of its address changes (a link pasted into the address bar of a tab
  // that is already on the studio, or a file opened from the front page), so the page does that itself.
  window.addEventListener('hashchange', () => location.reload());

  if (R) { // ---- the page plays one recipe ----
    const T = STUDIO.tier, head = mk('div', 'rcp-head'), cta = mk('div', 'cta');
    document.body.classList.add('recipe'); document.title = R.title + ' \u00b7 ' + STUDIO.name;
    setCase(R.base); // whatever case was used last, this page is the recipe's
    head.append(tierChip(T), mk('span', 'rcp-kind', (R.kind === 'lesson' ? 'A lesson on the simulator\'s ' : 'A remix of the simulator\'s ') + STUDIO.base.toLowerCase())); box.append(head);
    box.append(mk('p', 'rcp-by', 'By ' + R.authors.join(', ') + (R.version ? ' \u00b7 version ' + R.version : '') + (R.updated ? ' \u00b7 ' + R.updated : '')));
    if (R.basedOn) { const b = R.basedOn, p = mk('p', 'rcp-line', 'Based on '); p.append(mk('i', null, b.title), (b.by ? ' by ' + b.by : '') + (b.version ? ', version ' + b.version : '') + '.'); box.append(p); }
    if (R.changes) box.append(mk('p', 'rcp-line', 'What was changed: ' + R.changes));
    // who reviewed it and what evidence it has are a library's to say: a recipe from a link or a file cannot claim them
    if (T !== 'community' && R.review) box.append(mk('p', 'rcp-line', 'Reviewed by ' + R.review.map(r => r.by + (r.date ? ' (' + r.date + ')' : '')).join(', ') + '.'));
    if (T !== 'community' && R.evidence) for (const ev of R.evidence) { const p = mk('p', 'rcp-line', 'Evidence: ' + ev.citation + ' '); if (ev.doi) { const a = mk('a', null, 'doi:' + ev.doi); a.href = 'https://doi.org/' + ev.doi; a.target = '_blank'; a.rel = 'noopener'; p.append(a); } box.append(p); }
    box.append(mk('p', 'rcp-tier', TIERS[T][1] + (STUDIO.ref ? '' : ' This one was opened from a link or a file.') + ' It plays on simulator build ' + STUDIO.engine + '.'));
    const link = mk('button', 'mini', 'Copy a link to this'), save = mk('button', 'mini', 'Save it as a file'), all = mk('a', 'mini', 'All simulations'); link.type = save.type = 'button'; all.href = home;
    link.addEventListener('click', async () => {
      const url = location.origin + home + (STUDIO.ref ? '?r=' + STUDIO.ref : '#r=' + await recipePack(R));
      try { await navigator.clipboard.writeText(url); say.textContent = 'Link copied.'; } catch (_) { say.textContent = ''; const f = mk('input', 'rcp-url'); f.readOnly = true; f.value = url; f.setAttribute('aria-label', 'Link to this recipe'); cta.after(f); f.focus(); f.select(); link.disabled = true; } // where the browser will not copy, the link is shown to be copied by hand
    });
    save.addEventListener('click', () => { const a = mk('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(R, null, 2) + '\n'], { type: 'application/json' })); a.download = recipeSlug(R.title) + '.json'; a.click(); URL.revokeObjectURL(a.href); say.textContent = 'Saved.'; });
    cta.append(link, save, all, say); box.append(cta);
    document.querySelector('.brand').append(tierChip(T));
  } else { // ---- the studio's front page ----
    const list = mk('div', 'lib'), cta = mk('div', 'cta'), pick = mk('button', 'mini', 'Open a recipe file'), file = mk('input'); pick.type = 'button'; file.type = 'file'; file.accept = '.json,application/json'; file.hidden = true;
    box.append(mk('h3', null, 'Made with the studio'), list);
    fetch('./library/index.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : [])).catch(() => []).then(items => {
      if (!items.length) list.append(mk('p', 'fine', 'Nothing is in the library yet.'));
      for (const it of items) { const a = mk('a', 'lib-row'), d = mk('span'); a.href = home + '?r=' + it.ref; d.append(mk('b', null, it.title), mk('small', null, (it.summary ? it.summary + ' ' : '') + 'By ' + it.authors.join(', ') + '.')); a.append(tierChip(it.tier), d); list.append(a); }
    });
    pick.addEventListener('click', () => file.click());
    file.addEventListener('change', async () => {
      const f = file.files[0]; file.value = ''; if (!f) return;
      let got; try { got = f.size > RECIPE_MAX * 4 ? { error: 'This recipe is too large.' } : recipeRead(JSON.parse(await f.text())); } catch (_) { got = { error: 'This file is not a laparoscape recipe.' }; }
      if (got.error) say.textContent = 'That file could not be opened. ' + got.error; else location.href = home + '#r=' + await recipePack(got.recipe);
    });
    cta.append(pick, file, say); box.append(cta, mk('h3', null, 'The simulator\'s own cases'));
  }
  window.__studio = { STUDIO, LESSON, recipeRead, recipeShown, recipePack, recipeUnpack }; // for the automated checks
})();
