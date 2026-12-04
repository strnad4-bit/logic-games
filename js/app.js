'use strict';
// Uživatelské rozhraní: trénink, zkušební test, katalog typů, výsledky.
(function () {
  const $app = document.getElementById('app');
  const LEVELS = {
    0: { name: '1. třída', gen: '1. třídy', sub: 'jako kategorie A1' },
    1: { name: '2. třída', gen: '2. třídy', sub: 'jako kategorie A2' },
    2: { name: '3. třída', gen: '3. třídy', sub: 'jako kategorie A' },
    3: { name: 'Těžší', gen: 'úrovně Těžší', sub: 'náročné úlohy z kat. A' },
  };
  const PRESETS = [
    { id: 'a1', name: 'Test jako A1', sub: '1. třída · 20 úloh · 20 minut', n: 20, minutes: 20, mix: { 0: 14, 1: 6 } },
    { id: 'a2', name: 'Test jako A2', sub: '2. třída · 25 úloh · 20 minut', n: 25, minutes: 20, mix: { 1: 14, 2: 9, 3: 2 } },
    { id: 'a', name: 'Test jako A', sub: '3.–5. třída · 25 úloh · 30 minut', n: 25, minutes: 30, mix: { 1: 6, 2: 12, 3: 7 } },
    { id: 'mini', name: 'Krátký test', sub: '10 úloh · 10 minut', n: 10, minutes: 10, mix: { 1: 5, 2: 4, 3: 1 } },
  ];
  const PRAISE = ['Výborně! 🎉', 'Správně! ⭐', 'Paráda! 🚀', 'Super! 👏', 'Přesně tak! ✅', 'Jsi hvězda! 🌟'];

  // ---------- úložiště (jen v tomto prohlížeči)
  const KEY = 'lo-trenink-v1';
  const blank = () => ({ byType: {}, tests: [], prefs: {} });
  let store;
  try { store = JSON.parse(localStorage.getItem(KEY)); } catch (e) { store = null; }
  if (!store || typeof store !== 'object' || Array.isArray(store)) store = blank();
  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  if (!isObj(store.byType)) store.byType = {};
  Object.keys(store.byType).forEach(k => { const v = store.byType[k]; if (!isObj(v) || !Number.isFinite(v.ok) || !Number.isFinite(v.total)) delete store.byType[k]; });
  if (!Array.isArray(store.tests)) store.tests = [];
  store.tests = store.tests.filter(t => isObj(t) && ['points', 'max', 'correct', 'n', 'secs'].every(k => Number.isFinite(t[k])));
  if (!isObj(store.prefs)) store.prefs = {};
  // typy, které už neexistují (po aktualizaci), z nastavení vyhodíme
  if (Array.isArray(store.prefs.types)) store.prefs.types = store.prefs.types.filter(id => LO.typeById(id)); else delete store.prefs.types;
  if (![0, 1, 2, 3].includes(store.prefs.level)) delete store.prefs.level;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* bez úložiště */ } };
  const record = (type, ok) => { const s = store.byType[type] = store.byType[type] || { ok: 0, total: 0 }; s.total++; if (ok) s.ok++; save(); };

  let S = { mode: 'home' };
  let timerId = null;
  let modalTask = null;
  // ochrana proti dvojkliku: chvíli po zobrazení nové úlohy se volby ignorují
  let readyAt = 0;
  const armDelay = () => { readyAt = Date.now() + 450; };
  const stopTimer = () => { if (timerId) clearInterval(timerId); timerId = null; };
  const esc = LO.esc;

  // ---------- předčítání
  const speak = text => {
    try {
      const u = new SpeechSynthesisUtterance(text); u.lang = 'cs-CZ'; u.rate = 0.9;
      const v = speechSynthesis.getVoices().find(x => (x.lang || '').toLowerCase().startsWith('cs'));
      if (v) u.voice = v;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { /* nepodporováno */ }
  };
  const taskSpeech = t => {
    let txt = t.prompt;
    if (t.stimulus.includes('class="story"')) { const d = document.createElement('div'); d.innerHTML = t.stimulus; txt = [...d.querySelectorAll('p')].map(p => p.textContent).join(' ') + ' ' + txt; }
    return txt;
  };

  // ---------- navigace
  function go(view, arg) {
    if (S.mode === 'test' && !S.finished && view !== 'test') {
      if (!confirm('Opravdu chceš odejít z testu? Rozdělaný test se neuloží.')) return;
    }
    stopTimer();
    try { speechSynthesis.cancel(); } catch (e) { }
    V[view](arg);
    window.scrollTo(0, 0);
  }

  const speakExplBtn = '<button class="speak small" data-act="speakExpl" title="Přečíst vysvětlení nahlas">🔊</button>';
  const levelStars = L => L === 0 ? '<span class="stars" title="1. třída">🌱</span>' : `<span class="stars" title="obtížnost ${L} ze 3">${'★'.repeat(L)}${'☆'.repeat(3 - L)}</span>`;

  function taskHTML(task, o = {}) {
    const type = LO.typeById(task.type);
    const opts = task.options.map((h, i) => {
      let cls = 'opt';
      const tried = o.tried && o.tried.has(i);
      if (o.selected === i) cls += ' sel';
      if (tried) cls += ' wrong';
      if (o.reveal) { if (i === task.answer) cls += ' right'; else if (o.selected === i) cls += ' wrong'; }
      return `<button class="${cls}" data-act="pick" data-i="${i}" ${o.reveal || tried ? 'disabled' : ''} aria-label="možnost ${'ABCDEFGH'[i]}"><span class="lbl">${'ABCDEFGH'[i]}</span>${h}</button>`;
    }).join('');
    return `<section class="task card">
      <div class="task-head">
        <span class="chip">${type.icon} ${type.name}</span>${levelStars(task.level)}
        ${o.num ? `<span class="tnum">Úloha ${o.num} z ${o.total}</span>` : ''}
        <button class="speak" data-act="speak" title="Přečíst zadání nahlas">🔊</button>
      </div>
      <h2 class="prompt">${esc(task.prompt)}</h2>
      ${task.stimulus ? `<div class="stimulus">${task.stimulus}</div>` : ''}
      <div class="options k-${task.optKind}">${opts}</div>
    </section>`;
  }

  // =====================================================================
  const V = {};

  V.home = function () {
    S = { mode: 'home' };
    const last = store.tests[store.tests.length - 1];
    $app.innerHTML = `
      <section class="hero card">
        <h1>Ahoj! Pojď trénovat logiku 🧩</h1>
        <p>Úlohy jako v <b>Logické olympiádě</b> (Mensa ČR): řady, tabulky, skryté slovo, zrcadlo, kostky, sudoku a další. Každá úloha má 8 možností a jen jedna je správná.</p>
        <div class="big-actions">
          <button class="big" data-go="practiceSetup"><span>🎯</span><b>Trénink</b><small>úlohu po úloze, s vysvětlením</small></button>
          <button class="big" data-act="startTest" data-id="a1"><span>🌱</span><b>Test jako A1</b><small>1. třída · 20 úloh · 20 min</small></button>
          <button class="big" data-act="startTest" data-id="a2"><span>⏱️</span><b>Test jako A2</b><small>2. třída · 25 úloh · 20 min</small></button>
          <button class="big" data-act="startTest" data-id="a"><span>🏆</span><b>Test jako A</b><small>3.–5. třída · 25 úloh · 30 min</small></button>
          <button class="big series" data-go="seriesSetup"><span>🔢</span><b>Řady</b><small>číselné řady podle učiva 1.–3. třídy</small></button>
          <button class="big series" data-go="wordSetup"><span>📖</span><b>Slovní úlohy</b><small>úlohy z příběhů podle učiva 1.–3. třídy</small></button>
          <button class="big pre" data-go="preSetup"><span>🧸</span><b>Předškoláci</b><small>obrázkové úlohy pro děti 5–7 let: před zápisem i v 1. třídě</small></button>
        </div>
        ${last ? `<p class="last">Poslední test: <b>${esc(last.name)}</b> – ${last.correct} z ${last.n} správně (${last.points} z ${last.max} bodů), ${new Date(last.date).toLocaleDateString('cs-CZ')}.</p>` : ''}
      </section>
      <section class="card info">
        <h2>Pro rodiče: jak vypadá Logická olympiáda</h2>
        <ul>
          <li><b>Kategorie A1</b> = 1. třída ZŠ: online test na 20 minut, jen základní kolo.</li>
          <li><b>Kategorie A2</b> = 2. třída ZŠ: online test na 20 minut, jen základní kolo.</li>
          <li><b>Kategorie A</b> = 3.–5. třída ZŠ: online test na 30 minut, nejlepší postupují do krajského kola (osobně) a do finále.</li>
          <li>Každá úloha má <b>8 možností</b>, úlohy se bodují podle obtížnosti a <b>za chybu se body neodečítají</b> – vždy se vyplatí nějakou možnost vybrat.</li>
          <li>Během testu nejde dělat přestávky. Povolené je psací náčiní, papír na poznámky a kalkulačka – ať si dítě zvykne kreslit a škrtat.</li>
          <li>Registrace bývá v září, základní kola v říjnu. Oficiální ukázky: <a href="https://www.logickaolympiada.cz/ukazky-uloh" target="_blank" rel="noopener">logickaolympiada.cz/ukazky-uloh</a>.</li>
        </ul>
        <p class="muted">Úlohy tady generuje počítač podle typů z oficiálních ukázek a z běžných úloh Mensy pro děti. Zadání skutečných kol se nezveřejňují, takže nejde o ostré úlohy.</p>
      </section>`;
  };

  // ---------- TRÉNINK
  V.practiceSetup = function () {
    S = { mode: 'setup' };
    const p = store.prefs;
    const lvl = p.level ?? 1;
    const sel = new Set(p.types || LO.TYPES.map(t => t.id));
    $app.innerHTML = `
      <section class="card">
        <h1>🎯 Trénink</h1>
        <h3>1. Jak těžké úlohy?</h3>
        <div class="levels four">${[0, 1, 2, 3].map(L => `<button class="lvl ${L === lvl ? 'on' : ''}" data-act="setLevel" data-l="${L}">${levelStars(L)}<b>${LEVELS[L].name}</b><small>${LEVELS[L].sub}</small></button>`).join('')}</div>
        <h3>2. Které typy úloh? <button class="link" data-act="allTypes">vybrat vše</button> · <button class="link" data-act="noTypes">zrušit vše</button></h3>
        <div class="typechips">${LO.TYPES.map(t => `<button class="tchip ${sel.has(t.id) ? 'on' : ''}" data-act="toggleType" data-id="${t.id}" title="${esc(t.desc)}">${t.icon} ${t.name}${t.levels.includes(lvl) ? '' : ' <small>(od ' + LEVELS[t.levels[0]].gen + ')</small>'}</button>`).join('')}</div>
        <div class="actions"><button class="btn primary big-btn" data-act="startPractice">Začít trénink ➜</button></div>
      </section>`;
  };

  function startPractice(types, level) {
    S = { mode: 'practice', level, types, n: 0, ok: 0, streak: 0, best: 0, lastType: null };
    nextPracticeTask();
  }
  function nextPracticeTask() {
    let cand = S.types.filter(id => LO.typeById(id).levels.includes(S.level));
    if (!cand.length) cand = S.types.slice();
    if (cand.length > 1) cand = cand.filter(id => id !== S.lastType);
    const id = cand[Math.floor(Math.random() * cand.length)];
    S.task = LO.makeTask(id, S.level, LO.newSeed());
    S.lastType = id; S.tried = new Set(); S.done = false; S.counted = false; S.fb = '';
    armDelay();
    renderPractice();
  }
  function renderPractice() {
    const t = S.task;
    $app.innerHTML = `
      <div class="bar card">
        <span>Správně: <b>${S.ok}</b> z <b>${S.n}</b></span>
        <span class="streak" title="Kolik správně za sebou">🔥 ${S.streak}</span>
        <span class="muted">${LEVELS[S.task.level].name}</span>
        <span class="spacer"></span>
        <button class="btn" data-go="practiceSetup">Nastavení</button>
        <button class="btn" data-go="home">Konec</button>
      </div>
      ${taskHTML(t, { tried: S.tried, reveal: S.done, selected: S.done ? S.pickedLast : undefined })}
      <div id="fb">${S.fb}</div>
      ${S.done ? '' : `<div class="actions"><button class="link" data-act="giveUp">Nevím – ukaž řešení</button></div>`}`;
    const nb = document.querySelector('#fb .btn.primary'); if (nb) nb.focus();
  }
  function practicePick(i) {
    if (S.done) return;
    const t = S.task;
    const first = !S.counted;
    if (first) { S.counted = true; S.n++; }
    if (i === t.answer) {
      if (first) { S.ok++; S.streak++; record(t.type, true); }
      S.done = true; S.pickedLast = i;
      S.fb = `<div class="fb ok"><b>${PRAISE[Math.floor(Math.random() * PRAISE.length)]}</b>${first ? '' : ' <span class="muted">(na druhý pokus)</span>'}<p>${esc(t.explanation)} ${speakExplBtn}</p><button class="btn primary" data-act="nextPractice">Další úloha ➜</button></div>`;
    } else {
      if (first) { S.streak = 0; record(t.type, false); }
      S.tried.add(i);
      if (S.tried.size >= 2) {
        S.done = true; S.pickedLast = i;
        S.fb = `<div class="fb bad"><b>Tentokrát to nevyšlo. Správná odpověď je označena zeleně.</b><p>${esc(t.explanation)} ${speakExplBtn}</p><button class="btn primary" data-act="nextPractice">Další úloha ➜</button></div>`;
      } else {
        S.fb = `<div class="fb try"><b>Tohle není ono.</b> Zkus to ještě jednou! 🙂</div>`;
      }
    }
    renderPractice();
  }

  // ---------- TEST
  V.testSetup = function () {
    S = { mode: 'setup' };
    $app.innerHTML = `
      <section class="card">
        <h1>⏱️ Zkušební test</h1>
        <p>Test běží na čas jako skutečné základní kolo. Mezi úlohami se dá přeskakovat a odpověď změnit. Na konci uvidíš body a vysvětlení. Za chybu se body neodečítají, tak vždy něco vyber!</p>
        <div class="presets">${PRESETS.map(p => `<button class="big" data-act="startTest" data-id="${p.id}"><span>${p.id === 'a1' ? '🌱' : p.id === 'a2' ? '🥈' : p.id === 'a' ? '🏆' : '⚡'}</span><b>${p.name}</b><small>${p.sub}</small></button>`).join('')}</div>
        <p class="muted">Body: lehká úloha 1 bod, střední 2 body, těžká 3 body. Počet úloh a rozložení obtížnosti jsou odhad – oficiálně se zveřejňuje jen délka testu.</p>
      </section>`;
  };
  function startTest(id) {
    const p = PRESETS.find(x => x.id === id);
    const tasks = [];
    // v testu A1 se úlohy 2. třídy berou jen z typů, které jsou ve 2. třídě opravdu těžší
    const SAME01 = ['ramecek', 'zrcadlo', 'kostky', 'poradi'];
    const seen = new Set(), sig = t => t.type + t.stimulus + t.options[t.answer];
    for (const L of [0, 1, 2, 3]) {
      const types = LO.TYPES.filter(t => t.levels.includes(L) && !(p.id === 'a1' && L === 1 && SAME01.includes(t.id)));
      let pool = [];
      for (let c = 0; c < (p.mix[L] || 0); c++) {
        if (!pool.length) pool = new LO.Rng(LO.newSeed()).shuffle(types);
        const id = pool.pop().id;
        let t; for (let k = 0; k < 20; k++) { t = LO.makeTask(id, L, LO.newSeed()); if (!seen.has(sig(t))) break; } // žádná úloha dvakrát
        seen.add(sig(t)); tasks.push(t);
      }
    }
    S = { mode: 'test', preset: p, tasks, answers: Array(tasks.length).fill(null), cur: 0, start: Date.now(), end: Date.now() + p.minutes * 60000, finished: false };
    V.test();
    timerId = setInterval(tick, 500);
  }
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function tick() {
    const left = S.end - Date.now();
    const el = document.getElementById('timer');
    if (el) { el.textContent = fmt(left); el.classList.toggle('warn', left < 120000); }
    if (left <= 0) finishTest(true);
  }
  V.test = function () {
    const hdr = document.querySelector('.top');
    if (hdr) document.documentElement.style.setProperty('--hdr', (getComputedStyle(hdr).position === 'sticky' ? hdr.offsetHeight : 0) + 'px');
    const t = S.tasks[S.cur], n = S.tasks.length;
    const answered = S.answers.filter(a => a !== null).length;
    $app.innerHTML = `
      <div class="bar card testbar">
        <span class="timer" id="timer">${fmt(S.end - Date.now())}</span>
        <span>Zodpovězeno <b>${answered}</b> z ${n}</span>
        <span class="spacer"></span>
        <button class="btn finish" data-act="finishTest">Odevzdat test</button>
      </div>
      <div class="dots">${S.tasks.map((_, i) => `<button class="dot ${S.answers[i] !== null ? 'ans' : ''} ${i === S.cur ? 'cur' : ''}" data-act="jump" data-i="${i}">${i + 1}</button>`).join('')}</div>
      ${taskHTML(t, { selected: S.answers[S.cur] ?? undefined, num: S.cur + 1, total: n })}
      <div class="actions nav">
        <button class="btn" data-act="prevQ" ${S.cur === 0 ? 'disabled' : ''}>⟵ Předchozí</button>
        ${S.cur < n - 1 ? `<button class="btn primary" data-act="nextQ">Další ⟶</button>` : `<button class="btn primary" data-act="finishTest">Odevzdat test ✔</button>`}
      </div>`;
  };
  function finishTest(timeout) {
    if (S.finished) return;
    const missing = S.answers.filter(a => a === null).length;
    if (!timeout && missing > 0 && !confirm(`Ještě ti chybí ${missing} ${missing === 1 ? 'úloha' : missing < 5 ? 'úlohy' : 'úloh'}. Opravdu odevzdat?`)) return;
    stopTimer();
    S.finished = true;
    S.timeout = !!timeout;
    S.used = Math.round((Math.min(Date.now(), S.end) - S.start) / 1000) * 1000;
    let points = 0, max = 0, correct = 0;
    // nevyplněné úlohy se do statistik typů nepočítají (nejsou důkazem, že typ nejde)
    S.tasks.forEach((t, i) => { const ok = S.answers[i] === t.answer; max += Math.max(1, t.level); if (ok) { points += Math.max(1, t.level); correct++; } if (S.answers[i] !== null) record(t.type, ok); });
    S.result = { points, max, correct, n: S.tasks.length };
    if (S.answers.some(a => a !== null)) store.tests.push({ date: new Date().toISOString(), id: S.preset.id, name: S.preset.name, points, max, correct, n: S.tasks.length, secs: S.used / 1000 });
    if (store.tests.length > 100) store.tests = store.tests.slice(-100);
    save();
    V.results();
  }
  V.results = function () {
    const { points, max, correct, n } = S.result;
    const pct = Math.round(100 * points / max);
    const face = pct >= 85 ? '🏆' : pct >= 65 ? '🌟' : pct >= 45 ? '👍' : '💪';
    const msg = pct >= 85 ? 'Skvělý výsledek!' : pct >= 65 ? 'Moc pěkné!' : pct >= 45 ? 'Dobrá práce, jde to!' : 'Nevzdávej to, trénink pomáhá!';
    const byType = {};
    S.tasks.forEach((t, i) => { if (S.answers[i] === null) return; const b = byType[t.type] = byType[t.type] || { ok: 0, n: 0, lvl: 3 }; b.n++; if (S.answers[i] === t.answer) b.ok++; else b.lvl = Math.min(b.lvl, t.level); });
    const weak = Object.entries(byType).filter(([, b]) => b.ok < b.n).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).slice(0, 3);
    $app.innerHTML = `
      <section class="card result">
        <div class="face">${face}</div>
        <h1>${msg}</h1>
        <p class="score"><b>${points}</b> z ${max} bodů · ${correct} z ${n} úloh správně</p>
        <p class="muted">${S.timeout ? 'Čas vypršel. ' : ''}Čas: ${fmt(S.used)} z ${S.preset.minutes}:00${S.answers.every(a => a === null) ? ' · Prázdný test se do historie neukládá.' : ''}</p>
        ${weak.length ? `<p>Co ještě potrénovat: ${weak.map(([id, b]) => `<button class="tchip on" data-act="practiceType" data-id="${id}" data-l="${b.lvl}">${LO.typeById(id).icon} ${LO.typeById(id).name}</button>`).join(' ')}</p>` : ''}
        <div class="actions"><button class="btn primary" data-act="startTest" data-id="${S.preset.id}">Nový test</button><button class="btn" data-go="home">Domů</button></div>
      </section>
      <section class="card">
        <h2>Projdi si úlohy</h2>
        <div class="reviewlist">${S.tasks.map((t, i) => {
          const a = S.answers[i], ok = a === t.answer, ty = LO.typeById(t.type);
          return `<button class="rv ${a === null ? 'skip' : ok ? 'ok' : 'bad'}" data-act="review" data-i="${i}"><b>${i + 1}.</b> ${ty.icon} ${ty.name} ${levelStars(t.level)}<span>${a === null ? '— nevyplněno' : ok ? '✔' : '✘'}</span></button>`;
        }).join('')}</div>
      </section>`;
  };
  V.review = function (i) {
    S.rv = i;
    const t = S.tasks[i], a = S.answers[i];
    const ok = a === t.answer;
    $app.innerHTML = `
      <div class="bar card"><button class="btn" data-act="backResults">⟵ Zpět na výsledky</button><span class="spacer"></span>
        <button class="btn" data-act="review" data-i="${i - 1}" ${i === 0 ? 'disabled' : ''}>⟵</button>
        <span>Úloha ${i + 1} z ${S.tasks.length}</span>
        <button class="btn" data-act="review" data-i="${i + 1}" ${i === S.tasks.length - 1 ? 'disabled' : ''}>⟶</button></div>
      ${taskHTML(t, { reveal: true, selected: a ?? undefined })}
      <div class="fb ${ok ? 'ok' : 'bad'}"><b>${a === null ? 'Tuhle úlohu jsi nevyplnil(a).' : ok ? 'Správně! ✔' : 'Tady se to nepovedlo. Správná odpověď je označena zeleně.'}</b><p>${esc(t.explanation)} ${speakExplBtn}</p></div>`;
  };

  // ---------- KATALOG
  V.catalog = function () {
    S = { mode: 'catalog' };
    $app.innerHTML = `
      <section class="card"><h1>📚 Typy úloh</h1>
      <p>Databáze obsahuje ${LO.TYPES.length} typů úloh. Každý typ umí vytvořit spoustu různých zadání ve dvou nebo třech úrovních obtížnosti. Typy vycházejí z oficiálních ukázek Logické olympiády (skryté slovo, tabulka 3×3, skládání obrázků, stejná písmena, obrázkové sudoku) a z běžných úloh testů Mensy pro děti.</p></section>
      <div class="catalog">${LO.TYPES.map(t => `
        <article class="card tcard">
          <h3>${t.icon} ${t.name}</h3>
          <p>${esc(t.desc)}</p>
          <p class="lv">${t.levels.map(L => `<span class="pill">${LEVELS[L].name}</span>`).join(' ')}</p>
          <div class="actions"><button class="btn" data-act="example" data-id="${t.id}">Ukázka</button><button class="btn primary" data-act="practiceType" data-id="${t.id}">Procvičit</button></div>
        </article>`).join('')}</div>`;
  };
  function showExample(id, level) {
    const type = LO.typeById(id);
    const L = level || type.levels[0];
    const t = LO.makeTask(id, L, LO.newSeed());
    modalTask = t;
    let m = document.getElementById('modal');
    if (!m) { m = document.createElement('div'); m.id = 'modal'; document.body.appendChild(m); }
    m.innerHTML = `<div class="modal-in">
      <div class="bar"><b>Ukázka</b><span class="spacer"></span>
      ${type.levels.map(x => `<button class="btn ${x === L ? 'primary' : ''}" data-act="example" data-id="${id}" data-l="${x}">${LEVELS[x].name}</button>`).join('')}
      <button class="btn" data-act="closeModal">✕</button></div>
      ${taskHTML(t, { reveal: true })}
      <div class="fb ok"><b>Řešení:</b><p>${esc(t.explanation)} ${speakExplBtn}</p></div></div>`;
    m.className = 'open';
  }

  // ---------- VÝSLEDKY
  V.stats = function () {
    S = { mode: 'stats' };
    const rows = LO.TYPES.map(t => ({ t, s: store.byType[t.id] || { ok: 0, total: 0 } }));
    const tried = rows.filter(x => x.s.total >= 3 && x.s.ok < x.s.total).sort((a, b) => a.s.ok / a.s.total - b.s.ok / b.s.total);
    const tests = store.tests.slice(-15).reverse();
    $app.innerHTML = `
      <section class="card"><h1>📊 Výsledky</h1>
        ${tried.length ? `<p>Nejvíc potrénovat: ${tried.slice(0, 3).map(x => `<button class="tchip on" data-act="practiceType" data-id="${x.t.id}">${x.t.icon} ${x.t.name} (${Math.round(100 * x.s.ok / x.s.total)} %)</button>`).join(' ')}</p>` : '<p class="muted">Zatím málo dat – zkus pár úloh v tréninku.</p>'}
        <table class="stats"><thead><tr><th>Typ úlohy</th><th>Správně</th><th></th></tr></thead><tbody>
        ${rows.map(({ t, s }) => { const p = s.total ? Math.round(100 * s.ok / s.total) : 0; return `<tr><td>${t.icon} ${t.name}</td><td>${s.ok} / ${s.total}</td><td><div class="barw"><div class="barf ${p >= 75 ? 'g' : p >= 50 ? 'y' : 'r'}" style="width:${s.total ? p : 0}%"></div></div></td></tr>`; }).join('')}
        </tbody></table>
      </section>
      <section class="card"><h2>Testy</h2>
        ${tests.length ? `<table class="stats"><thead><tr><th>Datum</th><th>Test</th><th>Body</th><th>Úlohy</th><th>Čas</th></tr></thead><tbody>
          ${tests.map(x => `<tr><td>${new Date(x.date).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}</td><td>${esc(x.name)}</td><td><b>${x.points}</b> / ${x.max}</td><td>${x.correct} / ${x.n}</td><td>${fmt(x.secs * 1000)}</td></tr>`).join('')}
        </tbody></table>` : '<p class="muted">Zatím žádný test.</p>'}
        <div class="actions"><button class="link" data-act="resetStats">Smazat všechny výsledky</button></div>
      </section>`;
  };

  // =====================================================================
  const A = {
    speak() { const t = currentTask(); if (t) speak(taskSpeech(t)); },
    speakExpl() { const t = currentTask(); if (t) speak(t.explanation); },
    pick(el) {
      if (Date.now() < readyAt) return;
      const i = +el.dataset.i;
      if (S.mode === 'practice') practicePick(i);
      else if (S.mode === 'test' && !S.finished) { S.answers[S.cur] = i; V.test(); }
    },
    setLevel(el) { store.prefs.level = +el.dataset.l; save(); V.practiceSetup(); },
    toggleType(el) {
      const sel = new Set(store.prefs.types || LO.TYPES.map(t => t.id));
      sel.has(el.dataset.id) ? sel.delete(el.dataset.id) : sel.add(el.dataset.id);
      store.prefs.types = [...sel]; save(); V.practiceSetup();
    },
    allTypes() { store.prefs.types = LO.TYPES.map(t => t.id); save(); V.practiceSetup(); },
    noTypes() { store.prefs.types = []; save(); V.practiceSetup(); },
    startPractice() {
      const types = store.prefs.types || LO.TYPES.map(t => t.id);
      if (!types.length) { alert('Vyber aspoň jeden typ úloh.'); return; }
      startPractice(types, store.prefs.level ?? 1);
    },
    practiceType(el) {
      closeModal();
      const t = LO.typeById(el.dataset.id), lvl = el.dataset.l ? +el.dataset.l : (store.prefs.level ?? 1);
      startPractice([t.id], t.levels.includes(lvl) ? lvl : t.levels[0]);
      window.scrollTo(0, 0);
    },
    nextPractice() { nextPracticeTask(); window.scrollTo(0, 0); },
    giveUp() {
      if (S.done) return;
      if (!S.counted) { S.counted = true; S.n++; S.streak = 0; record(S.task.type, false); }
      S.done = true; S.pickedLast = undefined;
      S.fb = `<div class="fb bad"><b>Správná odpověď je označena zeleně.</b><p>${esc(S.task.explanation)} ${speakExplBtn}</p><button class="btn primary" data-act="nextPractice">Další úloha ➜</button></div>`;
      renderPractice();
    },
    startTest(el) { if (S.mode === 'test' && !S.finished) return; closeModal(); startTest(el.dataset.id); window.scrollTo(0, 0); },
    jump(el) { if (S.cur !== +el.dataset.i) { S.cur = +el.dataset.i; armDelay(); V.test(); } },
    prevQ() { if (S.cur > 0) { S.cur--; armDelay(); V.test(); } },
    nextQ() { if (S.cur < S.tasks.length - 1) { S.cur++; armDelay(); V.test(); scrollToTask(); } },
    finishTest() { finishTest(false); },
    review(el) { V.review(+el.dataset.i); window.scrollTo(0, 0); },
    backResults() { V.results(); },
    example(el) { showExample(el.dataset.id, el.dataset.l ? +el.dataset.l : undefined); },
    closeModal() { closeModal(); },
    resetStats() { if (confirm('Opravdu smazat všechny výsledky a statistiky?')) { store.byType = {}; store.tests = []; store.series = { byRule: {}, runs: [] }; store.word = { byTpl: {}, runs: [] }; store.pre = { byType: {}, runs: [] }; save(); V.stats(); } },
  };
  function closeModal() { const m = document.getElementById('modal'); if (m) m.className = ''; modalTask = null; }
  function currentTask() {
    if (modalTask) return modalTask;
    if (S.mode === 'practice') return S.task;
    if (S.mode === 'test') return S.finished ? (S.rv != null ? S.tasks[S.rv] : null) : S.tasks[S.cur];
    return null;
  }
  // na mobilu po "Další" skočit na úlohu, ne na začátek stránky (časomíra zůstává přilepená nahoře)
  function scrollToTask() {
    const el = document.querySelector('#app .task'), bar = document.querySelector('.testbar');
    if (!el || window.innerWidth >= 700) { window.scrollTo(0, 0); return; }
    const off = (bar ? bar.offsetHeight : 0) + 8;
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - off);
  }

  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); closeModal(); go(g.dataset.go); return; }
    const a = e.target.closest('[data-act]');
    if (a && !a.disabled) { e.preventDefault(); A[a.dataset.act](a); return; }
    if (e.target.id === 'modal') closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === 'Escape') { closeModal(); return; }
    const k = e.key.toLowerCase();
    let idx = '12345678'.indexOf(k); if (idx < 0) idx = 'abcdefgh'.indexOf(k);
    if (idx >= 0 && k.length === 1) {
      const b = document.querySelector(`#app .opt[data-i="${idx}"]`);
      if (b && !b.disabled) { A.pick(b); }
      return;
    }
    const ae = document.activeElement;
    const onButton = ae && ae.tagName === 'BUTTON';
    if (e.key === 'Enter' && !onButton) {
      if (S.mode === 'practice' && S.done) { e.preventDefault(); A.nextPractice(); }
      else if (S.mode === 'test' && !S.finished && S.answers[S.cur] !== null) { e.preventDefault(); A.nextQ(); }
    }
    if (S.mode === 'test' && !S.finished) { if (e.key === 'ArrowRight') A.nextQ(); if (e.key === 'ArrowLeft') A.prevQ(); }
    else if (S.mode === 'test' && S.finished && S.rv != null && document.querySelector('#app [data-act=backResults]')) {
      if (e.key === 'ArrowRight' && S.rv < S.tasks.length - 1) V.review(S.rv + 1);
      if (e.key === 'ArrowLeft' && S.rv > 0) V.review(S.rv - 1);
    }
  });
  window.addEventListener('beforeunload', e => { if (S.mode === 'test' && !S.finished) { e.preventDefault(); e.returnValue = ''; } });

  // vnitřnosti pro samostatnou linku Číselné řady (js/series-ui.js)
  LO.app = {
    go, store: () => store, save, V, A, speak, esc, PRAISE, speakExplBtn,
    getS: () => S, setS: x => { S = x; }, armDelay, isReady: () => Date.now() >= readyAt,
  };
  V.home();
})();
