'use strict';
// Samostatná trénovací linka "Řady" – číselné řady podle učiva 2. a 3. třídy ZŠ
// (nejen styl Logické olympiády): 1. třída = obor do 20 (skoky po pěti a po desíti i dál), 2. třída = obor do 100, 3. třída = obor do 1000.
// Každé pravidlo vyrobí řadu, kroky mezi čísly (ops) a vysvětlení pro dítě.
// Verze 2 (po testování): kontrola, že skrytá čísla jdou jednoznačně dopočítat,
// víc školních typů řad, olympiádní řady jako samostatné téma, možnosti nikdy nad rámec oboru.
(function () {
  const S = LO.series = {};
  S.MAX = { 1: 20, 2: 100, 3: 1000 };
  // pravidlo může mít vlastní horní hranici pro ročník (1. třída: po pětkách do 50, po desítkách do 100)
  S.maxFor = (ru, grade) => (ru && ru.maxG && ru.maxG[grade]) || S.MAX[grade];

  S.TOPICS = {
    plus: { name: 'Přičítání', icon: '➕' },
    minus: { name: 'Odčítání', icon: '➖' },
    nasobky: { name: 'Násobilka', icon: '✖️' },
    licha: { name: 'Sudá a lichá čísla', icon: '🔢' },
    strid: { name: 'Střídání dvou kroků', icon: '🔁' },
    rust: { name: 'Krok se zvětšuje', icon: '📈' },
    dvojnas: { name: 'Dvojnásobky a poloviny', icon: '✌️' },
    vzor: { name: 'Opakující se vzor', icon: '🔂' },
    extra: { name: 'Olympiádní řady (navíc)', icon: '🏅' },
  };
  S.VARIANTS = {
    next: { name: 'Pokračuj v řadě' },
    missing: { name: 'Doplň chybějící číslo' },
    wrong: { name: 'Najdi chybu v řadě' },
    two: { name: 'Doplň dvě chybějící čísla', typeOnly: true },
  };

  const opsOf = seq => seq.slice(1).map((x, i) => { const d = x - seq[i]; return d >= 0 ? '+' + d : '−' + (-d); });
  const arith = (s, k, n) => Array.from({ length: n }, (_, i) => s + i * k);
  const R = S.RULES = [];
  const rule = d => R.push(Object.assign({ weight: d.topic === 'extra' ? 1 : 2 }, d));
  const sgn = k => (k >= 0 ? '+' : '−') + Math.abs(k);
  // místní hodnoty pro vysvětlení (11 = jedna desítka a jedna jednotka …)
  const placeText = k => {
    const parts = [], st = Math.floor(k / 100), de = Math.floor(k / 10) % 10, je = k % 10;
    const w = (n, one, few, many) => n === 1 ? 'jednu ' + one : n >= 2 && n <= 4 ? n + ' ' + few : n + ' ' + many;
    if (st) parts.push(w(st, 'stovku', 'stovky', 'stovek'));
    if (de) parts.push(w(de, 'desítku', 'desítky', 'desítek'));
    if (je) parts.push(w(je, 'jednotku', 'jednotky', 'jednotek'));
    return parts.length > 1 ? parts.slice(0, -1).join(', ') + ' a ' + parts[parts.length - 1] : parts[0];
  };

  // ================================================================ PŘIČÍTÁNÍ
  rule({
    id: 'plus', topic: 'plus', grades: [2, 3], name: 'Přičítání stejného čísla',
    make(r, g, n) {
      const k = g === 2 ? (r.chance(0.7) ? r.int(2, 9) : r.pick([11, 12, 15, 20, 25])) : r.pick([6, 7, 8, 9, 11, 12, 15, 20, 25, 50]);
      const s = r.int(g === 2 ? 0 : 10, S.MAX[g] - k * (n - 1));
      return { seq: arith(s, k, n), expl: `Každé další číslo je o ${k} větší – pokaždé přičteme ${k}.` };
    },
  });
  rule({
    id: 'plus_rad', topic: 'plus', grades: [2, 3], name: 'Po desítkách a stovkách', bigErr: true,
    make(r, g, n) {
      const k = g === 2 ? 10 : r.pick([10, 100, 200, 250, 300, 11, 101, 110, 111]);
      const s = g === 2 ? r.int(0, 100 - 10 * (n - 1)) : k === 10 ? r.int(150, 1000 - 10 * (n - 1)) : r.int(0, 1000 - k * (n - 1));
      const expl = k === 10 ? 'Pokaždé přičteme 10 – číslice na místě jednotek se nemění, přibude jedna desítka.'
        : k === 100 ? 'Pokaždé přičteme 100 – desítky a jednotky se nemění, přibude jedna stovka.'
        : `Pokaždé přičteme ${k}, tedy ${placeText(k)}.`;
      return { seq: arith(s, k, n), expl };
    },
  });
  rule({
    id: 'po_jedne', topic: 'plus', grades: [2, 3], name: 'Po jedné přes desítku a stovku', errSteps: [10],
    make(r, g, n) {
      const B = g === 2 ? 10 * r.int(2, 9) : 100 * r.int(2, 9), s = B - r.int(2, 4);
      return { seq: arith(s, 1, n), expl: `Počítáme po jedné. Pozor na přechod přes ${g === 2 ? 'desítku' : 'stovku'}: po ${B - 1} je ${B}.` };
    },
  });
  rule({
    id: 'stovkova', topic: 'plus', grades: [2], name: 'Šikmo ve stovkové tabulce (+11, +9)',
    make(r, g, n) {
      const k = r.pick([11, 9]), s = r.int(1, 100 - k * (n - 1));
      return { seq: arith(s, k, n), expl: `Pokaždé přičteme ${k} – ve stovkové tabulce je to o řádek níž a o jedno ${k === 11 ? 'doprava' : 'doleva'}.` };
    },
  });
  // ================================================================ ODČÍTÁNÍ
  rule({
    id: 'minus', topic: 'minus', grades: [2, 3], name: 'Odčítání stejného čísla',
    make(r, g, n) {
      const k = g === 2 ? (r.chance(0.7) ? r.int(2, 9) : r.pick([11, 12, 15, 20, 25])) : r.pick([6, 7, 8, 9, 11, 12, 15, 20, 25, 50, 100]);
      const s = k * (n - 1) + r.int(0, S.MAX[g] - k * (n - 1));
      return { seq: arith(s, -k, n), expl: `Každé další číslo je o ${k} menší – pokaždé odečteme ${k}.` };
    },
  });
  rule({
    id: 'minus_rad', topic: 'minus', grades: [2, 3], name: 'Dolů po desítkách a stovkách', bigErr: true,
    make(r, g, n) {
      const k = g === 2 ? 10 : r.pick([10, 100, 11, 101]);
      const s = g === 3 && k === 10 ? r.int(100 + 10 * (n - 1), 999) : k * (n - 1) + r.int(0, S.MAX[g] - k * (n - 1));
      const expl = k === 10 ? 'Pokaždé odečteme 10 – číslice na místě jednotek se nemění, ubude jedna desítka.'
        : k === 100 ? 'Pokaždé odečteme 100 – desítky a jednotky se nemění, ubude jedna stovka.'
        : `Pokaždé odečteme ${k}, tedy ${placeText(k)}.`;
      return { seq: arith(s, -k, n), expl };
    },
  });
  rule({
    id: 'po_jedne_dolu', topic: 'minus', grades: [2, 3], name: 'Po jedné dolů přes desítku a stovku', errSteps: [10],
    make(r, g, n) {
      const B = g === 2 ? 10 * r.int(2, 9) : 100 * r.int(2, 9), s = B + r.int(2, 4);
      return { seq: arith(s, -1, n), expl: `Počítáme po jedné pozpátku. Pozor na přechod přes ${g === 2 ? 'desítku' : 'stovku'}: po ${B} je ${B - 1}.` };
    },
  });
  // ================================================================ NÁSOBILKA
  rule({
    id: 'nasobky', topic: 'nasobky', grades: [2, 3], name: 'Násobky (násobilka)',
    make(r, g, n) {
      const d = g === 2 ? r.pick([2, 3, 4, 5, 10]) : r.pick([2, 5, 3, 4, 6, 7, 8, 9, 6, 7, 8, 9]);
      const a = r.int(0, 10 - (n - 1));
      return { seq: arith(d * a, d, n), expl: `Jsou to násobky čísla ${d} (násobilka ${d}) – pokaždé přičteme ${d}.` };
    },
  });
  rule({
    id: 'nasobky_dolu', topic: 'nasobky', grades: [2, 3], name: 'Násobilka pozpátku',
    make(r, g, n) {
      const d = g === 2 ? r.pick([2, 3, 4, 5, 10]) : r.pick([4, 6, 7, 8, 9]);
      const a = r.int(n - 1, 10);
      return { seq: arith(d * a, -d, n), expl: `Násobilka ${d} pozpátku – pokaždé odečteme ${d}.` };
    },
  });
  rule({
    id: 'nasobky_desitek', topic: 'nasobky', grades: [3], name: 'Násobky desítek (40, 80, 120 …)', bigErr: true,
    make(r, g, n) {
      const d = r.pick([20, 30, 40, 50, 60, 70, 80, 90]), top = Math.floor(900 / d);
      const a = r.int(0, Math.max(0, top - (n - 1)));
      const m = d / 10;
      return { seq: arith(d * a, d, n), expl: `Jsou to násobky čísla ${d} – jako násobilka ${m}, jen s nulou navíc: ${m}, ${2 * m}, ${3 * m} → ${d}, ${2 * d}, ${3 * d}.` };
    },
  });
  // ================================================================ SUDÁ A LICHÁ
  rule({
    id: 'licha_suda', topic: 'licha', grades: [2, 3], name: 'Sudá a lichá čísla', errSteps: [10],
    make(r, g, n) {
      const odd = r.chance(0.5), up = g === 2 || r.chance(0.6);
      // ve 3. třídě řada překročí stovku (395, 397, 399, 401 …)
      let s = g === 2 ? r.int(0, 100 - 2 * (n - 1)) : (up ? 100 * r.int(2, 9) - r.int(2, 6) : 100 * r.int(2, 9) + r.int(2, 6) - 2 * (n - 1));
      if ((((s % 2) + 2) % 2 === 1) !== odd) s++;
      const seq = up ? arith(s, 2, n) : arith(s + 2 * (n - 1), -2, n);
      return { seq, expl: `Jsou to ${odd ? 'lichá' : 'sudá'} čísla ${up ? 'za sebou – pokaždé přičteme 2' : 'pozpátku – pokaždé odečteme 2'}.` };
    },
  });
  rule({
    id: 'kulata', topic: 'licha', grades: [2, 3], name: 'Sudé a liché desítky a stovky', minLen: 5, wrongGrades: [],
    make(r, g, n) {
      const unit = g === 2 ? 10 : 100, odd = r.chance(0.5), up = r.chance(0.6);
      const vals = [];
      for (let v = odd ? unit : 2 * unit; v <= S.MAX[g] && vals.length < n; v += 2 * unit) vals.push(v);
      const seq = up ? vals : vals.slice().reverse();
      const what = (odd ? 'liché ' : 'sudé ') + (g === 2 ? 'desítky' : 'stovky');
      return { seq, expl: `Jsou to ${what} – pokaždé ${up ? 'přičteme' : 'odečteme'} ${2 * unit}.` };
    },
  });
  // ================================================================ STŘÍDÁNÍ DVOU KROKŮ
  rule({
    id: 'strid_plus', topic: 'strid', grades: [2, 3], name: 'Střídavě přičítáme dvě čísla', opPeriod: 2,
    make(r, g, n) {
      const a = g === 2 ? r.int(1, 6) : r.pick([5, 10, 15, 20, 25, 50]);
      let b = g === 2 ? r.int(1, 6) : r.pick([5, 10, 15, 20, 25, 50]);
      if (b === a) b = a + (g === 2 ? 2 : 5);
      const seq = [r.int(0, g === 2 ? 20 : 300)];
      for (let i = 1; i < n; i++) seq.push(seq[i - 1] + (i % 2 ? a : b));
      return { seq, expl: `Střídavě přičítáme ${a} a ${b}.` };
    },
  });
  rule({
    id: 'strid_pm', topic: 'strid', grades: [2, 3], name: 'Střídavě přičítáme a odčítáme', opPeriod: 2,
    make(r, g, n) {
      const a = g === 2 ? r.int(3, 9) : r.pick([20, 30, 40, 50, 100]);
      const b = g === 2 ? r.int(1, a - 1) : r.pick([5, 10, 15, 20, 25].filter(x => x < a));
      const seq = [r.int(0, g === 2 ? 40 : 500)];
      for (let i = 1; i < n; i++) seq.push(seq[i - 1] + (i % 2 ? a : -b));
      return { seq, expl: `Střídavě přičítáme ${a} a odčítáme ${b}. Za každé dva kroky se tak řada zvětší o ${a - b}.` };
    },
  });
  rule({
    id: 'strid_10_1', topic: 'strid', grades: [2], name: 'Střídavě +10 a o kousek zpět', opPeriod: 2,
    make(r, g, n) {
      const back = r.pick([1, 1, 2]);
      const seq = [r.int(1, 25)];
      for (let i = 1; i < n; i++) seq.push(seq[i - 1] + (i % 2 ? 10 : -back));
      return { seq, expl: `Střídavě přičítáme 10 a odčítáme ${back}${back === 1 ? ' – ve stovkové tabulce o řádek dolů a o jedno doleva' : ''}.` };
    },
  });
  // ================================================================ KROK SE ZVĚTŠUJE
  rule({
    id: 'rust_krok', topic: 'rust', grades: [2, 3], name: 'Krok se zvětšuje',
    make(r, g, n) {
      const d0 = g === 2 ? r.int(1, 3) : r.int(1, 10), inc = g === 2 ? 1 : r.pick([2, 3, 5, 10]);
      const seq = [r.int(0, g === 2 ? 30 : 200)];
      for (let i = 1; i < n; i++) seq.push(seq[i - 1] + d0 + (i - 1) * inc);
      return { seq, expl: `Krok se pokaždé zvětší o ${inc}: +${d0}, +${d0 + inc}, +${d0 + 2 * inc}, +${d0 + 3 * inc} …` };
    },
  });
  // ================================================================ DVOJNÁSOBKY A POLOVINY
  // Starty ze "školních" čísel, aby řady nebyly pořád stejné (dřív ve 2. třídě vždy 1 → 64).
  const geom = (r, g, n, f, starts) => {
    for (let len = n; len >= 5; len--) {
      const ok = starts.filter(m => m * f ** (len - 1) <= S.MAX[g]);
      if (ok.length) { const m = r.pick(ok); return Array.from({ length: len }, (_, i) => m * f ** i); }
    }
    throw new Error('geom');
  };
  rule({
    id: 'dvojnas', topic: 'dvojnas', grades: [2, 3], name: 'Dvojnásobky', minLen: 5, wrongGrades: [3],
    make(r, g, n) {
      const seq = geom(r, g, n, 2, g === 2 ? [1, 2, 3, 5] : [3, 5, 10, 15, 25, 30]);
      return { seq, ops: seq.slice(1).map(() => '·2'), expl: 'Každé další číslo je dvojnásobkem předchozího – násobíme dvěma.' };
    },
  });
  rule({
    id: 'poloviny', topic: 'dvojnas', grades: [2, 3], name: 'Poloviny', minLen: 5, wrongGrades: [3],
    make(r, g, n) {
      const seq = geom(r, g, n, 2, g === 2 ? [1, 2, 3, 5] : [3, 5, 10, 15, 25, 30]).reverse();
      return { seq, ops: seq.slice(1).map(() => ':2'), expl: 'Každé další číslo je polovinou předchozího – dělíme dvěma.' };
    },
  });
  rule({
    id: 'trojnas', topic: 'dvojnas', grades: [3], name: 'Trojnásobky', minLen: 5, wrongGrades: [], weight: 1,
    make(r, g, n) {
      const seq = geom(r, g, Math.min(n, 6), 3, [1, 2, 3]).filter(x => x <= 270);
      return { seq, ops: seq.slice(1).map(() => '·3'), expl: 'Každé další číslo je trojnásobkem předchozího – násobíme třemi.' };
    },
  });
  // ================================================================ OPAKUJÍCÍ SE VZOR
  rule({
    id: 'vzor', topic: 'vzor', grades: [2, 3], name: 'Opakující se skupina', repeats: true, minVis: 2,
    make(r, g, n) {
      const len = r.int(2, 3), pool = Array.from({ length: g === 2 ? 20 : 100 }, (_, i) => i + 1);
      const block = r.sample(pool, len);
      const N = 3 * len; // každý člen skupiny je vidět aspoň třikrát
      return { seq: Array.from({ length: N }, (_, i) => block[i % len]), ops: null, period: len, expl: `Pořád dokola se opakuje skupina ${block.join(', ')}.` };
    },
  });
  rule({
    id: 'vzor_kolikrat', topic: 'vzor', grades: [1, 2], name: 'Každé číslo tolikrát, kolik ukazuje', repeats: true, only: ['next'],
    make(r, g, n) {
      // jen délky, kde je vidět dost celých skupin a nedá se to číst jinak (např. 3, 3, 3, 4, 4, 4, ? by šlo i jako „každé třikrát“)
      const [v0, len] = r.pick([[1, 7], [1, 8], [1, 9], [2, 6], [2, 7], [2, 8], [2, 9], [3, 8], [3, 9]]);
      const seq = []; for (let v = v0; seq.length < len; v++) for (let k = 0; k < v && seq.length < len; k++) seq.push(v);
      return { seq, ops: null, expl: 'Každé číslo se v řadě opakuje tolikrát, kolik ukazuje: dvojka dvakrát, trojka třikrát, čtyřka čtyřikrát …' };
    },
  });
  // ================================================================ OLYMPIÁDNÍ ŘADY (navíc)
  rule({
    id: 'dve_rady', topic: 'extra', grades: [2, 3], name: 'Dvě řady, které se střídají', period: 2, minVis: 3, nFor: v => v === 'next' ? null : 8,
    make(r, g, n) {
      const a0 = g === 2 ? r.int(1, 9) : r.int(10, 200), sa = g === 2 ? r.int(1, 5) : r.pick([10, 25, 50, 100]);
      const b0 = g === 2 ? r.int(30, 70) : r.int(400, 900);
      let sb = g === 2 ? r.pick([10, 5, -5, -10, 2]) : r.pick([-100, -50, -25, 25, 50]);
      if (sb === sa) sb = -sb; // obě poloviny nesmí mít stejný krok – vypadalo by to jako chyba
      const seq = Array.from({ length: n }, (_, i) => i % 2 === 0 ? a0 + (i / 2) * sa : b0 + ((i - 1) / 2) * sb);
      return { seq, ops: null, expl: `Jsou to dvě řady, které se střídají. Na 1., 3., 5. … místě: pokaždé ${sgn(sa)}. Na 2., 4., 6. … místě: pokaždé ${sgn(sb)}.` };
    },
  });
  rule({
    id: 'strid_krat', topic: 'extra', grades: [3], name: 'Střídavě krát 2 a plus/minus', opPeriod: 2,
    make(r, g, n) {
      const v = r.pick([['·2', '+1'], ['·2', '−1'], ['+1', '·2'], ['+2', '·2']]);
      const f = op => x => op === '·2' ? x * 2 : op === '+1' ? x + 1 : op === '−1' ? x - 1 : x + 2;
      const seq = [r.int(2, 5)], ops = [];
      for (let i = 1; i < n; i++) { const op = v[(i - 1) % 2]; ops.push(op); seq.push(f(op)(seq[i - 1])); }
      return { seq, ops, expl: `Kroky se střídají: ${v[0]}, ${v[1]}, ${v[0]}, ${v[1]} …` };
    },
  });
  rule({
    id: 'kles_krok', topic: 'extra', grades: [3], name: 'Krok se zmenšuje',
    make(r, g, n) {
      const dEnd = r.int(1, 5), inc = r.pick([1, 2, 5]);
      const diffs = Array.from({ length: n - 1 }, (_, i) => dEnd + (n - 2 - i) * inc);
      const seq = [r.int(0, 400)];
      diffs.forEach(d => seq.push(seq[seq.length - 1] + d));
      return { seq, expl: `Řada roste stále pomaleji – krok se pokaždé zmenší o ${inc}: +${diffs[0]}, +${diffs[1]}, +${diffs[2]} …` };
    },
  });
  rule({
    id: 'ctverce', topic: 'extra', grades: [3], name: 'Číslo krát totéž číslo (2 · 2, 3 · 3 …)',
    make(r, g, n) {
      const s = r.int(1, 3), seq = Array.from({ length: n }, (_, i) => (s + i) * (s + i)), d = opsOf(seq);
      return { seq, expl: `Jsou to výsledky ${s} · ${s}, ${s + 1} · ${s + 1}, ${s + 2} · ${s + 2} … Kroky mezi nimi jsou lichá čísla: ${d[0]}, ${d[1]}, ${d[2]} …` };
    },
  });
  rule({
    id: 'soucet', topic: 'extra', grades: [3], name: 'Součet dvou předchozích', hideMin: 2,
    make(r, g, n) {
      const seq = [r.int(1, 5), r.int(1, 6)];
      while (seq.length < n) seq.push(seq[seq.length - 1] + seq[seq.length - 2]);
      return { seq, ops: null, expl: `Od třetího čísla dál je každé číslo součtem dvou čísel před ním: ${seq[0]} + ${seq[1]} = ${seq[2]}, ${seq[1]} + ${seq[2]} = ${seq[3]} …` };
    },
  });
  rule({
    id: 'vzor_posun', topic: 'extra', grades: [3], name: 'Trojice se posouvá', repeats: true, period: 3, minVis: 2, fullGroup: 3,
    make(r, g, n) {
      const a = r.int(1, 20), step = r.pick([1, 2, 10]), sh = r.pick([1, 10, 100].filter(x => x !== step));
      const block = [a, a + step, a + 2 * step], N = 9;
      const seq = Array.from({ length: N }, (_, i) => block[i % 3] + Math.floor(i / 3) * sh);
      return { seq, ops: null, expl: `Řada jde po trojicích: ${seq.slice(0, 3).join(', ')}, pak ${seq.slice(3, 6).join(', ')} … Každé číslo v další trojici je o ${sh} větší.` };
    },
  });


  // ================================================================ 1. TŘÍDA (obor do 20; po pětkách a desítkách i dál)
  rule({
    id: 'plus1', topic: 'plus', grades: [1], name: 'Přičítání stejného čísla',
    make(r, g, n) { const k = r.int(1, 3), s0 = r.int(0, Math.max(0, 20 - k * (n - 1) - 3)); return { seq: arith(s0, k, n), expl: `Každé další číslo je o ${k} větší – pokaždé přičteme ${k}.` }; }, // poslední číslo většinou pod 20, aby správná možnost nebyla vždy největší
  });
  rule({
    id: 'po_jedne1', topic: 'plus', grades: [1], name: 'Po jedné přes desítku', errSteps: [10],
    make(r, g, n) { const s0 = r.chance(0.7) ? r.int(4, 8) : r.int(11, 14); return { seq: arith(s0, 1, n), expl: s0 < 10 ? 'Počítáme po jedné. Pozor na přechod přes desítku: po 9 je 10, po 10 je 11.' : 'Počítáme po jedné – každé další číslo je o 1 větší.' }; },
  });
  rule({
    id: 'po_petkach', topic: 'plus', grades: [1], name: 'Po pětkách', maxG: { 1: 50 }, errSteps: [1, 2, 10], lattice: 5,
    make(r, g, n) { const s0 = 5 * r.int(0, 2); return { seq: arith(s0, 5, n), expl: 'Počítáme po pětkách – pokaždé přičteme 5. Čísla končí střídavě na 0 a na 5.' }; },
  });
  rule({
    id: 'po_desitkach', topic: 'plus', grades: [1], name: 'Po desítkách do 100', maxG: { 1: 100 }, bigErr: true, lattice: 10,
    make(r, g, n) { const s0 = 10 * r.int(0, 2); return { seq: arith(s0, 10, n), expl: 'Počítáme po desítkách – pokaždé přičteme 10: deset, dvacet, třicet …' }; },
  });
  rule({
    id: 'minus1', topic: 'minus', grades: [1], name: 'Odčítání stejného čísla',
    make(r, g, n) { const k = r.int(1, 3), s0 = k * (n - 1) + r.int(Math.min(3, 20 - k * (n - 1)), 20 - k * (n - 1)); return { seq: arith(s0, -k, n), expl: `Každé další číslo je o ${k} menší – pokaždé odečteme ${k}.` }; },
  });
  rule({
    id: 'po_jedne_dolu1', topic: 'minus', grades: [1], name: 'Po jedné dolů přes desítku', errSteps: [10],
    make(r, g, n) { const s0 = r.int(10, 15); return { seq: arith(s0, -1, n), expl: 'Počítáme po jedné pozpátku. Pozor na přechod přes desítku: po 11 je 10, po 10 je 9.' }; },
  });
  rule({
    id: 'dolu_petky', topic: 'minus', grades: [1], name: 'Dolů po pětkách a desítkách', maxG: { 1: 100 }, errSteps: [1, 2], lattice: 'step',
    make(r, g, n) {
      const k = r.pick([5, 5, 10]), top = k === 5 ? 50 : 100, s0 = top - k * r.int(0, 2); // nejmenší číslo nikdy 0 – správná možnost nebývá vždy nejmenší
      return { seq: arith(s0, -k, n), expl: `Počítáme pozpátku po ${k === 5 ? 'pětkách' : 'desítkách'} – pokaždé odečteme ${k}.` };
    },
  });
  rule({
    id: 'licha1', topic: 'licha', grades: [1], name: 'Sudá a lichá čísla do 20', errSteps: [1, 2],
    make(r, g, n) {
      const odd = r.chance(0.5), up = r.chance(0.6); let s0 = r.int(0, 20 - 2 * (n - 1));
      if ((s0 % 2 === 1) !== odd) s0++;
      if (s0 + 2 * (n - 1) > 20) s0 -= 2;
      const seq = up ? arith(s0, 2, n) : arith(s0 + 2 * (n - 1), -2, n);
      return { seq, expl: `Jsou to ${odd ? 'lichá' : 'sudá'} čísla ${up ? 'za sebou – pokaždé přičteme 2' : 'pozpátku – pokaždé odečteme 2'}.` };
    },
  });
  rule({
    id: 'strid1', topic: 'strid', grades: [1], name: 'Střídavě přičítáme dvě čísla', opPeriod: 2,
    make(r, g, n) {
      const a = r.int(1, 3); let b = r.int(1, 3); if (b === a) b = a === 3 ? 1 : a + 1;
      const seq = [r.int(0, 4)];
      for (let i = 1; i < n; i++) seq.push(seq[i - 1] + (i % 2 ? a : b));
      return { seq, expl: `Střídavě přičítáme ${a} a ${b}.` };
    },
  });
  rule({
    id: 'strid_pm1', topic: 'strid', grades: [1], name: 'Střídavě přičítáme a odčítáme', opPeriod: 2,
    make(r, g, n) {
      const a = r.int(2, 4), b = r.int(1, a - 1), seq = [r.int(0, 5)];
      for (let i = 1; i < n; i++) seq.push(seq[i - 1] + (i % 2 ? a : -b));
      return { seq, expl: `Střídavě přičítáme ${a} a odčítáme ${b}. Za každé dva kroky se tak řada zvětší o ${a - b}.` };
    },
  });
  rule({
    id: 'rust1', topic: 'rust', grades: [1], name: 'Krok se zvětšuje o 1', only: ['next', 'missing', 'two'], // 6 čísel – na „najdi chybu“ je řada krátká
    make(r, g, n) {
      const seq = [r.int(0, 5)];
      for (let i = 1; i < Math.min(n, 6); i++) seq.push(seq[i - 1] + i); // 6 čísel – poslední nejvýš 20
      return { seq, expl: 'Krok se pokaždé zvětší o 1: +1, +2, +3, +4 …' };
    },
  });
  rule({
    id: 'vzor1', topic: 'vzor', grades: [1], name: 'Opakující se skupina', repeats: true, minVis: 2,
    make(r, g, n) {
      const len = r.int(2, 3), block = r.sample(Array.from({ length: 10 }, (_, i) => i + 1), len), N = 3 * len;
      return { seq: Array.from({ length: N }, (_, i) => block[i % len]), ops: null, period: len, expl: `Pořád dokola se opakuje skupina ${block.join(', ')}.` };
    },
  });
  rule({
    id: 'dve_rady1', topic: 'extra', grades: [1], name: 'Dvě řady, které se střídají', period: 2, minVis: 3, nFor: v => v === 'next' ? null : 8,
    make(r, g, n) {
      const a0 = r.int(1, 4), b0 = r.int(10, 14), sb = r.pick([1, 2, -1]);
      const seq = Array.from({ length: n }, (_, i) => i % 2 === 0 ? a0 + i / 2 : b0 + ((i - 1) / 2) * sb);
      return { seq, ops: null, period: 2, expl: `Jsou to dvě řady v sobě: na 1., 3., 5. … místě jsou čísla ${a0}, ${a0 + 1}, ${a0 + 2} … (pokaždé +1), na 2., 4., 6. … místě čísla ${sb > 0 ? 'rostou o ' + sb : 'klesají o 1'}.` };
    },
  });

  // ---------------------------------------------------------------- tvorba úlohy
  const PROMPTS = {
    choice: { next: 'Které číslo bude v řadě následovat?', missing: 'Které číslo v řadě chybí?' },
    type: { next: 'Napiš číslo, které bude v řadě následovat.', missing: 'Napiš číslo, které v řadě chybí.', two: 'Napiš obě chybějící čísla.' },
    wrong: 'Jedno číslo v řadě je špatně. Najdi ho a klikni na něj.',
  };

  // Jde u pravidla udělat danou variantu?
  S.variantOk = (ru, v, grade) => {
    if (ru.only && !ru.only.includes(v)) return false;
    if (v === 'wrong') return !ru.repeats && (!ru.wrongGrades || ru.wrongGrades.includes(grade));
    return true;
  };

  // Dají se skrytá čísla jednoznačně dopočítat? (opakující se části řady musí zůstat dost vidět)
  S.hiddenOk = function (ru, L, hidden, per) {
    const vis = i => !hidden.includes(i);
    if (ru.hideMin && hidden.some(h => h < ru.hideMin)) return false;
    if (ru.repeats && hidden.length > 1) { // „9, _, 9, 1, _, 1“ jde číst i jako 9, 9, 9, 1, 1, 1 – musí zůstat vidět aspoň dvě dvojice sousedů
      let pairs = 0; for (let i = 0; i < L - 1; i++) if (vis(i) && vis(i + 1)) pairs++;
      if (pairs < 2) return false;
    }
    if (ru.opPeriod) { // kroky se střídají: každý druh kroku musí být vidět aspoň dvakrát
      const cnt = Array(ru.opPeriod).fill(0);
      for (let i = 0; i < L - 1; i++) if (vis(i) && vis(i + 1)) cnt[i % ru.opPeriod]++;
      if (cnt.some(c => c < 2)) return false;
    }
    if (per || ru.period) { // čísla se opakují/střídají po skupinách: každá třída musí zůstat vidět
      const P = per || ru.period, cnt = Array(P).fill(0);
      for (let i = 0; i < L; i++) if (vis(i)) cnt[i % P]++;
      if (cnt.some(c => c < (ru.minVis || 2))) return false;
      if (ru.fullGroup) { // aspoň jedna celá trojice vidět (ukáže krok uvnitř skupiny)
        let full = false;
        for (let g0 = 0; g0 + ru.fullGroup <= L; g0 += ru.fullGroup) if ([...Array(ru.fullGroup).keys()].every(k => vis(g0 + k))) full = true;
        if (!full) return false;
      }
    }
    return true;
  };

  const pickWeighted = (r, arr) => {
    const tot = arr.reduce((s, x) => s + x.weight, 0);
    let u = r.next() * tot;
    for (const x of arr) { u -= x.weight; if (u < 0) return x; }
    return arr[arr.length - 1];
  };

  // cfg: { grade: 2|3, topics: [..], variants: [..], mode: 'choice'|'type', ruleId? }
  S.make = function (cfg, seed) {
    const grade = cfg.grade, max = S.MAX[grade];
    let rules = R.filter(x => x.grades.includes(grade) && (!cfg.ruleId || x.id === cfg.ruleId) && (cfg.ruleId || !cfg.topics || cfg.topics.includes(x.topic)));
    if (!rules.length) rules = R.filter(x => x.grades.includes(grade));
    let variants = (cfg.variants && cfg.variants.length ? cfg.variants : ['next', 'missing']).filter(v => cfg.mode === 'type' || !S.VARIANTS[v].typeOnly);
    if (!variants.length) variants = ['next'];
    // když vybraná témata zvolený druh úlohy neumí, přidáme pokračování řady
    if (!rules.some(ru => variants.some(v => S.variantOk(ru, v, grade)))) variants = [...variants, 'next'];
    for (let i = 0; i < 80; i++) {
      const s = (seed + i * 7919) >>> 0, r = new LO.Rng(s);
      const ru = pickWeighted(r, rules);
      const mx = S.maxFor(ru, grade);
      const vs = variants.filter(v => S.variantOk(ru, v, grade));
      if (!vs.length) continue;
      const variant = r.pick(vs);
      let n = variant === 'wrong' ? (grade === 3 ? 8 : 7) : variant === 'two' && ru.opPeriod ? 8 : 7;
      if (ru.nFor && ru.nFor(variant)) n = ru.nFor(variant);
      else if (ru.id === 'dve_rady') n = r.pick([7, 8]); // u "pokračuj" ať se pokračuje v obou řadách
      let res;
      try { res = ru.make(r, grade, n); } catch (e) { continue; }
      const seq = res.seq, L = seq.length;
      if (L < (variant === 'wrong' ? 7 : (ru.minLen || 6))) continue;
      if (!seq.every(x => Number.isInteger(x) && x >= 0 && x <= mx)) continue;
      const ops = res.ops === null ? null : (res.ops || opsOf(seq));
      const t = { kind: 'series', seed: s, grade, max: mx, period: res.period || ru.period || null, rule: ru.id, ruleName: ru.name, topic: ru.topic, variant, seq, ops, mode: cfg.mode };
      if (variant === 'wrong') {
        const p = r.int(2, L - 3); // chyba nikdy na kraji – musí jít poznat z obou stran
        const step = Math.abs(seq[p] - seq[p - 1]);
        const mags = ru.errSteps || (step >= 20 || ru.bigErr ? [10, 2, 3] : step >= 5 ? [2, 3, 10] : [1, 2, 3]);
        let wv = -1;
        for (let k = 0; k < 25; k++) {
          const v = seq[p] + r.pick(mags) * (r.chance(0.5) ? 1 : -1);
          if (v >= 0 && v <= mx && !seq.includes(v)) { wv = v; break; }
        }
        if (wv < 0) continue;
        t.shown = seq.map((x, j) => j === p ? wv : x);
        t.wrongIdx = p; t.wrongVal = wv;
        t.prompt = PROMPTS.wrong;
        t.explanation = `${res.expl} Na ${p + 1}. místě má být ${seq[p]}, ne ${wv}.`;
        return t;
      }
      let hidden = null;
      for (let k = 0; k < 40 && !hidden; k++) {
        let h;
        if (variant === 'next') h = [L - 1];
        else if (variant === 'missing') h = [r.int(1, L - 2)];
        else { const a = r.int(1, L - 3); h = [a, r.int(a + 2, L - 1)]; }
        if (S.hiddenOk(ru, L, h, res.period)) hidden = h;
        if (variant === 'next') break;
      }
      if (!hidden) continue;
      t.hidden = hidden;
      t.ans = hidden.map(j => seq[j]);
      t.shown = seq.map((x, j) => hidden.includes(j) ? null : x);
      t.prompt = (cfg.mode === 'type' ? PROMPTS.type : PROMPTS.choice)[variant];
      const tail = variant === 'next' ? `Další číslo je ${t.ans[0]}.` : hidden.length === 1 ? `Chybí číslo ${t.ans[0]}.` : `Chybí čísla ${t.ans.join(' a ')}.`;
      t.explanation = `${res.expl} ${tail}`;
      if (cfg.mode !== 'type') {
        const h = hidden[0], ans = seq[h];
        const prev = h > 0 ? seq[h - 1] : null, step = h > 0 ? Math.abs(seq[h] - seq[h - 1]) : 1;
        const extra = [ans + 1, ans - 1];
        if (h >= 2) extra.push(prev + (prev - seq[h - 2]));   // "stejný krok jako naposled"
        if (step > 1) extra.push(ans + step, ans - step);
        if (step >= 10) extra.push(ans + 10, ans - 10);
        const must = [];
        if (ru.repeats) must.push(...new Set(seq.filter(x => x !== ans))); // u opakování ať jsou v možnostech i ostatní čísla skupiny
        if (ru.lattice) { const st = ru.lattice === 'step' ? step : ru.lattice; [-3, -2, -1, 1, 2, 3].forEach(m => { const x = ans + m * st; if (x >= 0 && x <= mx) must.push(x); }); }
        const fin = LO.finalize(r, { prompt: t.prompt, correct: LO.numOpt(ans), distractors: LO.numberDistractors(r, ans, { min: 0, max: mx, extra, must: must.slice(0, 6) }), sortNumeric: true, explanation: t.explanation, optKind: 'num' });
        t.options = fin.options; t.answer = fin.answer;
      }
      return t;
    }
    throw new Error('řady: nepodařilo se vytvořit úlohu');
  };

  // Řetízek s kroky pro vysvětlení: 3 +5 8 +5 13 …
  S.chainHTML = function (t) {
    const nums = t.seq.map((x, j) => {
      const cls = t.variant === 'wrong' && j === t.wrongIdx ? 'fixnum' : t.hidden && t.hidden.includes(j) ? 'ansnum' : '';
      return `<span class="cnum ${cls}">${x}</span>`;
    });
    if (!t.ops) return `<div class="chain">${nums.join('<span class="csep">,</span>')}</div>`;
    return `<div class="chain">${nums.map((h, j) => j < t.ops.length ? h + `<span class="cop">${t.ops[j]}</span>` : h).join('')}</div>`;
  };
})();
