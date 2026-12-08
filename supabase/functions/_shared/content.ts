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
export function encounter(trip: Expedition) {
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
