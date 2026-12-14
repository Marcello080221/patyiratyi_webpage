import { useState } from 'react'
import type { Hero } from '../supabase/functions/_shared/model'
import { seasons } from './sceneAssets'
import { art } from './art'

import { places, type Place } from './geography'
const paths = {
  district:'M3 21h18M5 21V10l5-4 5 4v11m0-7 3-3 3 3v7M8 21v-5h4v5',
  town:'M3 9 9 5l6 3 6-4v15l-6 3-6-3-6 3z M9 5v14m6-11v14',
  profile:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21c0-5 3-8 8-8s8 3 8 8z',
  tavern:'M4 8h12v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z M16 9h2a3 3 0 0 1 0 6h-2 M6 4c1-3 3 2 5-1s4 1 4 2 M8 11v6m4-6v6',
  arena:'m3 3 4 1 12 13-2 2L4 7z M21 3l-4 1-5 6 M8 14l-3 3 2 2 3-3 M3 15l6 6m6 0 6-6 M4 20l-1 1m17-1 1 1',
  dungeon:'M3 20V8l3-3 3 3 3-5 3 5 3-3 3 3v12z M8 20v-6a4 4 0 0 1 8 0v6 M12 11v9',
  smith:'M3 10h17l-3 5h-5l-1 3h4v2H5v-2h3l1-4-6-2z M8 5h6v3H8z',
  magic:'M9 3h6m-5 0v6L4 18q-1 3 3 3h10q4 0 3-3l-6-9V3 M7 15h10',
  mine:'m4 21 12-15 M7 4q10-2 14 9l-7-6z',
  casino:'M3 4h13v17H3z M16 7l5 1-3 12 M9.5 9l3 4-3 4-3-4z',
  coin:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 6l4 6-4 6-4-6z',
  thirst:'M13 2 5 14h6l-1 8 9-14h-6z',
  mushroom:'M2 13c1-6 5-10 10-10s9 4 10 10z M10 13l-2 7h8l-2-7 M7 9h1m4-3h1m3 4h1',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  menu:'M3 6h18M3 12h18M3 18h18',
  seal:'M4 3l8 2 8-2v9c0 4-4 7-8 10-4-3-8-6-8-10z M8 13h8m-7 0V8l3 2 3-2v5 M12 13v4',
}
export function Icon({id,size=20}:{id:keyof typeof paths;size?:number}) {
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round"><path d={paths[id]}/></svg>
}
const buildings: {id:Place; outline:string}[] = [
  {id:'tavern',outline:'327,177 356,125 402,130 416,91 457,82 536,117 523,138 532,169 526,195 419,216 338,196'},
  {id:'smith',outline:'975,91 1002,72 1005,43 1024,44 1023,76 1073,62 1112,90 1102,119 987,125'},
  {id:'dungeon',outline:'247,37 275,22 302,5 326,19 344,36 372,33 372,74 248,68'},
  {id:'arena',outline:'761,203 779,184 819,175 887,172 928,184 948,204 946,242 913,260 865,276 824,269 768,249'},
  {id:'magic',outline:'193,196 214,168 228,132 245,170 266,196 254,209 254,266 203,267 199,204'},
  {id:'casino',outline:'1055,165 1088,129 1134,135 1178,88 1205,112 1234,121 1245,165 1234,177 1234,239 1170,253 1067,238'},
  {id:'district',outline:'619,50 666,36 685,9 700,22 715,2 747,5 756,23 770,12 784,38 823,46 821,63 623,66'},
  {id:'mine',outline:'33,99 64,68 108,58 148,80 156,125 132,151 68,160 40,143'},
]
export function TownMap({open,hero,now}:{open:(p:Place)=>void;hero?:Hero|null;now:number}) {
  const status: Partial<Record<Place,string>> = {
    tavern: hero?.trip ? 'Folytatható expedíció' : undefined,
    dungeon: hero && !hero.key && hero.floors < 10 ? 'Kulcs szükséges' : undefined,
    district: hero?.district?.guard && hero.district.guard.end <= now ? 'Zsold átvehető' : undefined,
  }
  const labels = ['Tél','Tavasz','Nyár','Ősz']
  const [season,setSeason] = useState(()=>Math.floor(((new Date().getMonth()+1)%12)/3))
  return <section className="town-guide"><div className="season-tabs" aria-label="Évszak">{labels.map((label,i)=><button key={label} aria-pressed={i===season} onClick={()=>setSeason(i)}>{label}</button>)}</div>
    <p className="pan-hint">↔ Húzd oldalra a térképet a többi épülethez.</p><div className="map-pan"><div className={'town-map seasonal '+seasons[season]}><img src={art('town-'+seasons[season])} alt={'Pecsétváros · '+labels[season]} fetchPriority="high"/>
    <svg viewBox="0 0 1254 310" className="building-map" aria-label="Városi épületek">
      {buildings.map(({id,outline})=><polygon key={id} points={outline} tabIndex={0} role="button"
        aria-label={places[id][0]} onClick={()=>open(id)} onKeyDown={e=>{
          if(e.key==='Enter'||e.key===' '){e.preventDefault();open(id)}
        }}><title>{places[id][0]}</title></polygon>)}
    </svg><div className="weather" aria-hidden="true">{Array.from({length:28},(_,i)=><i key={i} style={{left:(i*37%100)+'%',animationDelay:-(i*1.73)+'s',animationDuration:(5+i%6)+'s'}}/>)}</div>
    <div className="map-labels" aria-hidden="true"><span>Fogadó</span><span>Aréna</span><span>Bánya</span></div>
    </div></div>
    <nav className="town-directory" aria-label="Épületek listája">{buildings.map(({id})=>
      <button key={id} onClick={()=>open(id)}><Icon id={id}/><span>{places[id][0]}{status[id] && <small>{status[id]}</small>}</span></button>
    )}</nav></section>
}
