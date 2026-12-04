'use strict';
// Samostatná trénovací linka "Slovní úlohy" podle učiva 1., 2. a 3. třídy ZŠ.
// 1. třída = obor do 20 bez násobení (vlastní šablony s koncovkou 1; náročnější jsou typem úlohy, ne velikostí čísel).
// 2. třída = obor do 100 (násobilka 2, 3, 4, 5, 10), 3. třída = obor do 1000 (celá násobilka).
// Typy úloh podle běžného členění v české didaktice: jednoduché (součet, přidání, odebrání,
// porovnání rozdílem, o n více/méně, nepřímo formulované, násobení, dělení na části / podle obsahu,
// n-krát více/méně, porovnání podílem), složené (2 kroky), s nadbytečným údajem, peníze, čas,
// jednotky, a logické úlohy navíc. Každá úloha nese výpočet krok za krokem a odpověď celou větou.
// Verze 2 (po testování): opravená shoda (4 jablka zbyla, zbyly 4 Kč, každých 5 m, v 5. patře),
// realistická čísla a situace, násobilka a dělení jen v rozsahu ročníku, 8 nových typů úloh.
(function () {
  const W = LO.word = {};
  W.MAX = { 1: 20, 2: 100, 3: 1000 };

  W.TOPICS = {
    scitani: { name: 'Sčítání a odčítání', icon: '➕' },
    porovnani: { name: 'Porovnávání (o kolik)', icon: '⚖️' },
    nasobeni: { name: 'Násobení a dělení', icon: '✖️' },
    penize: { name: 'Peníze', icon: '🪙' },
    cas: { name: 'Čas a kalendář', icon: '⏰' },
    jednotky: { name: 'Délka, váha a objem', icon: '📏' },
    slozene: { name: 'Úlohy na dva kroky', icon: '🧩' },
    extra: { name: 'Logické úlohy (navíc)', icon: '🏅' },
  };

  // ---------------------------------------------------------------- čeština
  const KIDS = [
    { n: 'Eva', g: 'f', d: 'Evě' }, { n: 'Anna', g: 'f', d: 'Anně' }, { n: 'Klára', g: 'f', d: 'Kláře' }, { n: 'Ema', g: 'f', d: 'Emě' },
    { n: 'Tereza', g: 'f', d: 'Tereze' }, { n: 'Lucie', g: 'f', d: 'Lucii' }, { n: 'Bára', g: 'f', d: 'Báře' }, { n: 'Nela', g: 'f', d: 'Nele' },
    { n: 'Petr', g: 'm', d: 'Petrovi' }, { n: 'Tomáš', g: 'm', d: 'Tomášovi' }, { n: 'Jakub', g: 'm', d: 'Jakubovi' }, { n: 'Filip', g: 'm', d: 'Filipovi' },
    { n: 'Adam', g: 'm', d: 'Adamovi' }, { n: 'Matěj', g: 'm', d: 'Matějovi' }, { n: 'Vojta', g: 'm', d: 'Vojtovi' }, { n: 'Ondra', g: 'm', d: 'Ondrovi' },
  ];
  W.KIDS = KIDS;
  // minulý čas podle rodu: v(kid, 'měl') → 'měl' / 'měla'
  const PAST = {
    'měl': 'měla', 'dostal': 'dostala', 'rozdal': 'rozdala', 'ztratil': 'ztratila', 'snědl': 'snědla', 'koupil': 'koupila',
    'zaplatil': 'zaplatila', 'vzal': 'vzala', 'našel': 'našla', 'uřízl': 'uřízla', 'ustřihl': 'ustřihla', 'utratil': 'utratila',
    'skočil': 'skočila', 'dal': 'dala', 'vyšel': 'vyšla', 'nasbíral': 'nasbírala',
  };
  W.PAST = PAST;
  const v = (kid, m) => kid.g === 'f' ? PAST[m] : m;
  const mu = kid => kid.g === 'f' ? 'jí' : 'mu';
  const cap = x => x[0].toUpperCase() + x.slice(1);
  // počitatelná jména: n1 = 1 (1. pád), a1 = 1 (4. pád), p = 2–4, pa = 2–4 ve 4. pádě (jen když se liší), g = 0 a 5+, gen = rod
  const NOUNS = {
    jablko: { n1: 'jablko', a1: 'jablko', p: 'jablka', g: 'jablek', food: true, gen: 'n' },
    hruska: { n1: 'hruška', a1: 'hrušku', p: 'hrušky', g: 'hrušek', food: true, gen: 'f' },
    bonbon: { n1: 'bonbon', a1: 'bonbon', p: 'bonbony', g: 'bonbonů', food: true, gen: 'm' },
    orech: { n1: 'ořech', a1: 'ořech', p: 'ořechy', g: 'ořechů', food: true, gen: 'm' },
    lizatko: { n1: 'lízátko', a1: 'lízátko', p: 'lízátka', g: 'lízátek', food: true, gen: 'n' },
    susenka: { n1: 'sušenka', a1: 'sušenku', p: 'sušenky', g: 'sušenek', food: true, gen: 'f' },
    kulicka: { n1: 'kulička', a1: 'kuličku', p: 'kuličky', g: 'kuliček', gen: 'f' },
    pastelka: { n1: 'pastelka', a1: 'pastelku', p: 'pastelky', g: 'pastelek', gen: 'f' },
    nalepka: { n1: 'nálepka', a1: 'nálepku', p: 'nálepky', g: 'nálepek', gen: 'f' },
    kastan: { n1: 'kaštan', a1: 'kaštan', p: 'kaštany', g: 'kaštanů', gen: 'm' },
    koralek: { n1: 'korálek', a1: 'korálek', p: 'korálky', g: 'korálků', gen: 'm' },
    karticka: { n1: 'kartička', a1: 'kartičku', p: 'kartičky', g: 'kartiček', gen: 'f' },
    znamka: { n1: 'známka', a1: 'známku', p: 'známky', g: 'známek', gen: 'f' },
    autícko: { n1: 'autíčko', a1: 'autíčko', p: 'autíčka', g: 'autíček', gen: 'n' },
  };
  const ITEMS = Object.values(NOUNS);
  // velká čísla jen u věcí, které se dají mít po desítkách/stovkách (ne 40 snědených bonbonů)
  const BIG2 = [NOUNS.kulicka, NOUNS.nalepka, NOUNS.kastan, NOUNS.koralek, NOUNS.karticka, NOUNS.znamka, NOUNS.pastelka];
  const BIG3 = [NOUNS.koralek, NOUNS.kastan, NOUNS.znamka, NOUNS.nalepka, NOUNS.karticka, NOUNS.kulicka];
  const item = (r, g) => r.pick(g === 3 ? BIG3 : BIG2);
  const U = {
    rok: { n1: 'rok', a1: 'rok', p: 'roky', g: 'let' },
    den: { n1: 'den', a1: 'den', p: 'dny', g: 'dní' },
    tyden: { n1: 'týden', a1: 'týden', p: 'týdny', g: 'týdnů' },
    hodina: { n1: 'hodina', a1: 'hodinu', p: 'hodiny', g: 'hodin' },
    minuta: { n1: 'minuta', a1: 'minutu', p: 'minuty', g: 'minut' },
    dil: { n1: 'díl', a1: 'díl', p: 'díly', g: 'dílů' },
    schod: { n1: 'schod', a1: 'schod', p: 'schody', g: 'schodů' },
    sloupek: { n1: 'sloupek', a1: 'sloupek', p: 'sloupky', g: 'sloupků' },
    dite: { n1: 'dítě', a1: 'dítě', p: 'děti', g: 'dětí' },
    noha: { n1: 'noha', a1: 'nohu', p: 'nohy', g: 'nohou' },
    litr: { n1: 'litr', a1: 'litr', p: 'litry', g: 'litrů' },
    balicek: { n1: 'balíček', a1: 'balíček', p: 'balíčky', g: 'balíčků' },
    usek: { n1: 'úsek', a1: 'úsek', p: 'úseky', g: 'úseků' },
  };
  const KC = { gen: 'f' }; // koruna: zbyla 1 Kč, zbyly 3 Kč, zbylo 7 Kč
  const ANIMALS = [ // max = kolik jich rozumně může být na dvoře
    { legs: 2, n1: 'slepice', a1: 'slepici', p: 'slepice', g: 'slepic', max: 30 },
    { legs: 2, n1: 'husa', a1: 'husu', p: 'husy', g: 'hus', max: 20 },
    { legs: 4, n1: 'pes', a1: 'psa', p: 'psi', pa: 'psy', g: 'psů', max: 3 },
    { legs: 4, n1: 'kočka', a1: 'kočku', p: 'kočky', g: 'koček', max: 5 },
    { legs: 4, n1: 'koza', a1: 'kozu', p: 'kozy', g: 'koz', max: 12 },
    { legs: 4, n1: 'ovce', a1: 'ovci', p: 'ovce', g: 'ovcí', max: 25 },
  ];
  const BOXES = [
    { n1: 'krabice', a1: 'krabici', p: 'krabice', g: 'krabic', each: 'V každé krabici', all: 've všech krabicích', into: 'do každé krabice' },
    { n1: 'sáček', a1: 'sáček', p: 'sáčky', g: 'sáčků', each: 'V každém sáčku', all: 've všech sáčcích', into: 'do každého sáčku' },
    { n1: 'košík', a1: 'košík', p: 'košíky', g: 'košíků', each: 'V každém košíku', all: 've všech košících', into: 'do každého košíku', foodOnly: true },
    { n1: 'talíř', a1: 'talíř', p: 'talíře', g: 'talířů', each: 'Na každém talíři', all: 'na všech talířích', into: 'na každý talíř', foodOnly: true },
  ];
  const boxFor = (r, w) => r.pick(BOXES.filter(b => w.food || !b.foodOnly));
  // zboží s cenou: one = "Jeden/Jedna/Jedno …"; p2 = ceny ve 2. třídě (max 10 Kč – násobilka), p3 = ceny ve 3. třídě
  const SHOP = [
    { one: 'Jeden rohlík', n1: 'rohlík', a1: 'rohlík', p: 'rohlíky', g: 'rohlíků', p2: [2, 5], p3: [3, 6] },
    { one: 'Jedna houska', n1: 'houska', a1: 'housku', p: 'housky', g: 'housek', p2: [3, 6], p3: [4, 8] },
    { one: 'Jeden sešit', n1: 'sešit', a1: 'sešit', p: 'sešity', g: 'sešitů', p2: [8, 10], p3: [12, 35] },
    { one: 'Jedna tužka', n1: 'tužka', a1: 'tužku', p: 'tužky', g: 'tužek', p2: [4, 10], p3: [6, 18] },
    { one: 'Jedno lízátko', n1: 'lízátko', a1: 'lízátko', p: 'lízátka', g: 'lízátek', p2: [3, 9], p3: [5, 15] },
    { one: 'Jeden jogurt', n1: 'jogurt', a1: 'jogurt', p: 'jogurty', g: 'jogurtů', p2: [6, 10], p3: [9, 25] },
    { one: 'Jedna pohlednice', n1: 'pohlednice', a1: 'pohlednici', p: 'pohlednice', g: 'pohlednic', p2: [5, 10], p3: [8, 20] },
  ];
  // věci na nákup: n = 1. pád, a = 4. pád; r2/r3 = rozumné ceny (null = do 2. třídy nepatří)
  const BUY = [
    { n: 'pravítko', a: 'pravítko', r2: [12, 25], r3: [15, 60] }, { n: 'guma', a: 'gumu', r2: [6, 15], r3: [8, 30] },
    { n: 'zmrzlina', a: 'zmrzlinu', r2: [25, 45], r3: [30, 70] }, { n: 'čokoláda', a: 'čokoládu', r2: [25, 45], r3: [30, 70] },
    { n: 'sešit', a: 'sešit', r2: [10, 25], r3: [15, 45] }, { n: 'lízátko', a: 'lízátko', r2: [5, 15], r3: [8, 20] },
    { n: 'švihadlo', a: 'švihadlo', r2: [45, 90], r3: [60, 150] }, { n: 'knížka', a: 'knížku', r2: null, r3: [150, 390] },
    { n: 'míč', a: 'míč', r2: null, r3: [150, 450] }, { n: 'stavebnice', a: 'stavebnici', r2: null, r3: [250, 690] },
  ];
  const buyFor = g => BUY.filter(b => g === 2 ? b.r2 : b.r3);
  const priceOf = (r, b, g) => r.int(...(g === 2 ? b.r2 : b.r3));
  const plural = (n, w, cs = 'nom') => n === 1 ? (cs === 'acc' ? w.a1 : w.n1) : n >= 2 && n <= 4 ? (cs === 'acc' && w.pa ? w.pa : w.p) : w.g;
  const cnt = (n, w, cs) => `${n} ${plural(n, w, cs)}`;
  const jeJsou = n => n >= 2 && n <= 4 ? 'jsou' : 'je';
  // shoda slovesa s číslem: 1 kulička zbyla / 3 kuličky zbyly / 4 jablka zbyla / 5 kuliček zbylo
  const zbylo = (n, w) => n === 1 ? ({ m: 'zbyl', f: 'zbyla', n: 'zbylo' })[w.gen || 'n'] : n >= 2 && n <= 4 ? (w.gen === 'n' ? 'zbyla' : 'zbyly') : 'zbylo';
  W.zbylo = zbylo;
  // předložka v/ve před číslem (čte se: ve dvě, ve tři, ve čtyři, ve dvanáct, ve čtrnáct…)
  const vVe = n => [2, 3, 4, 12, 13, 14].includes(n) || (n >= 20 && n <= 24) ? 've' : 'v';
  // "ve 3. patře" (třetím) × "v 5. patře" (pátém)
  const vVeOrd = n => [2, 3, 4].includes(n) ? 've' : 'v';
  const KRAT = { 2: 'dvakrát', 3: 'třikrát', 4: 'čtyřikrát', 5: 'pětkrát', 6: 'šestkrát', 7: 'sedmkrát', 8: 'osmkrát', 9: 'devětkrát', 10: 'desetkrát' };
  const INSTR = { 2: 'dvěma', 3: 'třemi', 4: 'čtyřmi', 5: 'pěti', 6: 'šesti', 7: 'sedmi', 8: 'osmi', 9: 'devíti', 10: 'deseti' };
  const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  W.plural = plural; W.NOUNS = NOUNS; W.U = U; W.ANIMALS = ANIMALS; W.BOXES = BOXES; W.SHOP = SHOP;

  // ---------------------------------------------------------------- šablony úloh
  const T = W.TEMPLATES = [];
  const tpl = d => T.push(Object.assign({ weight: d.topic === 'extra' ? 1 : 2 }, d));
  const two = r => { const a = r.pick(KIDS); let b; do { b = r.pick(KIDS); } while (b.n === a.n); return [a, b]; };
  const step = (a, op, b) => { const res = op === '+' ? a + b : op === '−' ? a - b : op === '·' ? a * b : a / b; return { a, op, b, res }; };
  // výsledek šablony: text (věty), q (otázka), steps, ans, odp (odpověď větou), unit (k políčku), traps (časté chyby), hint
  const out = (o) => Object.assign({ unit: '', traps: [], hint: '' }, o, { ans: o.steps[o.steps.length - 1].res });

  // ======================= SČÍTÁNÍ A ODČÍTÁNÍ
  tpl({
    id: 'soucet', topic: 'scitani', grades: [2, 3], name: 'Kolik dohromady',
    make(r, g) {
      const [A, B] = two(r), w = item(r, g), M = W.MAX[g];
      const a = r.int(g === 2 ? 6 : 40, g === 2 ? 60 : 600), b = r.int(g === 2 ? 5 : 30, M - a);
      return out({
        text: [`${A.n} má ${cnt(a, w, 'acc')}.`, `${B.n} má ${cnt(b, w, 'acc')}.`], q: `Kolik ${w.g} mají dohromady?`,
        steps: [step(a, '+', b)], odp: `Dohromady mají ${cnt(a + b, w, 'acc')}.`, traps: [Math.abs(a - b)],
      });
    },
  });
  tpl({
    id: 'pridani', topic: 'scitani', grades: [2, 3], name: 'Přidání',
    make(r, g) {
      const A = r.pick(KIDS), w = item(r, g), M = W.MAX[g];
      const a = r.int(g === 2 ? 8 : 50, g === 2 ? 70 : 700), b = r.int(g === 2 ? 3 : 20, Math.min(M - a, g === 2 ? 30 : 300));
      const who = r.pick(['od babičky', 'od kamaráda', 'k narozeninám', 'od táty']);
      return out({
        text: [`${A.n} ${v(A, 'měl')} ${cnt(a, w, 'acc')}.`, `Pak ${v(A, 'dostal')} ${who} ještě ${cnt(b, w, 'acc')}.`], q: `Kolik ${w.g} má ${A.n} teď?`,
        steps: [step(a, '+', b)], odp: `${A.n} má teď ${cnt(a + b, w, 'acc')}.`, traps: [a - b],
      });
    },
  });
  tpl({
    id: 'odebrani', topic: 'scitani', grades: [2, 3], name: 'Odebrání – kolik zbylo',
    make(r, g) {
      const A = r.pick(KIDS);
      // jídlo jen v malých počtech (nikdo nesní 40 bonbonů)
      if (g === 2 && r.chance(0.35)) {
        const w = r.pick(ITEMS.filter(x => x.food)), a = r.int(8, 20), b = r.int(2, 5);
        return out({
          text: [`${A.n} ${v(A, 'měl')} ${cnt(a, w, 'acc')}.`, `${cap(v(A, 'snědl'))} ${cnt(b, w, 'acc')}.`], q: `Kolik ${w.g} ${mu(A)} zbylo?`,
          steps: [step(a, '−', b)], odp: `${A.d} ${zbylo(a - b, w)} ${cnt(a - b, w)}.`, traps: [a + b],
        });
      }
      const w = item(r, g);
      const a = r.int(g === 2 ? 20 : 120, g === 2 ? 99 : 990), b = r.int(g === 2 ? 4 : 25, a - (g === 2 ? 3 : 20));
      const act = r.chance(0.5) ? `${cap(v(A, 'rozdal'))} kamarádům ${cnt(b, w, 'acc')}` : `${cap(v(A, 'dal'))} sestře ${cnt(b, w, 'acc')}`;
      return out({
        text: [`${A.n} ${v(A, 'měl')} ${cnt(a, w, 'acc')}.`, `${act}.`], q: `Kolik ${w.g} ${mu(A)} zbylo?`,
        steps: [step(a, '−', b)], odp: `${A.d} ${zbylo(a - b, w)} ${cnt(a - b, w)}.`, traps: [a + b],
      });
    },
  });
  tpl({
    id: 'kolik_vzal', topic: 'scitani', grades: [2, 3], name: 'Kolik si vzal (chybějící číslo)',
    make(r, g) {
      const A = r.pick(KIDS), w = item(r, g);
      const a = r.int(g === 2 ? 25 : 150, g === 2 ? 99 : 990), c = r.int(g === 2 ? 5 : 30, a - (g === 2 ? 5 : 30));
      return out({
        text: [`V krabici ${jeJsou(a)} ${cnt(a, w)}.`, `${A.n} si několik ${w.g} ${v(A, 'vzal')}.`, `V krabici teď ${c >= 2 && c <= 4 ? 'zbývají' : 'zbývá'} ${cnt(c, w)}.`], q: `Kolik ${w.g} si ${A.n} ${v(A, 'vzal')}?`,
        steps: [step(a, '−', c)], odp: `${A.n} si ${v(A, 'vzal')} ${cnt(a - c, w, 'acc')}.`, traps: [a + c],
        hint: 'Z krabice ubylo tolik, kolik je rozdíl mezi tím, co tam bylo, a tím, co zbylo.',
      });
    },
  });
  tpl({
    id: 'predtim', topic: 'scitani', grades: [2, 3], name: 'Kolik měl předtím', weight: 1,
    make(r, g) {
      const A = r.pick(KIDS), w = item(r, g), M = W.MAX[g], got = r.chance(0.5);
      const c = r.int(g === 2 ? 20 : 150, g === 2 ? 90 : 900), b = r.int(g === 2 ? 4 : 20, got ? c - 5 : Math.min(M - c, g === 2 ? 30 : 300));
      if (b < 2) throw new Error('rozsah');
      const before = got ? c - b : c + b;
      return out({
        text: [`${A.n} ${got ? v(A, 'dostal') : v(A, 'ztratil')} ${cnt(b, w, 'acc')}.`, `Teď má ${cnt(c, w, 'acc')}.`], q: `Kolik ${w.g} ${v(A, 'měl')} předtím?`,
        steps: [step(c, got ? '−' : '+', b)], odp: `Předtím ${v(A, 'měl')} ${cnt(before, w, 'acc')}.`, traps: [got ? c + b : c - b],
        hint: got ? `${A.n} ${v(A, 'dostal')}, takže předtím ${v(A, 'měl')} méně – odčítáme.` : `${A.n} ${v(A, 'ztratil')}, takže předtím ${v(A, 'měl')} víc – sčítáme.`,
      });
    },
  });
  // ======================= POROVNÁVÁNÍ
  tpl({
    id: 'o_kolik', topic: 'porovnani', grades: [2, 3], name: 'O kolik více / méně',
    make(r, g) {
      const [A, B] = two(r), w = item(r, g), M = W.MAX[g];
      const a = r.int(g === 2 ? 8 : 60, g === 2 ? 60 : 600), b = r.int(a + 2, Math.min(M, a + (g === 2 ? 40 : 350)));
      const more = r.chance(0.5);
      return out({
        text: [`${A.n} má ${cnt(a, w, 'acc')}.`, `${B.n} má ${cnt(b, w, 'acc')}.`],
        q: more ? `O kolik ${w.g} má ${B.n} více než ${A.n}?` : `O kolik ${w.g} má ${A.n} méně než ${B.n}?`,
        steps: [step(b, '−', a)], odp: more ? `${B.n} má o ${cnt(b - a, w, 'acc')} více než ${A.n}.` : `${A.n} má o ${cnt(b - a, w, 'acc')} méně než ${B.n}.`, traps: [a + b],
        hint: '„O kolik více / méně“ zjistíme odčítáním: větší číslo minus menší.',
      });
    },
  });
  tpl({
    id: 'o_n_vice', topic: 'porovnani', grades: [2, 3], name: 'O několik více / méně',
    make(r, g) {
      const [A, B] = two(r), w = item(r, g), M = W.MAX[g], more = r.chance(0.5);
      const a = r.int(g === 2 ? 15 : 100, g === 2 ? 70 : 700), d = r.int(g === 2 ? 3 : 15, Math.min(more ? M - a : a - 5, g === 2 ? 25 : 250));
      return out({
        text: [`${A.n} má ${cnt(a, w, 'acc')}.`, `${B.n} má o ${cnt(d, w, 'acc')} ${more ? 'více' : 'méně'}.`], q: `Kolik ${w.g} má ${B.n}?`,
        steps: [step(a, more ? '+' : '−', d)], odp: `${B.n} má ${cnt(more ? a + d : a - d, w, 'acc')}.`, traps: [more ? a - d : a + d, d],
      });
    },
  });
  tpl({
    id: 'neprimo', topic: 'porovnani', grades: [2, 3], name: 'Nepřímo formulovaná (pozor na slovo „více“)', weight: 1,
    make(r, g) {
      const [A, B] = two(r), w = item(r, g), M = W.MAX[g], more = r.chance(0.5);
      const b = r.int(g === 2 ? 20 : 120, g === 2 ? 80 : 800), d = r.int(g === 2 ? 3 : 15, Math.min(more ? b - 5 : M - b, g === 2 ? 20 : 200));
      const ans = more ? b - d : b + d;
      return out({
        text: [`${B.n} má ${cnt(b, w, 'acc')}.`, `To je o ${cnt(d, w, 'acc')} ${more ? 'více' : 'méně'}, než má ${A.n}.`], q: `Kolik ${w.g} má ${A.n}?`,
        steps: [step(b, more ? '−' : '+', d)], odp: `${A.n} má ${cnt(ans, w, 'acc')}.`, traps: [more ? b + d : b - d],
        hint: more ? `Pozor: ${B.n} má víc, takže ${A.n} má méně – odčítáme.` : `Pozor: ${B.n} má méně, takže ${A.n} má víc – sčítáme.`,
      });
    },
  });
  // ======================= NÁSOBENÍ A DĚLENÍ
  const factors = (r, g) => g === 2 ? [r.pick([2, 3, 4, 5, 10]), r.int(2, 10)] : [r.int(2, 10), r.int(2, 10)];
  tpl({
    id: 'skupiny', topic: 'nasobeni', grades: [2, 3], name: 'Stejné skupiny (násobení)',
    make(r, g) {
      const A = r.pick(KIDS), w = r.pick(ITEMS), box = boxFor(r, w); let [k, m] = factors(r, g);
      if (r.chance(0.5)) [k, m] = [m, k];
      return out({
        text: [`${A.n} má ${cnt(k, box, 'acc')}.`, `${box.each} ${jeJsou(m)} ${cnt(m, w)}.`], q: `Kolik ${w.g} je ${box.all} dohromady?`,
        steps: [step(k, '·', m)], odp: `${cap(box.all)} ${jeJsou(k * m)} ${cnt(k * m, w)}.`, traps: [k + m],
      });
    },
  });
  tpl({
    id: 'rozdeleni', topic: 'nasobeni', grades: [2, 3], name: 'Rozdělení rovným dílem',
    make(r, g) {
      const A = r.pick(KIDS), w = r.pick(ITEMS); const [k, m] = factors(r, g);
      const total = k * m;
      return out({
        text: [`${A.n} má ${cnt(total, w, 'acc')}.`, `Všechny je rozdá ${k} kamarádům, každému stejně.`], q: `Kolik ${w.g} dostane každý kamarád?`,
        steps: [step(total, ':', k)], odp: `Každý kamarád dostane ${cnt(m, w, 'acc')}.`, traps: [total - k, total * k > W.MAX[g] ? total + k : total * k],
      });
    },
  });
  tpl({
    id: 'po_m', topic: 'nasobeni', grades: [2, 3], name: 'Dělení po skupinkách',
    make(r, g) {
      const A = r.pick(KIDS), w = r.pick(ITEMS), box = boxFor(r, w); const [k, m] = factors(r, g);
      const total = k * m;
      return out({
        text: [`${A.n} má ${cnt(total, w, 'acc')}.`, `${cap(box.into)} dá ${cnt(m, w, 'acc')}.`], q: `Kolik ${box.g} bude potřebovat?`,
        steps: [step(total, ':', m)], odp: `Bude potřebovat ${cnt(k, box, 'acc')}.`, traps: [total - m],
      });
    },
  });
  tpl({
    id: 'krat_vice', topic: 'nasobeni', grades: [2, 3], name: 'Několikrát více / méně',
    make(r, g) {
      const [A, B] = two(r), w = r.pick(ITEMS);
      const more = g === 2 ? true : r.chance(0.5);
      const k = g === 2 ? 2 : r.int(2, 9), base = r.int(2, 10); // ve 2. třídě jen "dvakrát"
      const a = more ? base : base * k;
      return out({
        text: [`${A.n} má ${cnt(a, w, 'acc')}.`, `${B.n} má ${KRAT[k]} ${more ? 'více' : 'méně'}.`], q: `Kolik ${w.g} má ${B.n}?`,
        steps: [step(a, more ? '·' : ':', k)], odp: `${B.n} má ${cnt(more ? a * k : a / k, w, 'acc')}.`, traps: [more ? a + k : a - k],
        hint: more ? `„${cap(KRAT[k])} více“ znamená vynásobit ${INSTR[k]}.` : `„${cap(KRAT[k])} méně“ znamená vydělit ${INSTR[k]}.`,
      });
    },
  });
  tpl({
    id: 'kolikrat', topic: 'nasobeni', grades: [3], name: 'Kolikrát více (porovnání podílem)',
    make(r, g) {
      const [A, B] = two(r), w = r.pick(ITEMS); const a = r.int(2, 10), k = r.int(2, 9), b = a * k;
      return out({
        text: [`${A.n} má ${cnt(a, w, 'acc')}.`, `${B.n} má ${cnt(b, w, 'acc')}.`], q: `Kolikrát více ${w.g} má ${B.n} než ${A.n}?`,
        steps: [step(b, ':', a)], odp: `${B.n} má ${KRAT[k]} více ${w.g} než ${A.n}.`, traps: [b - a],
        hint: '„Kolikrát více“ zjistíme dělením: větší číslo děleno menším.',
      });
    },
  });
  // ======================= PENÍZE
  tpl({
    id: 'nakup_zbytek', topic: 'penize', grades: [2, 3], name: 'Nákup – kolik zbylo',
    make(r, g) {
      const A = r.pick(KIDS), it = r.pick(buyFor(g)), price = priceOf(r, it, g);
      const money = r.pick((g === 2 ? [50, 100] : [100, 200, 500, 1000]).filter(x => x > price));
      if (!money) throw new Error('rozsah');
      const rest = money - price;
      return out({
        text: [`${A.n} ${v(A, 'měl')} v peněžence ${money} Kč.`, `${cap(v(A, 'koupil'))} si ${it.a} za ${price} Kč.`], q: `Kolik korun ${mu(A)} zbylo?`,
        steps: [step(money, '−', price)], odp: `${A.d} ${zbylo(rest, KC)} ${rest} Kč.`, unit: 'Kč', traps: [money + price],
      });
    },
  });
  tpl({
    id: 'vraceni', topic: 'penize', grades: [2, 3], name: 'Kolik vrátí prodavačka',
    make(r, g) {
      const A = r.pick(KIDS), it = r.pick(buyFor(g)), price = priceOf(r, it, g);
      const notes = (g === 2 ? [[50, 'padesátikorunou'], [100, 'stokorunou']] : [[100, 'stokorunou'], [200, 'dvousetkorunou'], [500, 'pětisetkorunou'], [1000, 'tisícikorunou']]).filter(x => x[0] > price);
      if (!notes.length) throw new Error('rozsah');
      const [note, word] = r.pick(notes);
      return out({
        text: [`${A.n} si ${v(A, 'koupil')} ${it.a} za ${price} Kč.`, `${cap(v(A, 'zaplatil'))} ${word}.`], q: `Kolik korun ${mu(A)} prodavačka vrátí?`,
        steps: [step(note, '−', price)], odp: `Prodavačka ${mu(A)} vrátí ${note - price} Kč.`, unit: 'Kč', traps: [note + price > W.MAX[g] ? price : note + price],
        hint: `${cap(word.replace(/ou$/, 'a'))} je ${note} Kč.`,
      });
    },
  });
  tpl({
    id: 'kolik_chybi', topic: 'penize', grades: [2, 3], name: 'Kolik peněz chybí',
    make(r, g) {
      const A = r.pick(KIDS), it = r.pick(buyFor(g)), price = priceOf(r, it, g);
      const have = r.int(Math.max(1, Math.floor(price / 3)), price - 2);
      return out({
        text: [`${A.n} chce koupit ${it.a} za ${price} Kč.`, `V pokladničce má ${have} Kč.`], q: `Kolik korun ${mu(A)} ještě chybí?`,
        steps: [step(price, '−', have)], odp: `${A.d} ještě chybí ${price - have} Kč.`, unit: 'Kč', traps: [price + have > W.MAX[g] ? have : price + have],
      });
    },
  });
  tpl({
    id: 'drazsi', topic: 'penize', grades: [2, 3], name: 'O kolik dražší / levnější',
    make(r, g) {
      const [i1, i2] = r.sample(buyFor(g), 2), p1 = priceOf(r, i1, g), more = r.chance(0.5);
      const d = r.int(g === 2 ? 2 : 5, g === 2 ? 20 : 150), p2 = more ? p1 + d : p1 - d;
      if (p2 < 3 || p2 > W.MAX[g]) throw new Error('rozsah');
      return out({
        text: [`${cap(i1.n)} stojí ${p1} Kč.`, `${cap(i2.n)} je o ${d} Kč ${more ? 'dražší' : 'levnější'}.`], q: `Kolik korun stojí ${i2.n}?`,
        steps: [step(p1, more ? '+' : '−', d)], odp: `${cap(i2.n)} stojí ${p2} Kč.`, unit: 'Kč', traps: [more ? p1 - d : p1 + d],
        hint: more ? 'Dražší = víc korun – sčítáme.' : 'Levnější = méně korun – odčítáme.',
      });
    },
  });
  tpl({
    id: 'cena_kusy', topic: 'penize', grades: [2, 3], name: 'Cena za více kusů',
    make(r, g) {
      const it = r.pick(SHOP), p = r.int(...(g === 2 ? it.p2 : it.p3)), n = r.int(2, g === 2 ? 10 : 9);
      if (p * n > W.MAX[g]) throw new Error('rozsah');
      if (g === 2 && ![2, 3, 4, 5, 10].includes(p) && ![2, 3, 4, 5, 10].includes(n)) throw new Error('mimo násobilku 2. třídy');
      return out({
        text: [`${it.one} stojí ${p} Kč.`], q: `Kolik korun zaplatíme za ${cnt(n, it, 'acc')}?`,
        steps: [step(p, '·', n)], odp: `Za ${cnt(n, it, 'acc')} zaplatíme ${p * n} Kč.`, unit: 'Kč', traps: [p + n],
      });
    },
  });
  tpl({
    id: 'kolik_kusu', topic: 'penize', grades: [2, 3], name: 'Kolik kusů koupíme',
    make(r, g) {
      const it = r.pick(SHOP), n = r.int(2, 9);
      // dělit jen v rozsahu násobilky (žádné 126 : 18): 2. třída ceny do 10 Kč, 3. třída do 10 Kč nebo kulaté desítky
      const p = g === 2 ? r.int(...it.p2) : (r.chance(0.3) ? r.pick([20, 30, 40, 50]) : Math.min(10, r.int(...it.p3)));
      if (p * n > W.MAX[g] || (g === 2 && ![2, 3, 4, 5, 10].includes(p) && ![2, 3, 4, 5, 10].includes(n))) throw new Error('rozsah');
      return out({
        text: [`${it.one} stojí ${p} Kč.`], q: `Kolik ${it.g} koupíme za ${p * n} Kč?`,
        steps: [step(p * n, ':', p)], odp: `Za ${p * n} Kč koupíme ${cnt(n, it, 'acc')}.`, traps: [p * n - p],
      });
    },
  });
  tpl({
    id: 'dve_veci', topic: 'penize', grades: [2, 3], name: 'Kolik zaplatí za dvě věci',
    make(r, g) {
      const A = r.pick(KIDS), [i1, i2] = r.sample(buyFor(g), 2), p1 = priceOf(r, i1, g), p2 = priceOf(r, i2, g);
      if (p1 + p2 > W.MAX[g]) throw new Error('rozsah');
      return out({
        text: [`${A.n} si ${v(A, 'koupil')} ${i1.a} za ${p1} Kč a ${i2.a} za ${p2} Kč.`], q: `Kolik korun ${v(A, 'zaplatil')} celkem?`,
        steps: [step(p1, '+', p2)], odp: `${A.n} ${v(A, 'zaplatil')} celkem ${p1 + p2} Kč.`, unit: 'Kč', traps: [Math.abs(p1 - p2)],
      });
    },
  });
  // ======================= ČAS A KALENDÁŘ
  tpl({
    id: 'jak_dlouho', topic: 'cas', grades: [2, 3], name: 'Jak dlouho to trvalo',
    make(r, g) {
      if (g === 2) {
        const s = r.int(8, 16), d = r.int(1, 4), [what, gf] = r.pick([['Výlet', 0], ['Trénink', 0], ['Návštěva u babičky', 1], ['Hra na hřišti', 1]]);
        return out({
          text: [`${what} začal${gf ? 'a' : ''} ${vVe(s)} ${s} hodin a skončil${gf ? 'a' : ''} ${vVe(s + d)} ${s + d} hodin.`],
          q: 'Kolik hodin to trvalo?', steps: [step(s + d, '−', s)], odp: `Trvalo to ${cnt(d, U.hodina, 'acc')}.`, unit: 'h', traps: [s + d, s],
        });
      }
      const [what, gf, durs] = r.pick([['Film', 0, [70, 75, 80, 90, 95, 100, 105, 110]], ['Pohádka', 1, [25, 30, 35, 40, 45]], ['Trénink', 0, [45, 50, 60, 75, 90]], ['Koncert', 0, [60, 70, 80, 90]]]);
      const st = r.int(14, 17) * 60 + r.int(1, 11) * 5, d = r.pick(durs);
      const m1 = st % 60, toHour = 60 - m1;
      if (d <= toHour) throw new Error('nepřechází přes celou hodinu');
      const rest = d - toHour, h1 = Math.floor(st / 60), h2 = Math.floor((st + d) / 60);
      return out({
        text: [`${what} začal${gf ? 'a' : ''} ${vVe(h1)} ${hm(st)} a skončil${gf ? 'a' : ''} ${vVe(h2)} ${hm(st + d)}.`], q: `Kolik minut trval${gf ? 'a' : ''} ${what.toLowerCase()}?`,
        steps: [step(60, '−', m1), step(toHour, '+', rest)], odp: `${what} trval${gf ? 'a' : ''} ${cnt(d, U.minuta, 'acc')}.`, unit: 'min',
        traps: [(h2 * 100 + (st + d) % 60) - (h1 * 100 + m1)], // chyba "jako u obyčejných čísel" (16:05 − 15:20 = 85)
        hint: `Od ${hm(st)} do ${hm(st + toHour)} ${jeJsou(toHour)} ${cnt(toHour, U.minuta)}, pak ještě ${cnt(rest, U.minuta)}.`,
      });
    },
  });
  tpl({
    id: 'kazdy_den', topic: 'cas', grades: [2, 3], name: 'Každý den stejně dlouho',
    make(r, g) {
      const A = r.pick(KIDS);
      const [act, m2, m3] = r.pick([['cvičí na klavír', [5, 10], [10, 15, 20, 25, 30]], ['čte knížku', [5, 10], [10, 15, 20, 25, 30]], ['trénuje fotbal', [10], [30, 40, 45, 60]], ['venčí psa', [10], [15, 20, 25, 30]]]);
      const m = r.pick(g === 2 ? m2 : m3), d = r.int(2, g === 2 ? 10 : 7);
      return out({
        text: [`${A.n} ${act} každý den ${cnt(m, U.minuta, 'acc')}.`], q: `Kolik minut to bude za ${cnt(d, U.den, 'acc')}?`,
        steps: [step(m, '·', d)], odp: `Za ${cnt(d, U.den, 'acc')} to bude ${cnt(m * d, U.minuta)}.`, unit: 'min', traps: [m + d],
      });
    },
  });
  tpl({
    id: 'minuty', topic: 'cas', grades: [2, 3], name: 'Hodiny a minuty', weight: 1,
    make(r, g) {
      if (g === 2) {
        const c = r.pick([
          ['půl hodiny', [step(60, ':', 2)], 'Půl hodiny je polovina z 60 minut.', 50],
          ['čtvrt hodiny', [step(60, ':', 2), step(30, ':', 2)], 'Čtvrt hodiny je polovina z půl hodiny.', 25],
          ['tři čtvrtě hodiny', [step(30, '+', 15)], 'Půl hodiny je 30 minut a čtvrt hodiny 15 minut.', 75],
          ['hodina a půl', [step(60, '+', 30)], 'Hodina je 60 minut a půl hodiny 30 minut.', 150],
          ['hodina a čtvrt', [step(60, '+', 15)], 'Hodina je 60 minut a čtvrt hodiny 15 minut.', 70],
        ]);
        return out({ text: ['Hodina má 60 minut.'], q: `Kolik minut je ${c[0]}?`, steps: c[1], odp: `${cap(c[0])} je ${c[1][c[1].length - 1].res} minut.`, unit: 'min', traps: [c[3]].filter(x => x <= 100), hint: c[2] });
      }
      const [what, verb, hMax] = r.pick([['Výlet', 'trval', 8], ['Film', 'trval', 2], ['Cesta vlakem', 'trvala', 6], ['Závod', 'trval', 3]]);
      const h = r.int(hMax <= 2 ? 1 : 2, hMax), add = r.pick([0, 15, 30, 45]);
      if (h === 1 && !add) throw new Error('příliš jednoduché');
      const steps = [step(h, '·', 60)]; if (add) steps.push(step(h * 60, '+', add));
      return out({
        text: [`${what} ${verb} ${cnt(h, U.hodina, 'acc')}${add ? ' a ' + add + ' minut' : ''}.`, 'Hodina má 60 minut.'], q: 'Kolik minut to je?',
        steps, odp: `To je ${h * 60 + add} minut.`, unit: 'min', traps: [h * 100 + add, h + add],
      });
    },
  });
  tpl({
    id: 'kalendar', topic: 'cas', grades: [3], name: 'Týdny a dny',
    make(r, g) {
      const [what, verb] = r.pick([['Letní tábor', 'trvá'], ['Pobyt u babičky', 'trvá'], ['Prázdniny', 'trvají'], ['Kurz plavání', 'trvá']]);
      const n = what === 'Prázdniny' ? r.int(8, 9) : r.int(2, 6);
      return out({
        text: [`${what} ${verb} ${cnt(n, U.tyden, 'acc')}.`, 'Týden má 7 dní.'], q: 'Kolik je to dní?',
        steps: [step(n, '·', 7)], odp: `To je ${cnt(n * 7, U.den)}.`, unit: 'dní', traps: [n + 7, n * 5],
      });
    },
  });
  // ======================= DÉLKA, VÁHA A OBJEM
  tpl({
    id: 'provazek', topic: 'jednotky', grades: [2, 3], name: 'Kolik zbylo (délka)',
    make(r, g) {
      const A = r.pick(KIDS), a = g === 2 ? r.int(30, 99) : r.int(150, 990), b = g === 2 ? r.int(5, a - 10) : r.int(25, a - 30);
      const [thing, gen, verb] = r.pick(g === 2 ? [['provázek', 'provázku', 'ustřihl'], ['pruh papíru', 'papíru', 'ustřihl'], ['kus látky', 'látky', 'ustřihl']] : [['provaz', 'provazu', 'uřízl'], ['kus látky', 'látky', 'ustřihl'], ['lano', 'lana', 'uřízl']]);
      return out({
        text: [`${A.n} ${v(A, 'měl')} ${thing} ${thing === 'lano' ? 'dlouhé' : 'dlouhý'} ${a} cm.`, `${cap(v(A, verb))} z ${thing === 'lano' ? 'něj' : 'něj'} ${b} cm.`], q: `Kolik centimetrů ${gen} zbylo?`,
        steps: [step(a, '−', b)], odp: `Zbylo ${a - b} cm ${gen}.`, unit: 'cm', traps: [a + b],
      });
    },
  });
  tpl({
    id: 'prevod', topic: 'jednotky', grades: [3], name: 'Převody jednotek',
    make(r, g) {
      const c = r.pick([
        ['m', 'cm', 100, 'Metr má 100 centimetrů.', 'centimetrů', [['Stůl je dlouhý', 1, 2], ['Lavička je dlouhá', 1, 3], ['Provaz měří', 2, 9], ['Tyč měří', 1, 5]]],
        ['dm', 'cm', 10, 'Decimetr má 10 centimetrů.', 'centimetrů', [['Polička je dlouhá', 4, 12], ['Prkno měří', 5, 20], ['Lavice je dlouhá', 10, 30]]],
        ['m', 'dm', 10, 'Metr má 10 decimetrů.', 'decimetrů', [['Provaz měří', 2, 9], ['Záhon je dlouhý', 2, 8], ['Koberec je dlouhý', 2, 4]]],
        ['cm', 'mm', 10, 'Centimetr má 10 milimetrů.', 'milimetrů', [['Tužka je dlouhá', 8, 18], ['Guma měří', 3, 6], ['Hřebík je dlouhý', 2, 10]]],
      ]);
      const [thing, lo, hi] = r.pick(c[5]), x = r.int(lo, hi);
      return out({
        text: [`${thing} ${x} ${c[0]}.`, c[3]], q: `Kolik je to ${c[4]}?`,
        steps: [step(x, '·', c[2])], odp: `${x} ${c[0]} je ${x * c[2]} ${c[1]}.`, unit: c[1], traps: [x + c[2], x * (c[2] === 100 ? 10 : 100) <= 1000 ? x * (c[2] === 100 ? 10 : 100) : x + 1],
      });
    },
  });
  tpl({
    id: 'skok', topic: 'jednotky', grades: [3], name: 'Porovnání v různých jednotkách',
    make(r, g) {
      const [A, B] = two(r), a = r.int(80, 190), m = r.int(1, 2), c = r.int(5, 95), b = m * 100 + c;
      if (b <= a + 3) throw new Error('rozsah');
      return out({
        text: [`${A.n} ${v(A, 'skočil')} do dálky ${a} cm.`, `${B.n} ${v(B, 'skočil')} ${m} m ${c} cm.`], q: `O kolik centimetrů ${v(B, 'skočil')} ${B.n} dál?`,
        steps: [step(m, '·', 100), step(m * 100, '+', c), step(b, '−', a)], odp: `${B.n} ${v(B, 'skočil')} o ${b - a} cm dál než ${A.n}.`, unit: 'cm', traps: [b + a, Math.abs(c - a)],
        hint: 'Nejdřív převeď obě délky na stejné jednotky (1 m = 100 cm).',
      });
    },
  });
  tpl({
    id: 'obvod', topic: 'jednotky', grades: [3], name: 'Plot kolem zahrádky (obvod)',
    make(r, g) {
      const a = r.int(6, 30), b = r.int(3, a - 1);
      return out({
        text: ['Zahrádka má tvar obdélníku.', `Je dlouhá ${a} m a široká ${b} m.`], q: 'Kolik metrů pletiva potřebujeme na plot kolem celé zahrádky?',
        steps: [step(a, '+', b), step(a + b, '·', 2)], odp: `Potřebujeme ${2 * (a + b)} m pletiva.`, unit: 'm', traps: [a + b, a * b <= 1000 ? a * b : a + b + 1],
        hint: 'Obdélník má dvě dlouhé a dvě krátké strany – plot jde kolem všech čtyř.',
      });
    },
  });
  tpl({
    id: 'hmotnost', topic: 'jednotky', grades: [3], name: 'Gramy a kilogramy',
    make(r, g) {
      if (r.chance(0.5)) {
        const what = r.pick(['rýže', 'mouky', 'těstovin', 'cukru']), w = r.pick([100, 150, 200, 250, 300, 400, 500]), n = r.int(2, 6);
        if (w * n > 1000) throw new Error('rozsah');
        return out({
          text: [`Jeden balíček ${what} váží ${w} g.`], q: `Kolik gramů váží ${cnt(n, U.balicek)}?`,
          steps: [step(w, '·', n)], odp: `${cap(cnt(n, U.balicek))} ${n <= 4 ? 'váží' : 'váží'} ${w * n} g.`, unit: 'g', traps: [w + n, w * (n + 1) <= 1000 ? w * (n + 1) : w],
        });
      }
      const have = r.pick([150, 250, 300, 350, 400, 450, 600, 650, 700, 750, 800]), what = r.pick(['jablek', 'brambor', 'švestek', 'hrušek']);
      return out({
        text: ['Kilogram má 1000 gramů.', `Na váze leží ${have} g ${what}.`], q: 'Kolik gramů chybí do jednoho kilogramu?',
        steps: [step(1000, '−', have)], odp: `Do kilogramu chybí ${1000 - have} g.`, unit: 'g', traps: [100 - have > 0 ? 100 - have : have, 1000 - have + 100],
      });
    },
  });
  tpl({
    id: 'litry', topic: 'jednotky', grades: [2, 3], name: 'Litry',
    make(r, g) {
      const [one, many] = r.pick([['Do jedné konve', 'konvích'], ['Do jednoho kbelíku', 'kbelících'], ['Do jednoho barelu', 'barelech']]);
      const [l, n] = factors(r, g);
      return out({
        text: [`${one} se vejde ${cnt(l, U.litr)} vody.`], q: `Kolik litrů vody je ${vVe(n)} ${n} plných ${many}?`,
        steps: [step(l, '·', n)], odp: `${cap(vVe(n))} ${n} plných ${many} ${jeJsou(l * n)} ${cnt(l * n, U.litr)} vody.`, unit: 'l', traps: [l + n],
      });
    },
  });
  // ======================= SLOŽENÉ ÚLOHY (2 kroky)
  tpl({
    id: 'dostal_rozdal', topic: 'slozene', grades: [2, 3], name: 'Přidání a odebrání',
    make(r, g) {
      const A = r.pick(KIDS), w = item(r, g), M = W.MAX[g];
      const a = r.int(g === 2 ? 15 : 100, g === 2 ? 60 : 600), b = r.int(g === 2 ? 5 : 30, Math.min(M - a, g === 2 ? 30 : 300)), c = r.int(g === 2 ? 4 : 20, a + b - 2);
      return out({
        text: [`${A.n} ${v(A, 'měl')} ${cnt(a, w, 'acc')}.`, `Ráno ${v(A, 'dostal')} ${cnt(b, w, 'acc')} a odpoledne ${v(A, 'rozdal')} ${cnt(c, w, 'acc')}.`], q: `Kolik ${w.g} má ${A.n} teď?`,
        steps: [step(a, '+', b), step(a + b, '−', c)], odp: `${A.n} má teď ${cnt(a + b - c, w, 'acc')}.`, traps: [a + b, a + b + c, a - b + c].filter(x => x >= 0),
      });
    },
  });
  tpl({
    id: 'o_n_dohromady', topic: 'slozene', grades: [2, 3], name: 'O několik více – kolik dohromady',
    make(r, g) {
      const [A, B] = two(r), w = item(r, g), M = W.MAX[g];
      const a = r.int(g === 2 ? 8 : 60, g === 2 ? 40 : 400), d = r.int(g === 2 ? 2 : 10, g === 2 ? 15 : 150);
      if (2 * a + d > M) throw new Error('rozsah');
      return out({
        text: [`${A.n} má ${cnt(a, w, 'acc')}.`, `${B.n} má o ${cnt(d, w, 'acc')} více.`], q: `Kolik ${w.g} mají dohromady?`,
        steps: [step(a, '+', d), step(a, '+', a + d)], odp: `Dohromady mají ${cnt(2 * a + d, w, 'acc')}.`, traps: [a + d, 2 * a, a + a + d + d],
        hint: `Nejdřív zjisti, kolik má ${B.n}, a pak sečti oba.`,
      });
    },
  });
  tpl({
    id: 'nakup_vic_kusu', topic: 'slozene', grades: [3], name: 'Nákup více kusů – kolik zbylo',
    make(r, g) {
      const A = r.pick(KIDS), it = r.pick(SHOP), p = r.int(...it.p3), n = r.int(2, 8), money = r.pick([100, 200, 500]);
      if (p * n >= money) throw new Error('rozsah');
      const rest = money - p * n;
      return out({
        text: [`${A.n} ${v(A, 'měl')} ${money} Kč.`, `${cap(v(A, 'koupil'))} ${cnt(n, it, 'acc')} po ${p} Kč.`], q: `Kolik korun ${mu(A)} zbylo?`,
        steps: [step(p, '·', n), step(money, '−', p * n)], odp: `${A.d} ${zbylo(rest, KC)} ${rest} Kč.`, unit: 'Kč', traps: [p * n, money - p, money - p - n].filter(x => x >= 0),
      });
    },
  });
  tpl({
    id: 'krat_dohromady', topic: 'slozene', grades: [3], name: 'Několikrát více – kolik dohromady',
    make(r, g) {
      const [A, B] = two(r), w = r.pick(ITEMS), a = r.int(2, 10), k = r.int(2, 9);
      return out({
        text: [`${A.n} má ${cnt(a, w, 'acc')}.`, `${B.n} má ${KRAT[k]} více.`], q: `Kolik ${w.g} mají dohromady?`,
        steps: [step(a, '·', k), step(a, '+', a * k)], odp: `Dohromady mají ${cnt(a + a * k, w, 'acc')}.`, traps: [a * k, a + k],
      });
    },
  });
  tpl({
    id: 'nadbytecny', topic: 'slozene', grades: [2, 3], name: 'Úloha s údajem navíc',
    make(r, g) {
      const [A, B] = two(r); const w = item(r, g); let w2; do { w2 = r.pick(ITEMS); } while (w2 === w); const M = W.MAX[g];
      const a = r.int(g === 2 ? 6 : 40, g === 2 ? 50 : 500), x = r.int(3, g === 2 ? 15 : 25), b = r.int(g === 2 ? 5 : 30, M - a);
      if (a + b > M) throw new Error('rozsah');
      return out({
        text: [`${A.n} má ${cnt(a, w, 'acc')} a ${cnt(x, w2, 'acc')}.`, `${B.n} má ${cnt(b, w, 'acc')}.`], q: `Kolik ${w.g} mají ${A.n} a ${B.n} dohromady?`,
        steps: [step(a, '+', b)], odp: `Dohromady mají ${cnt(a + b, w, 'acc')}.`, traps: [a + b + x <= M ? a + b + x : a + x, a + x],
        hint: `Pozor, údaj „${cnt(x, w2, 'acc')}“ tu je navíc – na ${w2.p} se neptáme.`,
      });
    },
  });
  // ======================= LOGICKÉ ÚLOHY (navíc)
  tpl({
    id: 'rada_deti', topic: 'extra', grades: [2, 3], name: 'Děti v řadě',
    make(r, g) {
      const A = r.pick(KIDS), p = r.int(2, g === 2 ? 12 : 30), q = r.int(2, g === 2 ? 12 : 30);
      return out({
        text: ['Děti stojí v jedné řadě za sebou.', `${A.n} je ${p}. zepředu a ${q}. zezadu.`], q: 'Kolik dětí stojí v řadě?',
        steps: [step(p, '+', q), step(p + q, '−', 1)], odp: `V řadě stojí ${cnt(p + q - 1, U.dite)}.`, traps: [p + q, p + q + 1],
        hint: `${A.n} se počítá dvakrát – jednou zepředu a jednou zezadu. Proto odečteme 1.`,
      });
    },
  });
  tpl({
    id: 'plot', topic: 'extra', grades: [2, 3], name: 'Sloupky plotu',
    make(r, g) {
      const d = r.pick(g === 2 ? [2, 5, 10] : [2, 3, 4, 5, 10]), k = r.int(3, g === 2 ? 9 : 10), L = d * k;
      return out({
        text: [`Rovný plot je dlouhý ${L} m.`, `Sloupky stojí ${d <= 4 ? 'každé' : 'každých'} ${d} m, jeden je i na začátku a jeden na konci.`], q: 'Kolik je sloupků?',
        steps: [step(L, ':', d), step(k, '+', 1)], odp: `Plot má ${cnt(k + 1, U.sloupek, 'acc')}.`, traps: [k, k - 1],
        hint: 'Mezer mezi sloupky je o jednu méně než sloupků. Nakresli si to!',
      });
    },
  });
  tpl({
    id: 'rezy', topic: 'extra', grades: [2, 3], name: 'Kolikrát řezat',
    make(r, g) {
      const k = r.int(3, g === 2 ? 10 : 25), thing = r.pick(['Poleno', 'Kmen', 'Tyč']);
      return out({
        text: [`${thing} chceme rozřezat na ${cnt(k, U.dil, 'acc')}.`], q: 'Kolikrát musíme řezat?',
        steps: [step(k, '−', 1)], odp: `Musíme řezat ${KRAT[k - 1] || (k - 1) + 'krát'}.`, traps: [k, k + 1],
        hint: 'Jedním řezem vzniknou 2 díly, dvěma řezy 3 díly… řezů je vždy o jeden méně než dílů.',
      });
    },
  });
  tpl({
    id: 'nohy', topic: 'extra', grades: [2, 3], name: 'Nohy zvířat',
    make(r, g) {
      const [x, y] = r.sample(ANIMALS, 2);
      if (x.legs === y.legs) throw new Error('stejné nohy');
      const a = r.int(2, Math.min(x.max, g === 2 ? 8 : 30)), b = r.int(2, Math.min(y.max, g === 2 ? 8 : 30));
      if (a > x.max || b > y.max) throw new Error('rozsah');
      return out({
        text: [`Na dvoře máme ${cnt(a, x, 'acc')} a ${cnt(b, y, 'acc')}.`], q: 'Kolik nohou mají všechna zvířata dohromady?',
        steps: [step(a, '·', x.legs), step(b, '·', y.legs), step(a * x.legs, '+', b * y.legs)], odp: `Všechna zvířata mají dohromady ${cnt(a * x.legs + b * y.legs, U.noha, 'acc')}.`, traps: [a + b, (a + b) * 4, (a + b) * 2],
        hint: `${cap(x.n1)} má ${cnt(x.legs, U.noha, 'acc')}, ${y.n1} má ${cnt(y.legs, U.noha, 'acc')}.`,
      });
    },
  });
  tpl({
    id: 'vek', topic: 'extra', grades: [2, 3], name: 'Věk',
    make(r, g) {
      const A = r.pick(KIDS), a = r.int(6, 10), kind = r.pick(['za', 'pred', 'mama']);
      if (kind === 'za') {
        const d = r.int(2, g === 2 ? 15 : 40);
        return out({ text: [`${A.d} je teď ${cnt(a, U.rok)}.`], q: `Kolik let ${mu(A)} bude za ${cnt(d, U.rok, 'acc')}?`, steps: [step(a, '+', d)], odp: `Za ${cnt(d, U.rok, 'acc')} ${mu(A)} bude ${cnt(a + d, U.rok)}.`, unit: 'let', traps: [a > d ? a - d : d - a] });
      }
      if (kind === 'pred') {
        const d = r.int(2, a - 1), c = a + d;
        return out({ text: [`Za ${cnt(d, U.rok, 'acc')} bude ${A.d} ${cnt(c, U.rok)}.`], q: `Kolik let je ${A.d} teď?`, steps: [step(c, '−', d)], odp: `${A.d} je teď ${cnt(a, U.rok)}.`, unit: 'let', traps: [c + d], hint: 'Teď je méně než „za pár let“ – odčítáme.' });
      }
      const d = r.int(22, 35);
      return out({ text: [`${A.d} je ${cnt(a, U.rok)}.`, `Maminka je o ${cnt(d, U.rok, 'acc')} starší.`], q: 'Kolik let je mamince?', steps: [step(a, '+', d)], odp: `Mamince je ${cnt(a + d, U.rok)}.`, unit: 'let', traps: [d - a] });
    },
  });
  tpl({
    id: 'schody', topic: 'extra', grades: [3], name: 'Schody do patra',
    make(r, g) {
      const A = r.pick(KIDS), p = r.int(2, 9), s = r.int(10, 22);
      return out({
        text: [`${A.n} bydlí ${vVeOrd(p)} ${p}. patře.`, `Z přízemí do 1. patra je ${cnt(s, U.schod)} a mezi každými dvěma dalšími patry také ${cnt(s, U.schod)}.`], q: `Kolik schodů ${v(A, 'vyšel')} ${A.n} z přízemí domů?`,
        steps: [step(p, '·', s)], odp: `${A.n} ${v(A, 'vyšel')} ${cnt(p * s, U.schod, 'acc')}.`, traps: [(p + 1) * s, (p - 1) * s],
        hint: `Z přízemí do ${p}. patra ${jeJsou(p)} to ${cnt(p, U.usek)} schodů.`,
      });
    },
  });

  // ======================= 1. TŘÍDA (obor do 20, bez násobení)
  // malé počty – i jídlo je tu v pořádku
  const ITEM1 = [NOUNS.jablko, NOUNS.hruska, NOUNS.bonbon, NOUNS.kulicka, NOUNS.pastelka, NOUNS.nalepka, NOUNS.kastan, NOUNS.koralek, NOUNS.karticka, NOUNS.autícko];
  const item1 = r => r.pick(ITEM1);
  // věci za pár korun (do 20 Kč)
  const BUY1 = [{ n: 'rohlík', a: 'rohlík', r: [2, 4] }, { n: 'lízátko', a: 'lízátko', r: [3, 8] }, { n: 'guma', a: 'gumu', r: [4, 9] }, { n: 'tužka', a: 'tužku', r: [5, 10] },
    { n: 'sešit', a: 'sešit', r: [8, 15] }, { n: 'jogurt', a: 'jogurt', r: [7, 12] }, { n: 'pohlednice', a: 'pohlednici', r: [5, 10] }, { n: 'balonek', a: 'balonek', r: [3, 9] }];
  const price1 = (r, b) => r.int(...b.r);
  tpl({
    id: 'soucet1', topic: 'scitani', grades: [1], name: 'Kolik dohromady',
    make(r, g) {
      const [A, B] = two(r), w = item1(r), a = r.int(3, 12), b = r.int(2, 20 - a);
      return out({ text: [`${A.n} má ${cnt(a, w, 'acc')}.`, `${B.n} má ${cnt(b, w, 'acc')}.`], q: `Kolik ${w.g} mají dohromady?`, steps: [step(a, '+', b)], odp: `Dohromady mají ${cnt(a + b, w, 'acc')}.`, traps: [Math.abs(a - b)] });
    },
  });
  tpl({
    id: 'pridani1', topic: 'scitani', grades: [1], name: 'Přidání',
    make(r, g) {
      const A = r.pick(KIDS), w = item1(r), a = r.int(4, 15), b = r.int(2, Math.min(9, 20 - a));
      const who = r.pick(w.food || w === NOUNS.kastan ? ['od babičky', 'od kamaráda', 'od táty', 'od dědy'] : ['od babičky', 'od kamaráda', 'k narozeninám', 'od táty']);
      return out({ text: [`${A.n} ${v(A, 'měl')} ${cnt(a, w, 'acc')}.`, `Pak ${v(A, 'dostal')} ${who} ještě ${cnt(b, w, 'acc')}.`], q: `Kolik ${w.g} má ${A.n} teď?`, steps: [step(a, '+', b)], odp: `${A.n} má teď ${cnt(a + b, w, 'acc')}.`, traps: [a - b] });
    },
  });
  tpl({
    id: 'odebrani1', topic: 'scitani', grades: [1], name: 'Odebrání – kolik zbylo',
    make(r, g) {
      const A = r.pick(KIDS), w = item1(r), a = r.int(6, 20), b = r.int(2, a - 2);
      const act = w.food ? `${cap(v(A, 'snědl'))} ${cnt(b, w, 'acc')}` : r.chance(0.5) ? `${cap(v(A, 'rozdal'))} kamarádům ${cnt(b, w, 'acc')}` : `${cap(v(A, 'ztratil'))} ${cnt(b, w, 'acc')}`;
      if (w.food && b > (w === NOUNS.bonbon ? 6 : 3)) throw new Error('moc jídla');
      return out({ text: [`${A.n} ${v(A, 'měl')} ${cnt(a, w, 'acc')}.`, `${act}.`], q: `Kolik ${w.g} ${mu(A)} zbylo?`, steps: [step(a, '−', b)], odp: `${A.d} ${zbylo(a - b, w)} ${cnt(a - b, w)}.`, traps: [a + b] });
    },
  });
  tpl({
    id: 'kolik_vzal1', topic: 'scitani', grades: [1], name: 'Kolik si vzal (chybějící číslo)',
    make(r, g) {
      const A = r.pick(KIDS), w = item1(r), a = r.int(8, 20), c = r.int(2, a - 2);
      return out({
        text: [`V krabici ${jeJsou(a)} ${cnt(a, w)}.`, `${A.n} si ${v(A, 'vzal')} několik ${w.g}.`, `V krabici teď ${c >= 2 && c <= 4 ? 'zbývají' : 'zbývá'} ${cnt(c, w)}.`], q: `Kolik ${w.g} si ${A.n} ${v(A, 'vzal')}?`,
        steps: [step(a, '−', c)], odp: `${A.n} si ${v(A, 'vzal')} ${cnt(a - c, w, 'acc')}.`, traps: [a + c], hint: 'Z krabice ubylo tolik, kolik je rozdíl mezi tím, co tam bylo, a tím, co zbylo.',
      });
    },
  });
  tpl({
    id: 'predtim1', topic: 'scitani', grades: [1], name: 'Kolik měl předtím',
    make(r, g) {
      const A = r.pick(KIDS), w = item1(r), got = r.chance(0.5), c = r.int(got ? 6 : 3, got ? 20 : 15), b = r.int(2, got ? c - 2 : Math.min(9, 20 - c));
      const lost = w.food ? 'snědl' : 'ztratil'; // jídlo se sní, neztrácí
      if (w.food && !got && b > (w === NOUNS.bonbon ? 6 : 3)) throw new Error('moc jídla');
      const before = got ? c - b : c + b;
      return out({
        text: [`${A.n} ${got ? v(A, 'dostal') : v(A, lost)} ${cnt(b, w, 'acc')}.`, `Teď má ${cnt(c, w, 'acc')}.`], q: `Kolik ${w.g} ${v(A, 'měl')} předtím?`,
        steps: [step(c, got ? '−' : '+', b)], odp: `Předtím ${v(A, 'měl')} ${cnt(before, w, 'acc')}.`, traps: [got ? c + b : c - b],
        hint: got ? `${A.n} ${v(A, 'dostal')}, takže předtím ${v(A, 'měl')} méně – odčítáme.` : `${A.n} ${v(A, lost)}, takže předtím ${v(A, 'měl')} víc – sčítáme.`,
      });
    },
  });
  tpl({
    id: 'o_kolik1', topic: 'porovnani', grades: [1], name: 'O kolik více / méně',
    make(r, g) {
      const [A, B] = two(r), w = item1(r), a = r.int(2, 15), b = r.int(a + 1, Math.min(20, a + 9)), more = r.chance(0.5);
      return out({
        text: [`${A.n} má ${cnt(a, w, 'acc')}.`, `${B.n} má ${cnt(b, w, 'acc')}.`], q: more ? `O kolik ${w.g} má ${B.n} více než ${A.n}?` : `O kolik ${w.g} má ${A.n} méně než ${B.n}?`,
        steps: [step(b, '−', a)], odp: more ? `${B.n} má o ${cnt(b - a, w, 'acc')} více než ${A.n}.` : `${A.n} má o ${cnt(b - a, w, 'acc')} méně než ${B.n}.`, traps: [a + b > 20 ? b : a + b],
        hint: '„O kolik více / méně“ zjistíme odčítáním: větší číslo minus menší.',
      });
    },
  });
  tpl({
    id: 'o_n_vice1', topic: 'porovnani', grades: [1], name: 'O několik více / méně',
    make(r, g) {
      const [A, B] = two(r), w = item1(r), more = r.chance(0.5), a = r.int(more ? 3 : 6, more ? 15 : 20), d = r.int(2, Math.min(9, more ? 20 - a : a - 1));
      return out({ text: [`${A.n} má ${cnt(a, w, 'acc')}.`, `${B.n} má o ${cnt(d, w, 'acc')} ${more ? 'více' : 'méně'}.`], q: `Kolik ${w.g} má ${B.n}?`, steps: [step(a, more ? '+' : '−', d)], odp: `${B.n} má ${cnt(more ? a + d : a - d, w, 'acc')}.`, traps: [more ? a - d : (a + d > 20 ? d : a + d), d] });
    },
  });
  tpl({
    id: 'neprimo1', topic: 'porovnani', grades: [1], name: 'Nepřímo formulovaná (pozor na slovo „více“)',
    make(r, g) {
      const [A, B] = two(r), w = item1(r), more = r.chance(0.5), b = r.int(more ? 6 : 3, more ? 20 : 15), d = r.int(2, Math.min(8, more ? b - 1 : 20 - b));
      const ans = more ? b - d : b + d;
      return out({
        text: [`${B.n} má ${cnt(b, w, 'acc')}.`, `To je o ${cnt(d, w, 'acc')} ${more ? 'více' : 'méně'}, než má ${A.n}.`], q: `Kolik ${w.g} má ${A.n}?`,
        steps: [step(b, more ? '−' : '+', d)], odp: `${A.n} má ${cnt(ans, w, 'acc')}.`, traps: [more ? (b + d > 20 ? d : b + d) : b - d],
        hint: more ? `Pozor: ${B.n} má víc, takže ${A.n} má méně – odčítáme.` : `Pozor: ${B.n} má méně, takže ${A.n} má víc – sčítáme.`,
      });
    },
  });
  tpl({
    id: 'nakup1', topic: 'penize', grades: [1], name: 'Nákup – kolik zbylo',
    make(r, g) {
      const A = r.pick(KIDS), it = r.pick(BUY1), price = price1(r, it), money = r.pick([10, 20].filter(x => x > price));
      if (!money) throw new Error('rozsah');
      const rest = money - price;
      return out({ text: [`${A.n} ${v(A, 'měl')} v peněžence ${money} Kč.`, `${cap(v(A, 'koupil'))} si ${it.a} za ${price} Kč.`], q: `Kolik korun ${mu(A)} zbylo?`, steps: [step(money, '−', price)], odp: `${A.d} ${zbylo(rest, KC)} ${rest} Kč.`, unit: 'Kč', traps: [money + price > 20 ? price : money + price] });
    },
  });
  tpl({
    id: 'dve_veci1', topic: 'penize', grades: [1], name: 'Kolik zaplatí za dvě věci',
    make(r, g) {
      const A = r.pick(KIDS), [i1, i2] = r.sample(BUY1, 2), p1 = price1(r, i1), p2 = price1(r, i2);
      if (p1 + p2 > 20) throw new Error('rozsah');
      return out({ text: [`${A.n} si ${v(A, 'koupil')} ${i1.a} za ${p1} Kč a ${i2.a} za ${p2} Kč.`], q: `Kolik korun ${v(A, 'zaplatil')} celkem?`, steps: [step(p1, '+', p2)], odp: `${A.n} ${v(A, 'zaplatil')} celkem ${p1 + p2} Kč.`, unit: 'Kč', traps: [Math.abs(p1 - p2)] });
    },
  });
  tpl({
    id: 'kolik_chybi1', topic: 'penize', grades: [1], name: 'Kolik peněz chybí',
    make(r, g) {
      const A = r.pick(KIDS), it = r.pick(BUY1.filter(b => b.r[1] >= 8)), price = r.int(Math.max(8, it.r[0]), it.r[1] + 5), have = r.int(2, price - 2);
      if (price > 20) throw new Error('rozsah');
      return out({ text: [`${A.n} chce koupit ${it.a} za ${price} Kč.`, `V pokladničce má ${have} Kč.`], q: `Kolik korun ${mu(A)} ještě chybí?`, steps: [step(price, '−', have)], odp: `${A.d} ještě chybí ${price - have} Kč.`, unit: 'Kč', traps: [price + have > 20 ? have : price + have] });
    },
  });
  tpl({
    id: 'drazsi1', topic: 'penize', grades: [1], name: 'O kolik dražší / levnější',
    make(r, g) {
      // obě ceny z rozumného rozsahu daných věcí (žádná guma za 2 Kč)
      const [i1, i2] = r.sample(BUY1, 2), p1 = price1(r, i1), p2 = price1(r, i2);
      if (p1 === p2) throw new Error('stejná cena');
      const more = p2 > p1, d = Math.abs(p2 - p1);
      return out({
        text: [`${cap(i1.n)} stojí ${p1} Kč.`, `${cap(i2.n)} je o ${d} Kč ${more ? 'dražší' : 'levnější'}.`], q: `Kolik korun stojí ${i2.n}?`,
        steps: [step(p1, more ? '+' : '−', d)], odp: `${cap(i2.n)} stojí ${p2} Kč.`, unit: 'Kč', traps: [more ? p1 - d : (p1 + d > 20 ? d : p1 + d)], hint: more ? 'Dražší = víc korun – sčítáme.' : 'Levnější = méně korun – odčítáme.',
      });
    },
  });
  tpl({
    id: 'hodiny1', topic: 'cas', grades: [1], name: 'Jak dlouho to trvalo (celé hodiny)',
    make(r, g) {
      const [what, gf, dm] = r.pick([['Výlet', 0, 4], ['Trénink', 0, 2], ['Návštěva u babičky', 1, 4], ['Hra na hřišti', 1, 3]]), d = r.int(1, dm), s0 = r.int(7, 12 - d);
      return out({
        text: [`${what} začal${gf ? 'a' : ''} ${vVe(s0)} ${s0} hodin a skončil${gf ? 'a' : ''} ${vVe(s0 + d)} ${s0 + d} hodin.`],
        q: 'Kolik hodin to trvalo?', steps: [step(s0 + d, '−', s0)], odp: `Trvalo to ${cnt(d, U.hodina, 'acc')}.`, unit: 'h', traps: [s0 + d, s0],
      });
    },
  });
  tpl({
    id: 'provazek1', topic: 'jednotky', grades: [1], name: 'Kolik zbylo (centimetry)',
    make(r, g) {
      const A = r.pick(KIDS), a = r.int(10, 20), b = r.int(2, a - 3), [what, verb] = r.pick([['Provázek', 'ustřihl'], ['Stužka', 'ustřihl'], ['Proužek papíru', 'ustřihl']]);
      return out({
        text: [`${what} ${what === 'Stužka' ? 'měřila' : 'měřil'} ${a} cm.`, `${A.n} z ${what === 'Stužka' ? 'ní' : 'něj'} ${v(A, verb)} ${b} cm.`], q: `Kolik centimetrů ${what === 'Stužka' ? 'stužky' : what === 'Provázek' ? 'provázku' : 'proužku'} zbylo?`,
        steps: [step(a, '−', b)], odp: `${vb(a - b, 'Zbyl', 'Zbyly', 'Zbylo')} ${a - b} cm.`, unit: 'cm', traps: [a + b > 20 ? b : a + b],
      });
    },
  });
  // děti na hřišti: shoda slovesa s počtem (1 dítě odešlo, 2 děti odešly, 5 dětí odešlo)
  const DITE = { n1: 'dítě', a1: 'dítě', p: 'děti', g: 'dětí', gen: 'n' };
  const vb = (n, one, few, many) => n === 1 ? one : n >= 2 && n <= 4 ? few : many;
  tpl({
    id: 'hriste1', topic: 'slozene', grades: [1], name: 'Přišli a odešli (dva kroky)',
    make(r, g) {
      const a = r.int(5, 15), b = r.int(2, a - 2), c = r.int(2, Math.min(9, 20 - a + b));
      const res = a - b + c;
      return out({
        text: [`Na hřišti si ${vb(a, 'hrálo', 'hrály', 'hrálo')} ${cnt(a, DITE)}.`, `Domů ${vb(b, 'odešlo', 'odešly', 'odešlo')} ${cnt(b, DITE)} a pak ${vb(c, 'přišlo', 'přišly', 'přišlo')} ${cnt(c, DITE)}.`], q: 'Kolik dětí je teď na hřišti?',
        steps: [step(a, '−', b), step(a - b, '+', c)], odp: `Na hřišti ${res >= 2 && res <= 4 ? 'jsou' : 'je'} teď ${cnt(res, DITE)}.`, traps: [a - b, a + c, a + b + c > 20 ? a - b - c : a + b + c].filter(x => x >= 0 && x <= 20),
      });
    },
  });
  tpl({
    id: 'dostal_rozdal1', topic: 'slozene', grades: [1], name: 'Přidání a odebrání',
    make(r, g) {
      const A = r.pick(KIDS), w = item1(r), a = r.int(4, 12), b = r.int(2, Math.min(8, 20 - a)), c = r.int(2, a + b - 2);
      return out({
        text: [`${A.n} ${v(A, 'měl')} ${cnt(a, w, 'acc')}.`, `Ráno ${v(A, 'dostal')} ${cnt(b, w, 'acc')} a odpoledne ${v(A, 'rozdal')} ${cnt(c, w, 'acc')}.`], q: `Kolik ${w.g} má ${A.n} teď?`,
        steps: [step(a, '+', b), step(a + b, '−', c)], odp: `${A.n} má teď ${cnt(a + b - c, w, 'acc')}.`, traps: [a + b, a - b + c].filter(x => x >= 0 && x <= 20),
      });
    },
  });
  tpl({
    id: 'o_n_dohromady1', topic: 'slozene', grades: [1], name: 'O několik více – kolik dohromady',
    make(r, g) {
      const [A, B] = two(r), w = item1(r), a = r.int(2, 8), d = r.int(1, 4);
      if (2 * a + d > 20) throw new Error('rozsah');
      return out({
        text: [`${A.n} má ${cnt(a, w, 'acc')}.`, `${B.n} má o ${cnt(d, w, 'acc')} více.`], q: `Kolik ${w.g} mají dohromady?`,
        steps: [step(a, '+', d), step(a, '+', a + d)], odp: `Dohromady mají ${cnt(2 * a + d, w, 'acc')}.`, traps: [a + d, 2 * a], hint: `Nejdřív zjisti, kolik má ${B.n}, a pak sečti oba.`,
      });
    },
  });
  tpl({
    id: 'nadbytecny1', topic: 'slozene', grades: [1], name: 'Úloha s údajem navíc',
    make(r, g) {
      const [A, B] = two(r); const w = item1(r); let w2; do { w2 = item1(r); } while (w2 === w);
      const a = r.int(3, 12), x = r.int(2, 9), b = r.int(2, 20 - a);
      return out({
        text: [`${A.n} má ${cnt(a, w, 'acc')} a ${cnt(x, w2, 'acc')}.`, `${B.n} má ${cnt(b, w, 'acc')}.`], q: `Kolik ${w.g} mají ${A.n} a ${B.n} dohromady?`,
        steps: [step(a, '+', b)], odp: `Dohromady mají ${cnt(a + b, w, 'acc')}.`, traps: [a + x, a + b + x <= 20 ? a + b + x : b + x], hint: `Pozor, údaj „${cnt(x, w2, 'acc')}“ tu je navíc – na ${w2.p} se neptáme.`,
      });
    },
  });
  tpl({
    id: 'rada_deti1', topic: 'extra', grades: [1], name: 'Děti v řadě',
    make(r, g) {
      const A = r.pick(KIDS), p0 = r.int(2, 8), q0 = r.int(2, 8);
      return out({
        text: ['Děti stojí v jedné řadě za sebou.', `${A.n} je ${p0}. zepředu a ${q0}. zezadu.`], q: 'Kolik dětí stojí v řadě?',
        steps: [step(p0, '+', q0), step(p0 + q0, '−', 1)], odp: `V řadě stojí ${cnt(p0 + q0 - 1, U.dite)}.`, traps: [p0 + q0, p0 + q0 + 1], hint: `${A.n} se počítá dvakrát – jednou zepředu a jednou zezadu. Proto odečteme 1.`,
      });
    },
  });
  tpl({
    id: 'rezy1', topic: 'extra', grades: [1], name: 'Kolikrát řezat',
    make(r, g) {
      const k = r.int(3, 10), thing = r.pick(['Poleno', 'Kmen', 'Tyč']);
      const KUS = { n1: 'kus', a1: 'kus', p: 'kusy', g: 'kusů' };
      return out({ text: [`${thing} chceme rozřezat na ${cnt(k, KUS, 'acc')}.`], q: 'Kolikrát musíme řezat?', steps: [step(k, '−', 1)], odp: `Musíme řezat ${KRAT[k - 1] || (k - 1) + 'krát'}.`, traps: [k, k + 1], hint: 'Jedním řezem vzniknou 2 kusy, dvěma řezy 3 kusy… řezů je vždy o jeden méně než kusů.' });
    },
  });
  tpl({
    id: 'vek1', topic: 'extra', grades: [1], name: 'Věk',
    make(r, g) {
      const A = r.pick(KIDS), a = r.int(6, 8), kind = r.pick(['za', 'pred', 'sestra']);
      if (kind === 'za') { const d = r.int(2, 9); return out({ text: [`${A.d} je teď ${cnt(a, U.rok)}.`], q: `Kolik let ${mu(A)} bude za ${cnt(d, U.rok, 'acc')}?`, steps: [step(a, '+', d)], odp: `Za ${cnt(d, U.rok, 'acc')} ${mu(A)} bude ${cnt(a + d, U.rok)}.`, unit: 'let', traps: [Math.abs(a - d)] }); }
      if (kind === 'pred') { const d = r.int(2, 5), c = a + d; return out({ text: [`Za ${cnt(d, U.rok, 'acc')} bude ${A.d} ${cnt(c, U.rok)}.`], q: `Kolik let je ${A.d} teď?`, steps: [step(c, '−', d)], odp: `${A.d} je teď ${cnt(a, U.rok)}.`, unit: 'let', traps: [c + d], hint: 'Teď je méně než „za pár let“ – odčítáme.' }); }
      const d = r.int(2, 5), older = r.chance(0.5), sis = older ? a + d : a - d;
      if (sis < 1) throw new Error('rozsah');
      return out({ text: [`${A.d} je ${cnt(a, U.rok)}.`, `${A.g === 'f' ? 'Její' : 'Jeho'} sestra je o ${cnt(d, U.rok, 'acc')} ${older ? 'starší' : 'mladší'}.`], q: 'Kolik let je sestře?', steps: [step(a, older ? '+' : '−', d)], odp: `Sestře ${sis === 1 ? 'je' : jeJsou(sis)} ${cnt(sis, U.rok)}.`, unit: 'let', traps: [older ? a - d : a + d] });
    },
  });

  // ---------------------------------------------------------------- tvorba úlohy
  const pickWeighted = (r, arr) => { const tot = arr.reduce((s, x) => s + x.weight, 0); let u = r.next() * tot; for (const x of arr) { u -= x.weight; if (u < 0) return x; } return arr[arr.length - 1]; };
  W.fmtStep = s => `${s.a} ${s.op} ${s.b} = ${s.res}`;

  // cfg: { grade, topics, mode: 'choice'|'type', tplId? }
  W.make = function (cfg, seed) {
    const g = cfg.grade, max = W.MAX[g];
    let pool = T.filter(x => x.grades.includes(g) && (cfg.tplId ? x.id === cfg.tplId : !cfg.topics || cfg.topics.includes(x.topic)));
    if (!pool.length) pool = T.filter(x => x.grades.includes(g));
    for (let i = 0; i < 80; i++) {
      const s = (seed + i * 7919) >>> 0, r = new LO.Rng(s);
      const tp = pickWeighted(r, pool);
      let res;
      try { res = tp.make(r, g); } catch (e) { continue; }
      const nums = res.steps.flatMap(x => [x.a, x.b, x.res]);
      if (!nums.every(x => Number.isInteger(x) && x >= 0 && x <= max) || !Number.isInteger(res.ans) || res.ans < 0 || res.ans > max) continue;
      const t = Object.assign({ kind: 'word', seed: s, grade: g, tpl: tp.id, tplName: tp.name, topic: tp.topic, mode: cfg.mode }, res);
      t.traps = t.traps.filter(x => Number.isInteger(x) && x >= 0 && x <= max && x !== t.ans);
      t.prompt = t.text.join(' ') + ' ' + t.q;
      t.explanation = `Výpočet: ${t.steps.map(W.fmtStep).join(', ')}. Odpověď: ${t.odp}${t.hint ? ' ' + t.hint : ''}`;
      if (cfg.mode !== 'type') {
        const extra = [...t.traps, t.ans + 1, t.ans - 1, t.ans + 10, t.ans - 10].filter(x => Number.isInteger(x));
        const fin = LO.finalize(r, { prompt: t.prompt, correct: LO.numOpt(t.ans), distractors: LO.numberDistractors(r, t.ans, { min: 0, max, extra, must: t.traps }), sortNumeric: true, explanation: t.explanation, optKind: 'num' });
        t.options = fin.options; t.answer = fin.answer;
      }
      return t;
    }
    throw new Error('slovní úlohy: nepodařilo se vytvořit úlohu');
  };
})();
