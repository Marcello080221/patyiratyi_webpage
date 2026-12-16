import './TownEffects.css'

export function TownEffects({season}:{season:number}) {

  return <g aria-hidden="true" pointerEvents="none">
    <defs>
      <radialGradient id="lantern">
        <stop stopColor="#ffffed"/><stop offset=".14" stopColor="#fffbb3"/>
        <stop offset=".36" stopColor="#ffba38" stopOpacity=".84"/>
        <stop offset="1" stopColor="#ff7100" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id="vapour" cx=".43" cy=".35" r=".63">
        <stop stopColor="#e9e3d9"/><stop offset=".56" stopColor="#c6beb6" stopOpacity=".8"/>
        <stop offset="1" stopColor="#928585" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <g transform={'translate(1352 '+[300,309,294,288][season]+')'} className="forge-smoke">
      <ellipse cx="1" cy="-7" rx="8" ry="12" fill="url(#vapour)"/>
      {Array.from({length:14},(_,i)=><circle key={i} r={13+i%4} fill="url(#vapour)"
        style={{animationDelay:-i*.4+'s'}}/>)}
    </g>
  </g>
}

export function Weather({season}:{season:number}) {
  const count=[110,46,36,54][season]
  return <div className="weather" aria-hidden="true" key={season}>
    {Array.from({length:count},(_,i)=><i key={i} style={{
      left:(i*61.803%104-3)+'%', top:season===2?(38+i*31%58)+'%':undefined,
      animationDelay:-(i*2.731)+'s',animationDuration:(5+(i*1.47)%7)+'s',
      scale:season===0?1:.55+(i*1.37)%1,
      width:season===0?2+i%4:undefined,height:season===0?2+i%4:undefined,
    }}/>)}
  </div>
}
