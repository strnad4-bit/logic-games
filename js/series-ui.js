'use strict';
// Samostatná trénovací linka "Řady" (číselné řady): nastavení, série úloh, souhrn série a statistiky.
(function () {
  const app = LO.app, SR = LO.series, V = app.V, A = app.A, esc = app.esc;
  const $app = document.getElementById('app');
  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  const GRADES = { 1: { name: '1. třída', sub: 'čísla do 20, po pětkách do 50, po desítkách do 100' }, 2: { name: '2. třída', sub: 'čísla do 100' }, 3: { name: '3. třída', sub: 'čísla do 1000' } };
  // dotykové zařízení (telefon, tablet): vlastní klávesnice aplikace místo systémové
  const TOUCH = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();

  // ---------- úložiště (sdílí klíč s aplikací): store.series = { byRule: {'g2:plus': {ok,total}}, runs: [...] }
  const ruleKey = (grade, id) => `g${grade}:${id}`;
  (function initStore() {
    const st = app.store();
    if (!isObj(st.series)) st.series = {};
    if (!isObj(st.series.byRule)) st.series.byRule = {};
    Object.keys(st.series.byRule).forEach(k => {
      const v = st.series.byRule[k], m = /^g([123]):(.+)$/.exec(k);
      if (!m || !isObj(v) || !Number.isFinite(v.ok) || !Number.isFinite(v.total) || !SR.RULES.some(r => r.id === m[2])) delete st.series.byRule[k];
    });
    if (!Array.isArray(st.series.runs)) st.series.runs = [];
    st.series.runs = st.series.runs.filter(x => isObj(x) && Number.isFinite(x.ok) && Number.isFinite(x.n) && Number.isFinite(Date.parse(x.date)));
  })();
  const sst = () => { const st = app.store(); if (!isObj(st.series)) st.series = { byRule: {}, runs: [] }; return st.series; };
  const prefs = () => {
    const p = app.store().prefs;
    if (!isObj(p.series)) p.series = {};
    const s = p.series;
    if (![1, 2, 3].includes(s.grade)) s.grade = 2;
    if (!Array.isArray(s.topics)) s.topics = Object.keys(SR.TOPICS);
    s.topics = s.topics.filter(t => SR.TOPICS[t]);
    if (!Array.isArray(s.variants)) s.variants = ['next', 'missing', 'wrong'];
    s.variants = s.variants.filter(v => SR.VARIANTS[v]);
    if (!['choice', 'type'].includes(s.mode)) s.mode = 'choice';
    if (![5, 10, 20].includes(s.len)) s.len = 10;
    return s;
  };
  const recordRule = (grade, id, ok) => { const b = sst().byRule, key = ruleKey(grade, id); const s = b[key] = b[key] || { ok: 0, total: 0 }; s.total++; if (ok) s.ok++; app.save(); };
  const ruleById = id => SR.RULES.find(r => r.id === id);

  // ---------- NASTAVENÍ
  V.seriesSetup = function () {
    app.setS({ mode: 'seriesSetup' });
    const p = prefs();
    const chip = (act, id, on, label) => `<button class="tchip ${on ? 'on' : ''}" data-act="${act}" data-id="${id}">${label}</button>`;
    $app.innerHTML = `
      <section class="card">
        <h1>🔢 Řady</h1>
        <p>Tady si procvičíš číselné řady jako ve škole i v olympiádě: násobilku, sčítání a odčítání, sudá a lichá čísla, dvojnásobky… Po každé řadě uvidíš, jak se čísla mění (třeba <b>+5, +5, +5</b>).</p>
        <h3>Do které třídy chodíš?</h3>
        <div class="levels">${[1, 2, 3].map(g => `<button class="lvl ${p.grade === g ? 'on' : ''}" data-act="sGrade" data-g="${g}"><b>${GRADES[g].name}</b><small>${GRADES[g].sub}</small></button>`).join('')}</div>
        <h3>Co chceš procvičovat? <button class="link" data-act="sTopicsAll">vybrat vše</button> · <button class="link" data-act="sTopicsNone">zrušit výběr</button></h3>
        <div class="typechips">${Object.entries(SR.TOPICS).filter(([id]) => SR.RULES.some(x => x.topic === id && x.grades.includes(p.grade))).map(([id, t]) => chip('sTopic', id, p.topics.includes(id), `${t.icon} ${t.name}`)).join('')}</div>
        <h3>Druhy úloh</h3>
        <div class="typechips">${Object.entries(SR.VARIANTS).map(([id, v]) => chip('sVariant', id, p.variants.includes(id), v.name + (v.typeOnly && p.mode !== 'type' ? ' <small>(jen když píšeš čísla)</small>' : ''))).join('')}</div>
        <h3>Jak chceš odpovídat?</h3>
        <div class="levels two">
          <button class="lvl ${p.mode === 'choice' ? 'on' : ''}" data-act="sMode" data-m="choice"><b>Vybírám z 8 možností</b><small>jako v olympiádě</small></button>
          <button class="lvl ${p.mode === 'type' ? 'on' : ''}" data-act="sMode" data-m="type"><b>Píšu číslo</b><small>jako ve škole</small></button>
        </div>
        <h3>Kolik řad chceš vyřešit?</h3>
        <div class="typechips">${[5, 10, 20].map(n => chip('sLen', n, p.len === n, n + ' řad')).join('')}</div>
        <div class="actions"><button class="btn primary big-btn" data-act="sStart">Začít ➜</button></div>
      </section>`;
  };

  // ---------- SÉRIE
  function startSeries(over = {}) {
    const p = prefs();
    const cfg = { grade: over.grade || p.grade, topics: p.topics, variants: p.variants, mode: p.mode, ruleId: over.ruleId };
    if (!cfg.ruleId && !cfg.topics.length) { alert('Vyber aspoň jedno téma.'); return; }
    const vs = cfg.variants.filter(v => cfg.mode === 'type' || !SR.VARIANTS[v].typeOnly);
    if (!vs.length) { alert('Vyber aspoň jeden druh úlohy. („Doplň dvě chybějící čísla“ jde jen tehdy, když čísla píšeš.)'); return; }
    const rules = SR.RULES.filter(r => r.grades.includes(cfg.grade) && (cfg.ruleId ? r.id === cfg.ruleId : cfg.topics.includes(r.topic)));
    if (!cfg.ruleId && rules.length && !rules.some(r => vs.some(v => SR.variantOk(r, v, cfg.grade)))) {
      alert('Vybraná témata neumí zvolený druh úlohy – přidám i „Pokračuj v řadě“.');
    }
    app.setS({ mode: 'series', cfg, len: over.len || p.len, i: 0, ok: 0, streak: 0, results: [], start: Date.now() });
    nextTask();
  }
  function nextTask() {
    const S = app.getS();
    S.i++;
    if (!S.seenSeq) S.seenSeq = new Set();
    for (let k = 0; k < 20; k++) { S.task = SR.make(S.cfg, LO.newSeed()); if (!S.seenSeq.has(S.task.seq.join())) break; } // stejná řada v sérii jen výjimečně
    S.seenSeq.add(S.task.seq.join());
    S.tried = new Set(); S.done = false; S.counted = false; S.fb = ''; S.vals = {}; S.bad = new Set(); S.given = '';
    S.active = S.task.hidden ? S.task.hidden[0] : null;
    app.armDelay();
    render();
    window.scrollTo(0, 0);
    focusInput();
  }
  function focusInput() {
    const S = app.getS();
    if (S.done || S.cfg.mode !== 'type' || TOUCH) return; // na dotyku nefokusovat – vyskočila by systémová klávesnice
    const el = document.querySelector(`#app .sin[data-j="${S.active}"]`) || document.querySelector('#app .sin');
    if (el) { el.focus(); el.select(); }
  }

  function seqHTML(t, S) {
    return `<div class="sseq ${t.seq.length >= 8 ? 'long' : ''}">${t.seq.map((x, j) => {
      if (t.variant === 'wrong') {
        const v = t.shown[j];
        let cls = 'snum sbtn';
        if (S.tried.has(j)) cls += ' wrong';
        if (S.done && j === t.wrongIdx) cls += ' fix';
        return `<button class="${cls}" data-act="sWrongPick" data-i="${j}" ${S.done || S.tried.has(j) ? 'disabled' : ''}>${S.done && j === t.wrongIdx ? `<s>${v}</s> ${x}` : v}</button>`;
      }
      if (!t.hidden.includes(j)) return `<span class="snum">${x}</span>`;
      if (S.done) return `<span class="snum ansshow">${x}</span>`;
      if (t.mode === 'type') return `<input class="sin ${S.bad.has(j) ? 'bad' : ''} ${S.active === j ? 'act' : ''}" data-j="${j}" ${TOUCH ? 'readonly inputmode="none"' : 'inputmode="numeric"'} autocomplete="off" maxlength="4" aria-label="chybějící číslo" value="${esc(S.vals[j] || '')}">`;
      return '<span class="snum q">?</span>';
    }).join('')}</div>`;
  }
  function render() {
    const S = app.getS(), t = S.task;
    const choice = t.variant !== 'wrong' && t.mode !== 'type';
    const opts = choice ? `<div class="options k-num">${t.options.map((h, i) => {
      let cls = 'opt';
      if (S.tried.has(i)) cls += ' wrong';
      if (S.done && i === t.answer) cls += ' right';
      return `<button class="${cls}" data-act="pick" data-i="${i}" ${S.done || S.tried.has(i) ? 'disabled' : ''}><span class="lbl">${'ABCDEFGH'[i]}</span>${h}</button>`;
    }).join('')}</div>` : '';
    // tlačítka klávesnice nedostávají fokus (tabindex -1 + mousedown) – Enter pak kontroluje, ne opakuje číslici
    const keypad = t.mode === 'type' && t.variant !== 'wrong' && !S.done ? `<div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(k => `<button class="key" tabindex="-1" data-act="sKey" data-k="${k}">${k}</button>`).join('')}<button class="key" tabindex="-1" data-act="sKey" data-k="del" title="Smazat">⌫</button><button class="btn primary key-ok" data-act="sCheck">Zkontrolovat ✓</button></div>` : '';
    const ruleNote = S.cfg.ruleId ? `<span class="chip rulechip">Procvičuješ: ${esc(ruleById(S.cfg.ruleId).name)}</span>` : '';
    $app.innerHTML = `
      <div class="bar card">
        <span>Řada <b>${S.i}</b> z ${S.len}</span>
        <span>Správně: <b>${S.ok}</b></span>
        <span class="streak" title="Kolik správně za sebou">🔥 ${S.streak}</span>
        <span class="muted">${GRADES[S.cfg.grade].name}</span>
        ${ruleNote}
        <span class="spacer"></span>
        <button class="btn" data-go="seriesSetup">Nastavení</button>
        <button class="btn" data-go="home">Konec</button>
      </div>
      <div class="sprog"><div style="width:${Math.round(100 * (S.i - (S.done ? 0 : 1)) / S.len)}%"></div></div>
      <section class="task card">
        <div class="task-head"><span class="chip">🔢 Řady</span>${S.done ? `<span class="chip rulechip">${SR.TOPICS[t.topic].icon} ${esc(t.ruleName)}</span>` : ''}<button class="speak" data-act="speak" title="Přečíst zadání nahlas">🔊</button></div>
        <h2 class="prompt">${esc(t.prompt)}</h2>
        <div class="stimulus">${seqHTML(t, S)}</div>
        ${opts}${keypad}
      </section>
      <div id="fb">${S.fb}</div>
      ${S.done ? '' : '<div class="actions"><button class="link" data-act="sGiveUp">Nevím – ukaž řešení</button></div>'}`;
    const nb = document.querySelector('#fb .btn.primary'); if (nb) nb.focus();
  }

  // výsledek jedné řady: status 'ok' (1. pokus), 'second' (2. pokus), 'bad'
  function finish(status, given) {
    const S = app.getS(), t = S.task;
    S.done = true;
    S.results.push({ rule: t.rule, name: t.ruleName, status, ok: status === 'ok', given, t });
    recordRule(t.grade, t.rule, status === 'ok');
  }
  function resolve(correct, given) {
    const S = app.getS(), t = S.task;
    const first = !S.counted;
    S.counted = true;
    const last = S.i >= S.len;
    const nextBtn = `<button class="btn primary" data-act="sNext">${last ? 'Výsledek série ➜' : 'Další řada ➜'}</button>`;
    const explain = `${SR.chainHTML(t)}<p>${esc(t.explanation)} ${app.speakExplBtn}</p>`;
    if (correct) {
      if (first) { S.ok++; S.streak++; }
      finish(first ? 'ok' : 'second', given);
      S.fb = `<div class="fb ok"><b>${app.PRAISE[Math.floor(Math.random() * app.PRAISE.length)]}</b>${first ? '' : ' <span class="muted">(na druhý pokus)</span>'}${explain}${nextBtn}</div>`;
    } else if (!first) { // druhý špatný pokus u této řady
      S.streak = 0;
      finish('bad', given);
      S.fb = `<div class="fb bad"><b>Tentokrát to nevyšlo. Takhle se řada mění:</b>${explain}${nextBtn}</div>`;
    } else {
      S.streak = 0;
      S.fb = t.variant === 'wrong'
        ? '<div class="fb try"><b>Tohle číslo do řady patří.</b> Hledej jiné, které nesedí. 🙂</div>'
        : '<div class="fb try"><b>Ještě ne.</b> Zkus to znovu! Podívej se, jak se mění čísla vedle sebe. 🙂</div>';
    }
    render();
    focusInput();
  }

  // ---------- akce
  const sAct = {
    sGrade(el) { prefs().grade = +el.dataset.g; app.save(); V.seriesSetup(); },
    sTopic(el) { const p = prefs(), id = el.dataset.id; p.topics = p.topics.includes(id) ? p.topics.filter(x => x !== id) : [...p.topics, id]; app.save(); V.seriesSetup(); },
    sTopicsAll() { prefs().topics = Object.keys(SR.TOPICS); app.save(); V.seriesSetup(); },
    sTopicsNone() { prefs().topics = []; app.save(); V.seriesSetup(); },
    sVariant(el) { const p = prefs(), id = el.dataset.id; p.variants = p.variants.includes(id) ? p.variants.filter(x => x !== id) : [...p.variants, id]; app.save(); V.seriesSetup(); },
    sMode(el) { prefs().mode = el.dataset.m; app.save(); V.seriesSetup(); },
    sLen(el) { prefs().len = +el.dataset.id; app.save(); V.seriesSetup(); },
    sStart() { startSeries(); },
    sRule(el) { startSeries({ ruleId: el.dataset.id, grade: +el.dataset.g || undefined, len: 5 }); },
    sAgain() { const S = app.getS(); startSeries({ ruleId: S.cfg.ruleId, grade: S.cfg.grade, len: S.len }); },
    sNext() { const S = app.getS(); if (!S.done) return; if (S.i >= S.len) summary(); else nextTask(); },
    sWrongPick(el) {
      const S = app.getS();
      if (S.done || !app.isReady()) return;
      const i = +el.dataset.i;
      if (i === S.task.wrongIdx) resolve(true, String(S.task.shown[i])); else { S.tried.add(i); resolve(false, String(S.task.shown[i])); }
    },
    sKey(el) {
      const S = app.getS(), t = S.task;
      if (!t || S.done || t.variant === 'wrong' || t.mode !== 'type' || !app.isReady()) return;
      const j = S.active ?? t.hidden[0], k = el.dataset.k;
      const cur = S.vals[j] || '';
      S.vals[j] = k === 'del' ? cur.slice(0, -1) : (cur + k).slice(0, 4);
      const inp = document.querySelector(`#app .sin[data-j="${j}"]`);
      if (inp) { inp.value = S.vals[j]; inp.classList.remove('bad'); }
    },
    sCheck() {
      const S = app.getS(), t = S.task;
      if (!t || S.done || t.mode !== 'type' || t.variant === 'wrong' || !app.isReady()) return;
      const vals = t.hidden.map(j => (S.vals[j] || '').trim());
      if (vals.some(v => v === '')) {
        S.fb = '<div class="fb try"><b>Nejdřív doplň ' + (t.hidden.length > 1 ? 'obě čísla' : 'číslo') + '.</b></div>';
        render(); focusInput(); return;
      }
      S.bad = new Set(t.hidden.filter((j, k) => +vals[k] !== t.ans[k]));
      resolve(S.bad.size === 0, vals.join(' a '));
    },
    sGiveUp() {
      const S = app.getS(), t = S.task;
      if (!t || S.done || !app.isReady()) return; // ochrana proti dvojkliku na "Další řada"
      S.counted = true; S.streak = 0;
      finish('bad', 'nevím');
      const last = S.i >= S.len;
      S.fb = `<div class="fb bad"><b>Takhle se řada mění:</b>${SR.chainHTML(t)}<p>${esc(t.explanation)} ${app.speakExplBtn}</p><button class="btn primary" data-act="sNext">${last ? 'Výsledek série ➜' : 'Další řada ➜'}</button></div>`;
      render();
    },
  };
  Object.assign(A, sAct);

  // výběr z 8 možností (klik i klávesy 1–8 přes společné A.pick)
  const origPick = A.pick;
  A.pick = function (el) {
    const S = app.getS();
    if (S.mode !== 'series') return origPick(el);
    if (!app.isReady() || S.done) return;
    const t = S.task, i = +el.dataset.i;
    if (t.variant === 'wrong' || t.mode === 'type') return;
    const val = el.textContent.replace(/^[A-H]/, '').trim();
    if (i === t.answer) resolve(true, val); else { S.tried.add(i); resolve(false, val); }
  };
  // předčítání: zadání i čísla řady
  const speakSeries = t => t.prompt + ' ' + t.seq.map((x, j) => t.variant === 'wrong' ? t.shown[j] : t.hidden.includes(j) ? 'otazník' : x).join(', ');
  const origSpeak = A.speak, origSpeakExpl = A.speakExpl;
  A.speak = function (el) { const S = app.getS(); if (S.mode === 'series' && S.task) app.speak(speakSeries(S.task)); else origSpeak(el); };
  A.speakExpl = function (el) { const S = app.getS(); if (S.mode === 'series' && S.task) app.speak(S.task.explanation); else if (S.mode === 'seriesDone' && el && el.dataset.k != null) app.speak(S.results[+el.dataset.k].t.explanation); else origSpeakExpl(el); };

  // rozehranou sérii neopouštět bez potvrzení (vyřešené řady jsou už uložené, ztratil by se jen souhrn)
  document.addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('[data-go]');
    if (!g) return;
    const S = app.getS();
    if (S.mode === 'series' && S.results && S.results.length > 0 && S.i <= S.len) {
      if (!confirm('Opravdu chceš sérii ukončit? Vyřešené řady už jsou uložené ve výsledcích.')) { e.preventDefault(); e.stopImmediatePropagation(); }
    }
  }, true);
  // tlačítka vlastní klávesnice si neberou fokus z políčka
  document.addEventListener('mousedown', e => { if (e.target.closest && e.target.closest('.key')) e.preventDefault(); });

  // psaní do políček
  document.addEventListener('input', e => {
    if (!e.target.matches || !e.target.matches('#app .sin') || app.getS().mode !== 'series') return; // jen pole řad, ne slovních úloh
    const S = app.getS();
    const v = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (v !== e.target.value) e.target.value = v;
    S.vals[+e.target.dataset.j] = v;
    e.target.classList.remove('bad');
  });
  document.addEventListener('focusin', e => {
    if (!e.target.matches || !e.target.matches('#app .sin') || app.getS().mode !== 'series') return; // jen pole řad, ne slovních úloh
    const S = app.getS(); S.active = +e.target.dataset.j;
    document.querySelectorAll('#app .sin').forEach(x => x.classList.toggle('act', x === e.target));
  });
  // na dotyku: ťuknutí na políčko jen vybere, kam se píše (políčko je readonly)
  document.addEventListener('click', e => {
    if (!e.target.matches || !e.target.matches('#app .sin') || app.getS().mode !== 'series') return; // jen pole řad, ne slovních úloh
    const S = app.getS(); S.active = +e.target.dataset.j;
    document.querySelectorAll('#app .sin').forEach(x => x.classList.toggle('act', x === e.target));
  });
  document.addEventListener('keydown', e => {
    const S = app.getS();
    if (S.mode !== 'series' || !S.task || e.ctrlKey || e.altKey || e.metaKey) return;
    const t = S.task, ae = document.activeElement;
    const onButton = ae && ae.tagName === 'BUTTON' && !ae.classList.contains('key');
    if (e.key === 'Enter' && !onButton) {
      e.preventDefault();
      if (S.done) sAct.sNext(); else if (t.mode === 'type' && t.variant !== 'wrong') sAct.sCheck();
      return;
    }
    const typing = t.mode === 'type' && t.variant !== 'wrong' && !S.done;
    const inField = ae && ae.matches && ae.matches('.sin') && !ae.readOnly;
    // psaní číslic, i když políčko zrovna nemá fokus
    if (typing && /^[0-9]$/.test(e.key) && !inField) { e.preventDefault(); sAct.sKey({ dataset: { k: e.key } }); }
    if (typing && e.key === 'Backspace' && !inField) { e.preventDefault(); sAct.sKey({ dataset: { k: 'del' } }); }
  }, true);

  // ---------- SOUHRN SÉRIE
  function summary() {
    const S = app.getS();
    const n = S.results.length, ok = S.results.filter(x => x.status === 'ok').length;
    const pct = n ? ok / n : 0;
    const stars = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.4 ? 1 : 0;
    const secs = Math.round((Date.now() - S.start) / 1000);
    sst().runs.push({ date: new Date().toISOString(), grade: S.cfg.grade, mode: S.cfg.mode, ok, n, secs, rule: S.cfg.ruleId || null });
    if (sst().runs.length > 100) sst().runs = sst().runs.slice(-100);
    app.save();
    S.mode = 'seriesDone';
    const weak = [...new Set(S.results.filter(x => x.status !== 'ok').map(x => x.rule))];
    const mmss = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    const mark = x => x.status === 'ok' ? '✔' : x.status === 'second' ? '✔ <small>(na 2. pokus)</small>' : '✘';
    const againLabel = S.cfg.ruleId ? `Další série: ${esc(ruleById(S.cfg.ruleId).name)}` : 'Další série';
    $app.innerHTML = `
      <section class="card result">
        <div class="face">${stars === 3 ? '🏆' : stars === 2 ? '🌟' : stars === 1 ? '👍' : '💪'}</div>
        <h1>Série hotová!</h1>
        <p class="bigstars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</p>
        <p class="score"><b>${ok}</b> z ${n} řad správně na první pokus</p>
        <p class="muted">${GRADES[S.cfg.grade].name} · ${S.cfg.mode === 'type' ? 'psaní čísel' : 'výběr z možností'} · čas ${mmss}</p>
        ${weak.length ? `<p>Ještě si potrénuj: ${weak.map(id => `<button class="tchip on" data-act="sRule" data-id="${id}" data-g="${S.cfg.grade}">${SR.TOPICS[ruleById(id).topic].icon} ${esc(ruleById(id).name)}</button>`).join(' ')}</p>` : ''}
        <div class="actions"><button class="btn primary" data-act="sAgain">${againLabel}</button>${S.cfg.ruleId ? '<button class="btn" data-act="sStart">Běžná série</button>' : ''}<button class="btn" data-go="seriesSetup">Nastavení</button><button class="btn" data-go="home">Domů</button></div>
      </section>
      <section class="card">
        <h2>Projdi si řady</h2>
        <div class="slist">${S.results.map((x, k) => `<div class="srow ${x.status}"><div class="srow-h"><b>${k + 1}.</b> ${mark(x)} ${esc(x.name)} <button class="speak small" data-act="speakExpl" data-k="${k}" title="Přečíst vysvětlení nahlas">🔊</button></div>${SR.chainHTML(x.t)}<p class="muted sexp">${x.status !== 'ok' && x.given ? `Tvoje odpověď: <b>${esc(x.given)}</b>. ` : ''}${esc(x.t.explanation)}</p></div>`).join('')}</div>
      </section>`;
    window.scrollTo(0, 0);
  }

  // ---------- statistiky na stránce Výsledky
  const origStats = V.stats;
  V.stats = function () {
    origStats();
    const b = sst().byRule;
    const rows = [];
    for (const g of [1, 2, 3]) for (const r of SR.RULES) if (r.grades.includes(g)) { const s = b[ruleKey(g, r.id)]; if (s && s.total) rows.push({ g, r, s }); }
    const weak = rows.filter(x => x.s.total >= 3 && x.s.ok < x.s.total).sort((a, c) => a.s.ok / a.s.total - c.s.ok / c.s.total).slice(0, 3);
    const runs = sst().runs.slice(-10).reverse();
    const sec = document.createElement('section');
    sec.className = 'card';
    sec.innerHTML = `<h2>🔢 Řady (samostatný trénink číselných řad)</h2>
      ${weak.length ? `<p>Nejvíc potřebuješ potrénovat: ${weak.map(x => `<button class="tchip on" data-act="sRule" data-id="${x.r.id}" data-g="${x.g}">${SR.TOPICS[x.r.topic].icon} ${esc(x.r.name)} – ${x.g}. tř. (${Math.round(100 * x.s.ok / x.s.total)} %)</button>`).join(' ')}</p>` : ''}
      ${rows.length ? `<table class="stats"><thead><tr><th>Řada</th><th>Třída</th><th>Správně</th><th></th></tr></thead><tbody>
        ${rows.map(({ g, r, s }) => { const p = Math.round(100 * s.ok / s.total); return `<tr><td>${SR.TOPICS[r.topic].icon} ${esc(r.name)}</td><td>${g}.</td><td>${s.ok} / ${s.total}</td><td><div class="barw"><div class="barf ${p >= 75 ? 'g' : p >= 50 ? 'y' : 'r'}" style="width:${p}%"></div></div></td></tr>`; }).join('')}
      </tbody></table>` : '<p class="muted">Zatím žádné řady – zkus sérii v části Řady.</p>'}
      ${runs.length ? `<h3>Poslední série</h3><table class="stats"><thead><tr><th>Datum</th><th>Třída</th><th>Správně</th><th>Čas</th></tr></thead><tbody>
        ${runs.map(x => `<tr><td>${new Date(x.date).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}</td><td>${GRADES[x.grade] ? GRADES[x.grade].name : ''}${x.mode === 'type' ? ' · psaní' : ''}</td><td><b>${x.ok}</b> / ${x.n}</td><td>${Math.floor((x.secs || 0) / 60)}:${String((x.secs || 0) % 60).padStart(2, '0')}</td></tr>`).join('')}
      </tbody></table>` : ''}`;
    // sekce Řady hned nahoru (nad tabulku olympiádních typů)
    $app.insertBefore(sec, $app.firstChild);
  };
})();
