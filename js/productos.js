/* =========================================================
   Buscador de productos: filtra y ordena las tarjetas de
   productos.html. Las tarjetas ya vienen en el HTML; aquí
   solo se muestran, se ocultan y se reordenan.
   ========================================================= */
(() => {
  const form = document.getElementById('filters');
  const grid = document.getElementById('prodGrid');
  if (!form || !grid) return;

  const items = [...grid.querySelectorAll('.prod')];
  const count = document.getElementById('resultsCount');
  const empty = document.getElementById('prodEmpty');
  const reset = document.getElementById('resetFilters');
  const reset2 = document.getElementById('resetFilters2');
  const range = document.getElementById('maxPrice');
  const rangeOut = document.getElementById('maxPriceOut');
  const sort = document.getElementById('sort');
  const search = document.getElementById('productSearch');
  const LIMIT = Number(range.dataset.max);
  const MIN = Number(range.min);
  const normalize = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es').trim();
  const searchIndex = new Map(items.map(li => [li, normalize(li.textContent)]));
  const orderings = {
    '': li => Number(li.dataset.orden),
    precio: li => Number(li.dataset.precio),
    '-precio': li => -Number(li.dataset.precio),
    nota: li => -(Number(li.dataset.nota) * 100000 + Number(li.dataset.opiniones))
  };
  let lastOrder = '';
  let urlTimer = 0;

  form.hidden = false;   // sin JavaScript los filtros no se ven y salen todos los productos

  const value = (name) => form.querySelector(`input[name="${name}"]:checked`)?.value || '';
  const setRadio = (name, v) => {
    const el = form.querySelector(`input[name="${name}"][value="${CSS.escape(v)}"]`);
    (el || form.querySelector(`input[name="${name}"][value=""]`)).checked = true;
  };

  function readUrl() {
    const q = new URLSearchParams(location.search);
    setRadio('cat', q.get('tipo') || '');
    setRadio('uso', q.get('uso') || '');
    const max = Number(q.get('max'));
    range.value = max >= MIN && max <= LIMIT ? max : LIMIT;
    if (search) search.value = (q.get('q') || '').slice(0,100);
    sort.value = [...sort.options].some((o) => o.value === q.get('orden')) ? q.get('orden') : '';
  }

  function writeUrl(state) {
    const q = new URLSearchParams();
    if (state.cat) q.set('tipo', state.cat);
    if (state.uso) q.set('uso', state.uso);
    if (state.max < LIMIT) q.set('max', state.max);
    if (state.orden) q.set('orden', state.orden);
    if (state.search) q.set('q', state.search);
    const url = location.pathname + (q.toString() ? `?${q}` : '') + location.hash;
    clearTimeout(urlTimer);
    urlTimer = setTimeout(() => {
      try { history.replaceState(history.state, '', url); } catch { /* archivo local o almacenamiento restringido */ }
    }, 120);
  }

  // Solo se ofrecen los usos que tienen algún producto del tipo elegido.
  // Si el uso marcado deja de tener sentido (p. ej. "Silencioso" en Sillas), vuelve a "Cualquier uso".
  function syncUses() {
    const cat = value('cat');
    const available = new Set();
    for (const li of items) {
      if (!cat || li.dataset.cat === cat) li.dataset.usos.split(' ').filter(Boolean).forEach((u) => available.add(u));
    }
    form.querySelectorAll('input[name="uso"]').forEach((input) => {
      if (!input.value) return;
      const show = available.has(input.value);
      input.hidden = !show;
      input.disabled = !show;
      form.querySelector(`label[for="${input.id}"]`).hidden = !show;
      if (!show && input.checked) setRadio('uso', '');
    });
  }

  function apply() {
    syncUses();
    const state = { cat: value('cat'), uso: value('uso'), max: Number(range.value), orden: sort.value, search: search?.value.trim().slice(0,100) || '' };
    const terms = normalize(state.search).split(/\s+/).filter(Boolean);
    rangeOut.textContent = state.max >= LIMIT ? 'Sin límite' : `Hasta ${state.max} €`;

    let shown = 0;
    for (const li of items) {
      const ok = (!state.cat || li.dataset.cat === state.cat)
        && (!state.uso || li.dataset.usos.split(' ').includes(state.uso))
        && (state.max >= LIMIT || Number(li.dataset.precio) <= state.max)
        && terms.every(term => searchIndex.get(li).includes(term));
      li.hidden = !ok;
      if (ok) shown++;
    }

    if (state.orden !== lastOrder) {
      const key = orderings[state.orden] || orderings[''];
      const fragment = document.createDocumentFragment();
      items.slice().sort((a,b) => key(a)-key(b) || Number(a.dataset.orden)-Number(b.dataset.orden)).forEach(li => fragment.append(li));
      grid.append(fragment);
      lastOrder = state.orden;
    }

    count.textContent = shown === 1 ? '1 producto' : `${shown} productos`;
    empty.hidden = shown > 0;
    const filtered = state.cat || state.uso || state.max < LIMIT || state.orden || state.search;
    reset.hidden = !filtered;
    writeUrl(state);
    return state;
  }

  function track(state) {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', 'filtrar_productos', {
      tipo: state.cat || 'todo', uso: state.uso || 'cualquiera', precio_max: state.max, orden: state.orden || 'recomendados', busqueda: !!state.search
    });
  }

  function clear() {
    form.reset();
    range.value = LIMIT;
    track(apply());
    search?.focus();
  }

  form.addEventListener('input', apply);
  form.addEventListener('change', e => { if(e.target!==search) track(apply()); });
  form.addEventListener('submit', (e) => e.preventDefault());
  reset.addEventListener('click', clear);
  reset2.addEventListener('click', clear);

  readUrl();
  apply();
})();
