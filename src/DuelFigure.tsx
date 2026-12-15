import { pixelLayers } from './art'
import type { HeroClass, Look } from '../supabase/functions/_shared/model'

export function DuelFigure({look,cls, shield, swing, draw, block, mirrored}:{look?:Look;cls:HeroClass;shield:boolean;swing:number;draw:number;block:boolean;mirrored:boolean}) {
  const scout=cls==='Felderítő'
  const caster=['Mágus','Druida','Nekromanta','Bárd'].includes(cls)
  const pixel=look?.pixel
  const colors=['#336464','#8d8891','#86362e','#235046','#59372f','#423555','#394669','#703d38','#263455','#b97c37','#733451','#594072']
  return <svg className="duel-figure" viewBox="0 0 140 140" aria-hidden="true"><g transform={mirrored?'translate(140 0) scale(-1 1)':undefined}>
    <ellipse cx="67" cy="130" rx="38" ry="5" fill="#192725" opacity=".65"/>
    <g transform={'translate(0 '+(block?7:0)+') rotate('+(swing*7)+' 67 122)'} stroke="#292825" strokeWidth="3" strokeLinejoin="round">
      {cls==='Sárkányőr'&&<path d="M52 56 14 29 24 72 8 94 49 83Z" fill="#418279"/>}
      {cls==='Démonlovag'&&<path d="M50 54 34 14 58 38 76 35 89 9 86 55Z" fill="#b44935"/>}
      {caster&&<path d="M58 44Q31 54 21 112L76 102 87 49Z" fill={cls==='Nekromanta'?'#503867':'#287465'}/>}
      <path d="M56 77 48 110 35 125 54 125 68 101 77 124 96 125 85 115 79 80" fill="#675040"/>
      <path d="M52 48 77 45 87 83 65 93 43 84Z" fill={pixel?colors[pixel.coat]:scout?'#647954':'#9aa8a6'}/>
      <path d="m51 49-13 28 9 10 13-27" fill="#886448"/>
      {pixel?<g transform="translate(30 -3) scale(2.15)" style={{imageRendering:'pixelated'}}>
        {pixelLayers(pixel).map(layer=><image key={layer} width="32" height="32" href={import.meta.env.BASE_URL+'art/pixel/'+layer+'.png'}/>)}
      </g>:<>
      <path d="M51 46Q39 8 68 12Q87 13 83 35L77 46Z" fill="#d7a47a"/>
      <path d={scout?'M44 48Q40 15 62 8L86 21 65 24 56 48Z':'M46 35Q39 6 68 8Q85 8 87 25L67 26 60 39Z'} fill={scout?'#48614c':'#a7afad'}/>
      <path d="M69 32h3m8 0h2" stroke="#291723"/>
      </>}
      <path d="M46 75 82 68 84 77 46 84Z" fill="#996a43"/>
      <g transform={'rotate('+(scout?draw*9:caster?-15+swing*38:-38+swing*93)+' 73 58)'}>
        <path d="m70 52 16 6 13-7 5 7-20 11-18-9" fill="#c59976"/>
        {cls==='Bárd'?<path d="M87 35Q107 60 118 30L113 69Q103 82 92 69ZM97 46V66M104 47V70M111 44V66" fill="#ba824a" stroke="#f9d687"/>:
        cls==='Rúnakovács'||cls==='Ork berserker'?<><path d="M97 61L102 20" stroke="#995638" strokeWidth="7"/>
        <path d={cls==='Rúnakovács'?'M85 11H120V29H85Z':'M94 14Q118 22 122 6L126 39 96 24Z'} fill="#adc8cb"/></>:
        caster?<><path d="M97 86L104 21" stroke="#a27548" strokeWidth="6"/><path d="M104 4l9 12-10 10-9-11Z" fill={cls==='Druida'?'#9ae48e':cls==='Nekromanta'?'#bf92ea':'#65e6fc'}/></>:scout?<><path d="M96 21Q123 56 98 94" fill="none" stroke="#c28d50" strokeWidth="5"/><path d={'M96 21 '+(100-20*draw)+' 56 98 94'} fill="none" stroke="#ecdaae" strokeWidth="2"/></>:<><path d="m97 54 5 1 11-43-6 3Z" fill="#e1e4d8"/><path d="m91 52 17 4" stroke="#c09551" strokeWidth="5"/></>}
      </g>
      {cls==='Árnypenge'&&<path transform={'rotate('+(-swing*72)+' 45 80)'} d="M41 83 55 77 76 44 69 45Z" fill="#bf9cef"/>}
      {(shield||cls==='Paladin')&&<g transform={'translate('+(block?35:0)+' 0)'}><path d="m36 60 16-6 15 6-3 21-12 11-13-12Z" fill="#526f70" stroke="#c79b61"/><path d="m51 61 2 22m-10-13 17-2" stroke="#d3ac75"/></g>}
    </g></g></svg>
}
