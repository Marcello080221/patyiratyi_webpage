import { useState } from 'react'
import type { Item, Attrs, Enemy } from '../supabase/functions/_shared/model'
import { img, art, gemNames as GEM_NAME } from './art'

type A = keyof Attrs
const ATTR_COL: Record<A | 'all', string> = { str: '#d33', dex: '#3b3', int: '#38e', con: '#f90', lck: '#fc3', all: '#222' }
const AHU: Record<A, string> = { str: 'Erő', dex: 'Ügyesség', int: 'Intelligencia', con: 'Kitartás', lck: 'Szerencse' }
const RN = ['Közönséges', 'Ritka', 'Epikus', 'Legendás']
export function ItemArt({ it, size = 56 }: { it: Item; size?: number }) {
  const weapons = [/íj/i, /bot|pálca/i, /tőr/i]
  const variants = ['bow', 'staff', 'dagger']
  const weapon = variants[weapons.findIndex(pattern => pattern.test(it.name))] ?? 'sword'
  const icon = it.slot === 'weapon' ? weapon : it.slot
  return <span className="iart" style={{width:size,height:size}}>
    <img src={art(it.art === 'epic' ? 'epic' : 'gear-'+icon)} width={size} height={size} alt={it.name}/>
    {it.socket && <i className="sock" style={{background:ATTR_COL[it.socket.t]}}/>}
  </span>
}

export function GemArt({ t, size = 44 }: { t: A | 'all'; size?: number }) {
  const filename = t === 'con' ? 'constitution' : t
  return <img className="pix" src={img(`gems/${filename}.png`)} width={size} height={size} alt={GEM_NAME[t]} />
}

function PotionArt({ c, size = 44 }: { c: string; size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <rect x="26" y="3" width="12" height="9" rx="2" fill="#9b6b3a" />
      <path d="M26 12 H38 V24 L52 52 Q55 60 46 60 H18 Q9 60 12 52 L26 24Z" fill="#ffffff55" stroke="#2a190d" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M16 44 H48 L52 52 Q55 60 46 60 H18 Q9 60 12 52Z" fill={c} />
    </svg>
  )
}

function Tile({ it, gold, onBuy }: { it: Item; gold: number; onBuy: (i: Item) => void }) {
  return (
    <button className={`tile r${it.rarity}`} disabled={gold < it.price} onClick={() => onBuy(it)}>
      <ItemArt it={it} /><b>🪙 {it.price}</b>
      <span className="tip"><b>{it.name}</b><br />{RN[it.rarity]}<br />{it.atk ? `Sebzés +${it.atk}` : `Védelem +${it.def}`}<br />Eladási ár: {Math.floor(it.price * 0.4)}</span>
    </button>
  )
}

const Wizard = () => (
  <svg className="npc" viewBox="0 0 120 170" aria-hidden="true">
    <path d="M18 170 Q20 92 60 86 Q100 92 102 170Z" fill="#3558a8" />
    <circle cx="60" cy="64" r="20" fill="#f1c9a0" />
    <path d="M38 66 Q60 150 82 66 Q60 84 38 66Z" fill="#f4f4f4" />
    <path d="M30 50 L64 4 L92 50Z" fill="#2a3f87" /><ellipse cx="61" cy="50" rx="38" ry="7" fill="#1f2f66" />
    <circle cx="52" cy="62" r="2.5" fill="#222" /><circle cx="70" cy="62" r="2.5" fill="#222" />
  </svg>
)
const Tinker = () => (
  <svg className="npc" viewBox="0 0 120 170" aria-hidden="true">
    <path d="M18 170 Q20 92 60 86 Q100 92 102 170Z" fill="#7a5a3a" /><path d="M40 100 H80 V170 H40Z" fill="#5a3a1e" />
    <circle cx="60" cy="64" r="21" fill="#f1c9a0" />
    <path d="M36 60 Q60 18 84 60 Q60 42 36 60Z" fill="#c0392b" />
    <circle cx="50" cy="62" r="8" fill="#bde" stroke="#333" strokeWidth="3" /><circle cx="70" cy="62" r="8" fill="#bde" stroke="#333" strokeWidth="3" />
    <path d="M52 78 Q60 84 68 78" stroke="#7a2e2e" strokeWidth="2" fill="none" />
  </svg>
)

export function Shakes({ stock, gold, onBuy, onReroll }: { stock: Item[]; gold: number; onBuy: (i: Item) => void; onReroll: () => void }) {
  return (
    <section className="shop">
      <Wizard />
      <div className="scroll">
        <h3>Shakes tekercse</h3><p><small>Vidd az egeret egy tárgyra a részletekért.</small></p>
        <div className="tiles">{stock.map(it => <Tile key={it.id} it={it} gold={gold} onBuy={onBuy} />)}</div>
        <button onClick={onReroll}>Új kínálat (20 arany)</button>
      </div>
    </section>
  )
}

const DURS: [string, number, number][] = [['3 óra', 3 * 36e5, 40], ['5 nap', 5 * 864e5, 250], ['30 nap', 30 * 864e5, 1200]]

export function Fidget({ stock, lvl, gold, onBuy, onReroll, onDrink }: {
  stock: Item[]; lvl: number; gold: number; onBuy: (i: Item) => void; onReroll: () => void; onDrink: (a: A, ms: number, price: number) => void
}) {
  return (
    <section className="shop">
      <Tinker />
      <div style={{ flex: 1, minWidth: 260 }}>
        <div className="scroll">
          <h3>Fegyverek</h3>
          <div className="tiles">{stock.map(it => <Tile key={it.id} it={it} gold={gold} onBuy={onBuy} />)}</div>
          <button onClick={onReroll}>Új kínálat (20 arany)</button>
        </div>
        <div className="shelf">
          <h3>Bájitalok (+25% a tulajdonságra)</h3>
          {(Object.keys(AHU) as A[]).map(a => (
            <div className="shelf-row" key={a}>
              <b style={{ minWidth: 110 }}>{AHU[a]}</b>
              {DURS.map(([n, ms, m]) => (
                <button key={n} className="tile potion" disabled={gold < lvl * m} onClick={() => onDrink(a, ms, lvl * m)}>
                  <PotionArt c={ATTR_COL[a]} size={34} /><span>{n}</span><b>🪙 {lvl * m}</b>
                  <span className="tip">{AHU[a]} +25%, {n}-ig<br />Ha már van ilyen hatásod, meghosszabbodik.</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Tavern({ quests, onTake, onBeer, beer }: {
  quests: { title: string; enemy: Enemy }[]; onTake: (q: { title: string; enemy: Enemy }) => void; onBeer: () => void; beer: number
}) {
  const [open, setOpen] = useState(false)
  return (
    <section>
      <svg className="room" viewBox="0 0 600 300" role="group" aria-label="Kocsma belső tér">
        <rect width="600" height="300" fill="#5a3a22" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 50} width="2" height="300" fill="#3b2415" />)}
        <rect y="230" width="600" height="70" fill="#7a5230" />
        <rect x="380" y="130" width="220" height="30" fill="#8a5a2c" stroke="#2a190d" strokeWidth="3" /><rect x="380" y="160" width="220" height="100" fill="#6b4423" stroke="#2a190d" strokeWidth="3" />
        {[0, 1, 2].map(i => <path key={i} d={`M${420 + i * 55} 130 v-26 h22 v26`} fill="#e8b84a" stroke="#2a190d" strokeWidth="2" />)}
        <rect x="30" y="70" width="70" height="90" rx="30" fill="#8a5a2c" stroke="#2a190d" strokeWidth="3" /><path d="M30 100 H100 M30 130 H100" stroke="#2a190d" strokeWidth="3" />
        <circle cx="300" cy="40" r="14" fill="#ffd66b" opacity=".9" /><path d="M300 0 V26" stroke="#2a190d" strokeWidth="3" />
        <ellipse cx="250" cy="240" rx="90" ry="22" fill="#9a6a38" stroke="#2a190d" strokeWidth="3" />
        <path d="M200 255 V290 M300 255 V290" stroke="#2a190d" strokeWidth="8" />
        <g className="patron" role="button" tabIndex={0} aria-label="Beszélj a vendéggel a kalandokért" onClick={() => setOpen(true)}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(true) } }}>
          <path d="M215 235 Q218 160 250 155 Q282 160 285 235Z" fill="#2f6f4a" stroke="#2a190d" strokeWidth="3" />
          <circle cx="250" cy="132" r="22" fill="#f1c9a0" stroke="#2a190d" strokeWidth="3" />
          <path d="M228 128 Q250 80 272 128 Q250 112 228 128Z" fill="#6b3a1e" /><path d="M232 146 Q250 176 268 146Z" fill="#6b3a1e" />
          <circle cx="242" cy="130" r="2.5" fill="#222" /><circle cx="258" cy="130" r="2.5" fill="#222" />
          <rect x="268" y="188" width="26" height="30" rx="4" fill="#e8b84a" stroke="#2a190d" strokeWidth="3" /><path d="M294 196 h10 v14 h-10" fill="none" stroke="#2a190d" strokeWidth="3" />
          <path d="M268 188 Q272 176 281 182 Q290 174 294 188Z" fill="#fff" />
          <text x="250" y="70" textAnchor="middle" fontSize="26">❗</text>
        </g>
      </svg>
      <p><small>Kattints a vendégre az asztalnál: kalandokat kínál.</small></p>
      {open && (
        <div className="quests">
          <h3>A vendég meséli…</h3>
          <ul>{quests.map((q, i) => (
            <li key={i} className="item"><span>📜 {q.title} · {q.enemy.name} (Szint {q.enemy.lvl})</span>
              <button onClick={() => { onTake(q); setOpen(false) }}>Elvállalom</button></li>
          ))}</ul>
          <button onClick={() => setOpen(false)}>Bezár</button>
        </div>
      )}
      <button onClick={onBeer}>🍺 Sör a csapostól ({beer} arany, +5 energia)</button>
    </section>
  )
}

export function MineView({ mine, energy, gold, onDig, onUp, onDeep }: {
  mine: number; energy: number; gold: number; onDig: () => void; onUp: () => void; onDeep: () => void
}) {
  const cost = mine * 250
  return (
    <section>
      <svg className="room" viewBox="0 0 600 220" role="img" aria-label="Drágakő-bánya">
        <rect width="600" height="220" fill="#2a2a30" />
        <path d="M0 0 H600 V60 Q300 120 0 60Z" fill="#3a3a42" />
        {(['str', 'dex', 'int', 'con', 'lck', 'all'] as (A | 'all')[]).map((t, i) => (
          <g key={t} transform={`translate(${60 + i * 90} ${130 + (i % 2) * 20})`}><GemArt t={t} size={56} /></g>
        ))}
        <path d="M0 200 H600 M20 200 V220 M300 200 V220 M580 200 V220" stroke="#7a4a22" strokeWidth="6" />
        <circle cx="300" cy="40" r="9" fill="#ffd66b" /><text x="540" y="50" fontSize="40">⛏️</text>
      </svg>
      <p>Bánya szint: <b>{mine}</b>/100. A magasabb szint nagyobb aranyat és erősebb drágaköveket ad.</p>
      <div className="row">
        <button onClick={onDig} disabled={energy < 1}>⛏️ Ásás (1 energia)</button>
        <button onClick={onDeep} disabled={energy < 1}>🕯️ Mély járat (1 energia, harc)</button>
        <button onClick={onUp} disabled={gold < cost || mine >= 100}>🔨 Bánya fejlesztése · 🪙 {cost}</button>
      </div>
    </section>
  )
}
