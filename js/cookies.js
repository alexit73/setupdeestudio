/* =========================================================
   Banner de cookies + Google Analytics 4 + Microsoft Clarity
   - GA4 y Clarity solo se cargan si el usuario pulsa "Aceptar".
   - "Rechazar" está al mismo nivel que "Aceptar" (lo exige la AEPD).
   - La elección se guarda en localStorage y se puede cambiar
     con cualquier enlace que tenga data-cookie-settings.
   - Si se aceptan, se mide cada clic en un enlace de Amazon
     como evento "clic_afiliado".
   ========================================================= */

(() => {
  const GA_ID = 'G-L69S5SXB4H';          // ← tu ID de medición de GA4 (G-...) o de etiqueta de Google (GTM-...)
  const CLARITY_ID = 'zsuj2luvxz';       // ← tu ID de proyecto de Microsoft Clarity
  const KEY = 'setupdeestudio-cookies';  // 'aceptadas' | 'rechazadas'

  const legalUrl = new URL('../legal.html#cookies', document.currentScript?.src || location.href).href;
  let memoryChoice = null;
  function getChoice() {
    let choice = memoryChoice;
    if (!choice) {
      try { choice = sessionStorage.getItem(KEY); } catch { /* almacenamiento restringido */ }
      if (!choice) try { choice = localStorage.getItem(KEY); } catch { /* almacenamiento restringido */ }
    }
    return ['aceptadas','rechazadas'].includes(choice) ? choice : null;
  }
  function setChoice(value) {
    memoryChoice = value;
    let persisted = false;
    try { localStorage.setItem(KEY, value); persisted = true; try { sessionStorage.removeItem(KEY); } catch {} } catch { /* almacenamiento restringido */ }
    if (!persisted) try { sessionStorage.setItem(KEY,value); persisted = true; } catch { /* almacenamiento restringido */ }
    return persisted;
  }
  function removeAnalyticsCookies() {
    let jar;
    try { jar = document.cookie; } catch { return; }
    const names = jar.split(';').map(part => part.trim().split('=')[0])
      .filter(name => /^_ga(?:_|$)|^_cl(?:ck|sk)$/.test(name));
    const host = location.hostname;
    const domains = ['', host, ...host.split('.').map((_,i,a)=>a.slice(i).join('.')).filter(d=>d.includes('.'))];
    for (const name of names) {
      for (const domain of new Set(domains)) {
        try { document.cookie = name+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain ? '; Domain='+domain : ''); } catch { /* cookies bloqueadas */ }
      }
    }
  }

  // ---------- Google Analytics ----------
  let gaLoaded = false;
  function loadAnalytics() {
    if (gaLoaded || GA_ID === 'G-XXXXXXXXXX') return;
    gaLoaded = true;
    window['ga-disable-'+GA_ID] = false;
    // Acepta un ID de Analytics (G-...) o de etiqueta de Google (GTM-...)
    const isGtm = GA_ID.startsWith('GTM-');
    const s = document.createElement('script');
    s.async = true;
    s.src = isGtm
      ? `https://www.googletagmanager.com/gtm.js?id=${GA_ID}`
      : `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.append(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { if(getChoice()==='aceptadas') window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    if (!isGtm) window.gtag('config', GA_ID);

    // Clics en enlaces de afiliado
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[rel~="sponsored"]');
      if (!a) return;
      const row = a.closest('li, tr, .product-card, .pick-card, .prod-card');
      const name = row?.querySelector('.item-name, td:nth-child(2), h3, .pick-name')?.textContent.trim() || a.textContent.trim();
      window.gtag('event', 'clic_afiliado', { producto: name, pagina: location.pathname });
    });
  }

  // ---------- Microsoft Clarity (mapas de calor y grabaciones) ----------
  let clarityLoaded = false;
  function loadClarity() {
    if (clarityLoaded || CLARITY_ID === 'XXXXXXXXXX') return;
    clarityLoaded = true;
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
    document.head.append(s);
    window.clarity('consent'); // el usuario ya ha aceptado en el banner
  }

  function loadAll() {
    loadAnalytics();
    loadClarity();
  }

  // ---------- Banner ----------
  function showBanner(trigger = null) {
    if (document.getElementById('cookieBanner')) return;
    const box = document.createElement('div');
    box.id = 'cookieBanner';
    box.className = 'cookie-banner';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal','false');
    box.setAttribute('aria-labelledby', 'cookieTitle');
    box.setAttribute('aria-describedby', 'cookieText');
    box.innerHTML = `
      <p id="cookieTitle" class="cookie-title">Cookies</p>
      <p id="cookieText" class="cookie-text">
        Usamos cookies de Google Analytics y Microsoft Clarity para saber cómo se usa la web y mejorarla.
        Solo se activan si las aceptas. <a href="${legalUrl}">Ver la política de cookies</a>
      </p>
      <div class="cookie-actions">
        <button type="button" class="cookie-btn" data-choice="rechazadas">Rechazar</button>
        <button type="button" class="cookie-btn" data-choice="aceptadas">Aceptar</button>
      </div>`;
    box.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-choice]');
      if (!btn) return;
      const choice = btn.dataset.choice;
      const persisted = setChoice(choice);
      box.remove();
      if (trigger) trigger.focus();
      if (choice === 'aceptadas') loadAll();
      else {
        window['ga-disable-'+GA_ID] = true;
        removeAnalyticsCookies();
        // La recarga elimina las etiquetas ya cargadas. Si no se puede guardar
        // la elección, se vuelve a mostrar el aviso sin iniciar etiquetas.
        if (gaLoaded || clarityLoaded) {
          if (persisted) location.reload();
          else window.location.replace(location.href);
        }
      }
    });
    box.addEventListener('keydown', e => { if (e.key === 'Escape' && trigger) { box.remove(); trigger.focus(); } });
    document.body.append(box);
    if (trigger) box.querySelector('[data-choice=rechazadas]')?.focus();
  }

  // ---------- Inicio ----------
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-cookie-settings]');
    if (trigger) {
      e.preventDefault();
      showBanner(trigger);
    }
  });

  const choice = getChoice();
  if (choice === 'aceptadas') loadAll();
  else if (choice === null) showBanner();
  else removeAnalyticsCookies();
})();
