import { useState } from 'react'
import { type Hero, type Command, minute, capacity, attrNames, slots, attributes, slotNames, saleValue, potionPrices, trainCost, total, type Shop, type Item } from '../supabase/functions/_shared/model'
import { bosses, dungeonEnemy, encounter, regions } from '../supabase/functions/_shared/content'
import { fighter } from '../supabase/functions/_shared/combat'
import { resources } from '../supabase/functions/_shared/city'
import { cardValue } from '../supabase/functions/_shared/engine'
import { ItemArt, GemArt } from './Places'
import { Comparison, ItemDetails } from './ItemDetails'
import { art, gemNames } from './art'
import { castImage } from './cast'
import Avatar from './Avatar'

type Props = {h: Hero; now: number; act: (cmd: Command) => void}
export function DistrictView({h,now,act}:Props){
  const [hours,setHours]=useState(1)
  const d=h.district
  if(!d)return null
  const stock=resources(d,now)
  return <section className="panel"><h2>Városőrség</h2>{d.guard?<><p>{d.guard.hours} órás szolgálat · zsold {d.guard.reward} arany</p>{d.guard.end>now?<><p>Hátralévő idő: {remaining(d.guard.end,now)}</p><button onClick={()=>act({type:'cancelGuard'})}>Szolgálat megszakítása a zsold elvesztésével</button></>:<button onClick={()=>act({type:'collectGuard'})}>Zsold átvétele</button>}</>:<><label>Szolgálati idő<select value={hours} onChange={e=>setHours(Number(e.target.value))}>{Array.from({length:10},(_,i)=><option key={i} value={i+1}>{i+1} óra</option>)}</select></label><button disabled={!!h.trip} onClick={()=>act({type:'guard',hours})}>Szolgálat vállalása · {hours*(20+h.lvl*5)} arany</button></>}
    <h3>Istálló</h3><p>A postakanca 25%-kal rövidíti az új expedíciók pihenőjét.{d.mountUntil>now?' A bérlet vége: '+new Date(d.mountUntil).toLocaleDateString('hu-HU',{timeZone:'Europe/Budapest'})+'.':''}</p><button disabled={h.gold<100} onClick={()=>act({type:'mount'})}>Bérlet · 14 nap · 100 arany</button>
    <h3>Gyűjtőalbum</h3><p>{d.album.length} legyőzött ellenfél · +{Math.min(25,d.album.length*.5)}% tapasztalat</p>{d.album.length>0&&<details><summary>Bejegyzések</summary><ul>{d.album.map(name=><li key={name}>{name}</li>)}</ul></details>}
    <h3>Erőd</h3>{h.lvl<25?<p>25. szinttől építhetsz fűrészmalmot és kőfejtőt.</p>:<><p>{stock.wood} fa · {stock.stone} kő</p>{(['mill','quarry'] as const).map(k=>{const level=d.fortress[k],cost=(level-1)*6;return <button key={k} disabled={level>=20||h.gold<level*50||Math.min(stock.wood,stock.stone)<cost} onClick={()=>act({type:k})}>{k==='mill'?'Fűrészmalom':'Kőfejtő'} · {level}. szint · fejlesztés {level*50} arany, {cost} fa és kő</button>})}</>}
    <h3>Postagriff</h3>{h.lvl<75?<p>A 75. szinten költözik be az első kedvenced.</p>:<><p>{d.pet.level}. szint · naponta egyszer etethető.</p><button disabled={h.gold<100||d.pet.lastFeed===h.day} onClick={()=>act({type:'feed'})}>Etetés · 100 arany</button></>}
  </section>
}
function remaining(time: number, now: number) {
  const seconds = Math.max(0, Math.ceil((time - now) / 1000))
  const minutes = Math.floor(seconds / 60)
  return minutes + ':' + String(seconds % 60).padStart(2, '0')
}
export function Tavern({h, now, act}: Props) {
  const trip = h.trip
  const current = trip && regions[trip.offer.region]
  return <section className="panel"><div className="section-title"><h2>{current?.name ?? 'A fogadós ajánlatai'}</h2><span>{h.thirst}/100 kalandvágy</span></div>
    {!trip && <div className="choice-grid">{h.offers.map((offer, i) => <article className="choice expedition-offer" key={offer.region}>
      <img src={art('region-' + offer.region)} alt="" className="region-preview"/>
      <small>{i === 0 ? 'Rövid expedíció' : 'Hosszú expedíció'}</small>
      <h3>{regions[offer.region].name}</h3><p>{regions[offer.region].task}</p>
      <p>{offer.cost} kalandvágy · {remaining(offer.wait * minute * ((h.district?.mountUntil ?? 0) > now ? .75 : 1),0)} pihenő</p>
      <button className="primary" disabled={h.thirst < offer.cost || !!h.district?.guard} onClick={() => act({type:'start', index:i})}>Elindulok</button>
    </article>)}</div>}
    {h.district?.guard && <p>Az expedíció előtt fejezd be a városnegyedben vállalt őrszolgálatot.</p>}
    {trip && current && <>
      <p>{current.task} <strong>{Math.min(2,trip.clues)}/2</strong> · {trip.heroism} hősiesség</p>
      <progress aria-label="Teljesített tisztások" value={trip.step} max={10}/>
      {trip.stage === 'trail' && <><h3>{trip.step + 1}. tisztás · {encounter(trip).title}</h3><div className="choice-grid">{encounter(trip).options.map((o,i) => <button className="decision" key={o.text} onClick={() => act({type:'choose',index:i})}><strong>{o.text}</strong><small>{o.hint} · +{o.glory} hősiesség</small></button>)}</div></>}
      {trip.stage === 'battle' && <><h3>{current.foe} állja utadat.</h3><button className="primary" onClick={() => act({type:'fight'})}>Megküzdök vele</button></>}
      {trip.stage === 'loot' && <><h3>Válassz egy zsákmányt</h3>{h.inv.length >= capacity && <p>A táskád tele van. A felszerelés a jutalomládába kerül.</p>}<div className="row">{[trip.loot.name, (25*h.lvl) + ' arany', '1 gomba'].map((l,i) => <button key={l} onClick={() => act({type:'loot',index:i})}>{l}</button>)}</div></>}
      {trip.stage === 'rest' && <><h3>{trip.step === 5 && trip.midLoot ? 'Pihenő a tábortűznél' : 'A hősöd erőt gyűjt'}</h3><p>Közben benézhetsz az arénába vagy a pincébe.</p><button disabled={now < trip.until} onClick={() => act({type:'resume'})}>{now < trip.until ? 'Pihenő · ' + remaining(trip.until,now) : 'Folytatom az utat'}</button></>}
      {trip.stage === 'finish' && <><h3>Visszatértél a fogadóba</h3><p>{trip.clues >= 2 ? 'A megbízást teljesítetted. +6 hősiesség.' : 'Az úti megbízás ezúttal befejezetlen maradt.'}</p><button className="primary" onClick={() => act({type:'finish'})}>Jutalom átvétele</button></>}
    </>}
    <div className="footer-line"><span>Napi feltöltés budapesti éjfélkor · ma {h.beers}/10 sör</span><button disabled={h.thirst >= 100 || !h.mushrooms || h.beers >= 10} onClick={() => act({type:'beer'})}>Sör · 1 gomba (+20)</button></div>
  </section>
}
export function Arena({h, now, act}: Props) {
  return <section className="panel"><div className="section-title"><h2>Arénakihívók</h2><span>{h.honor} becsület</span></div><p>Gépi ellenfelek · napi XP-s győzelmek {h.arenaWins}/10</p>
    {h.rivals.map((e,i) => <div className="ledger" key={i}><img src={castImage(e.sprite)} width="52" height="52" alt=""/><div><strong>{e.name}</strong><small>{e.cls} · {e.lvl}. szint · {e.hp} életerő</small></div><button disabled={now < h.arenaAt} onClick={() => act({type:'arena',index:i})}>Kihívás</button></div>)}
    {now < h.arenaAt && <p>Következő kihívás {remaining(h.arenaAt,now)} múlva.</p>}</section>
}
export function Dungeon({h, now, act}: Props) {
  const foe = h.floors < 10 ? dungeonEnemy(h.floors) : null
  return <section className="panel"><div className="section-title"><h2>A Pecsétpince</h2><span>{h.floors}/10 emelet</span></div>
    {!h.key && <p>A kulcsot a 10. szintet elérve egy expedíció befejezéséért kapod meg.</p>}
    {h.key && foe && <div className="ledger"><img src={castImage(foe.sprite)} alt="" width="68" height="68"/><div><strong>{foe.name}</strong><small>{foe.lvl}. szint · {foe.cls} · {foe.hp} életerő</small></div><button disabled={now < h.dungeonAt} onClick={() => act({type:'dungeon'})}>{now < h.dungeonAt ? remaining(h.dungeonAt,now) : 'Kihívás'}</button></div>}
    {h.inv.length >= capacity && <p>A felszerelésjutalom a jutalomládádba kerül.</p>}
    <ol className="dungeon-route">{bosses.map(([name,portrait],i) => <li className={h.floors > i ? 'cleared' : h.key && h.floors === i ? 'current' : ''} key={name}>
      <img src={castImage('monsters/'+portrait+'.png')} alt="" loading="lazy" width="48" height="48"/>
      <div><small>{i+1}. emelet · {h.floors > i ? 'Teljesítve' : h.key && h.floors === i ? 'Következik' : 'Zárva'}</small><strong>{name}</strong></div>
    </li>)}</ol>
    <div className="ledger relic"><img src={art('epic')} width="72" height="72" alt="A Pecsétvágó rövidkard"/><div><small>A 10. emelet jutalma</small><strong>Pecsétvágó</strong><small>Epikus fegyver</small></div></div></section>
}
function Detail({it}: {it: Item}) {return <ItemDetails item={it}/>}
export function Merchant({h, now, act, shop}: Props & {shop: Shop}) {
  const [duration, setDuration] = useState(.125)
  const [selected,setSelected] = useState('')
  const [positions,setPositions] = useState<Record<string,number>>({})
  const cells: (Item | undefined)[] = Array(capacity).fill(undefined)
  for(const item of h.inv){
    const index=positions[item.id]
    if(index !== undefined) cells[index]=item
  }
  for(const item of h.inv){
    if(positions[item.id] === undefined) cells[cells.indexOf(undefined)]=item
  }
  const purchase=(id:string,index:number)=>{
    const item=h.stock[shop].find(row=>row.id===id)
    if(!item || cells[index] || h.gold<item.price || h.inv.length>=capacity)return
    setPositions(previous=>({...previous,[id]:index}))
    setSelected('')
    act({type:'buy',id})
  }
  return <section className="panel merchant"><div className="section-title"><h2>{shop === 'smith' ? 'A kovács portékái' : 'A füvesbolt polcai'}</h2><button disabled={h.gold < 20} onClick={() => act({type:'reroll',shop})}>Új áru · 20 arany</button></div>
    <p>Húzd a tárgyat egy üres helyre, vagy válaszd ki, majd koppints a helyére.</p>
    <div className="counter"><section><h3>Táska · {h.inv.length}/{capacity}</h3><div className="bag-slots">
      {cells.map((item,index)=><button key={index} aria-label={item?.name ?? ('Üres hely '+(index+1))}
        onDragOver={e=>{if(!item)e.preventDefault()}} onDrop={e=>{e.preventDefault();purchase(e.dataTransfer.getData('text/plain'),index)}}
        onClick={()=>purchase(selected,index)}>{item && <ItemArt it={item}/>}</button>)}
    </div></section><section><h3>Kínálat</h3><div className="stock-slots">
      {h.stock[shop].map(it=><div className="stock-cell" key={it.id}>
        <button aria-label={'Vétel · '+it.name} aria-pressed={selected===it.id} draggable onDragStart={e=>{
          e.dataTransfer.setData('text/plain',it.id);setSelected(it.id)
        }} onClick={()=>setSelected(it.id)}><ItemArt it={it} size={80}/></button>
        <div className="stock-tip"><ItemDetails item={it}/><Comparison hero={h} item={it} now={now}/><b>{it.price} arany</b>{h.gold<it.price && <small>Kevés az aranyad</small>}</div>
      </div>)}
      {Array.from({length:Math.max(0,6-h.stock[shop].length)},(_,i)=><span className="empty-stock" key={i}/>)}
    </div></section></div>
    {shop === 'magic' && <><h3>Bájitalok</h3><label>Hatástartam<select value={duration} onChange={e => setDuration(Number(e.target.value))}><option value={.125}>3 óra</option><option value={5}>5 nap</option><option value={30}>30 nap</option></select></label><div className="row">{attributes.map((k,index) => <button className="potion-slot" aria-label={attrNames[k]+" bájitala"} key={k} aria-disabled={h.gold < potionPrices[duration]} onClick={() => h.gold >= potionPrices[duration] && act({type:'potion',attr:k,days:duration})}><img width={48} height={48} src={art('gear-potion')} alt="" style={{filter:'hue-rotate('+index*60+'deg)'}}/><span className="stock-tip">{attrNames[k]} +25% · {potionPrices[duration]} arany</span></button>)}</div></>}
  </section>
}
export function Profile({h, now, act}: Props) {
  const f = fighter(h,now)
  return <section className="panel"><div className="loadout"><div className="profile-id"><Avatar look={h.look} size={116}/><div><h2>{h.name}</h2><p>{h.cls} · {h.lvl}. szint</p></div><div className="metrics"><b>{f.hp} ÉP</b><b>{Math.round(f.atk)} sebzés</b><b>{Math.round(f.armor*100)}% páncél</b></div></div>
    <div className="equipment-slots">{slots.filter(s=>s!=='shield'||h.cls==='Harcos').map(s=>{const it=h.eq[s];return <div className="equipment-slot" key={s}><small>{slotNames[s]}</small>{it?<><ItemArt it={it} size={48}/><strong>{it.name}</strong></>:<span>Üres</span>}</div>})}</div></div>
    <h3>Tulajdonságok</h3><p>{h.points} szabad fejlesztéspont</p>{attributes.map(k => <div className="ledger" key={k}><div><strong>{attrNames[k]} · {total(h,k,now)}</strong></div><button disabled={!h.points && h.gold < trainCost(h.attrs[k])} onClick={() => act({type:'train',attr:k})}>+1 · {h.points ? '1 pont' : trainCost(h.attrs[k]) + ' arany'}</button></div>)}
    <h3>Táska · {h.inv.length}/{capacity}</h3>{!h.inv.length && <p>A táskád üres.</p>}{h.inv.map(it => <div className="ledger" key={it.id}><ItemArt it={it} size={40}/><Detail it={it}/><div className="row"><button onClick={() => act({type:'equip',id:it.id})}>Felvesz</button><button onClick={() => act({type:'sell',id:it.id})}>Elad · {saleValue(it)}</button></div></div>)}
    {h.chest.length > 0 && <><h3>Jutalomláda</h3>{h.chest.map(it => <div className="ledger" key={it.id}><Detail it={it}/><button disabled={h.inv.length >= capacity} onClick={() => act({type:'claim',id:it.id})}>Átvesz</button></div>)}</>}
    {h.gems.length > 0 && <><h3>Drágakövek</h3>{h.gems.map((g,i) => <div className="ledger" key={i}><GemArt t={g.t} size={32}/><div><strong>{gemNames[g.t]} +{g.lv}</strong><small>Válassz felszerelést a foglaláshoz.</small><div className="row">{slots.filter(s => h.eq[s]).map(s => <button key={s} onClick={() => act({type:'socket',slot:s,index:i})}>{slotNames[s]}</button>)}</div></div></div>)}</>}
    {h.buffs.some(b => b.until > now) && <><h3>Aktív bájitalok</h3>{h.buffs.filter(b => b.until > now).map(b => <p key={b.a}>{attrNames[b.a]} +25% · még {Math.ceil((b.until-now)/minute)} perc</p>)}</>}
  </section>
}
export function Mine({h,act}: Props) { return <section className="panel"><div className="section-title"><h2>Drágakőbánya</h2><span>{h.mine}. szint</span></div><p>Az ásás aranyat és tapasztalatot ad. A mély járatban troll őrzi a lelőhelyet.</p><div className="row"><button disabled={h.thirst<5} onClick={() => act({type:'dig'})}>Ásás · 5 kalandvágy</button><button disabled={h.thirst<5} onClick={() => act({type:'deep'})}>Mély járat · 5 kalandvágy</button><button disabled={h.mine>=100 || h.gold<h.mine*250} onClick={() => act({type:'mineUp'})}>Bővítés · {h.mine*250} arany</button></div></section>}
export function Casino({h,act}: Props) {
  const [bet,setBet]=useState(10); const g=h.cards
  const faces=(cards:number[]) => cards.map(c => c===1?'Á':c>10?['J','Q','K'][c-11]:String(c)).join(' · ')
  return <section className="panel"><h2>Blackjack a hátsó szobában</h2>{g && <div className="card-table"><p>Bank · {faces(g.dealer)} {g.phase==='play'?'· ?':''}</p><p>Hős · {faces(g.hand)} ({cardValue(g.hand)})</p>{g.result && <strong>{g.result}</strong>}</div>}
    {g?.phase==='play'? <div className="row"><button onClick={() => act({type:'hit'})}>Húzok</button><button onClick={() => act({type:'stand'})}>Megállok</button></div>:<div className="row"><label>Tét aranyban<input type="number" min={1} max={Math.min(h.gold,1000000)} value={bet} onChange={e=>setBet(Number(e.target.value))}/></label><button disabled={!Number.isInteger(bet)||bet<1||bet>Math.min(h.gold,1000000)} onClick={() => act({type:'deal',bet})}>Osztás</button></div>}</section>
}
