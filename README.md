# Logický trénink

Webová aplikace na procvičování logických úloh ve stylu **Logické olympiády** (Mensa ČR) pro žáky **1.–3. třídy ZŠ** (kategorie A1, A2 a A) a samostatný trénink **číselných řad** a **slovních úloh** podle učiva 1., 2. a 3. třídy. Navíc obsahuje obrázkovou část **Předškoláci** pro děti 5–7 let před nástupem do 1. třídy i na jejím začátku.

- **Trénink** – úloha po úloze, ve čtyřech obtížnostech (1. třída, 2. třída, 3. třída, Těžší), s vysvětlením a druhým pokusem.
- **Zkušební test** – na čas jako základní kolo (A1: 20 úloh / 20 min, A2: 25 úloh / 20 min, A: 25 úloh / 30 min).
- **Řady** – číselné řady jako ve škole i v olympiádě (1. třída do 20 a po desítkách do 100, 2. třída do 100, 3. třída do 1000), odpověď výběrem nebo psaním.
- **Slovní úlohy** – úlohy z příběhů podle učiva 1., 2. a 3. třídy (v 1. třídě do 20 a bez násobení; sčítání a odčítání, porovnávání, násobení a dělení, peníze, čas a kalendář, délka, váha a objem, úlohy na dva kroky i logické úlohy), s výpočtem krok za krokem a odpovědí celou větou; zadání si lze nechat přečíst nahlas.
- **Předškoláci** – obrázkové úlohy pro děti, které ještě nečtou (počítání do 5 / do 10, tvary, vzory, pozorné oči, slabiky a hlásky, co sem nepatří, paměť, svět kolem nás). Zadání se čte nahlas, odpovídá se ťuknutím na obrázek a chybu jde opravit. Vychází z doporučení MŠMT *Desatero pro rodiče dětí předškolního věku*. Obtížnost **Nejtěžší** přidává úlohy, jaké se objevují u zápisu do 1. třídy (rohy obrázku, levá a pravá ruka, prsty, kostky, zvířata, paměť, hlásky, obdélník, zrcadlo, skládání tvarů), a počítání z 1. třídy. Obtížnost **1. třída** procvičuje učivo 1. ročníku: počítání do 20, porovnávání, mince, celé hodiny, tělesa, čtení slov a vět, hlásky a dlouhé samohlásky, dny v týdnu a obrázkové sudoku.
- **Výsledky** – úspěšnost podle typů úloh a historie testů.

Úlohy generuje počítač podle typů z oficiálních ukázek Logické olympiády a z běžných úloh pro děti. Nejde o ostrá zadání soutěže (ta se nezveřejňují). Oficiální ukázky: <https://www.logickaolympiada.cz/ukazky-uloh>

## Jak to spustit

Je to čistě statický web (HTML, CSS, JavaScript) – žádný server, databáze ani instalace.

- **Na počítači:** stačí otevřít `index.html` v prohlížeči.
- **Na webu:** nahrajte `index.html` a složky `css` a `js` na jakýkoli webový hosting, nebo do repozitáře na GitHubu a zapněte **Settings → Pages → Deploy from a branch → main / (root)**.

Výsledky se ukládají jen v prohlížeči daného zařízení (localStorage) a nikam se neodesílají.

Po nahrání nové verze zvyšte číslo `?v=` v `index.html`, aby prohlížeče načetly nové soubory.
