/* Menú hamburguesa para móvil: abre y cierra la lista de enlaces de la cabecera */
(() => {
  const header = document.querySelector('.site-header');
  const btn = header?.querySelector('.nav-toggle');
  const menu = document.getElementById('menu-principal');
  if (!btn || !menu) return;
  const mq = window.matchMedia('(max-width: 767.98px)');

  function setOpen(open) {
    header.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('.nav-toggle-text').textContent = open ? 'Cerrar' : 'Menú';
  }

  btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
  // Al elegir un apartado (muchos son anclas de la portada) el menú se cierra
  menu.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) { setOpen(false); btn.focus(); }
  });
  document.addEventListener('click', e => {
    if (header.classList.contains('is-open') && !header.contains(e.target)) setOpen(false);
  });
  mq.addEventListener('change', () => { if (!mq.matches) setOpen(false); });
})();
