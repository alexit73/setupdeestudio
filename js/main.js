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
  const isoSvg = document.getElementById('isoSvg');
  const svg = planSvg;   // drawPlan dibuja en este SVG
  const caption = document.getElementById('planCaption');
  const list = document.getElementById('shoppingList');
  const totalEl = document.getElementById('total');
  const splitBar = document.getElementById('splitBar');
  const splitLegend = document.getElementById('splitLegend');
  const splitSum = document.getElementById('splitSum');
  const shareBtn = document.getElementById('shareBtn');
  const shareMsg = document.getElementById('shareMsg');
  const listJump = document.getElementById('listJump');
  const listJumpTotal = document.getElementById('listJumpTotal');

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
      inputCoding: { name: 'Teclado mecánico Redragon K668', detail: 'Interruptores rojos, en español con ñ.', price: [60, 60], url: 'https://link.amazon/B053h7Ykz' },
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
      inputCoding: { name: 'Teclado mecánico Redragon K668', detail: 'Interruptores rojos, en español con ñ.', price: [60, 60], url: 'https://link.amazon/B053h7Ykz' },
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
      inputCoding: { name: 'Teclado mecánico Redragon K668', detail: 'Interruptores rojos, en español con ñ.', price: [60, 60], url: 'https://link.amazon/B053h7Ykz' },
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
  const euros = (n) => Math.round(n / 5) * 5;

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

  function drawPlan(gap, desk, kit, isCoding) {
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
        el('rect', { x: cx - 8, y: dy + 4, width: 16, height: 8, rx: 2, class: 'p-device' }),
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
    const ky = dy + desk.d - 15;
    svg.append(
      keyboard(cx - kw / 2 - 4, ky, kw, 11),
      el('ellipse', { cx: cx + kw / 2 + 4, cy: ky + 5.5, rx: 3, ry: 4.6, class: 'p-device-light', filter: 'url(#soft)' })
    );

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

    svg.setAttribute('viewBox', `0 0 ${VB_W} ${dy + gapH + 2}`);
  }

  // ---------- Vista en perspectiva (isométrica, SVG) ----------
  // Mismo escritorio que el plano, dibujado en perspectiva. 1 unidad = 1 cm.
  // x hacia la derecha, y hacia arriba, z desde la pared hacia ti.
  const ISO_C = Math.cos(Math.PI / 6);
  const T = 75;   // altura del tablero
  const isoP = (x, y, z) => [(x - z) * ISO_C, (x + z) * 0.5 - y];
  const pts = (list) => list.map(([x, y, z]) => isoP(x, y, z).map((n) => n.toFixed(1)).join(',')).join(' ');
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
    return `rgb(${c.join(',')})`;
  }
  const poly = (list, fill, extra = '') => `<polygon points="${pts(list)}" fill="${fill}"${extra}/>`;
  const EDGE = ' stroke="rgba(28,25,23,.16)" stroke-width="0.35" stroke-linejoin="round"';
  // Caja: dibuja las tres caras que se ven (arriba, delante y derecha)
  function isoBox(x0, x1, y0, y1, z0, z1, c, edge = true) {
    const e = edge ? EDGE : '';
    return poly([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], shade(c, 0.78), e)
      + poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], shade(c, 0.9), e)
      + poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], c, e);
  }
  const floorRect = (x0, x1, z0, z1, c) => poly([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], c);
  const faceZ = (x0, x1, y0, y1, z, c) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], c);
  function isoTag(x, y, z, text) {
    const [a, b] = isoP(x, y, z);
    const w = text.length * 3.1 + 9;
    return `<g class="iso-tag"><rect x="${(a - w / 2).toFixed(1)}" y="${(b - 5).toFixed(1)}" width="${w.toFixed(1)}" height="10" rx="5"/><text x="${a.toFixed(1)}" y="${(b + 1.9).toFixed(1)}" text-anchor="middle">${text}</text></g>`;
  }
  // Contenido de la pantalla: apuntes o código
  function screenContent(x0, x1, y0, y1, z, coding) {
    const w = x1 - x0, h = y1 - y0;
    let s = faceZ(x0, x1, y0, y1, z, coding ? '#16202B' : '#F4F1EC');
    if (coding) {
      const cols = ['#5EEAD4', '#FBBF24', '#93C5FD', '#F9A8D4'];
      for (let i = 0; i < 9; i++) {
        const ind = [0, 1, 2, 2, 1, 2, 1, 0, 1][i] * w * 0.06;
        const len = w * (0.25 + ((i * 7) % 5) * 0.07);
        const yy = y1 - h * 0.12 - i * h * 0.095;
        s += faceZ(x0 + w * 0.06 + ind, Math.min(x1 - 1, x0 + w * 0.06 + ind + len), yy - h * 0.035, yy, z + 0.05, cols[i % 4]);
      }
    } else {
      s += faceZ(x0 + w * 0.05, x0 + w * 0.38, y1 - h * 0.16, y1 - h * 0.09, z + 0.05, '#1C1917');
      s += faceZ(x0 + w * 0.05, x0 + w * 0.22, y1 - h * 0.23, y1 - h * 0.2, z + 0.05, '#B45309');
      for (let i = 0; i < 6; i++) {
        const yy = y1 - h * 0.32 - i * h * 0.1;
        s += faceZ(x0 + w * 0.05, x0 + w * (0.4 - (i % 3) * 0.04), yy - h * 0.03, yy, z + 0.05, '#A8A29E');
      }
      s += faceZ(x0 + w * 0.5, x0 + w * 0.95, y0 + h * 0.3, y1 - h * 0.1, z + 0.05, '#D5ECE8');
      [0.45, 0.75, 0.95, 0.6].forEach((f, i) => {
        const bx = x0 + w * (0.55 + i * 0.1);
        s += faceZ(bx, bx + w * 0.06, y0 + h * 0.36, y0 + h * (0.36 + 0.42 * f), z + 0.1, '#0F766E');
      });
    }
    return s;
  }

  function drawIso(target, gap, desk, kit, isCoding, uid = '') {
    const W = desk.w, D = desk.d;
    const kind = W === 70 ? 'pared' : desk.name.includes('elevable') ? 'elevable' : 'patas';
    const screen = kit.screen;
    const isBar = kit.lamp === kits[800].lamp;
    const mech = kit.mech;
    const tier = [300, 500, 800][ALT.chair.indexOf(kit.chair)] || 500;
    const zone = D + 80;
    const chairZ = D + 36;
    const o = [];

    // Habitación: pared del fondo, pared izquierda y suelo
    o.push(poly([[-300, 0, 0], [300, 0, 0], [300, 200, 0], [-300, 200, 0]], '#F4EEE4'));
    o.push(poly([[-gap / 2 - 40, 0, 0], [-gap / 2 - 40, 0, 260], [-gap / 2 - 40, 200, 260], [-gap / 2 - 40, 200, 0]], '#EAE2D4'));
    o.push(floorRect(-gap / 2 - 40, 300, 0, 300, '#E6DCCB'));
    // Hueco marcado con cinta en el suelo y en la pared
    o.push(floorRect(-gap / 2, gap / 2, 0, zone, '#D5ECE8'));
    for (const sx of [-1, 1]) {
      o.push(floorRect(sx * gap / 2 - 0.8, sx * gap / 2 + 0.8, 0, zone, '#0F766E'));
      o.push(faceZ(sx * gap / 2 - 0.8, sx * gap / 2 + 0.8, 0, 135, 0.2, '#0F766E'));
    }
    // Sombras suaves
    const sh = (x, z, rx, ry, a) => { const [cx, cy] = isoP(x, 0, z); return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx}" ry="${ry}" fill="rgba(28,25,23,${a})"/>`; };
    o.push(sh(0, D / 2, W * 0.95, D * 0.9, 0.09), sh(0, chairZ, 34, 18, 0.12));

    // Mesa
    const leg = '#2B2724';
    if (kind === 'pared') {
      o.push(isoBox(-W / 2, W / 2, T - 9, T - 3, 0, 2, '#C9A276'));
      for (const x of [-W / 2 + 5, W / 2 - 7]) {
        o.push(poly([[x, T - 30, 0.5], [x + 2, T - 30, 0.5], [x + 2, T - 3, D * 0.75], [x, T - 3, D * 0.75]], leg));
      }
    } else if (kind === 'elevable') {
      for (const x of [-W / 2 + 7, W / 2 - 14]) {
        o.push(isoBox(x - 1, x + 8, 0, 3, 4, D - 4, leg));
        o.push(isoBox(x, x + 7, 3, T - 3, D / 2 - 3, D / 2 + 3, leg));
      }
      o.push(isoBox(-W / 2 + 14, W / 2 - 14, T - 8, T - 3, D / 2 - 2, D / 2 + 1, leg));
    } else {
      for (const x of [-W / 2 + 1, W / 2 - 4.5]) o.push(isoBox(x, x + 3.5, 0, T - 3, 1, 4.5, leg));
      o.push(isoBox(-W / 2 + 4, W / 2 - 4, T - 8, T - 3, 2, 4, leg));
      for (const x of [-W / 2 + 1, W / 2 - 4.5]) o.push(isoBox(x, x + 3.5, 0, T - 3, D - 4.5, D - 1, leg));
    }
    o.push(isoBox(-W / 2, W / 2, T - 3, T, 0, D, '#D8B48B'));
    if (kind === 'elevable') o.push(isoBox(W / 2 - 14, W / 2 - 8, T - 4.5, T - 3, D - 1, D + 1.5, '#1C1917'));

    // Luz del flexo sobre el tablero
    const lightAt = isBar ? isoP(0, T, D * 0.45) : isoP(-W / 2 + 18, T, D * 0.5);
    o.push(`<radialGradient id="isoLuz${uid}" gradientUnits="userSpaceOnUse" cx="${lightAt[0].toFixed(1)}" cy="${lightAt[1].toFixed(1)}" r="${isBar ? 58 : 42}"><stop offset="0" stop-color="#FFD27A" stop-opacity=".8"/><stop offset=".55" stop-color="#FFC45E" stop-opacity=".28"/><stop offset="1" stop-color="#FFB547" stop-opacity="0"/></radialGradient>`);
    o.push(poly([[-W / 2, T, 0], [W / 2, T, 0], [W / 2, T, D], [-W / 2, T, D]], `url(#isoLuz${uid})`));

    // Flexo
    const lx = -W / 2 + 6;
    o.push(isoBox(lx - 3, lx + 3, T - 7, T + 1, 1, 7, leg));
    if (isBar) {
      o.push(isoBox(lx - 0.8, lx + 0.8, T, T + 52, 3, 4.6, leg));
      o.push(isoBox(lx, 2, T + 50, T + 52, 3, 4.6, leg));
      o.push(isoBox(-25, 25, T + 49, T + 52, 5, 10, '#1C1917'));
    } else {
      o.push(isoBox(lx - 0.8, lx + 0.8, T, T + 44, 3, 4.6, leg));
      o.push(isoBox(lx - 0.8, lx + 0.8, T + 42, T + 44, 3, 18, leg));
      o.push(isoBox(lx - 5, lx + 5, T + 35, T + 44, 15, 25, leg));
    }

    // Pantalla
    if (screen.type === 'monitor') {
      const mw = screen.size, mh = mw * 0.58, zm = Math.min(10, D * 0.22), lift = 12;
      o.push(isoBox(-11, 11, T, T + 1.2, zm - 4, zm + 10, '#1C1917'));
      o.push(isoBox(-2, 2, T, T + lift + 2, zm - 1, zm + 1.5, '#1C1917'));
      o.push(isoBox(-mw / 2, mw / 2, T + lift, T + lift + mh, zm + 1.5, zm + 3.5, '#1C1917'));
      o.push(screenContent(-mw / 2 + 1.3, mw / 2 - 1.3, T + lift + 1.3, T + lift + mh - 1.3, zm + 3.6, isCoding));
    } else {
      // Portátil sobre soporte de aluminio
      const zb = Math.min(8, D * 0.2);
      for (const x of [-12, 10]) o.push(poly([[x, T, zb + 22], [x + 2, T, zb + 22], [x + 2, T + 9, zb + 2], [x, T + 9, zb + 2]], '#B8BEC5'));
      o.push(poly([[-16, T + 9, zb], [16, T + 9, zb], [16, T + 3, zb + 22], [-16, T + 3, zb + 22]], '#D6D9DD', EDGE));
      o.push(poly([[-15, T + 9.6, zb + 2], [15, T + 9.6, zb + 2], [15, T + 5, zb + 15], [-15, T + 5, zb + 15]], '#ECEDEF'));
      o.push(poly([[-16, T + 9, zb], [16, T + 9, zb], [16, T + 29, zb - 3], [-16, T + 29, zb - 3]], '#C9CDD2', EDGE));
      o.push(poly([[-14.8, T + 10.3, zb + 0.1], [14.8, T + 10.3, zb + 0.1], [14.8, T + 27.8, zb - 2.5], [-14.8, T + 27.8, zb - 2.5]], isCoding ? '#16202B' : '#F4F1EC'));
      const lineC = isCoding ? ['#5EEAD4', '#FBBF24', '#93C5FD'] : ['#1C1917', '#A8A29E', '#A8A29E'];
      for (let i = 0; i < 5; i++) {
        const yy = T + 25 - i * 3, zz = zb - 2.2 + i * 0.45, x1 = -13 + 10 + (i % 3) * 3;
        o.push(poly([[-13, yy, zz], [x1, yy, zz], [x1, yy - 1, zz + 0.15], [-13, yy - 1, zz + 0.15]], lineC[i % 3]));
      }
    }

    // Libros y teclado
    if (W >= 80) {
      o.push(isoBox(-W / 2 + 4, -W / 2 + 19, T, T + 2.2, D - 26, D - 5, '#B45309'));
      o.push(isoBox(-W / 2 + 4.5, -W / 2 + 18.5, T + 2.2, T + 4.2, D - 25.5, D - 5.5, '#0F766E'));
    }
    const kw = mech ? 32 : 38, kx0 = -kw / 2 - 3, kz0 = D - 16;
    const kc = mech ? '#2B2724' : '#ECEAE7', keyC = mech ? '#3F3A36' : '#FFFFFF';
    o.push(isoBox(kx0, kx0 + kw, T, T + 1.6, kz0, kz0 + 12, kc));
    const cols = Math.round(kw / 2.7);
    const step = (kw - 2) / cols;
    for (let r = 0; r < 4; r++) for (let c = 0; c < cols; c++) {
      const x = kx0 + 1 + c * step, z = kz0 + 1 + r * 2.6;
      o.push(poly([[x + 0.2, T + 2, z + 0.2], [x + step - 0.2, T + 2, z + 0.2], [x + step - 0.2, T + 2, z + 2.3], [x + 0.2, T + 2, z + 2.3]], keyC));
    }
    o.push(isoBox(kx0 + kw + 4, kx0 + kw + 9, T, T + 2.2, kz0 + 3, kz0 + 11, mech ? '#2B2724' : '#ECEAE7'));
    // Taza
    o.push(isoBox(W / 2 - 11, W / 2 - 4, T, T + 9, D * 0.35, D * 0.35 + 7, '#FAF7F2'));
    o.push(poly([[W / 2 - 10, T + 9.05, D * 0.35 + 1], [W / 2 - 5, T + 9.05, D * 0.35 + 1], [W / 2 - 5, T + 9.05, D * 0.35 + 6], [W / 2 - 10, T + 9.05, D * 0.35 + 6]], '#7C5A3A'));

    // Silla (base, pistón, asiento, brazos y respaldo)
    const spokes = [0, 72, 144, 216, 288].map((a) => a * Math.PI / 180)
      .map((a) => [Math.sin(a) * 26, chairZ + Math.cos(a) * 26])
      .sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]));
    for (const [ex, ez] of spokes) {
      const [x0, x1] = [Math.min(0, ex), Math.max(0, ex)], [z0, z1] = [Math.min(chairZ, ez), Math.max(chairZ, ez)];
      o.push(isoBox(x0 - 1.4, x1 + 1.4, 3, 6, z0 - 1.4, z1 + 1.4, '#2B2724'));
      o.push(isoBox(ex - 2.4, ex + 2.4, 0, 4, ez - 2.4, ez + 2.4, '#1C1917'));
    }
    o.push(isoBox(-2, 2, 6, 42, chairZ - 2, chairZ + 2, '#2B2724'));
    o.push(isoBox(-25, 25, 42, 50, chairZ - 24, chairZ + 22, '#292524'));
    if (tier >= 800) for (const x of [-27, 23]) {
      o.push(isoBox(x + 1, x + 3, 50, 62, chairZ + 2, chairZ + 5, '#2B2724'));
      o.push(isoBox(x, x + 4, 62, 65, chairZ - 16, chairZ + 6, '#292524'));
    }
    o.push(isoBox(-23, 23, 50, 104, chairZ + 22, chairZ + 27, '#115E59'));
    if (tier >= 500) o.push(isoBox(-15, 15, 106, 119, chairZ + 23, chairZ + 28, '#115E59'));

    // Etiquetas
    o.push(isoTag(-gap / 2, T + 62, 0, `${gap} cm de hueco`));
    o.push(isoTag(W / 2, T + 2, D, `${W} × ${D} cm`));

    // Encuadre: lo justo para ver el hueco, la mesa y la silla
    const ext = [[-gap / 2, 0, zone], [gap / 2, 0, zone], [-gap / 2, 145, 0], [gap / 2, 145, 0], [-gap / 2 - 12, 0, 0], [gap / 2 + 10, 0, 0], [0, 0, chairZ + 34]].map(([x, y, z]) => isoP(x, y, z));
    let minX = Math.min(...ext.map((p) => p[0])) - 8, maxX = Math.max(...ext.map((p) => p[0])) + 8;
    let minY = Math.min(...ext.map((p) => p[1])) - 6, maxY = Math.max(...ext.map((p) => p[1])) + 6;
    const ratio = 6 / 5;
    let w = maxX - minX, h = maxY - minY;
    if (w / h > ratio) { const nh = w / ratio; minY -= (nh - h) / 2; h = nh; } else { const nw = h * ratio; minX -= (nw - w) / 2; w = nw; }
    target.setAttribute('viewBox', `${minX.toFixed(1)} ${minY.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
    target.innerHTML = `<rect x="${minX - 50}" y="${minY - 50}" width="${w + 100}" height="${h + 100}" fill="#F7F2EA"/>` + o.join('');
  }

  // ---------- Lista de compra ----------
  function renderList(items, cats = []) {
    list.replaceChildren();
    let total = 0;
    items.forEach((it, i) => {
      total += mid(it.price);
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
    totalEl.textContent = euros(total);
    return euros(total);
  }

  // ---------- Reparto del presupuesto ----------
  const GROUPS = [
    { key: 'mesa', label: 'Mesa' },
    { key: 'silla', label: 'Silla' },
    { key: 'pantalla', label: 'Pantalla' },
    { key: 'teclado', label: 'Teclado y ratón' },
    { key: 'luz', label: 'Flexo' },
    { key: 'extras', label: 'Cables y enchufes' }
  ];
  function renderSplit(parts, budget, spent) {
    if (!splitBar) return;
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
    splitSum.textContent = spent <= budget ? `≈ ${spent} de ${budget} €` : `≈ ${spent} €, ${spent - budget} € por encima`;
  }

  // ---------- Compartir la configuración ----------
  function readUrl() {
    const q = new URLSearchParams(location.search);
    const b = q.get('presupuesto');
    const h = Number(q.get('hueco'));
    if (b && document.getElementById(`b${b}`)) document.getElementById(`b${b}`).checked = true;
    if (h >= Number(space.min) && h <= Number(space.max)) space.value = String(Math.round(h / 5) * 5);
    if (q.get('programacion') === '1') coding.checked = true;
  }
  function shareUrl() {
    const budget = form.querySelector('input[name="budget"]:checked').value;
    const q = new URLSearchParams({ presupuesto: budget, hueco: space.value });
    if (coding.checked) q.set('programacion', '1');
    return `${location.origin}${location.pathname}?${q}#configurador`;
  }
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const url = shareUrl();
      try {
        await navigator.clipboard.writeText(url);
        shareMsg.textContent = 'Enlace copiado. Pégalo donde quieras.';
      } catch {
        shareMsg.textContent = url;
      }
      if (window.gtag) window.gtag('event', 'compartir_setup', { pagina: location.pathname });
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
    const items = [desk, chosen.chair, chosen.screen, chosen.input, chosen.lamp, ...kit.extras];
    const cats = [null, 'chair', 'screen', 'input', 'lamp'];

    const planKit = { ...kit, ...chosen, screenCoding: null, mech: isMech(chosen.input) };
    drawPlan(gap, desk, planKit, isCoding);
    if (isoSvg) drawIso(isoSvg, gap, desk, planKit, isCoding);
    const total = renderList(items, cats);
    if (listJumpTotal) listJumpTotal.textContent = `≈ ${total} €`;

    const extras = kit.extras.reduce((a, it) => a + mid(it.price), 0);
    const values = [mid(items[0].price), mid(items[1].price), mid(items[2].price), mid(items[3].price), mid(items[4].price), extras];
    renderSplit(GROUPS.map((g, i) => ({ ...g, value: Math.round(values[i]) })), budget, total);
    if (shareMsg) shareMsg.textContent = '';

    const spare = gap - desk.w;
    const fit = spare === 0 ? 'encaja justo' : spare > 0 ? `te sobran ${spare} cm` : `no cabe: le faltan ${-spare} cm`;
    const money = total <= budget ? `y te quedan unos ${budget - total} € de margen` : `y te pasas unos ${total - budget} €`;
    caption.textContent = `Mesa de ${desk.w} × ${desk.d} cm en un hueco de ${gap} cm: ${fit}, ${money}.`;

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
      const target = card.querySelector('.preset-plan');
      const k = kits[budget];
      const presetKit = { ...k, screen: (isCoding && k.screenCoding) || k.screen, mech: isCoding };
      drawIso(target, gap, deskFor(gap, budget), presetKit, isCoding, `-p${i}`);
      const total = euros(itemsFor(budget, gap, isCoding).reduce((a, it) => a + mid(it.price), 0));
      card.querySelector('.preset-total').textContent = `≈ ${total} €`;

      card.querySelector('.preset-load').addEventListener('click', () => {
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
    const step = () => track.querySelector('.preset').getBoundingClientRect().width + 24;
    const prev = document.getElementById('presetPrev');
    const next = document.getElementById('presetNext');
    const sync = () => {
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    sync();
  }

  form.addEventListener('input', () => { overrides = {}; update(); });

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

  // ---------- Perspectiva o plano ----------
  const viewToggle = document.getElementById('viewToggle');
  let view = 'iso';
  try { if (localStorage.getItem('vista') === 'plano') view = 'plano'; } catch { /* sin almacenamiento */ }
  function showView(v) {
    view = v;
    isoSvg.style.display = v === 'iso' ? '' : 'none';
    planSvg.style.display = v === 'plano' ? '' : 'none';
    viewToggle.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
  }
  if (viewToggle && isoSvg) {
    viewToggle.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-view]');
      if (!b || b.dataset.view === view) return;
      showView(b.dataset.view);
      try { localStorage.setItem('vista', b.dataset.view); } catch { /* sin almacenamiento */ }
      track('cambiar_vista', { vista: b.dataset.view === 'iso' ? 'perspectiva' : 'plano' });
    });
  }

  readUrl();
  update();
  if (viewToggle && isoSvg) showView(view);
  drawPresets();
})();
