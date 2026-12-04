'use strict';
// Databáze typů úloh. Každý typ má generátor gen(rng, level) -> úloha s 8 možnostmi.
// Úroveň 0 = 1. třída (kat. A1), 1 = 2. třída (kat. A2), 2 = 3. třída (kat. A), 3 = těžší (kat. A).
// Úroveň 0 se tvoří jako úroveň 1 s příznakem o.a1 (jednodušší čísla a pravidla, bez násobení).
(function () {
  const D = LO.draw;
  const T = LO.TYPES = [];
  const reg = d => T.push(d);
  const num = LO.numOpt;
  const BASIC = ['circle', 'square', 'triangle', 'star', 'diamond', 'heart', 'hexagon'];
  const COLS = ['red', 'blue', 'green', 'yellow', 'purple']; // bez oranžové – plete se s červenou

  // ---------------------------------------------------------------- 1. Číselné řady
  reg({
    id: 'cisla', name: 'Číselné řady', icon: '🔢', levels: [0, 1, 2, 3],
    desc: 'Čísla jdou za sebou podle pravidla (přičítání, odčítání, střídání…). Najdi pravidlo a doplň číslo místo otazníku.',
    gen(r, L, o = {}) {
      const N = 6;
      const mk = f => Array.from({ length: N }, (_, i) => f(i));
      if (o.a1) { // 1. třída: do 20, malé kroky
        const kind = r.pick(['add', 'add', 'sub', 'alt']);
        let seq, expl;
        if (kind === 'add') { const k = r.int(1, 3), s0 = r.int(0, 20 - 5 * k); seq = mk(i => s0 + i * k); expl = `Každé další číslo je o ${k} větší.`; }
        else if (kind === 'sub') { const k = r.int(1, 3), s0 = 5 * k + r.int(0, 20 - 5 * k); seq = mk(i => s0 - i * k); expl = `Každé další číslo je o ${k} menší.`; }
        else { const a = r.int(1, 3); let b = r.int(1, 3); if (a === b) b = a === 3 ? 1 : a + 1; seq = [r.int(0, 5)]; for (let i = 1; i < N; i++) seq.push(seq[i - 1] + (i % 2 ? a : b)); expl = `Střídavě přičítáme ${a} a ${b}.`; }
        const ans = seq[N - 1];
        return LO.finalize(r, {
          prompt: 'Které číslo patří místo otazníku?', stimulus: `<div class="seq">${seq.map((x, i) => i === N - 1 ? '<span class="q">?</span>' : `<span>${x}</span>`).join('')}</div>`, optKind: 'num', sortNumeric: true,
          correct: num(ans), distractors: LO.numberDistractors(r, ans, { extra: [ans + 1, ans - 1, seq[N - 2] + (seq[N - 2] - seq[N - 3])], min: 0, max: 25 }),
          explanation: `${expl} Místo otazníku patří ${ans}.`,
        });
      }
      const R = {
        add() { const k = r.int(L === 1 ? 1 : 2, L === 1 ? 5 : L === 2 ? 9 : 15), s = r.int(0, L === 1 ? 15 : 40); return { seq: mk(i => s + i * k), expl: `Každé další číslo je o ${k} větší.` }; },
        sub() { const k = r.int(2, L === 1 ? 4 : 9), s = k * (N - 1) + r.int(1, L === 1 ? 12 : 40); return { seq: mk(i => s - i * k), expl: `Každé další číslo je o ${k} menší.` }; },
        alt() {
          const a = r.int(1, 5); let b = r.int(1, 5); if (a === b) b = a + r.int(1, 3);
          const seq = [r.int(0, 10)]; for (let i = 1; i < N; i++) seq.push(seq[i - 1] + (i % 2 ? a : b));
          return { seq, expl: `Střídavě přičítáme ${a} a ${b}.` };
        },
        altPM() {
          const a = r.int(3, 9), b = r.int(1, a - 1);
          const seq = [r.int(1, 15)]; for (let i = 1; i < N; i++) seq.push(seq[i - 1] + (i % 2 ? a : -b));
          return { seq, expl: `Střídavě přičítáme ${a} a odečítáme ${b}.` };
        },
        grow() {
          const d = r.int(1, 3); const seq = [r.int(1, 10)];
          for (let i = 1; i < N; i++) seq.push(seq[i - 1] + d + i - 1);
          return { seq, expl: `Přičítáme postupně ${d}, ${d + 1}, ${d + 2}, ${d + 3}… – pokaždé o 1 víc.` };
        },
        dbl() { const s = r.int(1, 3); return { seq: mk(i => s * 2 ** i), expl: 'Každé další číslo je dvakrát větší než to před ním.' }; },
        inter() {
          const a0 = r.int(1, 10), b0 = r.int(12, 30), sa = r.int(1, 4), sb = r.pick([-2, -1, 2, 3, 5, 10]);
          return {
            seq: mk(i => i % 2 === 0 ? a0 + (i / 2) * sa : b0 + ((i - 1) / 2) * sb),
            expl: `Jsou to dvě řady v sobě: čísla na 1., 3. a 5. místě rostou o ${sa}, čísla na 2., 4. a 6. místě ${sb > 0 ? 'rostou o ' + sb : 'klesají o ' + (-sb)}.`,
          };
        },
        fib() { const seq = [r.int(1, 3), r.int(1, 4)]; while (seq.length < N + 1) seq.push(seq[seq.length - 1] + seq[seq.length - 2]); return { seq, expl: 'Každé číslo je součtem dvou čísel před ním.' }; },
        sq() { const s = r.int(1, 3); return { seq: mk(i => (s + i) ** 2), expl: `Jsou to čísla ${s}×${s}, ${s + 1}×${s + 1}, ${s + 2}×${s + 2}… (každé číslo krát samo sebe).` }; },
      };
      const pool = L === 1 ? ['add', 'add', 'sub', 'alt'] : L === 2 ? ['add', 'sub', 'alt', 'altPM', 'grow', 'dbl'] : ['altPM', 'grow', 'dbl', 'inter', 'fib', 'sq'];
      const { seq, expl } = R[r.pick(pool)]();
      const hide = (L === 1 || r.chance(0.6)) ? seq.length - 1 : r.int(2, seq.length - 2);
      const ans = seq[hide];
      const stim = `<div class="seq">${seq.map((x, i) => i === hide ? '<span class="q">?</span>' : `<span>${x}</span>`).join('')}</div>`;
      const extra = [ans + 1, ans - 1];
      if (hide >= 2) extra.push(seq[hide - 1] + (seq[hide - 1] - seq[hide - 2]));
      if (L > 1) extra.push(ans + 10, ans - 10);
      return LO.finalize(r, {
        prompt: 'Které číslo patří místo otazníku?', stimulus: stim, optKind: 'num', sortNumeric: true,
        correct: num(ans), distractors: LO.numberDistractors(r, ans, { extra, min: 0 }),
        explanation: `${expl} Místo otazníku patří ${ans}.`,
      });
    },
  });

  // ---------------------------------------------------------------- 2. Obrázkové řady
  const BORDER = [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0]]; // po směru hodin
  const grid3 = (dots) => {
    let s = '';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += `<rect x="${14 + j * 24}" y="${14 + i * 24}" width="24" height="24" fill="#fff" stroke="#90a4ae" stroke-width="1.5"/>`;
    dots.forEach(([p, col, rr]) => { const [i, j] = BORDER[p]; s += `<circle cx="${26 + j * 24}" cy="${26 + i * 24}" r="${rr}" fill="${D.COLORS[col]}" stroke="rgba(0,0,0,.45)" stroke-width="1.2"/>`; });
    return s;
  };
  const turnText = { 45: 'osminu otáčky (45°)', 90: 'čtvrt otáčky (90°)', 135: 'tři osminy otáčky (135°)' };
  reg({
    id: 'rady', name: 'Obrázkové řady', icon: '➡️', levels: [0, 1, 2, 3],
    desc: 'Obrázky se mění podle pravidla – otáčí se, přibývají, opakují se nebo se posouvají. Co bude dál?',
    gen(r, L, o = {}) {
      const v = r.pick(o.a1 ? ['count', 'cycle', 'rot'] : L === 1 ? ['rot', 'count', 'cycle'] : L === 2 ? ['rot', 'cycle', 'dot', 'count'] : ['rot', 'cycle', 'dot2', 'dot']);
      const n = L === 1 ? 4 : 5;
      const row = frames => `<div class="row">${frames.join('')}${D.qcell()}</div>`;
      const prompt = 'Který obrázek bude následovat místo otazníku?';
      if (v === 'rot') {
        const mag = L === 1 ? 90 : L === 2 ? r.pick([45, 90]) : r.pick([45, 135]);
        const dir = r.pick([1, -1]);
        const start = r.int(0, 7) * 45;
        const ang = i => ((start + i * mag * dir) % 360 + 360) % 360;
        const col = r.pick(COLS);
        const pic = a => D.shape('arrow', 50, 50, 36, { color: col, rot: a });
        const frames = Array.from({ length: n }, (_, i) => D.cell(pic(ang(i))));
        const ans = ang(n);
        const opts = [0, 45, 90, 135, 180, 225, 270, 315].map(a => ({ key: 'a' + a, html: D.plain(pic(a)) }));
        return LO.finalize(r, {
          prompt, stimulus: row(frames), correct: opts.find(o => o.key === 'a' + ans), distractors: r.shuffle(opts),
          explanation: `Šipka se pokaždé otočí o ${turnText[mag]} ${dir > 0 ? 'po směru' : 'proti směru'} hodinových ručiček.`,
        });
      }
      if (v === 'count') {
        const step = L === 1 && !o.a1 ? 1 : r.pick([1, 2]);
        const start = step === 1 ? r.int(1, 3) : 1;
        const kind = r.pick(['circle', 'star', 'heart', 'square', 'triangle']), col = r.pick(COLS);
        const frames = Array.from({ length: 4 }, (_, i) => D.cell(D.items(start + i * step, kind, col)));
        const ans = start + 4 * step;
        const mk = k => ({ key: 'c' + k, html: D.plain(D.items(k, kind, col)), k });
        const all = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(mk);
        const ds = all.filter(o => o.k !== ans).sort((a, b) => Math.abs(a.k - ans) - Math.abs(b.k - ans));
        return LO.finalize(r, {
          prompt, stimulus: `<div class="row">${frames.join('')}${D.qcell()}</div>`, correct: all[ans - 1], distractors: ds,
          explanation: `Pokaždé ${step === 1 ? 'přibude jeden tvar' : 'přibudou dva tvary'}. V dalším políčku jich bude ${ans}.`,
        });
      }
      if (v === 'cycle') {
        const shapes = r.sample(BASIC, 3);
        const pc = L === 1 ? 3 : L === 2 ? 2 : 4;
        const colors = r.sample(['red', 'blue', 'green', 'purple', 'yellow', 'black'], Math.max(3, pc));
        const len = L === 1 ? 5 : 6;
        const it = i => ({ s: shapes[i % 3], c: L === 1 ? colors[i % 3] : colors[i % pc] });
        const pic = o => D.shape(o.s, 50, 50, 30, { color: o.c });
        const frames = Array.from({ length: len }, (_, i) => D.cell(pic(it(i))));
        const a = it(len);
        const mk = o => ({ key: o.s + o.c, html: D.plain(pic(o)), o });
        const combos = [];
        const usedCols = L === 1 ? colors.slice(0, 3) : colors.slice(0, pc);
        shapes.forEach(s => usedCols.forEach(c => combos.push(mk({ s, c }))));
        r.sample(BASIC.filter(s => !shapes.includes(s)), 2).forEach(s => combos.push(mk({ s, c: a.c })));
        const ds = r.shuffle(combos).sort((x, y) => ((x.o.s !== a.s) + (x.o.c !== a.c)) - ((y.o.s !== a.s) + (y.o.c !== a.c)));
        const expl = L === 1
          ? `Obrázky se opakují stále dokola po třech. Další bude ${D.desc(a.s, a.c)}.`
          : `Tvary se opakují po třech a barvy po ${pc === 2 ? 'dvou' : 'čtyřech'} – sleduj tvar a barvu odděleně. Další bude ${D.desc(a.s, a.c)}.`;
        return LO.finalize(r, { prompt, stimulus: row(frames), correct: mk(a), distractors: ds, explanation: expl });
      }
      if (v === 'dot') {
        const step = L === 2 ? r.pick([1, 1, 2]) : r.pick([2, 3]);
        const dir = r.pick([1, -1]), start = r.int(0, 7), col = r.pick(COLS);
        const pos = i => (((start + i * step * dir) % 8) + 8) % 8;
        const frames = Array.from({ length: 4 }, (_, i) => D.cell(grid3([[pos(i), col, 9]])));
        const ans = pos(4);
        const all = BORDER.map((_, p) => ({ key: 'p' + p, html: D.plain(grid3([[p, col, 9]])) }));
        return LO.finalize(r, {
          prompt, stimulus: `<div class="row">${frames.join('')}${D.qcell()}</div>`, correct: all[ans], distractors: r.shuffle(all),
          explanation: `Puntík se pokaždé posune po okraji o ${step} ${step === 1 ? 'políčko' : 'políčka'} ${dir > 0 ? 'po směru' : 'proti směru'} hodinových ručiček.`,
        });
      }
      // dot2: dva puntíky, každý jinak
      const sa = r.pick([1, 2]), sb = r.pick([1, 2, 3]), a0 = r.int(0, 7), b0 = r.int(0, 7);
      const pa = i => (a0 + i * sa) % 8, pb = i => (((b0 - i * sb) % 8) + 8) % 8;
      const pic = (x, y) => grid3([[x, 'red', 11], [y, 'blue', 7]]);
      const frames = Array.from({ length: 4 }, (_, i) => D.cell(pic(pa(i), pb(i))));
      const ax = pa(4), ay = pb(4);
      const mk = (x, y) => ({ key: x + '-' + y, html: D.plain(pic(x, y)) });
      const ds = [mk(pa(3), ay), mk(ax, pb(3)), mk(pa(5), ay), mk(ax, pb(5)), mk(ay, ax), mk((ax + 4) % 8, ay), mk(ax, (ay + 4) % 8), mk(pa(3), pb(3)), mk((a0 + 4 * sa + 1) % 8, (ay + 1) % 8)];
      for (let i = 0; i < 20; i++) ds.push(mk(r.int(0, 7), r.int(0, 7)));
      return LO.finalize(r, {
        prompt, stimulus: `<div class="row">${frames.join('')}${D.qcell()}</div>`, correct: mk(ax, ay), distractors: ds,
        explanation: `Červený puntík jde po směru hodinových ručiček o ${sa} ${sa === 1 ? 'políčko' : 'políčka'}, modrý proti směru o ${sb} ${sb === 1 ? 'políčko' : 'políčka'}. Sleduj každý puntík zvlášť.`,
      });
    },
  });

  // ---------------------------------------------------------------- 3. Tabulka 3×3 (latinský čtverec)
  reg({
    id: 'matice', name: 'Tabulka 3×3', icon: '🔳', levels: [0, 1, 2, 3],
    desc: 'V každém řádku i sloupci je každý tvar (barva, počet) právě jednou. Který obrázek chybí? (Typ z ukázky kategorie A2.)',
    gen(r, L, o = {}) {
      const shapes = r.sample(BASIC, 3);
      const colors = r.sample(COLS, 3);
      const a1 = !!o.a1; // 1. třída: tvar a barva jdou spolu – sleduje se jen jedna věc
      const rp = r.shuffle([0, 1, 2]), cp = r.shuffle([0, 1, 2]);
      const A = (i, j) => (rp[i] + cp[j]) % 3, B = (i, j) => (rp[i] + 2 * cp[j]) % 3;
      const cperm = r.shuffle([0, 1, 2]);
      const cellOf = (i, j) => a1 ? { s: A(i, j), n: 0, c: A(i, j) } : L === 1 ? { s: A(i, j), n: 0, c: B(i, j) } : L === 2 ? { s: A(i, j), n: B(i, j), c: 0 } : { s: A(i, j), n: B(i, j), c: cperm[B(i, j)] };
      const pic = o => D.items(o.n + 1, shapes[o.s], colors[o.c]);
      const [qi, qj] = L === 1 && !a1 ? [2, 2] : [r.int(0, 2), r.int(0, 2)];
      let g = '';
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        g += `<g transform="translate(${j * 100} ${i * 100})"><rect x="0" y="0" width="100" height="100" fill="${i === qi && j === qj ? '#fff8e1' : '#fff'}" stroke="#607d8b" stroke-width="2"/>${i === qi && j === qj ? D.qtext(50, 50) : pic(cellOf(i, j))}</g>`;
      }
      const stim = D.svg(302, 302, `<g transform="translate(1 1)">${g}</g>`, 'matrix');
      const a = cellOf(qi, qj);
      const key = o => `${o.s}${o.n}${o.c}`;
      const mk = o => ({ key: key(o), html: D.plain(pic(o)), o });
      const combos = [];
      for (let s = 0; s < 3; s++) for (let x = 0; x < 3; x++) {
        if (L === 1) combos.push({ s, n: 0, c: x });
        else if (L === 2) combos.push({ s, n: x, c: 0 });
        else for (let c = 0; c < 3; c++) combos.push({ s, n: x, c });
      }
      const dist = o => (o.s !== a.s) + (o.n !== a.n) + (o.c !== a.c);
      const ds = r.shuffle(combos).sort((x, y) => dist(x) - dist(y)).map(mk);
      const what = a1 ? 'každý obrázek' : L === 1 ? 'každý tvar a každá barva' : L === 2 ? 'každý tvar a každý počet' : 'každý tvar, každý počet i každá barva';
      return LO.finalize(r, {
        prompt: 'Co patří místo otazníku?', stimulus: stim, correct: mk(a), distractors: ds,
        explanation: `V každém řádku i sloupci je ${what} právě jednou. Místo otazníku patří: ${L === 1 ? '' : (a.n + 1) + '× '}${D.desc(shapes[a.s], colors[a.c])}.`,
      });
    },
  });

  // ---------------------------------------------------------------- 3b. Rámeček a obrázek (podle ukázky kategorie A)
  // Černobílé jako oficiální ukázka. Políčko = rámeček + (na L3 čáry) + malý obrázek uvnitř.
  // Každá vrstva je latinský čtverec; mezi chybnými možnostmi jsou i "neúplné" obrázky (jen rámeček / jen vnitřek).
  const FR = {
    outer: [
      { k: 'sq', name: 'čtverec', svg: '<rect x="14" y="14" width="72" height="72" fill="none"/>' },
      { k: 'ci', name: 'kruh', svg: '<circle cx="50" cy="50" r="37" fill="none"/>' },
      { k: 'no', name: 'bez rámečku', svg: '' },
      { k: 'di', name: 'velký kosočtverec', svg: '<polygon points="50,9 91,50 50,91 9,50" fill="none"/>' },
    ],
    lines: [
      // čáry nekončí uprostřed – malý obrázek uvnitř tak zůstane vždy dobře vidět
      { k: 'x', name: 'křížek ×', svg: '<line x1="27" y1="27" x2="38" y2="38"/><line x1="62" y1="62" x2="73" y2="73"/><line x1="73" y1="27" x2="62" y2="38"/><line x1="38" y1="62" x2="27" y2="73"/>' },
      { k: 'p', name: 'křížek +', svg: '<line x1="50" y1="21" x2="50" y2="34"/><line x1="50" y1="66" x2="50" y2="79"/><line x1="21" y1="50" x2="34" y2="50"/><line x1="66" y1="50" x2="79" y2="50"/>' },
      { k: 'n', name: 'bez čar', svg: '' },
    ],
    inner: [
      { k: 'dot', name: 'puntík', svg: '<circle cx="50" cy="50" r="10" fill="#263238" stroke="none"/>' },
      // (malý kosočtverec se pod čarami × pletl se čtverečkem – proto trojúhelníček)
      { k: 'tri', name: 'trojúhelníček', svg: '<polygon points="50,37 63,61 37,61" fill="#263238" stroke="none"/>' },
      { k: 'sq', name: 'čtvereček', svg: '<rect x="40" y="40" width="20" height="20" fill="#263238" stroke="none"/>' },
      { k: 'ring', name: 'kroužek', svg: '<circle cx="50" cy="50" r="11" fill="#fff"/>' },
    ],
  };
  reg({
    id: 'ramecek', name: 'Rámeček a obrázek', icon: '🖼️', levels: [0, 1, 2, 3],
    desc: 'Každé políčko je rámeček a malý obrázek uvnitř. V každém řádku i sloupci je každý rámeček i každý obrázek jen jednou. (Podle ukázky kategorie A, černobíle.)',
    gen(r, L) {
      const O = r.sample(FR.outer, 3), I = r.sample(FR.inner, 3), LN = r.sample(FR.lines, 3);
      const rp = r.shuffle([0, 1, 2]), cp = r.shuffle([0, 1, 2]), lp = r.shuffle([0, 1, 2]);
      const A = (i, j) => (rp[i] + cp[j]) % 3, B = (i, j) => (rp[i] + 2 * cp[j]) % 3;
      const cellOf = (i, j) => ({ o: A(i, j), n: B(i, j), l: L === 3 ? lp[A(i, j)] : -1 });
      const layers = c => [c.o >= 0 ? O[c.o] : null, c.l >= 0 ? LN[c.l] : null, c.n >= 0 ? I[c.n] : null];
      const pic = c => `<g stroke="#263238" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${layers(c).map(x => x ? x.svg : '').join('')}</g>`;
      const key = c => layers(c).map(x => x && x.svg ? x.k : '-').join('|'); // podle vzhledu: "bez rámečku" = žádný rámeček
      const [qi, qj] = L === 1 ? [2, 2] : [r.int(0, 2), r.int(0, 2)];
      let g = '';
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const q = i === qi && j === qj;
        g += `<g transform="translate(${j * 100} ${i * 100})"><rect width="100" height="100" fill="${q ? '#fff8e1' : '#fff'}" stroke="#607d8b" stroke-width="2"/>${q ? D.qtext(50, 50) : pic(cellOf(i, j))}</g>`;
      }
      const a = cellOf(qi, qj);
      const mk = c => ({ key: key(c), html: D.plain(pic(c)), c });
      const combos = [];
      for (let o = 0; o < 3; o++) for (let n = 0; n < 3; n++) {
        if (L === 3) for (let l = 0; l < 3; l++) combos.push({ o, n, l }); else combos.push({ o, n, l: -1 });
      }
      const diff = c => (c.o !== a.o) + (c.n !== a.n) + (c.l !== a.l);
      const near = r.shuffle(combos.filter(c => diff(c) === 1)).map(mk);
      const partial = r.shuffle([{ o: a.o, n: -1, l: a.l }, { o: -1, n: a.n, l: a.l }, ...(L === 3 ? [{ o: a.o, n: a.n, l: -1 }] : [])]).map(mk).filter(x => x.key !== '-|-|-');
      const rest = r.shuffle(combos.filter(c => diff(c) > 1)).map(mk);
      // 3–4 téměř správné, 2 neúplné, zbytek ostatní kombinace
      const ds = [...near.slice(0, L === 3 ? 4 : 3), ...partial.slice(0, 2), ...near.slice(L === 3 ? 4 : 3), ...rest];
      const [fo, fl, fi] = layers(a);
      const desc = `${fo.k === 'no' ? 'žádný rámeček' : fo.name}${L === 3 ? ', ' + fl.name : ''} a uvnitř ${fi.name}`;
      const what = L === 3 ? 'každý rámeček, každé čáry i každý obrázek uvnitř' : 'každý rámeček i každý obrázek uvnitř';
      return LO.finalize(r, {
        prompt: 'Co patří místo otazníku?', stimulus: D.svg(302, 302, `<g transform="translate(1 1)">${g}</g>`, 'matrix'),
        correct: mk(a), distractors: ds,
        explanation: `Sleduj zvlášť rámečky${L === 3 ? ', čáry' : ''} a obrázky uvnitř: v každém řádku i sloupci je ${what} právě jednou. Místo otazníku patří: ${desc}.`,
      });
    },
  });

  // ---------------------------------------------------------------- 4. Skládání obrázků (překrývání)
  const EL = {
    h: '<line x1="12" y1="50" x2="88" y2="50"/>', v: '<line x1="50" y1="12" x2="50" y2="88"/>',
    d1: '<line x1="37" y1="37" x2="63" y2="63"/>', d2: '<line x1="63" y1="37" x2="37" y2="63"/>',
    o: '<circle cx="50" cy="50" r="24" fill="none"/>', dot: '<circle cx="50" cy="50" r="8" fill="#263238"/>',
    tl: '<rect x="12" y="12" width="17" height="17" fill="#263238"/>', br: '<polygon points="88,88 88,64 64,88" fill="#263238"/>',
  };
  const ELK = Object.keys(EL);
  const elPic = set => `<g stroke="#263238" stroke-width="5" stroke-linecap="round">${ELK.filter(k => set.includes(k)).map(k => EL[k]).join('')}</g>`;
  const setKey = s => ELK.filter(k => s.includes(k)).join('+') || 'empty';
  reg({
    id: 'prekryv', name: 'Skládání obrázků', icon: '🧩', levels: [2, 3],
    desc: 'Třetí obrázek v řádku vznikne z prvních dvou – položením přes sebe, nebo tak, že stejné čáry zmizí. (Podobné ukázce kategorie A.)',
    gen(r, L) {
      const rule = L === 2 ? 'or' : r.pick(['xor', 'xor', 'and']);
      const f = { or: (a, b) => [...new Set([...a, ...b])], xor: (a, b) => [...a.filter(x => !b.includes(x)), ...b.filter(x => !a.includes(x))], and: (a, b) => a.filter(x => b.includes(x)) };
      const rows = [];
      while (rows.length < 3) {
        const a = r.sample(ELK, L === 2 ? r.int(1, 2) : r.int(2, 3));
        const b = r.sample(ELK, L === 2 ? r.int(1, 2) : r.int(2, 3));
        const inter = f.and(a, b), c = f[rule](a, b);
        if (setKey(a) === setKey(b) || c.length === 0) continue;
        if (rule === 'or' && (setKey(c) === setKey(a) || setKey(c) === setKey(b))) continue;
        // u "přes sebe" musí aspoň jeden vzorový řádek mít společnou čáru – jinak nejde poznat, jestli společné čáry zmizí
        if (rule === 'or' && rows.length === 1 && f.and(rows[0][0], rows[0][1]).length === 0 && inter.length === 0) continue;
        if (rule !== 'or' && inter.length === 0) continue;
        if (rule === 'and' && (setKey(inter) === setKey(a) || setKey(inter) === setKey(b))) continue;
        rows.push([a, b, c]);
      }
      let g = '';
      rows.forEach((row, i) => row.forEach((s, j) => {
        const q = i === 2 && j === 2;
        g += `<g transform="translate(${j * 100} ${i * 100})"><rect width="100" height="100" fill="${q ? '#fff8e1' : '#fff'}" stroke="#607d8b" stroke-width="2"/>${q ? D.qtext(50, 50) : elPic(s)}</g>`;
      }));
      const [a, b, c] = rows[2];
      const mk = s => ({ key: setKey(s), html: D.plain(elPic(s)) });
      const ds = [mk(f.or(a, b)), mk(f.xor(a, b)), mk(f.and(a, b)), mk(a), mk(b)];
      r.shuffle(ELK).forEach(k => { if (c.includes(k)) { if (c.length > 1) ds.push(mk(c.filter(x => x !== k))); } else ds.push(mk([...c, k])); });
      const expl = { or: 'Třetí obrázek v každém řádku vznikne tak, že první dva položíme přes sebe.', xor: 'Položíme první dva obrázky přes sebe, ale to, co je v obou, zmizí.', and: 'Ve třetím obrázku zůstane jen to, co mají první dva obrázky společné.' }[rule];
      return LO.finalize(r, {
        prompt: 'Co patří místo otazníku?', stimulus: D.svg(302, 302, `<g transform="translate(1 1)">${g}</g>`, 'matrix'),
        correct: mk(c), distractors: ds.filter(d => d.key !== 'empty'), explanation: expl,
      });
    },
  });

  // ---------------------------------------------------------------- 5. Obrázkové sudoku 4×4
  const sdCands = (g, i, j) => {
    const used = new Set();
    for (let k = 0; k < 4; k++) { if (g[i][k] != null) used.add(g[i][k]); if (g[k][j] != null) used.add(g[k][j]); }
    const bi = i - i % 2, bj = j - j % 2;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const v = g[bi + a][bj + b]; if (v != null) used.add(v); }
    return [0, 1, 2, 3].filter(v => !used.has(v));
  };
  // V kolikátém kole doplňování "jediné možnosti" se vyplní políčko (qi,qj); 0 = vůbec.
  const sdPassOf = (g0, qi, qj) => {
    const g = g0.map(x => x.slice());
    for (let pass = 1; pass <= 16; pass++) {
      const fills = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (g[i][j] == null) { const c = sdCands(g, i, j); if (c.length === 1) fills.push([i, j, c[0]]); }
      if (!fills.length) return 0;
      for (const [i, j, v] of fills) { g[i][j] = v; if (i === qi && j === qj) return pass; }
    }
    return 0;
  };
  reg({
    id: 'sudoku', name: 'Obrázkové sudoku', icon: '🟦', levels: [0, 1, 2, 3],
    desc: 'V každém řádku, sloupci i čtverci 2×2 je každý obrázek právě jednou. Co patří na otazník?',
    gen(r, L, o = {}) {
      const base = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
      const ord = () => { const o = []; r.shuffle([0, 1]).forEach(b => r.shuffle([0, 1]).forEach(x => o.push(b * 2 + x))); return o; };
      const ro = ord(), co = ord(), sym = r.shuffle([0, 1, 2, 3]), tr = r.chance(0.5);
      const sol = Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => sym[tr ? base[co[j]][ro[i]] : base[ro[i]][co[j]]]));
      const blanksN = o.a1 ? 3 : L === 1 ? 4 : L === 2 ? 7 : 10;
      let grid, q;
      for (let tries = 0; ; tries++) {
        if (tries > 300) throw new Error('sudoku');
        q = [r.int(0, 3), r.int(0, 3)];
        const cells = [];
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== q[0] || j !== q[1]) cells.push([i, j]);
        const bl = [q, ...r.sample(cells, blanksN - 1)];
        grid = sol.map(x => x.slice()); bl.forEach(([i, j]) => grid[i][j] = null);
        if (new Set(grid.flat().filter(v => v != null)).size < 4) continue; // všechny 4 obrázky musí být v mřížce vidět
        const pass = sdPassOf(grid, q[0], q[1]);
        if (L === 1 && pass === 1) break;
        if (L === 2 && pass === 2) break;
        if (L === 3 && (pass >= 3 || (tries > 150 && pass === 2))) break;
      }
      const sh = r.sample(BASIC, 4), cl = r.sample(['red', 'blue', 'green', 'yellow', 'purple'], 4);
      const pic = (v, x, y, rr) => D.shape(sh[v], x, y, rr, { color: cl[v] });
      let g = '';
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const isq = i === q[0] && j === q[1];
        g += `<rect x="${j * 60}" y="${i * 60}" width="60" height="60" fill="${isq ? '#fff8e1' : '#fff'}" stroke="#90a4ae" stroke-width="1.5"/>`;
        if (isq) g += D.qtext(j * 60 + 30, i * 60 + 30, 36);
        else if (grid[i][j] != null) g += pic(grid[i][j], j * 60 + 30, i * 60 + 30, 19);
      }
      g += `<rect x="0" y="0" width="240" height="240" fill="none" stroke="#37474f" stroke-width="4"/><line x1="120" y1="0" x2="120" y2="240" stroke="#37474f" stroke-width="4"/><line x1="0" y1="120" x2="240" y2="120" stroke="#37474f" stroke-width="4"/>`;
      const ans = sol[q[0]][q[1]];
      const opts = [0, 1, 2, 3].map(v => ({ key: 'u' + v, html: D.plain(pic(v, 50, 50, 30)) }));
      const extraSh = BASIC.filter(s => !sh.includes(s));
      const others = [];
      for (let k = 0; k < 4; k++) { const s = extraSh[k % extraSh.length], c = cl[(k + 1) % 4]; others.push({ key: 'x' + s + c + k, html: D.plain(D.shape(s, 50, 50, 30, { color: c })) }); }
      return LO.finalize(r, {
        prompt: 'Který obrázek patří místo otazníku?', stimulus: D.svg(244, 244, `<g transform="translate(2 2)">${g}</g>`, 'sudoku'),
        correct: opts[ans], distractors: [...opts.filter((_, v) => v !== ans), ...others],
        explanation: `V každém řádku, sloupci i malém čtverci ze 4 políček je každý obrázek právě jednou. ${L === 1 ? 'Podívej se na řádek, sloupec i čtverec s otazníkem dohromady: zbude jen jeden obrázek, který v nich ještě není' : 'Doplň nejdřív políčka, kde je jasné, co tam patří, a pak to s otazníkem'} – je to ${D.desc(sh[ans], cl[ans])}.`,
      });
    },
  });

  // ---------------------------------------------------------------- 6. Co sem nepatří
  const CHIRAL = [
    [[-25, -35], [25, -35], [25, -20], [-10, -20], [-10, -5], [15, -5], [15, 10], [-10, 10], [-10, 35], [-25, 35]], // F
    [[-25, -35], [-10, -35], [-10, 20], [25, 20], [25, 35], [-25, 35]], // L
    [[-20, -35], [-10, -35], [-10, -30], [28, -14], [-10, 2], [-10, 35], [-20, 35]], // vlajka
    [[-25, -35], [20, -35], [20, 5], [-5, 5], [-5, 35], [-25, 35]], // P (bez díry)
  ];
  LO._CHIRAL = CHIRAL; // kontroluje tests/selftest.html: zrcadlo nesmí jít získat otočením
  reg({
    id: 'nepatri', name: 'Co sem nepatří?', icon: '🙃', levels: [0, 1, 2, 3],
    desc: 'Sedm obrázků má něco společného, jeden je jiný. Najdi ho.',
    gen(r, L, o = {}) {
      const v = r.pick(o.a1 ? ['shape', 'count', 'count'] : L === 1 ? ['count', 'shape'] : L === 2 ? ['mirror', 'mirror', 'count'] : ['mirror', 'count']);
      const cards = []; let odd, expl;
      if (v === 'count') {
        const k = o.a1 ? r.int(2, 4) : L === 1 ? r.int(3, 5) : L === 2 ? r.int(4, 6) : r.int(6, 8), ko = k + r.pick([-1, 1]);
        odd = r.int(0, 7);
        for (let c = 0; c < 8; c++) {
          const cnt = c === odd ? ko : k;
          const gs = L === 1 ? 3 : 4, sp = gs === 3 ? 28 : 21, rr = gs === 3 ? 11 : 8.5, off = gs === 3 ? 22 : 18.5;
          const slots = r.sample(Array.from({ length: gs * gs }, (_, i) => i), cnt);
          cards.push(slots.map(s => D.shape(r.pick(BASIC), off + (s % gs) * sp, off + Math.floor(s / gs) * sp, rr, { color: r.pick(COLS) })).join(''));
        }
        expl = `Na všech ostatních obrázcích ${D.countPhrase(k, 'tvar', 'tvary', 'tvarů')}, na tomto ${D.countPhrase(ko, 'tvar', 'tvary', 'tvarů')}.`;
      } else if (v === 'shape') {
        const [main, other] = r.pick([['triangle', 'square'], ['square', 'pentagon'], ['circle', 'hexagon'], ['star', 'plus'], ['triangle', 'diamond']]);
        odd = r.int(0, 7);
        // každá barva právě dvakrát – jinak by "jediná modrá" byla taky obhajitelná odpověď
        const four = r.sample(COLS, 4), cc = r.shuffle([...four, ...four]);
        for (let c = 0; c < 8; c++) cards.push(D.shape(c === odd ? other : main, 50, 50, r.int(22, 34), { color: cc[c], rot: r.int(0, 11) * 30 }));
        expl = `Všechny ostatní jsou ${D.SHAPES[main].pl} (různě velké, barevné${main === 'circle' ? '' : ' a otočené'}), tento je ${D.SHAPES[other].name}.`;
      } else {
        const poly = L === 2 ? r.pick([CHIRAL[0], CHIRAL[2], CHIRAL[3]]) : r.pick(CHIRAL), col = r.pick(['blue', 'green', 'purple', 'red']);
        const scs = Array.from({ length: 8 }, () => L === 3 ? 0.75 + r.int(0, 6) * 0.05 : 1);
        const angles = r.shuffle([0, 45, 90, 135, 180, 225, 270, 315]);
        odd = r.int(0, 7);
        for (let c = 0; c < 8; c++) cards.push(`<g transform="translate(50 50) rotate(${angles[c]}) scale(${scs[c]})${c === odd ? ' scale(-1 1)' : ''}"><polygon points="${D.pts(poly)}" fill="${D.COLORS[col]}" stroke="rgba(0,0,0,.3)" stroke-width="1.2"/></g>`);
        expl = `Všechny obrázky jsou stejný tvar, jen různě otočený${L === 3 ? ' a různě velký' : ''}. Tento je navíc zrcadlově obrácený – otáčením ho nikdy nedostaneš.`;
      }
      if (new Set(cards).size !== 8) throw new Error('nepatri: stejné obrázky'); // makeTask zkusí jiné zadání
      const opts = cards.map((c, i) => ({ key: 'k' + i, html: D.plain(c) }));
      return LO.finalize(r, { prompt: 'Který obrázek sem nepatří?', correct: opts[odd], distractors: opts.filter((_, i) => i !== odd), explanation: expl });
    },
  });

  // ---------------------------------------------------------------- 7. Zrcadlo a otáčení
  const TR = {
    id: (i, j, n) => [i, j], mirV: (i, j, n) => [i, n - j], mirH: (i, j, n) => [n - i, j], rot90: (i, j, n) => [j, n - i],
    rot180: (i, j, n) => [n - i, n - j], rot270: (i, j, n) => [n - j, i], tp: (i, j, n) => [j, i], atp: (i, j, n) => [n - j, n - i],
  };
  reg({
    id: 'zrcadlo', name: 'Zrcadlo a otáčení', icon: '🪞', levels: [0, 1, 2, 3],
    desc: 'Jak bude obrázek vypadat v zrcadle nebo po otočení?',
    gen(r, L) {
      const N = L === 1 ? 3 : 4, n = N - 1;
      const colors = L === 1 ? [r.pick(['red', 'blue', 'green'])] : r.sample(['red', 'blue', 'green', 'yellow'], 2);
      const k = L === 1 ? r.int(3, 4) : L === 2 ? r.int(4, 5) : r.int(5, 6);
      let pat, keys;
      const apply = (p, t) => p.map(([i, j, c]) => [...TR[t](i, j, n), c]);
      const key = p => p.map(([i, j, c]) => `${i}${j}${c}`).sort().join('|');
      for (let tries = 0; ; tries++) {
        if (tries > 200) throw new Error('zrcadlo');
        const cells = [];
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) cells.push([i, j]);
        pat = r.sample(cells, k).map(([i, j]) => [i, j, r.pick(colors)]);
        keys = Object.keys(TR).map(t => key(apply(pat, t)));
        if (new Set(keys).size === 8) break;
      }
      const cs = L === 1 ? 26 : 21, size = cs * N;
      const gridPic = (p, ox, oy) => {
        let s = '';
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const f = p.find(c => c[0] === i && c[1] === j);
          s += `<rect x="${ox + j * cs}" y="${oy + i * cs}" width="${cs}" height="${cs}" fill="${f ? D.COLORS[f[2]] : '#fff'}" stroke="#78909c" stroke-width="1.5"/>`;
        }
        return s;
      };
      const t = L === 1 ? 'mirV' : L === 2 ? r.pick(['mirV', 'mirH']) : r.pick(['mirV', 'mirH', 'rot90', 'rot270']);
      const o = (100 - size) / 2;
      const opts = Object.keys(TR).map((tt, idx) => ({ key: keys[idx], html: D.plain(gridPic(apply(pat, tt), o, o)), t: tt }));
      let stim, prompt, expl;
      if (t === 'mirV') {
        stim = D.svg(size + 70, size + 38, gridPic(pat, 10, 10) + `<line x1="${size + 28}" y1="2" x2="${size + 28}" y2="${size + 18}" stroke="#4fc3f7" stroke-width="6"/><text x="${size + 28}" y="${size + 33}" font-size="11" fill="#0277bd" font-family="Segoe UI, Arial" text-anchor="middle">zrcadlo</text>`, 'mirror');
        prompt = 'Zrcadlo stojí vedle obrázku. Jak se v něm obrázek odrazí?';
        expl = 'V zrcadle vedle obrázku se prohodí levá a pravá strana. Co je nahoře, zůstane nahoře.';
      } else if (t === 'mirH') {
        stim = D.svg(size + 20, size + 60, gridPic(pat, 10, 10) + `<line x1="2" y1="${size + 28}" x2="${size + 18}" y2="${size + 28}" stroke="#4fc3f7" stroke-width="6"/><text x="${size / 2 + 10}" y="${size + 50}" font-size="12" fill="#0277bd" font-family="Segoe UI, Arial" text-anchor="middle">hladina vody</text>`, 'mirror');
        prompt = 'Obrázek se odráží ve vodě pod ním. Jak vypadá jeho odraz?';
        expl = 'Při odrazu ve vodě se prohodí horní a dolní strana. Co je vlevo, zůstane vlevo.';
      } else {
        const right = t === 'rot90';
        stim = D.svg(size + 70, size + 20, gridPic(pat, 10, 10) + `<text x="${size + 42}" y="${size / 2 + 10}" font-size="34" text-anchor="middle" dominant-baseline="central" fill="#e65100">${right ? '↻' : '↺'}</text>`, 'mirror');
        prompt = `Jak bude čtverec vypadat, když ho otočíme o čtvrt otáčky ${right ? 'doprava (po směru hodinových ručiček)' : 'doleva (proti směru hodinových ručiček)'}?`;
        expl = right ? 'Po otočení o čtvrt otáčky doprava se horní řádek stane pravým sloupcem.' : 'Po otočení o čtvrt otáčky doleva se horní řádek stane levým sloupcem (čte se zdola nahoru).';
      }
      const vbw = +stim.match(/viewBox="0 0 ([\d.]+) /)[1];
      stim = stim.replace('<svg ', `<svg style="width:${Math.round(vbw * 1.6)}px" `); // stejné měřítko pro zrcadlo, vodu i otočení
      const correct = opts.find(x => x.t === t);
      return LO.finalize(r, { prompt, stimulus: stim, correct, distractors: opts.filter(x => x !== correct), explanation: expl });
    },
  });

  // ---------------------------------------------------------------- 8. Obrázkové rovnice a váhy
  const eqRow = (items, res) => `<div class="eq">${items.join('<b>+</b>')}<b>=</b><span class="${res === '?' ? 'q' : ''}">${res}</span></div>`;
  const scaleSvg = (left, right) => {
    const txt = (arr, cx) => `<text x="${cx}" y="58" font-size="24" text-anchor="middle">${arr.join('')}</text>`;
    return D.svg(260, 110, `<polygon points="130,62 116,100 144,100" fill="#8d6e63"/><line x1="25" y1="62" x2="235" y2="62" stroke="#5d4037" stroke-width="5" stroke-linecap="round"/>
      <path d="M20,64 Q65,82 110,64" fill="#d7ccc8" stroke="#5d4037" stroke-width="2"/><path d="M150,64 Q195,82 240,64" fill="#d7ccc8" stroke="#5d4037" stroke-width="2"/>${txt(left, 65)}${txt(right, 195)}`, 'scale');
  };
  reg({
    id: 'vahy', name: 'Obrázkové rovnice a váhy', icon: '⚖️', levels: [0, 1, 2, 3],
    desc: 'Každé ovoce má svou hodnotu (nebo váhu). Z rovnic a vah zjisti, kolik je místo otazníku.',
    gen(r, L, o = {}) {
      const fr = r.sample(LO.FRUITS, 3);
      const [a, b, c] = fr;
      const v = r.pick(o.a1 ? ['eq0', 'eq1', 'eq1'] : L === 1 ? ['eq1', 'eq1', 'scale1'] : L === 2 ? ['eq2', 'scale2'] : ['eq3', 'scale3', 'eq2']);
      let stim, ans, expl, prompt = 'Kolik je místo otazníku?';
      if (v === 'eq0') { // 1. třída: hodnota prvního ovoce je přímo daná
        const x = r.int(1, 9), y = r.int(1, 9);
        ans = y;
        stim = eqRow([a], x) + eqRow([a, b], x + y) + eqRow([b], '?');
        expl = `${a} = ${x}. ${a} + ${b} = ${x + y}, takže ${b} = ${x + y} − ${x} = ${y}.`;
      } else if (v === 'eq1') {
        const x = r.int(1, o.a1 ? 4 : 5), y = r.int(1, o.a1 ? 5 : 6);
        const askDouble = !o.a1 && r.chance(0.4);
        ans = askDouble ? 2 * y : y;
        stim = eqRow([a, a], 2 * x) + eqRow([a, b], x + y) + eqRow(askDouble ? [b, b] : [b], '?');
        expl = `${a} + ${a} = ${2 * x}, takže ${a} = ${x}. Pak ${b} = ${x + y} − ${x} = ${y}.${askDouble ? ` ${b} + ${b} = ${2 * y}.` : ''}`;
      } else if (v === 'eq2') {
        const x = r.int(1, 5), y = r.int(1, 6), z = r.int(1, 7);
        const askSum = r.chance(0.4);
        ans = askSum ? x + y + z : z;
        stim = eqRow([a, a, a], 3 * x) + eqRow([a, b], x + y) + eqRow([b, c], y + z) + eqRow(askSum ? [a, b, c] : [c], '?');
        expl = `${a} = ${3 * x} : 3 = ${x}. ${b} = ${x + y} − ${x} = ${y}. ${c} = ${y + z} − ${y} = ${z}.${askSum ? ` Dohromady ${x} + ${y} + ${z} = ${ans}.` : ''}`;
      } else if (v === 'eq3') {
        const x = r.int(2, 6), y = r.int(1, 6);
        ans = 2 * y + x;
        stim = eqRow([a, b], x + y) + eqRow([a, a, b], 2 * x + y) + eqRow([b, b, a], '?');
        expl = `Druhý řádek má o jeden kus ${a} víc než první, takže ${a} = ${2 * x + y} − ${x + y} = ${x}. Pak ${b} = ${x + y} − ${x} = ${y}. ${b} + ${b} + ${a} = ${y} + ${y} + ${x} = ${ans}.`;
      } else if (v === 'scale1') {
        const k = r.int(2, 4);
        const m = r.int(2, 3);
        ans = k * m;
        stim = scaleSvg([b], Array(k).fill(a)) + `<div class="eq-q">Kolik ${a} vyváží ${Array(m).fill(b).join('')}?</div>`;
        prompt = 'Váhy jsou v rovnováze. Odpověz na otázku pod nimi.';
        expl = `${b} váží stejně jako ${k} × ${a}. ${m} × ${b} tedy váží jako ${m} × ${k} = ${ans} × ${a}.`;
      } else if (v === 'scale2') {
        const k1 = r.int(2, 3), k2 = r.int(2, 3);
        ans = k1 * k2;
        stim = scaleSvg([b], Array(k1).fill(a)) + scaleSvg([c], Array(k2).fill(b)) + `<div class="eq-q">Kolik ${a} vyváží ${c}?</div>`;
        prompt = 'Váhy jsou v rovnováze. Odpověz na otázku pod nimi.';
        expl = `${c} váží jako ${k2} × ${b} a ${b} váží jako ${k1} × ${a}. Takže ${c} váží jako ${k2} × ${k1} = ${ans} × ${a}.`;
      } else {
        const k1 = r.int(2, 3), k2 = r.int(2, 3);
        ans = k1 * k2 + k1;
        stim = scaleSvg([b], Array(k1).fill(a)) + scaleSvg([c], Array(k2).fill(b)) + `<div class="eq-q">Kolik ${a} vyváží ${c} a ${b} dohromady?</div>`;
        prompt = 'Váhy jsou v rovnováze. Odpověz na otázku pod nimi.';
        expl = `${c} váží jako ${k2} × ${b}, a to je ${k2} × ${k1} = ${k1 * k2} × ${a}. ${b} váží jako ${k1} × ${a}. Dohromady ${k1 * k2} + ${k1} = ${ans} × ${a}.`;
      }
      return LO.finalize(r, {
        prompt, stimulus: `<div class="eqs">${stim}</div>`, optKind: 'num', sortNumeric: true,
        correct: num(ans), distractors: LO.numberDistractors(r, ans, { min: 1, extra: [ans + 1, ans - 1, ans + 2] }), explanation: expl,
      });
    },
  });

  // ---------------------------------------------------------------- 9. Počítání tvarů
  reg({
    id: 'pocitani', name: 'Počítání tvarů', icon: '🔺', levels: [0, 1, 2, 3],
    desc: 'Kolik tvarů je na obrázku? Pozor na velké tvary složené z malých!',
    gen(r, L, o = {}) {
      const v = r.pick(o.a1 ? ['scatter', 'scatter', 'grid'] : L === 1 ? ['scatter', 'scatter', 'grid'] : L === 2 ? ['scatterColor', 'grid', 'fan'] : ['grid', 'fan', 'fanBar', 'scatterColor']);
      let stim, ans, expl, prompt, extra = [];
      if (v === 'scatter' || v === 'scatterColor') {
        const kinds = r.sample(['circle', 'square', 'triangle', 'star', 'diamond', 'heart'], 3);
        // otočený čtverec vypadá jako kosočtverec (a čtverec JE kosočtverec) – nikdy je nedáme do jednoho obrázku
        if (kinds.includes('square') && kinds.includes('diamond')) kinds[kinds.indexOf('diamond')] = r.pick(['circle', 'triangle', 'star', 'heart'].filter(k => !kinds.includes(k)));
        const target = kinds[0];
        const tc = r.pick(['red', 'blue', 'green']);
        const total = o.a1 ? r.int(8, 11) : r.int(11, 14);
        ans = r.int(3, o.a1 ? 6 : v === 'scatter' ? 7 : 6);
        const slots = r.sample(Array.from({ length: 18 }, (_, i) => i), total);
        let pic = '';
        slots.forEach((s, idx) => {
          const x = 24 + (s % 6) * 41 + r.int(-5, 5), y = 23 + Math.floor(s / 6) * 42 + r.int(-5, 5);
          let kind, col;
          if (idx < ans) { kind = target; col = v === 'scatter' ? r.pick(COLS) : tc; }
          else if (v === 'scatterColor' && idx < ans + 3) { kind = target; col = r.pick(['red', 'blue', 'green'].filter(c => c !== tc)); }
          else if (v === 'scatterColor' && idx < ans + 5) { kind = r.pick(kinds.slice(1)); col = tc; }
          else { kind = r.pick(kinds.slice(1)); col = r.pick(COLS); }
          pic += D.shape(kind, x, y, r.int(12, 16), { color: col, rot: kind === 'triangle' ? r.int(0, 3) * 15 : 0 });
        });
        stim = `<div class="hint">Hledej: ${D.svg(34, 34, D.shape(target, 17, 17, 14, { color: v === 'scatter' ? 'black' : tc }), 'icon')}${v === 'scatter' ? ' <small>(jakékoli barvy)</small>' : ''}</div>` + D.svg(256, 134, D.frame(256, 134) + pic, 'scatter');
        prompt = v === 'scatter' ? `Kolik je na obrázku ${D.SHAPES[target].gen}?` : `Kolik je na obrázku ${D.colorGenPl(tc)} ${D.SHAPES[target].gen}?`;
        expl = v === 'scatter' ? `Na obrázku ${D.countPhrase(ans, D.SHAPES[target].name, D.SHAPES[target].pl, D.SHAPES[target].gen)}. Počítej postupně po řádcích a odškrtávej si je.` : `Počítáme jen ty, které mají zároveň správný tvar i správnou barvu. Správně je ${ans}.`;
      } else if (v === 'grid') {
        const dims = o.a1 ? r.pick([[2, 2], [2, 2], [1, 3]]) : L === 1 ? r.pick([[1, 2], [1, 3], [2, 2]]) : L === 2 ? r.pick([[2, 2], [2, 3], [1, 4]]) : r.pick([[3, 3], [2, 4], [3, 4]]);
        const [m, n] = dims, c = 36;
        let pic = '';
        for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) pic += `<rect x="${10 + j * c}" y="${10 + i * c}" width="${c}" height="${c}" fill="#fff" stroke="#37474f" stroke-width="3"/>`;
        const parts = []; ans = 0;
        for (let k = 1; k <= Math.min(m, n); k++) { const cnt = (m - k + 1) * (n - k + 1); ans += cnt; parts.push(`${k}×${k}: ${cnt}`); }
        stim = D.svg(n * c + 20, m * c + 20, pic, 'gridcount').replace('<svg ', `<svg style="width:${Math.round((n * c + 20) * 1.35)}px" `);
        prompt = 'Kolik čtverců je na obrázku? (Počítej i velké čtverce složené z malých.)';
        expl = Math.min(m, n) === 1 ? `Jsou tu jen malé čtverce – větší se do jedné řady nevejdou. Celkem ${ans}.` : `Čtverce různé velikosti – ${parts.join(', ')}. Celkem ${ans}.`;
        extra = [m * n, ans - 1, ans + 1];
      } else {
        const nseg = v === 'fan' ? (L === 2 ? 3 : 4) : r.int(2, 3);
        const top = [130, 12], bl = [20, 170], br = [240, 170];
        let pic = `<polygon points="${D.pts([top, bl, br])}" fill="#fff" stroke="#37474f" stroke-width="3" stroke-linejoin="round"/>`;
        for (let s = 1; s < nseg; s++) { const x = bl[0] + (br[0] - bl[0]) * s / nseg; pic += `<line x1="${top[0]}" y1="${top[1]}" x2="${D.f1(x)}" y2="170" stroke="#37474f" stroke-width="3"/>`; }
        const t = nseg * (nseg + 1) / 2;
        if (v === 'fanBar') {
          const y = 100, f = (y - top[1]) / (170 - top[1]);
          pic += `<line x1="${D.f1(top[0] + (bl[0] - top[0]) * f)}" y1="${y}" x2="${D.f1(top[0] + (br[0] - top[0]) * f)}" y2="${y}" stroke="#37474f" stroke-width="3"/>`;
          ans = 2 * t;
          expl = `Trojúhelníky nahoře (nad vodorovnou čarou): ${t}. Stejně tolik je velkých, které sahají až dolů: ${t}. Celkem ${ans}.`;
          extra = [t, 2 * nseg, ans - 1, ans + 2];
        } else {
          ans = t;
          const parts = []; for (let k = 1; k <= nseg; k++) parts.push(`${k === 1 ? 'z 1 dílku' : (k <= 4 ? 'ze ' : 'z ') + k + ' dílků'}: ${nseg - k + 1}`);
          expl = `Trojúhelníky ${parts.join(', ')}. Celkem ${ans}.`;
          extra = [nseg, nseg + 1, ans - 1, ans + 1];
        }
        stim = D.svg(260, 182, pic, 'fan');
        prompt = 'Kolik trojúhelníků je na obrázku? (Počítej i velké trojúhelníky složené z malých.)';
      }
      return LO.finalize(r, { prompt, stimulus: stim, optKind: 'num', sortNumeric: true, correct: num(ans), distractors: LO.numberDistractors(r, ans, { min: 1, extra }), explanation: expl });
    },
  });

  // ---------------------------------------------------------------- 10. Stavby z kostek
  const cubesSvg = h => {
    const s = 24, c = 0.866, P = (x, y, z) => [(x - y) * s * c, (x + y) * s * 0.5 - z * s];
    const cubes = [];
    h.forEach((row, i) => row.forEach((hh, j) => { for (let z = 0; z < hh; z++) cubes.push([i, j, z]); }));
    cubes.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
    let body = '', xs = [], ys = [];
    const poly = (pp, fill, stroke = '#0d47a1') => { pp.forEach(p => { xs.push(p[0]); ys.push(p[1]); }); return `<polygon points="${D.pts(pp)}" fill="${fill}" stroke="${stroke}" stroke-width="1.4" stroke-linejoin="round"/>`; };
    // podlaha pod stavbou – je vidět, že kostky stojí na zemi
    const M = h.length, N = h[0].length;
    body += poly([P(-0.3, -0.3, 0), P(M + 0.3, -0.3, 0), P(M + 0.3, N + 0.3, 0), P(-0.3, N + 0.3, 0)], '#eceff1', '#b0bec5');
    for (const [x, y, z] of cubes) {
      body += poly([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], '#bbdefb');
      body += poly([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)], '#1e88e5');
      body += poly([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], '#64b5f6');
    }
    const minx = Math.min(...xs) - 8, miny = Math.min(...ys) - 8, w = Math.max(...xs) - minx + 8, hh = Math.max(...ys) - miny + 8;
    return `<svg class="fig cubes" style="width:${Math.round(w * 1.25)}px" viewBox="${D.f1(minx)} ${D.f1(miny)} ${D.f1(w)} ${D.f1(hh)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  };
  reg({
    id: 'kostky', name: 'Stavby z kostek', icon: '🧊', levels: [0, 1, 2, 3],
    desc: 'Z kolika kostek je stavba postavená? Kostky nevisí ve vzduchu – pod každou horní kostkou jsou další.',
    gen(r, L) {
      const wantMissing = L === 3 && r.chance(0.4);
      const [m, n, mh] = L === 1 ? [2, 2, 2] : L === 2 ? [2, 3, 3] : wantMissing ? [2, 3, 3] : [3, 3, 3];
      let h, sum;
      for (let tries = 0; ; tries++) {
        h = Array.from({ length: m }, () => Array(n).fill(0));
        for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
          const lim = Math.min(i > 0 ? h[i - 1][j] : mh, j > 0 ? h[i][j - 1] : mh);
          h[i][j] = i === 0 && j === 0 ? r.int(Math.min(2, mh), mh) : r.int(L === 3 && !wantMissing ? Math.ceil(lim / 2) : 0, lim);
        }
        if (r.chance(0.5)) h = h.map(row => row.slice().reverse()); // zrcadlově – víc různých staveb
        sum = h.flat().reduce((a, b) => a + b, 0);
        const lo = L === 1 ? 3 : L === 2 ? 6 : wantMissing ? 7 : 13;
        if (sum >= lo && h.flat().some(x => x > 1) && h.flat().filter(x => x > 0).length >= 3) break;
        if (tries > 200) throw new Error('kostky');
      }
      const cols = h.flat().filter(x => x > 0);
      const missing = wantMissing && m * n * mh - sum > 0;
      if (missing) {
        const total = m * n * mh, ans = total - sum;
        return LO.finalize(r, {
          prompt: `Kolik kostek musíme přidat, aby vznikl kvádr (velká cihla) ${n}×${m}×${mh} bez děr?`, stimulus: cubesSvg(h), optKind: 'num', sortNumeric: true,
          correct: num(ans), distractors: LO.numberDistractors(r, ans, { min: 1, extra: [sum, ans - 1, ans + 1] }),
          explanation: `Celý kvádr má ${n} × ${m} × ${mh} = ${total} kostek. Stavba má ${cols.join(' + ')} = ${sum} kostek. Chybí ${total} − ${sum} = ${ans}.`,
        });
      }
      const visibleTop = cols.length;
      return LO.finalize(r, {
        prompt: 'Z kolika kostek je stavba postavená?', stimulus: cubesSvg(h), optKind: 'num', sortNumeric: true,
        correct: num(sum), distractors: LO.numberDistractors(r, sum, { min: 1, extra: [sum - 1, sum + 1, visibleTop] }),
        explanation: `Spočítej kostky po sloupcích (podle výšky každé věžičky): ${cols.join(' + ')} = ${sum}. Počítají se i kostky schované pod horními kostkami – nic nevisí ve vzduchu.`,
      });
    },
  });

  // ---------------------------------------------------------------- 11. Síť krychle
  const norm = cells => { const mr = Math.min(...cells.map(c => c[0])), mc = Math.min(...cells.map(c => c[1])); return cells.map(([a, b]) => [a - mr, b - mc]).sort((x, y) => x[0] - y[0] || x[1] - y[1]); };
  const tf = [(a, b) => [a, b], (a, b) => [b, -a], (a, b) => [-a, -b], (a, b) => [-b, a], (a, b) => [a, -b], (a, b) => [-a, b], (a, b) => [b, a], (a, b) => [-b, -a]];
  const canon = cells => tf.map(f => norm(cells.map(([a, b]) => f(a, b))).map(c => c.join(',')).join(';')).sort()[0];
  const has2x2 = cells => { const s = new Set(cells.map(c => c.join(','))); return cells.some(([a, b]) => s.has(`${a + 1},${b}`) && s.has(`${a},${b + 1}`) && s.has(`${a + 1},${b + 1}`)); };
  const roll = (o, d) => d === 'e' ? { b: o.e, w: o.b, t: o.w, e: o.t, n: o.n, s: o.s } : d === 'w' ? { b: o.w, e: o.b, t: o.e, w: o.t, n: o.n, s: o.s }
    : d === 'n' ? { b: o.n, s: o.b, t: o.s, n: o.t, e: o.e, w: o.w } : { b: o.s, n: o.b, t: o.n, s: o.t, e: o.e, w: o.w };
  const folds = cells => {
    if (has2x2(cells)) return false;
    const set = new Set(cells.map(c => c.join(','))), used = new Set(), faces = new Set(); let ok = true;
    const dfs = (r0, c0, o) => {
      used.add(r0 + ',' + c0);
      if (faces.has(o.b)) ok = false; faces.add(o.b);
      for (const [dr, dc, d] of [[-1, 0, 'n'], [1, 0, 's'], [0, 1, 'e'], [0, -1, 'w']]) {
        const k = (r0 + dr) + ',' + (c0 + dc);
        if (set.has(k) && !used.has(k)) dfs(r0 + dr, c0 + dc, roll(o, d));
      }
    };
    dfs(cells[0][0], cells[0][1], { t: 'T', b: 'B', n: 'N', s: 'S', e: 'E', w: 'W' });
    return ok && faces.size === 6;
  };
  LO._folds = folds;
  const randHexo = r => {
    const cells = [[0, 0]], s = new Set(['0,0']);
    while (cells.length < 6) {
      const [a, b] = r.pick(cells), [da, db] = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      const k = (a + da) + ',' + (b + db);
      if (!s.has(k)) { s.add(k); cells.push([a + da, b + db]); }
    }
    const f = r.pick(tf);
    return norm(cells.map(([a, b]) => f(a, b)));
  };
  const netPic = cells => {
    const rows = Math.max(...cells.map(c => c[0])) + 1, cols = Math.max(...cells.map(c => c[1])) + 1;
    const cs = Math.min(18, 88 / Math.max(rows, cols)), ox = (100 - cols * cs) / 2, oy = (100 - rows * cs) / 2;
    return D.plain(cells.map(([a, b]) => `<rect x="${D.f1(ox + b * cs)}" y="${D.f1(oy + a * cs)}" width="${D.f1(cs)}" height="${D.f1(cs)}" fill="#ffe082" stroke="#5d4037" stroke-width="1.8"/>`).join(''));
  };
  reg({
    id: 'sit', name: 'Síť krychle', icon: '🎲', levels: [2, 3],
    desc: 'Ze které rozložené sítě se dá složit krychle (kostka)? Krychle má 6 stěn a žádné dvě se nesmí překrývat.',
    gen(r, L) {
      const valid = new Map(), invalid = new Map();
      const needV = L === 2 ? 1 : 7, needI = L === 2 ? 7 : 1;
      for (let i = 0; i < 4000 && (valid.size < needV || invalid.size < needI); i++) {
        const h = randHexo(r), k = canon(h);
        if (folds(h)) { if (!valid.has(k)) valid.set(k, h); } else if (!invalid.has(k) && (L === 2 || !has2x2(h) || i > 3000)) invalid.set(k, h);
      }
      if (valid.size < needV || invalid.size < needI) throw new Error('sit');
      const V = [...valid.entries()].slice(0, needV).map(([k, c]) => ({ key: k, html: netPic(c), has: has2x2(c) }));
      const I = [...invalid.entries()].slice(0, needI).map(([k, c]) => ({ key: k, html: netPic(c), has: has2x2(c) }));
      if (L === 2) {
        return LO.finalize(r, {
          prompt: 'Ze které sítě se dá složit krychle?', correct: V[0], distractors: I,
          explanation: 'Jen z této sítě složíš krychli tak, že každá ze 6 stěn bude jinde. U ostatních by se dvě stěny překrývaly a jedna strana by zůstala otevřená. Tip: sítě si nakresli na čtverečkovaný papír, vystřihni a zkus složit!',
        });
      }
      return LO.finalize(r, {
        prompt: 'Ze které sítě se krychle složit NEDÁ?', correct: I[0], distractors: V,
        explanation: `Z této sítě krychli nesložíš – ${I[0].has ? 'čtyři stěny ve čtverci 2×2 složit nejde – v jednom rohu krychle se potkávají jen tři stěny' : 'při skládání by se dvě stěny překrývaly a jedna strana by zůstala otevřená'}. Ze všech ostatních sítí krychle jde. Tip: vystřihni si je z papíru a vyzkoušej!`,
      });
    },
  });

  // ---------------------------------------------------------------- 12. Skryté slovo (přesmyčky)
  const catOptions = (r, cat) => {
    const bad = new Set([cat, ...(LO.CAT_CONFLICTS[cat] || [])]);
    Object.entries(LO.CAT_CONFLICTS).forEach(([k, v]) => { if (v.includes(cat)) bad.add(k); });
    const others = r.shuffle(Object.keys(LO.CATS).filter(c => !bad.has(c)));
    const picked = [];
    for (const c of others) {
      if (picked.length >= 7) break;
      const conf = LO.CAT_CONFLICTS[c] || [];
      if (picked.some(p => conf.includes(p) || (LO.CAT_CONFLICTS[p] || []).includes(c))) continue;
      picked.push(c);
    }
    return picked.map(c => ({ key: c, html: `<span class="word">${c}</span>` }));
  };
  const sortedLetters = w => [...w].sort().join('');
  reg({
    id: 'slova', name: 'Skryté slovo', icon: '🔤', levels: [0, 1, 2, 3],
    desc: 'Písmena jsou přeházená. Slož z nich slovo a urči, co to je (zvíře, barva, město…). (Typ z ukázky kategorie A2.)',
    gen(r, L, o = {}) {
      const all = [];
      Object.entries(LO.CATS).forEach(([cat, ws]) => ws.forEach(w => all.push({ w, cat })));
      const len = w => [...w].length;
      const short = all.filter(x => len(x.w) <= 3);
      const pool = o.a1 && short.length >= 8 ? short : all.filter(x => L === 1 ? len(x.w) <= 4 : L === 2 ? len(x.w) === 5 : len(x.w) >= 6 && len(x.w) <= 8);
      let item;
      for (let t = 0; t < 50; t++) {
        item = r.pick(pool);
        const sl = sortedLetters(item.w);
        if (!all.some(o => o.cat !== item.cat && sortedLetters(o.w) === sl)) break;
      }
      const letters = [...item.w];
      let sc = letters;
      for (let t = 0; t < 30; t++) { sc = r.shuffle(letters); if (sc.join('') !== item.w && sc[0] !== letters[0]) break; }
      return LO.finalize(r, {
        prompt: 'Co se skrývá v přeházených písmenech?', stimulus: `<div class="letters">${sc.map(c => `<span>${c}</span>`).join('')}</div>`,
        optKind: 'text', correct: { key: item.cat, html: `<span class="word">${item.cat}</span>` }, distractors: catOptions(r, item.cat),
        explanation: `Z písmen ${sc.join(' ')} složíš slovo ${item.w} – to je ${item.cat}.`,
      });
    },
  });

  // ---------------------------------------------------------------- 13. Stejná písmena
  reg({
    id: 'pismena', name: 'Doplň stejná písmena', icon: '✏️', levels: [2, 3],
    desc: 'Do všech slov doplň stejná 3 písmena, aby slova dávala smysl. Co je první slovo? (Typ z ukázky kategorie A.)',
    gen(r, L) {
      const hard = LO.CHUNKS.filter(c => c.w.some(w => w.indexOf(c.ch) > 0));
      const it = r.pick(L === 3 ? hard : LO.CHUNKS);
      const blank = '<i class="blank"></i><i class="blank"></i><i class="blank"></i>';
      const order = L === 3 ? r.shuffle([0, 1, 2]) : [0, 1, 2]; // na L3 nemusí být hledané slovo nahoře
      const rows = order.map(idx => {
        const w = it.w[idx];
        const p = w.indexOf(it.ch);
        const pre = w.slice(0, p), post = w.slice(p + it.ch.length);
        return `<div class="fillrow${idx === 0 ? ' first' : ''}"><span class="pre">${[...pre].join(' ')}</span>${blank}<span class="post">${[...post].join(' ')}</span></div>`;
      });
      return LO.finalize(r, {
        prompt: 'Doplň do všech slov stejná 3 písmena tak, aby slova dávala smysl. Co se skrývá v řádku se šipkou?',
        stimulus: `<div class="fill">${rows.join('')}</div>`, optKind: 'text',
        correct: { key: it.cat, html: `<span class="word">${it.cat}</span>` }, distractors: catOptions(r, it.cat),
        explanation: `Chybí písmena ${it.ch}: ${it.w.join(', ')}. Slovo se šipkou ${it.w[0]} je ${it.cat}.`,
      });
    },
  });

  // ---------------------------------------------------------------- 14. Kdo je nejvyšší? (pořadí)
  const ATTRS = [
    { more: 'vyšší', less: 'menší', most: 'nejvyšší', least: 'nejmenší', fromMost: 'od nejvyššího' },
    { more: 'starší', less: 'mladší', most: 'nejstarší', least: 'nejmladší', fromMost: 'od nejstaršího' },
    { more: 'rychlejší', less: 'pomalejší', most: 'nejrychlejší', least: 'nejpomalejší', fromMost: 'od nejrychlejšího' },
    { more: 'těžší', less: 'lehčí', most: 'nejtěžší', least: 'nejlehčí', fromMost: 'od nejtěžšího' },
  ];
  reg({
    id: 'poradi', name: 'Kdo je nejvyšší?', icon: '👧', levels: [0, 1, 2, 3],
    desc: 'Z vět o dětech zjisti, kdo je nejvyšší, nejstarší, nejrychlejší… Pomůže ti, když si děti seřadíš.',
    gen(r, L) {
      const k = L === 1 ? 3 : L === 2 ? 4 : 5;
      const names = r.sample(LO.NAMES, 8), ppl = names.slice(0, k); // ppl[0] = "nejvíc"
      const at = r.pick(ATTRS);
      const st = [];
      for (let i = 0; i < k - 1; i++) {
        const useLess = L > 1 && r.chance(0.5);
        st.push(useLess ? `${ppl[i + 1]} je ${at.less} než ${ppl[i]}.` : `${ppl[i]} je ${at.more} než ${ppl[i + 1]}.`);
      }
      if (L === 3) st.push(r.chance(0.5) ? `${ppl[0]} je ${at.more} než ${ppl[2]}.` : `${ppl[3]} je ${at.less} než ${ppl[1]}.`);
      const sts = r.shuffle(st);
      let q, ansIdx;
      const qk = L === 3 ? r.pick(['most', 'least', 'second', 'third', 'secondLeast']) : r.pick(['most', 'least']);
      if (qk === 'most') { q = `Kdo je ${at.most}?`; ansIdx = 0; }
      else if (qk === 'least') { q = `Kdo je ${at.least}?`; ansIdx = k - 1; }
      else if (qk === 'second') { q = `Kdo je druhý ${at.most}?`; ansIdx = 1; }
      else if (qk === 'third') { q = `Kdo je třetí ${at.most}?`; ansIdx = 2; }
      else { q = `Kdo je druhý ${at.least}?`; ansIdx = k - 2; }
      const opts = names.map(n => ({ key: n, html: `<span class="word">${n}</span>` }));
      return LO.finalize(r, {
        prompt: q, stimulus: `<div class="story">${sts.map(s => `<p>${s}</p>`).join('')}</div>`, optKind: 'text',
        correct: opts[ansIdx], distractors: [...opts.slice(0, k).filter((_, i) => i !== ansIdx), ...opts.slice(k)],
        explanation: `Seřaď děti ${at.fromMost}: ${ppl.join(', ')}.${ansIdx >= k - 2 && qk !== 'most' && qk !== 'second' && qk !== 'third' ? ` ${at.least[0].toUpperCase() + at.least.slice(1)} je na konci.` : ''} Odpověď je ${ppl[ansIdx]}.`,
      });
    },
  });

  // ---------------------------------------------------------------- 15. Hodiny
  const stepWords = { 15: 'čtvrt hodiny', 30: 'půl hodiny', 45: 'tři čtvrtě hodiny', 60: 'hodinu', 75: 'hodinu a čtvrt', 90: 'hodinu a půl', 120: 'dvě hodiny', 150: 'dvě a půl hodiny', 180: 'tři hodiny' };
  reg({
    id: 'hodiny', name: 'Hodiny', icon: '🕒', levels: [0, 1, 2, 3],
    desc: 'Hodiny se posouvají pořád o stejný čas. Co ukážou příště?',
    gen(r, L, o = {}) {
      const step = o.a1 ? r.pick([60, 60, -60, 120]) : L === 1 ? r.pick([60, 60, 120]) : L === 2 ? r.pick([30, 90, 150]) : r.pick([15, 45, 75, 90]);
      const start = L === 1 ? r.int(1, 12) * 60 : L === 2 ? r.int(0, 23) * 30 : r.int(0, 47) * 15;
      const t = i => (((start + i * step) % 720) + 720) % 720;
      const frames = Array.from({ length: 4 }, (_, i) => D.cell(D.clock(t(i))));
      const ans = t(4);
      const mk = (m, swap) => ({ key: (swap ? 's' : 't') + ((m % 720) + 720) % 720, html: D.plain(D.clock(((m % 720) + 720) % 720, { swap })) });
      const ds = [mk(t(3)), mk(t(5)), mk(ans + 60), mk(ans - 60), mk(ans + 30), mk(ans - 30), mk(ans + 15), mk(ans - 15), mk(ans + 120), mk(ans + 360)];
      // chyták s prohozenými ručičkami – jen když nevypadá stejně jako správná odpověď (12:00)
      const hd = Math.abs((ans % 720) / 2 - (ans % 60) * 6) % 360, handGap = Math.min(hd, 360 - hd);
      if (handGap >= 30) ds.splice(r.int(0, 3), 0, mk(ans, true));
      return LO.finalize(r, {
        prompt: 'Které hodiny budou následovat?', stimulus: `<div class="row">${frames.join('')}${D.qcell()}</div>`,
        correct: mk(ans), distractors: ds,
        explanation: `Hodiny jdou pokaždé o ${stepWords[Math.abs(step)]} ${step < 0 ? 'dozadu' : 'dopředu'}: ${[0, 1, 2, 3].map(i => D.timeText(t(i))).join(' → ')} → ${D.timeText(ans)}. (Malá ručička ukazuje hodiny, velká modrá minuty.)`,
      });
    },
  });

  // ---------------------------------------------------------------- vytvoření úlohy
  LO.typeById = id => T.find(t => t.id === id);
  LO.makeTask = function (typeId, level, seed) {
    const type = LO.typeById(typeId);
    const L = type.levels.includes(level) ? level : type.levels.reduce((a, b) => Math.abs(b - level) < Math.abs(a - level) ? b : a);
    let err;
    for (let i = 0; i < 25; i++) {
      const s = (seed + i * 7919) >>> 0;
      try { const t = type.gen(new LO.Rng(s), L === 0 ? 1 : L, { a1: L === 0 }); return Object.assign(t, { type: typeId, level: L, seed: s }); } catch (e) { err = e; }
    }
    throw err;
  };
})();
