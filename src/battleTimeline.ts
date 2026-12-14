import { fight, replayBeats } from '../supabase/functions/_shared/combat.ts'
import { seeded, type Beat, type Enemy, type Replay } from '../supabase/functions/_shared/model.ts'

export function timeline(replay: Replay) {
  let start = 420, ph = replay.maxHp, eh = replay.enemy.hp
  return replayBeats(replay).map(beat => {
    const contact = start + (beat.blade ? 160 : beat.action === 'bow' ? 280 : beat.kind === 'dodge' ? 210 : 190)
    const duration = beat.kind === 'state' ? 320 : beat.blade === 1 && beat.after > 0 ? 210 : beat.kind === 'crit' || beat.effects.length ? 600 : beat.action === 'bow' ? 480 : 430
    const frame = {...beat,start,contact,duration,ph,eh}
    if (beat.target === 'p') ph = beat.after
    else eh = beat.after
    start += duration
    return frame
  })
}
export function describe(beat: Beat) {
  const outcome = {state:'',crit:'Kritikus',hit:'Találat',block:'Blokk',dodge:'Kitérés',heal:'Gyógyulás'}[beat.kind]
  return [beat.blade && beat.blade+'. penge',outcome, beat.amount ? (beat.kind === 'heal' ? '+' : '−')+beat.amount+' ÉP' : '', ...beat.effects.filter(effect=>effect!==outcome)].filter(Boolean).join(' · ')
}
export function practice(seed = 930): Replay {
  const warrior: Enemy = {name:'Rézvért',cls:'Harcos',hp:180,atk:16,luck:7,lvl:1,armor:.2,shield:true,sprite:'portraits/1.png'}
  const scout: Enemy = {...warrior,name:'Nyírfalomb',cls:'Felderítő',shield:false,sprite:'portraits/2.png'}
  return {...fight(warrior, scout, seeded(seed)),scene:'arena',reward:'Gyakorlópárbaj'}
}

