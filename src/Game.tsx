import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import Avatar, { Creator, defaultLook, type Look } from './Avatar'
import './Game.css'

type Slot = 'weapon' | 'head' | 'chest' | 'boots'
type Cls = 'Harcos' | 'Tolvaj' | 'Mágus'
type Attrs = { str: number; dex: number; int: number; con: number; lck: number }
type Item = { id: string; name: string; slot: Slot; rarity: number; atk: number; def: number; price: number }
type Player = {
  name: string; cls: Cls; lvl: number; xp: number; gold: number; energy: number; points: number
  look: Look; attrs: Attrs; inv: Item[]; eq: Partial<Record<Slot, Item>>
}
type Enemy = { name: string; lvl: number; hp: number; atk: number; def: number; bot: boolean }
type Tab = 'town' | 'profile' | 'arena' | 'tavern' | 'casino' | 'shakes' | 'fidget'

const SAVE = 'sf-clone-save'
const MAX_ENERGY = 10
const INV_MAX = 20
const RARITY = ['Közönséges', 'Ritka', 'Epikus', 'Legendás']
const PREFIX = ['', 'Finom ', 'Epikus ', 'Legendás ']
const SLOT_NAME: Record<Slot, string> = { weapon: 'Fegyver', head: 'Sisak', chest: 'Páncél', boots: 'Csizma' }
const SLOT_ICON: Record<Slot, string> = { weapon: '⚔️', head: '⛑️', chest: '🛡️', boots: '🥾' }
const NAMES: Record<Slot, string[]> = {
  weapon: ['Kard', 'Balta', 'Tőr', 'Bot', 'Varázspálca', 'Csatabárd'],
  head: ['Sisak', 'Kalap', 'Csuklya'],
  chest: ['Páncél', 'Köpeny', 'Mellvért'],
  boots: ['Csizma', 'Saru', 'Lábvért'],
}
const MAIN: Record<Cls, keyof Attrs> = { Harcos: 'str', Tolvaj: 'dex', Mágus: 'int' }
const ATTR_LABEL: Record<keyof Attrs, string> = { str: 'Erő', dex: 'Ügyesség', int: 'Intelligencia', con: 'Kitartás', lck: 'Szerencse' }
const MONSTERS = ['Goblin', 'Ork', 'Csontváz', 'Troll', 'Farkas', 'Sárkány']
const BOTS = ['Zsolti', 'Kata', 'Bence', 'Lilla', 'Dani', 'Réka']
const QUESTS = ['Patkányok a pincében', 'Elveszett szamár', 'Rablók az úton', 'A mocsári boszorkány', 'Csempészek a kikötőben']

const rnd = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a
const pick = <T,>(a: T[]) => a[rnd(0, a.length - 1)]
const uid = () => Math.random().toString(36).slice(2, 9)

function makeItem(slot: Slot, lvl: number): Item {
  const r = Math.random()
  const rarity = r < 0.03 ? 3 : r < 0.15 ? 2 : r < 0.4 ? 1 : 0
  const base = (lvl * 2 + 3) * (1 + rarity * 0.5)
  const atk = slot === 'weapon' ? Math.round(base) + rnd(0, 3) : 0
  const def = slot === 'weapon' ? 0 : Math.round(base * 0.6) + rnd(0, 2)
  return { id: uid(), slot, rarity, atk, def, name: PREFIX[rarity] + pick(NAMES[slot]), price: (atk + def) * 8 + rarity * 20 }
}
const randomSlot = (): Slot => pick(['weapon', 'head', 'chest', 'boots'] as Slot[])
const stock = (slots: Slot[], lvl: number) => Array.from({ length: 6 }, () => makeItem(pick(slots), lvl))

function stats(p: Player) {
  const items = Object.values(p.eq) as Item[]
  return {
    atk: p.attrs[MAIN[p.cls]] * 0.6 + items.reduce((a, i) => a + i.atk, 0),
    def: items.reduce((a, i) => a + i.def, 0),
    hp: 30 + p.attrs.con * 6 + p.lvl * 10,
  }
}
const mkEnemy = (name: string, lvl: number, bot: boolean): Enemy => {
  const l = Math.max(1, lvl)
  return { name, lvl: l, hp: 25 + l * 12, atk: 4 + l * 3, def: l * 1.5, bot }
}
const genOpponents = (lvl: number): Enemy[] => [
  mkEnemy(pick(MONSTERS), lvl + rnd(-1, 1), false),
  mkEnemy(pick(MONSTERS), lvl + rnd(0, 1), false),
  mkEnemy(`${pick(BOTS)} (${pick(['Harcos', 'Tolvaj', 'Mágus'])})`, lvl + rnd(-2, 2), true),
]
const genQuests = (lvl: number) =>
  Array.from({ length: 3 }, () => ({ title: pick(QUESTS), enemy: mkEnemy(pick(MONSTERS), lvl + rnd(0, 2), false) }))

function fight(p: Player, e: Enemy) {
  const s = stats(p)
  const log: string[] = [`⚔️ ${p.name} vs ${e.name} (Szint ${e.lvl})`]
  let ph = s.hp, eh = e.hp
  for (let r = 0; r < 40 && ph > 0 && eh > 0; r++) {
    const crit = Math.random() < Math.min(0.5, 0.05 + (p.attrs.dex + p.attrs.lck) / 400)
    const d = Math.max(1, Math.round((s.atk * (0.8 + Math.random() * 0.4) - e.def * 0.5) * (crit ? 2 : 1)))
    eh -= d
    log.push(`${p.name}: ${d} sebzés${crit ? ' (KRITIKUS!)' : ''}`)
    if (eh <= 0) break
    if (Math.random() < Math.min(0.4, p.attrs.dex / 300)) { log.push(`${p.name} kitér!`); continue }
    const t = Math.max(1, Math.round(e.atk * (0.8 + Math.random() * 0.4) - s.def * 0.5))
    ph -= t
    log.push(`${e.name}: ${t} sebzés`)
  }
  return { won: eh <= 0, log }
}

const val = (h: number[]) => {
  let s = h.reduce((a, c) => a + Math.min(c, 10), 0)
  if (h.includes(1) && s + 10 <= 21) s += 10
  return s
}
const label = (c: number) => (c === 1 ? 'A' : c > 10 ? ['J', 'Q', 'K'][c - 11] : String(c))

function Blackjack({ gold, pay }: { gold: number; pay: (d: number) => void }) {
  const [bet, setBet] = useState(50)
  const [me, setMe] = useState<number[]>([])
  const [dl, setDl] = useState<number[]>([])
  const [phase, setPhase] = useState<'bet' | 'play' | 'done'>('bet')
  const [msg, setMsg] = useState('Tegyél tétet!')
  const card = () => rnd(1, 13)

  const start = () => {
    if (bet < 1 || bet > gold) return setMsg('Nincs elég aranyad ehhez a téthez.')
    pay(-bet)
    const m = [card(), card()], d = [card(), card()]
    setMe(m); setDl(d)
    if (val(m) === 21) {
      if (val(d) === 21) { pay(bet); setMsg('Mindkettő blackjack: döntetlen.') }
      else { pay(Math.floor(bet * 2.5)); setMsg(`Blackjack! Nyertél ${Math.floor(bet * 1.5)} aranyat.`) }
      setPhase('done')
    } else { setPhase('play'); setMsg('Húzol vagy megállsz?') }
  }
  const hit = () => {
    const m = [...me, card()]
    setMe(m)
    if (val(m) > 21) { setPhase('done'); setMsg(`Besokalltál. Vesztettél ${bet} aranyat.`) }
  }
  const stand = () => {
    const d = [...dl]
    while (val(d) < 17) d.push(card())
    setDl(d); setPhase('done')
    const a = val(me), b = val(d)
    if (b > 21 || a > b) { pay(bet * 2); setMsg(`Nyertél ${bet} aranyat!`) }
    else if (a === b) { pay(bet); setMsg('Döntetlen, visszakapod a tétet.') }
    else setMsg(`A bank nyert. Vesztettél ${bet} aranyat.`)
  }
  const hide = phase === 'play'
  return (
    <section>
      <h2>Kaszinó: Blackjack</h2>
      <div className="bj">
        <div>Bank: {dl.map((c, i) => (hide && i === 1 ? '?' : label(c))).join(' ')} {dl.length > 0 && !hide && `(${val(dl)})`}</div>
        <div>Te: {me.map(label).join(' ')} {me.length > 0 && `(${val(me)})`}</div>
        <p className="msg">{msg}</p>
        {phase === 'play' ? (
          <div className="row"><button onClick={hit}>Húzok</button><button onClick={stand}>Megállok</button></div>
        ) : (
          <div className="row">
            <label>Tét: <input type="number" min={1} value={bet} onChange={e => setBet(Number(e.target.value))} /></label>
            <button onClick={start}>Osztás</button>
          </div>
        )}
      </div>
    </section>
  )
}

function ItemRow({ it, children }: { it: Item; children: ReactNode }) {
  return (
    <li className={`item r${it.rarity}`}>
      <span>{SLOT_ICON[it.slot]} <b>{it.name}</b> <small>{RARITY[it.rarity]}{it.atk ? `, Sebzés +${it.atk}` : ''}{it.def ? `, Védelem +${it.def}` : ''}</small></span>
      <span className="row">{children}</span>
    </li>
  )
}

export default function Game() {
  const [p, setP] = useState<Player | null>(() => {
    try { const s = localStorage.getItem(SAVE); return s ? JSON.parse(s) : null } catch { return null }
  })
  const [tab, setTab] = useState<Tab>('town')
  const [log, setLog] = useState<string[]>([])
  const lvl = p?.lvl ?? 1
  const [opps, setOpps] = useState(() => genOpponents(lvl))
  const [quests, setQuests] = useState(() => genQuests(lvl))
  const [shakes, setShakes] = useState(() => stock(['head', 'chest', 'boots'], lvl))
  const [fidget, setFidget] = useState(() => stock(['weapon'], lvl))

  useEffect(() => { if (p) try { localStorage.setItem(SAVE, JSON.stringify(p)) } catch { /* nincs mentés */ } }, [p])
  const upd = (f: (x: Player) => Player) => setP(prev => (prev ? f(prev) : prev))

  const create = (nm: string, cls: Cls, look: Look) => {
    const a: Attrs = { str: 5, dex: 5, int: 5, con: 5, lck: 5 }
    a[MAIN[cls]] = 10
    const w: Item = { id: uid(), slot: 'weapon', name: 'Fa fegyver', rarity: 0, atk: 3, def: 0, price: 10 }
    setP({ name: nm.trim() || 'Hős', cls, lvl: 1, xp: 0, gold: 100, energy: MAX_ENERGY, points: 0, look, attrs: a, inv: [], eq: { weapon: w } })
  }

  const battle = (e: Enemy, mult: number, quest = false) => {
    if (!p) return
    if (quest && p.energy < 1) return setLog(['Elfogyott az energiád. Igyál egy sört a kocsmában!'])
    const res = fight(p, e)
    const lines = [...res.log]
    let gold = 0, xp = 0, drop: Item | null = null
    if (res.won) {
      gold = e.lvl * rnd(8, 14) * mult
      xp = e.lvl * rnd(12, 20) * mult
      if (Math.random() < 0.35 && p.inv.length < INV_MAX) drop = makeItem(randomSlot(), e.lvl)
      lines.push(`🏆 Győzelem! +${gold} arany, +${xp} XP${drop ? `, zsákmány: ${drop.name}` : ''}`)
    } else lines.push('💀 Vesztettél. Fejleszd a felszerelésed!')
    setLog(lines)
    upd(x => {
      let n = { ...x, gold: x.gold + gold, xp: x.xp + xp, energy: x.energy - (quest ? 1 : 0), inv: drop ? [...x.inv, drop] : x.inv }
      while (n.xp >= n.lvl * 60) n = { ...n, xp: n.xp - n.lvl * 60, lvl: n.lvl + 1, points: n.points + 3 }
      return n
    })
    if (!quest) setOpps(genOpponents(p.lvl))
    else setQuests(genQuests(p.lvl))
  }

  const buy = (it: Item, from: 'shakes' | 'fidget') => {
    if (!p || p.gold < it.price) return setLog(['Nincs elég aranyad.'])
    if (p.inv.length >= INV_MAX) return setLog(['Tele a táskád.'])
    upd(x => ({ ...x, gold: x.gold - it.price, inv: [...x.inv, it] }))
    const f = (s: Item[]) => s.filter(i => i.id !== it.id)
    if (from === 'shakes') setShakes(f); else setFidget(f)
    setLog([`Megvetted: ${it.name}`])
  }
  const equip = (it: Item) => upd(x => {
    const old = x.eq[it.slot]
    return { ...x, eq: { ...x.eq, [it.slot]: it }, inv: [...x.inv.filter(i => i.id !== it.id), ...(old ? [old] : [])] }
  })
  const sell = (it: Item) => upd(x => ({ ...x, gold: x.gold + Math.floor(it.price * 0.4), inv: x.inv.filter(i => i.id !== it.id) }))
  const addAttr = (k: keyof Attrs) => {
    if (!p) return
    const c = Math.floor(p.attrs[k] ** 2 * 1.5)
    if (p.gold < c) return setLog(['Nincs elég aranyad a fejlesztéshez.'])
    upd(x => ({ ...x, gold: x.gold - c, attrs: { ...x.attrs, [k]: x.attrs[k] + 1 } }))
  }
  const beer = () => {
    const cost = 50 * (p?.lvl ?? 1)
    if (!p || p.gold < cost) return setLog(['Nincs elég aranyad a sörre.'])
    upd(x => ({ ...x, gold: x.gold - cost, energy: Math.min(MAX_ENERGY, x.energy + 5) }))
    setLog(['🍺 Egy hideg sör: +5 energia.'])
  }
  const reroll = (shop: 'shakes' | 'fidget') => {
    if (!p || p.gold < 20) return
    upd(x => ({ ...x, gold: x.gold - 20 }))
    if (shop === 'shakes') setShakes(stock(['head', 'chest', 'boots'], p.lvl)); else setFidget(stock(['weapon'], p.lvl))
  }

  if (!p) return <Creator onCreate={create} />
  const s = stats(p)
  const look = p.look ?? defaultLook
  const PLACES: Record<string, [string, string]> = {
    arena: ['Aréna', '⚔️'], tavern: ['Kocsma', '🍺'], casino: ['Kaszinó', '🎲'],
    shakes: ['Shakes boltja', '🛡️'], fidget: ['Fidget boltja', '🗡️'],
  }
  const place = PLACES[tab]
  return (
    <div className="game">
      <header className="hud">
        <button className="portrait" onClick={() => setTab('profile')} aria-label="Profil megnyitása">
          <Avatar look={look} size={76} /><span className="lv">{p.lvl}</span>
        </button>
        <div className="hud-info">
          <div><b>{p.name}</b> <small>{p.cls}</small></div>
          <div className="xp" title={`XP ${p.xp}/${p.lvl * 60}`}><i style={{ width: `${Math.min(100, (p.xp / (p.lvl * 60)) * 100)}%` }} /></div>
          <div className="res"><span>🪙 {p.gold}</span><span>⚡ {p.energy}/{MAX_ENERGY}</span></div>
        </div>
      </header>

      {tab === 'town' && (
        <main className="town">
          {Object.keys(PLACES).map(k => (
            <button key={k} className={`place ${k}`} onClick={() => setTab(k as Tab)}>
              <span className="art">{PLACES[k][1]}</span><span className="sign">{PLACES[k][0]}</span>
            </button>
          ))}
        </main>
      )}
      {tab !== 'town' && <button className="back" onClick={() => setTab('town')}>← Vissza a városba</button>}
      {place && <div className={`banner ${tab}`}><span>{place[1]}</span><h2>{place[0]}</h2></div>}

      {tab === 'profile' && (
        <section>
          <div className="prof"><Avatar look={look} size={140} /><div><h2>{p.name}</h2><p>{p.cls}, Szint {p.lvl}</p>
            <p>Sebzés: {s.atk.toFixed(1)} · Védelem: {s.def} · Életerő: {s.hp}</p></div></div>
          <h3>Tulajdonságok</h3>
          <ul>{(Object.keys(p.attrs) as (keyof Attrs)[]).map(k => {
            const c = Math.floor(p.attrs[k] ** 2 * 1.5)
            return (
              <li key={k} className="item"><span>{ATTR_LABEL[k]}: <b>{p.attrs[k]}</b></span>
                <button disabled={p.gold < c} onClick={() => addAttr(k)}>Fejlesztés · 🪙 {c}</button></li>
            )
          })}</ul>
          <h3>Felszerelés</h3>
          <ul>{(Object.keys(SLOT_NAME) as Slot[]).map(sl => p.eq[sl]
            ? <ItemRow key={sl} it={p.eq[sl]!}>{null}</ItemRow>
            : <li key={sl} className="item"><span>{SLOT_ICON[sl]} {SLOT_NAME[sl]}: üres</span></li>)}</ul>
          <h3>Táska ({p.inv.length}/{INV_MAX})</h3>
          <ul>{p.inv.map(it => (
            <ItemRow key={it.id} it={it}>
              <button onClick={() => equip(it)}>Felvesz</button>
              <button onClick={() => sell(it)}>Eladás ({Math.floor(it.price * 0.4)})</button>
            </ItemRow>
          ))}</ul>
          <button className="danger" onClick={() => { if (confirm('Biztosan törlöd a mentést?')) { localStorage.removeItem(SAVE); setP(null) } }}>Új játék</button>
        </section>
      )}

      {tab === 'arena' && (
        <section>
          <ul>{opps.map((e, i) => (
            <li key={i} className="item">
              <span>{e.bot ? '🧑' : '👹'} {e.name} · Szint {e.lvl} · HP {e.hp}</span>
              <button onClick={() => battle(e, 1)}>Harc</button>
            </li>
          ))}</ul>
          <button onClick={() => setOpps(genOpponents(p.lvl))}>Új ellenfelek</button>
        </section>
      )}

      {tab === 'tavern' && (
        <section>
          <p>Egy küldetés 1 energiába kerül, a jutalom dupla.</p>
          <ul>{quests.map((q, i) => (
            <li key={i} className="item">
              <span>📜 {q.title} · {q.enemy.name} (Szint {q.enemy.lvl})</span>
              <button onClick={() => battle(q.enemy, 2, true)}>Elvállalom</button>
            </li>
          ))}</ul>
          <button onClick={beer}>🍺 Sör ({50 * p.lvl} arany, +5 energia)</button>
        </section>
      )}

      {tab === 'casino' && <Blackjack gold={p.gold} pay={d => upd(x => ({ ...x, gold: x.gold + d }))} />}

      {(tab === 'shakes' || tab === 'fidget') && (
        <section>
          <ul>{(tab === 'shakes' ? shakes : fidget).map(it => (
            <ItemRow key={it.id} it={it}><button onClick={() => buy(it, tab)}>Vétel ({it.price})</button></ItemRow>
          ))}</ul>
          <button onClick={() => reroll(tab)}>Új kínálat (20 arany)</button>
        </section>
      )}

      {log.length > 0 && <aside className="log">{log.map((l, i) => <div key={i}>{l}</div>)}</aside>}
    </div>
  )
}