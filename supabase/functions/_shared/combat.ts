import { ability, enterRound } from './abilities.ts'
import { mainAttr, total, type Hero, type Enemy, type Random, type Replay, type Hit } from './model.ts'

const hpFactor = { str: 5, dex: 4, int: 2.8 }
const attackFactor = { str: 1, dex: 1.15, int: 1.75 }
const armorCap = { str: .5, dex: .25, int: .1 }
export function fighter(hero: Hero, now: number): Enemy {
  const equipment = Object.values(hero.eq)
  const attr = mainAttr[hero.cls]
  const health = 30 + (total(hero, 'con', now) + hero.lvl * 2) * hpFactor[attr]
  const main = hero.eq.weapon?.atk ?? 0
  const weapon = hero.cls === 'Árnypenge' && hero.eq.offhand ? (main + hero.eq.offhand.atk) / 2 : main
  return { weapon:hero.eq.weapon ?? null, offhand:hero.eq.offhand, name: hero.name, lvl: hero.lvl, cls: hero.cls, sprite: '', shield: !!hero.eq.shield,
    hp: Math.round(health * (hero.cls === 'Sárkányőr' ? 1.3 : 1)),
    atk: (4 + total(hero, attr, now) * .75 + weapon + hero.lvl * 1.5) * attackFactor[attr],
    armor: Math.min(armorCap[attr], equipment.reduce((n, it) => n + it.def, 0) / (60 + hero.lvl * 5)),
    luck: total(hero, 'lck', now) }
}
// A pair lasts one turn. Each blade rolls defense, then critical and variance
// on contact. A lethal first hit consumes no additional random numbers.
export function fight(player: Enemy, enemy: Enemy, rng: Random, rules: 'classic'|'paired'|'advanced' = 'advanced'): Replay {
  let ph = player.hp, eh = enemy.hp
  const events: Hit[] = []
  const advanced = rules === 'advanced'
  const states = {p:ability(),e:ability()}
  for (let turn = 0; ph > 0 && eh > 0; turn++) {
    const playerTurn = turn % 2 === 0
    const [attacker, defender] = playerTurn ? [player, enemy] : [enemy, player]
    const round = Math.floor(turn / 2) + 1
    const source = playerTurn ? 'p' : 'e'
    const target = playerTurn ? 'e' : 'p'
    if (advanced && playerTurn) {
      states.p = enterRound(player.cls, round, states.p, rng)
      states.e = enterRound(enemy.cls, round, states.e, rng)
    }
    const attack = states[source], defense = states[target]
    const paired = rules !== 'classic' && attacker.cls === 'Árnypenge'
    const actions = paired || attack.follow ? 2 : 1
    for (let index = 0; index < actions; index++) {
      const follow = index === 1 ? attack.follow : undefined
      const move = follow ?? (attack.bear ? 'Medvemancs' : undefined)
      if (!follow) attack.bear = false
      const currentHp = playerTurn ? ph : eh
      const targetHp = playerTurn ? eh : ph
      let kind: Hit['kind'] = 'hit'
      if (attacker.cls !== 'Mágus') {
        if (defense.block && rng() < defense.block) kind = 'block'
        else if (defense.dodge && rng() < defense.dodge) {
          kind = 'dodge'
          defense.bear = true
        }
        else if (defender.cls === 'Felderítő' && rng() < .5) kind = 'dodge'
        else if (defender.cls === 'Harcos' && defender.shield && rng() < .25) kind = 'block'
      }
      let dmg = 0
      if (kind === 'hit') {
        const critChance = Math.min(.5, attacker.luck * .025 / defender.lvl) + (attacker.cls === 'Árnypenge' ? .2 : 0)
        if (rng() < critChance) kind = 'crit'
        let armor = Math.min(armorCap[mainAttr[defender.cls]], defender.armor)
        if (attacker.cls === 'Mágus') armor = 0
        if (attacker.cls === 'Rúnakovács') armor *= .25
        let power = attacker.atk * (.82 + rng() * .36) * (1 - armor) * (1 + (round - 1) * .08)
        if (attacker.cls === 'Ork berserker' && currentHp < attacker.hp / 2) power *= 1.4
        if (!advanced && attacker.cls === 'Bárd' && round % 3 === 0) power *= 1.5
        if (attacker.cls === 'Démonlovag' && round === 1) power *= 1.6
        if (!advanced && defender.cls === 'Paladin') power *= .82
        power *= attack.power * defense.incoming
        if (move === 'Medvemancs') power *= 1.25
        if (follow) power *= follow === 'Gólem' ? .08 : follow === 'Kopó' ? .22 : .16
        if (advanced && attacker.cls === 'Druida' && !follow) power *= .88
        if (advanced && attacker.cls === 'Nekromanta' && !follow) power *= 1.02
        dmg = Math.max(1, Math.round(power * (kind === 'crit' ? 2 : 1) / (paired ? 2 : 1)))
      }
      let heal = 0
      if (attacker.cls === 'Druida' && !follow && round % 3 === 0) heal = Math.round(attacker.hp * (advanced ? .1 : .15))
      if (attacker.cls === 'Nekromanta' && !follow) heal = Math.round(Math.min(dmg, targetHp) * (advanced ? .12 : .2))
      const blockHeal = kind === 'block' && defender.cls === 'Paladin'
        ? Math.min(defender.hp-targetHp,Math.round(defender.hp*.05)) : 0
      const remaining = Math.max(0, targetHp - dmg) + blockHeal
      const restored = Math.min(attacker.hp, currentHp + heal)
      ph = playerTurn ? restored : remaining
      eh = playerTurn ? remaining : restored
      events.push({who: playerTurn ? 'p' : 'e', kind, dmg, ph, eh,
        ...(rules !== 'classic' ? {round} : {}), ...(paired ? {blade:index===0 ? 1 as const : 2 as const} : {}),
        ...(advanced ? {states:{p:states.p.label,e:states.e.label},move,blockHeal} : {})})
      if (!remaining) break
    }
  }
  const replay: Replay = { enemy: {...enemy}, player: {...player}, maxHp: player.hp, events, won: eh === 0, version: 2 }
  replay.beats = replayBeats(replay, true)
  return replay
}

const motions: Record<string,string> = {
  Felderítő:'bow', Mágus:'magic', Árnypenge:'stab', Rúnakovács:'hammer', Bárd:'music',
  'golem1':'hammer','golem2':'hammer', goblin:'rush', wisp:'ink', wizard:'magic', demon:'claw', kraken:'sweep',
}
export function replayBeats(r: Replay, recordEffects = false) {
  if (r.beats) return r.beats
  const beats: import('./model.ts').Beat[] = []
  let ph = r.maxHp, eh = r.enemy.hp
  for (const [index, hit] of r.events.entries()) {
    const p = hit.who === 'p', target = p ? 'e' : 'p'
    const attacker = p ? r.player : r.enemy, defender = p ? r.enemy : r.player
    const before = p ? eh : ph, after = p ? hit.eh : hit.ph
    const own = p ? ph : eh, restored = p ? hit.ph : hit.eh
    const cls = attacker?.cls, round = hit.round ?? Math.floor(index / 2) + 1
    const effects: string[] = hit.move ? [hit.move] : []
    if (hit.states) {
      for (const side of ['p','e'] as const) {
        const label=hit.states[side] ?? ''
        if(label === (r.events[index-1]?.states?.[side] ?? '')) continue
        const hp=side==='p'?ph:eh
        beats.push({order:beats.length,round,source:side,target:side,kind:'state',action:'state',before:hp,after:hp,amount:0,effects:[label || 'Hatás vége']})
      }
    }
    if (recordEffects && after < before) {
      if (cls === 'Mágus') effects.push('Mágikus áthatolás')
      if (cls === 'Ork berserker' && own < attacker!.hp / 2) effects.push('Düh')
      if (!hit.states && cls === 'Bárd' && round % 3 === 0) effects.push('Erősített dallam')
      if (cls === 'Démonlovag' && round === 1) effects.push('Nyitócsapás')
      if (cls === 'Árnypenge' && hit.kind === 'crit') effects.push('Árnykritikus')
      if (cls === 'Rúnakovács' && defender && defender.armor > 0) effects.push('Páncéláttörés')
      if (defender?.cls === 'Paladin' && hit.states?.[target] !== 'Támadóállás') effects.push('Rézvédelem')
    }
    const sprite = attacker?.sprite?.split('/').pop()?.replace('.png','') ?? ''
    beats.push({order:beats.length, round, blade:hit.blade, source:hit.who,target,kind:hit.kind,action:motions[sprite] ?? motions[cls ?? ''] ?? 'slash',before,after:after-(hit.blockHeal ?? 0),amount:before-after+(hit.blockHeal ?? 0),effects})
    if(hit.blockHeal) beats.push({order:beats.length,round,source:target,target,kind:'heal',action:'heal',before,after,amount:hit.blockHeal,effects:['Gyógyító blokk']})
    if (restored > own) beats.push({order:beats.length, round, source:hit.who,target:hit.who,kind:'heal',action:'heal',before:own,after:restored,amount:restored-own,effects:[cls === 'Nekromanta' ? 'Életelszívás' : 'Gyógyulás']})
    ph = hit.ph; eh = hit.eh
  }
  return beats
}
