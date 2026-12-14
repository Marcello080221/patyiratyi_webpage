# Pecsétváros fejlesztési terve

Felmérés: 2026. december 14. · Kiinduló commit: `c45a8ae`

## 1. Mit kell először megoldani?

1. **P0 – Az expedíció képei és a város olvashatósága.** Négy régió WebP-képét kéri a kliens, amelyek hiányoznak a projektből. A mobilos térképen a város jobboldali épületei oldalra húzással érhetők el, aminek nincs egyértelmű vizuális jelzése. Asztalon a panoráma alatt nagy üres terület marad. A játék első perceiben ezeket érdemes rendbe tenni.
2. **P1 – Eseményvezérelt harc.** A harci motor már tud blokkolni, kitérni, kritikusat ütni, gyógyítani és kasztbónuszokat alkalmazni. A lejátszó egységes 650 ms-os lépésközt és 5 px-es portrémozgást használ. A gyógyulás csak az életerőből olvasható ki, az erősítések oka eltűnik. Egy Harcos–Felderítő jelenet legyen az első teljes minőségű minta.
3. **P2 – Jobb döntések és fokozatos fejlődés.** Ismétlődő tisztások helyett legyen értelme elolvasni a választást. A táska, a boltok és a karakterlap együtt mutassák meg, melyik fejlesztés mikor és miért segít. Ezután érdemes kasztmechanikákat cserélni és új tartalmakat nyitni.
4. **P3 – Hosszú távú rendszerek.** Gyűjtemény, tárgyfejlesztés, új kazamata, kedvenc, majd fiókos rangsor és közösségi funkciók. Egy-egy rendszer jusson el a feloldástól az első mérhető jutalomig, mielőtt új indul.

### A felmérés alapja

- Átnéztem az aktív útvonalakat, a tíz játékhelyszínt, a helyi és fiókos játékutakat, a közös játékmotort, a mentési modellt, a képfájlokat és a teszteket. Az aktív felület belépési pontja [Game.tsx](../src/Game.tsx). A régebbi `Places.tsx` modul külön felületet tartalmaz. Minden új feladat az aktív komponensekből induljon.
- A 21 automatizált játék-, felszerelés- és adattárolási teszt, a 2 Chrome-teszt, az ESLint és a gyártási build átment. Megnéztem az asztali és mobilos térképképet. A Chrome-teszt a helyi játékban a karakteralkotástól az első expedíciós csatáig fut, készletvásárlással és mentés-visszatöltéssel. A fiókos éles szolgáltatás és az összes késői képernyő vizuális próbája kívül esett ezen a futáson.
- Az eredeti játék referenciaforrása a Playa Games nyilvános kézikönyve. A harci katalógus a dokumentált kasztképességeket és a lejátszáshoz szükséges vizuális eseményeket fedi le. Az eredeti kliens minden szezonális, tárgyspecifikus és rejtett változatához nincs ellenőrizhető teljes animációlista. A mozdulatok, grafika, időzítés, hang és felület alább a Pecsétvároshoz készített saját tervek. [Játékkézikönyv](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/section/13-game-manual/) · [Funkciók feloldása](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/115-game-feature-overview/)

## 2. Képernyőről képernyőre

| Terület | Pecsétváros jelenleg és az összevetés | Fejlesztés és ellenőrzés |
|---|---|---|
| Kezdőoldal, profil és belépés | Külön kezdőoldal, Bio és Game útvonal. A játék saját profilválasztóval, helyi és konfiguráció esetén fiókos mentéssel indul. Az S&F karakteralkotása kaszt-, megjelenés- és világválasztást használ. | A kezdőoldal elsődleges gombja a játék folytatására vezessen. A profilkártyán név, kaszt, szint, utolsó játék és mentéstípus szerepeljen. Új profilnál egyértelmű következő lépés, betöltési állapot és visszalépés kell. Hiba esetén maradjon meg az űrlap tartalma. Régi hős átvitele és helyi profilok újranyitása legyen tesztelve. |
| Karakteralkotás | Tizenkét kaszt és személyre szabható portré. | Három logikai lépés: kaszt, kinézet, név. A kasztlap az elsődleges tulajdonságot és egy konkrét harci példát mutasson. Portréváltoztatásnál a nagy előnézet ugyanott marad. Mobilon a kiválasztott kaszt és a továbblépés görgetés közben is elérhető. |
| Várostérkép | Négy panoráma, SVG épülethotspotok és szezonális részecskék. Asztalon látszik az egész város, mobilon a 720 px-es minimális térképszélesség miatt pásztázni kell. Az S&F városi épületei mellett funkciócsoportos menü is van. | Jelenjen meg 3–4 fontos felirat és állapotjel: „Folytatható expedíció”, „Zsold átvehető”, „Kulcs szükséges”. Mobilon adj azonnal látható helyszínlistát és térkép-pásztázási jelzést. A panoráma alá csak akkor kerüljön teendő, ha van értelmes művelet. A nyolc hotspot mind a négy évszakban, érintéssel és billentyűzettel is a megfelelő helyre vezessen. |
| Fogadó | Két ajánlat, négy régió, tíz tisztás, két csata, köztes zsákmány és pihenő. Mindkét csatában ugyanaz a régióbeli ellenfél jelenik meg más beállításokkal. Az S&F expedíciója két régióból áll, külön feladattal, köztes jutalomválasztással és végső pontozással. | Legyen két összefüggő útvonalszakasz, külön panorámával és ellenféllel. Választás előtt látszódjon a biztos ár és minden ismert következmény. Közben jelenjen meg a cél, a nyomok és a hősiesség alakulása. A várakozókártya ajánljon elérhető boltot, arénát vagy pincét. A végelszámolás mutassa a nyers XP-t, a hősiességi szorzót, az aranyat, a becsületet és a kulcsot. |
| Aréna | Három, a hős szintjéhez generált NPC, rögzített becsületnyereség és időzár. Az S&F valódi játékosokat ajánl a rangsor alapján. | Elsőként az NPC-knél mutass szintet, játékszabályt, fegyvernemet és cooldown-időt. Adj könnyű, kiegyenlített és kockázatos választást. A meccs utáni nézet jelölje az XP-korlátot és az eredmény tényezőit. Később fiókos ligában szerveroldali védőpillanatkép, értékelési szabály, szezon és visszanézhető mérkőzések. |
| Pecsétpince | A kulcs sikeres expedíció végén kerül a hőshöz a 10. szinttől. Tíz emelet, újrapróbálkozási idő és Pecsétvágó zárójutalom. Az eredeti több feloldható kazamatát, valamint késői változatokat és időszakos tartalmat kínál. | Készíts függőleges, rajzolt metszetet olvasott, következő és lezárt emelettel. Minden boss kapjon egy előre jelzett saját viselkedést. Vereségnél a lejátszásból adj egy konkrét támpontot, például „a kritikus ütések vitték el az életerőd felét”. Később egy második, önálló kulccsal nyíló kazamata. |
| Fegyverbolt | Forgó készlet, vásárlás gombbal vagy asztali húzással, érintős választással. A referencia kaszt alapján kínál fegyvereket. | Az ajánlaton állandó ár, ritkaság, használhatóság és külön támadás/páncél/tulajdonság-különbség. Egységes foglalt vagy üres táskahelyek. Készletfrissítés előtt ár és következmény, vásárlás után rövid visszajelzés. A húzás, az érintés és a billentyűzet ugyanahhoz az eredményhez vezessen. |
| Varázsbolt | Ékszerek, felszerelés és bájitalok. Az S&F bájitalai az attribútumokat javítják, több egyéb rendszerrel együtt. | Külön bájitalpolc és egyértelmű időtartam, bónusz, lejárat, cserehatás. Ékszernél mutasd a viselt tárggyal való összevetést és a foglalatot. A hosszú magyar tárgynevek férjenek el 360 px-en. |
| Karakterlap és táska | Felszerelés, edzés, ékszerek, drágakövek és bájitalok. 20 férőhely és átvehető zsákmány a megtelt táskához. | Asztalon felszerelés a portré mellett, mobilon külön Felszerelés/Táska/Tulajdonságok nézet. Bontsd ki az alaptulajdonságot és forrásait. Írd ki az edzés költségét, a várható növekményt és az ún. hatásos értéket. A függő zsákmányról irányíts a táskába, és onnan egy lépésből vissza. Szűrés és rendezés legyen stabil, a műveletek a tárgy azonosítóját kövessék. |
| Bánya | Ásás, fejlesztés és mélyjárati csata. Az S&F drágakőbányája az erőd gazdaságának része. | Mélységsáv, látható költség, választható sekély vagy kockázatos járat és a drágakő értékének magyarázata. Fiókos naptól és játékmotor-időtől függő korlátok. A csata és zsákmány teljes körben tesztelendő. |
| Kártyaszoba | Mentett blackjack virtuális arannyal és rejtett banklappal. Az S&F kézikönyve több szerencsejátékos minijátékot sorol fel. | A saját blackjack maradjon önálló. Tét, kézérték, ász kezelése, húzás/megállás és az eredmény legyen olvasható. A banklap képpel, felirattal és akadálymentes névvel is fedett a felfedésig. Újranyitáskor folytatódjon az aktuális kéz. |
| Városnegyed | Őrség 1–10 órára, 14 napos postakanca, 25. szinttől malom/kőfejtő, gyűjtemény, 75. szinttől napi postagriff-etetés. Az S&F erődje több épülettel, kedvencrendszere gyűjtéssel és csatákkal működik. | Bontsd külön Őrség, Istálló, Erőd, Album és Kedvencek részekre. Minden kártyán egy következő művelet és idő vagy feloldási szint. Jelöld előre az expedíció és őrség kizárását. Az erőd mutassa a termelési rátát és a raktár plafonját. A gyűjteményben forrás és hol szerezhető meg. |
| Játékállapot és beállítás | Verziózott helyi és fiókos műveletek, helyi mentéseknél böngészőzár, ha elérhető. A visszajátszás a kliens memóriájában él. | A szinkron, az ütközés és a szerver által elfogadott eredmény látszódjon. A helyszín tárolható az URL-ben, a profilazonosító és a személyes adatok maradjanak ki belőle. Legyen hang, lejátszási sebesség és csökkentett mozgás beállítás. Fiókos ellenőrzéshez két tesztfelhasználó és két lap elkülönített tesztkörnyezetben. |

[Karakteralkotás](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/17-how-to-create-a-character/) · [Navigáció](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/363-shortcuts-with-keyboard/) · [Expedíció](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/237-expeditions/) · [Aréna, kazamaták és kedvencek](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/330-fights/) · [Épületek](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/353-building-management/)

### Vizuális és tartalmi feladatok

- **Művészeti irány.** A vörös tetős város, a sötét petrol, a pergamenszín és a rézpecsétek jó alapot adnak. Egységesítsd a kontúrvastagságot és színpalettát a pixelportrék, festett portrék, szörnyek és tárgyikonok között. Elsőként készüljön egy hős, egy boss, három fegyver és egy régió mintasorozata. Tárgyak 48–64 px-en, harci alakok 120 px-en is felismerhetők legyenek. A ritkaságot szín, felirat és keretforma együtt jelölje.
- **Képhiány és képhasználat.** A `region-0.webp`–`region-3.webp` fájlokhoz rendelj saját Ködvám erdeje, Tintaláp, Csorba-hágó és Rézrév képet. Addig az asset-manifeszt vezessen létező háttérre. A vizsgált kódban a szobaháttér és a helyszínkép ugyanazt a forrást is kirajzolhatja. Helyszínenként legyen egy uralkodó kompozíció. Az alkotói modál két linkje hiányzó `CREDITS.txt` fájlokra mutat. Rendezd a valós források és licencek listáját a meglévő képek alapján. Építéskor ellenőrizd a dinamikusan összeállított fájlneveket és az összes kreditlinket.
- **Képernyőhierarchia.** A városban a játékos következő teendője, a helyszíneken az elsődleges művelet kapja a kontrasztos aranygombot. Az illusztráció és a kezelőpanel között legyen jól olvasható átmenet. Az asztali kezdőnézetben a széles panoráma alá aktív célok kerülhetnek. A mobil térképen 44 CSS px célméretet használj, szükség esetén a térkép mellett külön elérési felülettel.
- **Saját humor és történet.** A Sorszámőr, a postagriff és az iratmotívum alkalmas visszatérő szereplők és ügyek felépítésére. Minden régiónak adj két visszatérő alakot, három egyedi veszélyt, egy ritka eseményt és egy vizuálisan jellegzetes főellenfelet. A nehéz döntés szövegéből derüljön ki, mit kockáztat a játékos.
- **Minták és ellenőrzés.** Képernyőképek 360×800, 390×844, 768×1024 és 1440×900 nézetben. Ellenőrizd a hosszú neveket, a magyar ékezeteket, a fókuszjelzést, a kontrasztot, valamint a hiányzó képeket. Elsődleges háttérhez adj méreteket és prioritást. A késői helyszínek grafikája csak megnyitáskor töltődjön.

## 3. Mechanikák és egyensúly

### Expedíció és fejlődés

A jelenlegi döntésmintában a nyom 2 hősiességet, a hőstett 5-öt, az aranyas opció 3-at és 8 aranyat ad. Két nyom +6 hősiességet ér. Két nyom és nyolc hőstett ugyanúgy 50 pontot ad, mint tíz hőstett. A válaszok sorrendje változik, a gazdasági dilemma alig. Az ellenfelek mindig a hős szintjéhez igazodnak.

1. Legyenek eseménytípusok eltérő kimenettel: nyomozás, mentés, üzlet, csapda, párbeszéd, ritka találat. Indulásnak régiónként hat saját döntés és négy közös esemény. Tedd az eseményeket adatvezéreltté és seeddel reprodukálhatóvá.
2. A mellékfeladat adjon egyedi eredményt, például pincekulcs-nyomot, ritka jegyzetet vagy felszerelésválasztást. A jelenlegi mentett expedícióknak a régi eseménykészletük és ajánlatköltségük szerint kell befejeződniük. Ehhez elég lehet expedícióverzió és régi alapértelmezés.
3. A pihenő, várakozás, újrapróbálás és zsákmányátvétel legyen világosan megkülönböztetve. Teszteld a vereséget az 5. és 10. tisztás után, a tele táskát, az újratöltést, a budapesti napváltást és az aktív hátas lejártát.
4. Futtass rögzített seedekkel kasztonként felszerelés nélküli, átlagos és erős buildet az 1., 5., 10., 20., 25. és 75. szinten. Mérd az első expedíció sikerét, a vereség előtti körszámot, a szintlépéshez szükséges expedíciókat, a boss-győzelmi arányt, a napi bevételt és a készletcserék értékét. Az első mérés legyen a kiindulópont az új egyensúlyszámokhoz.

### Felszerelés, kasztok, PvE és PvP

- **Felszerelés.** A jelenlegi ritkaság főleg értékszorzó. Adj kevés, könnyen leírható szerepet a melléktulajdonságoknak. Példa egy kitartásos vért, egy gyakoribb kritikus találatra építő ékszer és egy stabilabb sebzésű kard. A bolt és a karakterlap közös számításból mutassa az eltérést. A régi tárgy azonosítója, foglalata és bónusza maradjon értelmezhető.
- **Kasztok.** Az első animációs kiadás a meglévő harci kimenetet jelenítse meg. Kasztátalakítás külön kiadásban, egyenként: az Árnypenge második csapása, a Paladin állásai, majd Bárd, Druida, Nekromanta. A Démonlovag nyitótámadása maradhat saját identitás, vagy kaphat előre specifikált feltámadást. Változtatásonként legyen összevetés a korábbi ÉP-, sebzés-, kritikus-, körszám- és győzelmi adatokkal. A kasztleírás és a motor ugyanabból a szabályból készüljön.
- **Kazamata.** A boss ereje mellett jelenjen meg saját mechanika. A Sorszámőr például előre megjelölhet egy büntető találatot, a Tintaszellem hamis célpontot idézhet, a Főpecsétőr két fázisban harcolhat. A játékos a következő próbához kapjon értelmes felkészülési lehetőséget. Egy harc legfeljebb egy új fogalmat tanítson.
- **Egyensúly.** A jelenlegi harcos- és felderítő-védelem a referencia alapötletét követi. A kód a saját páncélplafonok, szintskálázás és körönként +8 százalékpontos sebzésszorzó mellett külön kasztpasszívokat használ. A szimuláció külön mérje az elsőként támadó fél előnyét, a mágus párharcait és az Árnypenge bónuszát, amely a normál kritikus plafon fölé kerülhet. A találat, védekezés, gyógyulás és sebzéskerekítés sorrendjét rögzítsd tesztben.
- **Meta és feloldások.** Következő tartalomként album és megbízási tábla, tárgyfejlesztő műhely, új kazamata és két-három eltérő hátas illik a meglévő játékhoz. Későbbi csomag az erőd építési sora és a kedvencek saját élőhelye, majd a ranglista, céhek és időszakos események. Az eredeti olyan további rendszereket is tartalmaz, mint a Boszorkány, Alvilág, Arénamenedzser, Torony, portálok és Legendás Kazamata. Ezekhez először Pecsétváros-specifikus szerepet és belépési feltételt tervezz. [Fejlődési bónuszok](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/111-bonus-from-game-features/) · [Legendás Kazamata](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/57-legendary-dungeon/)

## 4. A harc képernyője és lejátszója

**Jelenet.** Hős balra, ellenfél jobbra, középen szabad pálya a mozdulatoknak. Felül név, ÉP-sáv, arckép és aktív hatások. Alul az utolsó esemény rövid szövege és a lejátszás kezelői. A játékos és ellenfél külön marad a háttérhez képest. Aréna: homok és zászló, pince: hideg kő és fáklya, bánya: kristályszóródás, régió: saját köd, híd, szikla vagy víz. A jelenet nyitásakor rögzítsd a hátteret és szereplőket a csatából.

**Alapidőzítés 1× sebességnél.** 0–450 ms beállás. Egy közönséges akció 420–560 ms, kritikus vagy jelentős proc 550–750 ms, fázisváltás legfeljebb 900 ms. Előkészítés 100–180 ms, kontakt 40–90 ms, lecsengés 160–240 ms. A találat pillanatában változzon az ÉP és jelenjen meg az érték. Az utolsó kontaktust kövesse az eredmény 300–500 ms múlva. A Pecsétváros hangjai rövid fa-, fém-, papír- és pecséthangok, külön némítással.

**Kezelés.** Szünet/folytatás, 1×/2×/4×, következő esemény szünet alatt, átugrás, napló és a végén újranézés. A szünet fagyassza a mozdulatot és az idővonalat. Átugráskor a lezárt eredmény és a teljes napló azonnal elérhető. Bezáráskor a fókusz térjen vissza a helyszín gombjára. Tabváltáskor álljon meg a lejátszás, ne játssza le egyszerre a kimaradt effekteket. A `prefers-reduced-motion` változat mozgás, rázás, ismételt villanás és parallaxis helyett álló pózt, feliratot, rövid áttűnést és ÉP-változást mutat.

**Technika.**

1. Egészítsd ki a `model.ts` és `combat.ts` visszajátszását opcionális, verziózott mezőkkel. Rögzítendő: jelenet, résztvevők pillanatképe, kör, sorrend, forrás, célpont, akció, előtte/utána ÉP, ténylegesen levont sebzés, visszatöltött ÉP és a kiváltó hatás. Az `engine.ts` kapcsolja hozzá a jóváírt jutalmat és a forrást: expedíció, aréna, pince vagy bánya. Azonos input és seed mellett az eseménysor és a kimenet egyezzen. Gyógyításból csak a ténylegesen visszaadott ÉP jelenjen meg a naplóban. Tarts adaptert a jelenlegi `hit/crit/block/dodge` visszajátszásokhoz.
2. A lejátszó a már kiszámolt eseménysort fogyasztja. Harc, jutalom és mentés a létező parancs- és verziókezelésben marad. A kiírt jutalmat a csata pillanatképe adja, mert a `hero.note` szinkron közben változhat. A lejátszás funkciói és a dupla kattintás legyenek külön tesztelve a jutalomtól. Ha később naplót tárolsz, határolt méretű legyen, saját azonosítóval és lejárattal.
3. Az első verzió stabil DOM-rétegeket, CSS-transformot és egy vezérelt lejátszóórát használjon. Kiindulópont a `Battle.tsx`, `Game.css` és `Game.tsx`. A két szereplő DOM-ja maradjon stabil eseményváltáskor. A póz és a részecske legyen külön réteg. Vezess be szereplőnként talppontot, fegyverpontot, célpontot és tükrözési szabályt. Az illusztrációból készült portré addig is működjön fallbackként, amikor nincs hozzá teljes test.
4. Javasolt assetek az első szelethez: két egész alakos rig vagy 4–6 póz karakterenként, kard/pajzs/íj rétegek, két árnyék, három becsapódáseffekt, egy porfelhő, két jelenetkellék és négy rövid eredeti hang. A VFX csak kontaktkor kerüljön a felületre. Készíts tíz másodperces 1× mintát és videó helyett újraindítható seedelt tesztcsatát. A teljes jelenet új képeinek induló tömörített kerete 500 KB. Mobilon a vizsgálat célja egy 30 másodperces, hosszú akadások nélküli lejátszás valós belépőszintű eszközön.

**Konkrét jelenetpróba.** Harcos első vágásának előfeszítése 140 ms, találat 190 ms-nál, visszaállás 430 ms-ig. A Felderítő következő lövése 160 ms-ig húzza az íjat, a nyílvessző 280 ms-nál éri a pajzsot. A blokk pillanatában ÉP-változás helyett „Blokk” és tompa koppanás. A következő kardvágás elől a Felderítő 210 ms-nál félrecsúszik, a kard a porba ér, és „Kitérés” jelenik meg. Az utolsó kritikusnál 600 ms-os hangsúly, ÉP 0, majd vesztes póz és pecsételt eredmény.

## 5. Harci animációkatalógus

A referenciaoszlop az eredeti kézikönyvben dokumentált funkciót azonosítja. Az időzítések 1× sebességhez tartozó gyártási célértékek. Az idővonal az eseménysorból épüljön fel. A megvalósított képesség akkor jelenhet meg, amikor a motor a kiváltását rögzítette. [Hivatalos kasztleírások](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/109-classes/)

### Általános támadások és reakciók

| Esemény | Saját kivitel | Kiváltó ok és elfogadás |
|---|---|---|
| Belépő és készenlét | 420 ms alatt két beállás. Földárnyék, por vagy köd. Készenlétben ritka, kis légzőmozgás. | Csata indulása. A napló és az ÉP már az első képkockán olvasható. |
| Kardvágás | 460 ms. Váll hátra, egy gyors vágóív, súlypont előre, visszaállás. | Közelharci akció. A kardív kontaktja esik egybe a sebzéssel. |
| Kalapács vagy zúzás | 540 ms. Fej fölötti lendítés, tompa talajrezzenés és porsáv. | Nehéz fegyver vagy gólem. Porsáv takarás nélkül, kamerarázás kikapcsolható. |
| Szúrás vagy tőr | 390 ms. Rövid előrelépés, keskeny fénycsík, gyors visszalépés. | Szúró fegyver. A csík ugyanarra a célpontra fut mindkét oldalról. |
| Íj és számszeríj | 480 ms. Húr vagy elsütő mozdulat, 100–140 ms lövedékút, tollrezgés. | Távolsági támadás. A találat, blokk és mellélövés végpontja eltér. |
| Varázsbot vagy fókusz | 520 ms. Rövid tintakör a kéznél, fókuszból induló vetület, elhaló tinta. | Mágikus támadás. A harci feljegyzés jelzi az áthatolást, amikor a szabály ezt alkalmazza. |
| Sima találat | 170 ms. Rövid hátrabillenés, 3–5 részecske, ÉP-sáv és számozott sebzés. | `hit`. Sebzés és ÉP ugyanabban a kontaktfázisban. |
| Kritikus | 600 ms-os akcióvariáns. Vastag nyomtatott becsapódásjel, rövid kimerevítés. | `crit`. „Kritikus” felirat az érték mellett, látvány nélkül is azonosítható. |
| Pajzsblokk | 300 ms. Pajzs előre, rézszikra, tompa hang. | `block`. A védő helyén történik, sebzésszámláló csak tényleges veszteségkor jelenik meg. |
| Kitérés | 340 ms. A védő fél lépést oldalra mozdul, a fegyver üres helyen zár. | `dodge`. A kitérés ideje megelőzi a kontaktot. Csökkentett mozgásnál ikon és felirat. |
| Gyógyulás és elszívás | 260–400 ms. Gyógyulásnál zöldes kör és +ÉP. Elszívásnál tintaszál a célponttól a forrásig. | Külön esemény. A maximum feletti nyereség kimarad az ÉP-kijelzésből. |
| Erősítés, állapot és lejárat | 250 ms belépője és 160 ms kifutása van. Egy ikon időtartammal és rövid szöveggel. | A státusz ugyanakkor jelenik meg, amikor a motor szerint aktív, és a megfelelő körben jár le. |
| Fokozódó harc | A körjelző és a becsapódás enyhén erősödik, rögzített vizuális plafonnal. | Növekvő sebzésszorzó. Mérsékelt VFX marad a hosszú párharcban is. [Harcok](https://playa-games.helpshift.com/hc/en/4-shakes-fidget-1653988985/faq/330-fights/) |
| Kiütés, győzelem és vereség | 450 ms térdre ereszkedés vagy eloszlás, illetve fegyver leengedése. Utána papírra csapott eredménypecsét 320 ms alatt. | Végleges eredmény. Újjáéledés esetén ideiglenes esés látszik, eredménypecsét később. |
| Jutalom | 330 ms alatt megjelenő kártya, értékek és zsákmányikon. | A motor által jóváírt jutalom egyszer jelenik meg. Átugráskor olvasható kész állapot. |

### Kasztonkénti és idézett lényekhez tartozó jelenetek

| Referencia és jelenlegi Pecsétváros | Saját animáció és ütem | Mechanikai vagy vizuális feladat |
|---|---|---|
| **Warrior → Harcos.** Az eredetiben és itt pajzsos, fizikai támadásokat blokkol. | Kardvágás, megelőző pajzstartás, blokk kontaktja 170 ms-nál, pajzsról lepattanó lövedék. | P1. Felszerelt pajzs látható, pajzs nélkül a póz és a szabály is azt tükrözi. |
| **Scout → Felderítő.** Közel áll a kitérő referenciához. | Íjhúzás és másik oldalról tükörmozgás, oldalirányú kitérés, támadás után húrrezgés. | P1. Az egyes védekezési kimenetekhez külön lövedékvégpont. |
| **Mage → Mágus.** Az eredetiben blokkolhatatlan és kikerülhetetlen támadás. A saját motor ezen felül a páncélt is megkerüli. | Lámpafényes tintarúna a bot körül, majd keskeny sugár. 520 ms. | P1. A célpont találati reakciója mindig az eredményt követi. |
| **Assassin → Árnypenge.** A referencia két fegyverrel kétszer támad. A saját kaszt kritikus bónuszt kap. | Most egy gyors tőrszúrás és kritikus sziluett. Később két külön tőrív, 160 és 370 ms kontaktussal, két külön kimenettel. | Két fegyverhely és két harci esemény csak külön mechanikai csomagban. Az első halálos ütés után a második elmarad, ha ezt írja elő a rögzített szabály. |
| **Battle Mage → lehetséges új alváltozat.** A referencia kesztyűből nyitó üstököst idéz. | Rézkesztyű egy pecsétet üt a levegőbe. Saját, szögletes égi jel zuhan a célra. 650 ms. Jel eloszlik, amikor a motor mágikus semlegesítést jelez. | A jelenlegi Démonlovag nyitóütése külön effekt. Az üstököshöz önálló pre-combat esemény és sebzési korlát kell. |
| **Berserker → Ork berserker.** A referencia támadássorozatot használ. Itt fél ÉP alatt erősebb. | Fél ÉP-nél megfeszül a testtartás és megjelenik a Düh ikon. Későbbi sorozatnál rövid, váltott ívű ütések 220–300 ms-onként. | Most a meglévő bónusz jelzése. Sorozat esetén a motor rögzítse minden csapás sorszámát és kimenetét, az animációs sor tartsa a terminális eredményt. |
| **Demon Hunter → külön feltámadó szerep lehet.** A Pecsétváros Démonlovagja erős első ütést használ. | Démonlovag: 560 ms-os első, szarv alakú rézív. Feltámadásos változat: térdre esés, szétnyíló viaszjel, felállás 780 ms alatt, ÉP és „Visszatért” jelzés. | A feltámadást külön engine-esemény és csökkenő próbálkozási szabály vezesse. A mágus elleni kivételhez, a sikertelen próbához és a többszöri újraéledéshez legyen teszt. |
| **Druid → Druida.** A referencia saslecsapást és kitérés utáni medvealakot ad. Itt harmadik támadásnál gyógyul. | Most 300 ms-os levelező zöld pecsét. Később sas: tollsziluett, ívelt lecsapás és visszaalakítás 660 ms alatt. Medve: talppontból növekvő árnyék, mancsütés, majd visszaállás. | Külön `formEnter`, `swoop`, `formExit` és esetleges `heal`. A sas pluszakciója és a medve módosított ütése külön olvasható legyen. |
| **Bard → Bárd.** A referencia többszintű, időtartamos dallamot használ. Itt ügyesség-alapú és minden harmadik saját ütés erősebb. | Hangszerpengetés, három külön díszítésű kottamotívum az erősséghez. 480 ms indítás, kis aktív ikon, 180 ms lejárat. | A mostani erősített ütés egyetlen effektet kap. Többkörös változatnál a napló mutassa az erősséget és a hátralévő kört. |
| **Necromancer → Nekromanta.** Az eredeti háromféle élőhalott segítőt idéz. Itt életelszívás van. | Most tintaszálas elszívás. Később csontváz: csontok összekattannak, szúrás, esetleges újraépülés. Kopó: árnyékból ugrik és harap. Gólem: irattömbökből áll össze és közbelép blokknál. Idézés 450–650 ms, távozás 280 ms. | Külön idézés, segítőakció, elfogyó időtartam és eltűnés. A csontváz visszatérése, a kopó kritikus találata és a gólem blokkja külön fixture. |
| **Paladin → Paladin.** A referencia normál, védő és támadó állást, illetve védőállásos gyógyulást használ. Itt állandó sebzéscsökkentés működik. | Most halvány rézkarika a találatkor. Normál állás: nyitott póz. Védő: pajzs és zárt gyűrű. Támadó: előretartott fegyver és hegyes motívum. Váltás 320 ms. Gyógyító blokk kontaktja után +ÉP. | Állásváltást és gyógyító blokkot külön kiadásban tesztelj, beleértve a mágus elleni szabályt. |
| **Rúnakovács.** Pecsétvárosi kaszt páncéláttöréssel. | Rúnaütés 500 ms, repedő viasz a célponton. A napló röviden jelzi a hatást. | Akkor kapja az áttörés-effektet, ha ténylegesen alkalmazódott a páncélcsökkentés. |
| **Sárkányőr.** Pecsétvárosi kaszt extra maximális ÉP-vel. | Belépéskor 350 ms pikkelyfény. Nehéz, stabil talajfogás és külön sziluett. | Az extra maximum már az első képkockán látszik. Passzív bónusza nem ritmikus gyógyulásként jelenik meg. |

### Szörnyek, több résztvevő és speciális állapotok

| Család vagy játékmód | Lejátszási terv |
|---|---|
| Goblin / Sorszámőr | Két rövid rohamlépés, pecsételő csapás, visszapattanás talajporral. Készenlétben ideges pecsétnyomkodás. |
| Lidérc / Tintaszellem | Lebegő alak és fröccsenő tintalövedék. Találatnál sziluettrepedés, kieséskor lehulló tintacsepp. |
| Gólemek | Közös lassú rig két külön sziluettel. Zúzás előtt felemelt kar, a becsapódás után törmelék. Fázisváltásnál látható törésvonal és második mozdulatkészlet. |
| Varázsló / Főpecsétőr | Kinyitott könyv, lebegő pecsétek, egyes vagy sorozatban érkező vetület. Elvesztett fázisnál oldalfordítás és új állásjelzés. |
| Démon | Mellsziluett kitárul, egy lendületes karomív, rövid vörös utókép. Kiütéskor az árnyék összecsukódik. |
| Kraken | Külön csáprétegek, vízszintes csapás és körkörös örvény. A csapás végpontja világosan rendelhető a célhoz. |
| Boss-fázis, megszakítás, immunitás | 450–850 ms. Átállás, fázisfelirat és ikon. Megszakított töltés összeomlik, immunitásnál a lövedék eloszlik. Csak akkor jelenjen meg, amikor a szabály ténylegesen ilyen kimenetet adott. |
| Társak és kedvencek | Aktív harcos előrelépése, tartalék álló póza, csere és kiesés. Az ÉP-sáv a saját szereplőhöz kötött. Pecsétvárosban a több résztvevős harc késői funkció. |
| Céhes vagy több ellenfeles sorozat | Egymást követő párbajok, rövid kártyacsere és összesítő. Célpontváltáskor az ÉP és a státusz követi az új párost. |
| Döntetlen vagy megszakított lejátszás | Döntetlen csak motoroldali szabály bevezetése után. Megszakított megtekintésnél az elmentett eredmény betölthető, a csata animációs nézetének bezárása külön esemény a játékmenetben. |

### Harcon kívüli animációk

| Felület | Indítás és mozgás | Nyugalmi alternatíva |
|---|---|---|
| Térkép | Évszakváltás 250 ms áttűnéssel, azonos hotspotokkal. Finom füst, zászló, folyócsillanás vagy évszakos részecske. | Álló panoráma, egyértelmű választó. |
| Fogadó és utazás | Beszélő szereplő szemvillanás/pislogás, választás után pecsét a kártyán 200 ms, útvonalpont 320 ms, pihenőnél statikus visszaszámláló. | Azonnali kártyaállapot és felirat. |
| Zsákmány és kulcs | Láda vagy csomag 420 ms nyitással, három jutalom egymás után 70 ms eltéréssel. Kulcs a pince feloldott állapotára kerül. | Jutalmak és kulcs egyszerre jelennek meg. |
| Karakteralkotás, felszerelés és szintlépés | Portréfrissítés 150 ms, sikeres felszerelés 160 ms, XP-sáv feltöltés 350 ms, szintlépés új számmal és feloldással. | Számok, ikonok és feloldásjel azonnal. |
| Bolt és táska | Vásárlás után helykiemelés, eladáskor rövid érmejel, sértetlen fogd és vidd állapot. Hibánál pontos szöveg az érintett tárgynál. | Álló keret és szöveg. |
| Bánya és műhely | Csákány két ritmusos mozdulata, kristályfelfedés 300 ms, foglalatban rövid geometrikus fény. | Bányászati eredmény és behelyezett kő képe. |
| Őrség, istálló, erőd | Kapu 300 ms alatt nyílik vagy bezárul. Hátas induláskor egy lépés, épület szintlépésekor rövid fa- vagy kőpor. Termelésnél számváltozás. | Állapotváltás és idő/adat azonnal. |
| Blackjack | Banklap 180 ms fordulással, húzott kártya 180 ms, csak a már ismert kártyák jelennek meg. Kézvégen eredménysáv. | A kódban valóban nyilvános lapok azonnali listája. |
| Album és kedvenc | Új bejegyzésnél 220 ms beragasztás. Etetés után rövid fejbiccentés. Későbbi tojásnál repedés, kikelés és új lap 500–800 ms. | Elolvasott/bejegyzett állapot és kedvenc ikon. |
| Későbbi rendszerek | Kerék: a megkapott eredményre fékező forgás. Műhely: kalapács és képfrissítés. Erőd: kész építési szakasz megjelenése. Szezonális kazamata: saját ajtónyitás és teremváltás. | Az elfogadott eredmény vagy új állapot közvetlenül olvasható. |

## 6. Codexnek beadható megvalósítási feladatok

Az alábbiakat külön futásokban add be a dokumentum elérési útjával. A sorrend a függőségeket követi. Minden futás a kért szeletet valósítsa meg, a végén ellenőrzési eredménnyel és az érintett fájlok listájával.

### A. Képfájlok, térkép és reszponzív első élmény

> Olvasd el a docs/fejlesztesi-terv.md 1–2. részét. Valósítsd meg a P0 feladatokat az aktív Game, TownMap és Activities felületeken. Ellenőrizd mind a négy régióképet és a két kreditlinket. Hiányzó grafika esetén állíts be létező tematikus alapképet, az elkészült saját illusztrációkat regisztráld egy ellenőrizhető fájllistába. A városnak legyen érintéssel, billentyűzettel és listából is elérhető navigációja, látható pásztázási jelzéssel. Ellenőrizd a négy évszak nyolc épületét, az asztali és mobilos képernyőképet, a 360 px-es nézetet, a konzolt és a képfájl-válaszokat a buildelt alkalmazáson. Teszteld új hőssel és mentett hőssel.

### B. Lejátszás v2 és az első teljes párviadal

> A 4–5. rész alapján készíts verziózott, visszafelé olvasható replay-adatot és stabil lejátszót. A seedelt kimenetek maradjanak összehasonlíthatók. Készíts Harcos–Felderítő jelenetet alap támadással, kritikus találattal, blokkal és kitéréssel. Legyen szünet, 1×/2×/4×, átugrás, újranézés, napló és reduced motion. A csata háttere és eredménye a visszajátszás pillanatképéből jöjjön. Ellenőrizd, hogy gyorsítás, bezárás és újranézés semmilyen jutalmat nem ír másodszor. Írj fixture-t a régi replay-re és az új események sorrendjére.

### C. A mai tizenkét kaszt és a szörnyek megjelenítése

> Az 5. rész „jelenlegi Pecsétváros” ágát valósítsd meg. Kösd a Düh, a Bárd erősített ütése, a Druida tényleges gyógyulása, a Nekromanta elszívása, a Démonlovag első ütése, a Paladin csökkentése, az Árnypenge kritikusa, a Rúnakovács áttörése és a Sárkányőr ÉP-bónusza effektjeit motoroldali adathoz. Add hozzá a Mágus varázstámadását és a szörnyek archetipikus pózait. Készíts ellenőrizhető fixture-t az effekt minden lényeges kimenetére és mindkét oldalra. A jelenlegi sebzés, RNG-hívási sorrend és jutalom ellenőrzése legyen része a tesztnek.

### D. Fogadó, karakterlap és kazamata

> A 2–3. rész alapján először a Fogadót készítsd el két szakaszos, verziózott, egyedi eseményekkel dolgozó expedícióként. Tartsd kezelhetően a régi mentett utakat. Ezután külön változtatásként egységesítsd a felszerelés-összehasonlítást, a tele táska utáni visszatérést és a pince emeletnézetét. Mérd a fejlődést seedelt szimulációval. A Playwright teszt a teljes expedíciót futtassa végig, köztes zsákmánnyal, pihenővel és végelszámolással. Teszteld a végső boss vereségét és újrapróbálását is.

### E. Kasztmechanikák külön feladatként

> Válassz egyetlen kasztot az 5. részből. Előbb rögzítsd a kiváltás, állapotváltás, akciósorrend, védekezési kivétel, lejárat és RNG szabályát. Alakíts ki eredeti vizuális kivitelt. A régi profilok betöltését, az új állapoteseményeket és a kaszt teljes szinttartománybeli egyensúlyát teszteld. Csak az összevetés után folytasd a következő kaszttal. Javasolt sorrend az Árnypenge kettős akciója, Paladin-állások, Bárd-dallam, Druida-alakok, Nekromanta-idézések. A feltámadás és üstökös külön mechanikai döntést igényel.

### F. Későbbi tartalom és többjátékos funkciók

> Válassz egyet a 3. rész hosszú távú rendszerei közül, és építsd meg a feloldást, állapotot, első jutalmat és a hozzá tartozó saját animációkat. A valódi PvP-t külön valósítsd meg, szerveroldali eredménnyel, ellenfél-pillanatképpel, két elkülönített tesztfiókkal, rangsorral és egyszeri jutalommal. Az NPC-aréna a helyi mód számára önállóan működjön. A lejáratot, napváltást, ütköző mentést és újratöltést vizsgáld.

### Kiadási feltételek

- Futtasd a projekt tesztjeit, a lintet, a buildet és az asztali/mobil Chrome-tesztet. Az új képernyőkről legyen mentett ellenőrzőkép. Teszteld billentyűzettel, érintéssel és csökkentett mozgással.
- P0 akkor kész, amikor minden aktív helyszín képe betölt vagy a tervezett tartalékképet adja, és minden térképpont elérhető. P1 akkor kész, amikor ugyanaz a csata bármely sebességgel és átugrással ugyanarra az ÉP-re és ugyanarra a jutalomra fut. P2 akkor kész, amikor az új és a régi aktív expedíció végigjátszható, a pince megnyitható, és az egyensúlyváltozás mérhető.
- Az animációs ellenőrzőlista minden sorához legyen legalább egy determinisztikus példa. A még be nem vezetett képességekhez a kiváltó esemény és az elfogadási szabály készen álljon, mielőtt grafikai csomag készül hozzá.
