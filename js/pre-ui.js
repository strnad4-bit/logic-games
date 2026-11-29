'use strict';
// Modul "Předškoláci": nastavení (pro rodiče), hra (pro dítě), souhrn a statistiky.
// Dítě nečte – zadání se čte nahlas, odpovídá se ťuknutím na obrázek, chybu nejde "udělat napořád".
(function () {
  const app = LO.app, PR = LO.pre, V = app.V, A = app.A, esc = app.esc;
  const $app = document.getElementById('app');
  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  const PRAISE = ['Výborně!', 'Super!', 'Paráda!', 'Bravo!', 'Skvěle!', 'Jsi šikula!'];

  // ---------- úložiště: store.pre = { byType: {'L1:pocet': {ok,total}}, runs: [...] }
  (function initStore() {
    const st = app.store();
    if (!isObj(st.pre)) st.pre = {};
    if (!isObj(st.pre.byType)) st.pre.byType = {};
    Object.keys(st.pre.byType).forEach(k => { const v = st.pre.byType[k], m = /^L([1234]):(.+)$/.exec(k); if (!m || !isObj(v) || !Number.isFinite(v.ok) || !Number.isFinite(v.total) || !PR.TYPES.some(t => t.id === m[2])) delete st.pre.byType[k]; });
    if (!Array.isArray(st.pre.runs)) st.pre.runs = [];
    st.pre.runs = st.pre.runs.filter(x => isObj(x) && Number.isFinite(x.ok) && Number.isFinite(x.n) && Number.isFinite(Date.parse(x.date)));
  })();
  const pst = () => { const st = app.store(); if (!isObj(st.pre)) st.pre = { byType: {}, runs: [] }; return st.pre; };
  const prefs = () => {
    const p = app.store().prefs;
    if (!isObj(p.pre)) p.pre = {};
    const s = p.pre;
    if (![1, 2, 3, 4].includes(s.level)) s.level = 1;
    if (typeof s.parent !== 'boolean') s.parent = false;
    if (!Array.isArray(s.topics)) s.topics = Object.keys(PR.TOPICS);
    if (!s.v4) { if (!s.topics.includes('cteni')) s.topics.push('cteni'); s.v4 = true; } // nové téma Čtení zapnout i dřívějším uživatelům
    s.topics = s.topics.filter(t => PR.TOPICS[t]);
    if (![5, 10].includes(s.len)) s.len = 5;
    if (typeof s.read !== 'boolean') s.read = true;
    return s;
  };
  const record = (L, id, ok) => { const b = pst().byType, k = `L${L}:${id}`; const s = b[k] = b[k] || { ok: 0, total: 0 }; s.total++; if (ok) s.ok++; app.save(); };
  const say = txt => { if (prefs().read) app.speak(txt); };
  const hasCzechVoice = () => { try { return speechSynthesis.getVoices().some(v => (v.lang || '').toLowerCase().startsWith('cs')); } catch (e) { return false; } };

  // ---------- NASTAVENÍ (pro rodiče)
  V.preSetup = function () {
    app.setS({ mode: 'preSetup' });
    const p = prefs();
    const chip = (act, id, on, label) => `<button class="tchip ${on ? 'on' : ''}" data-act="${act}" data-id="${id}">${label}</button>`;
    $app.innerHTML = `
      <section class="card">
        <h1>🧸 Předškoláci</h1>
        <p>Hravé úlohy pro děti 5–7 let před nástupem do 1. třídy i na jejím začátku: počítání, tvary, pozorné oči, bystré ouško, přemýšlení, paměť a svět kolem nás. Vychází z doporučení MŠMT <i>Desatero pro rodiče dětí předškolního věku</i>.</p>
        <p class="muted">Dítě nemusí umět číst – zadání se čte nahlas a odpovídá se ťuknutím na obrázek (jen v obtížnosti 1. třída jsou úlohy, ve kterých dítě samo čte slova a krátké věty). Při chybě to může zkusit znovu. Doporučená délka hraní je 10–15 minut. Obtížnost <b>Nejtěžší</b> přidává úlohy, jaké děti dostávají u zápisu do 1. třídy (rohy obrázku, levá a pravá ruka, prsty, kostky, kde žijí zvířata, paměť, hlásky, obdélník, zrcadlo), a k tomu jednoduché počítání. Obtížnost <b>1. třída</b> procvičuje učivo 1. ročníku: počítání do 20, mince, hodiny, tělesa, čtení slov a vět, hlásky, dny v týdnu a obrázkové sudoku.</p>
        <div id="voiceNote"></div>
        <h3>Obtížnost</h3>
        <div class="levels four">${[1, 2, 3, 4].map(L => `<button class="lvl ${p.level === L ? 'on' : ''}" data-act="pLevel" data-l="${L}"><b>${PR.LEVELS[L].name}</b><small>${PR.LEVELS[L].sub}</small></button>`).join('')}</div>
        <h3>Co procvičovat <button class="link" data-act="pTopicsAll">vybrat vše</button> · <button class="link" data-act="pTopicsNone">zrušit výběr</button></h3>
        <div class="typechips">${Object.entries(PR.TOPICS).map(([id, t]) => id === 'cteni' && p.level < 4 ? `<button class="tchip" disabled title="Jen v obtížnosti 1. třída">${t.icon} ${t.name}</button>` : chip('pTopic', id, p.topics.includes(id), `${t.icon} ${t.name}`)).join('')}</div>
        <h3>Kolik úloh</h3>
        <div class="typechips">${[5, 10].map(n => chip('pLen', n, p.len === n, n + ' úloh')).join('')}</div>
        <h3>Předčítání</h3>
        <div class="typechips"><button class="tchip ${p.read ? 'on' : ''}" data-act="pRead">${p.read ? '🔊 Číst zadání nahlas: zapnuto' : '🔇 Číst zadání nahlas: vypnuto'}</button></div>
        <h3>Úlohy s rodičem</h3>
        <div class="typechips"><button class="tchip ${p.parent ? 'on' : ''}" data-act="pParent">${p.parent ? '👨‍👧 Hláskování s rodičem: zapnuto' : '👨‍👧 Hláskování s rodičem: vypnuto'}</button></div>
        <p class="muted small">Hlas v prohlížeči neumí vyslovit samotné hlásky (řekl by „pé, é, es“ místo „p, e, s“). Když je tato volba zapnutá, v obtížnosti Těžší, Nejtěžší a 1. třída se objeví úloha, ve které slovo řeknete po hláskách vy (p – e – s, ne názvy písmen) a dítě najde zvíře.</p>
        ${p.topics.some(k => k !== 'cteni' || p.level === 4) ? '' : '<p class="fb try">Vyberte aspoň jedno téma.</p>'}
        <div class="actions"><button class="btn primary big-btn pplay" data-act="pStart" ${p.topics.some(k => k !== 'cteni' || p.level === 4) ? '' : 'disabled'}>▶ Hrát!</button></div>
      </section>`;
    // seznam hlasů se v Chrome/Edge načítá se zpožděním – upozornění ukážeme až po chvíli a při změně ho zase schováme
    const note = () => { const el = document.getElementById('voiceNote'); if (el) el.innerHTML = hasCzechVoice() ? '' : '<p class="fb try">Tento prohlížeč nenabídl český hlas, takže předčítání nemusí fungovat. Zadání je vždy napsané nahoře – přečtěte ho dítěti. (Český hlas obvykle mají Edge a Chrome ve Windows a na Androidu.)</p>'; };
    setTimeout(note, 1200); try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = note; } catch (e) { /* bez hlasu */ }
  };

  // ---------- HRA
  function start(over = {}) {
    const p = prefs();
    const cfg = { level: over.level || p.level, topics: p.topics, typeId: over.typeId, parent: p.parent };
    if (!cfg.typeId && !cfg.topics.length) { V.preSetup(); return; }
    app.setS({ mode: 'pre', cfg, len: over.len || p.len, i: 0, stars: 0, results: [], start: Date.now(), seen: new Set() });
    next();
  }
  function next() {
    const S = app.getS();
    S.i++;
    const sig = t => t.say + t.stim + t.options.map(o => o.key).sort().join();
    let t; for (let k = 0; k < 25; k++) { t = PR.make(S.cfg, LO.newSeed()); if (!S.seen.has(sig(t))) break; }
    S.seen.add(sig(t)); S.task = t;
    S.tried = new Set(); S.done = false; S.first = true; S.phase = t.memory ? 'look' : 'ask';
    app.armDelay();
    render();
    const bar = document.querySelector('.pbar');
    if (bar && window.innerWidth < 700) bar.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
    say(S.phase === 'look' ? t.memory.say : t.say);
  }
  function render() {
    const S = app.getS(), t = S.task;
    document.body.classList.add('pre-mode');
    const dots = [...Array(S.len)].map((_, k) => `<span class="pdot ${k < S.i - 1 || (k === S.i - 1 && S.done) ? 'on' : ''} ${k === S.i - 1 ? 'cur' : ''}"></span>`).join('');
    const head = `<div class="bar card pbar"><span class="pstars">⭐ ${S.stars}</span><span class="pprog">${dots}</span><span class="spacer"></span><button class="btn" data-go="home">Konec</button></div>`;
    if (S.phase === 'look') {
      $app.innerHTML = `${head}
        <section class="task card pcard">
          <div class="pask"><button class="speak big" data-act="speak" title="Přečíst znovu">🔊</button><h2 class="pprompt">${esc(t.memory.prompt || t.memory.say)}</h2></div>
          <div class="stimulus">${t.memory.stim}</div>
          <div class="actions"><button class="btn primary big-btn plook" data-act="pLooked" aria-label="Mám to, zapamatováno"><span class="pthumb">👍</span><small>Mám to!</small></button></div>
        </section>`;
      return;
    }
    const opts = t.options.map((o, i) => {
      let cls = 'opt popt';
      if (S.tried.has(i)) cls += ' wrong';
      if (S.done && i === t.answer) cls += ' right';
      if (!S.done && S.tried.size >= 2 && i === t.answer) cls += ' phint'; // po dvou chybách jemná nápověda
      return `<button class="${cls}" data-act="pick" data-i="${i}" ${S.done || S.tried.has(i) ? 'disabled' : ''} aria-label="${esc(o.say || 'možnost ' + (i + 1))}">${o.html}</button>`;
    }).join('');
    $app.innerHTML = `${head}
      <section class="task card pcard">
        <div class="pask"><button class="speak big" data-act="speak" title="Přečíst znovu">🔊</button><h2 class="pprompt">${esc(t.prompt)}</h2></div>
        ${S.done && t.reveal ? `<div class="stimulus">${t.reveal}</div>` : t.stim ? `<div class="stimulus">${t.stim}</div>` : ''}
        <div class="popts n${t.options.length} ${t.optClass || ''}">${opts}</div>
        ${S.done ? `<div class="pdone"><div class="pyay">${S.first ? '⭐' : '👍'} ${esc(S.praiseWord)}</div>${t.praise ? `<p>${esc(t.praise)}</p>` : ''}<button class="btn primary big-btn" data-act="pNext">${S.i >= S.len ? 'Hotovo 🎉' : 'Dál ➜'}</button></div>` : ''}
      </section>`;
    const nb = document.querySelector('.pdone .btn'); if (nb) nb.focus();
  }
  function pick(i) {
    const S = app.getS(), t = S.task;
    if (S.mode !== 'pre' || S.done || S.phase !== 'ask' || !app.isReady() || S.tried.has(i)) return;
    if (i === t.answer) {
      S.done = true;
      if (S.first) S.stars++;
      S.praiseWord = PRAISE[Math.floor(Math.random() * PRAISE.length)];
      S.results.push({ type: t.type, name: t.typeName, ok: S.first, t });
      record(t.level, t.type, S.first);
      render();
      say(`${S.praiseWord} ${t.praise || ''}`);
    } else {
      S.first = false; S.tried.add(i);
      render();
      const btn = document.querySelector(`#app .popt[data-i="${i}"]`); if (btn) btn.classList.add('pshake');
      say(S.tried.size >= 2 ? 'Zkus to ještě jednou. Pomůže ti obrázek s oranžovým rámečkem.' : 'Zkus to znovu.');
    }
  }
  const act = {
    pLevel(el) { prefs().level = +el.dataset.l; app.save(); V.preSetup(); },
    pTopic(el) { const p = prefs(), id = el.dataset.id; p.topics = p.topics.includes(id) ? p.topics.filter(x => x !== id) : [...p.topics, id]; app.save(); V.preSetup(); },
    pTopicsAll() { prefs().topics = Object.keys(PR.TOPICS); app.save(); V.preSetup(); },
    pTopicsNone() { prefs().topics = []; app.save(); V.preSetup(); },
    pLen(el) { prefs().len = +el.dataset.id; app.save(); V.preSetup(); },
    pRead() { const p = prefs(); p.read = !p.read; app.save(); V.preSetup(); },
    pParent() { const p = prefs(); p.parent = !p.parent; app.save(); V.preSetup(); },
    pStart() { start(); },
    pType(el) { start({ typeId: el.dataset.id, level: +el.dataset.l || undefined, len: 5 }); },
    pAgain() { const S = app.getS(); start({ typeId: S.cfg.typeId, level: S.cfg.level, len: S.len }); },
    pLooked() { const S = app.getS(); if (S.phase !== 'look') return; S.phase = 'ask'; app.armDelay(); render(); say(S.task.say); },
    pNext() { const S = app.getS(); if (!S.done) return; if (S.i >= S.len) summary(); else next(); },
  };
  Object.assign(A, act);
  const origPick = A.pick;
  A.pick = function (el) { const S = app.getS(); if (S.mode !== 'pre') return origPick(el); pick(+el.dataset.i); };
  const origSpeak = A.speak;
  A.speak = function (el) { const S = app.getS(); if (S.mode === 'pre' && S.task) app.speak(S.phase === 'look' ? S.task.memory.say : S.task.say); else origSpeak(el); };
  // rozehranou hru neopouštět omylem
  document.addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('[data-go]');
    if (!g) return;
    const S = app.getS();
    if (S.mode === 'pre' && S.results && S.results.length > 0) {
      if (!confirm('Opravdu ukončit hru? Hotové úlohy už jsou uložené ve výsledcích.')) { e.preventDefault(); e.stopImmediatePropagation(); }
    }
  }, true);
  document.addEventListener('keydown', e => {
    const S = app.getS();
    if (S.mode !== 'pre' || e.ctrlKey || e.altKey || e.metaKey) return;
    const onButton = document.activeElement && document.activeElement.tagName === 'BUTTON';
    if (e.key === 'Enter' && !onButton) { e.preventDefault(); if (S.phase === 'look') act.pLooked(); else if (S.done) act.pNext(); }
  }, true);

  // ---------- SOUHRN
  const hv = k => k === 1 ? 'hvězdičku' : k >= 2 && k <= 4 ? 'hvězdičky' : 'hvězdiček';
  function summary() {
    const S = app.getS(), n = S.results.length, ok = S.results.filter(x => x.ok).length;
    pst().runs.push({ date: new Date().toISOString(), level: S.cfg.level, ok, n, secs: Math.round((Date.now() - S.start) / 1000) });
    if (pst().runs.length > 100) pst().runs = pst().runs.slice(-100);
    app.save();
    S.mode = 'preDone';
    const weak = [...new Set(S.results.filter(x => !x.ok).map(x => x.type))];
    $app.innerHTML = `
      <section class="card result pcard">
        <div class="face">🎉</div>
        <h1>Hurá, všechny úlohy jsou hotové!</h1>
        <p class="muted small">Obtížnost: ${PR.LEVELS[S.cfg.level] ? PR.LEVELS[S.cfg.level].name : ''}</p>
        <p class="pbigstars">${'⭐'.repeat(ok)}${'<span class="poff">⭐</span>'.repeat(n - ok)}</p>
        <p class="score">${ok ? `Hned napoprvé: <b>${ok}</b> ${hv(ok)} z ${n}.` : 'Příště zkus odpovědět hned napoprvé – dostaneš hvězdičku.'}</p>
        ${weak.length ? `<p class="muted">Pro rodiče – ještě potrénovat (spustí 5 úloh): ${weak.map(id => `<button class="btn ptrain" data-act="pType" data-id="${id}" data-l="${S.cfg.level}">▶ ${PR.TOPICS[PR.TYPES.find(x => x.id === id).topic].icon} ${esc(PR.TYPES.find(x => x.id === id).name)}</button>`).join(' ')}</p>` : ''}
        <div class="actions"><button class="btn primary big-btn" data-act="pAgain">Hrát znovu ▶</button><button class="btn" data-go="preSetup">Nastavení</button><button class="btn" data-go="home">Domů</button></div>
      </section>`;
    window.scrollTo(0, 0);
    const again = document.querySelector('[data-act="pAgain"]'); if (again) again.focus();
    const NUM = ['nula', 'jednu', 'dvě', 'tři', 'čtyři', 'pět', 'šest', 'sedm', 'osm', 'devět', 'deset'];
    say(ok ? `Hurá, všechny úlohy jsou hotové! Máš ${NUM[ok] || ok} ${hv(ok)} z ${n === 10 ? 'deseti' : 'pěti'}.` : 'Hurá, všechny úlohy jsou hotové! Příště zkus odpovědět hned napoprvé a dostaneš hvězdičku.');
  }

  // ---------- statistiky na stránce Výsledky
  const origStats = V.stats;
  V.stats = function () {
    origStats();
    const b = pst().byType, rows = [];
    for (const L of [1, 2, 3, 4]) for (const t of PR.TYPES) { const s = b[`L${L}:${t.id}`]; if (s && s.total) rows.push({ L, t, s }); }
    const runs = pst().runs.slice(-10).reverse();
    const sec = document.createElement('section');
    sec.className = 'card';
    sec.innerHTML = `<h2>🧸 Předškoláci</h2>
      ${rows.length ? `<table class="stats"><thead><tr><th>Úloha</th><th>Obtížnost</th><th>Hned správně</th><th></th></tr></thead><tbody>
        ${rows.map(({ L, t, s }) => { const p = Math.round(100 * s.ok / s.total); return `<tr><td>${PR.TOPICS[t.topic].icon} ${esc(t.name)}</td><td>${PR.LEVELS[L].name}</td><td>${s.ok} / ${s.total}</td><td><div class="barw"><div class="barf ${p >= 75 ? 'g' : p >= 50 ? 'y' : 'r'}" style="width:${p}%"></div></div></td></tr>`; }).join('')}
      </tbody></table>` : '<p class="muted">Zatím jste nehráli – zkuste část Předškoláci.</p>'}
      ${runs.length ? `<h3>Poslední hry</h3><table class="stats"><thead><tr><th>Datum</th><th>Obtížnost</th><th>Hvězdičky</th></tr></thead><tbody>
        ${runs.map(x => `<tr><td>${new Date(x.date).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}</td><td>${PR.LEVELS[x.level] ? PR.LEVELS[x.level].name : ''}</td><td>⭐ ${x.ok} / ${x.n}</td></tr>`).join('')}
      </tbody></table>` : ''}
      ${rows.length || runs.length ? '<div class="actions"><button class="link" data-act="pReset">Smazat výsledky předškoláků</button></div>' : ''}`;
    const first = $app.firstElementChild;
    $app.insertBefore(sec, first ? first.nextSibling : null);
  };
  A.pReset = function () { if (confirm('Smazat výsledky části Předškoláci?')) { app.store().pre = { byType: {}, runs: [] }; app.save(); V.stats(); } };

  // ---------- při odchodu z hry vrátit hlavičku stránky (na mobilu je během hry schovaná)
  Object.keys(V).forEach(k => { const f = V[k]; V[k] = function (...a) { document.body.classList.remove('pre-mode'); return f.apply(this, a); }; });
})();
