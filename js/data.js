'use strict';
// Databáze slov pro slovní úlohy (styl ukázek Logické olympiády A2 / A).
// Slova se "ch" nejsou v přesmyčkách (ch je v češtině jedno písmeno).
LO.CATS = {
  'zvíře': ['SLON', 'KOČKA', 'ZEBRA', 'LIŠKA', 'MEDVĚD', 'KOZA', 'OVCE', 'MYŠ', 'KRÁVA', 'TYGR', 'OPICE', 'ŽIRAFA', 'ŽELVA', 'VLK', 'LEV', 'PES', 'KŮŇ', 'ŽÁBA', 'SOVA', 'ZAJÍC', 'VEVERKA'],
  'ovoce nebo zelenina': ['JABLKO', 'HRUŠKA', 'BANÁN', 'MELOUN', 'MRKEV', 'CIBULE', 'CITRON', 'OKURKA', 'RAJČE', 'DÝNĚ', 'MANGO', 'ŠVESTKA', 'MERUŇKA', 'PAPRIKA'],
  'povolání': ['PEKAŘ', 'LÉKAŘ', 'HASIČ', 'ŘIDIČ', 'ZEDNÍK', 'PILOT', 'HEREC', 'ZPĚVÁK', 'UČITEL', 'MALÍŘ', 'POŠŤÁK', 'KOVÁŘ', 'ZUBAŘ', 'VOJÁK', 'TRUHLÁŘ'],
  'nábytek': ['STŮL', 'ŽIDLE', 'SKŘÍŇ', 'POSTEL', 'KŘESLO', 'LŮŽKO', 'GAUČ', 'LAVICE', 'KOMODA', 'POHOVKA'],
  'stát': ['ITÁLIE', 'POLSKO', 'NORSKO', 'ČÍNA', 'MEXIKO', 'KANADA', 'FRANCIE', 'RAKOUSKO', 'ŘECKO', 'EGYPT', 'INDIE', 'JAPONSKO'],
  'barva': ['MODRÁ', 'ČERNÁ', 'ŽLUTÁ', 'ZELENÁ', 'BÍLÁ', 'RŮŽOVÁ', 'ŠEDÁ', 'HNĚDÁ', 'ČERVENÁ', 'FIALOVÁ'],
  'nápoj': ['VODA', 'ČAJ', 'MLÉKO', 'KAKAO', 'DŽUS', 'LIMONÁDA', 'KÁVA', 'SIRUP'],
  'číslo': ['JEDNA', 'DVA', 'TŘI', 'ČTYŘI', 'PĚT', 'ŠEST', 'SEDM', 'OSM', 'DEVĚT', 'DESET', 'STO', 'TISÍC', 'MILION'],
  'město': ['PRAHA', 'BRNO', 'PLZEŇ', 'OLOMOUC', 'LIBEREC', 'OPAVA', 'KLADNO', 'OSTRAVA', 'ZLÍN', 'JIHLAVA', 'KOLÍN'],
  'mužské jméno': ['PETR', 'ROMAN', 'TOMÁŠ', 'MARTIN', 'JAKUB', 'ADAM', 'KAREL', 'DAVID', 'FILIP', 'LUKÁŠ', 'ONDŘEJ', 'JAN', 'MATĚJ'],
  'ženské jméno': ['EVA', 'JANA', 'MARIE', 'LUCIE', 'PETRA', 'TEREZA', 'KLÁRA', 'ANNA', 'ELIŠKA', 'BARBORA', 'ZUZANA', 'EMA'],
  'jídlo': ['ROHLÍK', 'POLÉVKA', 'SÝR', 'PIZZA', 'ŘÍZEK', 'KNEDLÍK', 'GULÁŠ', 'DORT', 'MÁSLO', 'PALAČINKA', 'HOUSKA', 'SALÁM', 'VEJCE'],
  'část těla': ['NOS', 'OKO', 'RUKA', 'NOHA', 'KOLENO', 'LÝTKO', 'PRST', 'ZUB', 'KRK', 'JAZYK', 'BRADA', 'HLAVA', 'ZÁDA', 'PATA', 'RAMENO'],
  'rostlina': ['RŮŽE', 'TULIPÁN', 'DUB', 'BŘÍZA', 'JAVOR', 'MÁK', 'KAKTUS', 'SMRK', 'BUK', 'JEDLE', 'KOPŘIVA', 'TRÁVA', 'SLUNEČNICE'],
  'dopravní prostředek': ['AUTO', 'VLAK', 'LOĎ', 'LETADLO', 'KOLO', 'TRAMVAJ', 'AUTOBUS', 'METRO', 'RAKETA', 'TAXI', 'VRTULNÍK', 'PARNÍK', 'TRAKTOR'],
  'hudební nástroj': ['BUBEN', 'HOUSLE', 'KYTARA', 'FLÉTNA', 'KLAVÍR', 'TRUBKA', 'HARFA', 'PIANO', 'VARHANY'],
  'oblečení': ['TRIČKO', 'SVETR', 'BUNDA', 'ČEPICE', 'ŠÁLA', 'SUKNĚ', 'KALHOTY', 'PONOŽKY', 'ŠATY', 'KABÁT', 'RUKAVICE'],
};

// Kategorie, které se překrývají – nikdy je nedáme vedle sebe jako možnosti.
LO.CAT_CONFLICTS = {
  'ovoce nebo zelenina': ['rostlina', 'jídlo'],
  'rostlina': ['ovoce nebo zelenina', 'jídlo'], // MÁK zná dítě i jako jídlo
  'jídlo': ['ovoce nebo zelenina', 'rostlina', 'nápoj'],
  'nápoj': ['jídlo'], // MLÉKO, KAKAO
};

// "Doplň stejná 3 písmena": ch = skrytá trojice, w = slova (první je to, na které se ptáme), cat = kategorie prvního slova.
LO.CHUNKS = [
  { ch: 'KOS', w: ['KOS', 'KOSA', 'KOSTKA'], cat: 'zvíře' },
  { ch: 'RAK', w: ['RAK', 'RAKETA', 'DRAK'], cat: 'zvíře' },
  { ch: 'OKO', w: ['OKO', 'SOKOL', 'KOKOS'], cat: 'část těla' },
  { ch: 'NOS', w: ['NOS', 'NOSOROŽEC', 'NOSIT'], cat: 'část těla' },
  { ch: 'KOZ', w: ['KOZA', 'KOZEL', 'KOZÁK'], cat: 'zvíře' },
  { ch: 'KAK', w: ['KAKTUS', 'KAKAO', 'KAKADU'], cat: 'rostlina' },
  { ch: 'ROH', w: ['ROHLÍK', 'ROH', 'PAROHY'], cat: 'jídlo' },
  { ch: 'PAV', w: ['PAVEL', 'PAVOUK', 'PAVUČINA'], cat: 'mužské jméno' },
  { ch: 'TOM', w: ['TOMÁŠ', 'ATOM', 'TOMBOLA'], cat: 'mužské jméno' },
  { ch: 'SKŘ', w: ['SKŘÍŇ', 'SKŘÍTEK', 'SKŘIVAN'], cat: 'nábytek' },
  { ch: 'PRA', w: ['PRAHA', 'PRASE', 'PRAČKA'], cat: 'město' },
  { ch: 'KRK', w: ['KRK', 'KRKONOŠE', 'KRKAT'], cat: 'část těla' },
  { ch: 'HRU', w: ['HRUŠKA', 'HRUBÝ', 'HRUŠEŇ'], cat: 'ovoce nebo zelenina' },
  { ch: 'ČAJ', w: ['ČAJ', 'ČAJNÍK', 'ČAJOVNA'], cat: 'nápoj' },
  { ch: 'POL', w: ['POLSKO', 'POLÉVKA', 'POLE'], cat: 'stát' },
  { ch: 'LEV', w: ['LEV', 'LEVANDULE', 'LEVÝ'], cat: 'zvíře' },
  { ch: 'DUB', w: ['DUB', 'DUBEN', 'DUBOVÝ'], cat: 'rostlina' },
  { ch: 'RŮŽ', w: ['RŮŽE', 'RŮŽOVÝ', 'RŮŽENKA'], cat: 'rostlina' },
  { ch: 'PEK', w: ['PEKAŘ', 'PEKÁČ', 'PEKLO'], cat: 'povolání' },
  { ch: 'HAS', w: ['HASIČ', 'HASTRMAN', 'HASIT'], cat: 'povolání' },
  { ch: 'LÉK', w: ['LÉKAŘ', 'LÉKÁRNA', 'LÉK'], cat: 'povolání' },
  { ch: 'ZUB', w: ['ZUB', 'ZUBAŘ', 'ZUBR'], cat: 'část těla' },
  { ch: 'LOK', w: ['LOKET', 'LOKOMOTIVA', 'BLOK'], cat: 'část těla' },
  { ch: 'BAN', w: ['BANÁN', 'BANKA', 'BANKOVKA'], cat: 'ovoce nebo zelenina' },
  { ch: 'MRK', w: ['MRKEV', 'MRKAT', 'MRKNOUT'], cat: 'ovoce nebo zelenina' },
  { ch: 'MEL', w: ['MELOUN', 'MELODIE', 'KARAMEL'], cat: 'ovoce nebo zelenina' },
  { ch: 'STO', w: ['STO', 'STOPA', 'STONOŽKA'], cat: 'číslo' },
  { ch: 'OSM', w: ['OSM', 'OSMIČKA', 'KOSMONAUT'], cat: 'číslo' },
  { ch: 'DVA', w: ['DVA', 'DVANÁCT', 'ODVAHA'], cat: 'číslo' },
  { ch: 'MOD', w: ['MODRÁ', 'MODEL', 'MODELÍNA'], cat: 'barva' },
  { ch: 'ČER', w: ['ČERNÁ', 'ČERV', 'VEČER'], cat: 'barva' },
  { ch: 'ZEL', w: ['ZELENÁ', 'ZELÍ', 'ZELENINA'], cat: 'barva' },
  { ch: 'HNĚ', w: ['HNĚDÁ', 'HNĚV', 'HNĚZDO'], cat: 'barva' },
  { ch: 'VOD', w: ['VODA', 'VODNÍK', 'POVODEŇ'], cat: 'nápoj' },
  { ch: 'SLO', w: ['SLON', 'MÁSLO', 'SLOVO'], cat: 'zvíře' },
  { ch: 'KOL', w: ['KOLO', 'KOLEJ', 'ŠKOLA'], cat: 'dopravní prostředek' },
  { ch: 'VLA', w: ['VLAK', 'VLAJKA', 'VLASY'], cat: 'dopravní prostředek' },
  { ch: 'BUB', w: ['BUBEN', 'BUBLINA', 'BUBÁK'], cat: 'hudební nástroj' },
  { ch: 'KYT', w: ['KYTARA', 'KYTICE', 'KYTKA'], cat: 'hudební nástroj' },
  { ch: 'KAB', w: ['KABÁT', 'KABEL', 'KABINA'], cat: 'oblečení' },
  { ch: 'KLÁ', w: ['KLÁRA', 'KLÁVESA', 'KLÁŠTER'], cat: 'ženské jméno' },
  { ch: 'PET', w: ['PETRA', 'PETRŽEL', 'TRUMPETA'], cat: 'ženské jméno' },
  { ch: 'MAR', w: ['MARIE', 'MARMELÁDA', 'MARTIN'], cat: 'ženské jméno' },
  { ch: 'KAN', w: ['KANADA', 'KANÁR', 'KANCELÁŘ'], cat: 'stát' },
  { ch: 'POS', w: ['POSTEL', 'POSEL', 'POSLEDNÍ'], cat: 'nábytek' },
  { ch: 'OLO', w: ['OLOMOUC', 'KOLO', 'POLOVINA'], cat: 'město' },
];

LO.NAMES = ['Anna', 'Petr', 'Eva', 'Tomáš', 'Klára', 'Jakub', 'Ema', 'Filip', 'Tereza', 'Adam', 'Lucie', 'Matěj', 'Bára', 'Vojta', 'Nela', 'Ondra'];
LO.FRUITS = ['🍎', '🍐', '🍌', '🍒', '🍓', '🍋', '🍇', '🍉']; // 🍑 se pletla s 🍎
