import { useEffect, useRef, useState } from 'react'
import Avatar from './Avatar'
import { art } from './art'
import { castImage } from './cast'
import type { Hero, Replay } from '../supabase/functions/_shared/model'

export default function Battle({hero, replay, close}: {hero: Hero; replay: Replay; close:()=>void}) {
  const [step,setStep] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const done = step >= replay.events.length
  const hit = replay.events[step-1]
  useEffect(() => {const el=dialog.current; el?.showModal(); return ()=>el?.close()},[])
  useEffect(() => {if(done) return; const t=window.setTimeout(()=>setStep(n=>n+1),650); return ()=>clearTimeout(t)},[step,done])
  const text = !hit ? 'A küzdelem elkezdődik.' : (hit.who === 'p' ? hero.name : replay.enemy.name) + ' támad. ' + ({hit:hit.dmg+' sebzés',crit:'Kritikus találat! '+hit.dmg+' sebzés',block:'A védő blokkolt.',dodge:'A védő kitért.'}[hit.kind])
  return <dialog className="combat-dialog" ref={dialog} onCancel={e=>{e.preventDefault();close()}} aria-label="Csata visszajátszása" style={{backgroundImage:'linear-gradient(0deg,#101d20 0%,#101d2040 65%,#101d20b0),url('+art('arena')+')'}}>
    <div className="combat-head"><span>Harcnapló</span><small>{step}/{replay.events.length} lépés</small></div>
    <div className="combatants"><div className={'combatant '+(hit?.who==='p'?'attacks':'')} key={'p'+step}><Avatar look={hero.look} size={120}/><h3>{hero.name}</h3><progress value={hit?.ph??replay.maxHp} max={replay.maxHp}/><small>{hit?.ph??replay.maxHp} / {replay.maxHp} ÉP</small></div>
    <div className={'combatant '+(hit?.who==='e'?'attacks':'')} key={'e'+step}><img src={castImage(replay.enemy.sprite)} width="120" height="120" alt=""/><h3>{replay.enemy.name}</h3><progress value={hit?.eh??replay.enemy.hp} max={replay.enemy.hp}/><small>{hit?.eh??replay.enemy.hp} / {replay.enemy.hp} ÉP</small></div></div>
    <div className="combat-result"><h2>{done ? replay.won ? 'Győzelem' : 'Vereség' : 'Párviadal'}</h2><p>{done?hero.note:text}</p><button className="primary" onClick={()=>done?close():setStep(replay.events.length)}>{done?'Tovább':'Átugrás'}</button></div>
  </dialog>
}
