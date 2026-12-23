/* I-Track Configurator – js/ui-side.js (krok 105). Soubor patří k index.html stejné verze. */
(window.ITRACK_PARTS=window.ITRACK_PARTS||{})["js/ui-side.js"]=105;
(function () {
  const side = document.querySelector('.wrap > aside.side');
  if (!side) return;
  const sections = [...side.children].filter(el => el.classList && el.classList.contains('section'));
  for (const section of sections) {
    if (section.classList.contains('database-section') || section.classList.contains('add-part-section') || section.id === 'rondelaActionsSection' || section.classList.contains('export-section')) continue;
    const title = [...section.children].find(el => el.classList && el.classList.contains('section-title'));
    if (!title) continue;
    const details = document.createElement('details');
    details.className = 'itrack-accordion itrack-dynamic-accordion';
    if (title.hasAttribute('data-i18n') && title.getAttribute('data-i18n') === 'layersLabel') details.open = true;
    const summary = document.createElement('summary');
    summary.appendChild(title);
    const content = document.createElement('div');
    content.className = 'itrack-accordion-content';
    while (section.firstChild) content.appendChild(section.firstChild);
    details.append(summary, content);
    section.appendChild(details);
  }
})();
