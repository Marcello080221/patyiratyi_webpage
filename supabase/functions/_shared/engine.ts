import { capacity, integer, minute, potionPrices, requireRule as check, xpNeeded, trainCost, saleValue, attributes, slots, type Attribute, type Command, type Hero, type Item, type Random, type Replay, type Expedition, type Enemy } from './model.ts'
import { dungeonEnemy, encounter, enemy, item, offers, regions, rivals, shopStock } from './content.ts'
import { fight, fighter } from './combat.ts'
import { importHero, newHero, refreshDay } from './hero.ts'
import { cityCommand, district } from './city.ts'

function at<T>(arr: T[], index: number) {
  check(Number.isInteger(index) && index >= 0 && index < arr.length, 'Ez a választás már nem érhető el.')
  return arr[index]
}
function pay(h: Hero, cost: number) {
  check(h.gold >= cost, 'Nincs elég aranyad.')
  h.gold -= cost
}
function take(h: Hero, it: Item) { (h.inv.length < capacity ? h.inv : h.chest).push(it) }
function xp(h: Hero, amount: number) {
  h.xp += Math.floor(amount * (1 + Math.min(.25, (h.district?.album.length ?? 0) * .005)))
  while (h.xp >= xpNeeded(h.lvl)) {
    h.xp -= xpNeeded(h.lvl); h.lvl++; h.points += 3
    for (const k of attributes) h.attrs[k]++
  }
}
function stage(h: Hero, expected: Expedition['stage']) {
  check(h.trip && h.trip.stage === expected, 'Az expedíció másik állomáson tart.')
  return h.trip
}
function spendThirst(h: Hero, n: number) { check(h.thirst >= n, 'Nincs elég kalandvágyad.'); h.thirst -= n }
function attr(k: Attribute) { check(attributes.includes(k), 'Ismeretlen tulajdonság.'); return k }
export function cardValue(cards: number[]) {
  let sum = cards.reduce((s, c) => s + Math.min(c, 10), 0)
  if (cards.includes(1) && sum + 10 <= 21) sum += 10
  return sum
}
function cardGame(h: Hero, cmd: Extract<Command, {type: 'deal'}> | {type: 'hit' | 'stand'}, rng: Random) {
  const draw = () => integer(rng, 1, 13)
  if (cmd.type === 'deal') {
    check(h.cards?.phase !== 'play', 'Már folyik egy parti.')
    check(Number.isSafeInteger(cmd.bet) && cmd.bet >= 1 && cmd.bet <= 1000000, 'Érvénytelen tét.')
    pay(h, cmd.bet)
    h.cards = {bet: cmd.bet, hand: [draw(), draw()], dealer: [draw(), draw()], phase: 'play', result: ''}
  }
  const g = h.cards
  check(g && g.phase === 'play', 'Nincs aktív parti.')
  if (cmd.type === 'hit') g.hand.push(draw())
  const player = cardValue(g.hand)
  const natural = g.hand.length === 2 && player === 21
  const dealerNatural = g.dealer.length === 2 && cardValue(g.dealer) === 21
  if (player < 21 && !dealerNatural && cmd.type !== 'stand') return
  if (cmd.type === 'stand' || (player === 21 && !natural)) while (cardValue(g.dealer) < 17) g.dealer.push(draw())
  const dealer = cardValue(g.dealer)
  const payout = player > 21 ? 0 : natural && !dealerNatural ? Math.floor(g.bet * 2.5) : dealerNatural && !natural ? 0 : dealer > 21 || player > dealer ? g.bet * 2 : player === dealer ? g.bet : 0
  h.gold += payout; g.phase = 'done'
  g.result = payout > g.bet ? 'Győzelem! Nyereség: ' + (payout - g.bet) + ' arany.' : payout ? 'Döntetlen. Visszakapod a tétet.' : 'A bank nyert.'
  h.note = g.result
}
export function publicHero(h: Hero) {
  const copy = structuredClone(h)
  if (copy.cards?.phase === 'play') copy.cards.dealer = copy.cards.dealer.slice(0, 1)
  return copy
}
export function applyCommand(saved: Hero | null, cmd: Command, now: number, rng: Random): { hero: Hero; replay?: Replay } {
  check(cmd && typeof cmd === 'object', 'Hiányzó művelet.')
  if (cmd.type === 'create' || cmd.type === 'import') {
    check(!saved, 'Ebben a fiókban már van hős.')
    return {hero: cmd.type === 'create' ? newHero(cmd.name, cmd.cls, cmd.look, now, rng) : importHero(cmd.legacy, now, rng)}
  }
  check(saved, 'Először hozz létre egy hőst.')
  const h = refreshDay(structuredClone(saved), now)
  let replay: Replay | undefined
  const duel = (foe: Enemy) => {
    replay = fight(fighter(h, now), foe, rng)
    if (replay.won) {
      const entries=district(h,now).album
      if (!entries.includes(foe.name)) entries.push(foe.name)
    }
    h.note = replay.won ? 'Győzelem!' : 'Vereség. A felszerelés és az edzés segíthet.'
    return replay.won
  }
  switch (cmd.type) {
    case 'start': {
      check(!h.trip && !h.district?.guard, 'Előbb fejezd be a jelenlegi expedíciót vagy őrszolgálatot.')
      const offer = {...at(h.offers, cmd.index)}
      if ((h.district?.mountUntil ?? 0) > now) offer.wait *= .75
      spendThirst(h, offer.cost)
      h.trip = {offer, seed: integer(rng, 1, 0xffffffff), step: 0, stage: 'trail', heroism: 0, clues: 0, until: 0, loot: item(rng, h.lvl, 'chest', 1)}
      h.note = 'Útnak indultál.'; break
    }
    case 'choose': {
      const trip = stage(h, 'trail')
      const option = at(encounter(trip).options, cmd.index)
      trip.heroism += option.glory; trip.clues += Number(option.clue); h.gold += option.gold
      trip.step++; if (trip.step === 5 || trip.step === 10) trip.stage = 'battle'
      h.note = '+' + option.glory + ' hősiesség.'; break
    }
    case 'fight': {
      const trip = stage(h, 'battle')
      const region = regions[trip.offer.region]
      const won = duel(enemy(region.foe, h.lvl, trip.step === 5 ? 'Harcos' : 'Felderítő', region.image, trip.step === 5 ? .68 : .86))
      if (won) trip.stage = trip.step === 5 ? 'loot' : 'finish'
      else { trip.until = now + minute; trip.stage = 'rest' }
      break
    }
    case 'loot': {
      const t = stage(h, 'loot')
      at([0, 1, 2], cmd.index)
      if (cmd.index === 0) take(h, t.loot)
      if (cmd.index === 1) h.gold += 25 * h.lvl
      if (cmd.index === 2) h.mushrooms++
      t.stage = 'rest'; t.until = now + t.offer.wait * minute
      t.midLoot = true
      h.note = 'A zsákmány a tiéd. A csapat pihenőt tart.'; break
    }
    case 'resume': {
      const t = stage(h, 'rest')
      check(now >= t.until, 'Még tart a pihenő.')
      t.stage = t.step === 5 && t.midLoot ? 'trail' : 'battle'; break
    }
    case 'finish': {
      const t = stage(h, 'finish')
      const score = t.heroism + (t.clues >= 2 ? 6 : 0)
      const bonus = score >= 40 ? 1.35 : score >= 30 ? 1.2 : score >= 20 ? 1.1 : 1
      const reward = Math.round((35 + h.lvl * 15) * bonus * t.offer.cost / 10)
      const gold = (35 + h.lvl * 8) * t.offer.cost / 10
      xp(h, reward); h.gold += gold; h.honor += t.offer.cost
      const found = h.lvl >= 10 && !h.key
      if (found) h.key = true
      h.trip = null; h.offers = offers(rng)
      h.note = 'Expedíció teljesítve! +' + reward + ' XP, +' + gold + ' arany.' + (found ? ' Megtaláltad a Pecsétpince kulcsát!' : ''); break
    }
    case 'beer':
      check(h.mushrooms > 0 && h.beers < 10 && h.thirst < 100, 'Most nem kérhetsz sört.')
      h.mushrooms--; h.beers++; h.thirst = Math.min(100, h.thirst + 20); h.note = 'Felfrissültél.'; break
    case 'arena': {
      check(now >= h.arenaAt, 'A következő arénaharcig még pihenned kell.')
      const foe = at(h.rivals, cmd.index)
      if (duel(foe)) { h.honor += 5; if (h.arenaWins < 10) { xp(h, 12 * foe.lvl); h.arenaWins++; h.note += ' +' + (12 * foe.lvl) + ' XP.' } }
      h.arenaAt = now + 10 * minute; h.rivals = rivals(rng, h.lvl); break
    }
    case 'dungeon': {
      check(h.key && h.floors < 10 && now >= h.dungeonAt, 'A pince most nem hívható ki.')
      h.dungeonAt = now + 60 * minute
      if (duel(dungeonEnemy(h.floors))) {
        h.floors++; xp(h, 75 * h.floors); h.gold += 45 * h.floors
        if (h.floors === 10) take(h, {...item(rng, Math.max(h.lvl, 20), 'weapon', 2), name: 'Pecsétvágó', art: 'epic'})
        else if (rng() < .5) take(h, item(rng, h.lvl, 'head', 1))
        h.note = h.floors === 10 ? 'A Pecsétpince szabad! Megszerezted a Pecsétvágót.' : 'Emelet megtisztítva. +' + (75 * h.floors) + ' XP.'
      }
      break
    }
    case 'buy': {
      const shop = h.stock.smith.some(it => it.id === cmd.id) ? 'smith' : 'magic'
      const it = h.stock[shop].find(it => it.id === cmd.id)
      check(it && h.inv.length < capacity, 'A tárgy elkelt vagy tele a táskád.')
      pay(h, it.price); h.inv.push(it); h.stock[shop] = h.stock[shop].filter(i => i.id !== it.id); h.note = 'Megvetted: ' + it.name; break
    }
    case 'reroll':
      check(cmd.shop === 'smith' || cmd.shop === 'magic', 'Ismeretlen üzlet.')
      pay(h, 20); h.stock[cmd.shop] = shopStock(rng, h.lvl, cmd.shop, h.cls); h.note = 'Megérkezett az új áru.'; break
    case 'equip':
    case 'sell': {
      const i = h.inv.findIndex(it => it.id === cmd.id)
      const it = at(h.inv, i)
      h.inv.splice(i, 1)
      if (cmd.type === 'sell') { h.gold += saleValue(it); h.note = 'Eladtad: ' + it.name }
      else { check(it.slot !== 'shield' || h.cls === 'Harcos', 'Pajzsot a harcos viselhet.'); const old = h.eq[it.slot]; if (old) h.inv.push(old); h.eq[it.slot] = it; h.note = 'Felszerelted: ' + it.name }
      break
    }
    case 'claim': {
      const i = h.chest.findIndex(it => it.id === cmd.id)
      check(h.inv.length < capacity, 'Tele a táskád. A tárgy a ládában marad.')
      h.inv.push(at(h.chest, i)); h.chest.splice(i, 1); h.note = 'A tárgy a táskádba került.'; break
    }
    case 'train': {
      const k = attr(cmd.attr)
      if (h.points > 0) h.points--; else pay(h, trainCost(h.attrs[k]))
      h.attrs[k]++; h.note = 'Sikeres edzés.'; break
    }
    case 'potion': {
      const k = attr(cmd.attr)
      check(typeof cmd.days === 'number' && Object.hasOwn(potionPrices, cmd.days), 'Ismeretlen bájital.')
      const existing = h.buffs.find(b => b.a === k)
      check(existing || h.buffs.length < 3, 'Már három bájital hatása aktív.')
      pay(h, potionPrices[cmd.days])
      if (existing) existing.until += cmd.days * 86400000
      else h.buffs.push({a: k, until: now + cmd.days * 86400000})
      h.note = 'A bájital kifejtette a hatását.'; break
    }
    case 'socket': {
      check(slots.includes(cmd.slot), 'Ismeretlen felszereléshely.')
      const it = h.eq[cmd.slot]; check(it, 'Előbb szerelj fel egy tárgyat.')
      const g = at(h.gems, cmd.index); h.gems.splice(cmd.index, 1)
      if (it.socket) h.gems.push(it.socket)
      it.socket = g; h.note = 'A drágakő a foglalatba került.'; break
    }
    case 'dig':
    case 'deep': {
      spendThirst(h, 5)
      if (cmd.type === 'deep' && !duel(enemy('Barlangi troll', h.lvl + 1, 'Harcos', 'monsters/golem2.png'))) break
      const gold = h.mine * integer(rng, 6, 12) + h.lvl
      h.gold += gold; xp(h, h.lvl * (cmd.type === 'deep' ? 12 : 5))
      h.note = 'Bányászati jutalom: ' + gold + ' arany.'
      if (rng() < .6) { const size = integer(rng, 0, 2); h.gems.push({size, t: rng() < .08 ? 'all' : attributes[integer(rng, 0, 4)], lv: (size + 1) * (1 + Math.ceil(h.mine / 2))}); h.note += ' Drágakövet találtál!' }
      break
    }
    case 'mineUp':
      check(h.mine < 100, 'Elérted a legmagasabb bányaszintet.'); pay(h, h.mine * 250); h.mine++; h.note = 'A bánya új szintre fejlődött.'; break
    case 'guard': case 'collectGuard': case 'cancelGuard': case 'mount': case 'mill': case 'quarry': case 'feed':
      cityCommand(h,cmd,now);break
    case 'deal': cardGame(h, cmd, rng); break
    case 'hit': case 'stand': cardGame(h, {type: cmd.type}, rng); break
    default: throw new Error('Ismeretlen művelet.')
  }
  return {hero: h, ...(replay ? {replay} : {})}
}
