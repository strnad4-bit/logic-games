'use strict';
// Společné pomocné funkce: seedovaný generátor náhody, skládání odpovědí.
window.LO = window.LO || {};

LO.mulberry32 = function (a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
};

LO.Rng = class {
  constructor(seed) {
    this.seed = seed >>> 0;
    // promíchání seedu (po sobě jdoucí seedy jinak dávaly podobná zadání)
    let h = this.seed ^ 0x9e3779b9;
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16;
    this.f = LO.mulberry32(h);
  }
  next() { return this.f(); }
  int(a, b) { return a + Math.floor(this.f() * (b - a + 1)); }
  pick(arr) { return arr[Math.floor(this.f() * arr.length)]; }
  chance(p) { return this.f() < p; }
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  sample(arr, k) { return this.shuffle(arr).slice(0, k); }
};

LO.newSeed = () => (Math.random() * 4294967296) >>> 0;
LO.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Číselná možnost
LO.numOpt = x => ({ key: 'n' + x, html: `<span class="num">${x}</span>`, sort: x });

// Rušivé číselné možnosti (přesně 7). Možnosti se zobrazují seřazené, proto náhodně
// zvolíme, kolik jich bude menších a kolik větších než správné číslo – správná
// odpověď tak není pořád uprostřed. Nejdřív "chytáky" (extra), pak nejbližší čísla.
// opts.max (nepovinné) = horní hranice oboru, např. 100 ve 2. třídě – nad ni žádná možnost nesmí jít.
// opts.must (nepovinné) = "chytáky", které mezi možnostmi být musí (typické chyby dětí).
LO.numberDistractors = function (rng, correct, opts = {}) {
  const min = opts.min ?? 0, max = opts.max ?? Infinity;
  const ok = x => Number.isInteger(x) && x >= min && x <= max && x !== correct;
  const must = [...new Set((opts.must || []).filter(ok))].slice(0, 7);
  const mb = must.filter(x => x < correct).length, ma = must.length - mb;
  const canBelow = Math.max(0, Math.min(7, correct - min)), canAbove = Math.max(0, Math.min(7, max - correct));
  let lo = Math.min(canBelow, Math.max(0, 7 - canAbove)), hi = canBelow;
  // počet menších možností zvolit tak, aby se vešly všechny povinné chytáky
  const lo2 = Math.max(lo, mb), hi2 = Math.min(hi, 7 - ma);
  if (lo2 <= hi2) { lo = lo2; hi = hi2; }
  const below = rng.int(lo, hi);
  const extras = [...must, ...(opts.extra || []).filter(ok)];
  const side = (sign, k) => {
    const out = [], seen = new Set();
    const add = x => { if (out.length < k && !seen.has(x)) { seen.add(x); out.push(x); } };
    extras.filter(x => (x - correct) * sign > 0).forEach(add);
    for (let d = 1; out.length < k; d++) { const x = correct + sign * d; if (x < min || x > max) break; add(x); }
    return out;
  };
  return [...side(-1, below), ...side(1, 7 - below)].map(LO.numOpt);
};

// Z úlohy se správnou odpovědí a rušivými možnostmi udělá úlohu s 8 možnostmi.
LO.finalize = function (rng, t) {
  const seen = new Set([t.correct.key]);
  const picked = [];
  for (const d of t.distractors) {
    if (picked.length >= 7) break;
    if (seen.has(d.key)) continue;
    seen.add(d.key); picked.push(d);
  }
  if (picked.length < 7) throw new Error('málo možností');
  let all = [t.correct, ...picked];
  all = t.sortNumeric ? all.sort((a, b) => a.sort - b.sort) : rng.shuffle(all);
  return {
    prompt: t.prompt,
    stimulus: t.stimulus || '',
    options: all.map(o => o.html),
    answer: all.indexOf(t.correct),
    explanation: t.explanation,
    optKind: t.optKind || 'fig',
  };
};
