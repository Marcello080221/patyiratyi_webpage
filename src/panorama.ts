// Layered silhouettes. All coordinates are fixed so an old replay keeps its horizon.
const themes = [
  ['#254861','#fbd590','#779881','#326158','#143d39'],
  ['#292244','#de93af','#685580','#42395e','#201c37'],
  ['#30507d','#ffcd88','#968899','#4c516e','#252942'],
  ['#733c59','#ffbb73','#b45951','#663b4a','#322a42'],
]
const pine='M0 0l-14 40 7-2-17 33 12-4-20 34h27v24h10v-24h27L12 67l12 4-17-33 7 2Z'
const willow='M0 0q-50 0-48 62l12-30 4 41 13-57 12 7-7 75-24 22 40-12 33 12-24-25-3-69 16-9 12 48 1-41 12 25Q44 0 0 0'
const spire='M-17 122V45l-8 3L0 0l25 48-8-3v77Z'
const peak='M-110 126L-52 62-42 71 0 0 61 85 81 72 114 126Z'
function skyline(region:number, layer:number) {
  const symbol=[pine,willow,peak,spire][region]
  return Array.from({length:region===2?11:24},(_,i)=>{
    const x=i*(region===2?100:43)
    const scale=.35+layer*.18+((i*71+layer*25)%53)/80
    const base=230+layer*37+32*Math.sin(i+layer)
    return '<g transform="translate('+x+' '+Math.round(base-115*scale)+') scale('+scale.toFixed(2)+')"><path d="'+symbol+'"/>'+
      (region===2?'<path fill="#fff2dc" opacity=".8" d="M0 0l29 41-21-19-9 14-6-14-17 19Z"/>':
      region===3?'<path fill="#ffd491" d="M-8 58h4v11h-4zm11 0h4v11H3Z"/>':'')+'</g>'
  }).join('')
}
export function panorama(region:number) {
  const [sky,haze,far,mid,near]=themes[region]
  const water=region===1||region===3
  const scene=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 400" width="960" height="400">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".62" stop-color="${haze}"/><stop offset="1" stop-color="${mid}"/></linearGradient></defs>
    <path fill="url(#sky)" d="M0 0h960v400H0z"/>
    <circle cx="595" cy="142" r="95" fill="#ffffcd" opacity=".13"/><circle cx="595" cy="142" r="58" fill="#fff1ba"/>
    <path fill="none" stroke="${near}" stroke-width="3" d="M311 94q13-2 17 9 2-11 13-14m42 45q9-2 13 6 2-9 11-10"/>
    <g fill="${far}">${skyline(region,0)}<path d="M0 201Q270 147 520 230T960 182V400H0Z"/></g>
    <g fill="${mid}">${skyline(region,1)}<path d="M0 222Q200 280 450 236T960 265V400H0Z"/></g>
    <path fill="url(#sky)" opacity=".74" d="${water?'M0 278H960V400H0Z':'M530 249Q290 287 600 329L420 400H750Q740 350 529 310T530 249'}"/>
    ${water?'<path stroke="#ffedba" stroke-width="4" opacity=".65" d="M553 282h102m-78 12h51m-85 12h94m-76 17h127m-192 16h95m-83 20h150"/>':''}
    <g fill="${near}"><path d="M0 276Q190 300 397 400H0ZM960 256Q820 311 690 400H960Z"/>
    <path transform="translate(95 14) scale(3)" d="${region===1?willow:pine}"/><path transform="translate(896 66) scale(2.5)" d="${region===1?willow:pine}"/>
    ${region===3?'<path d="M388 320h130l-22 19h-89zm65-130v125h-5V190zm5 12 53 99h-53zm-15 29v70h-42z"/>':''}</g>
  </svg>`
  return 'data:image/svg+xml,'+encodeURIComponent(scene).replaceAll('(','%28').replaceAll(')','%29')
}
