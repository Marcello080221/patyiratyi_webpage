import { attributes, classes, dayKey, defaultLook, lookLimits, integer, mainAttr, requireRule, seeded, slots, type Hero, type HeroClass, type Look, type Item, type Gem, type Random, type Slot, type Attribute, type Attrs } from './model.ts'
import { item, offers, rivals, shopStock } from './content.ts'
import { district, resources } from './city.ts'

function rec(value: unknown): Record<string, unknown> {
  requireRule(value && typeof value === 'object' && !Array.isArray(value), 'A mentés formátuma hibás.')
  return value as Record<string, unknown>
}
function num(value: unknown, min = 0, max = 1_000_000_000) {
  requireRule(typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max, 'A mentésben hibás számérték szerepel.')
  return value
}
function list<T>(value: unknown, parse: (v: unknown) => T, max = 10000) {
  requireRule(Array.isArray(value) && value.length <= max, 'A mentésben hibás lista szerepel.')
  return value.map(parse)
}
function label(value: unknown, max: number) {
  requireRule(typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max, 'Adj meg egy érvényes nevet.')
  return value.trim()
}
export function lookOf(value: unknown): Look {
  const obj = rec(value ?? defaultLook)
  const look: Look={...defaultLook}
  for(const key of Object.keys(lookLimits) as (keyof typeof lookLimits)[]){
    look[key]=num(obj[key] ?? defaultLook[key],0,lookLimits[key])
  }
  if(obj.pixel!==undefined){
    const pixel=rec(obj.pixel)
    requireRule(pixel.version===1,'Ismeretlen portréverzió.')
    look.pixel={version:1,face:num(pixel.face,0,5),hair:num(pixel.hair,0,11),coat:num(pixel.coat,0,11)}
  }
  return look
}
function attribute(v: unknown) {
  requireRule(attributes.includes(v as Attribute), 'Ismeretlen tulajdonság.')
  return v as Attribute
}
function gem(v: unknown): Gem {
  const g = rec(v)
  return {t: g.t === 'all' ? 'all' : attribute(g.t), lv: num(g.lv, 1, 100000), size: num(g.size, 0, 2)}
}
function oldItem(v: unknown): Item {
  const it = rec(v)
  requireRule(slots.includes(it.slot as Slot), 'Ismeretlen felszereléshely.')
  return {id: label(it.id, 80), name: label(it.name, 100), slot: it.slot as Slot, rarity: num(it.rarity, 0, 3), atk: num(it.atk), def: num(it.def), price: num(it.price), ...(it.socket ? {socket: gem(it.socket)} : {})}
}
export function newHero(name: string, cls: HeroClass, look: Look, now: number, rng: Random): Hero {
  requireRule(classes.includes(cls), 'Ismeretlen kaszt.')
  const attrs = {str: 5, dex: 5, int: 5, con: 5, lck: 5}
  attrs[mainAttr[cls]] = 10
  const hero: Hero = { schema: 1, name: label(name, 32), cls, look: lookOf(look), attrs, lvl: 1, xp: 0, gold: 100, thirst: 100, mushrooms: 2, points: 0,
    inv: [], eq: {weapon: item(rng, 1, 'weapon', 0, cls)}, buffs: [], gems: [], mine: 1, day: dayKey(now), beers: 0, arenaWins: 0, honor: 0,
    arenaAt: 0, rivals: rivals(rng, 1), dungeonAt: 0, floors: 0, key: false, offers: offers(rng), trip: null, stock: {smith: shopStock(rng, 1, 'smith', cls), magic: shopStock(rng, 1, 'magic', cls)},
    cards: null, chest: [], note: 'A fogadós két munkát is félretett neked.', seed: integer(rng, 1, 0xffffffff) }
  if (cls === 'Harcos') hero.eq.shield = item(rng, 1, 'shield', 0)
  district(hero,now)
  return hero
}
export function importHero(value: unknown, now: number, rng: Random) {
  const old = rec(value)
  const cls = (old.cls === 'Tolvaj' ? 'Felderítő' : old.cls) as HeroClass
  const h = newHero(label(old.name, 32), cls, lookOf(old.look), now, rng)
  h.lvl = num(old.lvl, 1, 10000); h.xp = num(old.xp); h.gold = num(old.gold, 0, Number.MAX_SAFE_INTEGER)
  h.thirst = num(old.energy, 0, 10) * 10; h.mine = num(old.mine ?? 1, 1, 100); h.points = num(old.points ?? 0)
  const a = rec(old.attrs)
  h.attrs = Object.fromEntries(attributes.map(k => [k, num(a[k], 1, 1000000)])) as Attrs
  h.inv = list(old.inv, oldItem, 20)
  const eq = rec(old.eq)
  for (const slot of slots) {
    if (eq[slot]) { const it = oldItem(eq[slot]); requireRule(it.slot === slot, 'Hibás felszereléshely.'); h.eq[slot] = it }
    else if (slot !== 'shield') delete h.eq[slot]
  }
  const ids = [...h.inv, ...Object.values(h.eq)].map(it => it.id)
  requireRule(ids.length === new Set(ids).size, 'A mentésben ismétlődő tárgy található.')
  h.gems = list(old.gems ?? [], gem)
  h.buffs = list(old.buffs ?? [], v => { const b = rec(v); return { a: attribute(b.a), until: num(b.until, 0, Number.MAX_SAFE_INTEGER) } }).filter(b => b.until > now)
  h.stock = {smith: shopStock(rng, h.lvl, 'smith', cls), magic: shopStock(rng, h.lvl, 'magic', cls)}
  h.rivals = rivals(rng, h.lvl)
  h.imported = true
  h.note = 'A béta hősöd és a felszerelése megérkezett.'
  return h
}
export function refreshDay(h: Hero, now: number) {
  const d=district(h,now)
  if(d.construction && d.construction.until<=now){
    Object.assign(d.fortress,resources(d,d.construction.until))
    d.fortress[d.construction.building]++
    delete d.construction
  }
  const day = dayKey(now)
  if (h.day !== day) {
    delete h.board
    const rng = seeded(h.seed + Number(day.replaceAll('-', '')))
    h.day = day; h.thirst = 100; h.beers = 0; h.arenaWins = 0
    h.stock = {smith: shopStock(rng, h.lvl, 'smith', h.cls), magic: shopStock(rng, h.lvl, 'magic', h.cls)}
    if (!h.trip) h.offers = offers(rng)
    h.rivals = rivals(rng, h.lvl)
  }
  h.buffs = h.buffs.filter(b => b.until > now)
  return h
}
