import { mainAttr, total, type Hero, type Enemy, type Random, type Replay, type Hit } from './model.ts'

const hpFactor = { str: 5, dex: 4, int: 2.8 }
const attackFactor = { str: 1, dex: 1.15, int: 1.75 }
const armorCap = { str: .5, dex: .25, int: .1 }
export function fighter(hero: Hero, now: number): Enemy {
  const equipment = Object.values(hero.eq)
  const attr = mainAttr[hero.cls]
  const health = 30 + (total(hero, 'con', now) + hero.lvl * 2) * hpFactor[attr]
  return { name: hero.name, lvl: hero.lvl, cls: hero.cls, sprite: '', shield: !!hero.eq.shield,
    hp: Math.round(health * (hero.cls === 'Sárkányőr' ? 1.3 : 1)),
    atk: (4 + total(hero, attr, now) * .75 + (hero.eq.weapon?.atk ?? 0) + hero.lvl * 1.5) * attackFactor[attr],
    armor: Math.min(armorCap[attr], equipment.reduce((n, it) => n + it.def, 0) / (60 + hero.lvl * 5)),
    luck: total(hero, 'lck', now) }
}
export function fight(player: Enemy, enemy: Enemy, rng: Random): Replay {
  let ph = player.hp, eh = enemy.hp
  const events: Hit[] = []
  for (let turn = 0; ph > 0 && eh > 0; turn++) {
    const playerTurn = turn % 2 === 0
    const [attacker, defender] = playerTurn ? [player, enemy] : [enemy, player]
    const round = Math.floor(turn / 2) + 1
    const currentHp = playerTurn ? ph : eh
    const targetHp = playerTurn ? eh : ph
    let kind: Hit['kind'] = 'hit'
    if (attacker.cls !== 'Mágus') {
      if (defender.cls === 'Felderítő' && rng() < .5) kind = 'dodge'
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
      if (attacker.cls === 'Bárd' && round % 3 === 0) power *= 1.5
      if (attacker.cls === 'Démonlovag' && round === 1) power *= 1.6
      if (defender.cls === 'Paladin') power *= .82
      dmg = Math.max(1, Math.round(power * (kind === 'crit' ? 2 : 1)))
    }
    let heal = 0
    if (attacker.cls === 'Druida' && round % 3 === 0) heal = Math.round(attacker.hp * .15)
    if (attacker.cls === 'Nekromanta') heal = Math.round(Math.min(dmg, targetHp) * .2)
    const remaining = Math.max(0, targetHp - dmg)
    const restored = Math.min(attacker.hp, currentHp + heal)
    ph = playerTurn ? restored : remaining
    eh = playerTurn ? remaining : restored
    events.push({who: playerTurn ? 'p' : 'e', kind, dmg, ph, eh})
  }
  return { enemy, player, maxHp: player.hp, events, won: eh === 0 }
}
