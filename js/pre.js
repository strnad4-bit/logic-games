'use strict';
// Modul "Předškoláci" (5–6 let, před nástupem do 1. třídy).
// Typy úloh podle MŠMT "Desatero pro rodiče dětí předškolního věku" (MSMT-9482/2012-22):
//  6 – počty do 5 (10), porovnání dvou souborů, tvary, třídění, vztahy, pojmy nahoře/dole, dříve/později, velký/malý, těžký/lehký
//  5 – zrakové a sluchové rozlišování (stejné/rozdílné, figura–pozadí, slabiky, složení slova ze slabik, hlásky, symboly, "co chybí")
//  4 – pravolevá orientace, 7 – záměrná paměť, 10 – poznatky o světě.
// Dítě ještě nečte: vše je obrázkové, zadání se čte nahlas, 3 (lehčí) nebo 4 (těžší) možnosti.
// Úroveň 3 "Nejtěžší": šikovní předškoláci a začátek 1. třídy – úlohy jako u zápisu / přijímacího pohovoru
// (rohy obrázku, levá a pravá ruka, prsty, kostky, zvířata podle místa, paměť, hlásky, obdélník, zrcadlo, skládání).
// Úroveň 4 "1. třída" podle RVP ZV a běžných učebnic 1. ročníku: čísla do 20, sčítání a odčítání, < > =, rozklad čísel,
// slovní úlohy, mince, celé hodiny, tělesa; čtení slabik, slov a vět, hlásky, dlouhé samohlásky; dny v týdnu, roční období.
(function () {
  const P = LO.pre = {};
  P.TOPICS = {
    pocty: { name: 'Počítání a čísla', icon: '🔢' },
    tvary: { name: 'Tvary, vzory a velikost', icon: '🔷' },
    zrak: { name: 'Pozorné oči', icon: '👀' },
    sluch: { name: 'Bystré ouško', icon: '👂' },
    mysleni: { name: 'Přemýšlení a paměť', icon: '🧠' },
    svet: { name: 'Svět kolem nás', icon: '🌍' },
    cteni: { name: 'Čtení (1. třída)', icon: '📖' },
  };
  P.LEVELS = { 1: { name: 'Lehčí', sub: 'do 5, 3 obrázky' }, 2: { name: 'Těžší', sub: 'do 10, 4 obrázky' }, 3: { name: 'Nejtěžší', sub: 'jako u zápisu do 1. třídy' }, 4: { name: '1. třída', sub: 'do 20, čtení slov a vět' } };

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
    id: 'rada', topic: 'pocty', name: 'Které číslo chybí?', levels: [2, 3, 4],
    make(r, L) {
      const max = L === 4 ? 20 : L === 3 && r.chance(0.3) ? 20 : 10;
      if (L >= 3 && r.chance(0.35)) { // hned před / hned za
        const before = r.chance(0.5), x = r.int(2, max - 1), ans = before ? x - 1 : x + 1;
        const t = finish(r, { n: 4, say: `Které číslo je hned ${before ? 'před' : 'za'} číslem ${x}?`, prompt: `Hned ${before ? 'před' : 'za'} číslem ${x}`, stim: `<div class="prow pseq">${before ? `<span class="pq">?</span><span class="pd pnum">${x}</span>` : `<span class="pd pnum">${x}</span><span class="pq">?</span>`}</div>`,
          correct: digit(ans, false), others: [before ? x + 1 : x - 1, ...near(r, ans, 1, max, 4).filter(v => v !== x)].map(v => digit(v, false)), keepOrder: true, praise: `Ano, ${before ? `${ans}, pak ${x}` : `${x}, pak ${ans}`}.` });
        t.seqCheck = before ? [ans, x] : [x, ans]; return t;
      }
      const len = 5, down = L >= 3 && r.chance(0.3), start = r.int(1, max - len + 1);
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

  // =================================================================== ÚROVEŇ 4: 1. TŘÍDA
  const NUMW = (n, g) => n >= 5 ? String(n) : g === 'm' ? ['nula', 'jeden', 'dva', 'tři', 'čtyři'][n] : g === 'f' ? ['nula', 'jednu', 'dvě', 'tři', 'čtyři'][n] : ['nula', 'jedno', 'dvě', 'tři', 'čtyři'][n];
  // slova ke čtení: obrázky s jednoznačným jménem
  const RWORDS = (() => { const seen = new Set(), out = [];
    for (const o of OBJ) if (!AMBIG.has(o.n) && !seen.has(o.e)) { seen.add(o.e); out.push({ e: o.e, n: o.n, syl: o.syl }); }
    for (const a of ANIM) if (!seen.has(a.e) && !AMBIG.has(a.n)) { seen.add(a.e); out.push({ e: a.e, n: a.n, syl: null }); }
    return out; })();
  // pro úlohy, kde se jméno čte nahlas, nevadí nejednoznačné obrázky – větší zásoba slov
  const SPOKEN = (() => { const seen = new Set(), out = []; for (const o of [...OBJ, ...ANIM]) if (!seen.has(o.e)) { seen.add(o.e); out.push({ e: o.e, n: o.n }); } return out; })();
  P.RWORDS = RWORDS;
  const wOpt = w => ({ key: 'w' + w, html: `<span class="pwordopt">${w}</span>`, say: w });
  const sayList = names => `${names.slice(0, -1).join(', ')}, nebo ${names[names.length - 1]}`;
  // ---- čtení: přečti slovo, ťukni na obrázek
  typ({
    id: 'cteni', topic: 'cteni', name: 'Přečti slovo', levels: [4],
    make(r, L) {
      const w = r.pick(RWORDS.filter(x => x.n.length <= 7));
      const same = RWORDS.filter(x => x !== w && x.n[0] === w.n[0]), rest = RWORDS.filter(x => x.n[0] !== w.n[0]);
      const t = finish(r, { n: 4, say: 'Přečti si slovo a ťukni na správný obrázek.', prompt: 'Přečti slovo a najdi obrázek', stim: `<div class="pread">${w.n}</div>`,
        correct: optA(w), others: [...r.shuffle(same).slice(0, 2), ...r.shuffle(rest)].map(optA), praise: `Ano, ${w.n}.` });
      t.word = w.n; return t;
    },
  });
  // ---- čtení: který nápis patří k obrázku
  typ({
    id: 'napis', topic: 'cteni', name: 'Který nápis patří k obrázku?', levels: [4],
    make(r, L) {
      const w = r.pick(RWORDS.filter(x => x.n.length >= 3 && x.n.length <= 7));
      const close = RWORDS.filter(x => x !== w && x.n[0] === w.n[0] && Math.abs(x.n.length - w.n.length) <= 2), rest = RWORDS.filter(x => x !== w && x.n[0] !== w.n[0]);
      const t = finish(r, { n: 4, say: 'Který nápis patří k obrázku? Přečti si je.', prompt: 'Který nápis patří k obrázku?', stim: `<div class="ptarget"><span class="pe">${w.e}</span></div>`,
        correct: wOpt(w.n), others: [...r.shuffle(close), ...r.shuffle(rest)].map(x => wOpt(x.n)), praise: `Ano, ${w.n}.` });
      t.word = w.n; t.pic = w.e; return t;
    },
  });
  // ---- čtení: která slabika chybí
  const SYLW = RWORDS.filter(w => w.syl && w.syl.split('-').length >= 2 && w.syl.split('-').length <= 3 && w.syl.split('-').every(x => /[aeiouyáéíóúůýě]/.test(x)));
  const ALLSYL = [...new Set(SYLW.flatMap(w => w.syl.split('-')))].filter(x => x.length >= 2);
  typ({
    id: 'slabika', topic: 'cteni', name: 'Která slabika chybí?', levels: [4],
    make(r, L) {
      const w = r.pick(SYLW.filter(x => x.syl.split('-').some(q => q.length >= 2))), parts = w.syl.split('-');
      const holes = parts.map((q, i) => i).filter(i => parts[i].length >= 2), hole = r.pick(holes), ans = parts[hole];
      const stem = x => x.slice(0, -1);
      const isWord = cand => RWORDS.some(x => x.n === cand || stem(x.n) === stem(cand)) || OBJ.some(x => stem(x.n) === stem(cand));
      const okSyl = x => { const q = parts.slice(); q[hole] = x; return x !== ans && !parts.includes(x) && !isWord(q.join('')); };
      const stim = `<div class="ptarget"><span class="pe">${w.e}</span></div><div class="pread psyls">${parts.map((x, i) => i === hole ? '<span class="pq">?</span>' : `<span>${x}</span>`).join('')}</div>`;
      const t = finish(r, { n: 4, say: 'Která slabika chybí? Přečti si je.', prompt: 'Která slabika chybí?', stim, correct: wOpt(ans), others: r.shuffle(ALLSYL.filter(okSyl)).map(wOpt), praise: `Ano, ${w.n}.` });
      t.word = w.n; t.parts = parts; t.hole = hole; return t;
    },
  });
  // ---- čtení vět: je to pravda?
  const FACTS = [['Ryba umí plavat.', 1], ['Kočka umí létat.', 0], ['Slon je velký.', 1], ['Myš je větší než slon.', 0], ['V zimě padá sníh.', 1], ['Pes štěká.', 1],
    ['Kráva dává mléko.', 1], ['Auto jezdí po silnici.', 1], ['Vlak jezdí po vodě.', 0], ['Slunce svítí v noci.', 0], ['Jahoda je červená.', 1], ['Banán je modrý.', 0],
    ['Ptáci mají křídla.', 1], ['Ryba má nohy.', 0], ['Led je studený.', 1], ['Oheň je studený.', 0], ['Na jabloni rostou jablka.', 1], ['Mrkev roste na stromě.', 0],
    ['Týden má sedm dní.', 1], ['Po zimě přijde léto.', 0], ['Kuře se vylíhne z vajíčka.', 1], ['Žába kváká.', 1], ['Kůň má čtyři nohy.', 1], ['Pes má křídla.', 0],
    ['Ve škole se učíme číst.', 1], ['Míč je hranatý.', 0], ['Tráva je zelená.', 1], ['Sníh je černý.', 0], ['Kočka mňouká.', 1], ['Kráva štěká.', 0],
    ['Letadlo létá.', 1], ['Loďka pluje po vodě.', 1], ['V noci svítí měsíc.', 1], ['Zmrzlina je horká.', 0], ['Ráno vychází slunce.', 1], ['Ryba žije na stromě.', 0],
    ['Kráva snáší vajíčka.', 0], ['Po pondělí je úterý.', 1], ['Citron je sladký.', 0], ['Na jaře kvetou kytičky.', 1]];
  P.FACTS = FACTS;
  typ({
    id: 'pravda', topic: 'cteni', name: 'Přečti větu: je to pravda?', levels: [4],
    make(r, L) {
      const [txt, ok] = r.pick(FACTS);
      const opts = [{ key: 'A', html: '<span class="pword">👍<b>ano</b></span>', say: 'ano' }, { key: 'N', html: '<span class="pword">👎<b>ne</b></span>', say: 'ne' }];
      return { say: 'Přečti si větu. Je to pravda?', prompt: 'Přečti větu. Je to pravda?', stim: `<div class="pread psent">${txt}</div>`, options: opts, answer: ok ? 0 : 1,
        praise: ok ? 'Ano, je to pravda.' : 'Správně, to pravda není.', memory: null, optClass: 'pwide', fact: txt };
    },
  });
  // ---- hlásky: kolik hlásek má slovo (jen slova, kde písmen = hlásek)
  const HLW = SPOKEN.filter(w => !/ch|ou|au|eu|ě|dž|dz|[xqw]/.test(w.n) && w.n.length >= 2 && w.n.length <= 6);
  typ({
    id: 'hlasky', topic: 'sluch', name: 'Kolik hlásek má slovo?', levels: [4],
    make(r, L) {
      const w = r.pick(HLW), n = w.n.length;
      const t = finish(r, { n: 4, say: `Kolik hlásek slyšíš ve slově ${w.n}?`, prompt: 'Kolik hlásek má slovo?', stim: `<div class="ptarget"><span class="pe">${w.e}</span></div>`,
        correct: digit(n, false), others: near(r, n, 1, 8, 3).map(x => digit(x, false)), keepOrder: true, praise: `Ano, slovo ${w.n} má ${['', 'jednu hlásku', 'dvě hlásky', 'tři hlásky', 'čtyři hlásky', 'pět hlásek', 'šest hlásek'][n]}.` });
      t.word = w.n; return t;
    },
  });
  // ---- hlásky: dlouhá samohláska (jména se čtou nahlas)
  const DLW = SPOKEN.filter(w => !/ou|au|eu/.test(w.n) && !['citron', 'televize'].includes(w.n)); // citrón, televíze se často vyslovují dlouze
  typ({
    id: 'dlouha', topic: 'sluch', name: 'Dlouhá samohláska', levels: [4],
    make(r, L) {
      const yes = DLW.filter(w => /[áéíóúůý]/.test(w.n)), no = DLW.filter(w => !/[áéíóúůý]/.test(w.n));
      const t = finish(r, { n: 4, say: '', prompt: 'Ve kterém slově je dlouhá samohláska?', correct: optA(r.pick(yes)), others: r.sample(no, 3).map(optA) });
      t.say = `Ve kterém slově slyšíš dlouhou samohlásku, třeba á nebo í? Poslouchej: ${sayList(t.options.map(o => o.say))}?`;
      t.praise = `Ano, ${t.options[t.answer].say}.`; return t;
    },
  });
  // ---- počítání do 20: příklady
  typ({
    id: 'priklad', topic: 'pocty', name: 'Příklady do 20', levels: [4],
    make(r, L) {
      const plus = r.chance(0.5), cross = r.chance(0.35);
      let a, b, res;
      for (let k = 0; k < 200; k++) {
        // přechod přes desítku: jednotky se sečtou přes 10 (7 + 5), nebo se odečítá víc jednotek, než je (13 − 5)
        if (plus) { a = r.int(1, 18); b = r.int(1, 20 - a); res = a + b; if (((a % 10) + (b % 10) > 10) === cross && res <= 20) break; }
        else { a = r.int(2, 20); b = r.int(1, a - 1); res = a - b; if (((a % 10) < (b % 10)) === cross) break; }
      }
      const op = plus ? '+' : '−';
      const t = finish(r, { n: 4, say: `Kolik je ${a} ${plus ? 'plus' : 'minus'} ${b}?`, prompt: 'Kolik to je?', stim: `<div class="pexpr">${a} ${op} ${b} = <span class="pq">?</span></div>`,
        correct: digit(res, false), others: near(r, res, 0, 20, 3).map(x => digit(x, false)), keepOrder: true, praise: `Ano, ${a} ${plus ? 'plus' : 'minus'} ${b} je ${res}.` });
      t.calc = [a, plus ? '+' : '-', b]; return t;
    },
  });
  // ---- porovnávání < > =
  typ({
    id: 'porovnej', topic: 'pocty', name: 'Větší, menší, rovná se', levels: [4],
    make(r, L) {
      // "=" vychází asi v pětině úloh u obou druhů – podle tvaru zápisu nejde uhodnout
      const expr = r.chance(0.5), eq = r.chance(0.22);
      let left, right, lv, rv;
      if (expr) { const a = r.int(1, 9), b = r.int(1, 9); lv = a + b; if (eq) rv = lv; else do { rv = r.int(Math.max(2, lv - 3), Math.min(20, lv + 3)); } while (rv === lv); left = `${a} + ${b}`; right = String(rv); if (r.chance(0.5)) { [left, right] = [right, left]; [lv, rv] = [rv, lv]; } }
      else { lv = r.int(0, 20); if (eq) rv = lv; else do { rv = r.int(Math.max(0, lv - 5), Math.min(20, lv + 5)); } while (rv === lv); left = String(lv); right = String(rv); }
      const ans = lv < rv ? '<' : lv > rv ? '>' : '=';
      const opts = ['<', '>', '='].map(x => ({ key: x, html: `<span class="psign">${x}</span>`, say: x }));
      const W = { '<': 'je menší než', '>': 'je větší než', '=': 'se rovná' }, spoken = x => x.replace('+', 'plus');
      return { say: 'Které znaménko patří doprostřed: menší, větší, nebo rovná se?', prompt: 'Které znaménko patří doprostřed?', stim: `<div class="pexpr">${left} <span class="pq">?</span> ${right}</div>`,
        options: opts, answer: ['<', '>', '='].indexOf(ans), praise: `Ano, ${spoken(left)} ${W[ans]} ${spoken(right)}.`, memory: null, optClass: '', cmp: [lv, rv] };
    },
  });
  // ---- rozklad čísla: kolik chybí
  typ({
    id: 'rozklad', topic: 'pocty', name: 'Kolik chybí?', levels: [4],
    make(r, L) {
      const sum = r.chance(0.5) ? 10 : r.int(5, 20), a = r.int(1, sum - 1), miss = sum - a, left = r.chance(0.5);
      const stim = `<div class="pexpr">${left ? `${a} + <span class="pq">?</span>` : `<span class="pq">?</span> + ${a}`} = ${sum}</div>`;
      const t = finish(r, { n: 4, say: left ? `${a} plus kolik je ${sum}?` : `Kolik plus ${a} je ${sum}?`, prompt: 'Které číslo chybí?', stim, correct: digit(miss, false), others: near(r, miss, 0, 20, 3).map(x => digit(x, false)), keepOrder: true,
        praise: `Ano, ${left ? `${a} plus ${miss}` : `${miss} plus ${a}`} je ${sum}.` });
      t.calc = [sum, '-', a]; return t;
    },
  });
  // ---- peníze: české mince
  const COINR = { 1: 30, 2: 33, 5: 36, 10: 39, 20: 43 }, COINC = { 1: '#cfd8dc', 2: '#cfd8dc', 5: '#cfd8dc', 10: '#dba56b', 20: '#e9c75b' };
  const coin = v => `<svg class="psvg pcoin" data-c="${v}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="${COINR[v]}" fill="${COINC[v]}" stroke="#6d5b3b" stroke-width="3"/><circle cx="50" cy="50" r="${COINR[v] - 6}" fill="none" stroke="#8d7b5b" stroke-width="1.5"/><text x="50" y="52" font-size="${v >= 10 ? 26 : 30}" font-weight="800" text-anchor="middle" fill="#3e3424">${v}</text><text x="50" y="${COINR[v] > 35 ? 77 : 74}" font-size="16" font-weight="800" text-anchor="middle" fill="#3e3424">Kč</text></svg>`;
  const kc = n => n === 1 ? 'jedna koruna' : n <= 4 ? `${['', '', 'dvě', 'tři', 'čtyři'][n]} koruny` : `${n} korun`;
  typ({
    id: 'penize', topic: 'pocty', name: 'Kolik je to korun?', levels: [4],
    make(r, L) {
      const pickCoins = (k, max) => { let c; for (let i = 0; i < 100; i++) { c = [...Array(k)].map(() => r.pick([1, 2, 5, 10, 20])); if (c.reduce((x, y) => x + y, 0) <= max) break; } return c.sort((x, y) => y - x); };
      if (r.chance(0.5)) {
        const c = pickCoins(r.int(2, 4), 20), sum = c.reduce((x, y) => x + y, 0);
        const t = finish(r, { n: 4, say: 'Kolik korun je to dohromady?', stim: `<div class="pcoins">${c.map(coin).join('')}</div>`, correct: digit(sum, false), others: near(r, sum, 1, 25, 3).map(x => digit(x, false)), keepOrder: true, praise: `Ano, dohromady ${sum <= 4 ? 'jsou' : 'je'} ${kc(sum)}.` });
        t.coins = c; return t;
      }
      let groups; for (let i = 0; i < 100; i++) { groups = [...Array(3)].map(() => pickCoins(r.int(1, 3), 20)); if (new Set(groups.map(g => g.reduce((x, y) => x + y, 0))).size === 3) break; }
      const sums = groups.map(g => g.reduce((x, y) => x + y, 0)), best = Math.max(...sums), ans = groups[sums.indexOf(best)];
      const opt = g => ({ key: 'g' + g.join('-'), html: `<span class="pcoins small">${g.map(coin).join('')}</span>`, say: '' });
      const t = finish(r, { n: 3, say: 'Kde je nejvíc peněz?', correct: opt(ans), others: groups.filter(g => g !== ans).map(opt), optClass: 'pstack', praise: `Ano, tady ${best <= 4 ? 'jsou' : 'je'} ${kc(best)}.` });
      t.most = true; return t;
    },
  });
  // ---- slovní úlohy (čte se nahlas, číslovky 1–4 slovy kvůli rodu: dvě kuličky)
  const NOUN1 = [{ g: 'm', a1: 'bonbon', p: 'bonbony', gp: 'bonbonů' }, { g: 'f', a1: 'kuličku', p: 'kuličky', gp: 'kuliček' }, { g: 'n', a1: 'autíčko', p: 'autíčka', gp: 'autíček' },
    { g: 'n', a1: 'jablko', p: 'jablka', gp: 'jablek' }, { g: 'f', a1: 'pastelku', p: 'pastelky', gp: 'pastelek' }, { g: 'f', a1: 'nálepku', p: 'nálepky', gp: 'nálepek' }];
  const NAMES1 = [['Ema', 'f'], ['Tom', 'm'], ['Jana', 'f'], ['Petr', 'm'], ['Anna', 'f'], ['Jakub', 'm']];
  const noun1 = (n, w) => n === 1 ? w.a1 : n <= 4 ? w.p : w.gp;
  const cnt1 = (n, w) => `${NUMW(n, w.g)} ${noun1(n, w)}`; // pro hlas: "dvě kuličky"
  const cntD = (n, w) => `${n} ${noun1(n, w)}`; // na obrazovku: "2 kuličky"
  const cap = x => x[0].toUpperCase() + x.slice(1);
  typ({
    id: 'slovni', topic: 'pocty', name: 'Slovní úlohy do 20', levels: [4],
    make(r, L) {
      const w = r.pick(NOUN1), [[n1, g1], [n2]] = r.sample(NAMES1, 2), kind = r.int(0, 3);
      let a, b, ans, mk;
      if (kind === 0) { a = r.int(2, 15); b = r.int(1, 20 - a); ans = a + b; mk = c => `${n1} má ${c(a, w)}. Dostane ještě ${c(b, w)}. Kolik ${w.gp} bude mít?`; }
      else if (kind === 1) { a = r.int(4, 20); b = r.int(2, a - 1); ans = a - b; mk = c => `${n1} má ${c(a, w)}. Kamarádům rozdá ${c(b, w)}. Kolik ${w.gp} ${g1 === 'f' ? 'jí' : 'mu'} zůstane?`; }
      else if (kind === 2) { a = r.int(2, 15); b = r.int(1, Math.min(5, 20 - a)); ans = a + b; mk = c => `${n1} má ${c(a, w)}. ${n2} má o ${c(b, w)} více. Kolik ${w.gp} má ${n2}?`; }
      else { a = r.int(3, 20); b = r.int(1, Math.min(5, a - 1)); ans = a - b; mk = c => `${n1} má ${c(a, w)}. ${n2} má o ${c(b, w)} méně. Kolik ${w.gp} má ${n2}?`; }
      const t = finish(r, { n: 4, say: mk(cnt1), prompt: 'Slovní úloha', stim: `<div class="pstory">${mk(cntD)}</div>`, correct: digit(ans, false), others: near(r, ans, 0, 20, 3).map(x => digit(x, false)), keepOrder: true,
        praise: `Ano, ${a} ${kind === 0 || kind === 2 ? 'plus' : 'minus'} ${b} je ${ans}.` });
      t.calc = [a, kind === 0 || kind === 2 ? '+' : '-', b]; return t;
    },
  });
  // ---- celé hodiny
  const clockSvg = h => { const a = (h % 12) * 30 * Math.PI / 180;
    const nums = [...Array(12).keys()].map(i => { const q = i * 30 * Math.PI / 180; return `<text x="${(50 + 34 * Math.sin(q)).toFixed(1)}" y="${(50 - 34 * Math.cos(q) + 4).toFixed(1)}" font-size="11" font-weight="700" text-anchor="middle" fill="#37474f">${i || 12}</text>`; }).join('');
    return `<svg class="psvg pclock" data-h="${h}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fffde7" stroke="#37474f" stroke-width="3"/>${nums}<line x1="50" y1="50" x2="${(50 + 16 * Math.sin(a)).toFixed(1)}" y2="${(50 - 16 * Math.cos(a)).toFixed(1)}" stroke="#263238" stroke-width="7" stroke-linecap="round"/><line x1="50" y1="50" x2="50" y2="25" stroke="#1e88e5" stroke-width="3.5" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5" fill="#263238"/></svg>`; };
  const hodin = h => h === 1 ? 'hodina' : h <= 4 ? 'hodiny' : 'hodin';
  const jeHodin = h => h === 1 ? 'je jedna hodina' : h <= 4 ? `jsou ${['', '', 'dvě', 'tři', 'čtyři'][h]} hodiny` : `je ${h} hodin`;
  typ({
    id: 'hodiny', topic: 'pocty', name: 'Kolik je hodin?', levels: [4],
    make(r, L) {
      const h = r.int(1, 12), wrong = r.shuffle([...new Set([12, (h % 12) + 1, ((h + 10) % 12) + 1, ((h + 5) % 12) + 1, ((h + 2) % 12) + 1])].filter(x => x !== h));
      if (r.chance(0.5)) {
        const opt = x => ({ key: 'h' + x, sort: x, html: `<span class="pd">${x}</span><small class="punit">${hodin(x)}</small>`, say: String(x) });
        const t = finish(r, { n: 4, say: 'Kolik je hodin?', stim: `<div class="ptarget">${clockSvg(h)}</div>`, correct: opt(h), others: wrong.map(opt), keepOrder: true, praise: `Ano, ${jeHodin(h)}.` });
        t.hour = h; return t;
      }
      const opt = x => ({ key: 'c' + x, html: clockSvg(x), say: '' });
      const t = finish(r, { n: 4, say: `Které hodiny ukazují ${h === 1 ? 'jednu hodinu' : h <= 4 ? `${['', '', 'dvě', 'tři', 'čtyři'][h]} hodiny` : `${h} hodin`}?`, prompt: `Které hodiny ukazují ${h} ${h === 1 ? 'hodinu' : hodin(h)}?`, correct: opt(h), others: wrong.map(opt), praise: `Ano, ${jeHodin(h)}.` });
      t.hour = h; return t;
    },
  });
  // ---- tělesa
  const SOLID = {
    krychle: '<path d="M22 40 H62 V80 H22 Z" fill="#90caf9"/><path d="M22 40 L38 24 H78 L62 40 Z" fill="#bbdefb"/><path d="M62 40 L78 24 V64 L62 80 Z" fill="#64b5f6"/>',
    kvádr: '<path d="M10 50 H70 V80 H10 Z" fill="#a5d6a7"/><path d="M10 50 L24 36 H84 L70 50 Z" fill="#c8e6c9"/><path d="M70 50 L84 36 V66 L70 80 Z" fill="#81c784"/>',
    koule: '<circle cx="50" cy="52" r="32" fill="#ef9a9a"/><ellipse cx="50" cy="52" rx="32" ry="9" fill="none" stroke="#c62828" stroke-width="1.5" stroke-dasharray="4 3"/><ellipse cx="39" cy="38" rx="9" ry="6" fill="#ffebee"/>',
    válec: '<path d="M28 28 V76 A22 8 0 0 0 72 76 V28" fill="#ffe082"/><ellipse cx="50" cy="28" rx="22" ry="8" fill="#fff3c4"/>',
    kužel: '<path d="M26 76 L50 18 L74 76 Z" fill="#ce93d8"/><ellipse cx="50" cy="76" rx="24" ry="8" fill="#b073c4"/>',
  };
  const SOLID_ACC = { krychle: 'krychli', kvádr: 'kvádr', koule: 'kouli', válec: 'válec', kužel: 'kužel' };
  const solidSvg = k => `<svg class="psvg psolidf" viewBox="0 0 100 100"><g stroke="#37474f" stroke-width="2" stroke-linejoin="round">${SOLID[k]}</g></svg>`;
  const SOLID_OBJ = [['🎲', 'kostka', 'krychle'], ['🧊', 'kostka ledu', 'krychle'], ['⚽', 'míč', 'koule'], ['🍊', 'pomeranč', 'koule'], ['🥫', 'plechovka', 'válec'], ['🕯️', 'svíčka', 'válec'], ['🧱', 'cihla', 'kvádr']];
  typ({
    id: 'telesa', topic: 'tvary', name: 'Tělesa', levels: [4],
    make(r, L) {
      const opt = k => ({ key: k, html: solidSvg(k), say: k });
      if (r.chance(0.5)) {
        const k = r.pick(Object.keys(SOLID));
        const t = finish(r, { n: 4, say: `Najdi ${SOLID_ACC[k]}.`, correct: opt(k), others: r.shuffle(Object.keys(SOLID).filter(x => x !== k)).map(opt), praise: `Ano, to je ${k}.` });
        t.solid = k; return t;
      }
      const [e, name, k] = r.pick(SOLID_OBJ);
      const t = finish(r, { n: 4, say: `Jaký tvar má ${name}?`, prompt: `Jaký tvar má ${name}?`, stim: `<div class="ptarget"><span class="pe">${e}</span></div>`, correct: opt(k), others: r.shuffle(Object.keys(SOLID).filter(x => x !== k && !((k === 'krychle' && x === 'kvádr') || (k === 'kvádr' && x === 'krychle')))).map(opt), praise: `Ano, ${name} má tvar ${({ krychle: 'krychle', koule: 'koule', válec: 'válce', kvádr: 'kvádru' })[k]}.` });
      t.solid = k; return t;
    },
  });
  // ---- kalendář: dny v týdnu, roční období
  const DAYS = ['pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota', 'neděle'];
  const DAY_PO = ['pondělí', 'úterý', 'středě', 'čtvrtku', 'pátku', 'sobotě', 'neděli'], DAY_PRED = ['pondělím', 'úterým', 'středou', 'čtvrtkem', 'pátkem', 'sobotou', 'nedělí'];
  const SEAS = [['⛄', 'zima', 'zimě'], ['🌷', 'jaro', 'jaru'], ['☀️', 'léto', 'létě'], ['🍂', 'podzim', 'podzimu']];
  P.DAYS = DAYS;
  typ({
    id: 'kalendar', topic: 'svet', name: 'Dny a roční období', levels: [4],
    make(r, L) {
      const kind = r.pick(['po', 'pred', 'vikend', 'obdobi']);
      if (kind === 'obdobi') {
        const i = r.int(0, 3), ans = SEAS[(i + 1) % 4], opt = x => ({ key: x[0], html: `<span class="pe">${x[0]}</span>`, say: x[1] });
        const t = finish(r, { n: 4, say: `Které roční období přijde po ${SEAS[i][2]}?`, correct: opt(ans), others: SEAS.filter(x => x !== ans).map(opt), praise: `Ano, po ${SEAS[i][2]} přijde ${ans[1]}.` });
        t.kc = { kind, i }; return t;
      }
      if (kind === 'vikend') {
        const ans = r.pick(['sobota', 'neděle']);
        const t = finish(r, { n: 4, say: '', prompt: 'Který den je o víkendu?', correct: wOpt(ans), others: r.shuffle(DAYS.slice(0, 5)).map(wOpt) });
        t.say = `Který z těchto dnů je o víkendu? ${cap(sayList(t.options.map(o => o.say)))}?`; t.praise = `Ano, ${ans} je o víkendu.`; t.kc = { kind }; return t;
      }
      const d = r.int(0, 6), ans = kind === 'po' ? DAYS[(d + 1) % 7] : DAYS[(d + 6) % 7];
      const t = finish(r, { n: 4, say: '', prompt: kind === 'po' ? `Který den je hned po ${DAY_PO[d]}?` : `Který den je hned před ${DAY_PRED[d]}?`, correct: wOpt(ans), others: r.shuffle(DAYS.filter(x => x !== ans && x !== DAYS[d])).map(wOpt) });
      t.say = `Který den je hned ${kind === 'po' ? `po ${DAY_PO[d]}` : `před ${DAY_PRED[d]}`}? ${cap(sayList(t.options.map(o => o.say)))}?`;
      t.praise = `Ano, ${kind === 'po' ? `po ${DAY_PO[d]} je ${ans}` : `před ${DAY_PRED[d]} je ${ans}`}.`; t.kc = { kind, d }; return t;
    },
  });
  // ---- obrázkové sudoku 3×3
  const SUDO = ['🍎', '🍌', '🍇', '🍓', '🍋', '🥕', '⭐', '⚽'];
  typ({
    id: 'sudoku', topic: 'mysleni', name: 'Obrázkové sudoku', levels: [4],
    make(r, L) {
      const sym = r.sample(SUDO, 4), rows = r.shuffle([0, 1, 2]), cols = r.shuffle([0, 1, 2]);
      const lat = rows.map(i => cols.map(j => (i + j) % 3)); // latinský čtverec
      const hole = r.int(0, 8), hr = Math.floor(hole / 3), hc = hole % 3;
      const blank = hr * 3 + (hc + r.int(1, 2)) % 3; // druhé prázdné políčko ve stejném řádku – nutí dívat se i do sloupce
      const cells = [...Array(9).keys()].map(q => q === hole ? '<span class="pq">?</span>' : q === blank ? '' : `<span class="pe">${sym[lat[Math.floor(q / 3)][q % 3]]}</span>`);
      const opt = e => ({ key: e, html: `<span class="pe">${e}</span>`, say: '' });
      const ans = sym[lat[hr][hc]];
      const t = finish(r, { n: 3, say: 'Co patří na otazník? V každém řádku i v každém sloupci jsou všechny tři obrázky, každý právě jednou.', prompt: 'Co patří na otazník?', stim: `<div class="psudoku">${cells.map(c => `<span class="pslot">${c}</span>`).join('')}</div>`,
        correct: opt(ans), others: sym.slice(0, 3).filter(e => e !== ans).map(opt), praise: 'Ano. V řádku i ve sloupci je teď každý obrázek právě jednou.' });
      t.lat = lat; t.sym = sym; t.hole = hole; t.blank = blank; return t;
    },
  });
  // ---- z dřívějších úrovní se v 1. třídě opakují (jako úroveň 3)
  ['kostky', 'kolikaty', 'zrcadlo', 'skladani', 'prostor', 'vzor', 'pamet', 'hlaska', 'vslove', 'nepatri', 'zvirata', 'ruka', 'stejne', 'hlaskovani'].forEach(id => { T.find(t => t.id === id).l4 = true; });

  // ---------------------------------------------------------------- tvorba úlohy
  // cfg: { level: 1|2|3, topics: [...], typeId?, parent? (úlohy, u kterých pomáhá rodič) }
  P.levelsOf = t => [...(t.levels || [1, 2, 3]), ...(t.l4 ? [4] : [])];
  P.effL = (t, L) => L === 4 && t.l4 ? 3 : L; // opakované typy se v 1. třídě tvoří jako úroveň 3
  P.make = function (cfg, seed) {
    const fits = t => P.levelsOf(t).includes(cfg.level) && (!t.parent || cfg.parent || cfg.typeId === t.id);
    let pool = T.filter(t => fits(t) && (cfg.typeId ? t.id === cfg.typeId : !cfg.topics || cfg.topics.includes(t.topic)));
    if (!pool.length) pool = T.filter(fits);
    const topics = [...new Set(pool.map(t => t.topic))];
    const LOW3 = new Set(['stin', 'slozit', 'ksobe', 'poradi', 'svet']); // na úrovni 3 beze změny – méně často
    const pickType = r => {
      if (cfg.level < 3 || cfg.typeId) return r.pick(pool);
      // 1. třída: víc počítání a čtení, opakované úlohy z úrovně 3 jen občas
      const TW = cfg.level === 4 ? { pocty: 2.2, cteni: 1.6, sluch: 1, tvary: 1, svet: 0.8, mysleni: 0.8, zrak: 0.5 } : {};
      const tw = topics.map(k => TW[k] || 1); let y = r.f() * tw.reduce((a2, b2) => a2 + b2, 0), top = topics[topics.length - 1];
      for (let k = 0; k < topics.length; k++) { y -= tw[k]; if (y <= 0) { top = topics[k]; break; } }
      const cand = pool.filter(t => t.topic === top), w = cand.map(t => cfg.level === 4 ? (t.l4 ? 0.3 : 1) : LOW3.has(t.id) ? 0.4 : 1);
      let x = r.f() * w.reduce((a, b) => a + b, 0);
      for (let k = 0; k < cand.length; k++) { x -= w[k]; if (x <= 0) return cand[k]; }
      return cand[cand.length - 1];
    };
    for (let i = 0; i < 60; i++) {
      const s = (seed + i * 7919) >>> 0, r = new LO.Rng(s), tp = pickType(r);
      let t;
      try { t = tp.make(r, P.effL(tp, cfg.level)); } catch (e) { continue; }
      if (!t) continue;
      return Object.assign(t, { kind: 'pre', seed: s, type: tp.id, typeName: tp.name, topic: tp.topic, level: cfg.level });
    }
    throw new Error('předškoláci: nepodařilo se vytvořit úlohu');
  };
})();
