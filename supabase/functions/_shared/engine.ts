import { guilds, mineralWeekend, forgeCost, capacity, integer, minute, potionPrices, requireRule as check, xpNeeded, trainCost, saleValue, attributes, slots, type Attribute, type Command, type Hero, type Item, type Random, type Replay, type Expedition, type Enemy } from './model.ts'
import { archiveGuards, nextRegion, tripRegion, settlement, dungeonEnemy, encounter, enemy, item, offers, regions, rivals, shopStock } from './content.ts'
import { fight, fighter } from './combat.ts'
import { lookOf, importHero, newHero, refreshDay } from './hero.ts'
import { travelFactor, prizes, cityCommand, district } from './city.ts'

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
  const credited = Math.floor(amount * (1 + Math.min(.25, (h.district?.album.length ?? 0) * .005)))
  h.xp += credited
  while (h.xp >= xpNeeded(h.lvl)) {
    h.xp -= xpNeeded(h.lvl); h.lvl++; h.points += 3
    for (const k of attributes) h.attrs[k]++
  }
  return credited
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
    case 'appearance':
      h.look=lookOf(cmd.look)
      h.note='Az új külsőt elmentettük.'
      break
    case 'guild': {
      check(h.league && !h.imported && !h.league.guild && guilds.includes(cmd.name),'A céhbe most nem léphetsz be.')
      h.league.guild=cmd.name
      h.note='Csatlakoztál a céhhez · '+cmd.name
      break
    }
    case 'wheel': {
      const d=district(h,now)
      check(cmd.day===h.day && d.wheel?.day!==h.day,'Naponta egyszer pörgethetsz.')
      const index=integer(rng,0,prizes.length-1)
      d.wheel={day:h.day,index}
      h.gold+=prizes[index]
      h.note='A szerencsekerék jutalma +'+prizes[index]+' arany.'
      break
    }
    case 'forge': {
      const it=Object.values(h.eq).find(x=>x?.id===cmd.id)
      check(h.lvl>=5 && it && (it.rank ?? 0)===cmd.rank && cmd.rank<3,'Ez a tárgy most nem fejleszthető.')
      pay(h,forgeCost(it))
      it.rank=cmd.rank+1
      if(it.slot==='weapon')it.atk+=2
      else it.def+=2
      h.note=it.name+' · '+it.rank+'. fokozat'
      break
    }
    case 'archive': {
      const floor=h.archive ?? 0
      check(h.floors===10 && floor===cmd.floor && now>=h.dungeonAt,'A levéltár most zárva van.')
      const foe=at(archiveGuards,floor)
      h.dungeonAt=now+60*minute
      if(duel(foe)){
        h.archive=floor+1
        const earned=xp(h,40*foe.lvl)
        h.gold+=20*foe.lvl
        const final=h.archive===archiveGuards.length
        const loot=item(rng,Math.max(h.lvl,foe.lvl),'chest',final?2:1)
        if(final)loot.name='A levéltáros palástja'
        take(h,loot)
        h.note=loot.name+' · +'+earned+' XP · +'+20*foe.lvl+' arany'
      }
      break
    }
    case 'board': {
      check(h.lvl >= 3 && cmd.day === h.day, 'A megbízás lejárt vagy még zárva van.')
      if (!h.board) {
        h.board = {day:h.day,stage:'active'}
        h.note = 'Futárlevél átvéve. Fejezz be egy expedíciót éjfélig.'
      } else {
        check(h.board.stage === 'ready', 'A díj most nem vehető át.')
        h.board.stage = 'paid'
        h.gold += 60
        h.note = 'A városi posta kifizetett 60 aranyat.'
      }
      break
    }
    case 'start': {
      check(!h.trip && !h.district?.guard, 'Előbb fejezd be a jelenlegi expedíciót vagy őrszolgálatot.')
      const offer = {...at(h.offers, cmd.index)}
      offer.wait *= travelFactor(h.district,now)
      spendThirst(h, offer.cost)
      h.trip = {version:2, secondRegion:nextRegion(offer), offer, seed: integer(rng, 1, 0xffffffff), step: 0, stage: 'trail', heroism: 0, clues: 0, until: 0, loot: item(rng, h.lvl, 'chest', 1)}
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
      const region = regions[tripRegion(trip)]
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
      if(t.version===2)t.firstClues=t.clues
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
      if (h.board?.stage === 'active') h.board.stage = 'ready'
      const {xp:reward,gold,complete}=settlement(t,h.lvl)
      if(t.version===2 && complete) h.mushrooms++
      const credited=xp(h, reward); h.gold += gold; h.honor += t.offer.cost
      const found = h.lvl >= 10 && !h.key
      if (found) h.key = true
      h.trip = null; h.offers = offers(rng)
      h.note = 'Expedíció teljesítve! +' + credited + ' XP, +' + gold + ' arany, +' + t.offer.cost + ' becsület.' + (t.version===2 && complete?' +1 gomba a két megbízásért.':'') + (found ? ' Megtaláltad a Pecsétpince kulcsát!' : ''); break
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
    case 'offhand':
    case 'equip':
    case 'sell': {
      const i = h.inv.findIndex(it => it.id === cmd.id)
      const it = at(h.inv, i)
      h.inv.splice(i, 1)
      if (cmd.type === 'sell') { h.gold += saleValue(it); h.note = 'Eladtad: ' + it.name }
      else {
        check(it.slot !== 'shield' || h.cls === 'Harcos', 'Pajzsot a harcos viselhet.')
        if (cmd.type === 'offhand') check(h.cls === 'Árnypenge' && it.slot === 'weapon', 'A második kézbe az Árnypenge tehet fegyvert.')
        const slot = cmd.type === 'offhand' ? 'offhand' : it.slot
        const old = h.eq[slot]
        if (old) h.inv.push(old)
        h.eq[slot] = it
        h.note = 'Felszerelted: ' + it.name
      }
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
      if (rng() < (mineralWeekend(h.day) ? .8 : .6)) { const size = integer(rng, 0, 2); h.gems.push({size, t: rng() < .08 ? 'all' : attributes[integer(rng, 0, 4)], lv: (size + 1) * (1 + Math.ceil(h.mine / 2))}); h.note += ' Drágakövet találtál!' }
      break
    }
    case 'mineUp':
      check(h.mine < 100, 'Elérted a legmagasabb bányaszintet.'); pay(h, h.mine * 250); h.mine++; h.note = 'A bánya új szintre fejlődött.'; break
    case 'guard': case 'collectGuard': case 'cancelGuard': case 'mount': case 'mill': case 'quarry': case 'flight': case 'feed':
      cityCommand(h,cmd,now);break
    case 'deal': cardGame(h, cmd, rng); break
    case 'hit': case 'stand': cardGame(h, {type: cmd.type}, rng); break
    default: throw new Error('Ismeretlen művelet.')
  }
  if (replay) {
    const record = replay as Replay
    record.scene = cmd.type === 'fight' ? 'expedition' : cmd.type === 'deep' ? 'mine' : cmd.type === 'arena' ? 'arena' : 'dungeon'
    record.region = saved.trip ? tripRegion(saved.trip) : undefined
    record.look = {...saved.look}
    let earnedXp = h.xp - saved.xp
    for (let level = saved.lvl; level < h.lvl; level++) earnedXp += xpNeeded(level)
    const loot = [...h.inv,...h.chest].filter(item => ![...saved.inv,...saved.chest].some(old => old.id === item.id))
    record.reward = [earnedXp && '+'+earnedXp+' XP', h.gold > saved.gold && '+'+(h.gold-saved.gold)+' arany',
      h.honor > saved.honor && '+'+(h.honor-saved.honor)+' becsület', ...loot.map(item=>item.name),
      h.gems.length > saved.gems.length && 'Drágakő'].filter(Boolean).join(' · ')
    if(cmd.type==='arena')h.lastArena=record
  }
  return {hero: h, ...(replay ? {replay} : {})}
}
