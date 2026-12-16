import { useEffect, useRef, type RefObject } from 'react'
import type { seasons } from './sceneAssets'

type Season = typeof seasons[number]
// Cross sections in panorama coordinates: y, left bank, right bank, lateral velocity.
// The channel doubles back at different heights in each painting.
type Section = [number, number, number, number]
const upstream: Section[] = [
  [395,960,1010,0.6],[425,971,1048,0.4],[451,927,1032,-0.6],
  [478,827,981,-1],[505,838,920,-1],[511,843,880,-1],
]
const channel: Record<Season, Section[]> = {
  winter: [[513,758,795,-.4],[550,712,816,-.8],[591,624,742,-.4],
    [609,641,772,.5],[641,651,905,1],[655,607,870,0],[689,571,766,-1],
    [709,575,809,.3],[741,578,936,1],[763,566,996,.2],[798,449,997,-.75],
    [817,516,1009,.3],[850,695,1138,1],[895,810,1370,1],[950,902,1410,1]],
  spring: [[523,757,794,-.4],[558,709,811,-.9],[596,611,771,-.6],
    [614,629,779,.2],[655,618,908,1],[695,719,1109,1],[729,788,1193,.4],
    [759,754,1171,-.8],[796,612,1053,-1],[823,554,1000,-.4],
    [850,576,1124,.8],[884,750,1231,1],[950,821,1442,1]],
  summer: [[503,755,792,-.4],[542,696,814,-.85],[578,616,772,-.7],
    [600,631,762,.3],[642,606,914,1],[687,722,1108,1],[710,760,1175,.4],
    [744,586,1173,-.9],[789,439,1099,-1],[816,504,1053,.2],
    [850,603,1136,1],[902,630,1295,.85],[950,709,1382,.9]],
  autumn: [[504,757,795,-.4],[543,698,810,-.9],[578,616,761,-.6],
    [598,628,787,.4],[642,593,950,1],[686,730,1081,.9],[733,838,1233,.75],
    [751,834,1213,-.2],[785,656,1129,-1],[823,525,1077,-.65],
    [843,572,1105,.45],[893,760,1295,1],[950,820,1425,1]],
}

const left=420, top=390, width=1030, height=941-top
const clamp=(v:number)=>Math.max(0,Math.min(1,v))

function prepare(ctx:CanvasRenderingContext2D, image:HTMLImageElement, season:Season) {
  ctx.drawImage(image,-left,-top,1672,941)
  const source=ctx.getImageData(0,0,width,height).data
  const frame=ctx.createImageData(width,height)
  const out=frame.data
  // Only moving pixels are visited at playback time. Keep rocks, trees and bridge stationary.
  const pixels:number[]=[], horizontal:number[]=[], vertical:number[]=[], phase:number[]=[]
  function water(i:number) {
    const green=source[i+1]-source[i], blue=source[i+2]-source[i]
    return green>12 && (blue>3 || (season==='autumn' && blue>-23 && green>21)) &&
      source[i+2]-source[i+1]<24 && source[i+1]-source[i+2]<65
  }
  for(const rows of [upstream,channel[season]]) {
    for(let k=1;k<rows.length;k++){
      const [y0,l0,r0,u0]=rows[k-1], [y1,l1,r1,u1]=rows[k]
      for(let y=y0;y<Math.min(y1,941);y++){
        const f=(y-y0)/(y1-y0), l=l0+(l1-l0)*f, r=r0+(r1-r0)*f
        const u=u0+(u1-u0)*f
        for(let x=Math.ceil(l);x<r;x++){
          const i=4*((y-top)*width+x-left)
          let wet=0
          for(let j=-4;j<=4;j+=2)for(let h=-6;h<=6;h+=3){
            if(water(i+4*(j*width+h)))wet++
          }
          // Warm sunset reflections appear inside the summer channel.
          const sun=season==='summer' && y>695 && x>855 && x<1005 &&
            source[i]>185 && source[i+1]>160 && source[i]>source[i+2]+24
          if(sun)wet=Math.max(16,wet)
          if(wet<5 || (!water(i) && wet<12))continue
          const edge=clamp(Math.min(x-l,r-x)/10)*clamp((wet-4)/15)
          const depth=clamp((y-395)/545)
          const speed=(3+depth*13)*edge
          const cascade=season==='winter' && ((y>719 && y<757 && x<717) || (y>782 && y<830 && x>715))
          pixels.push(i)
          horizontal.push(speed*(cascade ? .06 : u+.14*Math.sin(y*.19+x*.043)))
          vertical.push(speed*(cascade ? .96 : .63-.43*Math.abs(u)))
          phase.push(.14*Math.sin(x*.027+y*.056)+.09*Math.cos(y*.25-x*.017))
          out[i+3]=Math.round(220*edge)
        }
      }
    }
  }
  const indices=Uint32Array.from(pixels), vx=Float32Array.from(horizontal)
  const vy=Float32Array.from(vertical), offsets=Float32Array.from(phase)
  // Two overlapping passes transport the painted reflections, fading out before
  // either sample wraps. Subpixel sampling keeps the distant stream smooth.
  function sample(i:number,dx:number,dy:number,c:number) {
    const x=Math.floor(dx), y=Math.floor(dy), fx=dx-x, fy=dy-y
    const a=i+4*(x+y*width)+c, b=a+width*4
    if(b+4>=source.length || a<0 || !out[a-c+3])return source[i+c]
    return (source[a]*(1-fx)+source[a+4]*fx)*(1-fy)+(source[b]*(1-fx)+source[b+4]*fx)*fy
  }
  return (time:number)=>{
    for(let n=0;n<indices.length;n++){
      const i=indices[n], t=(time+offsets[n]+1)%1
      const a=.5-t, b=t<.5?-t:1-t
      const weight=1-2*Math.abs(a)
      const glint=Math.max(0,source[i+1]-170)*.22
      const sparkle=glint*(weight-.5)
      for(let c=0;c<3;c++){
        out[i+c]=sample(i,a*vx[n],a*vy[n],c)*weight+
          sample(i,b*vx[n],b*vy[n],c)*(1-weight)+sparkle
      }
    }
    ctx.putImageData(frame,0,0)
  }
}

export function River({season,panorama}:{season:Season;panorama:RefObject<HTMLImageElement|null>}) {
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const image=panorama.current, ctx=ref.current?.getContext('2d')
    if(!image || !ctx)return
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let request=0, last=-100
    let draw: ReturnType<typeof prepare> | undefined
    function tick(now:number){
      if(now-last>=1000/30-1){
        draw?.(now/690)
        last=now
      }
      request=requestAnimationFrame(tick)
    }
    function sync(){
      cancelAnimationFrame(request)
      if(!image?.complete || !image.naturalWidth || !ctx || motion.matches || document.hidden)return
      if(!draw){
        draw=prepare(ctx,image,season)
        draw(performance.now()/690)
      }
      request=requestAnimationFrame(tick)
    }
    image.addEventListener('load',sync)
    motion.addEventListener('change',sync)
    document.addEventListener('visibilitychange',sync)
    sync()
    return ()=>{
      cancelAnimationFrame(request)
      image.removeEventListener('load',sync)
      motion.removeEventListener('change',sync)
      document.removeEventListener('visibilitychange',sync)
    }
  },[panorama,season])
  return <canvas ref={ref} className="river-current" aria-hidden="true" width={width} height={height}
    style={{left:left/1672*100+'%',top:top/941*100+'%',width:width/1672*100+'%',height:height/941*100+'%'}}/>
}
