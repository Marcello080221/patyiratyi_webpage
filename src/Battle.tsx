import { ItemArt } from './Places'
import { useEffect, useMemo, useRef, useState } from 'react'
import Avatar from './Avatar'
import { art } from './art'
import { castImage } from './cast'
import { places, type Place } from './geography'
import { regionScene } from './sceneAssets'
import { describe, timeline } from './battleTimeline'
import type { Hero, Replay } from '../supabase/functions/_shared/model'

type Props = {hero:Hero; replay:Replay; place:Place; close:()=>void}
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
      const delta=Math.min(80,now-previous)*speed/2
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
  const source=frame?.source==='e'?replay.enemy:replay.player
  const equipped=frame?.blade===2 ? source?.offhand ?? source?.weapon : source?.weapon
  const direction=frame?.source==='p'?1:-1
  const retreat=frame && time>frame.contact?(time-frame.contact)/(frame.duration-frame.contact+frame.start):0
  const travel=retreat ? 1-retreat : progress*progress
  const impact=frame && time>=frame.contact && time<frame.contact+170
  const fallback=frame?.action==='bow'?'bow':['magic','music','ink'].includes(frame?.action??'')?'staff':'sword'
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
    <svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true">
      <filter id="item-silhouette" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  4 2 1 0 -0.75"/>
        <feComposite in2="SourceGraphic" operator="in"/>
      </filter>
    </svg>
    <div className="duel-field">{(['p','e'] as const).map(side=>{
      const fighter=side==='p'?replay.player:replay.enemy
      const max=side==='p'?replay.maxHp:replay.enemy.hp
      const hp=last?.hp[side] ?? max
      const status=last?.status[side]
      const look=side==='e'?replay.enemyLook:snapshot.look
      const portrait=fighter?.sprite?<img src={castImage(fighter.sprite)} alt=""/>:<Avatar look={look} size={160}/>
      return <section className="duelist" key={side}>
        <div className="duel-hud">
          <strong>{name(side)}</strong>
          <progress value={hp} max={max} aria-label={name(side)+' életereje'}/>
          <small>{hp} / {max} ÉP</small>
        </div>
        <div className="still-face">{portrait}</div>
        <div className="battle-state">{status && status!=='Hatás vége'?status: fighter?.cls}</div>
        {impact && frame.target===side && <strong className={'duel-impact '+frame.kind}>{describe(frame)}</strong>}
      </section>
    })}
    {frame && frame.source!==frame.target && <div className="strike-item"
      style={{left:(50+direction*(travel*(frame.kind==='block'?22:32)-12))+'%',
        transform:'translate(-50%,-50%) translateY('+(-Math.sin(travel*Math.PI)*34)+'px) scaleX('+direction+') rotate('+(-55+travel*100)+'deg)'}}>
      {equipped?<ItemArt it={equipped} size={76}/>:source?.weapon===null?<span>✦</span>:<img src={art('gear-'+fallback)} alt=""/>}
    </div>}
    </div>
    <div className="combat-result" data-finished={done}><h2>{done?(replay.won?'Győzelem':'Vereség'):'Párviadal'}</h2><p>{done?replay.reward || 'A párviadal lezárult.':last?name(last.source)+' · '+describe(last):'A küzdelem elkezdődik.'}</p></div>
    {done && !replay.won && replay.scene==='dungeon' && <p className="combat-result">A következő próbához: {replay.enemy.cls==='Mágus'?'növeld a kitartásodat, mert a varázslat átüt a páncélon.':replay.enemy.cls==='Harcos'?'a pajzs fizikai csapásokat foghat fel. A nagyobb kitartás több támadásra ad időt.':'a kitérés miatt néhány támadásod üresen végződhet. A kitartás növelésével tovább harcolhatsz.'}</p>}
    <div className="duel-controls">{done?<><button onClick={()=>{setTime(0);pause(false)}}>Újranézés</button><button className="primary" onClick={close}>Tovább</button></>:<>
    <button onClick={()=>pause(!paused)}>{paused?'Folytatás':'Szünet'}</button>{[1,2,4].map(n=><button key={n} aria-pressed={speed===n} onClick={()=>{setSpeed(n);sessionStorage.setItem("duelSpeed",String(n))}}>{n}×</button>)}
    {paused && <button onClick={()=>setTime(frames.find(f=>f.contact>time)?.contact ?? end)}>Következő esemény</button>}<button onClick={()=>setTime(end)}>Átugrás</button></>}
    <button aria-pressed={sound} onClick={()=>{if(!sound){audio.current ??=new AudioContext();void audio.current.resume()}setSound(!sound)}}>Hang</button><button aria-expanded={log} onClick={()=>showLog(!log)}>Napló</button></div>
    {log && <ol className="duel-log">{frames.slice(0,low).map(f=><li key={f.order}>{f.round}. kör · {name(f.source)} → {name(f.target)} · {describe(f)}</li>)}</ol>}
  </dialog>
}
