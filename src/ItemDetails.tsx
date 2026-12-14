import { attributes, attrNames, rarities, slotNames, total, type Hero, type Item } from '../supabase/functions/_shared/model'
import { gemNames } from './art'

export function ItemDetails({ item }: {item: Item}) {
  const properties = [
    item.atk && item.atk + ' sebzés',
    item.def && item.def + ' védelem',
    item.bonus && '+' + item.bonus.value + ' ' + attrNames[item.bonus.attr].toLocaleLowerCase('hu'),
    item.socket && gemNames[item.socket.t] + ' +' + item.socket.lv,
  ].filter(Boolean)

  return <div className="gear-detail">
    <strong>{item.name}{item.rank?' +'+item.rank:''}</strong>
    <small>{rarities[item.rarity]} · {slotNames[item.slot]}</small>
    <span>{properties.join(' · ')}</span>
  </div>
}

export function Comparison({hero, item, now}: {hero: Hero; item: Item; now: number}) {
  const worn = hero.eq[item.slot]
  const after = {...hero, eq: {...hero.eq, [item.slot]: item}}
  const differences = [
    {label:'sebzés', difference:item.atk - (worn?.atk ?? 0)},
    {label:'védelem', difference:item.def - (worn?.def ?? 0)},
    ...attributes.map(attr => ({
      label: attrNames[attr].toLocaleLowerCase('hu'),
      difference: total(after, attr, now) - total(hero, attr, now),
    })),
  ].filter(row => row.difference !== 0)
  return <div className="gear-compare">
    <small>Változás a viselt tárgyhoz képest</small>
    {differences.length === 0 ? <span>Azonos értékek</span> : differences.map(row =>
      <span className={row.difference > 0 ? 'gain' : 'loss'} key={row.label}>
        {row.difference > 0 ? '+' : ''}{row.difference} {row.label}
      </span>)}
  </div>
}
