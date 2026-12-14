import { fight, fighter } from './combat.ts'
import { refreshDay } from './hero.ts'
import { minute, requireRule, type Hero, type Random, type Replay } from './model.ts'

export function joinLeague(saved: Hero, now: number, id: string) {
  const hero = refreshDay(structuredClone(saved),now)
  requireRule(!hero.imported && !hero.league, 'Ezzel a hőssel nem lehet nevezni.')
  hero.league = {id,points:0,next:0}
  hero.note = 'Neveztél a Városi Ligába.'
  return {hero}
}

export function challenge(saved: Hero, opponent: Hero, now: number, rng: Random): {hero:Hero; replay:Replay} {
  const hero = refreshDay(structuredClone(saved),now)
  const league = hero.league
  requireRule(league && opponent.league && league.id !== opponent.league.id, 'Érvénytelen ellenfél.')
  requireRule(now >= league.next, 'A következő kihívásig még pihenned kell.')
  const defender = refreshDay(structuredClone(opponent),now)
  const replay = fight(fighter(hero,now),fighter(defender,now),rng)
  replay.scene = 'arena'
  replay.look = {...hero.look}
  replay.enemyLook = {...defender.look}
  league.next = now + 10 * minute
  const month=hero.day.slice(0,7)
  if(league.season!==month){
    league.season=month
    league.seasonPoints=0
  }
  if (replay.won) {
    league.seasonPoints=(league.seasonPoints ?? 0)+3
    league.points += 3
    hero.honor += 5
    replay.reward = '+3 ligapont · +5 becsület'
  }
  league.lastMatch=replay
  hero.note = replay.reward ?? 'Vereség a Városi Ligában.'
  return {hero,replay}
}
