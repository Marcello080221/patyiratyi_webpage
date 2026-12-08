# Shakes & Fidget – kutatási jegyzet a magyar szólójátékhoz

**Ellenőrzés dátuma:** 2026. december 2. A számszerű referenciák a Playa Games játéksúgójából és fejlesztői közleményeiből származnak. A saját játék első kiadásának célja egy napi visszatérésre épülő kaland a karakter létrehozásától az első kazamata tizedik ellenfeléig.

## Hogyan épül fel egy nap az eredeti játékban?

A fogadó két expedíciót kínál. A hős választ egy feladatot, majd tíz tisztáson halad át, két ötös szakaszban. Egy tisztáson általában három találkozás közül választhat. Egyes találkozások új lehetőséget nyitnak a következő tisztásokon, így az útvonal tervezése is befolyásolja a jutalmat. Az ötödik és tizedik tisztás után egy-egy helyi szörny következik. Félúton legfeljebb három jutalom közül egy vihető tovább. A hősiesség 20, 30 és 40 pontos küszöbén a végső XP-bónusz rendre 10%, 20% és 35%. Pihenő közben az aréna és a kazamata is elérhető.[^expedicio]

A napi kalandvágy éjfélkor 100-ra töltődik. A csaposnál egy gombáért vett sör 20 egységet pótol. Az arany a fejlődést és a vásárlást szolgálja, a ritkább gomba többek között további kalandvágyra és várakozások átugrására költhető. A városőrség 1–10 órás szolgálat végén aranyat fizet. A bérelhető hátas a klasszikus küldetés utazási idejét rövidíti, expedíción bizonyos jutalmakat is megnövel. A 32.500-as frissítés 2026. december 1-jén hozzáadta az expedíciós ajánlatok homokórás újrasorsolását.[^fogado][^fejlesztes][^valtozas]

## Miben különbözik két azonos szintű hős?

Az erő, az ügyesség és az értelem közül a kaszt fő tulajdonsága növeli a támadás erejét. A másik kettő a megfelelő ellenféltípussal szemben segíti a védekezést. A kitartás az életerőt, a szerencse a kritikus találat esélyét emeli. A három alapkaszt kritikus esélyének felső határa 50%. A faj a kezdő tulajdonságokat módosítja.[^kasztok]

| Alapkaszt | Fő tulajdonság | Kitartásszorzó | Maximális páncélvédelem | Mire érdemes figyelni az ellenfélnél? |
|---|---|---:|---:|---|
| Harcos | Erő | 5× | 50% | Pajzzsal 25% a blokkolás esélye. |
| Felderítő | Ügyesség | 4× | 25% | A teljes kitérési esély 50%, ezt a hivatalos feloldási útmutató a 10. szinthez köti. |
| Mágus | Értelem | 2× | 10% | Varázslóként a harcos blokkja és a felderítő kitérése ellen is célba találhat. |

A táblázat a három eredeti kasztot hasonlítja össze.[^alapkaszt][^feloldas] Az újabb kasztok eltérő köröket hoznak létre. A 2026 novemberében bemutatott Vérhajlító például életerőt áldozhat egy további támadásért, és egyszer feltámadhat. Mágus ellen a véralkuhoz kapcsolódó képességei helyett sebzésbónuszt kap.[^verhajlito]

Az eredeti felszerelés általában kilenc helyet tölt ki. A pajzs vagy az orgyilkos második fegyvere tizedik helyet foglal. A páncélt kasztonként eltérő felső határig érdemes növelni. Legfeljebb három bájital lehet aktív. A tulajdonságitalok mérettől függően 10%, 15% vagy 25% erősítést adnak három napra. Az örök élet itala hét napra 25%-kal emeli az életerőt.[^kasztok][^italok]

## Milyen célt ad a harc?

| Helyszín | Ellenfél és jutalom az eredetiben |
|---|---|
| Aréna | Három, a ranglistán közeli játékos közül lehet kihívni egyet. A becsületváltozás a két játékos közötti különbségtől függ. Naponta legfeljebb tíz győzelem hoz XP-t. A két kihívás közti várakozás tíz perc. A körönként növekvő düh fokozza a sebzést.[^arena] |
| Első számozott kazamata | A kulcs a 10. szinttől válik elérhetővé. A fényvilági kazamatákban a győzelem rögzített XP-t és aranyat hoz. A tizedik szinten garantált az epikus tárgy. A következő kísérletig rendszerint egy órát kell várni.[^feloldas][^fenyvilag] |
| Gyűjtőalbum | A felszerelések és a legyőzött szörnyek bekerülhetnek a gyűjteménybe. A telítettség tartós XP-bónuszt ad, így egy gyengébb tárgynak vagy ellenfélnek is lehet értéke.[^gyujtemeny] |

## Az első kiadás saját szabályai

| Tervezési döntés | Mit tapasztal a játékos? |
|---|---|
| Magyar szólóvilág, fiókonként egy hős | A gépi aréna ellenfelei egyértelmű jelölést kapnak. Ugyanaz a hős telefonról és számítógépről is folytatható. |
| Budapesti napváltás | Éjfélkor a napi kalandvágy újratöltődik. A gomba játékkal szerezhető. A szerver órája határozza meg, mikor jár le a pihenő. |
| Garantált első kulcs | A 10. szint elérését követően az első jogosult, befejezett expedíció megadja a kulcsot. A tíz különböző ellenfélből álló kazamata végén saját epikus tárgy jár. |
| Folytatható döntések | A kiválasztott találkozás, a pihenő, a bolti készlet és a folyamatban lévő blackjackparti mentődik. A harc átugrásakor ugyanaz az eredmény és jutalom jár, mint a teljes lejátszáskor. |
| A béta hőse átvihető | A játékos az üres fiókjába egy alkalommal viheti át a helyi karaktert. A Tolvaj a kitérésre épülő Felderítőként folytatja. A bányaszint, a drágakövek és az aktív bájitalok is a hőshöz tartoznak. |

## További fejlődési utak az eredeti játékban

| Rendszer | Feloldás és kapcsolat a többi helyszínnel |
|---|---|
| Erőd, boszorkány, kovács | Az erőd 25-től érhető el. A fa és a kő épületfejlesztést tesz lehetővé, a drágakőbánya a hős felszereléséhez termel. A 66-os boszorkány bűvölést, a 90-es kovács foglalatkészítést, fejlesztést és újrahasznosítást ad.[^feloldas][^fejlesztes][^erod] |
| Kedvencek | A 75. szinttől elérhető rendszer öt eleme az öt hőstulajdonsághoz kapcsolódik. Egy megtalált kedvenc az elemének megfelelő tulajdonságot 1%-kal emeli. A száz élőhelyharc aranyat és XP-t is ad.[^feloldas][^kedvencek] |
| Torony és alvilág | Az első kilenc kazamata teljesítése és a 125. szint után megnyíló torony száz emeletén három társ segít. Emeletenként 1% aranybónusz jár. Megnyitott torony és legalább 10-es drágakőbánya mellett található meg az alvilágot nyitó Sötétség Szíve.[^feloldas][^torony][^alvilag] |
| Céh | A kincs növeli az expedíciók és a városőrség aranyát, az oktató az expedíciós XP-t. A portyákkal közösen megszerzett bónuszok minden tag egyéni napi játékára hatnak.[^ceh] |
| Kasztvilág | A 2026 szeptemberében bevezetett világ első területén négy kaszttematikájú kazamata és egy kapu kapott helyet. A bevezető terület jutalmai közé arany, gyümölcs és kovácsanyag tartozik. Ez arra ad példát, hogy egy késői harc más, már feloldott rendszerek fejlesztését is segítheti.[^kasztvilag] |

## Elsődleges források

A december 8-i felületfejlesztéshez a hivatalos karakterlap-leírást és a fejlesztők felülettervezési jegyzetét is átnéztük. Pecsétvárosban kilenc alapfelszerelési hely és a harcos külön pajzshelye használható. A bolti összehasonlítás a tárgy, a foglalt drágakő és az aktív bájital együttes hatásával számol. A várostérkép, a portrék és a helyszínkártyák kis képernyőn is közvetlenül elérhetők. [Karakterlap](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/107-character-screen/) · [A fejlesztők felülettervezési jegyzete](https://home.sfgame.net/sk/blog/producers-notes/producers-note-21-1/)

[^expedicio]: Playa Games, [Expedíciók](https://playa-games.helpshift.com/hc/hu/4-shakes-fidget-1653988985/faq/237-expeditions/).
[^fogado]: Playa Games, [Tavern](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/16-tavern/).
[^fejlesztes]: Playa Games, [Upgrades](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/344-upgrades/).
[^valtozas]: Playa Games, 2026. december 1., [Changelog 32.500](https://home.sfgame.net/en/blog/changelog/2026/changelog-32-500/).
[^kasztok]: Playa Games, 2026. november 10., [Kasztbemutató – általános információk](https://home.sfgame.net/hu/blog/class-profiles/general-information/).
[^alapkaszt]: Playa Games, [Osztályok](https://playa-games.helpshift.com/hc/hu/4-shakes-fidget-1653988985/faq/109-classes/).
[^feloldas]: Playa Games, [Játékfunkciók áttekintése](https://playa-games.helpshift.com/hc/hu/4-shakes-fidget-1653988985/faq/115-game-feature-overview/).
[^verhajlito]: Playa Games, [Vérhajlító](https://home.sfgame.net/hu/blog/class-profiles/bloodweaver/).
[^italok]: Playa Games, [Potions](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/33-potions/).
[^arena]: Playa Games, [Aréna](https://playa-games.helpshift.com/hc/hu/4-shakes-fidget-1653988985/faq/29-arena/).
[^fenyvilag]: Playa Games, [Light World](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/52-light-world/).
[^gyujtemeny]: Playa Games, [Progress](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/354-progress/).
[^erod]: Playa Games, [Building Management](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/353-building-management/).
[^kedvencek]: Playa Games, [Advantages from Pets](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/49-advantages-from-pets/).
[^torony]: Playa Games, [The Tower](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/55-the-tower/).
[^alvilag]: Playa Games, [Underworld](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/76-underworld/).
[^ceh]: Playa Games, [Guild](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/91-guild/).
[^kasztvilag]: Playa Games, 2026. szeptember 10., [New Dungeon World – Class World](https://home.sfgame.net/en/blog/dev-blog/new-dungeon-world-class-world/?tag=1479).
