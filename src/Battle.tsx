import { useEffect, useRef, useState } from 'react'
import Avatar from './Avatar'
import { art } from './art'
import { castImage } from './cast'
import type { Hero, Replay } from '../supabase/functions/_shared/model'
import { places, type Place } from './geography'

export default function Battle({hero, replay, place, close}: {hero: Hero; replay: Replay; place: Place; close:()=>void}) {
  const [step,setStep] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const done = step >= replay.events.length
  const hit = replay.events[step-1]
  useEffect(() => {const el=dialog.current; el?.showModal(); return ()=>el?.close()},[])
  useEffect(() => {if(done) return; const t=window.setTimeout(()=>setStep(n=>n+1),650); return ()=>clearTimeout(t)},[step,done])
  const text = !hit ? 'A küzdelem elkezdődik.' : (hit.who === 'p' ? hero.name : replay.enemy.name) + ' támad. ' + ({hit:hit.dmg+' sebzés',crit:'Kritikus találat! '+hit.dmg+' sebzés',block:'A védő blokkolt.',dodge:'A védő kitért.'}[hit.kind])
  const scene = place === 'tavern' && hero.trip ? 'region-' + hero.trip.offer.region : places[place][1]
  const impact = hit && <span className={'impact '+hit.kind}>{hit.kind === 'dodge' ? 'Kitérés' : hit.kind === 'block' ? 'Blokk' : (hit.kind === 'crit' ? 'Kritikus! ' : '') + '−' + hit.dmg}</span>
  return <dialog className="combat-dialog" ref={dialog} onCancel={e=>{e.preventDefault();close()}} aria-label="Csata visszajátszása" style={{backgroundImage:'linear-gradient(0deg,#101d20 0%,#101d2040 65%,#101d20b0),url('+art(scene)+')'}}>
    <div className="combat-head"><span>Harcnapló</span><small>{step}/{replay.events.length} lépés</small></div>
    <div className="combatants"><div className={'combatant '+(hit?.who==='p'?'attacks':'')} key={'p'+step}><div className="battle-portrait"><Avatar look={hero.look} size={148}/>{hit?.who==='e'&&impact}</div><h3>{hero.name}</h3><progress aria-label={hero.name+' életereje'} value={hit?.ph??replay.maxHp} max={replay.maxHp}/><small>{hit?.ph??replay.maxHp} / {replay.maxHp} ÉP</small></div>
    <div className={'combatant '+(hit?.who==='e'?'attacks':'')} key={'e'+step}><div className="battle-portrait"><img src={castImage(replay.enemy.sprite)} width="148" height="148" alt=""/>{hit?.who==='p'&&impact}</div><h3>{replay.enemy.name}</h3><progress aria-label={replay.enemy.name+' életereje'} value={hit?.eh??replay.enemy.hp} max={replay.enemy.hp}/><small>{hit?.eh??replay.enemy.hp} / {replay.enemy.hp} ÉP</small></div></div>
    <div className="combat-result"><h2>{done ? replay.won ? 'Győzelem' : 'Vereség' : 'Párviadal'}</h2><p>{done?hero.note:text}</p><button className="primary" onClick={()=>done?close():setStep(replay.events.length)}>{done?'Tovább':'Átugrás'}</button></div>
  </dialog>
}
