# Pecsétváros · fejlesztési terv a kiadási változathoz

## Mit mutat a jelenlegi változat?

Az audit alapja az aktív React-felület, a harci és mentési kód, valamint a mentett asztali és mobil ellenőrzőképek. A képek az elrendezést és a grafikai eltéréseket mutatják. A mozgásról a megvalósítás alapján tettem megállapításokat. A teljesítménycélokhoz friss mérést kell rögzíteni.

| Terület | Konkrét megállapítás |
|---|---|
| Vizuális egység | A részletes festett háttér, a lapos portré, a geometrikus harci figura és az egyszerű idézés más stílust használ. Mobilon a nagy helyszínfejléc és karakterkártya a döntés fölött foglal helyet. |
| Karakteralkotó | Az `Avatar.tsx` festett portrékat és külön klasszikus szerkesztőt kínál. A festett képeken a játékos nem tudja önállóan alakítani az arcot, a hajat és a ruhát. |
| Harc | A `Battle.tsx` a legtöbb mozdulatot portréeltolással, forgatással és jelképekkel oldja meg. Képkockánként React-állapotot frissít, és újra bejárja az eseményeket. Hosszú csatánál ezt külön mérni kell. |
| Blackjack | Az `Activities.tsx` számozott lapokat tesz két szövegsorba. Hiányzik az osztópakli, a tét helye, az egyenkénti osztás, a fedett lap átfordítása és az elszámolás jelenete. |
| Kerék | A hatmezős tárcsa forog és kiemeli a nyertes összeget. Kevés a vizuális tér, nincs fix mutató és a megállás, a nyeremény bejelentése és a jóváírás visszajelzése egybemosódik. |

## 0. Mérési alap és egy játszható referencia

- Indítsd a buildelt játékot. Vegyél fel egy rövid videót a karakteralkotástól az első harcig, egy teljes blackjackpartit és egy pörgetést. Rögzíts 360, 390 és 1440 px széles nézetet. Használj azonos mentést és determinisztikus eredményeket az összehasonlításhoz.
- Mérd külön a hideg betöltést, a helyszínváltást, egy 100 eseményes harcot és mindkét minijátékot. Chrome Performance alatt rögzíts kéréseket, átvitt bájtokat, hosszú feladatokat, képkockaidőket és React commitokat. Dokumentáld a mérési környezetet.
- Készíts egy teljes referenciaútvonalat az új karakteralkotótól az első fogadói választáson át az első harcig. Vizuális irányként használj réz és sötétzöld kezelőfelületet, saját pixelhősöket és visszafogott, festett háttereket. Azonos portré, ikonok és állapotjelzések jelenjenek meg végig.

## 1. Karakteralkotó és eredeti 32×32 pixelgrafika

- Rajzolj külön, átlátszó 32×32 pixeles PNG-ket. Első kiadási készletként tervezz 6 arcot, 12 frizurát és 12 ruhát. Kulcspontok egy közös sablonon szerepeljenek, így a szem, hajvonal, váll és ruhanyak minden elemen ugyanoda esik. Készíts külön hátsó és elülső réteget a hosszú frizurákhoz.
- Rajzolási sorrend legyen hátsó haj, fej és bőr, ruha, arcrészletek, elülső haj, kiegészítő. Legyen közös fényirány és korlátozott paletta. Az elemek egész pixelen igazodjanak. Előnézetben használj 1×, 3× és 5× nagyítást élsimítás nélkül. A gyártás során vizsgáld meg az elemeket natív méretben és atlaszlapon is.
- Az `Avatar.tsx` közös megjelenítője ugyanabból a mentett összeállításból dolgozzon a profilválasztóban, a karakterlapon és a harci HUD-ban. A harcban külön teljes alakos mozgássor kell, azonos ruhaszínekkel és felismerhető kasztsziluettel.
- Ments verziózott megjelenésadatot stabil elem- és színazonosítókkal. A régi mentés nyíljon meg régi portréval, és kínáljon külsőváltást. Az előnézet maradjon látható, miközben a játékos arcot, hajat vagy ruhát választ.
- **Kész**, ha minden elem 32×32, saját forrásfájllal szerepel a készletben, a kombinációk ellenőrzőlapján nincs elcsúszás, a kiválasztott összeállítás újratöltés után is egyezik, és 360 px-en végigvihető a létrehozás.

## 2. Harc és teljes felület

- A Harcos–Felderítő párbajjal állítsd be a vizuális minőséget. Rajzolj várakozó pózt, felkészülést, csapást vagy lövést, találati reakciót, blokkot, kitérést, visszaállást és kiütést. Az ÉP, a találat és az opcionális hang ugyanahhoz a kontaktponthoz tartozzon. Az íjvessző a célponthoz, a pajzshoz vagy a kitérő hős mellé érkezzen.
- Ezután dolgozd ki a Mágus varázslatát, az Árnypenge két külön ütését, a Paladin három állását, a Bárd ritmusát, a Druida alakjait és a Nekromanta három idézését. A maradék kasztokhoz és szörnyekhez rendelj saját támadópózt és reakciót. Az idézett lény jelenjen meg, támadjon, majd vonuljon vissza vagy tűnjön el a motor állapota szerint.
- A `battleTimeline.ts` adataiból előre számítsd ki a kontaktok állapotát. A React felület a narráció, ÉP és vezérlők változásakor frissüljön. A folyamatos mozgást izoláld a színpadon. A képsebesség, szünet, léptetés, átugrás, háttérbe váltás és újranézés ugyanabból az idővonalból dolgozzon.
- Az elfogadott referencia alapján igazítsd a várost, fogadót, karakterlapot, boltokat, kazamatát, bányát és városnegyedet. Helyszínenként legyen világos elsődleges művelet. Mobilon legyen rövidebb a fejléc, a helyszínlista legyen könnyen elérhető, a státuszoknak legyen olvasható szövege és fókuszjelzése.
- **Kész**, ha minden támadástípus mindkét oldalról olvasható, a kontakt és az ÉP-változás egyezik, és minden lejátszási módban ugyanaz a végeredmény és mentett jutalom.

## 3. Blackjack egy játszható asztalon

- Készíts külön asztalnézetet filccel, paklival, dobóhellyel, tétzsetonokkal, banki és játékosi kézhellyel. A kártyák saját előlapot és hátlapot kapjanak. Az érték kis kijelzőn is legyen olvasható. A jelenlegi mentés rangokat tárol. A kártyaszínhez vagy használj stabil vizuális jelölést, vagy külön, tesztelt szabály- és mentésmódosítással vezess be paklit.
- Osztáskor a tétzseton csússzon a helyére, a lapok egyenként érkezzenek a pakliból, és az érték az érkezéskor frissüljön. Húzáskor egy lap érkezzen. Megálláskor forduljon fel a banklap, majd játssza le sorban a motor által visszaadott banki lapokat. Kifizetéskor a zsetonmozgás a mentett eredményt jelenítse meg.
- Az animáció a visszaigazolt nyilvános állapotot játssza le. Fedett lap értéke csak a felfedéskor kerüljön a kliensnek küldött adatokba, a DOM-ba és a felolvasott szövegbe. Gyors kattintás, hálózati hiba, frissítés és visszalépés után lehessen folytatni a visszaigazolt partit.
- **Kész**, ha tesztelt a természetes blackjack, az ász, a túllépés, a döntetlen és a banki húzás. A virtuális arany egyetlen alkalommal változzon a motor elszámolása szerint. Csökkentett mozgásnál rövid áttűnés mutassa a lapváltozásokat.

## 4. Szerencsekerék saját jelenettel

- Adj a keréknek külön színpadot a kártyaszobán belül. Legyen fix felső mutató, jól elkülönülő mezőszín és olvasható nyereményfelirat. A rézperem, a középső tengely és a mutató együtt tegye térbelivé.
- A jóváhagyott mező legyen a cél. A mozgás felgyorsulásból, kigurulásból és lefékezésből álljon. A mutató a mezőhatároknál jelezzen. Megálláskor a nyertes mező és a jóváírt arany egyszerre kapjon visszajelzést. Újranyitáskor a már mentett eredmény álló helyzetben jelenjen meg.
- **Kész**, ha mind a hat mező középre kerül a mutató alatt, a jutalom mindig egyezik a mentett mezővel, és az éjfél, frissítés, hálózati újrapróbálás vagy gyors kattintás nem ad második nyereményt. Zene és effekt legyen külön némítható, ha mindkettő készül.

## 5. Optimalizálás és kiadás előtti próba

- Válaszd le a szobánkénti kódot és betöltést. A belépéshez és az első helyszínhez szükséges képek legyenek elsőbbségben. Használj méretezett háttereket, és csak a megnyitott helyszínhez szükséges hangot és sprite-atlaszt töltsd be. Mérd a `Game.tsx` másodpercenkénti frissítését, és korlátozd az időzítőt a visszaszámlálót használó elemekre.
- Javasolt induló cél Chrome-ban, 4× CPU-lassítással és rögzített mobilhálózati profillal. Legyen legfeljebb 350 kB tömörített JS és 1 MB teljes átvitel az első játszható képernyőig. Célozd a 2,5 s alatti LCP-t, a 0,1 alatti CLS-t és a 33 ms alatti p95 képkockaidőt az animációs jelenetekben. Azonos profilban rögzíts előtte és utána legalább három futást, majd valódi középkategóriás mobilon ellenőrizd a játékot.
- Futtasd a buildet, lintet, motor- és böngészőteszteket. Adj külön próbát touch-ra, billentyűzetre, 360 px-re, csökkentett mozgásra, új és korábbi mentésre. A fiókos kiadás előtt két elkülönített fiókkal próbáld végig az éleshez hasonló Supabase-környezetet.
- A kiadásra szánt grafika, hang és betűtípus forrását és kereskedelmi felhasználhatóságát rögzítsd. Adj friss áruházképeket és rövid játékvideót. Az első játékospróbán legalább öt új játékos jusson el külső segítség nélkül az első jutalomig. A teszt során talált elakadások kapjanak prioritást új tartalom előtt.

## Beadható Codex-feladat

> Dolgozz a kiadási terv sorrendjében az aktív Pecsétváros-felületen. Rögzíts mérési alapot, majd adj át egy végigjátszható referenciaútvonalat saját, egyenként 32×32 pixeles haj-, arc- és ruharétegekkel, valamint teljes Harcos–Felderítő mozgássorral. Ezen a minőségen dolgozd ki a többi nézetet és kasztot. Építs külön animált blackjackasztalt és kereket a mentett játékeredményekből. Szakaszonként add át a módosított fájlokat, a mobil és asztali képeket vagy rövid videót, a teszteredményeket és a mért teljesítményt. A végén ellenőrizd a régi mentéseket, az egyszeri elszámolásokat és az újranyitást. A teszteléshez használj virtuális aranyat.
