# Podnože na míru – konfigurátor (testovací verze)

Konfigurátor ocelových podnoží stolů. Má dvě části, mezi kterými se přepíná záložkou nahoře:

- **Zákazník** (`index.html`): výběr tvaru podnože, rozměry, profil jeklu, spoje, povrch a deska. Obsahuje 3D náhled, orientační nosnost, cenu a nezávaznou poptávku.
- **Umělecké** (`vyvoj.html`, záložka vedle *Podnože*): modely **Kosočtverec** (boky z trojúhelníků a kosočtverce z pásoviny na hranu, spojené závitovými tyčemi s maticemi), **Pavouk** (hvězdicová podnož jen z jeklů – 4 ramena k zemi a 4 k desce, rozmístění X v rozích nebo kříž 90°) a **Pohozenec** (zatím rozpracované) se stejným postupem jako podnože (tvar, rozměry, jekl, povrch, deska, 3D náhled, nosnost, cena, poptávka). V Kroku 1 se volí **spojení noh** (*zaseknuté do sebe* – výřezy v nohách C a D, nebo *spojovací plech* se 4 zuby uprostřed) a **horní část** (*3 příčné pásoviny*, *2 šikmé pásoviny* přes špičky, *kříž z pásovin* – běžný pro kulaté a čtvercové desky, *obvodový rámeček* s pokosy 45° – pro kámen, sklo a tenké desky, *rámeček z jeklu* naležato (10×10 až 40×40), nebo *4 plotny na špičkách*). U pásovin a ploten jde zvolit **tloušťku** (2–5 mm), **šířku** (20–50 mm nebo auto) a **délku** (pásoviny: auto nebo vlastní v mm, plotny: 80–250 mm). Pásoviny i plotny se vždy zkrátí, aby nepřečuhovaly přes desku (nechá se okraj 20 mm), ale vždy zakryjí špičky noh; u ploten **tvar** (obdélník nebo **X** se 4 otvory na koncích ramen), u rámečku z jeklu **profil** 10×10, 15×15, 20×10, 20×20, 25×25, 30×15, 30×20, 30×30, 35×35, 40×20, 40×30, 40×40 (auto 40×20; do jeklu užšího než 25 mm se nevejde montážní otvor, takže jen lepení nebo svorníky, pod 16 mm jen lepení). Když zvolený rozměr nezakryje špičku nohy nebo ho nedovolí geometrie, použije se nejbližší možný a stránka to napíše. Navíc **Krok 7 – Uchycení k desce**: truhlář si vybere ze 6 způsobů – *vruty do dřeva* (pevný bod Ø9 + ovály 40×9 pro dilataci masivu), *zapuštěné vruty* (Ø5,5 se zahloubením, čistý vzhled, pro DTD/MDF/překližku), *závitové vložky M6* (opakovaná montáž, deska od 22 mm), *stolové spony* (pevný bod + spony přes hranu pásoviny, pro masiv) *lepení* (bez otvorů, pro kámen, sklo, HPL) a *vlepené svorníky* (navařené M8, vlepí se do slepých děr v desce). Spony jdou jen s pásovinami. Podle volby se změní otvory v pásovinách (3D, STEP, DXF), spojovací materiál v kusovníku, cena a postup *Pro truhláře* (vrták, hloubka podle tloušťky desky) – ten je i v ZIPu dílny jako `*_pro_truhlare.txt`. Poptávky z ní se v dílně otevřou a stáhnou stejně.
- **Zábradlí** (`zabradli.html`, záložka v hlavním menu vedle *Podnože*): **jeden typ, který si zákazník poskládá** – sloupky ano/ne (s roztečí 600–1500 mm), madlo dřevěné / horní rám, profil rámu, špruše 20–60 mm se spojem podle šířky, přesah špruší nahoře a dole. Trasa po úsecích (délka, převýšení u schodiště, zatočení), výška, kotvení (z boku přes fasádu / shora patkami pod sloupky, i na schodišti / sloupky přes čelo s plotnou do čela desky / bez kotev) a podklad, konce přikotvené ke zdi, tepelně oddělující podložky pod plotny, povrch a služby (zaměření, pomoc s kotvením, montáž). **Kotvy** jde rozmístit roztečí, nebo je v rozvinutém pásu táhnout po jedné – přichytí se jen na povolené místo (mezera mezi špruše nebo sloupek, mimo roh a styk pole). Mezery hlídají meze z ceníku dílny: nad doporučenou varování, nad maximem nejde poptat. **Podle stavby** (Krok 2 → *Podle stavby*): zákazník poskládá bloky (rovná hrana, schodiště, rohy, konec volný / u zdi) a změří je – každý rozměr dvakrát jinou cestou (hrana A + kontrolní B z druhého konce, roh přes značky 1 m a úhlopříčku C – z ní se spočítá skutečný úhel a jde jedním klikem převzít, schody n × h proti převýšení H). U každé míry je **?** s obrázkem a návodem, pod tím půdorys a seznam *co změřit / co přeměřit*. Chybějící míra = nejde poptat, nesedící = varování; v dílně je u poptávky vidět, jestli rozměry sedí. 3D náhled se stavbou (i jednotlivé schody) a cena s rozpisem. Poptávka jde do stejné dílny jako podnože. **Laserový motiv** (Krok 1 → *Laserový motiv*): rám se sloupky jako u typu se sloupky (rozteč 700–1300 mm), v každém poli místo špruší plech 5 mm s vypáleným motivem – **Stromy** nebo **Buňky** (Krok 3; data `assets/zabradli/motiv-strom.js` a `motiv-bunky.js`, vzorové výpalky 950 × 950 mm v `assets/zabradli/motiv-strom/` a `motiv-bunky/` jako DXF, STEP a náhled). Plech má kolem dokola mezeru 5 mm k líci sloupků a madel (na schodišti kolmo na madlo) a okraj 25 mm bez výřezů; motiv se roztáhne na rozměr pole, na schodišti se zkosí podle sklonu (svislé zůstává svislé). Když se motiv stlačí nebo zkosí, výřezy se zmenší tak, aby nejužší můstek zůstal aspoň 6 mm; konfigurátor hlídá otvor do 110 mm. V dílně jde každý plech jako DXF do `dily/C2` (obrys + výřezy jako uzavřené křivky, číslo dílu ve vrstvě ZNACENI v okraji), cena počítá délku řezu (Ceník → *Laserový plech s motivem – řez*). Test: `node tests/kontrola-zabradli-laser.js`. **Příroda** (Krok 1 → *Příroda*): stejný rám, ale scény se zvířaty (Jelen v lese, Medvěd, Smrkový les; data `assets/zabradli/motiv-jelen.js` …, generuje `nastroje/motiv_priroda.py` z AI vektoru – můstky a otvory ≥ 6 mm, koule ≤ 110 mm, bez volných ostrůvků). Motiv se volí **u každého pole zvlášť**; scéna se nedeformuje – do pole se vybere její část (dole ukotvená, rovnoměrně zvětšená na výšku pole v mezích 0,95–1,08) a zákazník ji posune posuvníkem. Posuvník pustí jen polohy, kde je hlavní zvíře celé a ostatní buď celá, nebo vůbec. Výřezy se na okraji 25 mm přesně oříznou (kusy bez nulových mostů; kus, který by u okraje nechal můstek pod 6 mm, odpadne). Tloušťku plechu 3–6 mm volí zákazník: nejvýš nejužší můstek / otvor motivu, nejméně 3 mm (4 mm při víc než 40 % otvorů), doporučeno 5 mm; cena řezu roste s tloušťkou. Motivy: Jelen v lese, Medvěd, Smrkový les a **Los** (narovnaný schodišťový panel – los vyříznutý a vložený vzpřímeně, jemnější kresba → můstek 5 mm, plech nejvýš 5 mm), **Kachny u rybníka** (1750 mm, potáplice jako hlavní zvíře; scéna stlačená na délku a prázdná obloha vyplněná dokreslenými orobinci a listy rákosu – `nastroje/kachny_orobince.py`, nikdy přes zvíře; přes 40 % otvorů → plech nejméně 4 mm, jen na rovinu, protože hladina musí být vodorovně). **Schodiště 25–40°** (jen Los a Smrkový les – Kachny mají hladinu, Jelen a Medvěd mají vodorovné větve a zvířata srostlá se stromy, zkosené vypadají špatně, takže jsou jen na rovinu): předpočítané verze po 2,5° v `assets/zabradli/schody/motiv-<id>-<sklon×10>.js` (scéna zkosená, stromy svislé, zvířata vzpřímená, pod nohama pahorek; souřadnice [u, w] = podél pole a svisle nad šikmou spodní hranou), stahují se až když je pole na schodišti potřebuje; bere se nejbližší sklon (±1,25°), schody dolů = zrcadlo. Ořez je rovnoběžník; když by výřez u okraje nechal úzký můstek, malý kus odpadne a u velkého se výřez ustřihne dál od okraje. Hlavní zvíře musí být celé – kde se na prudkém schodišti nevejde (Jelen nad 35°), motiv pro pole nejde. Mimo rozsah sklonů a u příliš vysokého pole konfigurátor poptávku nepustí. Test: `node tests/kontrola-zabradli-priroda.js`.
- **Konferenční stolečky** (`stolecky.html`, záložka v hlavním menu): model **Řetěz** podle fotky – tři články z jeklu zavěšené do sebe: dole „Λ“ se **dvěma nohami na plotně**, uprostřed kosočtverec otočený o 90°, nahoře „V“ se **dvěma nohami pod deskou**. Model **Motýlek** z dodaných plechů 4 mm umožňuje výšku 400–650 mm po 10 mm a průměr kruhové desky Ø 500–800 mm po 50 mm. Zákazník volí dodanou ocelovou desku Ø 500–800 × 4 mm, nebo vlastní dřevěnou desku se zadanou tloušťkou 10–60 mm. U vlastní desky se místo kruhového plechu přidají čtyři ocelové úchyty s radiálními drážkami pro vruty; celková výška se měří po horní plochu desky a podnož se ukončí pod ní. Cena a hmotnost nezahrnují desku dodanou zákazníkem. Obrys podnoží A/B se přepočítá a šířka středového zámku zůstává 4,3 mm. 3D náhled je odvozený z `assets/stolecky/motyli_stolek/motyli_stolek_600x500.step`; dílna stahuje DXF podle zvolené varianty. STEP je referenční pouze pro původní ocelovou variantu Ø600 × 500 mm. Odhad ceny/hmotnosti vychází z CAD, nosnost není staticky přepočítána. Model **Řetěz** dál používá nastavitelné kroky jako podnože (tvar a rozteč noh, rozměry, profil, zámečky). Velikost kosočtverce se dopočítá (`stolecky-core.js`, kontrola průniku těles SAT), aby články v háčcích právě dosedly – tam se svaří, řetěz sám v tlaku nedrží. V rozbalovací části *Pro dílnu*: 8 jeklů pro **Bodor K2** (4 typy po 2 ks, při 45° 3 typy) s pokosy a zámečky (čep v přední i zadní stěně jeklu zapadne do výřezu souseda), plotna a plech pod deskou s otvory pro nohy (zámek nohou, laser na plech), DXF všech dílů, postup svařování s výškami podložek a makro pro FreeCAD, které sestavu postaví a vypíše průniky a vzdálenosti článků. Testy: `node tests/kontrola-stolecky.js` a `node tests/kontrola-motylek-param.js`.
- **Dílna** (`interni.html`): přijaté poptávky, objednávka a stažení podkladů (.zip), audit konstrukce všech tvarů a ceník.
- **Testing** (`montaz.html`): stejná podnož jako u zákazníka (sdílí nastavení se záložkou Zákazník / Umělecké), ale pro dílnu:
  - *Rozložit* – posuvník rozloží podnož (každý díl odjede cestou, kterou se nasazuje), kliknutím vybereš díl, vysuneš ho zvlášť, ukážeš jen jeho navazující díly, nebo necháš podnož rozebrat po jednom. Zámky (oranžově) a drážky/otvory (žlutě) jsou zvýrazněné.
  - *Postup* – naklikáš pořadí skládání (nebo „Navrhnout pořadí“), krokuješ / přehráváš. Díl přijede ze směru, kterým ho jde fyzicky nasadit: zámky dávají směr přesně, dosedací plochy (pokosy, tupé spoje, výřezy) ho omezují – třeba spodní příčku mezi dvěma pokosy jde zasunout jen bokem. Když díl tímhle pořadím nejde nasadit (zámky proti dosedacím plochám, zaklíněný díl) nebo cestou na místo narazí do už položeného dílu, stránka to označí a řekne, který díl položit dřív. „Vzhůru nohama“ = rám leží na stole.
  - *Svářečka* – každý svar se vyhodnotí v kroku, kdy vzniká: ~50 směrů hořáku (kužel trysky + válec, rozměry nastavitelné, MIG/TIG) proti už položeným dílům a stolu. Zelená / oranžová / červená + příčina (ostrý úhel, stůl, konkrétní díl, který překáží). Kliknutím kamkoli ukáže volný kužel přístupu a hořák v nejlepším směru.

- **Skicář** (`skica.html`, záložka v horním přepínači): rychlé skici z profilů pro prototypy zábradlí, stolů, stolků a poliček. Nástroje: **Prut** kreslí **osy profilů** jako řetěz – směr se vybere podle pohybu myši: osy X / Y / Z, s volbou **Úhel 45°** nebo **vlastní** (např. 30° → 30°, 60°, 120°… v rovinách XY, XZ, YZ) i šikmé směry; konec se přichytí na uzel, střed, bod na prutu nebo se zarovná na výšku existujícího uzlu, délka jde napsat z klávesnice + Enter. **Spojit** – klikneš na dvě místa a spojí je vybraný profil v libovolném směru. Dále **Deska** (dřevo, sklo, kámen, plech), **Výběr** (délka, natočení, posun, kopie, zrcadlení, rozdělení, změna profilu z palety) a **Spoj** (záměr spoje v uzlu – pokos, na tupo s průběžným prutem, plný roh…). U nástrojů je *Nová skica* a *Edit zkratek* – všechny klávesové zkratky jdou přenastavit (ukládají se v prohlížeči). Profil se vybírá z palety (katalog jde upravit – jeden profil na řádek, např. `jekl 40x40x2`, `pas 40x5`, `L 40x40x4`, `U 50x25x4`, `trubka 33.7x2`, `kulatina 12`), natočení 0° / 90°. **Hotové modely**: rolovací menu se všemi podnožemi a uměleckými modely z konfigurátoru (výchozí rozměry) – *Nahradit skicu* / *Přidat do skici*; jekly se převezmou přesně podle osy a průřezu, svařence z pásoviny na hranu se rozloží na pásoviny po hranách, závitové tyče jako kulatina, malé vodorovné plechy jako desky z plechu, přidá se deska stolu. Kusovník (osové délky, hmotnost) a upozornění (překryvy, nulové pruty). **Export pro AI**: *Kopírovat pro AI* dá do schránky zadání + JSON, *Obrázek PNG* aktuální pohled. Styky, zkrácení a zámečky skicář záměrně neřeší – to doladí AI ve FreeCADu. Makro `freecad/skica_import.py` z JSONu postaví tělesa profilů a desky a udělá jen jednoznačné styky (pokos ve 2-prutovém uzlu, plný roh, zkrácení k líci průběžného prutu u T-spoje).

**Online:** https://arkeeas.github.io/arkeas93/ (po zapnutí GitHub Pages, viz níže)

## Jak testovat

1. V záložce **Zákazník** nastavte podnož a klikněte na **Nezávazně poptat**. Vyplňte jméno a e-mail a odešlete.
2. Přepněte na záložku **Dílna → Poptávky**. Poptávka tam je. **Otevřít** ji převede do záložky *Objednávka a podklady*.
3. **Stáhnout podklady (.zip)** stáhne složku zakázky: sestavu STEP, kusovník PDF, testovací doklad o zaplacení, `dily/K2/*.step` (jekly) a `dily/C2/*.dxf` (plechy).

> **Důležité:** zatím neexistuje server. Poptávky a ceník se ukládají **jen v prohlížeči**, ve kterém byly zadány. Zákazník a dílna se proto musí testovat ve stejném prohlížeči. Každý tester má svoje vlastní data. Skutečné odesílání poptávek do firmy přijde se serverem a nahradí se jen soubor `lokal.js`.

### Lokálně
Na GitHubu **Code → Download ZIP**, rozbalit a otevřít `index.html`. 3D náhled používá knihovnu three.js z internetu. Bez připojení se ukáže zjednodušený 2D náhled.

## Soubory

| Soubor | Co dělá |
|---|---|
| `index.html` | stránka pro zákazníky |
| `interni.html` | stránka pro dílnu |
| `core.js` | tvary podnoží, geometrie, výpočet nosnosti (EN 12521), cena, kusovník |
| `gen.js` | výrobní podklady: STEP, DXF, PDF, ZIP |
| `viewer.js`, `figure.js` | 3D náhled a postava pro měřítko |
| `vyvoj.js` | umělecké modely (záložka Umělecké), uchycení k desce (`MOUNTS`): vlastní booleovské jádro pro rovinná tělesa, Pohozenec (spojení noh × horní část × uchycení; staré poptávky PZ2/PZ3 se převedou) |
| `galerie/*.js` | zdroje modelů z galerie (Harfa, Mikado, Vrstevnice, Tensegrita, Strom z větví, Šroubovice, Krystal, Paprsky, Origami); zadání v `galerie/ZADANI.md` |
| `galerie.js` | **generovaný** soubor, který stránky načítají za `vyvoj.js` – po úpravě `galerie/*.js` spustit `node nastroje/sloz-galerii.js` |
| `vyvoj.html` | stránka Umělecké |
| `montaz.html`, `montaz.js` | stránka Testing – rozložení, postup skládání, sonda svářečky |
| `montaz-core.js` | jádro Testing bez 3D: díly, zámky, dosedací plochy a směry nasazení, kontrola cesty na místo, hledání svarů, přístup hořáku (běží i v Node) |
| `zabradli.html` | stránka Zábradlí pro zákazníky |
| `zabradli-core.js` | zábradlí bez 3D: trasa, díly typu 01 a 02 (port generátorů ze skillu sldprt-zabradli), zámky, kotvy, tělesa, kusovník, cena (běží i v Node) |
| `assets/zabradli/motiv-strom.js` | data laserového motivu Stromy (výřezy jako křivky s oblouky, 950 × 950 mm); vzorové DXF/STEP v `assets/zabradli/motiv-strom/` |
| `zabradli-viewer.js` | 3D náhled zábradlí se stavbou (deska, fasáda) |
| `zabradli-dilna.js` | dílna – záložka *Zábradlí – podklady*: kusovník, 3D, ZIP (sestava STEP, `dily/K2` jekly, `dily/pasovina`, `dily/C2` plotny a patky, kusovník PDF, **řezný plán PDF**, doklad), ceník zábradlí |
| `skica.html`, `skica-core.js` | Skicář: plátno a jádro bez 3D (profily, osy, kusovník, export / import JSON, převod hotových modelů – běží i v Node) |
| `freecad/skica_import.py` | import skici (`*.skica.json`) do FreeCADu, mimo FreeCAD jen kontrola a kusovník |
| `ral.js` | sdílený výběr odstínu RAL (8 běžných + „Jiný RAL“ se čtyřmístným číslem), ověření a orientační barva náhledu – zábradlí, podnože, stolečky (běží i v Node) |
| `lokal.js` | náhrada databáze a stahování mimo Claude (localStorage) |
| `modebar.css` | horní přepínač Zákazník / Dílna |
| `tests/` | kontrola STEP bez CAD, zámků a drážek, stránky Testing, `kontrola-nastaveni.js` (meze, normy, blokování) |

### Kontrola STEP (Node.js 18+)
```bash
node tests/kontrola-step.js 1600 800 750
```
Vygeneruje STEP všech tvarů a zkontroluje uzavřenost těles, orientaci ploch a geometrii.

### Kontrola zámků a drážek (Node.js 18+)
```bash
node tests/kontrola-zamky.js -v
```
Všechny tvary × profily × tloušťky × 4 rozměry: každý zámek má drážku a projde jí, vede po ose dílu (je to kus stěny – jde vypálit), drážka leží celá v rovné části stěny rámu (ne v rohu, rádius ~2,4 t), zhruba uprostřed šířky, nepřetéká přes okraj ani pokos, má můstek k jiným drážkám a zámek nevyčnívá z rámu.

Pravidla v `core.js` (build): zámek se dává jen na stěny dílu, ze kterých padne doprostřed rovné spodní stěny rámu – u nohy v rohu jedna vnitřní stěna do podélného a druhá do příčného jekla, u dílu pod příčným jeklem dvě stěny napříč. Šikmý díl má zámek po své ose a drážka je na šikmý průchod. Velmi plochý díl (sklon pod 30°) zámek nemá. Když by se dva díly se zámky v boku navzájem blokovaly při nasazení (šikmé větve ze společného uzlu), jeden z nich zámky nemá a v kusovníku je zvlášť („– bez zámku“).

### Kontrola stránky Testing (Node.js 18+)
```bash
node tests/kontrola-montaz.js 1600 800 750 -v
```
Pro každý tvar: díly, zámky, svary, navržené pořadí (bez konfliktu nasazení a bez nárazu cestou na místo), směr nasazení u zámků a přístup hořáku ke každému svaru.

### Kontrola Skicáře (Node.js 18+, volitelně python3)
```bash
node tests/kontrola-skica.js -v
```
Katalog profilů a hmotnosti, báze průřezu (nezávisí na směru kreslení), převod všech podnoží a uměleckých modelů (obrys sedí, každý jekl je prut, bez upozornění), export → import beze změny, úpravy (rozdělení, kopie, zrcadlení) a s python3 i importér do FreeCADu (zkrácení příčky k líci rámu).

### Kontrola modelů z galerie (Node.js 18+)
```bash
node tests/kontrola-galerie.js [ID]
```
Každý model z `galerie.js` ve výchozím nastavení, v každé volbě a ve třech velikostech stolu (velký, malý, kulatý): platný STEP, uzavřená tělesa, žádné překryvy dílů (průnik těles), kladné přesahy desky, kusovník a uchycení, čas sestavení pod 6 s.

## Zapnutí odkazu (jednorázově)
GitHub → **Settings → Pages** → *Deploy from a branch* → `main` / `(root)` → **Save**.

## Umělecké – rozpracované modely

Jeden model **Pohozenec**: 4 nohy do „#“ kolem středu (A/B tvoří X zepředu, C/D X zboku). Volby se kombinují:

| Volba | Možnosti |
|---|---|
| Spojení noh | **Zaseknuté do sebe** – C a D mají v rozích výřezy na profil A a B (vůle 0,2 mm). **Spojovací plech** – nohy se nedotýkají, v půlce výšky vodorovný plech 3 mm se 4 zuby do děr ve vnitřních stěnách jeklů. |
| Horní část | **3 příčné pásoviny** – krajní v zápichu špiček A a B, střední mezi špičkami C a D. **2 šikmé pásoviny** D–A a C–B na špičkách. **Kříž z pásovin** – B–A celá, D–C ze dvou půlek zaříznutých podél hrany B–A (1 mm na svar). **Obvodový rámeček** – 4 pásoviny s pokosy 45°, osy stran přes středy špiček. **Rámeček z jeklu** – totéž z jeklu 10×10 až 40×40 naležato (otvory v horní stěně, montážní otvory Ø15 ve spodní), v kusovníku jako jekly pro K2. **4 plotny** na špičkách noh – obdélník, nebo X (dvě ramena pod ±45° k noze, otvor na konci každého ramene). |
| Rozměry | tloušťka 2–5 mm, šířka 20–50 mm, délka pásovin / ploten (nikdy nepřečuhují přes desku), tvar ploten (obdélník / X), profil jeklu rámečku 10×10 až 40×40 |
| Uchycení k desce | vruty s ovály, zapuštěné vruty, závitové vložky M6, stolové spony (jen s pásovinami), lepení, vlepené svorníky M8 |

**Kosočtverec** (KS): 2 boky na koncích stolu (osa boku 100 mm / 10 % délky od čela desky, šířka boku = hloubka desky − 2 × 7 %). Každý bok je obdélník rozdělený na 4 rohové trojúhelníky a kosočtverec s vrcholy ve středech stran; mezi tvary je mezera (30–60 mm). Tvary jsou duté rámečky buď z **pásoviny** postavené na hranu – hloubka 60/80/100 mm, tloušťka 8/10/12 mm, v kusovníku každý pás zvlášť (DXF s otvory) – nebo z **jeklu** (40×40 až 100×40) svařené s pokosy v rozích, v kusovníku každý kus jeklu zvlášť (K2, STEP, úhly řezu); horní jekly mají ve spodní stěně montážní otvory pro šroubovák. Přes každou mezeru vedou 2 závitové tyče M12/M16/M20 se 4 maticemi a podložkami (tyče, matice a podložky jsou nakupované díly; v náhledu a sestavě STEP jsou, v kusovníku jako nákup). Deska leží na horních pásech horních trojúhelníků, otvory pro uchycení podle volby v Kroku 7. Pevnost se počítá zjednodušeně: ohyb tyčí přes mezeru, vyklonění boku z roviny a převržení. V Testing se tvary zasouvají kolmo k boku.

**Pavouk** (PV): jen z jeklů, 4 ramena dolů na patky a 4 nahoru ke špičkám. Rozmístění noh: **X v rozích** (±0,3 L × ±0,3 W, patky víc do čtverce, aby úhel úhlopříčky byl 35–55°) nebo **kříž 90°** (dvě delší nohy podél stolu ±0,34 L, dvě kratší přesně kolmo ±0,34 W). Rameno dolů a nahoru na opačné straně leží v jedné přímce (v úhlopříčných rovinách tvoří X). Na každé straně se rameno nahoru a dolů potkají jako „>“ s pokosem ve středu výšky, sousední strany na sebe dosednou rovnými řezy (roviny x = 0 a y = 0) – uprostřed nic dalšího není. U kříže 90° tvoří patky kosočtverec, takže stabilita na rozích obdélníkové desky je slabší. Horní část a uchycení jako u Pohozence (příčné = 2 přes špičky na koncích, „šikmé“ = 2 podélné). V Testing se skládá od ramen k zemi.

**Trojúhelníky** (TJ, zákaznická nabídka v *Podnože*, výpočet v `vyvoj.js`): na každém konci stolu rovinný bok. Spodní trojúhelník (základna na zemi, vrchol ve výšce `trH`) je jeden celý kus jeklu. Horní trojúhelník je obrácený (základna pod deskou) a v místě křížení se přeruší a navaří na spodní, takže oba tvary jsou do sebe zapuštěné a uprostřed vzniká kosočtverec. Volby: šířka základny `trA` (500–800 mm), výška vrcholu `trH` (400–650 mm, vždy nad polovinou výšky) a jekl `trJ`. Nosnost je zjednodušená (`auditTJ`: rovnoměrné zatížení horních pásů, bodová síla, vyklonění, převržení, svar), uchycení k desce jde zvolit stejně jako u ostatních modelů (otvory jsou v horních pásech), bez Testingu (`testing: false`, `tests/kontrola-montaz.js` ho vypisuje jako přeskočený).

### Modely z galerie (`galerie/*.js`)

Každý model je samostatný soubor, který se registruje přes `Vyvoj.ext.art.register({ id, lab, desc, icon, keys, normalize, opts, sub, describe, build, audit })` a používá pomocníky `H` (jekly a kulatiny s ořezy rovinami, plechy s otvory a výřezy pro DXF, uchycení desky pásovinou nebo do horní stěny jeklu, zjednodušený audit). Zkratka nesmí kolidovat s modely z `core.js` (registrace jinak skončí chybou). Volby modelu se na stránce Umělecké ukazují v Kroku 1 pod „Tvar a rozměry“; spojení noh, horní část a pásoviny tam nejsou. Testing je zatím vypnutý (`testing: false`), Skicář i Dílna je převezmou. Nosnost je u všech zjednodušená a stránka na to upozorňuje.

| Model | Zkratka | Konstrukce | Volby |
|---|---|---|---|
| Harfa | HF | šikmé rámy z jeklu na koncích, uvnitř struny z kulatiny pod šikmou tyčí | šikmá tyč `hfD`, struny `hfS`, rozteč `hfR` |
| Mikado | MK | shluk různě nakloněných jeklů na každém konci | viz `galerie/mikado.js` |
| Vrstevnice | VR | sloupy z vodorovných plechů s mezerou, stažené závitovými tyčemi, odlehčené výřezem | profil `vrP`, odlehčení `vrV`, tloušťka `vrT`, mezera `vrG`, hloubka `vrD` |
| Tensegrita | TG | konferenční stolek, horní a spodní část visí na nerezových lankách | ramena `tgJ`, lanko `tgC`, mezera `tgG` |
| Strom z větví | SV | kmen z jeklu, uzlové plechy, větve ve 1–2 patrech, pásoviny pod deskou | kmen `stK`, patra `stP`, rozvětvení `stL` |
| Šroubovice | SR | pootočené pláty na trubce Ø48,3, kulatá základová deska, kříž pod deskou | tvar `srT`, velikost `srA`, mezera `srG`, pootočení `srR` |
| Krystal | KY | příhradová noha z koulí a tenkých jeklů | viz `galerie/krystal.js` |
| Paprsky | PR | náboj z trubky, paprsky z kulatiny k prstencům | viz `galerie/paprsky.js` |
| Origami | OG | nohy z trojúhelníkových plechů, zúžený pas, plotna na zemi | štíhlost `ogW`, plech `ogT`, natočení `ogV` |

Dřívější modely PZ2 (zámky + příčné pásoviny) a PZ3 (spojovák + šikmé pásoviny) se u starých poptávek převedou automaticky.

Rozteč patek a odsazení noh se dopočítá z rozměru stolu a profilu jeklu. Audit zatím ukazuje nízkou stabilitu proti převržení na rozích obdélníkové desky (patky tvoří v půdorysu kosočtverec) – proto poptávku na stránce Umělecké neblokuje.

### Kontrola zábradlí (Node.js 18+)
```bash
node tests/kontrola-zabradli.js -v
```
Vzor akce 01 (rám proti kusovníku vzoru) a akce 02 (pole, kotvy, vložky, madla proti `railing_b.py`), pak všechny typy × tvary × kotvení × strany a rám × špruše × spoj × přesahy: uzavřená tělesa, platný STEP dílů i sestavy, zámky jen v rovné části stěny rámu, počty drážek a zámečků podle spoje, zámeček přesně na tloušťku stěny. Trvá ~3 min.

Pravidla v `zabradli-core.js` (společná pro oba typy, funkce `barSet` a `jointInfo`): spoj špruše s rámem se řídí šířkou špruše proti rovné části stěny rámu (šířka − 2 × 2,4 t):
- **vejde se** (špruše + 2× vůle 0,5 ≤ rovná část) → drážka v rámu, špruše projde; s přesahem jde skrz rám **jedním kusem** (drážky v obou stěnách),
- **široká jako rám** (do šířky rámu) → **na tupo** (řez na pile), nebo za příplatek **zámečky**: konec špruše zúžený na zámeček, který projde stěnou a lícuje s jejím vnitřkem (nevyčnívá),
- **širší než rám** → vždy zámečky.

U spoje na tupo / se zámečky je přesah **samostatný kus** (se zámečky má spodní rám drážky z obou stran). Přesah nahoru jen bez dřevěného madla, dolů jen při kotvení z boku (jinak je spodní rám u podlahy). Příplatek za zámeček na špruši je v Dílna → Ceník (`zamekSpruse`, Kč/ks, zatím orientačně). Zinkovací otvory se nepřidávají. Patky shora i sloupky přes čelo jen se sloupky. **Vlastní úhel rohu** (rychlý režim i stavba): vnitřní úhel 60–179° (změna směru max. ±120°, ostřejší roh by dal pokosy přes 60°). Krajní špruše se od rohu odsadí podle úhlu a šířky špruše (c ≥ š/2·cotg α + t/2), aby se v rohu nesrazily – test kontroluje překryv svislých dílů v půdorysu. Skripty se načítají s `?v=verze` a stránka zábradlí hlásí, když se načte jádro jiné verze (stará mezipaměť) – při změně jádra zvedni verzi v `zabradli-core.js` i v HTML. Se sloupky jen čtvercový jekl (sloupek z 40×20 je napříč slabý). Interně je „se sloupky“ = typ A (port railing.py), „bez sloupků“ = typ B (railing_b.py) – kvůli uloženým poptávkám.

**Řezný plán** (`cutPlan` v `zabradli-core.js`, PDF v ZIPu): kusy jeklu a pásoviny na tyče od nejdelšího (první vhodná tyč), stejné tyče sloučené, nahoře co objednat. Délka kusu = nejdelší hrana (pokos celý, kusy se nezaklesávají – na straně jistoty). Délka tyče, prořez pily, řez K2 a nevyužitelný konec v upínači K2 (výchozí 6000 / 3 / 1 / 120 mm, odhad) nastavuje Dílna → Ceník. Cena zatím počítá materiál z kg, ne z počtu tyčí.

**Kotvy:** meze `kotvaMax` / `kotvaDop` (mezera mezi kotvami) a `kotvaKonecMax` / `kotvaKonecDop` (přesah konce za krajní kotvu) jsou v Dílna → Ceník. Výchozí 1500 / 1200 / 600 / 400 mm jsou **odhad, ne statický výpočet** – dílna je musí nastavit. Mezera přes půdorysný roh se hlídá jen proti maximu (roh je ztužený). Každé pole (bez sloupků) musí mít aspoň jednu kotvu. Výjimka s podpisem odpovědné osoby zatím není. Ceník zábradlí je zatím orientační.

**Způsoby kotvení:**
- **Shora (patky)** – patka 100×120×8 pod sloupkem. Na schodišti je spodní rám 40 mm nad čarou hran stupňů, sloupky jdou doprostřed stupňů (podle počtu schodů – v rychlém režimu ho zákazník musí zadat, jinak nejde poptat) a pod rámem mají nožku k patce. Na hraně podesty / zlomu je nožka s patkou 60 mm vedle na rovné straně (pod rovným rámem), na konci schodiště patka 160 mm na stranu, kde je podlaha ve stejné výšce – kotva je 60 mm od hrany.
- **Sloupky přes čelo** – spodní rám na čáře podlahy, pod každým sloupkem nožka a na jejím boku plotna 120×100×10 do čela desky (horní hrana 25 mm pod podlahou, na schodišti pod nejnižším stupněm v délce plotny). Jen bez zateplení. Rohy a zlomy se z boku kotvit nedají, proto je u každého kotevní sloupek 450 mm od rohu (`CELO_CORNER`).
- **Konec ke zdi** – na koncovém sloupku 2 plotny 120×100×10 (u horního a spodního rámu), mezera ke zdi 20 mm = plotna + 10 mm podložka / vyrovnání. Kotvy do zdi mají vlastní podklad (zdivo / beton) a cenu; konec u zdi se v kontrole kotev počítá jako ukotvený. Ve stavbě jde jen u konce „u zdi“.
- **Tepelně oddělující podložka** 10 mm pod plotny na čele a na zdi (ramena z boku, přes čelo, ke zdi). Rameno se o ni zkrátí. Cena `podlozka` v Dílna → Ceník (orientačně).

### Nastavení, normy a blokování poptávky (audit)

Kontrolu pokrývá `node tests/kontrola-nastaveni.js` (krajní hodnoty, staré konfigurace bez nových polí, `DEFAULT_CFG` a presety). Všechny normové a statické hodnoty jsou **orientační posouzení** – zdroj je v komentáři v kódu a má je **potvrdit statik**; texty pro zákazníka říkají „orientační posouzení“, ne „splňuje normu“. Meze, které rozhoduje dílna, jsou v Dílna → Ceník (a `rates0` je hlídá; formulář ceníku odmítne záporné a nesmyslné hodnoty a nulovou sazbu materiálu / svaru).

**Zábradlí** (`zabradli-core.js`, verze jádra `20261110a`):
- **Kde zábradlí bude** (rodinný dům / byt – výchozí, bytový dům, veřejný prostor, prostor s dětmi) a **hloubka volného prostoru pod zábradlím** (do 3 m / do 12 m – výchozí / do 30 m / nad 30 m) v kroku s výškou. Nejnižší výška podle ČSN 74 3305: 900 / 1000 / 1100 / 1200 mm (`vyskaDo3` … `vyskaNad30` v ceníku); pod ní je to chyba (`bad`). Posuvník výšky 900–1300 mm; změna hloubky výšku sama zvedne a řekne to. Stará poptávka bez hloubky a s výškou 900–990 mm dostane „do 3 m“ (zpětně se nezablokuje).
- **Světlá mezera výplně**: 120 mm (`mezeraMax`), v prostoru s dětmi 80 mm (`mezeraDeti`); nad limit = chyba pro všechny výplně (špruše typ A i B, geometrický motiv, laserový motiv abstraktní i Příroda), 110 mm (`mezeraVarovani`) zůstává jen varování. V prostoru s dětmi se rozteč špruší dopočítá z limitu s rezervou 5 mm (`mezeraRezerva`), laserový a geometrický motiv dostanou upozornění na šplhání (otvory nad 80 mm = chyba), přesah špruší nahoru je chyba. Rozteč geometrického motivu je omezená na 130 + limit mezery (250 / 210 mm).
- **Mezera u podlahy** (patky 8 mm, na schodišti 40 mm nad čarou hran stupňů, geometrický motiv 90 mm) hlídá stejný limit; trojúhelník nad stupněm na schodišti je jen informace pro dílnu.
- **Orientační posudek sloupku** (jen se sloupky): konzola výšky zábradlí, zatížení madla `zatizeniDum` 0,5 / `zatizeniVerejny` 1,0 kN/m (ČSN EN 1991-1-1 NA), součinitel 1,5, S235 (fyd 235 MPa), skutečná největší rozteč z layoutu, Wpl čtvercového jeklu, průhyb v úrovni madla proti `pruhybSloupekMax` (30 mm). Využití nad 100 % = chyba s radou, 80–100 % = varování, zákazník vidí jednu řádku s procenty, dílna rozepsaný výpočet. K dispozici jsou jekly 40×40×3, 50×50×3 a 60×60×3 (zámky a drážky prošly `kontrola-zabradli.js`). Bez sloupků a u geometrického motivu jen informace, že únosnost ověří dílna.
- **Přesah špruší nahoru** nejvýš 100 mm (dolů 400), upozornění na zaoblené konce, u dětí chyba. **Sklon** nad 38° varuje (běžná schodiště 25–38°). **Rám delší než tyč** (`tycDelka` − `zbytekK2`) je chyba s radou rozdělit zábradlí.
- **Povrch**: umístění venku / uvnitř (prášek bez zinku venku varuje) a odstín RAL (7016, 9005, 9016, 9006, 7035, 8017, 6005, 3000 nebo „jiný“ se čtyřmístným číslem) – promítá se do popisu poptávky, kusovníku v dílně a barvy 3D náhledu.
- **Staré poptávky**: konfigurace ze stránky nese `cfgVer: 2` a platí pro ni nové limity (přesah nahoru 100 mm, rozteč geometrického motivu). Poptávky bez `cfgVer` (přijaté před touto verzí) se v dílně neořezávají – rozměry zůstanou, jak je zákazník objednal, a analýza k nim přidá varování „Starší poptávka…“.
- **Bez kotev** – poptávkový formulář vyžaduje zaškrtnutí „Beru na vědomí, že kotvení a jeho únosnost zajišťuji sám“ (v poptávce je `kotveniSam`).

**Podnože a Umělecké** (`core.js`): poptávku blokuje `Podnoze.blockReasons(A)` – některá kontrola nosnosti v červeném, díly se protínají nebo jsou delší než tyč (`audit.fab`), pohyblivá konstrukce (`audit.singular`), podnož vyčnívá zpod desky (`ohWarn`) a nedokončený jiný RAL; stejně na `index.html` i `vyvoj.html`, důvod se píše pod tlačítko. Výjimka: u Pohozence (PZ) se stabilita neblokuje. Modely mají nejmenší rozměr (`MODELS[].min`: Rám v rámu, Most, Okno, Blesk – posuvníky se podle modelu, jeklu a tvaru desky omezí) a C-rám největší 1000 × 600 × 750 mm (při přepnutí se rozměry přizpůsobí a stránka to napíše). Jekl 20×20 se zneaktivní nad 1000 mm délky nebo 800 mm výšky. **Pod nohy**: nic / plastové kluzáky / rektifikační nožky M8 (od jeklu 30×30; mění výšku o cca 10–25 mm) – jen položka v kusovníku (počet dosedacích bodů z modelu, aspoň 4) a cena z ceníku (`kluzak`, `rektifikace`), geometrie se nemění. Povrch „Jiný RAL“.

**Stolečky a Ostatní**: u stolečků blokuje poptávku vše, co jde proti výrobě (`build().block`: hroty se potkají, články se nevejdou, zámeček nejde vyříznout, plotna je malá, plech vyčuhuje, vruty / vložky nesedí na desku či plech), a nedokončený jiný RAL; ceník se hlídá stejnými mezemi jako u podnoží. Zástěny, ptáci a jeleni: nejvýš 99 ks na poptávku, rozměr zástěny 300–3000 mm, záporné a nesmyslné sazby ceníku se ignorují.

## Ostatní (zástěny, ptačí věšáky)

Záložka **Ostatní** (`ostatni.html`, dřív `zasteny.html` – ten jen přesměrovává) je místo pro výrobky v **pevných variantách**: zákazník nevybírá rozměr, jen variantu, povrch a počet kusů. Nahoře je přepínač výrobků, odkaz `ostatni.html#ptak` otevře rovnou ptačí věšák, `ostatni.html#stena` rozložení ptáků na stěně. Poptávky jdou do stejného seznamu `poptavky/{uid}.items` jako ostatní výrobky.

**Zástěna Motýli** – jediná varianta **800 × 2000 mm** (rám z jeklu 40 × 40, výplň plech 2 mm, dvě patky). Výrobní reference (FreeCAD, STEP, DXF, kusovník) jsou v `assets/zasteny/motyli_800x2000/`. Poptávka je `product: "zastena"`, dílna ji zpracuje v Dílna → **Ostatní – zástěny**. Jádro `zasteny-core.js` zůstává beze změny a umí i jiné rozměry, ale stránka je nenabízí.

**Ptačí věšák** – silueta vlaštovky z plechu S235 4 mm, velikost pevně **160 mm**, jazýček 22 mm se ohne do háčku (2 ohyby 90°). Zákazník vybírá **pózu** (vzlet, mávnutí, plachtění, klouzání), povrch a počet kusů. Poptávka je `product: "ptak"`, dílna ji zpracuje v Dílna → **Ostatní – věšáky**.
- `ptaci-core.js` – pózy, validace, cena. Rozvin, hmotnost a délka řezu jsou ze skutečného běhu FreeCADu (`assets/ptaci/souhrn.json`; test hlídá, že se shodují).
- `ptaci-viewer.js` + `assets/ptaci/artwork.js` – 3D náhled (plech + ohnutý háček + zeď). `artwork.js` se generuje z `nastroje/ptaci/ptaci.json`.
- `assets/ptaci/` – **výrobní soubory**: `ptak_<póza>_rozvin.dxf` (rozvin pro laser, vrstvy OBRYS/OTVORY/OHYB/POPIS, mm), `ptak_<póza>.step` (hotový ohnutý model) a `souhrn.json` (kontrola FreeCADu: 1 těleso, objem, hmotnost, rozvin, délka řezu). Dílna je má ke stažení v záložce Ostatní – věšáky.
- `nastroje/ptaci/` – zdrojové skripty (`ptaci.py` tvary, `ptaci_fc.py` + `vesak_lib.py` FreeCAD → DXF rozvin a STEP, `nahled.py`; cesty ve skriptech jsou na `/home/arkeas/...`).
- Cena (orientačně, stejný ceník `nastaveni/cenik` jako zástěna): materiál + 5 průstřelů pálení + 2 ohyby + povrch + příprava zakázky **rozpočítaná na kusy**, marže, DPH 21 %. **Sazba za ohyb (`ohyb`, výchozí 30 Kč) v ceníku zatím není** – je to odhad v `ptaci-core.js`.
- Nová velikost nebo póza: upravit `P.span` / `POSES` v `nastroje/ptaci/ptaci.py`, přegenerovat `ptaci.json` a `assets/ptaci/artwork.js`, a doplnit hodnoty (rozvin, kg, délka řezu) do `POSES` v `ptaci-core.js` z nového běhu FreeCADu.

**Věšák Jelen** (`ostatni.html#jelen`) – hlava jelena s parohy, plech S235 3 mm, pevně **700 × 402 mm**, 1,45 kg, **8 háčků** (16 ohybů 90°, vystupují 30 mm), 3 otvory Ø5,5 se zahloubením Ø11. Jediná varianta; zákazník volí povrch a počet kusů. Poptávka je `product: "jelen"`, dílna ji vidí v Dílna → Ostatní – věšáky.
- `jelen-core.js` – parametry (hodnoty ze `assets/jelen/souhrn.json`, test hlídá shodu), validace, cena (20 průstřelů pálení = obrys + 3 otvory + 16 drážek, 16 ohybů; stejný ceník jako ptáci, sazba `ohyb` je odhad 30 Kč).
- `jelen-view.js` + `assets/jelen/artwork.js` – **kreslený náhled z DXF** (ne 3D): pohled zepředu po ohnutí (proužky pod prvním ohybem zmizí, žlutě jsou háčky) a rozvin. `artwork.js` je zjednodušený obrys z `jelen_rozvin.dxf`.
- `assets/jelen/` – `jelen_rozvin.dxf`, `jelen.step`, `souhrn.json`; skripty generátoru jelena v repu zatím nejsou.

**Věšák Jelen velký** (`ostatni.html#jelen-velky`) – větší a detailnější hlava jelena (víc výsad, prokreslené oči, uši, nos, srst), pevně **1200 × 744 mm**, **10 háčků** z jazyků 20 × ~40 mm, 23 kontur (obrys + 22 výřezů), délka řezu 15,7 m. Poptávka je `product: "jelenvelky"`, dílna ji vidí v Dílna → Ostatní – věšáky.
- Zdroj je jen **pálicí DXF** `assets/jelen-velky/jelen_velky_1200_paleni.dxf` (vrstva REZ). **Chybí v něm otvory na uchycení na zeď a ohybové čáry** – doplnit před pálením. Tloušťka 3 mm (→ 4,37 kg) a 2 ohyby na háček (20 ohybů) jsou předpoklad podle malého Jelena.
- `nastroje/jelen_velky.py` z DXF spočítá `souhrn.json` (rozměr, plocha, kg, délka řezu, háčky) a `artwork.js` pro náhled; `jelen-velky-core.js` (SPEC, cena – test hlídá shodu se souhrnem), `jelen-velky-view.js` (SVG náhled zepředu / rozvin). STEP zatím není.

**Rozložení na stěně** (`ostatni.html#stena`, `ptaci-stena.js`) – zákazník zadá rozměr stěny (výchozí 1000 × 700 mm, 300–6000 × 300–4000), přidává ptáky (každý může mít jinou pózu a povrch, nejvýše 40 kusů), přetahuje je myší / prstem nebo šipkami a vidí je ve skutečném měřítku na stěně zvolené barvy. „Ukázka: 4 různí ptáci“ a „Rozmístit rovnoměrně“ je rozloží automaticky.
- Poloha kusu je **kotvící bod** (horní střed jazýčku, kde je věšák přišroubovaný) v mm od levého a spodního okraje stěny. Kolize se počítají z konvexních obrysů dílů siluety a rovné části jazýčku: odstup < 15 mm je varování (oranžově), překryv nebo kus mimo stěnu (okraj 20 mm) poptávku zablokuje (červeně). Háček vystupuje 45 mm ze stěny, v pohledu zepředu se nekreslí.
- Cena: všechny kusy v poptávce sdílejí jednu přípravu zakázky (600 Kč se dělí mezi všechny kusy), takže 4 různí ptáci vychází levněji na kus než 4× samostatně. Jeden kus na stěně stojí přesně jako jeden kus v konfigurátoru.
- Poptávka je dál `product: "ptak"` (ID s předponou `A`), v `config` je `layout: { wall: { w, h }, pieces: [{ pose, finish, x, y }] }` a `qty`. Dílna v detailu vidí rozpis kusů podle pózy a seznam souřadnic pro montáž; souřadnice jsou návrh zákazníka a ověřují se na místě.
- Zrcadlově obrácený pták zatím není (potřeboval by zrcadlený DXF/STEP).

Testy: `node tests/kontrola-zasteny.js`, `node tests/kontrola-ptaci.js`. Náhledy nepotvrzují stabilitu, kotvení ani zatížení.
