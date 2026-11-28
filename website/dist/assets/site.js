(() => {
  'use strict';
  const languageButtons = [...document.querySelectorAll('[data-language]')];
  function language(lang) {
    lang = lang === 'fr' ? 'fr' : 'en';
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-en][data-fr]').forEach(el => { el.textContent = el.dataset[lang]; });
    languageButtons.forEach(button => { button.setAttribute('aria-pressed', String(button.dataset.language === lang)); });
    try { localStorage.setItem('dufetelle-language', lang); } catch {}
    if (document.querySelector('#result-search')) { document.querySelector('#result-search').placeholder = lang === 'fr' ? 'Ex. Brownian, entropy, Sobolev' : 'e.g. Brownian, entropy, Sobolev'; filter(); }
  }
  languageButtons.forEach(button => button.addEventListener('click', () => language(button.dataset.language)));

  const input = document.querySelector('#result-search');
  const select = document.querySelector('#result-kind');
  const results = [...document.querySelectorAll('[data-result]')];
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  function filter() {
    if (!input || !select) return;
    const words = normalize(input.value).split(/\s+/).filter(Boolean);
    let count = 0;
    results.forEach(entry => {
      const visible = (select.value === 'all' || entry.dataset.kind === select.value) && words.every(w => normalize(entry.dataset.search).includes(w));
      entry.hidden = !visible;
      if (visible) count++;
    });
    document.querySelectorAll('[data-result-group]').forEach(group => { group.hidden = ![...group.querySelectorAll('[data-result]')].some(el => !el.hidden); });
    const french = document.documentElement.lang === 'fr';
    document.querySelector('#result-count').textContent = french ? `${count} famille${count === 1 ? '' : 's'} de résultats sur 55` : `${count} result ${count === 1 ? 'family' : 'families'} of 55`;
    document.querySelector('#no-results').hidden = count !== 0;
  }
  if (input) {
    document.querySelector('[data-catalogue-controls]').hidden = false;
    input.addEventListener('input', filter);
    select.addEventListener('change', filter);
  }
  function openFragment() {
    const id = location.hash.slice(1);
    if (!/^result-\d{2}$/.test(id)) return;
    const entry = document.getElementById(id);
    if (!entry) return;
    if (input) { input.value = ''; select.value = 'all'; filter(); }
    entry.open = true;
    requestAnimationFrame(() => entry.scrollIntoView({ block: 'start' }));
  }
  window.addEventListener('hashchange', openFragment);
  document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const text = document.getElementById(button.dataset.copy)?.textContent;
    const status = button.nextElementSibling;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = document.documentElement.lang === 'fr' ? 'Copié.' : 'Copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById(button.dataset.copy));
      const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
      status.textContent = document.documentElement.lang === 'fr' ? 'Texte sélectionné : copiez-le.' : 'Text selected; copy it manually.';
    }
  }));
  let preferred = 'en';
  try { preferred = localStorage.getItem('dufetelle-language') || 'en'; } catch {}
  language(preferred);
  openFragment();
})();
