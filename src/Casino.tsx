import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {cardValue} from '../supabase/functions/_shared/engine'
import {prizes} from '../supabase/functions/_shared/city'
import type {Command,Hero} from '../supabase/functions/_shared/model'
type Props={h:Hero;act:(cmd:Command)=>Promise<Hero|null|undefined>}
type Step={hand:number;dealer:number;open:boolean;finished:boolean}

function cardsStep(hand:number,dealer:number,open=false,finished=false){
  return {hand,dealer,open,finished}
}

function Hand({cards,bank,visible,open,animate}:{animate:boolean;cards:number[];bank?:boolean;visible:number;open:boolean}){
  const spread=useRef<HTMLDivElement>(null)
  const previous=useRef(visible)
  useLayoutEffect(()=>{
    const added=visible>previous.current
    previous.current=visible
    if(!added)return
    const card=spread.current?.lastElementChild
    const shoe=card?.closest('.felt')?.querySelector('.shoe')
    if(!animate||!shoe || !card || card.classList.contains('turned') || matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const start=shoe.getBoundingClientRect()
    const end=card.getBoundingClientRect()
    const motion=card.animate([
      {transform:'translate('+(start.left-end.left)+'px,'+(start.top-end.top)+'px) rotate(12deg) scale(.8)'},
      {transform:'none'}
    ],{duration:285,easing:'ease-out'})
    return ()=>motion.cancel()
  },[visible,animate])
  const shown=cards.slice(0,bank&&!open?Math.min(1,visible):visible)
  return <section className={animate?"hand dealing":"hand"}>
    <strong>{bank?'Bank':'Játékos'} · {shown.length?cardValue(shown):'–'}</strong>
    <div className="spread" ref={spread}>
      {shown.map((rank,i)=>{
        const suit='♠♥♣♦'[(rank+i+(bank?2:0))%4]
        const label=['','Á','2','3','4','5','6','7','8','9','10','J','Q','K'][rank]
        return <span className={'paper-card '+('♥♦'.includes(suit)?'red':'')+(bank&&i===1?' turned':'')} key={i}>
          <b>{label}</b><span>{suit}</span><b>{label}</b>
        </span>
      })}
      {bank&&!open&&visible>=2&&<span className="paper-card reverse" role="img" aria-label="Fedett banklap"/>}
    </div>
  </section>
}

export default function Casino({h,act}:Props){
  const [bet,setBet]=useState(10)
  const game=h.cards
  const [step,setStep]=useState<Step|null>(null)
  const [spin,setSpin]=useState(false)
  const [round,setRound]=useState(0)
  const sequence=useRef<number[]>([])
  useEffect(()=>()=>sequence.current.forEach(clearTimeout),[])
  const wheel=h.district?.wheel
  const spun=wheel?.day===h.day
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
  async function play(cmd:Command){
    const previous=cmd.type==='deal'?0:game?.hand.length ?? 0
    const fresh=await act(cmd)
    const result=fresh?.cards
    if(!result||reduced())return
    const stages:Step[]=[]
    if(!previous){
      setRound(n=>n+1)
      stages.push(cardsStep(0,0),cardsStep(1,0),cardsStep(1,1),cardsStep(2,1),cardsStep(2,2))
    }else stages.push(cardsStep(result.hand.length,2))
    if(result.phase==='done'){
      for(let count=2;count<=result.dealer.length;count++)stages.push(cardsStep(result.hand.length,count,true))
      stages.push(cardsStep(result.hand.length,result.dealer.length,true,true))
    }
    setStep(stages[0])
    sequence.current=stages.map((_,i)=>window.setTimeout(()=>setStep(stages[i+1]??null),300*(i+1)))
  }
  const done=game?.phase==='done'
  const open=step?.open??done
  const finished=step?.finished??done
  return <section className="panel casino">
    <div className="felt">
      <div className="shoe" aria-hidden="true"/>
      <Hand animate={!!step} key={'bank'+round} cards={game?.dealer??[]} bank visible={step?.dealer??(game&&!done?2:game?.dealer.length??0)} open={open}/>
      <div className="bet-line"><span className={'chip '+(finished?'paid ':'')+(game?.result==='A bank nyert.'?'bank-wins':'')} key={String(round)+finished}>{game?.bet??bet}</span>
        <div><h2>Blackjack</h2><small>Ász · 1 vagy 11  ◇  Blackjack · 3 : 2</small></div>
      </div>
      <Hand animate={!!step} key={round} cards={game?.hand??[]} visible={step?.hand??game?.hand.length??0} open/>
      <strong role="status">{finished?game?.result:step?'Osztás…':game?'Húzol vagy megállsz?':'Tedd meg a téted!'}</strong>
    </div>
    <fieldset className="stakes" disabled={!!step}>
      {game&&!finished?<><button onClick={()=>play({type:'hit'})}>Húzok</button><button onClick={()=>play({type:'stand'})}>Megállok</button></>:<>
        {[5,10,25,50].map(n=><button key={n} className="chip" aria-pressed={bet===n} disabled={h.gold<n} onClick={()=>setBet(n)}>{n}</button>)}
        <label>Tét aranyban<input type="number" min={1} max={Math.min(h.gold,1000000)} value={bet} onChange={e=>setBet(Number(e.target.value))}/></label>
        <button className="primary" disabled={!Number.isInteger(bet)||bet<1||bet>Math.min(h.gold,1000000)} onClick={()=>play({type:'deal',bet})}>Osztás</button>
      </>}
    </fieldset>
    <article className="wheel">
      <div className="wheel-frame">
        <div className={'dial'+(spun&&spin?' spinning':'')} onAnimationEnd={()=>setSpin(false)}
          style={{transform:'rotate('+(spun?1800-wheel.index*60:0)+'deg)'}}>
          {prizes.map((value,i)=><b key={i} className={spun&&wheel.index===i?'winning':''} style={{transform:'rotate('+i*60+'deg) translateY(-46px)'}}>{value}</b>)}
        </div>
      </div>
      <div><h3>Szerencsekerék</h3>
        <p aria-live="polite">{spun?(spin?'Pörög a kerék…':'Mai nyereményed '+prizes[wheel.index]+' arany.'):'Naponta egy ingyenes pörgetés.'}</p>
        <button className="primary" disabled={spun} onClick={()=>{setSpin(!reduced());void act({type:'wheel',day:h.day}).then(next=>{if(!next)setSpin(false)})}}>Pörgetés</button>
      </div>
    </article>
  </section>
}
