# Galerie uměleckých podnoží – zadání pro modely

Repo: `~/Desktop/Konfigurator/arkeas93`, větev `umelecke-galerie`. Náčrty návrhů: `docs/navrhy-umelecke-podnoze.html`.
Každý model je jeden soubor `galerie/<jmeno>.js`, vzor je **`galerie/harfa.js`** (přečti ho celý jako první).
Neměň `vyvoj.js`, `core.js`, `gen.js` ani HTML. Když ti v pomocných funkcích něco chybí, napiš si to ve svém souboru.

## Rámec (vyvoj.js → `Vyvoj.ext.art`)
- `A.register(def)`: `id` (2 písmena), `lab`, `desc` (1 věta pro zákazníka), `icon` (SVG path ve 64×48, jen čáry M/L/H/V/Z),
  `keys` (všechny klíče cfg modelu), `normalize(c, o, H)` (z `c` doplní `o[klíč]` přes `H.pick`, klidně uprav i `o.L/o.W/o.H` meze),
  `opts(cfg, H)` → `[{ key, lab, items: [[hodnota, popis]] }]` (volby v Kroku 1), `sub(cfg)` (krátký popis profilu),
  `describe(cfg, H)` (končí `', ' + H.descTail(cfg)`), `build(cfg, H)` → `H.finish(cfg, acc, G)`, `audit(cfg, B, H)` → `H.artAudit(...)`,
  `noSize: true`, pokud model nepoužívá jekl z Kroku 3 (`cfg.size` 30/40/50, `cfg.t`).
- Souřadnice mm, Z nahoru, X délka stolu, Y hloubka, střed stolu v počátku. Spodní plocha desky `Ht = cfg.H - cfg.td`. `[DL, DW] = H.deskDims(cfg)`, `cfg.shape` ('rect','round','stadium','oval','circle').
- `H.rtube(F, T, a, b, t, cuts, side)` jekl a×b×t mezi body (t = 0 plný), `H.rbar(F, T, d, t, cuts, n)` kulatina/trubka.
  `cuts` = ořezové roviny `{p, n}` (ponechá n·(x−p) ≤ 0); **první dvě jsou konce dílu** (z nich se počítá úhel řezu do kusovníku).
  `H.zCut(z, keepAbove)`, `H.cutsOf(F, T)` kolmé konce, `H.half(p, n)`. Vrací `{ m, sol (CSG), cutTxt }`; díl = `H.tubePart(název, profil, r, feat)` do `acc.parts`.
- Plechy: `H.plate3(název, pts3 konvexní rovinný obrys, t, { dirSign, holes:[[x,y,z,r]], inner: konvexní výřez, cuts, paint })` → `{ solid, box, plate }`,
  `H.plateXY(název, poly2, z0, t, { holes:[[x,y,r]], inner })`. Do `acc.plateBoxes` dej `box`, do `acc.plates` `plate` (DXF pro C2; shodné se v kusovníku sloučí).
- Uchycení desky (povinné, Krok 7): buď `H.deskBar(acc, cfg, [x,y], [dx,dy], L, w, název)` (pásovina 5 mm pod deskou s otvory), nebo
  `H.railMount(acc, cfg, sol, [x,y], [dx,dy], L, w, stěna, výška, název)` (otvory v horní stěně jeklu, který leží pod deskou – viz Harfa),
  nebo vlastní plán `{ c, d, L, w, t, holes, spots, pts, mount }` do `acc.bars` (formát jako `barPlan` ve vyvoj.js).
- Nakupované díly: tělesa do `acc.hwBodies`, položky `{ name, q }` do `acc.hw`, cena navíc do `acc.extraCost` (Kč). Počet svarů `acc.weldJoints`. Upozornění pro zákazníka `acc.notes`.
- `H.finish(cfg, acc, G)` – `G` = tvoje rozměry pro audit. `H.artAudit(cfg, B, { feet: [[x,y]…] body na zemi, pt: [MPa, popis], weld: [MPa, popis], cap: [kg, popis], sway: [mm, popis, N], extra?: [check] })`.
  `H.secRect(a,b,t)`, `H.secRound(d,t)` → `{A, I, W}`; `H.SIG_ALLOW` 157, `H.WELD_ALLOW` 180, `H.E`. Výpočty zjednodušené, ale fyzikálně rozumné a na straně bezpečnosti.

## Pravidla výroby a kvality
- Tělesa se **nesmí překrývat** (svar = dotyk ploch). Konce dílů zařízni rovinami k sousednímu dílu nebo k podlaze/desce.
- Nic nesmí vyčnívat zpod desky (okraj ≥ 20 mm), podnož musí stát stabilně (`stab` ≥ 1,5 pro výchozí rozměry).
- Jekly a trubky řeže **K2** (Bodor, trubkový laser), plechy **C2** (laser na plech). Délka dílu ≤ 6 400 mm.
- Výkon: jeden `build` výchozí konfigurace **pod 3 s** v Node (BSP CSG je pomalé – málo booleovských operací na díl, jednoduchá tělesa, nepoužívej sjednocení zbytečně).
- Rozumné výchozí hodnoty pro stůl 1600 × 800 × 750 (deska 40 mm), musí fungovat i pro 900–2400 × 600–1100 a výšky 550–1100 (konferenční modely 380–600).
- Texty česky, krátce, bez pomlček jako vsuvek. Komentář na začátku souboru: co model je a co znamenají klíče cfg (jako Harfa).

## Kontrola
```bash
cd ~/Desktop/Konfigurator/arkeas93
M=HF node /tmp/claude-1000/s/807260244578/scratchpad/t.js $PWD galerie/harfa.js
M=HF C='{"L":2200,"W":1000,"H":760}' node /tmp/claude-1000/s/807260244578/scratchpad/t.js $PWD galerie/harfa.js
```
Musí vypsat `OK` (STEP dílů platný, tělesa uzavřená, shodné kusy shodné), rozumnou cenu, hmotnost, nosnost a rozměry (`oh` = přesahy desky > 0).
Vyzkoušej všechny volby `opts` a 3–4 velikosti stolu. Pokud máš možnost, ověř i překryvy těles (např. objem sjednocení vs. součet objemů na pár dvojic).

## Modely

### MK Mikado (`galerie/mikado.js`)
Na každém konci stolu shluk „rozházených“ jeklů cfg.size×cfg.size×cfg.t. Tyčky leží ve **vrstvách** – svislých rovinách x = konst. (3 vrstvy na konec, sousední vrstvy se dotýkají plochou, tj. rozteč vrstev = s). Každá tyčka jde z podlahy (vodorovný řez z = 0) ke spodku desky (řez z = Ht), v rovině své vrstvy šikmo v Y (sklon 15–40° od svislice, různé směry). Každá tyčka se musí v průmětu YZ **křížit** aspoň s jednou tyčkou sousední vrstvy (tam je svar). Rozmístění generuje seedovaný náhod (`cfg.mkV` varianta 1–6) s kontrolou: patky v rozsahu desky, tyčky se ve vlastní vrstvě nepřekrývají (min. vůle 10 mm), každá má křížení. `cfg.mkN` počet tyček na konec (5 / 7 / 9). Nahoře na každém konci jeden jekl napříč (y) přes všechny vrstvy jako nosič desky přes `H.railMount` – tyčky končí pod ním (řez z = Ht − s). Konce spojí podélná spojka pod deskou (jako Harfa), musí dosednout na nosiče. Audit: tyčky jako šikmé sloupy, sway podle počtu tyček a sklonu (šikmé tyčky v rovině YZ jsou ztužení), převržení z patek.

### KY Krystal (`galerie/krystal.js`)
Na každém konci prostorová příhradová „krystalová“ noha: uzly = ocelové koule (nakupované, Ø `cfg.krK` 40/50/60, těleso jako mnohostěn do `hwBodies`), hrany = jekl `cfg.krJ` (20×20×2 / 25×25×2 / 30×30×2). Uzly: 3 dole (střed koule z = R, trojúhelník v půdorysu), 3–4 uprostřed (z ≈ 35–60 % výšky, vyosené ven/dovnitř, aby to vypadalo jako krystal), 3 nahoře (středy z = Ht − cfg.barT − R). Hrany = hrany **konvexního obalu** uzlů (spočítej 3D konvexní obal hrubou silou, koplanární stěny řeš tak, aby nevznikaly duplicitní úhlopříčky). Jekl končí kolmým řezem ve vzdálenosti R od středu koule (dotýká se koule, nepřekrývá se). Variantu tvaru vybírá `cfg.krV` 1–4 (seedované posuny uzlů). Na horních uzlech pásovina pod deskou přes `H.deskBar` (napříč, zakryje horní koule). Konce stolu spojí podélná tyč pod deskou mezi horními pásovinami nebo koulemi (bez překryvu). Audit: tyče v tlaku – Euler vzpěr nejdelší tyče při síle odvozené z 1000 N do horního uzlu, sway příhrady malý (tuhá příhrada), převržení ze spodních koulí.

### VR Vrstevnice (`galerie/vrstevnice.js`)
Na každém konci sloup z vodorovných plechů (C2) tloušťky `cfg.vrT` (8 / 10 / 12) s mezerou `cfg.vrG` (10 / 20 / 30), skládaný na 4 závitových tyčích (M12 nebo M16 podle výšky) s distančními trubkami mezi pláty (nakupované + řezané, do `hw` a `hwBodies`) a maticemi nahoře a dole. Pláty jsou obdélníky hloubky (v X) `cfg.vrD` (200 / 250 / 300) a šířky (v Y) podle profilu `cfg.vrP`: 'hodiny' (přesýpací hodiny – široké dole a nahoře), 'vlna' (sinus), 'kuzel' (rozšiřuje se k desce), 'sloup' (stejné). Otvory pro tyče ve všech plátech na stejném místě (uvnitř nejužšího plátu, okraj ≥ 25 mm). Spodní plát leží na zemi, horní plát nese desku – na něm otvory pro uchycení (vlastní plán do `acc.bars` nebo `H.deskBar` jako horní plát). Shodné pláty se v kusovníku sloučí, různé šířky jsou různé pozice. Audit: sloup jako konzola z tyčí + distančních trubek (sway), stabilita z půdorysu spodního plátu, nosnost z tlaku v tyčích/trubkách.

### SR Šroubovice (`galerie/sroubovice.js`) – hlavně kulatý a čtvercový stůl
Středový sloup: středová trubka Ø 48,3×4 (K2) od základny k horní desce, na ní navlečeno N plátů (C2, plech 10 mm) tvaru `cfg.srT` ('ctverec', 'sestiuhelnik', 'trojuhelnik') o velikosti `cfg.srA` (140 / 180 / 220 mm), mezi pláty mezera `cfg.srG` (10 / 20 mm), každý plát pootočený o `cfg.srR` (2 / 3 / 4 / 5°) proti předchozímu. Pláty mají otvor Ø 49 a jsou přivařené na trubku. Dole kruhová základová deska (C2, 15 mm, mnohoúhelník 48 vrcholů, Ø podle desky stolu ≥ 0,55 × menší rozměr desky, max 800), nahoře nosná plotna X (`H.ext`? ne – vytvoř tvar kříže jako `plotnaX` ve vyvoj.js nebo 2 pásoviny přes `H.deskBar`), aby šla deska přišroubovat. Shodné pláty jsou jedna pozice v kusovníku (otočení je jen při svařování – do `acc.notes` nebo `feat` uveď úhel). Audit: trubka + pláty jako konzola (sway, napětí při 400 N na okraji desky), převržení přes kružnici základny (feet = body kružnice), u obdélníkové desky delší než 1200 mm upozornit.

### OG Origami (`galerie/origami.js`)
Na každém konci noha jako lomená skořepina z trojúhelníkových plechů (C2, tloušťka `cfg.ogT` 3 / 4 / 5). Tři vodorovné „prstence“ po 4 bodech: spodní (malý, z = 0), pás (z ≈ 45 % výšky, pootočený o 45°, velikost podle `cfg.ogW` štíhlost 'stihla' / 'stredni' / 'plna'), horní (velký, z = Ht − cfg.barT). Mezi prstenci pásy trojúhelníků (antihranol), každý trojúhelník = plech `H.plate3` tloušťky t dovnitř, hrany zařízni rovinou půlící úhel se sousední stěnou (`cuts`), aby se plechy nepřekrývaly a dosedly na sebe. Spodní prstenec zavírá plech na zemi, horní nosná pásovina/plech pod deskou přes `H.deskBar` (otvory pro uchycení). `cfg.ogV` varianta natočení (1–3). V DXF každý trojúhelník jako obrys (shodné se sloučí). Audit: uzavřený tenkostěnný průřez v pase (I z obvodu × t), sway, převržení ze spodního prstence.

### TG Tensegrita (`galerie/tensegrita.js`) – konferenční / odkládací stolek
Dvě nezávislé ocelové části, které se nedotýkají: **spodní** = obdélníkový rám na zemi z jeklu s×s (pokosy 45°) + sloupek u jednoho konce + vodorovné rameno ke středu; **horní** = obdélníkový rám pod deskou (nese desku přes `H.railMount`) + sloupek dolů u druhého konce + rameno ke středu. Rameno spodní části je výš než rameno horní části o délku středového lanka `cfg.tgG` (120 / 160 / 200 mm), konce ramen jsou nad sebou ve středu stolu. Středové lanko svislé mezi konci ramen, 4 krajní lanka svislá v rozích mezi rámy (nerez Ø4, `hwBodies` jako tenké válce, do `hw` lanko v metrech, napínáky M5 a koncovky; `extraCost`). Výška stolu omez na 380–600 mm (normalize), délka 700–1400, hloubka 400–800. Mezi sloupky a rameny pokosy, žádné překryvy. Audit: síla ve středovém lanku = tíha desky + 1000 N, únosnost lanka Ø4 ~ 9 kN / 5; ohyb ramen jako konzol (pt), ohyb sloupku; sway omezený krajními lanky (zjednodušeně); převržení ze spodního rámu. Upozornění: lanka se musí napnout, model je odkládací/konferenční.

### SV Strom z větví (`galerie/strom.js`)
Kmen z jeklu `cfg.stK` (60×60×3 / 80×80×3 / 100×100×4) od základny k uzlu, z uzlu větve z jeklu cfg.size, ve 2. patře (`cfg.stP` 1 nebo 2 patra) se každá větev dělí na dvě tenčí (size − 10, min 20). Uzly = vodorovné plechy 10 mm (C2), na které větve dosedají vodorovným řezem (žádné složité průniky): kmen končí pod uzlem 1, větve začínají na uzlu 1 a končí pod uzlem 2 atd. Konce větví končí pod deskou (řez z = Ht − barT) a nesou malé plotny/pásoviny přes `H.deskBar`. `cfg.stL` rozvětvení: 'rovina' (větve v rovině XZ podél stolu, pro obdélník), 'kriz' (4 větve do kříže, pro kulatý/čtvercový). Základna: kříž ze 2 jeklů na zemi (dlouhý podél X, kratší podél Y, nebo 4 ramena u 'kriz'), kmen na nich dosedne na základový plech. Plechy uzlů musí zakrýt otisky jeklů + 10 mm. Audit: kmen jako konzola (sway, napětí od 400 N do boku i od 1000 N na krajní větev – moment), větve v ohybu, převržení z konců základny.

### PR Paprsky (`galerie/paprsky.js`) – kulatý stůl (u obdélníku elipsa podle desky)
Uprostřed náboj z trubky (K2) Ø `cfg.prH` (114,3×5 / 139,7×5 / 168,3×6), výška 160 mm ve výšce ~35 % Ht. Horní paprsky (kulatina Ø `cfg.prD` 16 / 20) z pláště náboje šikmo nahoru k prstenci pod deskou, dolní paprsky z pláště náboje šikmo dolů k prstenci na zemi. Počet paprsků `cfg.prN` (8 / 12 / 16 nahoře, dole polovina, pootočené o půl rozteče). Prstence = mezikruží z plechu (C2, horní 8 mm šířka 50, spodní 10 mm šířka 60) – mezikruží není konvexní: poskládej je ze segmentů (např. N lichoběžníků, které na sebe dosednou) nebo použij `inner` výřez v `plate3` (vnější i vnitřní mnohoúhelník konvexní – to funguje). Paprsek u náboje kolmý řez dotykem pláště (nebo řez rovinou tečnou k plášti), u prstence vodorovný řez na jeho plochu. Horní prstenec nese desku – otvory pro uchycení jako vlastní plán do `acc.bars` (pozice po obvodu). Audit: paprsky v tlaku (vzpěr), prstenec v ohybu mezi paprsky, převržení přes spodní prstenec.
