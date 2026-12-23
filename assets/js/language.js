(() => {
  'use strict';
  const supported = ['pt','en'];
  const path = location.pathname;
  const explicit = /^\/(pt|en)(?:\/|$)/.exec(path);
  function saved() { try { return localStorage.getItem('ecupro_language'); } catch { return null; } }
  function remember(lang) { try { localStorage.setItem('ecupro_language',lang); } catch {} }
  const preferred = saved();
  const browserLanguages = navigator.languages?.length ? navigator.languages : [navigator.language || ''];
  const inferred = browserLanguages.map(x => String(x).toLowerCase().split('-')[0]).find(x => supported.includes(x)) || 'en';
  const chosen = supported.includes(preferred) ? preferred : inferred;
  const basePath = path.replace(/^\/(pt|en)(?=\/|$)/,'') || '/';
  const isLanding = path === '/' || /^\/software\/[a-z0-9-]+\/?$/.test(path);
  if (!explicit && isLanding && chosen === 'en') {
    window.ECUPRO_REDIRECTING = true;
    location.replace('/en'+basePath+location.search+location.hash);
    return;
  }
  // A language-specific campaign link takes precedence over browser detection.
  document.addEventListener('click',event => {
    const link=event.target.closest?.('[data-language]');
    if(!link || !supported.includes(link.dataset.language))return;
    remember(link.dataset.language);
    // Preserve the campaign parameters and section when switching languages.
    const target = new URL(link.href,location.origin);
    if(location.search)target.search=location.search;
    if(location.hash)target.hash=location.hash;
    link.href=target.href;
  });
})();
