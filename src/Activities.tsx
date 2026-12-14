import { regionScenes, regionScene } from './sceneAssets'
import { useState } from 'react'
import { type Replay, guilds, mineralWeekend, forgeCost, type Hero, type Command, minute, capacity, attrNames, slots, attributes, slotNames, saleValue, potionPrices, trainCost, total, type Shop, type Item } from '../supabase/functions/_shared/model'
import { archiveGuards, nextRegion, secondLeg, tripRegion, settlement, bosses, dungeonEnemy, encounter, regions } from '../supabase/functions/_shared/content'
import { fighter } from '../supabase/functions/_shared/combat'
import { mounts, travelFactor, prizes, resources } from '../supabase/functions/_shared/city'
import { cardValue } from '../supabase/functions/_shared/engine'
import { ItemArt, GemArt } from './Places'
import { Comparison, ItemDetails } from './ItemDetails'
import { art, gemNames } from './art'
import { castImage } from './cast'
import Avatar from './Avatar'
import type { Standing } from '../supabase/functions/_shared/model'

type Props = {h: Hero; now: number; act: (cmd: Command) => void}
const albumEntries = [
  ...regions.map(r=>[r.foe,r.name]),
  ...bosses.map(([name],index)=>[name,'Pecsétpince · '+(index+1)+'. emelet']),
  ...archiveGuards.map(g=>[g.name,'Levéltár']),
  ['Barlangi troll','Bánya · mély járat'],
]
export function DistrictView({h,now,act}:Props){
  const [hours,setHours]=useState(1)
  const d=h.district
  if(!d)return null
  const stock=resources(d,now)
  return <section className="panel"><h2>Városőrség</h2>{d.guard?<><p>{d.guard.hours} órás szolgálat · zsold {d.guard.reward} arany</p>{d.guard.end>now?<><p>Hátralévő idő: {remaining(d.guard.end,now)}</p><button onClick={()=>act({type:'cancelGuard'})}>Szolgálat megszakítása a zsold elvesztésével</button></>:<button onClick={()=>act({type:'collectGuard'})}>Zsold átvétele</button>}</>:<>{h.trip && <p>Őrszolgálatot az expedíció után vállalhatsz.</p>}<label>Szolgálati idő<select value={hours} onChange={e=>setHours(Number(e.target.value))}>{Array.from({length:10},(_,i)=><option key={i} value={i+1}>{i+1} óra</option>)}</select></label><button disabled={!!h.trip} onClick={()=>act({type:'guard',hours})}>Szolgálat vállalása · {hours*(20+h.lvl*5)} arany</button></>}
    <article className="courier-board">
      <h3>Megbízási tábla · Futárlevél</h3>
      {h.lvl<3 ? <p>A 3. szinttől vállalhatsz napi kézbesítést.</p> : <>
        <p>Fejezz be egy expedíciót a megbízás felvétele után. A 60 aranyat budapesti éjfélig veheted át.</p>
        {h.board?.stage==='paid' ? <strong role="status">Kézbesítve · +60 arany</strong> :
          <button disabled={h.board?.stage==='active'} onClick={()=>act({type:'board',day:h.day})}>
            {h.board?.stage==='ready'?'Díj átvétele':h.board?'Kézbesítés folyamatban':'Futárlevél felvétele'}
          </button>}
      </>}
    </article>
    <h3>Istálló · 14 napos bérlet</h3>
    <p>Az új utak pihenőideje rövidül. {d.mountUntil>now && mounts[d.mountKind ?? 0].name+' · lejár '+new Date(d.mountUntil).toLocaleString('hu-HU',{timeZone:'Europe/Budapest'})}</p>
    <div className="row">{mounts.map((m,kind)=><button key={m.name} disabled={h.gold<m.price || (d.mountUntil>now && (d.mountKind ?? 0)!==kind)} onClick={()=>act({type:'mount',kind})}>{m.name} · −{m.save}% · {m.price} arany</button>)}</div>
    <h3>Gyűjtőalbum</h3><p>{d.album.length} legyőzött ellenfél · +{Math.min(25,d.album.length*.5)}% tapasztalat</p><details><summary>Bejegyzések és lelőhelyek</summary><ul>
      {albumEntries.map(([name,place])=><li key={name}>{d.album.includes(name)?'✓':'○'} {name} · {place}</li>)}
      {d.album.filter(name=>!albumEntries.some(([entry])=>entry===name)).map(name=><li key={name}>✓ {name} · Aréna</li>)}</ul></details>
    <h3>Erőd</h3>{h.lvl<25?<p>25. szinttől építhetsz fűrészmalmot és kőfejtőt.</p>:<><p>{stock.wood}/{100*d.fortress.mill} fa (+{4*d.fortress.mill}/óra) · {stock.stone}/{100*d.fortress.quarry} kő (+{3*d.fortress.quarry}/óra)</p>
    {d.construction && <p className="building">{d.construction.building==='mill'?'Fűrészmalom':'Kőfejtő'} épül · {remaining(d.construction.until,now)}</p>}{(['mill','quarry'] as const).map(k=>{const level=d.fortress[k],cost=(level-1)*6;return <button key={k} disabled={!!d.construction||level>=20||h.gold<level*50||Math.min(stock.wood,stock.stone)<cost} onClick={()=>act({type:k})}>{k==='mill'?'Fűrészmalom':'Kőfejtő'} · {level}. szint · fejlesztés {level*50} arany, {cost} fa és kő · {level*5} perc</button>})}</>}
    <h3>Postagriff</h3>{h.lvl<75?<p>A 75. szinten költözik be az első kedvenced.</p>:<><p>{d.pet.level}. szint · naponta egyszer etethető.</p><button disabled={h.gold<100||d.pet.lastFeed===h.day} onClick={()=>act({type:'feed'})}>Etetés · 100 arany</button>
    <div className="roost"><span aria-hidden="true">🪶</span><strong>Toronyfészek</strong><p>A griff az első etetés után naponta egy levelet visz ki.</p>
    <button disabled={!d.pet.level||d.flightDay===h.day} onClick={()=>act({type:'flight'})}>{d.flightDay===h.day?'Ma már kézbesített':'Kézbesítés · +'+(100+5*d.pet.level)+' arany'}</button></div></>}
  </section>
}
function remaining(time: number, now: number) {
  const seconds = Math.max(0, Math.ceil((time - now) / 1000))
  const minutes = Math.floor(seconds / 60)
  return minutes + ':' + String(seconds % 60).padStart(2, '0')
}
export function Tavern({h, now, act,manageBag,visit}: Props & {manageBag:()=>void;visit:(place:"arena"|"smith"|"dungeon")=>void}) {
  const trip = h.trip
  const current = trip && regions[tripRegion(trip)]
  const payout=trip && settlement(trip,h.lvl)
  const clues=trip ? trip.clues-(secondLeg(trip)?trip.firstClues ?? 0:0) : 0
  return <section className="panel"><div className="section-title"><h2>{current?.name ?? 'A fogadós ajánlatai'}</h2><span>{h.thirst}/100 kalandvágy</span></div>
    {!trip && h.note.startsWith("Expedíció teljesítve!") && <p className="trip-receipt" role="status">{h.note}</p>}
    {!trip && <div className="choice-grid">{h.offers.map((offer, i) => <article className="choice expedition-offer" key={offer.region}>
      <img src={art(regionScene(offer.region))} onError={e=>{const fallback=art(regionScenes[offer.region] ?? 'town');if(e.currentTarget.getAttribute('src')!==fallback)e.currentTarget.src=fallback}} alt="" className="region-preview"/>
      <small>{i === 0 ? 'Rövid expedíció' : 'Hosszú expedíció'}</small>
      <h3>{regions[offer.region].name} → {regions[nextRegion(offer)].name}</h3><p>{regions[offer.region].task}</p>
      <p>{offer.cost} kalandvágy · {remaining(offer.wait * minute * travelFactor(h.district,now),0)} pihenő</p>
      <button className="primary" disabled={h.thirst < offer.cost || !!h.district?.guard} onClick={() => act({type:'start', index:i})}>Elindulok</button>
    </article>)}</div>}
    {h.district?.guard && <p>Az expedíció előtt fejezd be a városnegyedben vállalt őrszolgálatot.</p>}
    {trip && current && <>
      {trip.version===2 && <div className="trip-route"><span aria-current={!secondLeg(trip)?'step':undefined}>1 · {regions[trip.offer.region].name}</span> → <span aria-current={secondLeg(trip)?'step':undefined}>2 · {regions[trip.secondRegion ?? trip.offer.region].name}</span></div>}
      {trip.version===2 && <small>Mindkét szakaszon két nyom összegyűjtése +1 gombát ér.</small>}<p>{current.task} <strong>{Math.min(2,clues)}/2</strong> · {trip.heroism} hősiesség</p>
      <progress aria-label="Teljesített tisztások" value={trip.step} max={10}/>
      {trip.stage === 'trail' && <><h3>{trip.step + 1}. tisztás · {encounter(trip).title}</h3><div className="choice-grid">{encounter(trip).options.map((o,i) => <button className="decision" key={o.text} onClick={() => act({type:'choose',index:i})}><strong>{o.text}</strong><small>{o.hint} · +{o.glory} hősiesség</small></button>)}</div></>}
      {trip.stage === 'battle' && <><h3>{current.foe} állja utadat.</h3><button className="primary" onClick={() => act({type:'fight'})}>Megküzdök vele</button></>}
      {trip.stage === 'loot' && <><h3>Válassz egy zsákmányt</h3>{h.inv.length >= capacity && <p>A táskád tele van. A felszerelés a jutalomládába kerül. <button onClick={manageBag}>Táska rendezése</button></p>}<div className="row">{[trip.loot.name, (25*h.lvl) + ' arany', '1 gomba'].map((l,i) => <button key={l} onClick={() => act({type:'loot',index:i})}>{l}</button>)}</div></>}
      {trip.stage === 'rest' && <><h3>{trip.step === 5 && trip.midLoot ? 'Pihenő a tábortűznél' : 'A hősöd erőt gyűjt'}</h3><p><button onClick={()=>visit("arena")}>Aréna</button> <button onClick={()=>visit("smith")}>Fegyverbolt</button> {h.key && <button onClick={()=>visit("dungeon")}>Pecsétpince</button>}</p><button disabled={now < trip.until} onClick={() => act({type:'resume'})}>{now < trip.until ? 'Pihenő · ' + remaining(trip.until,now) : 'Folytatom az utat'}</button></>}
      {trip.stage === 'finish' && payout && <><h3>Visszatértél a fogadóba</h3><p>{payout.complete ? 'A megbízást teljesítetted. +6 hősiesség.' : 'Az úti megbízás ezúttal befejezetlen maradt.'}</p><p>{payout.base} alap XP × {payout.multiplier} · {payout.xp} XP az albumbónusz előtt · {payout.gold} arany · {payout.honor} becsület{trip.version===2 && payout.complete && " · 1 gomba"}</p><button className="primary" onClick={() => act({type:'finish'})}>Jutalom átvétele</button></>}
    </>}
    <div className="footer-line"><span>Napi feltöltés budapesti éjfélkor · ma {h.beers}/10 sör</span><button disabled={h.thirst >= 100 || !h.mushrooms || h.beers >= 10} onClick={() => act({type:'beer'})}>Sör · 1 gomba (+20)</button></div>
  </section>
}
export function Arena({h, now, act, review, practice,online,standings,refresh}: Props & {
  review:(replay:Replay)=>void;practice:()=>void;online:boolean;standings?:Standing[];refresh:()=>void
}) {
  return <section className="panel"><div className="section-title"><h2>Arénakihívók</h2><button onClick={practice}>Gyakorlópárbaj</button><span>{h.honor} becsület</span></div><p>Tízpercenként egy párbaj · győzelemért 5 becsület · napi XP-s győzelmek {h.arenaWins}/10</p>
    {h.lastArena && <button onClick={()=>review(h.lastArena!)}>Legutóbbi arénaharc újranézése</button>}
    {h.rivals.map((e,i) => <div className="ledger" key={i}><img src={castImage(e.sprite)} width="52" height="52" alt=""/><div><strong>{e.name}</strong><small>{e.cls} · {e.lvl}. szint · {e.hp} életerő</small><small>{["Könnyű","Kiegyenlített","Kockázatos"][i]} · {e.cls==="Harcos"?"Pajzzsal blokkol":e.cls==="Mágus"?"Varázslata átüt a páncélon":"Íjjal támad, kitérhet"}</small></div><button disabled={now < h.arenaAt} onClick={() => act({type:'arena',index:i})}>Kihívás</button></div>)}
    {now < h.arenaAt && <p>Következő kihívás {remaining(h.arenaAt,now)} múlva.</p>}
    {online && !h.imported && <section className="league">
      <h3>Városi Liga</h3>
      <p>Nevezéskor a hősöd neve, kasztja, szintje és pontszáma megjelenik a ligában. Más játékosok a mentett hősödet hívhatják ki.</p>
      {!h.league ? <button onClick={()=>act({type:'joinLeague'})}>Nevezés</button> : <>
        <p>{h.league.points} ligapont · Győzelemért 3 pont és 5 becsület jár. Tízpercenként kihívhatsz egy ellenfelet.</p>
        {now<h.league.next && <p>Következő kihívás · {remaining(h.league.next,now)}</p>}
        {h.league.lastMatch && <button onClick={()=>review(h.league!.lastMatch!)}>Legutóbbi ligapárbaj újranézése</button>}
        <h3>Céhverseny · {h.day.slice(0,7)}</h3>
        {h.league.guild?<p>Céhed · {h.league.guild}</p>:<details><summary>Csatlakozás egy céhhez</summary>
          <p>Választásod végleges és nyilvános. Az e havi ligapontjaid a céhedet is erősítik.</p>
          <div className="row">{guilds.map(name=><button key={name} onClick={()=>act({type:'guild',name})}>{name}</button>)}</div></details>}
        {standings && <><p>A liga első 50 helyezettjének havi pontjai · minden hónap első napján új verseny indul.</p>
        <ol>{guilds.map(name=>({name,total:standings.reduce((sum,row)=>sum+(row.guild===name && row.season===h.day.slice(0,7)?row.seasonPoints ?? 0:0),0)})).sort((a,b)=>b.total-a.total).map(g=><li key={g.name}>{g.name} · {g.total} pont</li>)}</ol></>}
        <button onClick={refresh}>Ranglista frissítése</button>
        <ol>{standings?.map(row=><li key={row.id}>{row.name}{row.guild && ' ('+row.guild+')'} · {row.cls} · {row.lvl}. szint · {row.points} pont
          {row.id!==h.league?.id && <button disabled={now<(h.league?.next ?? 0)} onClick={()=>act({type:'pvp',id:row.id,revision:row.revision})}>Ligapárbaj</button>}
        </li>)}</ol>
      </>}
    </section>}</section>
}
export function Dungeon({h, now, act,manageBag}: Props & {manageBag:()=>void}) {
  const floor=h.archive ?? 0
  const guardian=archiveGuards[floor]
  const foe = h.floors < 10 ? dungeonEnemy(h.floors) : null
  return <section className="panel"><div className="section-title"><h2>A Pecsétpince</h2><span>{h.floors}/10 emelet</span></div>
    {h.floors===10 && <article className="archive"><h3>A lezárt levéltár · {floor}/{archiveGuards.length}</h3>
      {guardian ? <><div className="ledger"><img src={castImage(guardian.sprite)} width="64" alt=""/><div><strong>{guardian.name}</strong><small>{guardian.cls} · {guardian.lvl}. szint · {guardian.hp} ÉP</small></div>
      <button disabled={now<h.dungeonAt} onClick={()=>act({type:'archive',floor})}>{now<h.dungeonAt?remaining(h.dungeonAt,now):'Kihívás a levéltárban'}</button></div>
      <p>Jutalom · {guardian.lvl*40} alap XP, {guardian.lvl*20} arany és egy mellvért. Új próba egy óra múlva.</p></>:<p>Mind a négy terem szabad. Megszerezted a levéltáros palástját.</p>}</article>}
    {!h.key && <p>A kulcsot a 10. szintet elérve egy expedíció befejezéséért kapod meg.</p>}
    {h.key && foe && <div className="ledger"><img src={castImage(foe.sprite)} alt="" width="68" height="68"/><div><strong>{foe.name}</strong><small>{foe.lvl}. szint · {foe.cls} · {foe.hp} életerő</small></div><button disabled={now < h.dungeonAt} onClick={() => act({type:'dungeon'})}>{now < h.dungeonAt ? remaining(h.dungeonAt,now) : 'Kihívás'}</button></div>}
    {h.inv.length >= capacity && <p>A felszerelésjutalom a jutalomládádba kerül. <button onClick={manageBag}>Táska rendezése</button></p>}
    <ol className="dungeon-route">{bosses.map(([name,portrait],i) => <li className={h.floors > i ? 'cleared' : h.key && h.floors === i ? 'current' : ''} key={name}>
      <img src={castImage('monsters/'+portrait+'.png')} alt="" loading="lazy" width="48" height="48"/>
      <div><small>{i+1}. emelet · {h.floors > i ? 'Teljesítve' : h.key && h.floors === i ? 'Következik' : 'Zárva'}</small><strong>{name}</strong><small>{({Harcos:'Pajzzsal blokkolhatja a fizikai támadást.',Felderítő:'A fizikai támadás elől kitérhet.',Mágus:'A varázslata átüt a páncélon.'} as Record<string,string>)[dungeonEnemy(i).cls]}</small></div>
    </li>)}</ol>
    <div className="ledger relic"><img src={art('epic')} width="72" height="72" alt="A Pecsétvágó rövidkard"/><div><small>A 10. emelet jutalma</small><strong>Pecsétvágó</strong><small>Epikus fegyver</small></div></div></section>
}
function Detail({it}: {it: Item}) {return <ItemDetails item={it}/>}
export function Merchant({h, now, act, shop,manageBag}: Props & {shop: Shop;manageBag:()=>void}) {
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
    {shop==='smith' && <details className="workshop"><summary>Műhely · tárgyfejlesztés</summary>
      {h.lvl<5?<p>Az 5. szinten nyílik meg.</p>:Object.values(h.eq).map(it=> <div className="ledger" key={it.id}><ItemArt it={it} size={40}/><Detail it={it}/>
        <button disabled={h.gold<forgeCost(it)||it.rank===3} onClick={()=>act({type:'forge',id:it.id,rank:it.rank ?? 0})}>{it.rank===3?'Maximális fokozat':'+2 '+(it.slot==='weapon'?'sebzés':'védelem')+' · '+forgeCost(it)+' arany'}</button></div>)}</details>}
    {h.inv.length>=capacity && <button onClick={manageBag}>Tele a táska · Hely felszabadítása</button>}<p>Húzd a tárgyat egy üres helyre, vagy válaszd ki, majd koppints a helyére.</p>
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
  const [filter,setFilter]=useState('')
  const [sort,setSort]=useState('default')
  const bag=h.inv.filter(it=>!filter||it.slot===filter)
  if(sort==='price')bag.sort((a,b)=>saleValue(b)-saleValue(a))
  if(sort==='rarity')bag.sort((a,b)=>b.rarity-a.rarity)
  const f = fighter(h,now)
  return <section className="panel"><div className="loadout"><div className="profile-id"><Avatar look={h.look} size={116}/><div><h2>{h.name}</h2><p>{h.cls} · {h.lvl}. szint</p></div><div className="metrics"><b>{f.hp} ÉP</b><b>{Math.round(f.atk)} sebzés</b><b>{Math.round(f.armor*100)}% páncél</b></div></div>
    <div className="equipment-slots">{slots.filter(s=>s!=='shield'||h.cls==='Harcos').map(s=>{const it=h.eq[s];return <div className="equipment-slot" key={s}><small>{slotNames[s]}</small>{it?<><ItemArt it={it} size={48}/><strong>{it.name}</strong></>:<span>Üres</span>}</div>})}</div></div>
    {h.cls==='Árnypenge' && <div className="ledger"><strong>Második penge</strong>
      {h.eq.offhand?<ItemDetails item={h.eq.offhand}/>:<span>A főfegyver erejével támadsz kétszer.</span>}
      <small>A két fegyver átlagos ereje számít. Mindkét csapás félerejű.</small>
    </div>}
    <h3>Tulajdonságok</h3><p>{h.points} szabad fejlesztéspont</p>{attributes.map(k => <div className="ledger" key={k}><div><strong>{attrNames[k]} · {total(h,k,now)}</strong></div><button disabled={!h.points && h.gold < trainCost(h.attrs[k])} onClick={() => act({type:'train',attr:k})}>+1 · {h.points ? '1 pont' : trainCost(h.attrs[k]) + ' arany'}</button></div>)}
    <h3>Táska · {h.inv.length}/{capacity}</h3>{!h.inv.length && <p>A táskád üres.</p>}{h.inv.length>0 && <div className="row"><select aria-label="Felszereléshely" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">Minden tárgy</option>{slots.map(k=><option key={k} value={k}>{slotNames[k]}</option>)}</select>
    <select aria-label="Rendezés" value={sort} onChange={e=>setSort(e.target.value)}><option value="default">Szerzés szerint</option><option value="price">Legértékesebb elöl</option><option value="rarity">Legritkább elöl</option></select>{!bag.length && 'Nincs ilyen tárgy.'}</div>}
    {bag.map(it => <div className="ledger" key={it.id}><ItemArt it={it} size={40}/><div><Detail it={it}/><Comparison hero={h} item={it} now={now}/></div><div className="row"><button onClick={() => act({type:'equip',id:it.id})}>Felvesz</button>
    {h.cls==='Árnypenge' && it.slot==='weapon' && <button onClick={()=>act({type:'offhand',id:it.id})}>Második kézbe</button>}<button onClick={() => act({type:'sell',id:it.id})}>Elad · {saleValue(it)}</button></div></div>)}
    {h.chest.length > 0 && <><h3>Jutalomláda</h3>{h.chest.map(it => <div className="ledger" key={it.id}><div><Detail it={it}/><Comparison hero={h} item={it} now={now}/></div><button disabled={h.inv.length >= capacity} onClick={() => act({type:'claim',id:it.id})}>Átvesz</button></div>)}</>}
    {h.gems.length > 0 && <><h3>Drágakövek</h3>{h.gems.map((g,i) => <div className="ledger" key={i}><GemArt t={g.t} size={32}/><div><strong>{gemNames[g.t]} +{g.lv}</strong><small>Válassz felszerelést a foglaláshoz.</small><div className="row">{slots.filter(s => h.eq[s]).map(s => <button key={s} onClick={() => act({type:'socket',slot:s,index:i})}>{slotNames[s]}</button>)}</div></div></div>)}</>}
    {h.buffs.some(b => b.until > now) && <><h3>Aktív bájitalok</h3>{h.buffs.filter(b => b.until > now).map(b => <p key={b.a}>{attrNames[b.a]} +25% · még {Math.ceil((b.until-now)/minute)} perc</p>)}</>}
  </section>
}
export function Mine({h,act}: Props) { return <section className="panel"><div className="section-title"><h2>Drágakőbánya</h2><span>{h.mine}. szint</span></div><progress value={h.mine} max={100} aria-label="Bányamélység"/>
    <p>{mineralWeekend(h.day)?'Kristályhétvége · ma 80% a drágakő esélye.':'Drágakő esélye 60%, hétvégén 80%.'} A kő +{1+Math.ceil(h.mine/2)}–{3*(1+Math.ceil(h.mine/2))} pontot ad a jelölt tulajdonsághoz. A fekete gyémánt mind az ötöt növeli.</p>
    <p>Az ásás aranyat és tapasztalatot ad. A mély járatban troll őrzi a lelőhelyet.</p><div className="row"><button disabled={h.thirst<5} onClick={() => act({type:'dig'})}>Ásás · 5 kalandvágy</button><button disabled={h.thirst<5} onClick={() => act({type:'deep'})}>Mély járat · 5 kalandvágy</button><button disabled={h.mine>=100 || h.gold<h.mine*250} onClick={() => act({type:'mineUp'})}>Bővítés · {h.mine*250} arany</button></div></section>}
export function Casino({h,act}: Props) {
  const [bet,setBet]=useState(10); const g=h.cards
  const [spinDay,setSpinDay]=useState('')
  const wheel=h.district?.wheel
  const spun=wheel?.day===h.day
  const faces=(cards:number[]) => cards.map((c,i) => <b className="playing-card" key={i}>{c===1?'Á':c>10?['J','Q','K'][c-11]:String(c)}</b>)
  return <section className="panel"><h2>Blackjack a hátsó szobában</h2>{g && <div className="card-table"><p>Tét · {g.bet} arany · Az ász 11-et ér, ha a kéz így legfeljebb 21, különben 1-et.</p><p>Bank · {faces(g.dealer)} {g.phase==='done' && '('+cardValue(g.dealer)+')'} {g.phase==='play'?<b className="playing-card back" role="img" aria-label="Fedett banklap">?</b>:''}</p><p>Hős · {faces(g.hand)} ({cardValue(g.hand)})</p>{g.result && <strong>{g.result}</strong>}</div>}
    {g?.phase==='play'? <div className="row"><button onClick={() => act({type:'hit'})}>Húzok</button><button onClick={() => act({type:'stand'})}>Megállok</button></div>:<div className="row"><label>Tét aranyban<input type="number" min={1} max={Math.min(h.gold,1000000)} value={bet} onChange={e=>setBet(Number(e.target.value))}/></label><button disabled={!Number.isInteger(bet)||bet<1||bet>Math.min(h.gold,1000000)} onClick={() => act({type:'deal',bet})}>Osztás</button></div>}
    <article className="wheel"><div className={spun&&spinDay===h.day?'dial spinning':'dial'} key={spun?wheel.day:'idle'} style={{transform:'rotate('+(spun?1080-wheel.index*60:0)+'deg)'}}>{prizes.map((value,i)=><b key={i} className={spun&&wheel.index===i?'winning':''} style={{transform:'rotate('+i*60+'deg) translateY(-46px)'}}>{value}</b>)}</div>
    <div><h3>Szerencsekerék</h3><p aria-live="polite">{spun?'Mai nyereményed '+prizes[wheel.index]+' arany.':'Naponta egy ingyenes pörgetés.'}</p><button disabled={spun} onClick={()=>{setSpinDay(h.day);act({type:'wheel',day:h.day})}}>Pörgetés</button></div></article></section>
}
