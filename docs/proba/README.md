# Pecsétváros · helyi kiadási próba

Az eredeti és új mappák azonos Chrome-beállításokat használnak. A Playwright teszt 4× CPU-lassítást, 50 ms késleltetést és 1 500 000 bájt/s letöltési korlátot állít be. A böngésző gyorsítótára ki van kapcsolva. A mérés a profilválasztón készült, a belépést követő térkép és további játékelemek külön töltődnek le.

| Nézet | Eredeti medián LCP | Új medián LCP |
|---|---:|---:|
| 360 px | 300 ms | 288 ms |
| 390 px | 312 ms | 300 ms |
| 1440 px | 312 ms | 292 ms |

Nézetenként három futás történt. A CLS mindegyikben nulla. Az erőforrások összes kódolt mérete a HTML nélkül 619 252 bájtról 622 445 bájtra nőtt. A gyakorlóharc elején 45 böngészőbeli animációs időköz 95. percentilise 10,1 ms volt mindkét változatnál. Ez rövid mintavétel, a képkockák tényleges megjelenítését és a hosszú harcok költségét külön kell vizsgálni.

A portrék.png ellenőrzőlapon oszloponként frizura, soronként ruha, 12 soronként arc változik. A scripts/portraits.mjs állítja elő a 36 külön PNG-t és az ellenőrzőlapot.

Az új pixelgrafika a projekt saját generátorából készül. A minijátékok asztalát, lapjait és tárcsáját CSS rajzolja. A lapok színjele a rang és a pozíció alapján választott díszítés. A harc hangjait a böngésző szintetizálja. A felület rendszerbetűket használ. A korábbi képek forrásaihoz lásd a docs/illustrations.md és a public/art alatti kreditfájlokat. A hiányos eredetű régi képek kereskedelmi felhasználhatósága nyitott kérdés.

A fizikai telefonos mérés, az öt új játékossal végzett próba és a fiókos Supabase-ellenőrzés még hátravan.
