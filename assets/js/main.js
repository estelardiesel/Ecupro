(() => {
  'use strict';
  const config = window.ECUPRO_CONFIG;
  if (!config || window.ECUPRO_REDIRECTING) return;
  const en = document.documentElement.lang === "en";
  const t = (pt, english) => en ? english : pt;
  const { site, products } = config;
  const current = products.find(p => p.slug === document.body.dataset.product) || products[0];
  const keys = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
  const storage = (type, key, value) => {
    try {
      const s = window[type];
      if (value === undefined) return s.getItem(key);
      s.setItem(key,value);
    } catch {}
    return null;
  };
  // Decorative motion follows the user's device preference and can be paused.
  const snow=document.querySelector('.snowfall');
  const snowToggle=document.querySelector('[data-snow-toggle]');
  if(snow&&snowToggle){
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let paused=storage('sessionStorage','ecupro_snow_paused')==='yes';
    const applySnow=()=>{
      snow.hidden=paused||motion.matches;
      snowToggle.hidden=motion.matches;
      snowToggle.setAttribute('aria-pressed',String(paused));
      snowToggle.textContent=paused?t('Ativar neve','Resume snow'):t('Pausar neve','Pause snow');
    };
    snowToggle.addEventListener('click',()=>{
      paused=!paused;storage('sessionStorage','ecupro_snow_paused',paused?'yes':'no');applySnow();
    });
    if(motion.addEventListener)motion.addEventListener('change',applySnow);
    else if(motion.addListener)motion.addListener(applySnow);
    applySnow();
  }
  // Store campaign codes only, never email addresses, phone numbers or free-form user input.
  const clean = value => /^[a-z0-9_-]{1,64}$/i.test(value || '') && !/\d{9,}/.test(value) ? value : '';
  const query = new URLSearchParams(location.search);
  let utm = {};
  try { utm = JSON.parse(storage('sessionStorage','ecupro_campaign') || '{}'); } catch {}
  if (keys.some(k => query.has(k))) {
    utm = Object.fromEntries(keys.map(k => [k,clean(query.get(k))]).filter(([,v])=>v));
    storage('sessionStorage','ecupro_campaign',JSON.stringify(utm));
  }
  // Remove arbitrary query data before loading third-party pixels. Keep hash navigation.
  if (location.search) history.replaceState(null,'',location.pathname+location.hash);
  const sourceMap = {instagram:'Instagram',ig:'Instagram',tiktok:'TikTok',tt:'TikTok',facebook:'Facebook',fb:'Facebook',meta:'Meta'};
  const source = sourceMap[String(utm.utm_source||'').toLowerCase()] || (utm.utm_source?t('Outra campanha','Other campaign'):t('Site ECUMODEX','ECUMODEX website'));
  const terms = {
    quote: t('Gostaria de saber mais','I would like to know more'),
    compatibility: t('Gostaria de saber mais','I would like to know more'),
    demo: t('Gostaria de solicitar uma demonstração','I would like to request a demonstration'),
    specialist: t('Gostaria de falar com um especialista','I would like to speak to a specialist')
  };
  document.querySelectorAll('[data-contact]').forEach(link => {
    const product = products.find(p=>p.slug===link.dataset.product) || current;
    const purpose=terms[link.dataset.contact]||terms.quote;
    const moduleNumber = /^\d{1,3}$/.test(link.dataset.module||'') ? link.dataset.module : '';
    const message = [t('Olá, equipe ECUMODEX! ','Hello ECUMODEX team! ')+purpose+(link.dataset.contact==='quote'||link.dataset.contact==='compatibility'?t(' sobre o ',' about '):t(' do ',' for '))+product.name+'.',moduleNumber?t('Módulo: ','Module: ')+moduleNumber:'',t('Origem: ','Source: ')+source,utm.utm_campaign?t('Campanha: ','Campaign: ')+utm.utm_campaign:''].filter(Boolean).join('\n');
    link.href='https://wa.me/'+site.whatsapp+'?text='+encodeURIComponent(message);
    link.addEventListener('click',()=>conversion(product,link.dataset.contact||'quote'));
  });
  // All rows render in HTML; JS only adds search and opens the directory from its CTA.
  const directory=document.getElementById('module-directory-list');
  if(directory){
    const search=directory.querySelector('[data-module-search]');
    const input=document.getElementById('module-filter');
    const counter=document.getElementById('module-results');
    const empty=directory.querySelector('.module-empty');
    const rows=Array.from(directory.querySelectorAll('[data-module-row]'));
    const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    function filterModules(){
      const q=normalize(input.value), tokens=q.split(/\s+/).filter(Boolean);
      let visible=0;
      for(const row of rows){
        const n=Number(row.dataset.moduleNumber), hay=normalize(row.textContent+' '+(row.dataset.moduleKeywords||''));
        const match=!q||(/^\d+$/.test(q)?Number(q)===n:tokens.every(part=>hay.includes(part)));
        row.hidden=!match;if(match)visible++;
      }
      counter.textContent=visible+' '+t(visible===1?'entrada':'entradas',visible===1?'entry':'entries');
      empty.hidden=visible!==0;
    }
    search.hidden=false;
    input.addEventListener('input',filterModules);
    directory.querySelector('[data-clear-modules]').addEventListener('click',()=>{input.value='';filterModules();input.focus();});
    document.querySelectorAll('[data-open-modules]').forEach(a=>a.addEventListener('click',()=>{directory.open=true;}));
    const showModule=n=>{
      const el=document.getElementById('carga-'+n);
      if(!el)return;
      directory.open=true;
      const row=el.closest('[data-module-row]');
      if(row?.hidden){input.value='';filterModules();}
      el.open=true;
    };
    directory.querySelectorAll('[data-show-module]').forEach(a=>a.addEventListener('click',()=>showModule(a.dataset.showModule)));
    const openDirectory=()=>{
      if(location.hash==='#cargas'||location.hash==='#module-directory-list')directory.open=true;
      const match=location.hash.match(/^#carga-(\d{1,3})$/);
      if(match)showModule(match[1]);
    };
    window.addEventListener('hashchange',openDirectory);
    openDirectory();filterModules();
  }
  const validMeta=/^\d{5,25}$/.test(site.metaPixelId||'');
  const validTikTok=/^[A-Z0-9]{5,40}$/i.test(site.tiktokPixelId||'');
  let consent=storage('localStorage','ecupro_measurement') || 'unset', started=false;
  const dialog=document.getElementById('privacy-dialog'), state=document.getElementById('tracking-state');
  const appendScript=src=>{const script=document.createElement('script');script.async=true;script.src=src;document.head.appendChild(script);};
  function startPixels(){
    if(consent!=='accept'||started)return;started=true;
    if(validMeta){
      if(!window.fbq){const fbq=function(){fbq.callMethod?fbq.callMethod.apply(fbq,arguments):fbq.queue.push(arguments);};fbq.push=fbq;fbq.loaded=true;fbq.version='2.0';fbq.queue=[];window.fbq=window._fbq=fbq;appendScript('https://connect.facebook.net/en_US/fbevents.js');}
      window.fbq('consent','grant');window.fbq('init',site.metaPixelId);window.fbq('track','PageView');
    }
    if(validTikTok){
      window.TiktokAnalyticsObject='ttq';const ttq=window.ttq=window.ttq||[];
      for(const method of ['page','track','identify','instances','debug','on','off','once','ready','alias','group','enableCookie','disableCookie','holdConsent','revokeConsent','grantConsent'])ttq[method]=(...args)=>ttq.push([method,...args]);
      ttq._i=ttq._i||{};ttq._i[site.tiktokPixelId]=[];ttq._i[site.tiktokPixelId]._u='https://analytics.tiktok.com/i18n/pixel/events.js';ttq._t=ttq._t||{};ttq._t[site.tiktokPixelId]=+new Date();ttq._o=ttq._o||{};ttq._o[site.tiktokPixelId]={};
      appendScript('https://analytics.tiktok.com/i18n/pixel/events.js?sdkid='+encodeURIComponent(site.tiktokPixelId)+'&lib=ttq');ttq.page();
    }
  }
  function conversion(product, kind){
    if(consent!=='accept')return;
    // Contact records a click, not a completed purchase or delivered message.
    const payload={content_name:product.name,content_ids:[product.slug],content_type:'product',contact_type:kind};
    if(validMeta&&window.fbq)window.fbq('track','Contact',payload);
    if(validTikTok&&window.ttq)window.ttq.track('Contact',{content_id:product.slug,content_type:'product',description:kind});
    document.dispatchEvent(new CustomEvent('ecupro:conversion',{detail:{event:'Contact',product:product.slug,kind}}));
  }
  function openPrivacy(){state.textContent=(validMeta||validTikTok)?t('Medição publicitária ','Advertising measurement ')+(consent==='accept'?t('permitida.','allowed.'):t('não autorizada.','not authorized.')):t('Nenhum pixel de publicidade está configurado no momento.','No advertising pixels are currently configured.');if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');}
  function closePrivacy(){if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');}
  document.querySelectorAll('[data-privacy]').forEach(b=>b.addEventListener('click',openPrivacy));
  dialog.querySelector('[data-close]').addEventListener('click',closePrivacy);
  dialog.querySelectorAll('[data-consent]').forEach(b=>b.addEventListener('click',()=>{
    const old=consent;consent=b.dataset.consent;storage('localStorage','ecupro_measurement',consent);
    if(consent==='accept')startPixels();
    closePrivacy();
    // Reload without tags if consent was revoked, preventing future requests.
    if(old==='accept'&&consent==='reject'&&started)location.reload();
  }));
  if(consent==='accept')startPixels();
  else if(consent==='unset'&&(validMeta||validTikTok))openPrivacy();
  document.getElementById('year').textContent=new Date().getFullYear();
})();
