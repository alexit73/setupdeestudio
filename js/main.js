/* =========================================================
   Configurador de setup: dibuja el escritorio a escala (1 unidad SVG = 1 cm)
   y genera la lista de compra según presupuesto, hueco y perfil.
   También muestra en qué se va el presupuesto y permite copiar
   un enlace con la configuración (?presupuesto=500&hueco=110).
   ========================================================= */

(() => {
  const form = document.getElementById('configForm');
  const space = document.getElementById('space');
  const spaceOut = document.getElementById('spaceOut');
  const coding = document.getElementById('coding');
  const planSvg = document.getElementById('planSvg');
  const deskCanvas = document.getElementById('deskCanvas');
  const deskView = document.getElementById('desk3dView');
  const deskControls = document.getElementById('desk3dControls');
  const deskStatus = document.getElementById('desk3dStatus');
  const caption = document.getElementById('planCaption');
  const list = document.getElementById('shoppingList');
  const totalEl = document.getElementById('total');
  const splitBar = document.getElementById('splitBar');
  const splitLegend = document.getElementById('splitLegend');
  const splitSum = document.getElementById('splitSum');
  const shareBtn = document.getElementById('shareBtn');
  const shareMsg = document.getElementById('shareMsg');
  const resetChoices = document.getElementById('resetChoices');
  const budgetStatus = document.getElementById('budgetStatus');
  const setupStatus = document.getElementById('setupStatus');
  const excludedNote = document.getElementById('excludedNote');
  const listJump = document.getElementById('listJump');
  const listJumpTotal = document.getElementById('listJumpTotal');

  if (!form || !planSvg || !list) return;

  const VB_W = 180;          // ancho del viewBox (cm)
  const WALL_Y = 24;         // posición de la pared

  // ---------- Datos ----------
  function deskFor(width, budget) {
    if (width < 80) {
      return { w: 70, d: 40, name: 'Mesa plegable de pared KDR 70 × 40 cm',
        detail: 'Se pliega contra la pared cuando no estudias.', price: [55, 55], url: 'https://link.amazon/B0bKIr7iS' };
    }
    if (width < 100) {
      return { w: 80, d: 50, name: 'Escritorio Devoko 80 × 50 cm',
        detail: 'Cabe portátil y un monitor detrás.', price: [42, 42], url: 'https://link.amazon/B02KE6xj6' };
    }
    if (width < 120) {
      return { w: 100, d: 50, name: 'Escritorio Devoko 100 × 50 cm',
        detail: 'Portátil, apuntes y libro abiertos a la vez.', price: [35, 35], url: 'https://link.amazon/B0jgNZJnA' };
    }
    if (budget === 800) {
      return { w: 120, d: 60, name: 'Escritorio elevable eléctrico Devoko',
        detail: 'Sube de 73 a 118 cm: puedes estudiar de pie.', price: [90, 90], url: 'https://link.amazon/B05JeTGP2' };
    }
    return { w: 120, d: 60, name: 'Escritorio tectake 120 × 60 cm',
      detail: 'Sitio para monitor, portátil y libros.', price: [47, 47], url: 'https://link.amazon/B0a2EuQyl' };
  }

  const kits = {
    300: {
      chair: { name: 'Silla SONGMICS OBN22BK', detail: 'Malla, altura regulable e inclinación.', price: [50, 60], url: 'https://link.amazon/B0fGTiLyT' },
      lamp: { name: 'Flexo SKYLEO con pinza', detail: 'Se sujeta al borde: no ocupa mesa.', price: [22, 22], url: 'https://link.amazon/B005pKuhE' },
      screen: { type: 'stand', name: 'Soporte para portátil Babacom', detail: 'Aluminio, 5 alturas: pantalla a la altura de los ojos.', price: [13, 13], url: 'https://link.amazon/B082WhQLB' },
      input: { name: 'Teclado y ratón Logitech MK270', detail: 'Inalámbricos, en español con ñ.', price: [20, 20], url: 'https://link.amazon/B03tKNviC' },
      inputCoding: { name: 'Teclado mecánico Redragon K668', detail: 'Interruptores rojos, en español con ñ. Solo teclado; ratón no incluido.', price: [60, 60], url: 'https://link.amazon/B053h7Ykz' },
      extras: [
        { name: 'Hub USB Acer de 4 puertos', detail: 'Más USB para teclado, ratón y pendrive.', price: [12, 12], url: 'https://link.amazon/B04QYQU0J' },
        { name: 'Regleta ROOTOMA con USB-C', detail: '3 enchufes y 4 USB en 1,5 m.', price: [16, 16], url: 'https://link.amazon/B08jMt8Hp' }
      ]
    },
    500: {
      chair: { name: 'Silla SONGMICS OBN041L01', detail: 'Lumbar adaptable y reposacabezas.', price: [70, 80], url: 'https://link.amazon/B04xLw9SY' },
      lamp: { name: 'Flexo Lendoo LED', detail: '5 tonos de luz y USB para cargar el móvil.', price: [26, 26], url: 'https://link.amazon/B05n8AG7w' },
      screen: { type: 'monitor', size: 54, name: 'Monitor Philips 24" Full HD', detail: 'IPS a 120 Hz: el tamaño justo para una mesa pequeña.', price: [82, 82], url: 'https://link.amazon/B0d4TQGg9' },
      input: { name: 'Teclado y ratón Logitech MK270', detail: 'Inalámbricos, en español con ñ.', price: [20, 20], url: 'https://link.amazon/B03tKNviC' },
      inputCoding: { name: 'Teclado mecánico Redragon K668', detail: 'Interruptores rojos, en español con ñ. Solo teclado; ratón no incluido.', price: [60, 60], url: 'https://link.amazon/B053h7Ykz' },
      extras: [
        { name: 'Regleta JSVER de 8 enchufes', detail: '8 enchufes y 4 USB, con protección.', price: [22, 22], url: 'https://link.amazon/B03WPQnFL' },
        { name: 'Canaleta Amazon Basics', detail: 'Esconde los cables por la pared, sin taladrar.', price: [8, 8], url: 'https://link.amazon/B09RM5wfq' }
      ]
    },
    800: {
      chair: { name: 'Silla Hbada P5', detail: 'Lumbar, brazos y reposacabezas regulables, con reposapiés.', price: [150, 165], url: 'https://link.amazon/A07vO8tir' },
      lamp: { name: 'Flexo Neatfi XL', detail: 'Cabezal de 50 cm: luz para toda la mesa.', price: [136, 136], url: 'https://link.amazon/B0cawujnS' },
      screen: { type: 'monitor', size: 61, name: 'Monitor AOC 27" QHD', detail: 'Dos documentos lado a lado sin forzar la vista.', price: [140, 140], url: 'https://link.amazon/B05O4Hkt2' },
      screenCoding: { type: 'monitor', size: 61, name: 'Monitor Philips 27" QHD con USB-C', detail: 'Un solo cable: imagen y carga del portátil.', price: [167, 167], url: 'https://link.amazon/B04eME3tW' },
      input: { name: 'Teclado y ratón Logitech MK540', detail: 'Más cómodos, batería de hasta 3 años.', price: [35, 35], url: 'https://link.amazon/B07mrj0Au' },
      inputCoding: { name: 'Teclado mecánico Redragon K668', detail: 'Interruptores rojos, en español con ñ. Solo teclado; ratón no incluido.', price: [60, 60], url: 'https://link.amazon/B053h7Ykz' },
      extras: [
        { name: 'Brazo para monitor Amazon Basics', detail: 'Hasta 32 pulgadas: libera el fondo de la mesa.', price: [25, 25], url: 'https://link.amazon/B0752dwCr' },
        { name: 'Regleta JSVER de 8 enchufes', detail: '8 enchufes y 4 USB, con protección.', price: [22, 22], url: 'https://link.amazon/B03WPQnFL' }
      ]
    }
  };

  // ---------- Alternativas para "Cambiar" ----------
  const ALT = {
    chair: [kits[300].chair, kits[500].chair, kits[800].chair],
    screen: [kits[300].screen, kits[500].screen, kits[800].screen, kits[800].screenCoding],
    input: [kits[300].input, kits[800].input, kits[300].inputCoding],
    lamp: [kits[300].lamp, kits[500].lamp, kits[800].lamp]
  };
  const CAT_LABEL = { chair: 'silla', screen: 'pantalla', input: 'teclado', lamp: 'flexo' };
  const isMech = (it) => it.name.includes('mecánico');
  let overrides = {};   // productos que el usuario ha cambiado a mano

  function track(name, params) {
    if (window.gtag) window.gtag('event', name, params);
  }

  // ---------- Utilidades ----------
  const NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs = {}, text) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text !== undefined) n.textContent = text;
    return n;
  }
  const mid = ([a, b]) => (a + b) / 2;
  const euros = (n) => Math.round(n);

  // ---------- Dibujo del plano ----------
  function defs() {
    const d = el('defs');
    // Veta de la madera
    const wood = el('linearGradient', { id: 'wood', x1: 0, y1: 0, x2: 1, y2: 0.25 });
    [['0', '#DDBA92'], ['0.35', '#D3AC80'], ['0.6', '#DBB68C'], ['1', '#CFA676']]
      .forEach(([o, c]) => wood.append(el('stop', { offset: o, 'stop-color': c })));
    // Luz del flexo
    const glow = el('radialGradient', { id: 'glow' });
    glow.append(
      el('stop', { offset: '0', 'stop-color': '#FFD27A', 'stop-opacity': '0.95' }),
      el('stop', { offset: '0.45', 'stop-color': '#FFC45E', 'stop-opacity': '0.45' }),
      el('stop', { offset: '1', 'stop-color': '#FFB547', 'stop-opacity': '0' })
    );
    // Sombra suave
    const sh = el('filter', { id: 'soft', x: '-20%', y: '-20%', width: '140%', height: '160%' });
    sh.append(el('feDropShadow', { dx: 0, dy: 1.2, stdDeviation: 1.2, 'flood-color': '#1C2230', 'flood-opacity': 0.22 }));
    d.append(wood, glow, sh);
    return d;
  }

  function tag(x, y, text, anchor = 'middle') {
    const w = text.length * 2.35 + 5;
    const x0 = anchor === 'middle' ? x - w / 2 : x;
    const g = el('g', { class: 'p-tag' });
    g.append(
      el('rect', { x: x0, y: y - 4.2, width: w, height: 6.4, rx: 3.2 }),
      el('text', { x: x0 + w / 2, y: y + 0.3, 'text-anchor': 'middle' }, text)
    );
    return g;
  }

  function keyboard(x, y, w, h) {
    const g = el('g', { filter: 'url(#soft)' });
    g.append(el('rect', { x, y, width: w, height: h, rx: 1.4, class: 'p-device-light' }));
    const cols = Math.round(w / 2.6), rows = 4;
    const kw = (w - 2) / cols, kh = (h - 2) / rows;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        g.append(el('rect', { x: x + 1 + c * kw + 0.25, y: y + 1 + r * kh + 0.25, width: kw - 0.5, height: kh - 0.5, rx: 0.3, class: 'p-key' }));
    return g;
  }

  function drawPlan(gap, desk, kit, isCoding, svg = planSvg) {
    svg.replaceChildren(defs());
    const gx = (VB_W - gap) / 2;
    const dx = (VB_W - desk.w) / 2;
    const dy = WALL_Y;
    const cx = VB_W / 2;

    // Hueco disponible
    const gapH = desk.d + 52;
    svg.append(
      el('rect', { x: gx, y: dy, width: gap, height: gapH, class: 'p-gap' }),
      el('line', { x1: gx, y1: dy, x2: gx, y2: dy + gapH, class: 'p-gap-edge' }),
      el('line', { x1: gx + gap, y1: dy, x2: gx + gap, y2: dy + gapH, class: 'p-gap-edge' }),
      el('line', { x1: gx, y1: 14, x2: gx + gap, y2: 14, class: 'p-dim' }),
      el('line', { x1: gx, y1: 11.5, x2: gx, y2: 16.5, class: 'p-dim' }),
      el('line', { x1: gx + gap, y1: 11.5, x2: gx + gap, y2: 16.5, class: 'p-dim' }),
      tag(cx, 14, `${gap} cm de hueco`)
    );

    // Pared
    svg.append(el('rect', { x: 0, y: dy - 3, width: VB_W, height: 3, rx: 1.5, class: 'p-wall' }));

    // Mesa
    svg.append(el('rect', { x: dx, y: dy, width: desk.w, height: desk.d, rx: 1.5, class: 'p-desk', fill: 'url(#wood)', filter: 'url(#soft)' }));

    // Luz del flexo (recortada a la mesa)
    const clip = el('clipPath', { id: 'deskClip' });
    clip.append(el('rect', { x: dx, y: dy, width: desk.w, height: desk.d, rx: 1.5 }));
    svg.querySelector('defs').append(clip);
    const isBar = kit.lamp === kits[800].lamp;
    const lx = isBar ? cx : dx + 13;
    const ly = isBar ? dy + 12 : dy + 13;
    svg.append(el('ellipse', { cx: lx, cy: ly + 6, rx: isBar ? 42 : 30, ry: isBar ? 22 : 24, fill: 'url(#glow)', 'clip-path': 'url(#deskClip)' }));

    // Pantalla
    const screen = (isCoding && kit.screenCoding) || kit.screen;
    if (screen.type === 'monitor') {
      const mw = screen.size;
      const g = el('g', { filter: 'url(#soft)' });
      g.append(
        kit.extras?.some(it => it.name.startsWith('Brazo para monitor'))
          ? el('path', { d: `M ${cx-17} ${dy+1} L ${cx-8} ${dy+5} L ${cx} ${dy+4}`, stroke: '#3A4152', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap':'round' })
          : el('rect', { x: cx - 8, y: dy + 4, width: 16, height: 8, rx: 2, class: 'p-device' }),
        el('rect', { x: cx - mw / 2, y: dy + 2.5, width: mw, height: 3, rx: 1.2, class: 'p-device' })
      );
      svg.append(g);
    } else {
      const g = el('g', { filter: 'url(#soft)' });
      g.append(
        el('rect', { x: cx - 13, y: dy + 3, width: 26, height: 6, rx: 1, class: 'p-device-light' }),
        el('rect', { x: cx - 16, y: dy + 7, width: 32, height: 21, rx: 1.6, class: 'p-device-light' }),
        el('rect', { x: cx - 16, y: dy + 7, width: 32, height: 2, rx: 1, class: 'p-device' }),
        el('rect', { x: cx - 6, y: dy + 22, width: 12, height: 4.5, rx: 0.8, class: 'p-key' })
      );
      svg.append(g);
    }

    // Flexo
    if (isBar) {
      svg.append(el('rect', { x: cx - 25, y: dy + 0.6, width: 50, height: 2.2, rx: 1.1, class: 'p-lamp-head' }));
    } else {
      const g = el('g', { filter: 'url(#soft)' });
      g.append(
        el('circle', { cx: dx + 6, cy: dy + 6, r: 4.2, class: 'p-lamp' }),
        el('line', { x1: dx + 6, y1: dy + 6, x2: lx, y2: ly, class: 'p-arm' }),
        el('circle', { cx: lx, cy: ly, r: 3, class: 'p-lamp-head' })
      );
      svg.append(g);
    }

    // Teclado y ratón
    const kw = (kit.mech ?? isCoding) ? 30 : 38;
    const ky = dy + desk.d - 13;
    svg.append(
      keyboard(cx - kw / 2 - (kit.mouseIncluded === false ? 0 : 4), ky, kw, 11)
    );
    if (kit.mouseIncluded !== false) svg.append(el('ellipse', { cx: cx + kw / 2 + 4, cy: ky + 5.5, rx: 3, ry: 4.6, class: 'p-device-light', filter: 'url(#soft)' }));

    // Silla
    const sy = dy + desk.d - 4;
    const chair = el('g', { filter: 'url(#soft)' });
    chair.append(
      el('rect', { x: cx - 19, y: sy + 4, width: 3.5, height: 22, rx: 1.75, class: 'p-chair' }),
      el('rect', { x: cx + 15.5, y: sy + 4, width: 3.5, height: 22, rx: 1.75, class: 'p-chair' }),
      el('rect', { x: cx - 15, y: sy, width: 30, height: 30, rx: 9, class: 'p-chair-seat' }),
      el('rect', { x: cx - 17, y: sy + 30, width: 34, height: 7, rx: 3.5, class: 'p-chair' })
    );
    svg.append(chair);

    // Cotas de la mesa
    const fx = dx + desk.w + 5;
    svg.append(
      el('line', { x1: fx, y1: dy, x2: fx, y2: dy + desk.d, class: 'p-dim' }),
      el('line', { x1: fx - 2, y1: dy, x2: fx + 2, y2: dy, class: 'p-dim' }),
      el('line', { x1: fx - 2, y1: dy + desk.d, x2: fx + 2, y2: dy + desk.d, class: 'p-dim' }),
      tag(fx + 1.5, dy + desk.d / 2, `${desk.d} cm`, 'start'),
      tag(dx + 1, dy + desk.d + 6.5, `${desk.w} cm`, 'start')
    );

    svg.setAttribute('viewBox', `0 0 ${Math.max(VB_W,fx+24)} ${dy + gapH + 2}`);
  }

  // ---------- Lista de compra ----------
  let previousListKey = '';
  function renderList(items, cats = []) {
    const key = JSON.stringify(items);
    const total = euros(items.reduce((sum, item) => sum + mid(item.price), 0));
    if (key === previousListKey) return total;
    previousListKey = key;
    list.replaceChildren();
    items.forEach((it, i) => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span class="item-name"></span>
        <span class="item-price"></span>
        <span class="item-detail"></span>
        <a class="item-link" rel="sponsored nofollow noopener" target="_blank">Ver en Amazon</a>`;
      li.querySelector('.item-name').textContent = it.name;
      li.querySelector('.item-price').textContent = it.price[0] === it.price[1] ? `≈ ${it.price[0]} €` : `${it.price[0]}–${it.price[1]} €`;
      li.querySelector('.item-detail').textContent = it.detail;
      li.querySelector('.item-link').href = it.url || '#';
      li.querySelector('.item-link').setAttribute('aria-label', 'Ver ' + it.name + ' en Amazon (nueva pestaña)');
      const cat = cats[i];
      if (cat) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'item-swap';
        b.textContent = 'Cambiar';
        b.setAttribute('aria-label', `Cambiar ${CAT_LABEL[cat]}: ver otra opción`);
        b.addEventListener('click', () => swap(cat, it));
        li.append(b);
      }
      list.append(li);
    });
    totalEl.textContent = total;
    return total;
  }

  // ---------- Reparto del presupuesto ----------
  const GROUPS = [
    { key: 'mesa', label: 'Mesa' },
    { key: 'silla', label: 'Silla' },
    { key: 'pantalla', label: 'Pantalla' },
    { key: 'teclado', label: 'Periféricos' },
    { key: 'luz', label: 'Flexo' },
    { key: 'extras', label: 'Cables y enchufes' }
  ];
  let previousSplitKey = '';
  function renderSplit(parts, budget, spent) {
    if (!splitBar) return;
    const key = JSON.stringify([parts, budget, spent]);
    if (key === previousSplitKey) return;
    previousSplitKey = key;
    const scale = Math.max(budget, spent);
    const rows = [...parts];
    if (budget > spent) rows.push({ key: 'margen', label: 'Te sobra', value: budget - spent });
    splitBar.replaceChildren(...rows.map((p) => {
      const seg = document.createElement('span');
      seg.className = `split-seg split-${p.key}`;
      seg.style.width = `${(p.value / scale) * 100}%`;
      return seg;
    }));
    splitBar.setAttribute('aria-label', rows.map((p) => `${p.label}: ${p.value} €`).join(', '));
    splitLegend.replaceChildren(...rows.map((p) => {
      const li = document.createElement('li');
      li.innerHTML = '<span class="split-dot"></span><span class="split-name"></span><span class="split-val"></span>';
      li.querySelector('.split-dot').classList.add(`split-${p.key}`);
      li.querySelector('.split-name').textContent = p.label;
      li.querySelector('.split-val').textContent = `${p.value} €`;
      return li;
    }));
    splitSum.dataset.state = spent > budget ? 'over' : 'ok';
    splitSum.textContent = spent <= budget ? `≈ ${spent} de ${budget} €` : `≈ ${spent} €, ${spent - budget} € por encima`;
  }

  // ---------- Compartir la configuración ----------
  function readUrl() {
    const q = new URLSearchParams(location.search);
    const b = q.get('presupuesto');
    const h = Number(q.get('hueco'));
    if (['300','500','800'].includes(b)) document.getElementById(`b${b}`).checked = true;
    if (h >= Number(space.min) && h <= Number(space.max)) space.value = String(Math.round(h / 5) * 5);
    if (q.get('programacion') === '1') coding.checked = true;
    for (const [cat, items] of Object.entries(ALT)) {
      const val = q.get(cat);
      if (val !== null && /^\d+$/.test(val) && items[Number(val)]) overrides[cat] = items[Number(val)];
    }
  }
  function shareUrl() {
    const budget = form.querySelector('input[name="budget"]:checked').value;
    const q = new URLSearchParams({ presupuesto: budget, hueco: space.value });
    if (coding.checked) q.set('programacion', '1');
    for (const [cat, item] of Object.entries(overrides)) {
      const i = ALT[cat].findIndex(x => x.name === item.name);
      if (i >= 0) q.set(cat, String(i));
    }
    const url = new URL(location.href);
    url.search = q.toString();
    url.hash = 'configurador';
    return url.href;
  }
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const url = shareUrl();
      try {
        await navigator.clipboard.writeText(url);
        shareMsg.textContent = 'Enlace copiado. Pégalo donde quieras.';
      } catch {
        shareMsg.replaceChildren();
        const field = document.createElement('input');
        field.className = 'share-url';
        field.type = 'text';
        field.readOnly = true;
        field.value = url;
        field.setAttribute('aria-label', 'Enlace de tu configuración');
        shareMsg.append('Copia este enlace: ', field);
        field.focus();
        field.select();
      }
      track('compartir_setup', { pagina: location.pathname });
    });
  }

  // ---------- Cambiar un producto ----------
  function swap(cat, current) {
    const opts = ALT[cat];
    let i = opts.findIndex((o) => o.name === current.name);
    let next = opts[(i + 1) % opts.length];
    if (next.name === current.name) next = opts[(i + 2) % opts.length];
    overrides[cat] = next;
    update();
    if (setupStatus) setupStatus.textContent = `${CAT_LABEL[cat]}: ${next.name}. Total estimado: ${totalEl.textContent} €.`;
    track('cambiar_producto', { categoria: CAT_LABEL[cat], producto: next.name });
    const btn = [...list.querySelectorAll('.item-swap')].find((b) => b.getAttribute('aria-label').includes(CAT_LABEL[cat]));
    if (btn) btn.focus();
  }

  // ---------- Actualizar todo ----------
  function update() {
    const budget = Number(form.querySelector('input[name="budget"]:checked').value);
    const gap = Number(space.value);
    const isCoding = coding.checked;
    const kit = kits[budget];
    const desk = deskFor(gap, budget);

    spaceOut.textContent = `${gap} cm`;

    const chosen = {
      chair: overrides.chair || kit.chair,
      screen: overrides.screen || (isCoding && kit.screenCoding) || kit.screen,
      input: overrides.input || (isCoding ? kit.inputCoding : kit.input),
      lamp: overrides.lamp || kit.lamp
    };
    const selectedExtras = kit.extras.filter(it => chosen.screen.type === 'monitor' || !it.name.startsWith('Brazo para monitor'));
    const items = [desk, chosen.chair, chosen.screen, chosen.input, chosen.lamp, ...selectedExtras];
    const cats = [null, 'chair', 'screen', 'input', 'lamp'];

    const planKit = { ...kit, ...chosen, extras: selectedExtras, screenCoding: null, mech: isMech(chosen.input), mouseIncluded: !isMech(chosen.input) };
    currentScene = { gap, desk, kit: planKit, coding: isCoding };
    if (view === 'plano') drawPlan(gap, desk, planKit, isCoding);
    else viewer?.update(currentScene);
    const total = renderList(items, cats);
    if (listJumpTotal) listJumpTotal.textContent = `≈ ${total} €`;

    const extras = selectedExtras.reduce((a, it) => a + mid(it.price), 0);
    const values = [mid(items[0].price), mid(items[1].price), mid(items[2].price), mid(items[3].price), mid(items[4].price), extras];
    renderSplit(GROUPS.map((g, i) => ({ ...g, value: Math.round(values[i]) })), budget, total);
    if (shareMsg) shareMsg.textContent = '';
    if (resetChoices) resetChoices.hidden = !Object.keys(overrides).length;
    if (budgetStatus) {
      budgetStatus.dataset.state = total > budget ? 'over' : 'ok';
      budgetStatus.textContent = total > budget ? `${total - budget} € por encima del presupuesto` : `${budget - total} € de margen`;
      
    }

    if (excludedNote) {
      const notIncluded = [];
      if (chosen.screen.type === 'stand') notIncluded.push('portátil');
      if (isMech(chosen.input)) notIncluded.push('ratón');
      excludedNote.hidden = !notIncluded.length;
      excludedNote.textContent = notIncluded.length ? 'No incluido en el precio: ' + notIncluded.join(' y ') + '.' : '';
    }

    const spare = gap - desk.w;
    const fit = spare === 0 ? 'encaja justo' : spare > 0 ? `te sobran ${spare} cm` : `no cabe: le faltan ${-spare} cm`;
    const money = total <= budget ? `y te quedan unos ${budget - total} € de margen` : `y te pasas unos ${total - budget} €`;
    caption.textContent = `Mesa de ${desk.w} × ${desk.d} cm en un hueco de ${gap} cm: ${fit}.`;
    if (setupStatus) setupStatus.textContent = `Total estimado: ${total} €. ${money}.`;

  }

  // ---------- Carrusel "Setups listos para copiar" ----------
  function itemsFor(budget, gap, isCoding) {
    const kit = kits[budget];
    const desk = deskFor(gap, budget);
    return [desk, kit.chair, (isCoding && kit.screenCoding) || kit.screen,
      isCoding ? kit.inputCoding : kit.input, kit.lamp, ...kit.extras];
  }

  function drawPresets() {
    document.querySelectorAll('.preset').forEach((card, i) => {
      const budget = Number(card.dataset.budget);
      const gap = Number(card.dataset.gap);
      const isCoding = card.dataset.coding === '1';
      const total = euros(itemsFor(budget, gap, isCoding).reduce((a, it) => a + mid(it.price), 0));
      card.querySelector('.preset-total').textContent = `≈ ${total} €`;

      card.querySelector('.preset-load').addEventListener('click', (e) => {
        if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button > 0) return;
        e.preventDefault();
        document.getElementById(`b${budget}`).checked = true;
        space.value = String(gap);
        coding.checked = isCoding;
        overrides = {};
        update();
        document.getElementById('configurador').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        if (window.gtag) window.gtag('event', 'cargar_setup', { setup: card.dataset.name });
      });
    });

    // Flechas: desplazan una tarjeta
    const track = document.getElementById('presetTrack');
    if (!track) return;
    const step = () => track.querySelector('.preset').getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || '0');
    const behavior = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const prev = document.getElementById('presetPrev');
    const next = document.getElementById('presetNext');
    const sync = () => {
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: behavior() }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: behavior() }));
    track.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    sync();
  }

  let updateFrame = 0;
  function refresh() {
    if (updateFrame) cancelAnimationFrame(updateFrame);
    updateFrame = 0;
    update();
  }
  form.addEventListener('input', (e) => {
    if (e.target !== space) {
      overrides = {};
      refresh();
    } else {
      spaceOut.textContent = `${space.value} cm`;
      if (!updateFrame) updateFrame = requestAnimationFrame(refresh);
    }
  });
  form.addEventListener('submit', e => e.preventDefault());
  resetChoices?.addEventListener('click', () => {
    overrides = {};
    refresh();
    shareBtn?.focus();
    if (setupStatus) setupStatus.textContent = 'Se han restaurado las recomendaciones.';
  });

  // Medición: qué controles usa la gente (al soltar, no en cada paso del deslizador)
  form.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'budget') track('usar_configurador', { campo: 'presupuesto', valor: t.value });
    else if (t === space) track('usar_configurador', { campo: 'hueco', valor: space.value });
    else if (t === coding) track('usar_configurador', { campo: 'programacion', valor: coding.checked ? 'si' : 'no' });
  });

  // Botón "Ver mi lista" en el móvil: aparece mientras ves el plano y la lista queda abajo
  if (listJump && 'IntersectionObserver' in window) {
    let cardIn = false, listIn = false;
    const sync = () => { listJump.hidden = !(cardIn && !listIn); };
    new IntersectionObserver(([e]) => { cardIn = e.isIntersecting; sync(); }, { threshold: 0.05 })
      .observe(document.getElementById('configurador'));
    new IntersectionObserver(([e]) => { listIn = e.isIntersecting; sync(); }, { threshold: 0 })
      .observe(document.querySelector('.shopping') || list);
    listJump.addEventListener('click', () => track('ver_lista_movil', {}));
  }

  // ---------- Vista 3D interactiva o plano 2D ----------
  const viewToggle = document.getElementById('viewToggle');
  let currentScene = null;
  let view = '3d';
  try { if (localStorage.getItem('vista') === 'plano') view = 'plano'; } catch { /* sin almacenamiento */ }
  const viewer = deskCanvas && window.Desk3D ? window.Desk3D.create(deskCanvas, deskControls, unavailable) : null;
  function unavailable() {
    showView('plano');
    if (deskStatus) {
      deskStatus.hidden = false;
      deskStatus.textContent = 'La vista 3D no está disponible en este momento. Puedes usar el plano 2D.';
    }
    viewToggle?.querySelector('[data-view="3d"]')?.setAttribute('disabled','');
  }
  function showView(v) {
    if (v === '3d' && !viewer?.ready()) v = 'plano';
    view = v;
    if (deskView) deskView.hidden = v !== '3d';
    planSvg.style.display = v === 'plano' ? '' : 'none';
    viewer?.show(v === '3d');
    if (currentScene) {
      if (v === '3d') viewer.update(currentScene);
      else {
        const {gap,desk,kit,coding} = currentScene;
        drawPlan(gap,desk,kit,coding);
      }
    }
    viewToggle?.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.view===v)));
  }
  if (viewToggle) {
    viewToggle.addEventListener('click', e => {
      const b=e.target.closest('button[data-view]');
      if(!b||b.dataset.view===view)return;
      showView(b.dataset.view);
      try { localStorage.setItem('vista',view); } catch { /* sin almacenamiento */ }
      track('cambiar_vista',{ vista: view === '3d' ? '3d' : 'plano' });
    });
  }
  deskCanvas?.addEventListener('webglcontextrestored',()=>{
    if(viewer?.ready()){
      viewToggle?.querySelector('[data-view="3d"]')?.removeAttribute('disabled');
      if(deskStatus)deskStatus.hidden=true;
    }
  });

  readUrl();
  if (shareBtn) shareBtn.hidden = false;
  viewToggle?.removeAttribute('hidden');
  if(!viewer)unavailable();
  showView(view);
  update();
  drawPresets();
})();
