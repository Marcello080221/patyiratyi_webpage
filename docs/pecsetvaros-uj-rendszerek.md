# Pecsétváros · 2026. december 14.

## Hol található az új tartalom?

| Helyszín | Feltétel | Működés |
|---|---|---|
| Fegyverbolt, Műhely | 5. szint | A viselt tárgy háromszor fejleszthető. A díj 75, 150 és 225 arany. Fegyveren +2 támadást, más tárgyon +2 védelmet ad fokozatonként. |
| Pecsétpince, Lezárt levéltár | 10 teljesített pinceemelet | Négy új őr, közös egyórás várakozás. A negyedik terem jutalma a levéltáros palástja. Tele táskánál a tárgy a jutalomládába kerül. |
| Istálló | 50, 100 vagy 300 arany | A 14 napos bérlet 10, 25 vagy 40 százalékkal rövidíti az új utak pihenőjét. A korábbi bérlet postakancának számít. |
| Erőd | 25. szint | Egyszerre egy munkát lehet indítani. Az építési idő a jelenlegi szint ötszöröse percben. Az egész órás termelés a befejezésig a régi szinttel számol. |
| Toronyfészek | 75. szint és egy etetés | A griff naponta egyszer 100 aranyat és szintenként további 5 aranyat hoz. |
| Kártyaszoba | Naponta | Egy ingyenes pörgetés. A szerver vagy a helyi motor menti a kiválasztott mezőt és a jóváírást. |
| Bánya | Szombat és vasárnap | A kő esélye 60 helyett 80 százalék. A napváltást Budapest ideje határozza meg. |
| Aréna | Liga, majd önkéntes céhválasztás | Három előre megadott céh. A választás végleges. A mindenkori első 50 játékos havi pontjai számítanak. A teljes ligapont megmarad hónapváltáskor. |

## A harcmotor szabályai

Mindkét oldal állapota a kör elején frissül. A kezdő fél állapota készül el először. A segítő a gazdája után támad, ha még él az ellenfél. A mágus átjut a blokkon, a kitérésen és a páncélon. Az állás sebzéscsökkentése továbbra is számít. A visszajátszás a mentett eseményeket olvassa.

| Kaszt | Szabály | Korábbi győzelmi arány | Új arány |
|---|---|---:|---:|
| Paladin | Alapállásban 14% védelem. Védőállásban 20% sebzéscsökkentés mindkét irányban, 20% blokkesély, sikeres blokknál legfeljebb 5% gyógyulás. Támadóállásban +20% sebzés. | 57,5% | 54,7% |
| Bárd | Háromkörönként egyszer sorsol 15, 25 vagy 35% erősítést. A harmadik körben szünetel. | 47,2% | 49,0% |
| Druida | 12% kitérés után a következő saját ütés 25%-kal erősebb. Minden harmadik körben 10% gyógyulás és saslecsapás. | 54,0% | 48,2% |
| Nekromanta | Két körig segít a csontőr, a kopó vagy a gólem, majd egy kör szünet következik. A saját találat a tényleges sebzés 12%-át gyógyítja. | 34,2% | 47,6% |

A `node scripts/blade-balance.mjs` szabályváltozatonként és kasztonként 28 800 párbajt futtat az 1–100. szinteken, mindkét kezdési sorrendben, azonos alapértékekkel. Az eredmény a mechanikák összehasonlítására alkalmas. A tényleges felszerelések és a játékosok tulajdonságai eltérhetnek.

## Külön döntést igénylő ötletek

Ezek tervezett belépési feltételek és szerepek. A játékban még nem aktívak.

| Ötlet | Javasolt feltétel és szerep |
|---|---|
| Pecséttörő boszorkány | 15. szint és öt albumbejegyzés után a felesleges felszerelésből egyszer használható varázstintát készít. |
| Torony | A levéltár után emeletenként változó védelmi szabállyal tanítja a kasztok elleni játékot. |
| Alvilág | 30. szint és 3. szintű kőfejtő után a város elfelejtett iratait kutatja fel. |
| Arénamenedzser | Tíz NPC-győzelem után a nézőtér bevételét díszítésre fordítja. |
| Portálok | Mind a négy régió albumbejegyzése után heti útvonalakat nyitnak. |
| Legendás kazamata | A torony teljesítése után időszakos kihívást ad egyedi portrédísszel. |
| Feltámadás | Külön kasztváltozatban az első végzetes csapás után egyszer térhet vissza. A második kiütés végleges. |
| Üstökös | Külön kasztváltozatban az első kör előtt egyetlen nyitóesemény. Külön kell mérni a maximális sebzést és a mágikus semlegesítést. |
