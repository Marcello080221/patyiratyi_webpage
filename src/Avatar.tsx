import { useState } from 'react'

import { img, art, pixelLayers } from './art'
import { attrNames, mainAttr, classes, classText, defaultLook, type HeroClass, type Look } from '../supabase/functions/_shared/model'

const SKIN = ['#f5d0b0', '#e0a878', '#b9774a', '#8a5233', '#f2c7c0']
const HAIRC = ['#2b1a0e', '#7a4a22', '#d9a441', '#b3321f', '#cfcfcf']
const OPTS: [keyof Omit<Look,'pixel'>, string, number, string[]?][] = [
  ['portrait', 'Portré', 15, ['Rajzolt', ...Array.from({ length: 14 }, (_, i) => `Portré ${i + 1}`)]],
  ['skin', 'Arc', 5],
  ['hair', 'Haj', 4, ['Kopasz', 'Rövid', 'Hosszú', 'Tüskés']],
  ['hairColor', 'Hajszín', 5],
  ['nose', 'Orr', 3, ['Kicsi', 'Kerek', 'Hosszú']],
  ['hat', 'Sapka', 4, ['Nincs', 'Sapka', 'Sisak', 'Varázslósüveg']],
]

const ornaments = [
  {name:'Dísz nélkül', icon:''}, {name:'Révészlánc', icon:'necklace'},
  {name:'Vándorjelvény', icon:'charm'}, {name:'Smaragdcsat', icon:'ring'},
]
export default function Avatar({ look = defaultLook, size = 96 }: { look?: Look; size?: number }) {
  if(look.pixel){
    return <span className="pixel-hero" style={{width:size,height:size}} role="img" aria-label="Hősportré">
      {pixelLayers(look.pixel).map(layer=>
        <img key={layer} alt="" src={import.meta.env.BASE_URL+'art/pixel/'+layer+'.png'}/>)}
    </span>
  }
  if (look.portrait >= 15) return <span className="painted-hero" style={{width:size,height:size}}>
    <img src={art('hero-'+look.portrait)} alt="Karakter portré"/>
    {look.hat>0 && <img className="brooch" src={art('brooch-'+ornaments[look.hat].icon)} alt={ornaments[look.hat].name}/>}
  </span>
  if (look.portrait) return <img className="pix avatar" src={img(`portraits/${look.portrait}.png`)} width={size} height={size} alt="Karakter portré" />
  const sk = SKIN[look.skin], hc = HAIRC[look.hairColor]
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="avatar" role="img" aria-label="Karakter portré">
      <rect width="100" height="100" fill="#5f7f5c" />
      {look.hair === 2 && <path d="M24 45 Q22 86 34 90 L66 90 Q78 86 76 45Z" fill={hc} />}
      <path d="M12 100 Q16 78 50 76 Q84 78 88 100Z" fill="#7a3b2a" />
      <rect x="43" y="64" width="14" height="16" fill={sk} />
      <ellipse cx="25" cy="50" rx="4" ry="6" fill={sk} />
      <ellipse cx="75" cy="50" rx="4" ry="6" fill={sk} />
      <ellipse cx="50" cy="46" rx="25" ry="28" fill={sk} />
      <circle cx="40" cy="45" r="3" fill="#222" />
      <circle cx="60" cy="45" r="3" fill="#222" />
      <path d="M35 39 L45 38 M55 38 L65 39" stroke="#3a2616" strokeWidth="2" />
      {look.nose === 0 && <path d="M50 48 L47 57 L53 57" stroke="#6b3f26" fill="none" strokeWidth="1.8" />}
      {look.nose === 1 && <circle cx="50" cy="55" r="5" fill="#00000022" stroke="#6b3f26" />}
      {look.nose === 2 && <path d="M50 44 L45 62 L55 62Z" fill="#00000018" stroke="#6b3f26" />}
      <path d="M42 68 Q50 73 58 68" stroke="#7a2e2e" fill="none" strokeWidth="2" />
      {look.hair === 1 && <path d="M25 44 Q26 17 50 16 Q74 17 75 44 Q62 30 50 32 Q38 30 25 44Z" fill={hc} />}
      {look.hair === 2 && <path d="M25 46 Q24 16 50 15 Q76 16 75 46 Q62 30 50 32 Q38 30 25 46Z" fill={hc} />}
      {look.hair === 3 && <path d="M25 42 L28 14 L38 28 L46 8 L54 28 L64 12 L70 28 L75 42 Q62 30 50 32 Q38 30 25 42Z" fill={hc} />}
      {look.hat === 1 && <><path d="M24 34 Q26 10 50 10 Q74 10 76 34Z" fill="#b3321f" /><rect x="20" y="32" width="60" height="6" rx="3" fill="#7a1f12" /></>}
      {look.hat === 2 && <><path d="M23 40 Q22 8 50 8 Q78 8 77 40Z" fill="#9aa3ad" /><rect x="47" y="8" width="6" height="26" fill="#6b747d" /></>}
      {look.hat === 3 && <><path d="M18 36 L50 -2 L82 36Z" fill="#4a3a8a" /><rect x="16" y="34" width="68" height="6" rx="3" fill="#2f2560" /></>}
    </svg>
  )
}

const initialPixel={version:1 as const,face:0,hair:1,coat:3}
export function Wardrobe({look,change}:{look:Look;change:(next:Look)=>void}){
  const pixel=look.pixel ?? initialPixel
  return <div className="wardrobe">
    <Avatar look={{...look,pixel}} size={128}/>
    <div>{(['face','hair','coat'] as const).map(key=>{
      const label={face:'Arc',hair:'Haj',coat:'Ruha'}[key]
      const count=key==='face'?6:12
      const step=(delta:number)=>change({...look,pixel:{...pixel,[key]:(pixel[key]+delta+count)%count}})
      return <div className="opt" key={key}>
        <button aria-label={label+' vissza'} onClick={()=>step(-1)}>‹</button>
        <span>{label} {pixel[key]+1}</span>
        <button aria-label={label+' tovább'} onClick={()=>step(1)}>›</button>
      </div>
    })}</div>
  </div>
}
export function Creator({ onCreate, busy }: { onCreate: (name: string, cls: HeroClass, look: Look) => void; busy: boolean }) {
  const [name, setName] = useState('')
  const [cls, setCls] = useState<HeroClass>('Harcos')
  const [look, setLook] = useState<Look>({...defaultLook, pixel:initialPixel})
  const step = (k: keyof Omit<Look,'pixel'>, n: number, d: number) => setLook({ ...look, [k]: (look[k] + d + n) % n })
  return (
    <div className="creator">
      <h2>Karakteralkotás</h2>
      <h3>1. Kaszt</h3><div className="class-picker">
        {classes.map(c => (
          <button key={c} aria-pressed={cls === c} className={cls === c ? 'on' : ''} onClick={() => setCls(c)}>{c}</button>
        ))}
      </div>
      <p aria-live="polite"><strong>{cls} · {attrNames[mainAttr[cls]]}</strong> · {classText[cls]}</p>
      <h3>2. Megjelenés</h3>
      <button onClick={()=>setLook({...look,pixel:look.pixel?undefined:initialPixel})}>{look.pixel?'Festett és klasszikus portrék':'Pixelhős szerkesztése'}</button>
      {look.pixel?<Wardrobe look={look} change={setLook}/>:<>
      <div className="creator-id"><Avatar look={look} size={112} /><strong>{cls} · {attrNames[mainAttr[cls]]}</strong></div>
            <div className="appearance-bar"><button aria-label="Előző megjelenés" onClick={()=>setLook({...look,portrait:15+(look.portrait-15+15+16)%16})}>‹</button>
        <strong>Megjelenés</strong><button aria-label="Következő megjelenés" onClick={()=>setLook({...look,portrait:15+(Math.max(14,look.portrait)-14)%16})}>›</button>
        <button onClick={()=>setLook({...look,portrait:15+Math.floor(Math.random()*16),hat:Math.floor(Math.random()*4)})}>Véletlen külső</button></div>
      <div className="hero-gallery" aria-label="Hősportrék">{Array.from({length:16}, (_,i)=>i+15).map(id=>
        <button key={id} aria-label={'Portré '+(id-14)} aria-pressed={look.portrait===id} onClick={()=>setLook({...look,portrait:id})}><img src={art('hero-'+id)} alt=""/></button>)}</div>
      {look.portrait>=15 && <fieldset className="ornaments"><legend>Köpenydísz</legend>{ornaments.map((item,index)=>
        <button key={item.name} aria-pressed={look.hat===index} title={item.name} aria-label={item.name} onClick={()=>setLook({...look,hat:index})}>
          {index===0 ? '∅' : <img src={art('gear-'+item.icon)} alt=""/>}
        </button>)}</fieldset>}
      <details><summary>Klasszikus karakter testreszabása</summary>{OPTS.filter(([k]) => k === 'portrait' || look.portrait === 0).map(([k, label, n, names]) => (
        <div className="opt" key={k}>
          <button onClick={() => step(k, n, -1)} aria-label={`${label} előző`}>◀</button>
          <span>{label}: {names ? names[look[k]] ?? "Festett portré" : look[k] + 1}</span>
          <button onClick={() => step(k, n, 1)} aria-label={`${label} következő`}>▶</button>
        </div>
      ))}</details>
      </>}
      <h3>3. Név</h3>
      <label>A hős neve<input placeholder="Karaktered neve" value={name} maxLength={32} onChange={e => setName(e.target.value)} /></label>
      <button className="primary" disabled={!name.trim() || busy} onClick={() => onCreate(name, cls, look)}>Kaland indítása</button>
    </div>
  )
}

