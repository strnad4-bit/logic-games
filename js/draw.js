'use strict';
// Kreslení obrázků do SVG: tvary, rozmístění, hodiny.
(function () {
  const D = LO.draw = {};
  D.COLORS = { red: '#e53935', blue: '#1e88e5', green: '#43a047', yellow: '#fbc02d', purple: '#8e24aa', orange: '#fb8c00', black: '#37474f', pink: '#ec407a' };
  const ADJ = { red: 'červen', blue: 'modr', green: 'zelen', yellow: 'žlut', purple: 'fialov', orange: 'oranžov', black: 'čern', pink: 'růžov' };
  D.colorAdj = (c, g) => ADJ[c] + (g === 'f' ? 'á' : g === 'n' ? 'é' : 'ý');
  D.colorGenPl = c => ADJ[c] + 'ých';
  D.SHAPES = {
    circle: { name: 'kruh', g: 'm', pl: 'kruhy', gen: 'kruhů' },
    square: { name: 'čtverec', g: 'm', pl: 'čtverce', gen: 'čtverců' },
    triangle: { name: 'trojúhelník', g: 'm', pl: 'trojúhelníky', gen: 'trojúhelníků' },
    diamond: { name: 'kosočtverec', g: 'm', pl: 'kosočtverce', gen: 'kosočtverců' },
    star: { name: 'hvězda', g: 'f', pl: 'hvězdy', gen: 'hvězd' },
    hexagon: { name: 'šestiúhelník', g: 'm', pl: 'šestiúhelníky', gen: 'šestiúhelníků' },
    pentagon: { name: 'pětiúhelník', g: 'm', pl: 'pětiúhelníky', gen: 'pětiúhelníků' },
    plus: { name: 'kříž', g: 'm', pl: 'kříže', gen: 'křížů' },
    heart: { name: 'srdce', g: 'n', pl: 'srdce', gen: 'srdcí' },
  };
  // Český počet: 1 je tvar, 2–4 jsou tvary, 5+ je tvarů
  D.countPhrase = (n, sg, pl, gen) => n === 1 ? `je 1 ${sg}` : n >= 2 && n <= 4 ? `jsou ${n} ${pl}` : `je ${n} ${gen}`;
  D.desc = (s, c) => D.colorAdj(c, D.SHAPES[s].g) + ' ' + D.SHAPES[s].name;

  const f1 = x => Math.round(x * 10) / 10;
  D.f1 = f1;
  D.pts = arr => arr.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ');
  D.regular = (cx, cy, r, n, rot = -90) => Array.from({ length: n }, (_, i) => {
    const a = (rot + 360 * i / n) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

  D.shape = function (kind, cx, cy, r, o = {}) {
    const col = D.COLORS[o.color || 'black'] || o.color;
    const empty = o.fill === 'empty';
    const st = empty
      ? `fill="#fff" stroke="${col}" stroke-width="${f1(Math.max(2.5, r * 0.14))}" stroke-linejoin="round"`
      : `fill="${col}" stroke="rgba(0,0,0,.28)" stroke-width="1.2" stroke-linejoin="round"`;
    const tr = o.rot ? ` transform="rotate(${f1(o.rot)} ${f1(cx)} ${f1(cy)})"` : '';
    const P = arr => `<polygon points="${D.pts(arr)}" ${st}${tr}/>`;
    switch (kind) {
      case 'circle': return `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.88)}" ${st}/>`;
      case 'square': { const s = r * 0.78; return P([[cx - s, cy - s], [cx + s, cy - s], [cx + s, cy + s], [cx - s, cy + s]]); }
      case 'triangle': return P(D.regular(cx, cy + r * 0.12, r * 1.02, 3));
      case 'diamond': return P([[cx, cy - r], [cx + r * 0.68, cy], [cx, cy + r], [cx - r * 0.68, cy]]);
      case 'star': return P(Array.from({ length: 10 }, (_, i) => {
        const a = (-90 + 36 * i) * Math.PI / 180, rr = i % 2 ? r * 0.42 : r;
        return [cx + rr * Math.cos(a), cy + 0.06 * r + rr * Math.sin(a)];
      }));
      case 'hexagon': return P(D.regular(cx, cy, r * 0.92, 6, 0));
      case 'pentagon': return P(D.regular(cx, cy + r * 0.06, r * 0.95, 5));
      case 'plus': {
        const a = r * 0.85, b = r * 0.3;
        return P([[cx - b, cy - a], [cx + b, cy - a], [cx + b, cy - b], [cx + a, cy - b], [cx + a, cy + b], [cx + b, cy + b], [cx + b, cy + a], [cx - b, cy + a], [cx - b, cy + b], [cx - a, cy + b], [cx - a, cy - b], [cx - b, cy - b]]);
      }
      case 'heart': {
        const s = r, X = v => f1(cx + v * s), Y = v => f1(cy + v * s);
        return `<path d="M${X(0)},${Y(0.85)} C${X(-1.25)},${Y(0.05)} ${X(-0.75)},${Y(-0.95)} ${X(0)},${Y(-0.35)} C${X(0.75)},${Y(-0.95)} ${X(1.25)},${Y(0.05)} ${X(0)},${Y(0.85)} Z" ${st}${tr}/>`;
      }
      case 'arrow': return P([[cx - r, cy - r * 0.22], [cx + r * 0.15, cy - r * 0.22], [cx + r * 0.15, cy - r * 0.55], [cx + r, cy], [cx + r * 0.15, cy + r * 0.55], [cx + r * 0.15, cy + r * 0.22], [cx - r, cy + r * 0.22]]);
    }
    return '';
  };

  D.svg = (w, h, inner, cls = '') => `<svg class="fig ${cls}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
  D.frame = (w, h) => `<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="8" fill="#fff" stroke="#90a4ae" stroke-width="2"/>`;
  D.cell = (inner, w = 100, h = 100) => D.svg(w, h, D.frame(w, h) + inner, 'cellfig');
  D.plain = (inner, w = 100, h = 100) => D.svg(w, h, inner, 'optfig');
  D.qtext = (cx, cy, size = 44) => `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-size="${size}" font-weight="700" fill="#e65100" font-family="Segoe UI, Arial, sans-serif">?</text>`;
  D.qcell = (w = 100, h = 100) => D.svg(w, h, `<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="8" fill="#fff8e1" stroke="#ffb300" stroke-width="2.5" stroke-dasharray="6 4"/>` + D.qtext(w / 2, h / 2), 'cellfig');

  const LAYOUTS = {
    1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]],
    4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
    7: [[-1, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [1, 1]],
    8: [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]],
    9: [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]],
  };
  D.layout = (n, cx, cy, spread) => LAYOUTS[n].map(([x, y]) => [cx + x * spread, cy + y * spread]);
  // n stejných tvarů rozmístěných v políčku 100×100
  D.items = (n, kind, color, cx = 50, cy = 50, o = {}) => {
    const spread = o.spread ?? (n <= 1 ? 0 : n <= 3 ? 22 : n === 4 ? 20 : n === 5 ? 22 : 26);
    const r = o.r ?? (n === 1 ? 26 : n <= 4 ? 14 : n <= 6 ? 11 : 10);
    return D.layout(n, cx, cy, spread).map(([x, y]) => D.shape(kind, x, y, r, { color, fill: o.fill })).join('');
  };

  // Ručičkové hodiny; min = minuty od 12:00. swap = prohozené ručičky (chyták).
  D.clock = function (min, o = {}) {
    const h = (min / 60) % 12, m = min % 60;
    let ha = h * 30, ma = m * 6;
    if (o.swap) { const t = ha; ha = ma; ma = t; }
    const hand = (a, len, w, col) => {
      const rad = (a - 90) * Math.PI / 180;
      return `<line x1="50" y1="50" x2="${f1(50 + len * Math.cos(rad))}" y2="${f1(50 + len * Math.sin(rad))}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
    };
    let ticks = '';
    for (let i = 0; i < 12; i++) {
      const a = i * 30 * Math.PI / 180, r1 = i % 3 === 0 ? 32 : 36;
      ticks += `<line x1="${f1(50 + r1 * Math.sin(a))}" y1="${f1(50 - r1 * Math.cos(a))}" x2="${f1(50 + 40 * Math.sin(a))}" y2="${f1(50 - 40 * Math.cos(a))}" stroke="#37474f" stroke-width="${i % 3 === 0 ? 3 : 1.6}"/>`;
    }
    return `<circle cx="50" cy="50" r="44" fill="#fffde7" stroke="#37474f" stroke-width="3"/>${ticks}${hand(ma, 33, 3.2, '#1e88e5')}${hand(ha, 21, 6, '#263238')}<circle cx="50" cy="50" r="3.5" fill="#263238"/>`;
  };
  D.timeText = min => { const t = ((min % 720) + 720) % 720; const h = Math.floor(t / 60) || 12, m = t % 60; return `${h}:${String(m).padStart(2, '0')}`; };
})();
