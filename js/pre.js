'use strict';
// Modul "Předškoláci" (5–6 let, před nástupem do 1. třídy).
// Typy úloh podle MŠMT "Desatero pro rodiče dětí předškolního věku" (MSMT-9482/2012-22):
//  6 – počty do 5 (10), porovnání dvou souborů, tvary, třídění, vztahy, pojmy nahoře/dole, dříve/později, velký/malý, těžký/lehký
//  5 – zrakové a sluchové rozlišování (stejné/rozdílné, figura–pozadí, slabiky, složení slova ze slabik, hlásky, symboly, "co chybí")
//  4 – pravolevá orientace, 7 – záměrná paměť, 10 – poznatky o světě.
// Dítě ještě nečte: vše je obrázkové, zadání se čte nahlas, 3 (lehčí) nebo 4 (těžší) možnosti.
(function () {
  const P = LO.pre = {};
  P.TOPICS = {
    pocty: { name: 'Počítání a čísla', icon: '🔢' },
    tvary: { name: 'Tvary, vzory a velikost', icon: '🔷' },
    zrak: { name: 'Pozorné oči', icon: '👀' },
    sluch: { name: 'Bystré ouško', icon: '👂' },
    mysleni: { name: 'Přemýšlení a paměť', icon: '🧠' },
    svet: { name: 'Svět kolem nás', icon: '🌍' },
  };
  P.LEVELS = { 1: { name: 'Lehčí', sub: 'do 5, 3 obrázky' }, 2: { name: 'Těžší', sub: 'do 10, 4 obrázky' } };

  // [emoji, jméno, kategorie, slabiky ('-' = hranice; null = nejednoznačné, do slabikových úloh nepatří)]
  const PLURAL = new Set(['třešně', 'hrozny', 'kalhoty', 'ponožky', 'šaty', 'boty', 'housle']); // "to jsou …"
  const OBJ = [
    ['🐶', 'pes', 'zvíře', 'pes'], ['🐱', 'kočka', 'zvíře', 'koč-ka'], ['🐭', 'myš', 'zvíře', 'myš'], ['🐰', 'zajíc', 'zvíře', 'za-jíc'],
    ['🐻', 'medvěd', 'zvíře', 'med-věd'], ['🐸', 'žába', 'zvíře', 'žá-ba'], ['🐟', 'ryba', 'zvíře', 'ry-ba'], ['🦉', 'sova', 'zvíře', 'so-va'],
    ['🐐', 'koza', 'zvíře', 'ko-za'], ['🐒', 'opice', 'zvíře', 'o-pi-ce'], ['🦜', 'papoušek', 'zvíře', 'pa-pou-šek'], ['🐊', 'krokodýl', 'zvíře', 'kro-ko-dýl'],
    ['🐞', 'beruška', 'zvíře', 'be-ruš-ka'], ['🦋', 'motýl', 'zvíře', 'mo-týl'], ['🐌', 'šnek', 'zvíře', 'šnek'], ['🐘', 'slon', 'zvíře', 'slon'],
    ['🐄', 'kráva', 'zvíře', 'krá-va'], ['🐔', 'slepice', 'zvíře', 'sle-pi-ce'], ['🦆', 'kachna', 'zvíře', 'kach-na'], ['🐷', 'prasátko', 'zvíře', 'pra-sát-ko'],
    ['🍐', 'hruška', 'ovoce', 'hruš-ka'], ['🍌', 'banán', 'ovoce', 'ba-nán'], ['🍓', 'jahoda', 'ovoce', 'ja-ho-da'], ['🍋', 'citron', 'ovoce', 'ci-tron'],
    ['🍒', 'třešně', 'ovoce', 'třeš-ně'], ['🍉', 'meloun', 'ovoce', 'me-loun'], ['🍎', 'jablko', 'ovoce', null], ['🍇', 'hrozny', 'ovoce', 'hroz-ny'],
    ['🥕', 'mrkev', 'zelenina', 'mr-kev'], ['🥒', 'okurka', 'zelenina', 'o-kur-ka'], ['🌽', 'kukuřice', 'zelenina', 'ku-ku-ři-ce'], ['🧅', 'cibule', 'zelenina', 'ci-bu-le'],
    ['🥔', 'brambora', 'zelenina', 'bram-bo-ra'],
    ['🚗', 'auto', 'doprava', 'au-to'], ['🚲', 'kolo', 'doprava', 'ko-lo'], ['🚌', 'autobus', 'doprava', 'au-to-bus'], ['🚂', 'vlak', 'doprava', 'vlak'],
    ['✈️', 'letadlo', 'doprava', 'le-tad-lo'], ['🚀', 'raketa', null, 'ra-ke-ta'], ['🛴', 'koloběžka', 'doprava', 'ko-lo-běž-ka'], ['⛵', 'loďka', 'doprava', 'loď-ka'],
    ['🚜', 'traktor', 'doprava', 'trak-tor'],
    ['👕', 'tričko', 'oblečení', 'trič-ko'], ['👖', 'kalhoty', 'oblečení', 'kal-ho-ty'], ['🧦', 'ponožky', 'oblečení', 'po-nož-ky'], ['🧢', 'čepice', 'oblečení', 'če-pi-ce'],
    ['👗', 'šaty', 'oblečení', 'ša-ty'], ['🧤', 'rukavice', 'oblečení', 'ru-ka-vi-ce'], ['👟', 'boty', 'oblečení', 'bo-ty'], ['🧣', 'šála', 'oblečení', 'šá-la'],
    ['🎸', 'kytara', 'nástroj', 'ky-ta-ra'], ['🥁', 'buben', 'nástroj', 'bu-ben'], ['🎺', 'trumpeta', 'nástroj', 'trum-pe-ta'], ['🎻', 'housle', 'nástroj', 'hous-le'],
    ['🎹', 'klavír', 'nástroj', 'kla-vír'],
    ['🌷', 'tulipán', 'květina', 'tu-li-pán'], ['🌻', 'slunečnice', 'květina', 'slu-neč-ni-ce'], ['🌹', 'růže', 'květina', 'rů-že'],
    ['🏠', 'dům', null, 'dům'], ['☀️', 'slunce', null, 'slun-ce'], ['⭐', 'hvězda', null, 'hvěz-da'], ['🌙', 'měsíc', null, 'mě-síc'],
    ['📺', 'televize', null, 'te-le-vi-ze'], ['⏰', 'budík', null, 'bu-dík'], ['🎁', 'dárek', null, 'dá-rek'], ['🎈', 'balonek', null, 'ba-lo-nek'],
    ['🔑', 'klíč', null, 'klíč'], ['⚽', 'míč', null, 'míč'], ['🍦', 'zmrzlina', null, 'zmrz-li-na'], ['🧀', 'sýr', null, 'sýr'],
    ['🎂', 'dort', null, 'dort'], ['🥚', 'vajíčko', null, 'va-jíč-ko'], ['🌳', 'strom', null, 'strom'], ['📱', 'mobil', null, 'mo-bil'],
  ].map(([e, n, cat, syl]) => ({ e, n, cat, syl, sylN: syl ? syl.split('-').length : 0, first: n.startsWith('ch') ? 'ch' : n[0], pl: PLURAL.has(n) }));
  P.OBJ = OBJ;
  const byCat = c => OBJ.filter(o => o.cat === c);
  const em = (o, cls = '') => `<span class="pe ${cls}">${o.e}</span>`;
  const optE = o => ({ key: o.e, html: em(o), say: o.n });
  const COUNTABLE = ['🍎', '⭐', '🎈', '🐞', '🍓', '⚽', '🐟', '🌷', '🚗', '🦆'].map(e => OBJ.find(o => o.e === e));

  // ---------------------------------------------------------------- typy úloh
  const T = P.TYPES = [];
  const typ = d => T.push(d);
  const nOpt = L => L === 1 ? 3 : 4;
  const finish = (r, t) => { // t: correct (opt), others (opts), say, prompt, stim, ...
    const seen = new Set([t.correct.key]), others = [];
    for (const o of t.others) { if (others.length >= t.n - 1) break; if (!seen.has(o.key)) { seen.add(o.key); others.push(o); } }
    if (others.length < t.n - 1) throw new Error('málo možností');
    const opts = t.keepOrder ? [t.correct, ...others].sort((a, b) => a.sort - b.sort) : r.shuffle([t.correct, ...others]);
    return { say: t.say, prompt: t.prompt || t.say, stim: t.stim || '', options: opts, answer: opts.indexOf(t.correct), praise: t.praise || '', memory: t.memory || null, optClass: t.optClass || '' };
  };
  const scatter = (r, o, n) => { // n obrázků volně rozházených v mřížce
    const slots = r.sample([...Array(12).keys()], n);
    return `<div class="pscatter">${[...Array(12).keys()].map(i => `<span class="pcell">${slots.includes(i) ? em(o) : ''}</span>`).join('')}</div>`;
  };
  // k sousedních čísel kolem n (v rozsahu lo..hi), náhodně rozdělených pod a nad – správná odpověď tak není pořád uprostřed
  const near = (r, n, lo, hi, k) => {
    const below = [], above = [];
    for (let x = n - 1; x >= lo && below.length < k; x--) below.push(x);
    for (let x = n + 1; x <= hi && above.length < k; x++) above.push(x);
    const kb = r.int(Math.max(0, k - above.length), Math.min(k, below.length));
    return [...below.slice(0, kb), ...above.slice(0, k - kb)];
  };
  const kus = k => k === 1 ? 'je jeden' : k <= 4 ? `jsou ${k}` : `je jich ${k}`; // "vlevo jsou 3, vpravo je jich 5"
  const digit = (d, dots) => ({ key: 'd' + d, sort: d, html: `<span class="pd">${d}</span>${dots ? `<span class="pdots">${'●'.repeat(d)}</span>` : ''}`, say: String(d) });

  // ======================= POČÍTÁNÍ A ČÍSLA
  typ({
    id: 'pocet', topic: 'pocty', name: 'Kolik jich je?',
    make(r, L) {
      const o = r.pick(COUNTABLE), max = L === 1 ? 5 : 10, n = r.int(L === 1 ? 1 : 4, max);
      return finish(r, { n: nOpt(L), say: 'Spočítej obrázky. Kolik jich je?', stim: scatter(r, o, n), correct: digit(n, L === 1), others: near(r, n, 1, max, nOpt(L) - 1).map(x => digit(x, L === 1)), keepOrder: true, praise: n === 1 ? 'Ano, je tam jen jeden obrázek.' : n <= 4 ? `Ano, jsou tam ${n} obrázky.` : `Ano, je tam ${n} obrázků.` });
    },
  });
  typ({
    id: 'vic', topic: 'pocty', name: 'Kde je víc?',
    make(r, L) {
      const o = r.pick(COUNTABLE), max = L === 1 ? 5 : 8;
      if (L === 2 && r.chance(0.5)) { // o kolik víc?
        const a = r.int(1, max - 1), b = r.int(a + 1, Math.min(max, a + 4)), d = b - a;
        // dvě řady pod sebou, zarovnané zleva – dítě může obrázky spárovat a spočítat, co přebývá
        const row = k => `<div class="pbox prowbox">${em(o).repeat(k)}</div>`;
        const others = [1, 2, 3, 4, 5].filter(x => x !== d).map(x => digit(x, true));
        return finish(r, { n: 4, say: 'Kolik je jich dole navíc?', stim: `<div class="ptwo prows">${row(a)}${row(b)}</div>`, correct: digit(d, true), others, keepOrder: true, praise: `Ano, dole ${d === 1 ? 'je jeden' : `jsou ${d}`} navíc.` });
      }
      const more = r.chance(0.6), a = r.int(1, max - 1); let b = r.int(1, max); if (b === a) b = a === max ? a - 1 : a + 1;
      const box = (k, side) => ({ key: side, html: `<div class="pbox">${em(o).repeat(k)}</div>`, say: side === 'L' ? 'vlevo' : 'vpravo' });
      const L1 = box(a, 'L'), R1 = box(b, 'R');
      const correct = (more ? a > b : a < b) ? L1 : R1;
      const say = more ? 'Kde je víc obrázků?' : 'Kde je méně obrázků?';
      // dvě krabičky vždy v pořadí vlevo / vpravo
      return { say, prompt: say, stim: '', options: [L1, R1], answer: correct === L1 ? 0 : 1, praise: `Vlevo ${kus(a)}, vpravo ${kus(b)}.`, memory: null, optClass: 'pwide', counts: [a, b] };
    },
  });
  typ({
    id: 'cislice', topic: 'pocty', name: 'Najdi číslo',
    make(r, L) {
      const max = L === 1 ? 5 : 10, n = r.int(1, max);
      const others = r.shuffle([...Array(max).keys()].map(x => x + 1).filter(x => x !== n)).map(x => digit(x, false));
      return finish(r, { n: nOpt(L), say: `Najdi číslo ${n}.`, correct: digit(n, false), others, keepOrder: true });
    },
  });
  // ======================= TVARY, VZORY A VELIKOST
  const SHAPES = { circle: 'kruh', square: 'čtverec', triangle: 'trojúhelník', rect: 'obdélník' };
  const shapeSvg = (k, col, rot = 0) => {
    const c = LO.draw.COLORS[col];
    if (k === 'rect') return `<svg class="psvg" viewBox="0 0 100 100"><rect x="8" y="28" width="84" height="44" rx="3" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="2" transform="rotate(${rot} 50 50)"/></svg>`;
    return `<svg class="psvg" viewBox="0 0 100 100">${LO.draw.shape(k, 50, 52, 40, { color: col, rot })}</svg>`;
  };
  typ({
    id: 'tvary', topic: 'tvary', name: 'Najdi tvar',
    make(r, L) {
      const pool = L === 1 ? ['circle', 'square', 'triangle'] : ['circle', 'square', 'triangle', 'rect'];
      const target = r.pick(pool), cols = r.shuffle(['red', 'blue', 'green', 'yellow', 'purple']);
      const opt = (k, i) => ({ key: k, html: shapeSvg(k, cols[i], L === 2 && k !== 'circle' ? r.pick([0, 15, 30]) : 0), say: SHAPES[k] });
      const others = pool.filter(k => k !== target).map((k, i) => opt(k, i + 1));
      return finish(r, { n: nOpt(L), say: `Najdi ${SHAPES[target]}.`, correct: opt(target, 0), others });
    },
  });
  typ({
    id: 'vzor', topic: 'tvary', name: 'Co bude dál?',
    make(r, L) {
      const pat = r.pick(L === 1 ? ['AB', 'AB', 'AAB'] : ['ABC', 'AAB', 'ABB', 'AB']);
      const items = r.sample(OBJ.filter(o => ['ovoce', 'zvíře', 'doprava'].includes(o.cat)), pat.includes('C') ? 3 : 2);
      const at = i => items['ABC'.indexOf(pat[i % pat.length])];
      const shown = L === 1 ? 5 : 6, seq = [...Array(shown).keys()].map(at), ans = at(shown);
      const extra = r.sample(OBJ.filter(o => !items.includes(o) && o.cat), 3);
      return finish(r, {
        n: nOpt(L), say: 'Co bude dál?', stim: `<div class="prow">${seq.map(o => em(o)).join('')}<span class="pq">?</span></div>`,
        correct: optE(ans), others: [...items.filter(o => o !== ans).map(optE), ...extra.map(optE)],
      });
    },
  });
  typ({
    id: 'velikost', topic: 'tvary', name: 'Největší a nejmenší',
    make(r, L) {
      const o = r.pick(OBJ.filter(x => x.cat === 'zvíře' || x.cat === 'ovoce')), sizes = L === 1 ? [34, 56, 84] : [30, 46, 64, 86], big = r.chance(0.5);
      const opts = r.shuffle(sizes).map(s => ({ key: 's' + s, html: `<span class="pe" style="font-size:${s}px">${o.e}</span>`, say: o.n, s }));
      const target = opts.reduce((a, b) => (big ? b.s > a.s : b.s < a.s) ? b : a);
      const t = finish(r, { n: sizes.length, say: big ? 'Ukaž největší obrázek.' : 'Ukaž nejmenší obrázek.', correct: target, others: opts.filter(x => x !== target) });
      t.options = opts; t.answer = opts.indexOf(target); return t;
    },
  });
  // ======================= POZORNÉ OČI
  typ({
    id: 'stejne', topic: 'zrak', name: 'Najdi stejný obrázek',
    make(r, L) {
      const cols = r.sample(['red', 'blue', 'green', 'yellow'], L === 1 ? 2 : 3), N = 4;
      const pat = [...Array(N)].map(() => r.pick(cols));
      if (new Set(pat).size < 2) pat[r.int(0, N - 1)] = cols.find(c => c !== pat[0]);
      const grid = p => `<svg class="psvg" viewBox="0 0 100 100">${p.map((c, i) => `<rect x="${10 + (i % 2) * 41}" y="${10 + Math.floor(i / 2) * 41}" width="38" height="38" rx="5" fill="${LO.draw.COLORS[c]}" stroke="#455a64" stroke-width="2"/>`).join('')}</svg>`;
      const key = p => p.join(',');
      const variants = [];
      for (let i = 0; i < N; i++) for (const c of cols) if (c !== pat[i]) { const v = pat.slice(); v[i] = c; variants.push(v); }
      variants.push(pat.slice().reverse(), [pat[2], pat[3], pat[0], pat[1]]);
      const opt = p => ({ key: key(p), html: grid(p), say: '' });
      return finish(r, { n: nOpt(L), say: 'Najdi obrázek, který je úplně stejný jako ten nahoře.', stim: `<div class="ptarget">${grid(pat)}</div>`, correct: opt(pat), others: r.shuffle(variants).map(opt) });
    },
  });
  const FACE = new Set(['🐶', '🐱', '🐭', '🐰', '🐻', '🐷', '🐸']);
  typ({
    id: 'stin', topic: 'zrak', name: 'Čí je to stín?',
    make(r, L) {
      // jen celá zvířata – stíny "hlaviček" 🐷 🐻 🐸 🐶 🐱 🐭 🐰 vypadají skoro stejně
      const cat = r.pick(['zvíře', 'doprava', 'ovoce']), pool = byCat(cat).filter(x => !FACE.has(x.e)), o = r.pick(pool);
      return finish(r, { n: nOpt(L), say: 'Čí je to stín?', stim: `<div class="ptarget">${em(o, 'pshadow')}</div>`, correct: optE(o), others: r.shuffle(pool.filter(x => x !== o)).map(optE), praise: `Ano, to ${o.pl ? 'jsou' : 'je'} ${o.n}.` });
    },
  });
  typ({
    id: 'prostor', topic: 'zrak', name: 'Nahoře, dole, vlevo, vpravo',
    make(r, L) {
      const items = r.sample(OBJ.filter(o => o.cat === 'zvíře' || o.cat === 'ovoce' || o.cat === 'doprava'), L === 1 ? 3 : 4);
      if (L === 1) {
        const vert = r.chance(0.5), pos = r.int(0, 2);
        const words = vert ? ['nahoře', 'uprostřed', 'dole'] : ['vlevo', 'uprostřed', 'vpravo'];
        const stim = `<div class="${vert ? 'pshelf' : 'prow3'}">${items.map(o => `<span class="pslot">${em(o)}</span>`).join('')}</div>`;
        return finish(r, { n: 3, say: `Co je ${words[pos]}?`, stim, correct: optE(items[pos]), others: items.filter((_, i) => i !== pos).map(optE) });
      }
      const pos = r.int(0, 3), words = ['vlevo nahoře', 'vpravo nahoře', 'vlevo dole', 'vpravo dole'];
      const stim = `<div class="pgrid2">${items.map(o => `<span class="pslot">${em(o)}</span>`).join('')}</div>`;
      return finish(r, { n: 4, say: `Co je ${words[pos]}?`, stim, correct: optE(items[pos]), others: items.filter((_, i) => i !== pos).map(optE) });
    },
  });
  // ======================= BYSTRÉ OUŠKO
  const SYL = OBJ.filter(o => o.syl);
  // obrázky, které dítě často pojmenuje jinak a s jinou první hláskou (🐰 králík, 🐔 kuře, 🚂 mašinka, ⚽ balón, 🌷 kytka, 👖 džíny…)
  const AMBIG = new Set(['zajíc', 'hrozny', 'čepice', 'boty', 'budík', 'beruška', 'loďka', 'klavír', 'sova', 'medvěd', 'prasátko', 'balonek',
    'slepice', 'vlak', 'míč', 'kalhoty', 'dárek', 'tulipán', 'slunečnice', 'růže', 'krokodýl', 'cibule', 'housle', 'třešně', 'šála']);
  P.AMBIG = AMBIG;
  const claps = n => ({ key: 'c' + n, sort: n, html: `<span class="pclap">${'👏'.repeat(n)}</span>`, say: String(n) });
  typ({
    id: 'slabiky', topic: 'sluch', name: 'Vytleskej slovo',
    make(r, L) {
      const max = L === 1 ? 3 : 4, k = r.int(1, max), o = r.pick(SYL.filter(x => x.sylN === k));
      const others = [1, 2, 3, 4].filter(x => x <= max && x !== o.sylN).map(claps);
      return finish(r, {
        n: max, say: `Vytleskáme si slovo: ${o.n}. Kolikrát jsme tleskli?`, prompt: `Vytleskej slovo: ${o.n.toUpperCase()}`, stim: `<div class="ptarget">${em(o)}</div>`,
        correct: claps(o.sylN), others, keepOrder: true, praise: `Ano, ${['', 'jednou', 'dvakrát', 'třikrát', 'čtyřikrát'][o.sylN]}: ${o.syl.split('-').join(' – ')}.`,
      });
    },
  });
  typ({
    id: 'slozit', topic: 'sluch', name: 'Slož slovo ze slabik',
    make(r, L) {
      const ok = SYL.filter(x => !AMBIG.has(x.n) && x.syl.split('-').every(p => /[aeiouyáéíóúůýě]/.test(p)));
      const o = r.pick(ok.filter(x => x.sylN >= 2 && x.sylN <= (L === 1 ? 3 : 4)));
      const parts = o.syl.split('-');
      return finish(r, {
        n: nOpt(L), say: `Poslouchej: ${parts.join(', ')}. Co je to?`, prompt: `Poslouchej: ${parts.join(' – ')}`,
        correct: optE(o), others: r.shuffle(OBJ.filter(x => x !== o && x.first !== o.first && !AMBIG.has(x.n))).map(optE), praise: `Ano, ${o.n}.`,
      });
    },
  });
  typ({
    id: 'hlaska', topic: 'sluch', name: 'Stejná první hláska',
    make(r, L) {
      // obrázky v možnostech se nečtou – nesmí jít pojmenovat jinak s jinou první hláskou (🐰 zajíc/králík, 🧢 čepice/kšiltovka…)
      const ok = OBJ.filter(o => o.first !== 'ch' && !/^[aeiouyáéíóúůý]/.test(o.n) && !AMBIG.has(o.n));
      const target = r.pick(ok.filter(o => ok.some(x => x !== o && x.first === o.first))), match = ok.filter(o => o !== target && o.first === target.first);
      const ans = r.pick(match);
      return finish(r, {
        n: nOpt(L), say: `Který obrázek začíná stejně jako ${target.n}?`, prompt: `Co začíná stejně jako: ${target.n.toUpperCase()}`,
        stim: `<div class="ptarget">${em(target)}</div>`, correct: optE(ans), others: r.shuffle(ok.filter(o => o.first !== target.first)).map(optE),
        praise: `Ano, ${target.n} i ${ans.n} začínají stejně.`,
      });
    },
  });
  // ======================= PŘEMÝŠLENÍ A PAMĚŤ
  const FAR = { 'zvíře': ['doprava', 'oblečení', 'nástroj'], 'ovoce': ['doprava', 'oblečení', 'zvíře'], 'zelenina': ['doprava', 'oblečení', 'nástroj'], 'doprava': ['zvíře', 'ovoce', 'oblečení'], 'oblečení': ['zvíře', 'ovoce', 'doprava'], 'nástroj': ['zvíře', 'ovoce', 'oblečení'] };
  typ({
    id: 'nepatri', topic: 'mysleni', name: 'Co sem nepatří?',
    make(r, L) {
      const main = r.pick(Object.keys(FAR)), oddCat = L === 1 ? r.pick(FAR[main]) : r.pick(main === 'ovoce' ? ['zelenina'] : main === 'zelenina' ? ['ovoce'] : FAR[main]);
      // vždy 3 stejné + 1 jiný: ze dvou obrázků by šla vymyslet i jiná skupina (létá, plave, je červený…)
      const same = r.sample(byCat(main), 3), odd = r.pick(byCat(oddCat));
      const NAMES = { 'zvíře': 'Ostatní jsou zvířata', 'ovoce': 'Všechno ostatní je ovoce', 'zelenina': 'Všechno ostatní je zelenina', 'doprava': 'Na všem ostatním se dá jet', 'oblečení': 'Všechno ostatní je oblečení', 'nástroj': 'Na všechno ostatní se hraje' };
      const t = finish(r, { n: 4, say: 'Co sem nepatří?', correct: optE(odd), others: same.map(optE), praise: `Ano. ${NAMES[main]}.` });
      t.oddCat = oddCat; t.mainCat = main; return t;
    },
  });
  const PAIRS = [ // [A, B, skupina] – rušivé možnosti se berou z jiné skupiny, aby nebyly obhajitelné
    ['🐝', '🍯', 'zv'], ['🐄', '🥛', 'zv'], ['🐔', '🥚', 'zv'], ['🐶', '🦴', 'zv'], ['🐰', '🥕', 'zv'], ['🐒', '🍌', 'zv'], ['🐭', '🧀', 'zv'],
    ['🔑', '🔒', 'vec'], ['⚽', '🥅', 'vec'], ['☂️', '🌧️', 'vec'], ['⛄', '❄️', 'vec'], ['✉️', '📮', 'vec'], ['🧦', '👟', 'vec'], ['🖌️', '🎨', 'vec'], ['🎒', '📚', 'vec'],
    ['🎂', '🕯️', 'jidlo'], ['🍝', '🍴', 'jidlo'],
  ];
  // k dortu nebo k jídlu nesmí jako "špatná" možnost přijít jídlo (vajíčko, mléko i med do dortu patří)
  const PAIR_FOE = { zv: ['vec', 'jidlo'], vec: ['zv', 'jidlo'], jidlo: ['vec'] };
  typ({
    id: 'ksobe', topic: 'mysleni', name: 'Co k sobě patří?',
    make(r, L) {
      const [a, b, gr] = r.pick(PAIRS);
      const opt = e => ({ key: e, html: `<span class="pe">${e}</span>`, say: '' });
      return finish(r, { n: nOpt(L), say: 'Co k tomu patří?', stim: `<div class="ptarget"><span class="pe">${a}</span></div>`, correct: opt(b), others: r.shuffle(PAIRS.filter(p => PAIR_FOE[gr].includes(p[2]))).map(p => opt(p[1])) });
    },
  });
  // [kroky, vysvětlení, kolečko?] – rušivé možnosti jen z obyčejných věcí (NEUTRAL) a z kroku, který už byl vidět,
  // aby žádná nešla obhájit (po vajíčku slepice, po zimě kuřátko nebo klíček – to je taky jaro…)
  const SEQ = [
    [['🥚', '🐣', '🐔'], 'Nejdřív je vajíčko, pak kuřátko a nakonec slepice.'],
    [['🌱', '🌿', '🌳'], 'Nejdřív je malý klíček, pak rostlinka a nakonec strom.'],
    [['👶', '🧒', '👴'], 'Nejdřív je miminko, pak dítě a nakonec dědeček.'],
    [['🐛', '🦋'], 'Z housenky bude motýl.'],
    [['🌅', '☀️', '🌙'], 'Ráno slunce vychází, ve dne svítí a v noci svítí měsíc.', true],
    [['⛄', '🌷', '☀️', '🍂'], 'Po zimě přijde jaro, pak léto a potom podzim.', true],
    [['🌧️', '🌈'], 'Po dešti se někdy objeví duha.'],
    [['🌾', '🍞'], 'Z obilí se upeče chleba.'],
    [['🧊', '💧'], 'Když led roztaje, je z něj voda.'],
    [['🍳', '🍽️'], 'Nejdřív se jídlo uvaří, pak se jí.'],
  ];
  const NEUTRAL = ['🚗', '🎸', '🏠', '⚽', '🔑', '🧦', '🎁', '✏️', '🚲', '🥁', '🧸', '🎈'];
  typ({
    id: 'poradi', topic: 'mysleni', name: 'Co bude potom?',
    make(r, L) {
      const [s, expl, cyc] = r.pick(SEQ), k = r.int(1, s.length - 1); // ukážeme s[0..k-1], ptáme se na s[k]
      const opt = e => ({ key: e, html: `<span class="pe">${e}</span>`, say: '' });
      // u dne a ročních období se kolečko opakuje – už viděné kroky by šly obhájit, proto jen neutrální věci
      const seen = cyc ? [] : r.shuffle(s.slice(0, k)).slice(0, 1);
      const others = [...seen, ...r.shuffle(NEUTRAL)].map(opt);
      return finish(r, { n: nOpt(L), say: 'Co bude potom?', stim: `<div class="prow">${s.slice(0, k).map(e => `<span class="pe">${e}</span>`).join('<span class="parrow">→</span>')}<span class="parrow">→</span><span class="pq">?</span></div>`, correct: opt(s[k]), others, praise: expl });
    },
  });
  typ({
    id: 'zmizelo', topic: 'mysleni', name: 'Co zmizelo?',
    make(r, L) {
      const n = L === 1 ? 3 : 4, items = r.sample(OBJ.filter(o => o.cat), n), gone = r.int(0, n - 1);
      const extra = r.sample(OBJ.filter(o => o.cat && !items.includes(o)), 3);
      const t = finish(r, {
        n: nOpt(L), say: 'Co zmizelo?', stim: `<div class="prow">${items.map((o, i) => i === gone ? '<span class="pe pempty">❔</span>' : em(o)).join('')}</div>`,
        correct: optE(items[gone]), others: [...extra.map(optE), ...items.filter((_, i) => i !== gone).map(optE)], praise: `Ano, zmizel obrázek: ${items[gone].n}.`,
      });
      t.memory = { say: 'Dívej se pozorně a zapamatuj si obrázky. Až si je zapamatuješ, ťukni na zelené tlačítko s palečkem.', stim: `<div class="prow">${items.map(o => em(o)).join('')}</div>` };
      return t;
    },
  });
  // ======================= SVĚT KOLEM NÁS
  const WORLD = [ // [otázka, správně, [ostatní]]
    ['Kdy padá sníh?', '⛄', ['🌷', '☀️', '🍂']], ['Co patří k podzimu?', '🍂', ['⛄', '🌷', '☀️']], ['Kdy kvetou první kytičky?', '🌷', ['⛄', '🍂', '☀️']], ['Kdy se koupeme venku?', '☀️', ['⛄', '🍂', '🌷']],
    ['Kdo žije ve vodě?', '🐟', ['🐶', '🐔', '🐄']], ['Kdo umí létat?', '🦉', ['🐌', '🐸', '🐄']], ['Co roste na stromě?', '🍎', ['🥕', '🥔', '🧅']],
    ['Co jezdí po kolejích?', '🚂', ['🚗', '🚲', '⛵']], ['Co je nejtěžší?', '🐘', ['🐭', '🐱', '🐞']], ['Co je nejlehčí?', '🎈', ['🐘', '🚗', '🎹']],
    ['Co potřebuješ, když prší?', '☂️', ['🕶️', '⚽', '🎈']], ['Co svítí v noci na obloze?', '🌙', ['☀️', '🌈', '🌷']], ['Co plave po vodě?', '⛵', ['🚗', '🚂', '🚲']],
    ['Kdo dává mléko?', '🐄', ['🐔', '🐟', '🐝']], ['Co si obuješ na nohy?', '👟', ['🧢', '🧤', '🧣']], ['Co si dáš na hlavu?', '🧢', ['👟', '🧦', '👖']],
    ['Kdo dělá med?', '🐝', ['🐞', '🐌', '🐟']], ['Kdo kváká?', '🐸', ['🐶', '🐔', '🐄']], ['Kdo snáší vajíčka?', '🐔', ['🐄', '🐶', '🐱']], ['Kdo štěká?', '🐶', ['🐱', '🐄', '🐟']],
    ['Kdo má dlouhý chobot?', '🐘', ['🐄', '🐐', '🐒']], ['Kdo nosí na zádech domeček?', '🐌', ['🐞', '🐟', '🐭']], ['Co roste v zemi na zahrádce?', '🥕', ['🍎', '🍌', '🍒']],
    ['Co si oblékneš na ruce, když je zima?', '🧤', ['🕶️', '🧢', '🧦']], ['Co jezdí po silnici?', '🚗', ['⛵', '🚂', '✈️']], ['Co létá vysoko na nebi?', '✈️', ['🚗', '🚂', '🚲']],
    ['Co je studené?', '🍦', ['🔥', '☀️', '☕']], ['Co je horké?', '🔥', ['🍦', '⛄', '❄️']], ['Na co se hraje?', '🎸', ['🔑', '🧦', '🥕']],
    ['Co ukazuje, kolik je hodin?', '⏰', ['🎈', '🧦', '🍎']], ['Co svítí ve dne na obloze?', '☀️', ['🌙', '⭐', '🌧️']],
  ];
  typ({
    id: 'svet', topic: 'svet', name: 'Co víš o světě?',
    make(r, L) {
      const [q, a, o] = r.pick(WORLD);
      const opt = e => ({ key: e, html: `<span class="pe">${e}</span>`, say: '' });
      return finish(r, { n: nOpt(L), say: q, correct: opt(a), others: r.shuffle(o).map(opt) });
    },
  });

  // ---------------------------------------------------------------- tvorba úlohy
  // cfg: { level: 1|2, topics: [...], typeId? }
  P.make = function (cfg, seed) {
    let pool = T.filter(t => cfg.typeId ? t.id === cfg.typeId : !cfg.topics || cfg.topics.includes(t.topic));
    if (!pool.length) pool = T.slice();
    for (let i = 0; i < 60; i++) {
      const s = (seed + i * 7919) >>> 0, r = new LO.Rng(s), tp = r.pick(pool);
      let t;
      try { t = tp.make(r, cfg.level); } catch (e) { continue; }
      if (!t) continue;
      return Object.assign(t, { kind: 'pre', seed: s, type: tp.id, typeName: tp.name, topic: tp.topic, level: cfg.level });
    }
    throw new Error('předškoláci: nepodařilo se vytvořit úlohu');
  };
})();
