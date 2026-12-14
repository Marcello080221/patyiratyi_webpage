import type { HeroClass } from '../supabase/functions/_shared/model'

export function DuelFigure({cls, shield, swing, draw, block, mirrored}:{cls:HeroClass;shield:boolean;swing:number;draw:number;block:boolean;mirrored:boolean}) {
  const scout=cls==='Felderítő'
  return <svg className="duel-figure" viewBox="0 0 140 140" aria-hidden="true"><g transform={mirrored?'translate(140 0) scale(-1 1)':undefined}>
    <ellipse cx="67" cy="130" rx="38" ry="5" fill="#192725" opacity=".65"/>
    <g stroke="#292825" strokeWidth="3" strokeLinejoin="round">
      <path d="M56 77 48 110 35 125 54 125 68 101 77 124 96 125 85 115 79 80" fill="#675040"/>
      <path d="M52 48 77 45 87 83 65 93 43 84Z" fill={scout?'#647954':'#9aa8a6'}/>
      <path d="m51 49-13 28 9 10 13-27" fill="#886448"/>
      <path d="M51 46Q39 8 68 12Q87 13 83 35L77 46Z" fill="#d7a47a"/>
      <path d={scout?'M44 48Q40 15 62 8L86 21 65 24 56 48Z':'M46 35Q39 6 68 8Q85 8 87 25L67 26 60 39Z'} fill={scout?'#48614c':'#a7afad'}/>
      <path d="M46 75 82 68 84 77 46 84Z" fill="#996a43"/>
      <g transform={'rotate('+(scout?draw*9:-38+swing*93)+' 73 58)'}>
        <path d="m70 52 16 6 13-7 5 7-20 11-18-9" fill="#c59976"/>
        {scout?<><path d="M96 21Q123 56 98 94" fill="none" stroke="#c28d50" strokeWidth="5"/><path d={'M96 21 '+(100-20*draw)+' 56 98 94'} fill="none" stroke="#ecdaae" strokeWidth="2"/></>:<><path d="m97 54 5 1 11-43-6 3Z" fill="#e1e4d8"/><path d="m91 52 17 4" stroke="#c09551" strokeWidth="5"/></>}
      </g>
      {shield&&<g transform={'translate('+(block?18:0)+' 0)'}><path d="m36 60 16-6 15 6-3 21-12 11-13-12Z" fill="#526f70" stroke="#c79b61"/><path d="m51 61 2 22m-10-13 17-2" stroke="#d3ac75"/></g>}
    </g></g></svg>
}
