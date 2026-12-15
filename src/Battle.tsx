import { DuelFigure } from './DuelFigure'
import { useEffect, useMemo, useRef, useState } from 'react'
import Avatar from './Avatar'
import { art } from './art'
import { castImage } from './cast'
import { places, type Place } from './geography'
import { regionScene } from './sceneAssets'
import { describe, timeline } from './battleTimeline'
import type { Hero, Replay } from '../supabase/functions/_shared/model'

type Props = {hero:Hero; replay:Replay; place:Place; close:()=>void}
const weapons: Record<string,string> = {bow:'➳',magic:'✧',hammer:'⚒',stab:'†',music:'♫',ink:'●',rush:'✦',claw:'≋',sweep:'≈',heal:'✚',slash:'⚔'}
const marks: Record<string,string> = {
  'Gyógyító blokk':'✚','Csontőr':'☠','Gólem':'⬢','Kopó':'🐾','Saslecsapás':'🪶','Medvemancs':'🐾',
  'Düh':'✹','Erősített dallam':'♫','Nyitócsapás':'♈','Árnykritikus':'✶',
  'Páncéláttörés':'ϟ','Rézvédelem':'◎','Gyógyulás':'❧','Életelszívás':'∿','Mágikus áthatolás':'✧',
}
const lift:Record<string,number>={hammer:-18,rush:-8,ink:-11,magic:-7,sweep:5,claw:-9,stab:2,music:-3}
export default function Battle({hero,replay,place,close}:Props) {
  const [snapshot] = useState(()=>({name:replay.player?.name ?? hero.name,look:replay.look ?? hero.look,
    scene:replay.scene === 'expedition' ? regionScene(replay.region ?? 0) : replay.scene ?? (place==='tavern' && hero.trip ? regionScene(hero.trip.offer.region) : places[place][1])}))
  const frames = useMemo(()=>{
    const status={p:'',e:''}
    return timeline(replay).map(frame=>{
      if(frame.kind==='state')status[frame.source]=frame.effects[0]
      return {...frame,status:{...status},hp:{
        p:frame.target==='p'?frame.after:frame.ph,
        e:frame.target==='e'?frame.after:frame.eh,
      }}
    })
  },[replay])
  const end = (frames.at(-1)?.contact ?? 0)+400
  const [time,setTime] = useState(0), [paused,pause] = useState(false)
  const [speed,setSpeed] = useState(()=>Number(sessionStorage.getItem('duelSpeed')) || 1)
  const [log,showLog] = useState(false), [sound,setSound] = useState(false)
  const audio = useRef<AudioContext|null>(null), dialog = useRef<HTMLDialogElement>(null)
  const done = time >= end
  useEffect(()=>{
    const el=dialog.current, opener=document.activeElement
    el?.showModal()
    const hide=()=>{if(document.hidden)pause(true)}
    document.addEventListener('visibilitychange',hide)
    return ()=>{document.removeEventListener('visibilitychange',hide);el?.close();if(opener instanceof HTMLElement && opener.isConnected)opener.focus();else document.querySelector<HTMLButtonElement>('.room-back')?.focus();void audio.current?.close();audio.current=null}
  },[])
  useEffect(()=>{
    if(paused || done)return
    let previous=performance.now(), id=0
    function tick(now:number){
      if(now-previous<15){id=requestAnimationFrame(tick);return}
      const delta=Math.min(80,now-previous)*speed
      previous=now
      if(!document.hidden)setTime(t=>Math.min(end,t+delta))
      id=requestAnimationFrame(tick)
    }
    id=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(id)
  },[paused,done,speed,end])
  let low=0, high=frames.length
  while(low<high){
    const mid=(low+high)>>>1
    if(frames[mid].contact<=time)low=mid+1
    else high=mid
  }
  const last=frames[low-1]
  const candidate=last && time<last.start+last.duration?last:frames[low]
  const frame=candidate && time>=candidate.start?candidate:undefined
  const age=frame ? time-frame.start : 0
  const progress=frame ? Math.min(1,age/(frame.contact-frame.start)) : 0
  const played=useRef(-1)
  const flight=frame ? Math.min(1,Math.max(0,(age-160)/(frame.contact-frame.start-160))) : 0
  const swing=frame ? time<frame.contact ? progress<.45 ? -progress*.45 : (progress-.45)/.55*1.2-.2 : Math.max(0,1-(time-frame.contact)/(frame.duration-frame.contact+frame.start)) : 0
  const helper=frame?.effects.find(effect=>['Gólem','Kopó','Csontőr','Saslecsapás'].includes(effect))
  const impact=frame && time>=frame.contact && time<frame.contact+170
  useEffect(()=>{
    const ctx=audio.current
    if(!last){played.current=-1;return}
    if(played.current===last.order)return
    played.current=last.order
    if(!sound || !ctx || done)return
    const osc=ctx.createOscillator(), gain=ctx.createGain(), now=ctx.currentTime
    osc.type=last.kind==='crit'?'sawtooth':'triangle'
    osc.frequency.value=last.kind==='block'?105:last.kind==='dodge'?720:last.kind==='heal'?520:230
    osc.frequency.exponentialRampToValueAtTime(70,now+.07)
    gain.gain.setValueAtTime(.055,now);gain.gain.exponentialRampToValueAtTime(.001,now+.08)
    osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(now+.08)
  },[last,sound,done])
  const name=(side:string)=>side==='p'?snapshot.name:replay.enemy.name
  return <dialog ref={dialog} className="combat-dialog duel" aria-label="Csata visszajátszása" onCancel={e=>{e.preventDefault();close()}} style={{backgroundImage:'linear-gradient(#14232355,#152322e8),url('+art(snapshot.scene)+')'}}>
    <header className="combat-head"><span>{frame?.round ?? last?.round ?? 1}. kör</span><button aria-label="Bezárás" onClick={close}>×</button></header>
    <div className="duel-field">{(['p','e'] as const).map(side=>{
      const fighter=side==='p'?replay.player:replay.enemy
      const max=side==='p'?replay.maxHp:replay.enemy.hp
      const hp=last?.hp[side] ?? max
      const direction=side==='p'?1:-1, attacking=frame?.source===side && frame.target!==side && !helper, target=frame?.target===side
      const status=last?.status[side]
      const melee=attacking && ['slash','stab','hammer','rush','claw','sweep'].includes(frame.action)
      const reach=melee ? (age<=frame.contact-frame.start ? Math.max(0,(age-140)/(frame.contact-frame.start-140)) : Math.max(0,1-(time-frame.contact)/(frame.duration-frame.contact+frame.start))) : 0
      const distance=attacking ? swing*(frame?.action==='bow'?8:20) : target && frame.kind==='dodge' ? -swing*24 : impact && target && frame.source!==side ? -9 : 0
      const rig=fighter && !fighter.sprite.startsWith("monsters/")
      const portrait=fighter?.sprite?<img src={castImage(fighter.sprite)} alt=""/>:<Avatar look={side==='e'?replay.enemyLook:snapshot.look} size={112}/>
      return <section className="duelist" key={side}><div className="duel-hud"><span className="duel-id">{portrait}<strong>{name(side)}</strong></span><progress value={hp} max={max} aria-label={name(side)+' életereje'}/><small>{hp} / {max} ÉP {side==='p' && fighter?.cls==='Sárkányőr'?' · Pikkelyvért':''}</small>{status && status!=='Hatás vége' && <small className="battle-state" key={status}>{status}</small>}</div>
        <div className="duel-pose" style={{transform:'translateX('+direction*distance+'px) translateX('+direction*(reach*36-Math.max(0,1-time/420)*5)+'cqw) translateY('+(attacking?(lift[frame.action] ?? 0)*swing:0)+'px) rotate('+direction*(hp===0?72:attacking?swing*-9:0)+'deg)',opacity:hp===0?.55:1}}>{rig ? <DuelFigure look={side==='p'?snapshot.look:replay.enemyLook} cls={fighter.cls} shield={fighter.shield} swing={attacking?swing:0} draw={attacking && time<frame.contact?progress:0} block={!!(target && frame.kind==="block")} mirrored={side==="e"}/> : portrait}
        {!rig && fighter?.shield && <b className="shield">⛨</b>}{!rig && attacking && <b className="duel-weapon">{weapons[frame.action]}</b>}</div>
        {impact && target && frame.blade && <i aria-hidden="true" className={'blade-arc blade-'+frame.blade} style={{opacity:1-(time-frame.contact)/180}}/>}
        {impact && target && <div className={'contact-art '+frame.kind} aria-hidden="true" style={{opacity:1-(time-frame.contact)/240}}>
          {frame.effects.map(effect=><span key={effect}>{marks[effect] ?? '◈'}</span>)}{!frame.effects.length && <span>{{crit:'✴',hit:'✦',block:'⛨',dodge:'⌁',heal:'❧',state:'◈'}[frame.kind]}</span>}
        </div>}
        {impact && target && <strong className={'duel-impact '+frame.kind}>{describe(frame)}</strong>}
      </section>
    })}
    {frame && helper && <svg viewBox="0 0 64 64" aria-hidden="true" className="duel-shot familiar" style={{left:(frame.source==='p'?18+42*progress:72-42*progress)+'%',transform:'translateY('+(-Math.sin(progress*Math.PI)*(helper==='Saslecsapás'?74:22))+'px) scaleX('+(frame.source==='p'?1:-1)+')',opacity:impact?.65:1}}>
      <path fill={helper==='Gólem'?'#dca65d':'#bbebd9'} stroke="#1b3132" strokeWidth="3" strokeLinejoin="round" d={{
        'Csontőr':'M14 39Q-2 4 33 5Q64 5 54 37L47 41V54H22V43Z M17 24h9v8h-9ZM39 24h9v8h-9ZM29 55v-8m10 8v-8',
        'Kopó':'M4 20l22 4L36 5l4 14 10-8-1 14 12 6-7 9-11 1-7 12-6-12-24 8 9-15Z',
        'Gólem':'M7 25l12-5 5-12h20l4 13 12 4-2 23-10-2-9 12H20l-5-14-12 3ZM25 20h15v6H25Z',
        'Saslecsapás':'M4 3l29 20 24-14-10 20 15 7-14 3-13 12L4 58l16-18L4 25l12 1Z'
      }[helper]}/></svg>}
    {frame && !helper && ['bow','magic','ink','music'].includes(frame.action) && age>=160 && time<=frame.contact && <span className="duel-shot" style={{left:(frame.source==='p'?26+(frame.kind==='block'?39:frame.kind==='dodge'?65:50)*flight:74-(frame.kind==='block'?39:frame.kind==='dodge'?65:50)*flight)+'%',transform:frame.source==='p'?'none':'scaleX(-1)'}}>{weapons[frame.action]}</span>}</div>
    <div className="combat-result" data-finished={done}><h2>{done?(replay.won?'Győzelem':'Vereség'):'Párviadal'}</h2><p>{done?replay.reward || 'A párviadal lezárult.':last?name(last.source)+' · '+describe(last):'A küzdelem elkezdődik.'}</p></div>
    {impact && frame.effects.includes("Életelszívás") && <div className="duel-drain" aria-hidden="true"/>}
    {done && !replay.won && replay.scene==='dungeon' && <p className="combat-result">A következő próbához: {replay.enemy.cls==='Mágus'?'növeld a kitartásodat, mert a varázslat átüt a páncélon.':replay.enemy.cls==='Harcos'?'a pajzs fizikai csapásokat foghat fel. A nagyobb kitartás több támadásra ad időt.':'a kitérés miatt néhány támadásod üresen végződhet. A kitartás növelésével tovább harcolhatsz.'}</p>}
    <div className="duel-controls">{done?<><button onClick={()=>{setTime(0);pause(false)}}>Újranézés</button><button className="primary" onClick={close}>Tovább</button></>:<>
    <button onClick={()=>pause(!paused)}>{paused?'Folytatás':'Szünet'}</button>{[1,2,4].map(n=><button key={n} aria-pressed={speed===n} onClick={()=>{setSpeed(n);sessionStorage.setItem("duelSpeed",String(n))}}>{n}×</button>)}
    {paused && <button onClick={()=>setTime(frames.find(f=>f.contact>time)?.contact ?? end)}>Következő esemény</button>}<button onClick={()=>setTime(end)}>Átugrás</button></>}
    <button aria-pressed={sound} onClick={()=>{if(!sound){audio.current ??=new AudioContext();void audio.current.resume()}setSound(!sound)}}>Hang</button><button aria-expanded={log} onClick={()=>showLog(!log)}>Napló</button></div>
    {log && <ol className="duel-log">{frames.slice(0,low).map(f=><li key={f.order}>{f.round}. kör · {name(f.source)} → {name(f.target)} · {describe(f)}</li>)}</ol>}
  </dialog>
}
