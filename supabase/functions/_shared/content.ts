import { attributes, integer, mainAttr, seeded, type Enemy, type HeroClass, type Item, type Offer, type Random, type Shop, type Slot, type Expedition } from './model.ts'

export const regions = [
  { name: 'Ködvám erdeje', task: 'Szerezz két hiteles vámpecsétet.', token: 'vámpecsét', foe: 'Nyugtafaló vadkan', image: 'monsters/goblin.png' },
  { name: 'Tintaláp', task: 'Találj két elszökött tintapacát.', token: 'tintapaca', foe: 'Tintanyakú lidérc', image: 'monsters/wisp.png' },
  { name: 'Csorba-hágó', task: 'Gyűjts két elveszett határkövet.', token: 'határkő', foe: 'Vándorló útakadály', image: 'monsters/golem1.png' },
  { name: 'A Rézrév', task: 'Szerezz két hamis révjegyet.', token: 'révjegy', foe: 'Mélységi jegyellenőr', image: 'monsters/kraken.png' },
]
const clearings = ['A ferde útjelzőnél', 'A suttogó hídnál', 'A gazdátlan tábortűznél', 'Az elázott őrbódénál', 'A rozsdás sorompónál', 'A ködös gázlónál', 'A mohos mérföldkőnél', 'A vándorárus sátránál', 'A törött harangnál', 'A lezárt határon']
const stories = [
  ['Vizsgáld át a szétszórt iratokat.', 'Kísérd haza az eltévedt postást.', 'Segíts kereket cserélni a kordén.'],
  ['Kérd el a révész jegyzékét.', 'Húzd ki a csizmást a sárból.', 'Rázd fel a bóbiskoló őrt.'],
  ['Olvasd el a rejtjeles cetlit.', 'Tereld el a csámcsogó trollt.', 'Terítsd ki a vizes térképet.'],
  ['Kövess egy különös lábnyomot.', 'Fogd meg a szökött málhás kecskét.', 'Kösd vissza a híd kötelét.'],
]
const incidents = [
  ['Az odvas vámtölgy','Az elszakadt postazsák','A ködbe veszett vadőr','A hamis erdőjegy','Az üres madárles','A viasszal lezárt ösvény'],
  ['Az elsüllyedt tintatartó','A nádasba szorult ladik','A kék lábnyom','A lápi levélváltó','A szivárgó gát','A békák pecsétje'],
  ['A kettéhasadt határkő','Az elakadt kötélpálya','A hó alatti jel','A kőfejtő számlája','A visszhangos tárna','A szakadék pereme'],
  ['Az eltűnt menetlevél','A zátonyra futott komp','A rézgarasos háló','A révész tanúja','A kikötői lánc','Az apály ajándéka'],
]
const sharedIncidents = ['A vándorbíró tanúja','A lerobbant postakocsi','A kettős fuvarlevél','Az eltévedt küldönc']
const responses = [
  ['Vesd össze a jeleket a jegyzékkel.','Kutasd át a veszélyes átjárót.','Adj másolatot a térképésznek.'],
  ['Kérdezd ki a szemtanút.','Szabadítsd ki a rakományt.','Vállald el a szállítást.'],
  ['Kövess egy friss nyomot.','Biztosítsd az átkelőt.','Értékesítsd a talált anyagot.'],
  ['Vizsgáld meg az aláírást.','Szembesítsd a hamisítót.','Vidd el a küldeményt.'],
]
const regionalChoices = [
  [
    ['Olvasd le a tölgy kérgébe nyomott címert.','Mássz fel a korhadt vámőrlesre.','Mutasd meg a kerülőt a favágóknak.'],
    ['Párosítsd a leveleket a viaszlenyomatokkal.','Szedd össze a patakba hullott küldeményeket.','Vidd célba a sürgős levelet.'],
    ['Keresd az erdőőr csizmanyomát.','Vezesd ki az őrt a ködből.','Rajzold térképre a biztonságos ösvényt.'],
    ['Hasonlítsd össze a két erdőjegyet.','Állítsd meg a hamis jegyek árusát.','Kísérd a tanút a vámházig.'],
    ['Nézd át a lesben hagyott naplót.','Erősítsd meg a les roskadó lábát.','Vidd el a madárszámlálást a fogadósnak.'],
    ['Vegyél mintát a vörös viaszból.','Tereld el az ösvényt őrző vadkant.','Kísérj át egy szekeret a mellékúton.'],
  ],[
    ['Vesd össze a kupakot a tintafolttal.','Merülj le az elsüllyedt ládához.','Szűrd ki a megmenthető festéket.'],
    ['Vizsgáld meg a ladik lajstromjelét.','Húzd partra a ladikot.','Szállítsd át a nádvágó kosarait.'],
    ['Kövesd a kék lábnyomot.','Csald el a lidércet a pallóról.','Jelöld meg a gázlót a hajósnak.'],
    ['Kérd ki az elkallódott levelet.','Kelj át vele a korhadt pallón.','Vállald az esti kézbesítést.'],
    ['Vizsgáld meg a zsilipen maradt tintát.','Tömd be a gát repedését.','Hordj nádkévét a gátőrnek.'],
    ['Másold le a békanyomos iratot.','Mentsd ki az irattárost a sárból.','Gyűjts tiszta agyagot a fazekasnak.'],
  ],[
    ['Illeszd össze a határkő két felét.','Ékeld ki a felette billegő sziklát.','Szállítsd le a törmeléket.'],
    ['Olvasd le a kötélpálya fuvarjegyét.','Engedd le az elakadt csillét.','Vállalj egy fordulót a kötélcsörlőn.'],
    ['Seperd le a havat a vésett jelről.','Vágj lépcsőket a jeges lejtőbe.','Vezesd át az öszvérhajcsárt.'],
    ['Ellenőrizd a kőfejtő számláját.','Állj ki a ki nem fizetett rakodókért.','Mérd újra a szállítmányt.'],
    ['Keresd meg a jelzett tárnaágat.','Hozd ki az eltévedt bányászt.','Vigyél lámpaolajat az aknához.'],
    ['Vizsgáld meg a perembe vert karót.','Feszíts mentőkötelet a hasadék fölé.','Emeld át a málhát a túlpartra.'],
  ],[
    ['Vesd össze a menetlevelet a révnaplóval.','Ússz a sodródó irattáska után.','Vidd el a másolatot a kapitánynak.'],
    ['Keresd meg a komp eredeti jegytömbjét.','Vontasd le a kompot a zátonyról.','Rakodj át két hordót a dereglyére.'],
    ['Vizsgáld meg a hálóba akadt érmét.','Szabadítsd ki a hálót a sodrásból.','Foltozd be a halász szakadt varsáját.'],
    ['Hallgasd meg a révész tanúját.','Kísérd őt a vámőrök elé.','Evezz át az idézéssel a túlpartra.'],
    ['Olvasd le a láncszem sorszámát.','Oldd ki a beszorult kikötőláncot.','Zsírozd meg a parti csörlőt.'],
    ['Keresd meg az iszapban a révjegyet.','Hozd ki a homokpadon rekedt hajóst.','Válogasd szét a partra mosott rezet.'],
  ],
]
export function nextRegion(offer: Offer) {
  return (offer.region+1+(offer.cost===20?1:0))%regions.length
}
export function secondLeg(t: Expedition) {
  return t.version === 2 && (t.step > 5 || (t.step === 5 && t.stage === 'trail'))
}
export function tripRegion(t: Expedition) {
  return secondLeg(t) ? t.secondRegion ?? t.offer.region : t.offer.region
}
export function settlement(t: Expedition, level: number) {
  const complete = t.version === 2 ? (t.firstClues ?? 0)>=2 && t.clues-(t.firstClues ?? 0)>=2 : t.clues>=2
  const score=t.heroism+(complete?6:0)
  const multiplier=score>=40?1.35:score>=30?1.2:score>=20?1.1:1
  const base=(35+level*15)*t.offer.cost/10
  return {complete,multiplier,base,xp:Math.round(base*multiplier),gold:(35+level*8)*t.offer.cost/10,honor:t.offer.cost}
}
export function encounter(trip: Expedition) {
  if(trip.version===2){
    const region=tripRegion(trip), step=trip.step%5
    const rng=seeded(trip.seed+region*977)
    const deck=[0,1,2,3,4,5,6+(secondLeg(trip)?2:0),7+(secondLeg(trip)?2:0)]
    for(let i=deck.length-1;i>0;i--){const j=integer(rng,0,i);[deck[i],deck[j]]=[deck[j],deck[i]]}
    const id=deck[step], title=id<6?incidents[region][id]:sharedIncidents[id-6]
    const coin=4+id*2, lines=id<6 ? regionalChoices[region][id] : responses[id-6]
    const options=[
      {text:lines[0],clue:true,glory:1+id%3,gold:0,hint:'Nyom · '+regions[region].token},
      {text:lines[1],clue:false,glory:5,gold:0,hint:'Hőstett'},
      {text:lines[2],clue:false,glory:2,gold:coin,hint:'+'+coin+' arany'},
    ]
    const shift=integer(rng,0,2)
    return {title,options:[...options.slice(shift),...options.slice(0,shift)]}
  }
  const rng = seeded(trip.seed + trip.step * 977)
  const region = regions[trip.offer.region]
  const lines = stories[integer(rng, 0, stories.length - 1)]
  const options = lines.map((text, i) => ({ text, glory: i === 0 ? 2 : i === 1 ? 5 : 3, clue: i === 0, gold: i === 2 ? 8 : 0, hint: i === 0 ? 'Nyom: ' + region.token : i === 1 ? 'Hőstett' : '8 arany' }))
  const shift = integer(rng, 0, 2)
  return { title: clearings[trip.step] ?? clearings[9], options: [...options.slice(shift), ...options.slice(0, shift)] }
}
export function offers(rng: Random): Offer[] {
  const first = integer(rng, 0, 3)
  return [{region: first, cost: 10, wait: 2}, {region: (first + integer(rng, 1, 3)) % 4, cost: 20, wait: 4}]
}
const gear: Record<Slot, string[]> = {
  weapon: ['Rézhegyű bot', 'Csorba szablya', 'Őrségi szurony'], head: ['Tintafoltos csuklya', 'Futársisak'],
  chest: ['Rézbőr mellény', 'Vámőri vért'], boots: ['Lápi csizma', 'Postásbakancs'], shield: ['Kocsmaajtó-pajzs', 'Pecsételt pajzs'],
  gloves: ['Futárkesztyű', 'Lemezkesztyű'], belt: ['Rézcsatos öv', 'Vámosok derékszíja'], necklace: ['A révész medálja', 'Ezüst nyaklánc'],
  ring: ['Pecsétgyűrű', 'Zöldköves gyűrű'], charm: ['Vándor talizmánja', 'Lápi szerencsekő'],
}
const weapons = {str:['Csorba szablya','Őrségi szurony'],dex:['Vadászíj','Őrségi tőr'],int:['Rézhegyű bot','Tintakő pálca']}
export function item(rng: Random, level: number, slot: Slot, rarity = rng() < .18 ? 1 : 0, cls?: HeroClass): Item {
  const power = Math.round((4 + level * 1.35) * (1 + rarity * .5))
  const id = Array.from({length: 3}, () => integer(rng, 0, 0xffffffff).toString(36)).join('-')
  const names = slot === 'weapon' && cls ? weapons[mainAttr[cls]] : gear[slot]
  const name = names[integer(rng, 0, names.length - 1)]
  const jewelry = slot === 'necklace' || slot === 'ring' || slot === 'charm'
  const bonus = jewelry ? {attr: attributes[integer(rng, 0, attributes.length - 1)], value: Math.max(1, Math.round(power / 3))} : undefined
  return { id, slot, name, rarity, atk: slot === 'weapon' ? power : 0, def: slot === 'weapon' || jewelry ? 0 : power, price: power * 5 + rarity * 10, ...(bonus && {bonus}) }
}
export function shopStock(rng: Random, level: number, shop: Shop, cls: HeroClass): Item[] {
  const types: Slot[] = shop === 'magic'
    ? ['necklace', 'ring', 'charm', 'weapon', 'head', 'boots']
    : ['chest', 'weapon', 'boots', 'gloves', 'belt', cls === 'Harcos' ? 'shield' : 'head']
  return types.map(slot => item(rng, level, slot, undefined, cls))
}
const archetypes: HeroClass[] = ['Harcos', 'Felderítő', 'Mágus']
export function enemy(name: string, level: number, cls: HeroClass, sprite: string, power = 1): Enemy {
  return { name, lvl: level, cls, hp: Math.round((35 + level * 11) * power), atk: (5 + level * 2.2) * power, armor: Math.min(.25, level * .012), luck: 3 + level, shield: cls === 'Harcos', sprite }
}
export function rivals(rng: Random, level: number) {
  const names = ['Rozsdás Rezső', 'Ködjáró Kati', 'Doktor Tintás', 'Kormos Klára', 'Rézfülű Rudi', 'Vakmerő Vica']
  const start = integer(rng, 0, names.length - 1)
  return archetypes.map((cls, i) => enemy(names[(start + i) % names.length], Math.max(1, level + i - 1), cls, 'portraits/' + ((start + i) % 14 + 1) + '.png', .76 + i * .12))
}
export const bosses = [
  ['A Sorszámőr', 'goblin'], ['Iratmoly Irén', 'wisp'], ['A Nedves Bélyegző', 'golem1'], ['Másolatmester', 'wizard'], ['Rézkapu Rudi', 'golem2'],
  ['A Pincejegyző', 'demon'], ['Nyolckarú Irattáros', 'kraken'], ['A Tintaszellem', 'wisp'], ['Az Ólompecsét', 'golem2'], ['A Főpecsétőr', 'wizard'],
] as const
export function dungeonEnemy(floor: number) {
  const [name, portrait] = bosses[floor]
  return enemy(name, 10 + floor, archetypes[floor % 3], 'monsters/' + portrait + '.png', .8 + floor * .055)
}
export const archiveGuards = [
  enemy('Rézlapok őre',20,'Paladin','monsters/golem2.png',1.25),
  enemy('A visszhang írnoka',22,'Bárd','monsters/wisp.png',1.3),
  enemy('Gyökérkötő',24,'Druida','monsters/golem1.png',1.35),
  enemy('Az utolsó levéltáros',26,'Nekromanta','monsters/demon.png',1.4),
]
