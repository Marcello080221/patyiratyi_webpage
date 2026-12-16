import { River } from './River'
import { buildings } from './townBuildings'
import { TownEffects, Weather } from './TownEffects'
import { useLayoutEffect, useRef } from 'react'
import { seasons, seasonLabels } from './sceneAssets'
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
export function TownMap({open,season}:{open:(p:Place)=>void;season:number}) {
  const panorama=useRef<HTMLImageElement>(null)
  const pan=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const el=pan.current
    if(el)el.scrollLeft=(el.scrollWidth-el.clientWidth)/2
  },[])
  return <section className="town-guide">
    <p className="pan-hint">↔ Húzd oldalra a térképet a többi épülethez.</p>
    <div ref={pan} className="map-pan">
      <div className={'town-map seasonal '+seasons[season]}>
        <img key={seasons[season]} ref={panorama} src={art('valley-'+seasons[season])} alt={'Pecsétváros · '+seasonLabels[season]} fetchPriority="high"/>
        <River key={season} season={seasons[season]} panorama={panorama}/>
        <svg viewBox="0 0 1672 941" preserveAspectRatio="none" className="building-map" aria-label="Városi épületek">
          <TownEffects season={season}/>
          {buildings.map(({id,outline,dy,lights})=><g key={id} transform={'translate(0 '+dy[season]+')'}>
            {lights.map(([x,y],i)=><ellipse key={i} className="town-light" pointerEvents="none"
              cx={x} cy={y} rx={id==='smith'&&i===0?23:15} ry={19} fill="url(#lantern)"
              style={{animationDelay:-(x%19)*.17+'s',animationDuration:(1.6+y%7*.23)+'s'}}/>)}
            <path className="town-place" d={outline} tabIndex={0} role="button"
              aria-label={places[id][0]} onClick={()=>open(id)} onKeyDown={e=>{
                if(e.key==='Enter'||e.key===' '){e.preventDefault();open(id)}
              }}><title>{places[id][0]}</title></path>
          </g>)}
        </svg>
        <Weather season={season}/>
      </div>
    </div>
  </section>
}
