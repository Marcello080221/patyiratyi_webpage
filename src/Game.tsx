import { tripRegion } from '../supabase/functions/_shared/content'
import { practice } from './battleTimeline'
import { credits as creditPaths, regionScene, seasonLabels } from './sceneAssets'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { dayKey, xpNeeded, type Command, type Snapshot, type Replay } from '../supabase/functions/_shared/model'
import { importHero } from '../supabase/functions/_shared/hero'
import { seeded } from '../supabase/functions/_shared/model'
import { cloud, actionId, exchange, Changed, legacyKey, previewKey } from './session'
import { art } from './art'
import Avatar, { Creator } from './Avatar'
import Account from './Account'
import Battle from './Battle'
import { lazy, Suspense } from "react"
import { Arena, DistrictView, Dungeon, Merchant, Mine, Profile, Tavern } from './Activities'
import { Icon, TownMap } from './Map'
import { places, type Place } from './geography'
import './Game.css'
import './Release.css'

const Casino=lazy(()=>import('./Casino'))
const routes: Place[] = ['town','profile','tavern','arena','dungeon','smith','magic','mine','casino','district']
const descriptions: Partial<Record<Place,string>> = {tavern:'Két megbízás vár a fogadós asztalán.',arena:'Három kihívó a városi porondon.',dungeon:'Tíz ellenfél a régi vámhivatal alatt.',smith:'Fegyverek és páncélok a következő kalandhoz.',magic:'Felszerelés és bájitalok a füvesmestertől.'}
function Modal({title,close,children}:{title:string;close:()=>void;children:ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(()=>{const el=ref.current; el?.showModal(); return ()=>el?.close()},[])
  return <dialog className="paper-dialog" ref={ref} aria-label={title} onCancel={e=>{e.preventDefault();close()}}><button className="close" onClick={close} aria-label="Bezárás">×</button>{children}</dialog>
}
function legacyPreview() {
  try {const raw=localStorage.getItem(legacyKey); if(!raw) return null; const source=JSON.parse(raw); return {source,hero:importHero(source,Date.now(),seeded(1))}} catch { return null }
}
function GameSession({saveKey,leave,local,session,recovery,onRecovered}:{saveKey:string;leave:()=>void;local:boolean;session:Session|null;recovery:boolean;onRecovered:()=>void}) {
  const [snapshot,setSnapshot]=useState<Snapshot|null>(null)
  const [place,setPlace]=useState<Place>('town')
  const [showCreate,setShowCreate]=useState(!local && !session)
  const [mobileNav,setMobileNav]=useState(false)
  const [season,setSeason]=useState(()=>{
    const saved=seasonLabels.indexOf(sessionStorage.getItem('townSeason')??'')
    return saved>=0?saved:Math.floor(((new Date().getMonth()+1)%12)/3)
  })
  const [bagOrigin,setBagOrigin]=useState<Place|null>(null)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [replay,setReplay]=useState<Replay|null>(null)
  const [now,setNow]=useState(Date.now)
  const [fullscreen,setFullscreen]=useState(false)
  const [legacy]=useState(legacyPreview)
  const [credits,setCredits]=useState(false)
  const pending=useRef(false)
  const offset=useRef(0)
  const needsClock=!!(snapshot?.hero?.district?.construction || snapshot?.hero?.district?.guard || snapshot?.hero?.trip?.until || place==='arena' || place==='dungeon' || place==='district' || place==='profile')
  const writable=local||!!session
  useEffect(()=>{
    if(!needsClock)return
    const id=setInterval(()=>{if(!document.hidden)setNow(Date.now()+offset.current)},1000)
    return ()=>clearInterval(id)
  },[needsClock])
  const accept=useCallback((next:Snapshot)=>{
    offset.current=next.serverTime-Date.now()
    setNow(next.serverTime)
    setSnapshot(old=>old && (old.version>next.version || (old.version===next.version && old.serverTime>next.serverTime))?old:next)
  },[])
  const sync=useCallback(async()=>{
    if(!writable || pending.current) return
    try {const next=await exchange(local,{read:true},saveKey); accept(next); setError('')}
    catch(e){setError(e instanceof Error?e.message:'A mentés nem érhető el.')}
  },[saveKey,local,writable,accept])
  useEffect(()=>{
    let active=true
    if(writable) exchange(local,{read:true},saveKey).then(s=>{if(active)accept(s)}).catch(e=>{if(active)setError(e.message)})
    let lastDay = dayKey(Date.now()+offset.current)
    const timer=setInterval(()=>{const time = Date.now()+offset.current; const nextDay=dayKey(time); if(nextDay!==lastDay){lastDay=nextDay; void sync()}},1000)
    const poll=setInterval(()=>{if(!document.hidden)void sync()},60000)
    const storage=(e:StorageEvent)=>{if(e.key===saveKey && local)void sync()}
    window.addEventListener('focus',sync);window.addEventListener('storage',storage)
    const fs=()=>setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange',fs)
    return ()=>{active=false;clearInterval(timer);clearInterval(poll);window.removeEventListener('focus',sync);window.removeEventListener('storage',storage);document.removeEventListener('fullscreenchange',fs)}
  },[saveKey,local,writable,sync,accept])
  const h=snapshot?.hero
  const completion=h?.district?.construction?.until
  useEffect(()=>{
    if(!completion)return
    const timer=window.setTimeout(sync,Math.max(0,completion-Date.now()-offset.current)+100)
    return ()=>window.clearTimeout(timer)
  },[completion,sync])
  async function act(command:Command) {
    if(pending.current || !snapshot) return
    pending.current=true;setBusy(true);setError('')
    try {const next=await exchange(local,{version:snapshot.version,id:actionId(),command},saveKey);accept(next);if(next.replay)setReplay(next.replay);if(command.type==='create'||command.type==='import')setShowCreate(false);return next.hero}
    catch(e){if(e instanceof Changed)accept(e.snapshot);setError(e instanceof Error?e.message:'A művelet nem sikerült.');if(!(e instanceof Changed)){try {accept(await exchange(local,{read:true},saveKey))}catch{/* Keep the last confirmed state visible. */}}}
    finally{pending.current=false;setBusy(false)}
  }
  function open(p:Place) {setBagOrigin(null);setMobileNav(false);setPlace(p);if(p==='profile'&&!h)setShowCreate(true);window.scrollTo({top:0,behavior:'instant'})}
  async function toggleFullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{setError('A böngésző ebben az ablakban nem engedélyezi a teljes képernyőt.')}}
  const props={h:h!,now,act,manageBag:()=>{open('profile');setBagOrigin(place)},visit:open,
    online:!local, standings:snapshot?.standings, refresh:sync}
  useEffect(()=>{
    if (local || place!=='arena' || !h?.league || snapshot?.standings || busy) return
    const timer=window.setTimeout(sync,0)
    return ()=>window.clearTimeout(timer)
  },[local,place,h?.league,snapshot?.standings,busy,sync])
  const resource=(id:'coin'|'thirst'|'mushroom',value:number|string,label:string)=><span className={'resource '+id} title={label} aria-label={label+' '+value}><Icon id={id} size={16}/>{value}</span>
  const pageTitle=place==='town'?'Várostérkép':places[place][0]
  const sceneArt=place==='tavern'&&h?.trip?regionScene(tripRegion(h.trip)):places[place][1]
  const sessionActions=(<div className="mast-right">{h && <div className="resources">{resource('coin',h.gold,'Arany')}{resource('mushroom',h.mushrooms,'Gomba')}{resource('thirst',h.thirst,'Kalandvágy')}</div>}
      <button disabled={busy} onClick={leave}>Kilépés</button><span className="save-label">{local?'Helyi mentés':session?'Fiókos mentés':'Vendég'}</span>
      {document.fullscreenEnabled && <button className="icon-btn" onClick={toggleFullscreen} title={fullscreen?'Kilépés a teljes képernyőből':'Teljes képernyő'} aria-label={fullscreen?'Kilépés a teljes képernyőből':'Teljes képernyő'}><Icon id="expand"/></button>}</div>)
  return <div className={place==="town" ? "world atlas" : "world room room-"+place}>
    {place==='town' && <div className="corner">
      <button className="corner-face" disabled={writable&&!snapshot} onClick={()=>h?open('profile'):setShowCreate(true)} aria-label={h?'Karakterlap':writable?'Hős létrehozása':'Belépés a játékba'}>
        {h?<Avatar look={h.look} size={96}/>:<Icon id="profile" size={44}/>}
      </button>
      {h?<button className="identity" onClick={()=>open('profile')}><h2>{h.name}</h2><small>{h.lvl}. szint · {h.cls}</small></button>:<span>Új hős</span>}
    </div>}
    {place==='town' && <button className="mobile-menu atlas-menu" aria-label="Helyszínek menü" aria-expanded={mobileNav} onClick={()=>setMobileNav(!mobileNav)}><Icon id="menu"/></button>}
    {place!=='town' && <header className="mast"><button className="mobile-menu" aria-label="Helyszínek menü" aria-expanded={mobileNav} onClick={()=>setMobileNav(!mobileNav)}><Icon id="menu"/></button>
      <button className="wordmark" onClick={()=>open('town')}><span><Icon id="seal" size={29}/></span>Pecsétváros</button>
      {sessionActions}
    </header>}
    <div className="world-body">
      <nav className={'rail '+(mobileNav?'rail-open':'')} aria-label="Helyszínek"><div className="rail-caption">Városi kalauz</div>
        {routes.map(p=><button key={p} className={'nav-link '+(p===place?'selected':'')} aria-current={p===place?'page':undefined} onClick={()=>open(p)}><Icon id={p}/><span>{places[p][0]}</span></button>)}
        {place==='town' && <div className="season-tabs" role="group" aria-label="Évszak">
          {seasonLabels.map((label,index)=><button key={label} aria-pressed={season===index} onClick={()=>{sessionStorage.setItem('townSeason',label);setSeason(index);setMobileNav(false)}}>{label}</button>)}
        </div>}
        <div className="rail-bottom">{place==='town' && sessionActions}<button onClick={()=>setCredits(true)}>Alkotók és források</button></div>
      </nav>
      <main className="workspace" style={place==="town"?undefined:{backgroundImage:"linear-gradient(0deg,#101918b5,transparent 90%),url("+art(sceneArt)+")"}}>{place!=="town" && <button className="room-back" onClick={()=>open("town")}>← Várostérkép</button>}<div className="page-title"><div><div className="crumb">Pecsétváros <span> / </span> {place==='town'?'Áttekintés':places[place][0]}</div><h1>{pageTitle}</h1></div>{!h&&<button className="mobile-start" onClick={()=>setShowCreate(true)}>{writable?'Új hős':'Belépés'}</button>}<div className="title-seal" aria-hidden="true"><Icon id={place} size={32}/></div></div>
        {error && <div className="notice error" role="alert">{error} {writable&&<button onClick={()=>void sync()}>Frissítés</button>}</div>}
        <div className={'columns '+(place==='town'?'home':'')}><div className="main-column">
        {place==='town'?<TownMap open={open} season={season}/>
        :<>
          {h?<fieldset disabled={busy} className="actions">{place==='profile'?<>{bagOrigin && <button onClick={()=>open(bagOrigin)}>← Vissza ide · {places[bagOrigin][0]}</button>}<Profile {...props}/></>:place==='tavern'?<Tavern {...props}/>:place==='arena'?<Arena {...props} review={setReplay} practice={()=>setReplay(practice())}/>:place==='dungeon'?<Dungeon {...props}/>:place==='mine'?<Mine {...props}/>:place==='casino'?<Suspense fallback={<p>Az asztal előkészítése…</p>}><Casino {...props}/></Suspense>:place==='district'?<DistrictView {...props}/>:<Merchant {...props} shop={place}/>}</fieldset>
          :<section className="panel visitor"><h2>{place==='profile'?'A hősöd':places[place][0]}</h2><p>{descriptions[place]??'A kalandorod itt folytathatja az útját.'}</p><button className="primary" onClick={()=>setShowCreate(true)}>{writable?'Hős létrehozása':'Belépés a játékba'}</button></section>}</>}
        {h&&place==='profile'&&<p className="notice">{h.xp} / {xpNeeded(h.lvl)} XP · {h.lvl}. szint</p>}
        {h&&place!=='town'&&place!=='casino'&&<p role="status" className="notice">{h.note}</p>}
        </div></div>
      </main>
    </div>
    {(showCreate||recovery)&&<Modal title={writable?'Karakteralkotás':'Belépés'} close={()=>{setShowCreate(false);if(recovery)onRecovered()}}>
      {!writable||recovery?<Account recovery={recovery} onRecovered={onRecovered}/>:h?<p>A karaktered már elkészült.</p>:<>{legacy&&<section className="legacy"><h3>Béta hős átvitele</h3><p>{legacy.hero.name} · {legacy.hero.lvl}. szint · {legacy.hero.gold} arany</p><button disabled={busy} onClick={()=>void act({type:'import',legacy:legacy.source})}>Ezt a hőst folytatom</button></section>}<Creator busy={busy||!snapshot} onCreate={(name,cls,look)=>void act({type:'create',name,cls,look})}/></>}
      {error&&<p role="alert">{error}</p>}
    </Modal>}
    {credits&&<Modal title="Alkotók és források" close={()=>setCredits(false)}><h2>Alkotók és források</h2><p>Bachraty Marcell · Pecsétváros</p><p>A város és helyszínei a játékhoz készült képregény-illusztrációk.</p><p><a href={import.meta.env.BASE_URL+creditPaths.equipment} target="_blank" rel="noreferrer">Felszerelések és licencek</a></p><p><a href={import.meta.env.BASE_URL+creditPaths.cast} target="_blank" rel="noreferrer">Szereplők és szörnyek</a></p></Modal>}
    {replay&&h&&<Battle replay={replay} hero={h} place={place} close={()=>setReplay(null)}/>}
  </div>
}
export default function Game() {
  const [session,setSession]=useState<Session|null>(null)
  const [recovery,setRecovery]=useState(false)
  useEffect(()=>{if(!cloud)return; const {data}=cloud.auth.onAuthStateChange((event,next)=>{setSession(next);if(event==='PASSWORD_RECOVERY')setRecovery(true)});return ()=>data.subscription.unsubscribe()},[])
  const [profile,setProfile]=useState('')
  const [message,setMessage]=useState('')
  async function leave(){
    if(profile==='cloud' && cloud){
      const {error}=await cloud.auth.signOut({scope:'local'})
      if(error){setMessage(error.message);return}
    }
    setProfile('')
  }
  if(!profile && !recovery){
    const saves=Object.keys(localStorage).filter(k=>k===previewKey || k.startsWith(previewKey+':'))
    return <main className="profile-lobby"><section><h1>Pecsétváros</h1><h2>Válassz profilt</h2>
      {saves.map(key=>{
        try {const {hero,updatedAt}=JSON.parse(localStorage.getItem(key)!)
          return <button key={key} onClick={()=>setProfile(key)}><Avatar look={hero.look} size={48}/><span>{hero.name} · {hero.cls} · {hero.lvl}. szint<br/><small>Helyi mentés · {updatedAt?new Date(updatedAt).toLocaleString('hu-HU'):hero.day}</small></span></button>
        } catch {return null}
      })}
      <button onClick={()=>setProfile(previewKey+':'+actionId())}>Új helyi profil</button>
      {cloud && <button onClick={()=>setProfile('cloud')}>{session?.user.email??'Fiókos bejelentkezés'}</button>}
      <small>A helyi profilok ebben a böngészőben érhetők el.</small></section></main>
  }
  return <>{message && <p role="alert">{message}</p>}<GameSession key={profile+(session?.user.id??'')} saveKey={profile} leave={()=>void leave()} session={profile==='cloud'||recovery?session:null} local={profile!=='cloud'&&!recovery} recovery={recovery} onRecovered={()=>{setRecovery(false);setProfile('cloud')}}/></>
}
