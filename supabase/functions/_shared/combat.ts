import { mainAttr, total, type Hero, type Enemy, type Random, type Replay, type Hit } from './model.ts'

const hpFactor = { Harcos: 5, Felderítő: 4, Mágus: 2.8 }
const attackFactor = { Harcos: 1, Felderítő: 1.15, Mágus: 1.75 }
const armorCap = { Harcos: .5, Felderítő: .25, Mágus: .1 }
export function fighter(hero: Hero, now: number): Enemy {
  const equipment = Object.values(hero.eq)
  return { name: hero.name, lvl: hero.lvl, cls: hero.cls, sprite: '', shield: !!hero.eq.shield,
    hp: Math.round(30 + (total(hero, 'con', now) + hero.lvl * 2) * hpFactor[hero.cls]),
    atk: (4 + total(hero, mainAttr[hero.cls], now) * .75 + (hero.eq.weapon?.atk ?? 0) + hero.lvl * 1.5) * attackFactor[hero.cls],
    armor: Math.min(armorCap[hero.cls], equipment.reduce((n, it) => n + it.def, 0) / (60 + hero.lvl * 5)),
    luck: total(hero, 'lck', now) }
}
export function fight(player: Enemy, enemy: Enemy, rng: Random): Replay {
  let ph = player.hp, eh = enemy.hp
  const events: Hit[] = []
  for (let turn = 0; ph > 0 && eh > 0; turn++) {
    const playerTurn = turn % 2 === 0
    const [attacker, defender] = playerTurn ? [player, enemy] : [enemy, player]
    let kind: Hit['kind'] = 'hit'
    if (attacker.cls !== 'Mágus') {
      if (defender.cls === 'Felderítő' && rng() < .5) kind = 'dodge'
      else if (defender.cls === 'Harcos' && defender.shield && rng() < .25) kind = 'block'
    }
    let dmg = 0
    if (kind === 'hit') {
      if (rng() < Math.min(.5, attacker.luck * .025 / defender.lvl)) kind = 'crit'
      const armor = attacker.cls === 'Mágus' ? 0 : Math.min(armorCap[defender.cls], defender.armor)
      dmg = Math.max(1, Math.round(attacker.atk * (.82 + rng() * .36) * (1 - armor) * (1 + Math.floor(turn / 2) * .08) * (kind === 'crit' ? 2 : 1)))
    }
    if (playerTurn) eh = Math.max(0, eh - dmg)
    else ph = Math.max(0, ph - dmg)
    events.push({who: playerTurn ? 'p' : 'e', kind, dmg, ph, eh})
  }
  return { enemy, maxHp: player.hp, events, won: eh === 0 }
}
