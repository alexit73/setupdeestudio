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
  const LIMIT = Number(range.dataset.max);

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
    range.value = max >= 10 && max <= LIMIT ? max : LIMIT;
    sort.value = [...sort.options].some((o) => o.value === q.get('orden')) ? q.get('orden') : '';
  }

  function writeUrl(state) {
    const q = new URLSearchParams();
    if (state.cat) q.set('tipo', state.cat);
    if (state.uso) q.set('uso', state.uso);
    if (state.max < LIMIT) q.set('max', state.max);
    if (state.orden) q.set('orden', state.orden);
    const url = location.pathname + (q.toString() ? `?${q}` : '');
    history.replaceState(null, '', url);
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
      form.querySelector(`label[for="${input.id}"]`).hidden = !show;
      if (!show && input.checked) setRadio('uso', '');
    });
  }

  function apply() {
    syncUses();
    const state = { cat: value('cat'), uso: value('uso'), max: Number(range.value), orden: sort.value };
    rangeOut.textContent = state.max >= LIMIT ? 'Sin límite' : `Hasta ${state.max} €`;

    let shown = 0;
    for (const li of items) {
      const ok = (!state.cat || li.dataset.cat === state.cat)
        && (!state.uso || li.dataset.usos.split(' ').includes(state.uso))
        && Number(li.dataset.precio) <= state.max;
      li.hidden = !ok;
      if (ok) shown++;
    }

    const key = {
      '': (li) => Number(li.dataset.orden),
      precio: (li) => Number(li.dataset.precio),
      '-precio': (li) => -Number(li.dataset.precio),
      nota: (li) => -(Number(li.dataset.nota) * 100000 + Number(li.dataset.opiniones))
    }[state.orden];
    items.slice().sort((a, b) => key(a) - key(b)).forEach((li) => grid.append(li));

    count.textContent = shown === 1 ? '1 producto' : `${shown} productos`;
    empty.hidden = shown > 0;
    const filtered = state.cat || state.uso || state.max < LIMIT || state.orden;
    reset.hidden = !filtered;
    writeUrl(state);
    return state;
  }

  function track(state) {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', 'filtrar_productos', {
      tipo: state.cat || 'todo', uso: state.uso || 'cualquiera', precio_max: state.max, orden: state.orden || 'recomendados'
    });
  }

  function clear() {
    form.reset();
    range.value = LIMIT;
    track(apply());
  }

  form.addEventListener('input', apply);
  form.addEventListener('change', () => track(apply()));
  form.addEventListener('submit', (e) => e.preventDefault());
  reset.addEventListener('click', clear);
  reset2.addEventListener('click', clear);

  readUrl();
  apply();
})();
