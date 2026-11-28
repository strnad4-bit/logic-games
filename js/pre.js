'use strict';
// Modul "Předškoláci" (5–6 let, před nástupem do 1. třídy).
// Typy úloh podle MŠMT "Desatero pro rodiče dětí předškolního věku" (MSMT-9482/2012-22):
//  6 – počty do 5 (10), porovnání dvou souborů, tvary, třídění, vztahy, pojmy nahoře/dole, dříve/později, velký/malý, těžký/lehký
//  5 – zrakové a sluchové rozlišování (stejné/rozdílné, figura–pozadí, slabiky, složení slova ze slabik, hlásky, symboly, "co chybí")
//  4 – pravolevá orientace, 7 – záměrná paměť, 10 – poznatky o světě.
// Dítě ještě nečte: vše je obrázkové, zadání se čte nahlas, 3 (lehčí) nebo 4 (těžší) možnosti.
// Úroveň 3 "Nejtěžší": šikovní předškoláci a začátek 1. třídy – úlohy jako u zápisu / přijímacího pohovoru
// (rohy obrázku, levá a pravá ruka, prsty, kostky, zvířata podle místa, paměť, hlásky, obdélník, zrcadlo, skládání).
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
  P.LEVELS = { 1: { name: 'Lehčí', sub: 'do 5, 3 obrázky' }, 2: { name: 'Těžší', sub: 'do 10, 4 obrázky' }, 3: { name: 'Nejtěžší', sub: 'jako u zápisu a v 1. třídě' } };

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
  // zvířata podle toho, kde žijí (jen jednoznačná: kachna, žába, krokodýl, želva sem nepatří)
  const HAB = {
    statek: [['🐄', 'kráva'], ['🐷', 'prase'], ['🐴', 'kůň'], ['🐑', 'ovce'], ['🐐', 'koza'], ['🐔', 'slepice']],
    voda: [['🐟', 'ryba'], ['🐳', 'velryba'], ['🐙', 'chobotnice'], ['🦀', 'krab'], ['🐬', 'delfín']],
    les: [['🦊', 'liška'], ['🦌', 'jelen'], ['🦔', 'ježek'], ['🐿️', 'veverka'], ['🦉', 'sova']],
    exot: [['🦁', 'lev'], ['🦒', 'žirafa'], ['🦓', 'zebra'], ['🦘', 'klokan'], ['🐘', 'slon']],
  };
  const HAB_WHERE = { statek: 'na statku', voda: 've vodě', les: 'v lese' };
  const HAB_FOE = { statek: ['les', 'exot'], voda: ['statek', 'les', 'exot'], les: ['statek', 'exot'] };
  const HAB_HOME = { statek: 'na statku', voda: 've vodě', les: 'v lese', exot: 'v teplých krajích' };
  // ježek chodí i na zahrady u statku, lev a slon žijí i v pralese – jako "tady nežije" by šly obhájit
  const FOE_NOT = { statek: ['🦔'], les: ['🦁', '🐘'], voda: [] };
  const foesOf = where => HAB_FOE[where].flatMap(k => HAB[k]).filter(a => !FOE_NOT[where].includes(a[0]));
  const BIRD = ['🐔', '🦉']; // jediný pták mezi "stejnými" by byl druhá správná odpověď ("je to pták")
  P.HAB = HAB;
  P.habOf = e => Object.keys(HAB).find(k => HAB[k].some(x => x[0] === e));
  const ANIM = [['🦁', 'lev'], ['🐟', 'ryba'], ['🐷', 'prase'], ['🐴', 'kůň'], ['🐶', 'pes'], ['🐘', 'slon'], ['🦘', 'klokan'], ['🐱', 'kočka'], ['🐭', 'myš'],
    ['🦒', 'žirafa'], ['🦓', 'zebra'], ['🦊', 'liška'], ['🐑', 'ovce'], ['🐄', 'kráva'], ['🐐', 'koza'], ['🐸', 'žába'], ['🦉', 'sova'], ['🐍', 'had'], ['🦀', 'krab']].map(([e, n]) => ({ e, n }));
  P.ANIM = ANIM;
  const optA = a => ({ key: a.e || a[0], html: `<span class="pe">${a.e || a[0]}</span>`, say: a.n || a[1] });
  const COUNTABLE = ['🍎', '⭐', '🎈', '🐞', '🍓', '⚽', '🐟', '🌷', '🚗', '🦆'].map(e => OBJ.find(o => o.e === e));

  // ---------------------------------------------------------------- typy úloh
  const T = P.TYPES = [];
  const typ = d => T.push(d);
  const nOpt = L => L === 1 ? 3 : 4;
  const ORD = ['', 'první', 'druhé', 'třetí', 'čtvrté', 'páté', 'šesté'];
  const finish = (r, t) => { // t: correct (opt), others (opts), say, prompt, stim, ...
    const seen = new Set([t.correct.key]), others = [];
    for (const o of t.others) { if (others.length >= t.n - 1) break; if (!seen.has(o.key)) { seen.add(o.key); others.push(o); } }
    if (others.length < t.n - 1) throw new Error('málo možností');
    const opts = t.keepOrder ? [t.correct, ...others].sort((a, b) => a.sort - b.sort) : r.shuffle([t.correct, ...others]);
    return { say: t.say, prompt: t.prompt || t.say, stim: t.stim || '', options: opts, answer: opts.indexOf(t.correct), praise: t.praise || '', memory: t.memory || null, optClass: t.optClass || '' };
  };
  const scatter = (r, o, n, cells = 12) => { // n obrázků volně rozházených v mřížce (12 nebo 16 políček)
    const slots = r.sample([...Array(cells).keys()], n);
    return `<div class="pscatter ${cells === 16 ? 'p16' : ''}">${[...Array(cells).keys()].map(i => `<span class="pcell">${slots.includes(i) ? em(o) : ''}</span>`).join('')}</div>`;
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
      const o = r.pick(COUNTABLE), max = [0, 5, 10, 15][L], n = r.int([0, 1, 4, 7][L], max);
      return finish(r, { n: nOpt(L), say: 'Spočítej obrázky. Kolik jich je?', stim: scatter(r, o, n, L === 3 ? 16 : 12), correct: digit(n, L === 1), others: near(r, n, 1, max, nOpt(L) - 1).map(x => digit(x, L === 1)), keepOrder: true, praise: n === 1 ? 'Ano, je tam jen jeden obrázek.' : n <= 4 ? `Ano, jsou tam ${n} obrázky.` : `Ano, je tam ${n} obrázků.` });
    },
  });
  typ({
    id: 'vic', topic: 'pocty', name: 'Kde je víc?',
    make(r, L) {
      const o = r.pick(COUNTABLE), max = [0, 5, 8, 10][L];
      if (L === 3 && r.chance(0.5)) { // kde je jich stejně?
        const n = r.int(3, 8), others = r.shuffle([n - 2, n - 1, n + 1, n + 2].filter(x => x >= 1 && x <= 10)).slice(0, 2);
        const box = k => ({ key: 'b' + k, html: `<div class="pbox prowbox">${em(o).repeat(k)}</div>`, say: '' });
        const t = finish(r, { n: 3, say: 'Ve které řadě je stejně obrázků jako nahoře?', stim: `<div class="ptarget ptrow"><div class="pbox prowbox">${em(o).repeat(n)}</div></div>`, correct: box(n), others: others.map(box), optClass: 'pstack', praise: `Ano, v obou řadách ${n <= 4 ? `jsou ${n}` : `je jich ${n}`}.` });
        t.same = n; return t;
      }
      if (L === 3 || (L === 2 && r.chance(0.5))) { // o kolik víc?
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
      const big = L === 3 && r.chance(0.3), max = big ? 20 : [0, 5, 10, 10][L], n = L === 3 ? (big ? r.int(11, 20) : r.int(4, 10)) : r.int(1, max);
      const others = (L === 3 ? near(r, n, 1, max, 3) : r.shuffle([...Array(max).keys()].map(x => x + 1).filter(x => x !== n))).map(x => digit(x, false));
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
      if (L === 3) { // spočítej jeden tvar mezi ostatními
        const all = ['circle', 'square', 'triangle', 'rect'], target = r.pick(all), cnt = r.int(1, 5), total = r.int(Math.max(cnt + 3, 6), 9);
        // čtverec je taky obdélník – mezi obdélníky proto žádné čtverce
        const fill = all.filter(k => k !== target && !(target === 'rect' && k === 'square'));
        const kinds = r.shuffle([...Array(cnt).fill(target), ...[...Array(total - cnt)].map(() => r.pick(fill))]);
        const cols = ['red', 'blue', 'green', 'yellow', 'purple'];
        const cells = kinds.map(k => `<span class="pshape" data-k="${k}">${shapeSvg(k, r.pick(cols), k === 'circle' ? 0 : k === 'square' ? r.pick([0, 10]) : r.pick([0, 15, 30]))}</span>`).join('');
        const GEN = { circle: 'kruhů', square: 'čtverců', triangle: 'trojúhelníků', rect: 'obdélníků' };
        return finish(r, { n: 4, say: `Kolik je tu ${GEN[target]}?`, stim: `<div class="pshapes">${cells}</div>`, correct: digit(cnt, false), others: near(r, cnt, 1, 7, 3).map(x => digit(x, false)), keepOrder: true,
          praise: cnt === 1 ? 'Ano, je tu jen jeden.' : cnt <= 4 ? `Ano, jsou tu ${cnt}.` : `Ano, je jich tu ${cnt}.` });
      }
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
      const pat = r.pick([null, ['AB', 'AB', 'AAB'], ['ABC', 'AAB', 'ABB', 'AB'], ['ABCD', 'AABB', 'ABBC', 'ABAC', 'ABC']][L]);
      const items = r.sample(OBJ.filter(o => ['ovoce', 'zvíře', 'doprava'].includes(o.cat)), new Set(pat).size);
      const at = i => items['ABCD'.indexOf(pat[i % pat.length])];
      const shown = [0, 5, 6, 7][L], seq = [...Array(shown).keys()].map(at), ans = at(shown);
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
      if (L === 3) { // co je ve skutečnosti největší / nejmenší – obrázky jsou stejně velké
        const REAL = ['🐞', '🍓', '🔑', '🐭', '⚽', '🐱', '🐶', '🚲', '🐄', '🚗', '🐘', '🚌']; // seřazeno od nejmenšího
        let idx; for (let k = 0; k < 100; k++) { idx = r.sample([...REAL.keys()], 4).sort((a, b) => a - b); if (idx.every((x, i) => i === 0 || x - idx[i - 1] >= 2)) break; }
        const big = r.chance(0.5), ans = big ? idx[3] : idx[0], opt = i => ({ key: REAL[i], html: `<span class="pe">${REAL[i]}</span>`, say: '', rank: i });
        const t = finish(r, { n: 4, say: big ? 'Co je doopravdy největší?' : 'Co je doopravdy nejmenší?', correct: opt(ans), others: idx.filter(i => i !== ans).map(opt) });
        t.real = big ? 'max' : 'min'; return t;
      }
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
      const cols = r.sample(['red', 'blue', 'green', 'yellow'], L === 1 ? 2 : 3), side = L === 3 ? 3 : 2, N = side * side;
      const pat = [...Array(N)].map(() => r.pick(cols));
      if (new Set(pat).size < 2) pat[r.int(0, N - 1)] = cols.find(c => c !== pat[0]);
      const grid = p => colorGrid(p, side);
      const key = p => p.join(',');
      const variants = [];
      for (let i = 0; i < N; i++) for (const c of cols) if (c !== pat[i]) { const v = pat.slice(); v[i] = c; variants.push(v); }
      variants.push(pat.slice().reverse(), mirrorG(pat, side));
      const opt = p => ({ key: key(p), html: grid(p), say: '' });
      return finish(r, { n: nOpt(L), say: 'Najdi obrázek, který je úplně stejný jako ten nahoře.', stim: `<div class="ptarget">${grid(pat)}</div>`, correct: opt(pat), others: r.shuffle(variants).map(opt) });
    },
  });
  // barevná mřížka side×side (pole barev po řádcích); '' = prázdné bílé políčko
  const colorGrid = (p, side) => { const g = side === 3 ? 28 : 41, w = side === 3 ? 26 : 38, o = side === 3 ? 8 : 10;
    return `<svg class="psvg" viewBox="0 0 100 100">${p.map((c, i) => `<rect x="${o + (i % side) * g}" y="${o + Math.floor(i / side) * g}" width="${w}" height="${w}" rx="4" fill="${c ? LO.draw.COLORS[c] : '#fff'}" stroke="#455a64" stroke-width="2"/>`).join('')}</svg>`; };
  const mirrorG = (p, side) => p.map((_, i) => p[Math.floor(i / side) * side + (side - 1 - i % side)]); // zrcadlo vlevo ↔ vpravo
  const flipG = (p, side) => p.map((_, i) => p[(side - 1 - Math.floor(i / side)) * side + i % side]); // vzhůru nohama
  P.mirrorG = mirrorG;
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
      if (L === 3) {
        const pool = OBJ.filter(o => (o.cat === 'zvíře' || o.cat === 'ovoce' || o.cat === 'doprava') && !AMBIG.has(o.n) && !o.pl), it = r.sample(pool, 9);
        const stim = `<div class="pgrid3">${it.map(o => `<span class="pslot">${em(o)}</span>`).join('')}</div>`;
        const CORN = [[0, 'vlevo nahoře'], [2, 'vpravo nahoře'], [6, 'vlevo dole'], [8, 'vpravo dole']];
        if (r.chance(0.5)) {
          const [pos, w] = r.pick([...CORN, [4, 'uprostřed']]);
          const t = finish(r, { n: 4, say: `Co je ${w}?`, stim, correct: optE(it[pos]), others: r.shuffle(it.filter((_, i) => i !== pos)).map(optE) });
          t.pos = pos; return t;
        }
        const [pos, w] = r.pick(CORN), o = it[pos];
        const icon = (q, ww) => ({ key: 'p' + q, html: `<svg class="psvg pcorner" viewBox="0 0 90 90">${[...Array(9).keys()].map(i => `<rect x="${4 + (i % 3) * 28}" y="${4 + Math.floor(i / 3) * 28}" width="26" height="26" rx="4" fill="${i === q ? '#fb8c00' : '#eceff1'}" stroke="#90a4ae" stroke-width="2"/>`).join('')}</svg>`, say: ww });
        const t = finish(r, { n: 4, say: `Ve kterém rohu je ${o.n}?`, prompt: `Ve kterém rohu je: ${o.n}`, stim, correct: icon(pos, w), others: CORN.filter(c => c[0] !== pos).map(([q, ww]) => icon(q, ww)), praise: `Ano, ${o.n} je ${w}.` });
        t.pos = pos; t.who = o.e; return t;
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
      if (L === 3 && r.chance(0.5)) {
        const ok = SYL.filter(x => !AMBIG.has(x.n)), ans = r.pick(ok.filter(x => x.sylN === 4));
        const others = r.shuffle(ok.filter(x => x.sylN <= 2 && x.first !== ans.first)).map(optE);
        return finish(r, { n: 4, say: 'Které slovo je nejdelší – má nejvíc slabik? Vytleskej si je.', prompt: 'Které slovo má nejvíc slabik?', correct: optE(ans), others, praise: `Ano, ${ans.n}: ${ans.syl.split('-').join(' – ')}.` });
      }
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
      if (L === 3 && r.chance(0.5)) {
        const end = n => ({ á: 'a', é: 'e', ě: 'e', í: 'i', ý: 'i', y: 'i', ú: 'u', ů: 'u' })[n.slice(-1)] || n.slice(-1);
        // jména možností se čtou nahlas – nerozhoduje, jestli dítě řekne sluníčko, vejce nebo ponožka
        const ok = OBJ.filter(o => /[aeiouyáéíóúůýě]$/.test(o.n) && !AMBIG.has(o.n));
        const target = r.pick(ok.filter(o => ok.some(x => x !== o && end(x.n) === end(o.n)))), ans = r.pick(ok.filter(o => o !== target && end(o.n) === end(target.n)));
        const t = finish(r, { n: 4, say: '', prompt: `Co končí stejnou hláskou jako: ${target.n.toUpperCase()}`,
          stim: `<div class="ptarget">${em(target)}</div>`, correct: optE(ans), others: r.shuffle(ok.filter(o => end(o.n) !== end(target.n))).map(optE), praise: `Ano, ${target.n} i ${ans.n} končí stejnou hláskou.` });
        const names = t.options.map(o => o.say);
        t.say = `Které slovo končí stejnou hláskou jako ${target.n}? Poslouchej poslední hlásku: ${names.slice(0, -1).join(', ')}, nebo ${names[names.length - 1]}?`;
        t.endOf = target.n; return t;
      }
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
      if (L === 3 && r.chance(0.6)) {
        const main = r.pick(['statek', 'voda', 'les']), odd = r.pick(foesOf(main)), same = r.sample(HAB[main].filter(a => !BIRD.includes(a[0])), 3);
        const t = finish(r, { n: 4, say: 'Co sem nepatří?', correct: optA(odd), others: same.map(optA), praise: `Ano. Ostatní zvířata žijí ${HAB_WHERE[main]}.` });
        t.habMain = main; return t;
      }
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
      const n = [0, 3, 4, 5][L], items = r.sample(OBJ.filter(o => o.cat), n), gone = r.int(0, n - 1);
      const extra = r.sample(OBJ.filter(o => o.cat && !items.includes(o)), 3);
      const t = finish(r, {
        n: nOpt(L), say: 'Co zmizelo?', stim: `<div class="prow">${items.map((o, i) => i === gone ? '<span class="pe pempty">❔</span>' : em(o)).join('')}</div>`,
        correct: optE(items[gone]), others: [...extra.map(optE), ...items.filter((_, i) => i !== gone).map(optE)], praise: `Ano, zmizel obrázek: ${items[gone].n}.`,
      });
      t.memory = { say: 'Dívej se pozorně a zapamatuj si obrázky. Až si je zapamatuješ, ťukni na zelené tlačítko s palečkem.', stim: `<div class="prow">${items.map(o => em(o)).join('')}</div>` };
      t.reveal = t.memory.stim;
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


  // =================================================================== NOVÉ TYPY (hlavně úroveň Nejtěžší)
  // ---- ruce: pravá ruka zezadu (dlaní dolů, vidíme nehty) má palec vlevo; levá je zrcadlová
  const SKIN = '#f6c9a3', SKL = '#a8683e';
  const FING = [[29, 20], [43, 12], [57, 18], [71, 30]]; // ukazováček … malíček: [x, vršek], šířka 10, mezera 4
  const hand = (up, { mirror = false, nails = false } = {}) => { // up = [palec, ukazováček, prostředníček, prsteníček, malíček]
    const nail = (cx, cy) => `<ellipse cx="${cx}" cy="${cy}" rx="3.4" ry="4" fill="#fff6ef" stroke="${SKL}" stroke-width="1.4"/>`;
    const f = FING.map(([x, top], i) => up[i + 1]
      ? `<rect class="pfu" x="${x}" y="${top}" width="10" height="${66 - top}" rx="5" fill="${SKIN}" stroke="${SKL}" stroke-width="2"/>${nails ? nail(x + 5, top + 6) : ''}`
      : `<rect x="${x}" y="44" width="10" height="22" rx="5" fill="${SKIN}" stroke="${SKL}" stroke-width="2"/>`).join('');
    // zdvižený palec míří šikmo nahoru do strany
    const th = up[0] ? `<g transform="rotate(32 34 66)"><rect class="pfu" x="4" y="60" width="32" height="12" rx="6" fill="${SKIN}" stroke="${SKL}" stroke-width="2"/>${nails ? `<ellipse cx="10" cy="66" rx="4" ry="3.4" fill="#fff6ef" stroke="${SKL}" stroke-width="1.4"/>` : ''}</g>` : '';
    const thIn = up[0] ? '' : `<rect x="27" y="72" width="24" height="12" rx="6" fill="${SKIN}" stroke="${SKL}" stroke-width="2"/>`;
    // hřbet ruky: klouby a rukáv (ruka "přichází" zespodu jako tvoje ruka na stole)
    const back = nails ? `${[34, 48, 62, 76].map(x => `<path d="M${x - 3} 66 q3 -3 6 0" fill="none" stroke="${SKL}" stroke-width="1.4"/>`).join('')}<rect x="31" y="100" width="50" height="20" rx="4" fill="#64b5f6" stroke="#1e5f8f" stroke-width="2"/>` : '';
    const body = `${f}${th}<rect x="29" y="56" width="54" height="50" rx="15" fill="${SKIN}" stroke="${SKL}" stroke-width="2"/>${thIn}${back}`;
    return `<svg class="psvg phand" viewBox="0 0 100 120">${mirror ? `<g transform="translate(100 0) scale(-1 1)">${body}</g>` : body}</svg>`;
  };
  const fingers = k => [0, 1, 2, 3, 4].map(i => i < k); // počítáme od palce
  const prstu = n => n === 1 ? 'jeden prst' : n <= 4 ? `${n} prsty` : `${n} prstů`;
  typ({
    id: 'prsty', topic: 'pocty', name: 'Kolik je prstů?',
    make(r, L) {
      if (L === 1) {
        const n = r.int(1, 5);
        return finish(r, { n: 3, say: 'Kolik prstů ukazuje ruka?', stim: `<div class="phands">${hand(fingers(n))}</div>`, correct: digit(n, true), others: near(r, n, 1, 5, 2).map(x => digit(x, true)), keepOrder: true, praise: `Ano, ${prstu(n)}.` });
      }
      const hidden = L === 3 && r.chance(0.4);
      const n = hidden ? r.int(2, 9) : r.int(L === 2 ? 3 : 2, 10);
      const a = L === 2 ? Math.min(5, n) : r.int(Math.max(0, n - 5), Math.min(5, n)), b = n - a; // Nejtěžší: prsty rozdělené na obě ruce
      const stim = `<div class="phands">${hand(fingers(a), { mirror: true })}${hand(fingers(b))}</div>`;
      if (hidden) { // kolik prstů je schovaných?
        const h = 10 - n;
        const t = finish(r, { n: 4, say: 'Kolik prstů je schovaných?', stim, correct: digit(h, false), others: near(r, h, 1, 10, 3).map(x => digit(x, false)), keepOrder: true, praise: `Ano. Ruce ukazují ${prstu(n)}, do deseti chybí ${h}.` });
        t.hidden = true; return t;
      }
      return finish(r, { n: 4, say: 'Kolik prstů ukazují obě ruce dohromady?', stim, correct: digit(n, false), others: near(r, n, 1, 10, 3).map(x => digit(x, false)), keepOrder: true, praise: `Ano, ${prstu(n)}.` });
    },
  });
  const handPic = (left, rot) => hand([1, 1, 1, 1, 1], { mirror: left, nails: true }).replace('<svg ', `<svg style="transform:rotate(${rot}deg)" `);
  typ({
    id: 'ruka', topic: 'zrak', name: 'Levá, nebo pravá ruka?', levels: [2, 3],
    make(r, L) {
      if (L === 3 && r.chance(0.5)) { // ze 4 rukou najdi tu levou / pravou
        const wantLeft = r.chance(0.5), rots = r.shuffle([-30, -12, 12, 30]), W = wantLeft ? 'levou' : 'pravou';
        const mk = (left, i) => ({ key: 'h' + i, html: handPic(left, rots[i]), say: '', left });
        const t = finish(r, { n: 4, say: `Polož obě ruce na stůl dlaněmi dolů. Ťukni na ${W} ruku.`, prompt: `Ťukni na ${W} ruku`, correct: mk(wantLeft, 0), others: [1, 2, 3].map(i => mk(!wantLeft, i)),
          praise: wantLeft ? 'Ano, to je levá ruka – palec má vpravo, stejně jako tvoje levá ruka na stole.' : 'Ano, to je pravá ruka – palec má vlevo, stejně jako tvoje pravá ruka na stole.' });
        t.wantLeft = wantLeft; return t;
      }
      const left = r.chance(0.5), rot = L === 3 ? r.pick([-25, -10, 10, 25]) : 0;
      // bez šipek: šipka by mířila stejně jako palec té druhé ruky; tlačítko "levá" je vlevo, "pravá" vpravo
      const opts = [{ key: 'L', html: '<span class="pword"><b>levá</b></span>', say: 'levá' }, { key: 'R', html: '<span class="pword"><b>pravá</b></span>', say: 'pravá' }];
      return { say: 'Polož obě ruce na stůl dlaněmi dolů a podívej se, která vypadá jako ta na obrázku. Je to levá, nebo pravá ruka? Levá je tlačítko vlevo, pravá vpravo.', prompt: 'Je to levá, nebo pravá ruka?', stim: `<div class="ptarget">${handPic(left, rot)}</div>`,
        options: opts, answer: left ? 0 : 1, praise: left ? 'Ano, to je levá ruka – palec má vpravo, stejně jako tvoje levá ruka na stole.' : 'Ano, to je pravá ruka – palec má vlevo, stejně jako tvoje pravá ruka na stole.', memory: null, optClass: 'pwide', side: left ? 'L' : 'R' };
    },
  });
  // ---- kostky
  const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 25], [72, 25], [28, 50], [72, 50], [28, 75], [72, 75]] };
  const die = v => `<svg class="psvg pdie" data-v="${v}" viewBox="0 0 100 100"><rect x="6" y="6" width="88" height="88" rx="16" fill="#fff" stroke="#455a64" stroke-width="4"/>${PIPS[v].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#263238"/>`).join('')}</svg>`;
  const TECKY = ['', 'jedna tečka', 'dvě tečky', 'tři tečky', 'čtyři tečky', 'pět teček', 'šest teček'];
  typ({
    id: 'kostky', topic: 'pocty', name: 'Tečky na kostkách', levels: [2, 3],
    make(r, L) {
      const most = r.chance(0.5), W = most ? 'nejvíc' : 'nejméně';
      if (L === 2 || r.chance(0.35)) { // na jedné kostce
        const vs = r.sample([1, 2, 3, 4, 5, 6], 4), ans = most ? Math.max(...vs) : Math.min(...vs), opt = v => ({ key: 'v' + v, html: die(v), say: '' });
        return finish(r, { n: 4, say: `Na které kostce je ${W} teček?`, correct: opt(ans), others: vs.filter(v => v !== ans).map(opt), praise: `Ano, ${TECKY[ans]}.` });
      }
      if (r.chance(0.5)) { // na dvou kostkách dohromady – nejvíc / nejméně
        let pairs; for (let k = 0; k < 50; k++) { pairs = [...Array(4)].map(() => [r.int(1, 6), r.int(1, 6)]); if (new Set(pairs.map(([a, b]) => a + b)).size === 4) break; }
        const sums = pairs.map(([a, b]) => a + b), best = most ? Math.max(...sums) : Math.min(...sums), opt = ([a, b]) => ({ key: `p${a}-${b}`, html: `<span class="ppair">${die(a)}${die(b)}</span>`, say: '' });
        const ans = pairs[sums.indexOf(best)];
        return finish(r, { n: 4, say: `Na kterých dvou kostkách je dohromady ${W} teček?`, correct: opt(ans), others: pairs.filter(p => p !== ans).map(opt), praise: `Ano, ${ans[0]} plus ${ans[1]} je ${best}.`, optClass: 'pwide' });
      }
      const a = r.int(1, 6), b = r.int(1, 6), sum = a + b; // kolik dohromady
      return finish(r, { n: 4, say: 'Kolik teček je na obou kostkách dohromady?', stim: `<div class="ppair big">${die(a)}${die(b)}</div>`, correct: digit(sum, false), others: near(r, sum, 2, 12, 3).map(x => digit(x, false)), keepOrder: true, praise: `Ano, ${a} plus ${b} je ${sum}.` });
    },
  });
  // ---- počítání v 1. třídě: sčítání a odčítání s obrázky
  typ({
    id: 'pocitani', topic: 'pocty', name: 'Sčítání a odčítání', levels: [3],
    make(r, L) {
      const o = r.pick(COUNTABLE);
      if (r.chance(0.5)) {
        const a = r.int(1, 6), b = r.int(1, Math.min(5, 10 - a)), n = a + b;
        const t = finish(r, { n: 4, say: 'Kolik je jich dohromady?', stim: `<div class="pplus"><span class="pgrp">${em(o).repeat(a)}</span><span class="pop">+</span><span class="pgrp">${em(o).repeat(b)}</span></div>`, correct: digit(n, false), others: near(r, n, 1, 10, 3).map(x => digit(x, false)), keepOrder: true, praise: `Ano, ${a} plus ${b} je ${n}.` });
        t.calc = [a, '+', b]; return t;
      }
      const n = r.int(3, 10), k = r.int(1, n - 1), z = n - k;
      const row = [...Array(n)].map((_, i) => i >= z ? em(o, 'pcross') : em(o)).join('');
      const t = finish(r, { n: 4, say: 'Přeškrtnuté obrázky ubereme. Kolik jich zůstane?', stim: `<div class="prow pminus">${row}</div>`, correct: digit(z, false), others: near(r, z, 0, 10, 3).map(x => digit(x, false)), keepOrder: true, praise: `Ano, ${n} minus ${k} je ${z}.` });
      t.calc = [n, '-', k]; return t;
    },
  });
  // ---- číselná řada: které číslo chybí / je hned před / za (většinou do 10, občas do 20)
  typ({
    id: 'rada', topic: 'pocty', name: 'Které číslo chybí?', levels: [2, 3],
    make(r, L) {
      const max = L === 3 && r.chance(0.3) ? 20 : 10;
      if (L === 3 && r.chance(0.35)) { // hned před / hned za
        const before = r.chance(0.5), x = r.int(2, max - 1), ans = before ? x - 1 : x + 1;
        const t = finish(r, { n: 4, say: `Které číslo je hned ${before ? 'před' : 'za'} číslem ${x}?`, prompt: `Hned ${before ? 'před' : 'za'} číslem ${x}`, stim: `<div class="prow pseq">${before ? `<span class="pq">?</span><span class="pd pnum">${x}</span>` : `<span class="pd pnum">${x}</span><span class="pq">?</span>`}</div>`,
          correct: digit(ans, false), others: [before ? x + 1 : x - 1, ...near(r, ans, 1, max, 4).filter(v => v !== x)].map(v => digit(v, false)), keepOrder: true, praise: `Ano, ${before ? `${ans}, pak ${x}` : `${x}, pak ${ans}`}.` });
        t.seqCheck = before ? [ans, x] : [x, ans]; return t;
      }
      const len = 5, down = L === 3 && r.chance(0.3), start = r.int(1, max - len + 1);
      let seq = [...Array(len).keys()].map(i => start + i); if (down) seq = seq.reverse();
      const hole = r.int(1, len - 1), ans = seq[hole];
      const t = finish(r, { n: 4, say: down ? 'Čísla jdou pozpátku. Které číslo chybí?' : 'Které číslo chybí?', stim: `<div class="prow pseq">${seq.map((v, i) => i === hole ? '<span class="pq">?</span>' : `<span class="pd pnum">${v}</span>`).join('')}</div>`,
        correct: digit(ans, false), others: near(r, ans, 1, max, 3).map(v => digit(v, false)), keepOrder: true, praise: `Ano, ${seq.join(', ')}.` });
      t.seqCheck = seq; return t;
    },
  });
  // ---- pořadí v řadě: kolikáté je / které je třetí
  const ordD = k => ({ key: 'd' + k, sort: k, html: `<span class="pd">${k}.</span>`, say: String(k) });
  typ({
    id: 'kolikaty', topic: 'pocty', name: 'Kolikátý v řadě?', levels: [3],
    make(r, L) {
      const it = r.sample(ANIM, 5), k = r.int(1, 5);
      const stim = `<div class="prow pqueue"><span class="pstart">▶</span>${it.map(a => `<span class="pe">${a.e}</span>`).join('')}</div>`;
      if (r.chance(0.5)) {
        const t = finish(r, { n: 4, say: `Počítej zleva od šipky. Které zvíře je ${ORD[k]}?`, prompt: `Které zvíře je ${ORD[k]}?`, stim, correct: optA(it[k - 1]), others: r.shuffle(it.filter((_, i) => i !== k - 1)).map(optA), praise: `Ano, ${ORD[k]} zvíře je ${it[k - 1].n}.` });
        t.ordK = k; t.row = it.map(a => a.e); return t;
      }
      const t = finish(r, { n: 4, say: `Počítej zleva od šipky. Na kolikátém místě je ${it[k - 1].n}?`, prompt: `Na kolikátém místě je: ${it[k - 1].n}`, stim, correct: ordD(k), others: near(r, k, 1, 5, 3).map(ordD), keepOrder: true, praise: `Ano, ${it[k - 1].n} je na ${['', 'prvním', 'druhém', 'třetím', 'čtvrtém', 'pátém'][k]} místě.` });
      t.ordK = k; t.row = it.map(a => a.e); t.who = it[k - 1].e; return t;
    },
  });
  // ---- zrcadlo
  const MIRCOL = [['red', 'blue'], ['blue', 'yellow'], ['red', 'yellow'], ['blue', 'green'], ['green', 'yellow']]; // bez dvojice červená + zelená
  typ({
    id: 'zrcadlo', topic: 'tvary', name: 'Jak to vypadá v zrcadle?', levels: [2, 3],
    make(r, L) {
      const side = 3, N = 9, cols = L === 2 ? ['blue'] : r.pick(MIRCOL);
      let pat; for (let k = 0; k < 100; k++) {
        pat = [...Array(N)].map(() => r.chance(L === 2 ? 0.4 : 0.55) ? r.pick(cols) : '');
        const f = pat.filter(Boolean).length;
        if (f >= 3 && f <= 6 && mirrorG(pat, side).join() !== pat.join() && flipG(pat, side).join() !== mirrorG(pat, side).join()) break;
      }
      const m = mirrorG(pat, side), key = p => p.join(','), opt = p => ({ key: key(p), html: colorGrid(p, side), say: '' });
      const changed = [...Array(N).keys()].map(i => { const v = m.slice(); v[i] = v[i] ? '' : cols[0]; return v; });
      const t = finish(r, { n: 4, say: 'Jak to bude vypadat v zrcadle?', stim: `<div class="pmirror">${colorGrid(pat, side)}<span class="pmline"></span><span class="pq">?</span></div>`,
        correct: opt(m), others: [pat, flipG(pat, side), ...r.shuffle(changed)].map(opt), praise: 'Ano. V zrcadle se obrázek obrátí – co bylo vlevo, je vpravo, a co bylo vpravo, je vlevo.' });
      t.pat = pat; return t;
    },
  });
  // ---- skládání tvarů ze dvou dílků
  const PIECE = {
    sq: (x) => `<rect x="${x + 4}" y="8" width="34" height="34" rx="2" fill="#42a5f5" stroke="#1e3a5f" stroke-width="2"/>`,
    sqS: (x) => `<rect x="${x + 10}" y="15" width="20" height="20" rx="2" fill="#42a5f5" stroke="#1e3a5f" stroke-width="2"/>`,
    semiL: (x) => `<path d="M${x + 30} 8 A17 17 0 0 0 ${x + 30} 42 Z" fill="#ef5350" stroke="#5f1e1e" stroke-width="2"/>`,
    semiR: (x) => `<path d="M${x + 12} 8 A17 17 0 0 1 ${x + 12} 42 Z" fill="#ef5350" stroke="#5f1e1e" stroke-width="2"/>`,
    semiRs: (x) => `<path d="M${x + 14} 15 A10 10 0 0 1 ${x + 14} 35 Z" fill="#ef5350" stroke="#5f1e1e" stroke-width="2"/>`,
    triA: (x) => `<path d="M${x + 4} 8 L${x + 4} 42 L${x + 38} 42 Z" fill="#66bb6a" stroke="#1e5f2a" stroke-width="2"/>`,
    triB: (x) => `<path d="M${x + 4} 8 L${x + 38} 8 L${x + 38} 42 Z" fill="#66bb6a" stroke="#1e5f2a" stroke-width="2"/>`,
    triBs: (x) => `<path d="M${x + 10} 15 L${x + 30} 15 L${x + 30} 35 Z" fill="#66bb6a" stroke="#1e5f2a" stroke-width="2"/>`,
    circ: (x) => `<circle cx="${x + 21}" cy="25" r="16" fill="#ffca28" stroke="#5f4b1e" stroke-width="2"/>`,
  };
  const pair = (a, b) => ({ key: a + '+' + b, html: `<svg class="psvg ppieces" viewBox="0 0 100 50">${PIECE[a](0)}<text x="50" y="33" font-size="20" text-anchor="middle" fill="#546e7a">+</text>${PIECE[b](56)}</svg>`, say: '' });
  const BUILD = { obdélník: ['sq', 'sq'], kruh: ['semiL', 'semiR'], čtverec: ['triA', 'triB'] };
  const UNEQUAL = { obdélník: ['sq', 'sqS'], kruh: ['semiL', 'semiRs'], čtverec: ['triA', 'triBs'] }; // stejné dílky, ale různě velké – nesloží se
  const OUTLINE = { obdélník: '<rect x="10" y="30" width="80" height="40"/>', kruh: '<circle cx="50" cy="50" r="34"/>', čtverec: '<rect x="18" y="18" width="64" height="64"/>' };
  P.BUILD = BUILD; P.UNEQUAL = UNEQUAL;
  typ({
    id: 'skladani', topic: 'tvary', name: 'Slož tvar ze dvou dílků', levels: [3],
    make(r, L) {
      const target = r.pick(Object.keys(BUILD)), good = BUILD[target];
      // čtverec je vlastně taky obdélník – k obdélníku proto dva trojúhelníky nenabízíme;
      // a žádná možnost nesmí obsahovat hotový tvar (kruh ke kruhu, čtverec ke čtverci)
      const NOPIECE = { kruh: ['circ'], čtverec: ['sq', 'sqS'], obdélník: [] }[target];
      const rest = [...Object.keys(BUILD).filter(k => k !== target && !(target === 'obdélník' && k === 'čtverec')).map(k => BUILD[k]), ['sq', 'triA'], ['sq', 'semiR'], ['triB', 'semiL'], ['circ', 'sq'], ['circ', 'triA'], ['semiL', 'triA']]
        .filter(pp => !pp.some(x => NOPIECE.includes(x)));
      const t = finish(r, { n: 4, say: `Ze kterých dvou dílků složíš ${target}?`, stim: `<div class="ptarget psolid"><svg class="psvg" viewBox="0 0 100 100"><g fill="#eef3f7" stroke="#455a64" stroke-width="4" stroke-dasharray="8 6">${OUTLINE[target]}</g></svg></div>`,
        correct: pair(...good), others: [UNEQUAL[target], ...r.shuffle(rest)].map(p => pair(...p)), optClass: 'pwide', praise: { obdélník: 'Ano, dva stejné čtverce vedle sebe dají dohromady obdélník.', kruh: 'Ano, dva stejné půlkruhy dají dohromady kruh.', čtverec: 'Ano, dva stejné trojúhelníky dají dohromady čtverec.' }[target] });
      t.build = target; return t;
    },
  });
  // ---- zvířata: kde žijí
  typ({
    id: 'zvirata', topic: 'svet', name: 'Kde zvířata žijí?',
    make(r, L) {
      const where = r.pick(['statek', 'voda', 'les']);
      if (L === 3 && r.chance(0.5)) { // které tam nežije
        const odd = r.pick(foesOf(where));
        const t = finish(r, { n: 4, say: `Pozor! Které zvíře nežije ${HAB_WHERE[where]}?`, prompt: `Které zvíře NEžije ${HAB_WHERE[where]}?`, correct: optA(odd), others: r.sample(HAB[where], 3).map(optA), praise: `Ano, ${odd[1]} žije ${HAB_HOME[P.habOf(odd[0])]}, ne ${HAB_WHERE[where]}.` });
        t.hab = where; t.neg = true; return t;
      }
      const ans = r.pick(HAB[where]), others = r.shuffle(foesOf(where)).map(optA);
      const t = finish(r, { n: nOpt(L), say: `Které zvíře žije ${HAB_WHERE[where]}?`, correct: optA(ans), others, praise: `Ano, ${ans[1]} žije ${HAB_WHERE[where]}.` });
      t.hab = where; return t;
    },
  });
  // ---- zapamatuj si zvířata: Těžší = obrázky se jmény; Nejtěžší = 6–7 zvířat, napůl jen poslech (jako u zápisu)
  typ({
    id: 'pamet', topic: 'mysleni', name: 'Zapamatuj si zvířata', levels: [2, 3],
    make(r, L) {
      const listen = L === 3 && r.chance(0.5), n = L === 2 ? 4 : r.int(6, 7), seen = r.sample(ANIM, n), unseen = ANIM.filter(a => !seen.includes(a));
      const neg = L === 3 && r.chance(0.5);
      const t = neg
        ? finish(r, { n: 4, say: 'Pozor! Které zvíře tam nebylo?', prompt: 'Které zvíře tam NEbylo?', correct: optA(r.pick(unseen)), others: r.shuffle(seen).map(optA) })
        : finish(r, { n: 4, say: 'Které zvíře tam bylo?', correct: optA(r.pick(seen)), others: r.shuffle(unseen).map(optA) });
      const list = seen.map(a => a.n).join(', ');
      t.praise = `Ano. Byla tam tato zvířata: ${list}.`;
      const pics = `<div class="prow pcap">${seen.map(a => `<span class="pfig"><span class="pe">${a.e}</span><small>${a.n}</small></span>`).join('')}</div>`;
      t.memory = listen
        ? { prompt: 'Poslouchej a zapamatuj si zvířata.', say: `Poslouchej pozorně. Zapamatuj si tato zvířata: ${list}. Až si je zapamatuješ, ťukni na zelené tlačítko s palečkem.`,
            stim: `<div class="plisten">👂</div><p class="muted small">Pro rodiče, když nehraje hlas – přečtěte: ${list}</p>` }
        : { prompt: 'Zapamatuj si zvířata.', say: `Poslouchej a dívej se: ${list}. Zapamatuj si je. Až si je zapamatuješ, ťukni na zelené tlačítko s palečkem.`, stim: pics };
      t.reveal = pics; t.seen = seen.map(a => a.e); t.neg = neg; t.listen = listen; return t;
    },
  });
  // ---- ve kterém slově slyšíš M? (jména obrázků se čtou, aby nerozhodovalo, jak dítě obrázek pojmenuje)
  const VWORDS = [...ANIM, ...[['🏠', 'dům'], ['🔑', 'klíč'], ['📱', 'mobil'], ['🍦', 'zmrzlina'], ['🧀', 'sýr'], ['🌳', 'strom'], ['🚗', 'auto'], ['🚲', 'kolo'], ['🍌', 'banán'],
    ['🍉', 'meloun'], ['🥕', 'mrkev'], ['🎸', 'kytara'], ['🥁', 'buben'], ['🌙', 'měsíc'], ['⭐', 'hvězda'], ['🍓', 'jahoda'], ['🦜', 'papoušek'], ['🐼', 'panda']].map(([e, n]) => ({ e, n }))];
  const VEX = { m: 'máma', l: 'lízátko', s: 'sůl', k: 'koleno', p: 'papír' };
  // slova, kde hlásku slyšíme, i když se tak nepíše (krab = [krap]), nebo kde zní podobně (c, z, š, ž u S) – nesmí být mezi "ne"
  const VNOT = { p: w => /b$/.test(w), s: w => /[czšžč]/.test(w), k: w => /[gh]$/.test(w), m: () => false, l: () => false };
  typ({
    id: 'vslove', topic: 'sluch', name: 'Ve kterém slově slyšíš…?', levels: [3],
    make(r, L) {
      const h = r.pick(Object.keys(VEX)), yes = VWORDS.filter(w => w.n.includes(h)), no = VWORDS.filter(w => !w.n.includes(h) && !VNOT[h](w.n));
      const t = finish(r, { n: 4, say: '', prompt: `Ve kterém slově slyšíš: ${h.toUpperCase()}`, correct: optA(r.pick(yes)), others: r.sample(no, 3).map(optA) });
      const names = t.options.map(o => o.say);
      t.say = `Ve kterém slově slyšíš hlásku, kterou začíná slovo ${VEX[h]}? Poslouchej: ${names.slice(0, -1).join(', ')}, nebo ${names[names.length - 1]}?`;
      t.praise = `Ano, ${t.options[t.answer].say}.`; t.sound = h; return t;
    },
  });
  // ---- hláskování (s rodičem: hlas v prohlížeči by říkal názvy písmen "pé, é, es", ne hlásky)
  const SPELL = ['pes', 'lev', 'kůň', 'had', 'myš', 'sova', 'koza', 'slon', 'ryba', 'žába', 'ovce', 'krab', 'kráva', 'liška'];
  typ({
    id: 'hlaskovani', topic: 'sluch', name: 'Hláskování (s rodičem)', levels: [2, 3], parent: true,
    make(r, L) {
      const pool = ANIM.filter(a => SPELL.includes(a.n)), ans = r.pick(pool);
      const same = pool.filter(a => a !== ans && a.n[0] === ans.n[0]), rest = pool.filter(a => a !== ans && a.n[0] !== ans.n[0]);
      const others = L === 3 ? [...r.shuffle(same), ...r.shuffle(rest)] : r.shuffle(rest);
      const t = finish(r, { n: 4, say: 'Poslouchej, jak ti rodič vyhláskuje zvíře. Které zvíře to je?', prompt: `Řekněte dítěti po hláskách (ne názvy písmen): ${[...ans.n].join('\u00a0–\u00a0')}`, correct: optA(ans), others: others.map(optA), praise: `Ano, to je ${ans.n}.` });
      t.spelled = ans.n; return t;
    },
  });

  // ---------------------------------------------------------------- tvorba úlohy
  // cfg: { level: 1|2|3, topics: [...], typeId?, parent? (úlohy, u kterých pomáhá rodič) }
  P.levelsOf = t => t.levels || [1, 2, 3];
  P.make = function (cfg, seed) {
    const fits = t => P.levelsOf(t).includes(cfg.level) && (!t.parent || cfg.parent || cfg.typeId === t.id);
    let pool = T.filter(t => fits(t) && (cfg.typeId ? t.id === cfg.typeId : !cfg.topics || cfg.topics.includes(t.topic)));
    if (!pool.length) pool = T.filter(fits);
    const topics = [...new Set(pool.map(t => t.topic))];
    const LOW3 = new Set(['stin', 'slozit', 'ksobe', 'poradi', 'svet']); // na úrovni 3 beze změny – méně často
    const pickType = r => {
      if (cfg.level !== 3 || cfg.typeId) return r.pick(pool);
      const top = r.pick(topics), cand = pool.filter(t => t.topic === top), w = cand.map(t => LOW3.has(t.id) ? 0.4 : 1);
      let x = r.f() * w.reduce((a, b) => a + b, 0);
      for (let k = 0; k < cand.length; k++) { x -= w[k]; if (x <= 0) return cand[k]; }
      return cand[cand.length - 1];
    };
    for (let i = 0; i < 60; i++) {
      const s = (seed + i * 7919) >>> 0, r = new LO.Rng(s), tp = pickType(r);
      let t;
      try { t = tp.make(r, cfg.level); } catch (e) { continue; }
      if (!t) continue;
      return Object.assign(t, { kind: 'pre', seed: s, type: tp.id, typeName: tp.name, topic: tp.topic, level: cfg.level });
    }
    throw new Error('předškoláci: nepodařilo se vytvořit úlohu');
  };
})();
