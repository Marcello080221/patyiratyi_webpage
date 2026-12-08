# Pecsétváros

Magyar nyelvű fantasy szerepjáték asztali és mobilböngészőkre. A várostérképen a fogadóban lehet expedícióra indulni. A karakterlap mutatja a felszerelés, a bájitalok és a drágakövek hatását. Az első számozott kazamata a 10. szintet elérő hősnek ad kulcsot az expedíció végén.

## Helyi futtatás

Node.js 24 és npm szükséges. A projektmappában futtasd az alábbi parancsokat.

```powershell
npm.cmd ci
npm.cmd run dev
```

Nyisd meg a Vite által kiírt helyi címet. Supabase-beállítások nélkül a játék a böngészőbe ment. A fejléc mutatja a mentés módját. A korábbi béta hőse az eredeti böngészőben, azonos webcímen ajánlható fel átvitelre üres karakterhely esetén.

## Fiókos mentés Supabase-ben

Az új tesztprojekt nyilvános címét és publishable kulcsát a `.env.example` szerint add meg a `.env.local` fájlban. A Vite indításkor olvassa be ezeket. A szerveroldali titkok a Supabase-nél maradnak.

```powershell
npx.cmd supabase login
npx.cmd supabase link --project-ref PROJEKT_AZONOSITO
npx.cmd supabase db push
npx.cmd supabase functions deploy game
```

Az Authentication beállításaiban a Site URL és az engedélyezett átirányítások között szerepeljen a játék tényleges címe. Az e-mailes regisztráció és a jelszó-visszaállítás külső játékosok számára a projekt saját SMTP-szolgáltatóját igényli. Az adatbázismigráció és a `game` függvény együtt kezeli az ütköző mentéseket. [Supabase levelezés](https://supabase.com/docs/guides/auth/auth-smtp)

A meglévő FTP-telepítés a `dist` könyvtárat publikálja. Fiókos kiadásnál a GitHub Actions az azonos nevű `VITE_SUPABASE_URL` és `VITE_SUPABASE_PUBLISHABLE_KEY` repository variable értékét építi a kliensbe.

## Ellenőrzés

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd run test:ui
```

A böngészős tesztek telepített Chrome-ot használnak. Elkülönített helyi Vite-példányt indítanak, és külön asztali, illetve mobilos böngészőkörnyezetben játszanak.

A játékbeli **Alkotók és források** menüben elérhetők a grafikák kreditjei. Az eredeti játék mechanikáihoz gyűjtött hivatkozások a projekt kutatási jegyzetében vannak. [Kutatási jegyzet](docs/kutatas.md) · [Helyszínrajzok](docs/illustrations.md)
