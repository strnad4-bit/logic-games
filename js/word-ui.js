'use strict';
// Samostatná trénovací linka "Slovní úlohy": nastavení, série úloh, souhrn a statistiky.
(function () {
  const app = LO.app, WD = LO.word, V = app.V, A = app.A, esc = app.esc;
  const $app = document.getElementById('app');
  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  const GRADES = { 1: { name: '1. třída', sub: 'čísla do 20, bez násobení' }, 2: { name: '2. třída', sub: 'čísla do 100' }, 3: { name: '3. třída', sub: 'čísla do 1000' } };
  const TOUCH = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();

  // ---------- úložiště: store.word = { byTpl: {'g2:soucet': {ok,total}}, runs: [...] }
  const key = (g, id) => `g${g}:${id}`;
  (function initStore() {
    const st = app.store();
    if (!isObj(st.word)) st.word = {};
    if (!isObj(st.word.byTpl)) st.word.byTpl = {};
    Object.keys(st.word.byTpl).forEach(k => {
      const v = st.word.byTpl[k], m = /^g([123]):(.+)$/.exec(k);
      if (!m || !isObj(v) || !Number.isFinite(v.ok) || !Number.isFinite(v.total) || !WD.TEMPLATES.some(t => t.id === m[2])) delete st.word.byTpl[k];
    });
    if (!Array.isArray(st.word.runs)) st.word.runs = [];
    st.word.runs = st.word.runs.filter(x => isObj(x) && Number.isFinite(x.ok) && Number.isFinite(x.n) && Number.isFinite(Date.parse(x.date)));
  })();
  const wst = () => { const st = app.store(); if (!isObj(st.word)) st.word = { byTpl: {}, runs: [] }; return st.word; };
  const prefs = () => {
    const p = app.store().prefs;
    if (!isObj(p.word)) p.word = {};
    const s = p.word;
    if (![1, 2, 3].includes(s.grade)) s.grade = 2;
    if (!Array.isArray(s.topics)) s.topics = Object.keys(WD.TOPICS);
    s.topics = s.topics.filter(t => WD.TOPICS[t]);
    if (!['choice', 'type'].includes(s.mode)) s.mode = 'type';
    if (![5, 10, 15].includes(s.len)) s.len = 5;
    if (typeof s.read !== 'boolean') s.read = false;
    return s;
  };
  const record = (g, id, ok) => { const b = wst().byTpl, k = key(g, id); const s = b[k] = b[k] || { ok: 0, total: 0 }; s.total++; if (ok) s.ok++; app.save(); };
  const tplById = id => WD.TEMPLATES.find(t => t.id === id);
  const speakTask = t => app.speak(t.prompt);

  // ---------- NASTAVENÍ
  V.wordSetup = function () {
    app.setS({ mode: 'wordSetup' });
    const p = prefs();
    const chip = (act, id, on, label) => `<button class="tchip ${on ? 'on' : ''}" data-act="${act}" data-id="${id}">${label}</button>`;
    const avail = id => WD.TEMPLATES.some(t => t.topic === id && t.grades.includes(p.grade));
    $app.innerHTML = `
      <section class="card">
        <h1>📖 Slovní úlohy</h1>
        <p>Úlohy jako ve škole: přečti si příběh, zjisti, co se ptá, a spočítej to. Po každé úloze uvidíš výpočet krok za krokem a odpověď celou větou.</p>
        <h3>Do které třídy chodíš?</h3>
        <div class="levels">${[1, 2, 3].map(g => `<button class="lvl ${p.grade === g ? 'on' : ''}" data-act="wGrade" data-g="${g}"><b>${GRADES[g].name}</b><small>${GRADES[g].sub}</small></button>`).join('')}</div>
        <h3>Co chceš procvičovat? <button class="link" data-act="wTopicsAll">vybrat vše</button> · <button class="link" data-act="wTopicsNone">zrušit výběr</button></h3>
        <div class="typechips">${Object.entries(WD.TOPICS).filter(([id]) => avail(id)).map(([id, t]) => chip('wTopic', id, p.topics.includes(id), `${t.icon} ${t.name}`)).join('')}</div>
        <h3>Jak chceš odpovídat?</h3>
        <div class="levels two">
          <button class="lvl ${p.mode === 'type' ? 'on' : ''}" data-act="wMode" data-m="type"><b>Píšu výsledek</b><small>jako ve škole</small></button>
          <button class="lvl ${p.mode === 'choice' ? 'on' : ''}" data-act="wMode" data-m="choice"><b>Vybírám z 8 možností</b><small>jako v olympiádě</small></button>
        </div>
        <h3>Kolik úloh chceš vyřešit?</h3>
        <div class="typechips">${[5, 10, 15].map(n => chip('wLen', n, p.len === n, n + ' úloh')).join('')}</div>
        <h3>Předčítání</h3>
        <div class="typechips"><button class="tchip ${p.read ? 'on' : ''}" data-act="wRead">🔊 Každou úlohu automaticky přečíst nahlas</button></div>
        <div class="actions"><button class="btn primary big-btn" data-act="wStart">Začít ➜</button></div>
      </section>`;
  };

  // ---------- SÉRIE
  function start(over = {}) {
    const p = prefs();
    const cfg = { grade: over.grade || p.grade, topics: p.topics, mode: p.mode, tplId: over.tplId };
    if (!cfg.tplId && !cfg.topics.some(id => WD.TEMPLATES.some(t => t.topic === id && t.grades.includes(cfg.grade)))) { alert('Vyber aspoň jedno téma.'); return; }
    app.setS({ mode: 'word', cfg, len: over.len || p.len, i: 0, ok: 0, streak: 0, results: [], start: Date.now(), seen: new Set() });
    next();
  }
  function next() {
    const S = app.getS();
    S.i++;
    // stejná úloha se v jedné sérii nesmí opakovat
    const prevTpl = S.task && S.task.tpl;
    let t; for (let k = 0; k < 25; k++) { t = WD.make(S.cfg, LO.newSeed()); if (!S.seen.has(t.prompt) && (t.tpl !== prevTpl || S.cfg.tplId || k > 12)) break; } // ne stejný typ úlohy dvakrát za sebou
    S.seen.add(t.prompt); S.task = t;
    S.tried = new Set(); S.done = false; S.counted = false; S.fb = ''; S.val = ''; S.bad = false; S.shownAt = Date.now();
    app.armDelay();
    render();
    window.scrollTo(0, 0);
    focusInput();
    if (prefs().read) speakTask(S.task);
  }
  function focusInput() {
    const S = app.getS();
    if (S.done || S.cfg.mode !== 'type' || TOUCH) return;
    const el = document.querySelector('#app .win');
    if (el) { el.focus(); el.select(); }
  }
  function solutionHTML(t) {
    return `<div class="wsol"><div><b>Výpočet:</b> ${t.steps.map(s => `<span class="wstep">${WD.fmtStep(s)}</span>`).join(' ')}</div><div><b>Odpověď:</b> ${esc(t.odp)}</div>${t.hint ? `<div class="muted">💡 ${esc(t.hint)}</div>` : ''}</div>`;
  }
  function render() {
    const S = app.getS(), t = S.task;
    let answer = '';
    if (t.mode === 'type') {
      answer = S.done
        ? `<div class="wans"><span class="snum ansshow">${t.ans}</span> ${esc(t.unit)}</div>`
        : `<div class="wans"><input class="sin win ${S.bad ? 'bad' : ''}" ${TOUCH ? 'readonly inputmode="none"' : 'inputmode="numeric"'} autocomplete="off" maxlength="4" aria-label="výsledek" value="${esc(S.val)}"> <span class="wunit">${esc(t.unit)}</span></div>
           <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(k => `<button class="key" tabindex="-1" data-act="wKey" data-k="${k}">${k}</button>`).join('')}<button class="key" tabindex="-1" data-act="wKey" data-k="del" title="Smazat">⌫</button><button class="btn primary key-ok" data-act="wCheck">Zkontrolovat ✓</button></div>`;
    } else {
      answer = `<div class="options k-num">${t.options.map((h, i) => {
        let cls = 'opt';
        if (S.tried.has(i)) cls += ' wrong';
        if (S.done && i === t.answer) cls += ' right';
        return `<button class="${cls}" data-act="pick" data-i="${i}" ${S.done || S.tried.has(i) ? 'disabled' : ''}><span class="lbl">${'ABCDEFGH'[i]}</span>${h}</button>`;
      }).join('')}</div>`;
    }
    const tplNote = S.cfg.tplId ? `<span class="chip rulechip">Procvičuješ: ${esc(tplById(S.cfg.tplId).name)}</span>` : '';
    $app.innerHTML = `
      <div class="bar card">
        <span>Úloha <b>${S.i}</b> z ${S.len}</span>
        <span>Správně: <b>${S.ok}</b></span>
        <span class="streak" title="Kolik správně za sebou">🔥 ${S.streak}</span>
        <span class="muted">${GRADES[S.cfg.grade].name}</span>
        ${tplNote}
        <span class="spacer"></span>
        <button class="btn" data-go="wordSetup">Nastavení</button>
        <button class="btn" data-go="home">Konec</button>
      </div>
      <div class="sprog"><div style="width:${Math.round(100 * (S.i - (S.done ? 0 : 1)) / S.len)}%"></div></div>
      <section class="task card">
        <div class="task-head"><span class="chip">📖 Slovní úloha</span>${S.done ? `<span class="chip rulechip">${WD.TOPICS[t.topic].icon} ${esc(t.tplName)}</span>` : ''}<button class="speak" data-act="speak" title="Přečíst úlohu nahlas">🔊</button></div>
        <div class="wstory">${t.text.map(x => `<p>${esc(x)}</p>`).join('')}<p class="wq">${esc(t.q)}</p></div>
        ${answer}
        <div id="fb">${S.fb}</div>
      </section>
      ${S.done ? '' : '<div class="actions wgive"><button class="link" data-act="wGiveUp">Nevím – ukaž řešení</button></div>'}`;
    const nb = document.querySelector('#fb .btn.primary'); if (nb) nb.focus();
    // na malé obrazovce ukázat zpětnou vazbu (jinak by ji dítě nevidělo)
    const fb = document.querySelector('#fb .fb');
    if (fb && window.innerWidth < 700) fb.scrollIntoView({ block: 'nearest' });
  }
  function finish(status, given) {
    const S = app.getS(), t = S.task;
    S.done = true;
    S.results.push({ tpl: t.tpl, name: t.tplName, status, given, t });
    record(t.grade, t.tpl, status === 'ok');
  }
  function resolve(correct, given) {
    const S = app.getS(), t = S.task;
    const first = !S.counted;
    S.counted = true;
    const last = S.i >= S.len;
    const nextBtn = `<button class="btn primary" data-act="wNext">${last ? 'Výsledek série ➜' : 'Další úloha ➜'}</button>`;
    const sol = `${solutionHTML(t)}<p>${app.speakExplBtn}</p>`;
    const yours = given && given !== 'nevím' ? `<p class="muted">Tvoje odpověď: <b>${esc(given)}</b></p>` : '';
    if (correct) {
      if (first) { S.ok++; S.streak++; }
      finish(first ? 'ok' : 'second', given);
      S.fb = `<div class="fb ok"><b>${app.PRAISE[Math.floor(Math.random() * app.PRAISE.length)]}</b>${first ? '' : ' <span class="muted">(na druhý pokus)</span>'}${sol}${nextBtn}</div>`;
    } else if (!first) {
      S.streak = 0;
      finish('bad', given);
      S.fb = `<div class="fb bad"><b>Tentokrát to nevyšlo. Takhle se to počítá:</b>${yours}${sol}${nextBtn}</div>`;
    } else {
      S.streak = 0;
      const num = parseInt(given, 10);
      const trap = t.traps && t.traps.includes(num) ? ` Takový výsledek vyjde, když se počítá jinak, než se v úloze děje – zkontroluj, jestli se má ${t.grade === 1 ? 'sčítat, nebo odčítat' : 'sčítat, odčítat, násobit, nebo dělit'}.` : '';
      S.fb = `<div class="fb try"><b>${esc(given)} to není.</b>${trap || ' Přečti si úlohu ještě jednou: co víme a na co se ptá?'}${t.hint ? `<p class="muted">💡 ${esc(t.hint)}</p>` : ''}</div>`;
      S.val = ''; S.bad = false; // špatnou odpověď smazat – klávesnice by k ní jinak připisovala
    }
    render();
    focusInput();
  }

  // ---------- akce
  const act = {
    wGrade(el) { prefs().grade = +el.dataset.g; app.save(); V.wordSetup(); },
    wTopic(el) { const p = prefs(), id = el.dataset.id; p.topics = p.topics.includes(id) ? p.topics.filter(x => x !== id) : [...p.topics, id]; app.save(); V.wordSetup(); },
    wTopicsAll() { prefs().topics = Object.keys(WD.TOPICS); app.save(); V.wordSetup(); },
    wTopicsNone() { prefs().topics = []; app.save(); V.wordSetup(); },
    wMode(el) { prefs().mode = el.dataset.m; app.save(); V.wordSetup(); },
    wLen(el) { prefs().len = +el.dataset.id; app.save(); V.wordSetup(); },
    wRead() { const p = prefs(); p.read = !p.read; app.save(); V.wordSetup(); },
    wStart() { start(); },
    wTpl(el) { start({ tplId: el.dataset.id, grade: +el.dataset.g || undefined, len: 5 }); },
    wAgain() { const S = app.getS(); start({ tplId: S.cfg.tplId, grade: S.cfg.grade, len: S.len }); },
    wNext() { const S = app.getS(); if (!S.done) return; if (S.i >= S.len) summary(); else next(); },
    wKey(el) {
      const S = app.getS(), t = S.task;
      if (!t || S.done || t.mode !== 'type' || !app.isReady()) return;
      const k = el.dataset.k;
      S.val = k === 'del' ? S.val.slice(0, -1) : (S.val + k).slice(0, 4);
      const inp = document.querySelector('#app .win'); if (inp) { inp.value = S.val; inp.classList.remove('bad'); }
    },
    wCheck() {
      const S = app.getS(), t = S.task;
      if (!t || S.done || t.mode !== 'type' || !app.isReady()) return;
      const v = S.val.trim();
      if (v === '') { S.fb = '<div class="fb try"><b>Nejdřív napiš výsledek.</b></div>'; render(); focusInput(); return; }
      S.bad = +v !== t.ans;
      resolve(!S.bad, v + (t.unit ? ' ' + t.unit : ''));
    },
    wGiveUp() {
      const S = app.getS(), t = S.task;
      if (!t || S.done || !app.isReady() || Date.now() - (S.shownAt || 0) < 1500) return;
      S.counted = true; S.streak = 0;
      finish('bad', 'nevím');
      const last = S.i >= S.len;
      S.fb = `<div class="fb bad"><b>Takhle se to počítá:</b>${solutionHTML(t)}<p>${app.speakExplBtn}</p><button class="btn primary" data-act="wNext">${last ? 'Výsledek série ➜' : 'Další úloha ➜'}</button></div>`;
      render();
    },
  };
  Object.assign(A, act);

  const origPick = A.pick;
  A.pick = function (el) {
    const S = app.getS();
    if (S.mode !== 'word') return origPick(el);
    if (!app.isReady() || S.done || S.task.mode === 'type') return;
    const i = +el.dataset.i, val = el.textContent.replace(/^[A-H]/, '').trim();
    if (i === S.task.answer) resolve(true, val); else { S.tried.add(i); resolve(false, val); }
  };
  const origSpeak = A.speak, origSpeakExpl = A.speakExpl;
  const explText = t => `Výpočet: ${t.steps.map(s => `${s.a} ${({ '+': 'plus', '−': 'minus', '·': 'krát', ':': 'děleno' })[s.op]} ${s.b} je ${s.res}`).join(', ')}. ${t.odp} ${t.hint || ''}`;
  A.speak = function (el) { const S = app.getS(); if (S.mode === 'word' && S.task) speakTask(S.task); else origSpeak(el); };
  A.speakExpl = function (el) {
    const S = app.getS();
    if (S.mode === 'word' && S.task) app.speak(explText(S.task));
    else if (S.mode === 'wordDone' && el && el.dataset.k != null) app.speak(explText(S.results[+el.dataset.k].t));
    else origSpeakExpl(el);
  };

  // rozehranou sérii neopouštět bez potvrzení
  document.addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('[data-go]');
    if (!g) return;
    const S = app.getS();
    if (S.mode === 'word' && S.results && S.results.length > 0) {
      if (!confirm('Opravdu chceš sérii ukončit? Vyřešené úlohy už jsou uložené ve výsledcích.')) { e.preventDefault(); e.stopImmediatePropagation(); }
    }
  }, true);
  document.addEventListener('input', e => {
    if (!e.target.matches || !e.target.matches('#app .win')) return;
    const S = app.getS(), v = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (v !== e.target.value) e.target.value = v;
    S.val = v; e.target.classList.remove('bad');
  });
  document.addEventListener('keydown', e => {
    const S = app.getS();
    if (S.mode !== 'word' || !S.task || e.ctrlKey || e.altKey || e.metaKey) return;
    const t = S.task, ae = document.activeElement;
    const onButton = ae && ae.tagName === 'BUTTON' && !ae.classList.contains('key');
    if (e.key === 'Enter' && !onButton) { e.preventDefault(); if (S.done) act.wNext(); else if (t.mode === 'type') act.wCheck(); return; }
    const typing = t.mode === 'type' && !S.done, inField = ae && ae.matches && ae.matches('.win') && !ae.readOnly;
    if (typing && /^[0-9]$/.test(e.key) && !inField) { e.preventDefault(); act.wKey({ dataset: { k: e.key } }); }
    if (typing && e.key === 'Backspace' && !inField) { e.preventDefault(); act.wKey({ dataset: { k: 'del' } }); }
  }, true);

  // ---------- SOUHRN
  function summary() {
    const S = app.getS();
    const n = S.results.length, ok = S.results.filter(x => x.status === 'ok').length;
    const pct = n ? ok / n : 0, stars = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.4 ? 1 : 0;
    const secs = Math.round((Date.now() - S.start) / 1000);
    wst().runs.push({ date: new Date().toISOString(), grade: S.cfg.grade, mode: S.cfg.mode, ok, n, secs, tpl: S.cfg.tplId || null });
    if (wst().runs.length > 100) wst().runs = wst().runs.slice(-100);
    app.save();
    S.mode = 'wordDone';
    const weak = [...new Set(S.results.filter(x => x.status !== 'ok').map(x => x.tpl))];
    const mmss = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    const mark = x => x.status === 'ok' ? '✔' : x.status === 'second' ? '✔ <small>(na 2. pokus)</small>' : '✘';
    $app.innerHTML = `
      <section class="card result">
        <div class="face">${stars === 3 ? '🏆' : stars === 2 ? '🌟' : stars === 1 ? '👍' : '💪'}</div>
        <h1>Série hotová!</h1>
        <p class="bigstars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</p>
        <p class="score"><b>${ok}</b> z ${n} úloh správně na první pokus</p>
        <p class="muted">${GRADES[S.cfg.grade].name} · ${S.cfg.mode === 'type' ? 'psaní výsledku' : 'výběr z možností'} · čas ${mmss}</p>
        ${weak.length ? `<p>Ještě si potrénuj: ${weak.map(id => `<button class="tchip on" data-act="wTpl" data-id="${id}" data-g="${S.cfg.grade}">${WD.TOPICS[tplById(id).topic].icon} ${esc(tplById(id).name)}</button>`).join(' ')}</p>` : ''}
        <div class="actions"><button class="btn primary" data-act="wAgain">${S.cfg.tplId ? 'Další série: ' + esc(tplById(S.cfg.tplId).name) : 'Další série'}</button>${S.cfg.tplId ? '<button class="btn" data-act="wStart">Běžná série</button>' : ''}<button class="btn" data-go="wordSetup">Nastavení</button><button class="btn" data-go="home">Domů</button></div>
      </section>
      <section class="card">
        <h2>Projdi si úlohy</h2>
        <div class="slist">${S.results.map((x, k) => `<div class="srow ${x.status}"><div class="srow-h"><b>${k + 1}.</b> ${mark(x)} ${esc(x.name)} <button class="speak small" data-act="speakExpl" data-k="${k}" title="Přečíst řešení nahlas">🔊</button></div><p class="wmini">${esc(x.t.prompt)}</p>${x.status !== 'ok' && x.given ? `<p class="muted sexp">Tvoje odpověď: <b>${esc(x.given)}</b></p>` : ''}${solutionHTML(x.t)}</div>`).join('')}</div>
      </section>`;
    window.scrollTo(0, 0);
  }

  // ---------- statistiky na stránce Výsledky
  const origStats = V.stats;
  V.stats = function () {
    origStats();
    const b = wst().byTpl, rows = [];
    for (const g of [1, 2, 3]) for (const t of WD.TEMPLATES) if (t.grades.includes(g)) { const s = b[key(g, t.id)]; if (s && s.total) rows.push({ g, t, s }); }
    const weak = rows.filter(x => x.s.total >= 3 && x.s.ok < x.s.total).sort((a, c) => a.s.ok / a.s.total - c.s.ok / c.s.total).slice(0, 3);
    const runs = wst().runs.slice(-10).reverse();
    const sec = document.createElement('section');
    sec.className = 'card';
    sec.innerHTML = `<h2>📖 Slovní úlohy</h2>
      ${weak.length ? `<p>Nejvíc potřebuješ potrénovat: ${weak.map(x => `<button class="tchip on" data-act="wTpl" data-id="${x.t.id}" data-g="${x.g}">${WD.TOPICS[x.t.topic].icon} ${esc(x.t.name)} – ${x.g}. tř. (${Math.round(100 * x.s.ok / x.s.total)} %)</button>`).join(' ')}</p>` : ''}
      ${rows.length ? `<table class="stats"><thead><tr><th>Typ úlohy</th><th>Třída</th><th>Správně</th><th></th></tr></thead><tbody>
        ${rows.map(({ g, t, s }) => { const p = Math.round(100 * s.ok / s.total); return `<tr><td>${WD.TOPICS[t.topic].icon} ${esc(t.name)}</td><td>${g}.</td><td>${s.ok} / ${s.total}</td><td><div class="barw"><div class="barf ${p >= 75 ? 'g' : p >= 50 ? 'y' : 'r'}" style="width:${p}%"></div></div></td></tr>`; }).join('')}
      </tbody></table>` : '<p class="muted">Zatím žádné slovní úlohy – zkus sérii v části Slovní úlohy.</p>'}
      ${runs.length ? `<h3>Poslední série</h3><table class="stats"><thead><tr><th>Datum</th><th>Třída</th><th>Správně</th><th>Čas</th></tr></thead><tbody>
        ${runs.map(x => `<tr><td>${new Date(x.date).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}</td><td>${GRADES[x.grade] ? GRADES[x.grade].name : ''}${x.mode === 'type' ? ' · psaní' : ''}</td><td><b>${x.ok}</b> / ${x.n}</td><td>${Math.floor((x.secs || 0) / 60)}:${String((x.secs || 0) % 60).padStart(2, '0')}</td></tr>`).join('')}
      </tbody></table>` : ''}`;
    $app.insertBefore(sec, $app.firstChild);
  };
})();
