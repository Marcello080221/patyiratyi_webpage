import type { District, CityCommand } from './city.ts'
export const classes = ['Harcos', 'Felderítő', 'Mágus', 'Ork berserker', 'Paladin', 'Árnypenge', 'Druida', 'Bárd', 'Nekromanta', 'Démonlovag', 'Rúnakovács', 'Sárkányőr'] as const
export type HeroClass = typeof classes[number]
export const attributes = ['str', 'dex', 'int', 'con', 'lck'] as const
export type Attribute = typeof attributes[number]
export type Attrs = Record<Attribute, number>
export const slots = ['weapon', 'head', 'chest', 'gloves', 'belt', 'boots', 'necklace', 'ring', 'charm', 'shield'] as const
export type Slot = typeof slots[number]
export type Shop = 'smith' | 'magic'
export type Look = { portrait: number; skin: number; hair: number; hairColor: number; nose: number; hat: number; eyeColor: number; eyes: number; mouth: number }
export const defaultLook: Look = { portrait: 0, skin: 0, hair: 1, hairColor: 1, nose: 0, hat: 0, eyeColor: 0, eyes: 0, mouth: 0 }
export const lookLimits: Look = { portrait: 30, skin: 9, hair: 5, hairColor: 6, nose: 3, hat: 3, eyeColor: 5, eyes: 3, mouth: 3 }
export const attrNames: Record<Attribute, string> = { str: 'Erő', dex: 'Ügyesség', int: 'Értelem', con: 'Kitartás', lck: 'Szerencse' }
export const slotNames: Record<Slot, string> = {
  weapon: 'Fegyver', head: 'Fejfedő', chest: 'Vért', gloves: 'Kesztyű', belt: 'Öv',
  boots: 'Lábbeli', necklace: 'Nyaklánc', ring: 'Gyűrű', charm: 'Talizmán', shield: 'Pajzs',
}
export const mainAttr = { Harcos: 'str', Felderítő: 'dex', Mágus: 'int', 'Ork berserker': 'str', Paladin: 'str', Árnypenge: 'dex', Druida: 'int', Bárd: 'dex', Nekromanta: 'int', Démonlovag: 'str', Rúnakovács: 'str', Sárkányőr: 'str' } as const satisfies Record<HeroClass, Attribute>
export const classText: Record<HeroClass, string> = {
  Harcos: 'Pajzzsal a fizikai támadások 25%-át kivédi.',
  Felderítő: 'A fizikai támadások elől 50% eséllyel kitér.',
  Mágus: 'Varázslata átjut a páncélon, a pajzson és a kitérésen.',
  'Ork berserker': 'Fél életerő alatt 40%-kal nagyobbat sebez.',
  Paladin: 'Szent vértje minden elszenvedett sebzést 18%-kal csökkent.',
  Árnypenge: 'Kritikus találatának esélye 20 százalékponttal nagyobb.',
  Druida: 'Minden harmadik saját támadásakor visszanyeri maximális életereje 15%-át.',
  Bárd: 'A csatadal minden harmadik támadását 50%-kal erősíti.',
  Nekromanta: 'A célponttól elvett életerő 20%-át magába szívja.',
  Démonlovag: 'Első támadása 60%-kal erősebb.',
  Rúnakovács: 'Rúnakalapácsa figyelmen kívül hagyja az ellenfél páncéljának 75%-át.',
  Sárkányőr: 'Ősi pikkelyei 30%-kal több maximális életerőt adnak.',
}
export const rarities = ['Közönséges', 'Ritka', 'Epikus', 'Legendás']
export const capacity = 20
export const minute = 60_000
export type Gem = { t: Attribute | 'all'; lv: number; size: number }
export type Item = { id: string; name: string; slot: Slot; rarity: number; atk: number; def: number; price: number; socket?: Gem; bonus?: {attr: Attribute; value: number}; art?: 'epic' }
export type Offer = { region: number; cost: number; wait: number }
export type Expedition = { offer: Offer; seed: number; step: number; heroism: number; clues: number; stage: 'trail' | 'battle' | 'loot' | 'rest' | 'finish'; until: number; loot: Item; midLoot?: boolean }
export type Enemy = { name: string; cls: HeroClass; lvl: number; hp: number; atk: number; armor: number; luck: number; shield: boolean; sprite: string }
export type Hit = { who: 'p' | 'e'; dmg: number; kind: 'hit' | 'crit' | 'block' | 'dodge'; ph: number; eh: number }
export type Replay = { enemy: Enemy; player?: Enemy; maxHp: number; events: Hit[]; won: boolean }
export type Cards = { bet: number; hand: number[]; dealer: number[]; phase: 'play' | 'done'; result: string }
export type Hero = {
  schema: 1; name: string; cls: HeroClass; look: Look; lvl: number; xp: number; gold: number; thirst: number; mushrooms: number; points: number;
  attrs: Attrs; inv: Item[]; eq: Partial<Record<Slot, Item>>; buffs: {a: Attribute; until: number}[]; gems: Gem[]; mine: number;
  day: string; beers: number; arenaWins: number; honor: number; arenaAt: number; rivals: Enemy[]; dungeonAt: number; floors: number; key: boolean;
  offers: Offer[]; trip: Expedition | null; stock: Record<Shop, Item[]>; cards: Cards | null; chest: Item[]; note: string; seed: number; district?: District;
}
export type Command =
  | CityCommand
  | { type: 'create'; name: string; cls: HeroClass; look: Look } | { type: 'import'; legacy: unknown }
  | { type: 'start' | 'choose' | 'loot' | 'arena'; index: number }
  | { type: 'fight' | 'resume' | 'finish' | 'beer' | 'dungeon' | 'dig' | 'deep' | 'mineUp' | 'hit' | 'stand' }
  | { type: 'buy' | 'sell' | 'equip' | 'claim'; id: string }
  | { type: 'reroll'; shop: Shop } | { type: 'train'; attr: Attribute } | { type: 'potion'; attr: Attribute; days: number }
  | { type: 'socket'; index: number; slot: Slot } | { type: 'deal'; bet: number }
export type Snapshot = { hero: Hero | null; version: number; serverTime: number; replay?: Replay }
export const xpNeeded = (level: number) => level * 60
export const trainCost = (value: number) => Math.ceil(value * value * 1.5)
export const saleValue = (item: Item) => Math.floor(item.price * 0.4)
export const potionPrices: Record<number, number> = { 0.125: 40, 5: 250, 30: 1200 }
export function total(hero: Hero, attr: Attribute, now: number) {
  const equipmentBonus = Object.values(hero.eq).reduce((sum, item) => {
    const gem = item.socket
    const socketBonus = gem && (gem.t === attr || gem.t === 'all') ? gem.lv : 0
    return sum + socketBonus + (item.bonus?.attr === attr ? item.bonus.value : 0)
  }, 0)
  return Math.round((hero.attrs[attr] + equipmentBonus) * (hero.buffs.some(b => b.a === attr && b.until > now) ? 1.25 : 1))
}
export const dayKey = (now: number) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Budapest', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
export function seeded(seed: number) {
  let state = seed >>> 0
  return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296 }
}
export type Random = () => number
export const integer = (rng: Random, min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min
export function requireRule(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}
