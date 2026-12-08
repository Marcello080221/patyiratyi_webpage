import assert from 'node:assert/strict'
import test from 'node:test'
import {applyCommand} from '../supabase/functions/_shared/engine.ts'
import {newHero} from '../supabase/functions/_shared/hero.ts'
import {defaultLook, seeded, slots, total} from '../supabase/functions/_shared/model.ts'

test('a két üzletben mind a kilenc alaphelyre és a harcos pajzsához is van felszerelés', () => {
  const hero = newHero('Próba', 'Harcos', defaultLook, 0, seeded(37))
  const offered = new Set([...hero.stock.smith, ...hero.stock.magic].map(item => item.slot))
  assert.deepEqual([...offered].sort(), [...slots].sort())
})

test('a mágikus ékszer vásárlás, felszerelés és tárgycsere után a megfelelő bónuszt adja', () => {
  const random = seeded(91)
  let hero = newHero('Révész', 'Mágus', defaultLook, 0, random)
  const ring = hero.stock.magic.find(it => it.slot === 'ring')
  const {attr, value} = ring.bonus
  const base = total(hero, attr, 0)
  hero = applyCommand(hero, {type:'buy',id:ring.id}, 0, random).hero
  assert.equal(total(hero, attr, 0), base)
  hero = applyCommand(hero, {type:'equip',id:ring.id}, 0, random).hero
  assert.equal(total(hero, attr, 0), base + value)
  const replacement = {...ring, id:'csere', bonus:{attr,value:value+2}}
  hero.inv.push(replacement)
  hero = applyCommand(hero, {type:'equip',id:replacement.id}, 0, random).hero
  assert.equal(total(hero, attr, 0), base + value + 2)
  assert.ok(hero.inv.some(it => it.id === ring.id))
})
