# Logický trénink

Webová aplikace na procvičování logických úloh ve stylu **Logické olympiády** (Mensa ČR) pro žáky **2. a 3. třídy ZŠ** (kategorie A2 a A) a samostatný trénink **číselných řad** podle učiva 2. a 3. třídy.

- **Trénink** – úloha po úloze, ve třech obtížnostech, s vysvětlením a druhým pokusem.
- **Zkušební test** – na čas jako základní kolo (A2: 25 úloh / 20 min, A: 25 úloh / 30 min).
- **Řady** – číselné řady jako ve škole i v olympiádě (do 100 / do 1000), odpověď výběrem nebo psaním.
- **Výsledky** – úspěšnost podle typů úloh a historie testů.

Úlohy generuje počítač podle typů z oficiálních ukázek Logické olympiády a z běžných úloh pro děti. Nejde o ostrá zadání soutěže (ta se nezveřejňují). Oficiální ukázky: <https://www.logickaolympiada.cz/ukazky-uloh>

## Jak to spustit

Je to čistě statický web (HTML, CSS, JavaScript) – žádný server, databáze ani instalace.

- **Na počítači:** stačí otevřít `index.html` v prohlížeči.
- **Na webu:** nahrajte `index.html` a složky `css` a `js` na jakýkoli webový hosting, nebo do repozitáře na GitHubu a zapněte **Settings → Pages → Deploy from a branch → main / (root)**.

Výsledky se ukládají jen v prohlížeči daného zařízení (localStorage) a nikam se neodesílají.

Po nahrání nové verze zvyšte číslo `?v=` v `index.html`, aby prohlížeče načetly nové soubory.
