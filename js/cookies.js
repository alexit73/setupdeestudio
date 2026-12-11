/* =========================================================
   Banner de cookies + Google Analytics 4
   - GA4 solo se carga si el usuario pulsa "Aceptar".
   - "Rechazar" está al mismo nivel que "Aceptar" (lo exige la AEPD).
   - La elección se guarda en localStorage y se puede cambiar
     con cualquier enlace que tenga data-cookie-settings.
   - Si se aceptan, se mide cada clic en un enlace de Amazon
     como evento "clic_afiliado".
   ========================================================= */

(() => {
  const GA_ID = 'G-L69S5SXB4H';          // ← tu ID de medición de GA4 (G-...) o de etiqueta de Google (GTM-...)
  const KEY = 'setupdeestudio-cookies';  // 'aceptadas' | 'rechazadas'

  function getChoice() {
    try { return localStorage.getItem(KEY); } catch { return null; }
  }
  function setChoice(value) {
    try { localStorage.setItem(KEY, value); } catch { /* navegación privada */ }
  }

  // ---------- Google Analytics ----------
  let gaLoaded = false;
  function loadAnalytics() {
    if (gaLoaded || GA_ID === 'G-XXXXXXXXXX') return;
    gaLoaded = true;
    // Acepta un ID de Analytics (G-...) o de etiqueta de Google (GTM-...)
    const isGtm = GA_ID.startsWith('GTM-');
    const s = document.createElement('script');
    s.async = true;
    s.src = isGtm
      ? `https://www.googletagmanager.com/gtm.js?id=${GA_ID}`
      : `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.append(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    if (!isGtm) window.gtag('config', GA_ID);

    // Clics en enlaces de afiliado
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[rel~="sponsored"]');
      if (!a) return;
      const row = a.closest('li, tr');
      const name = row?.querySelector('.item-name, td:nth-child(2)')?.textContent.trim() || a.textContent.trim();
      window.gtag('event', 'clic_afiliado', { producto: name, pagina: location.pathname });
    });
  }

  // ---------- Banner ----------
  function showBanner() {
    if (document.getElementById('cookieBanner')) return;
    const box = document.createElement('div');
    box.id = 'cookieBanner';
    box.className = 'cookie-banner';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-labelledby', 'cookieTitle');
    box.setAttribute('aria-describedby', 'cookieText');
    box.innerHTML = `
      <p id="cookieTitle" class="cookie-title">Cookies</p>
      <p id="cookieText" class="cookie-text">
        Usamos cookies de Google Analytics para saber qué páginas se visitan y mejorar la web.
        Solo se activan si las aceptas. <a href="legal.html#cookies">Más información</a>
      </p>
      <div class="cookie-actions">
        <button type="button" class="cookie-btn" data-choice="rechazadas">Rechazar</button>
        <button type="button" class="cookie-btn" data-choice="aceptadas">Aceptar</button>
      </div>`;
    box.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-choice]');
      if (!btn) return;
      const choice = btn.dataset.choice;
      setChoice(choice);
      box.remove();
      if (choice === 'aceptadas') loadAnalytics();
      else if (gaLoaded) location.reload(); // si las retira, se recarga sin GA
    });
    document.body.append(box);
  }

  // ---------- Inicio ----------
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-cookie-settings]')) {
      e.preventDefault();
      showBanner();
    }
  });

  const choice = getChoice();
  if (choice === 'aceptadas') loadAnalytics();
  else if (choice === null) showBanner();
})();
