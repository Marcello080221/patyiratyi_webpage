import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {classes,seeded} from '../supabase/functions/_shared/model.ts'
import {fight,replayBeats} from '../supabase/functions/_shared/combat.ts'
import {practice,timeline} from '../src/battleTimeline.ts'

test('144 kasztpár az eredeti sebzéssel, sorrenddel és RNG-állapottal',()=>{
  const rng=seeded(71), hash=createHash('sha256'), effects={p:new Set(),e:new Set()}
  for(const a of classes)for(const b of classes){
    const base={name:'Teszt',lvl:2,hp:210,atk:17,armor:.2,luck:7,shield:true,sprite:''}
    const r=fight({...base,cls:a},{...base,cls:b},rng,'classic')
    hash.update(JSON.stringify([r.events,r.won]))
    for(const beat of r.beats){
      assert.equal(beat.amount,Math.abs(beat.before-beat.after))
      for(const effect of beat.effects)effects[beat.source].add(effect)
      if(beat.kind==='heal')assert.ok(beat.amount>0 && beat.after<=210)
    }
  }
  assert.equal(hash.digest('hex'),'8bd2c9e595b65aaf19832723676239fbb7ee0f02ea4fb05641b465eaf9fdf20e')
  assert.equal(rng(),0.9438792965374887)
  for(const side of ['p','e'])for(const label of ['Mágikus áthatolás','Düh','Erősített dallam','Nyitócsapás','Árnykritikus','Páncéláttörés','Rézvédelem','Gyógyulás','Életelszívás'])assert.ok(effects[side].has(label),side+label)
})
test('a régi replay tényleges sebzése és gyógyulása',()=>{
  const beats=replayBeats({maxHp:10,enemy:{hp:9},events:[{who:'e',kind:'hit',ph:6,eh:9,dmg:4},{who:'p',kind:'crit',ph:8,eh:0,dmg:22}]})
  assert.deepEqual(beats.map(b=>[b.kind,b.amount]),[['hit',4],['crit',9],['heal',2]])
})
test('a mintacsata kontaktjai és lezárása',()=>{
  const r=practice(), frames=timeline(r)
  assert.deepEqual(practice(),r)
  assert.deepEqual(frames.slice(0,3).map(f=>[f.kind,f.contact-f.start]),[['hit',190],['block',280],['dodge',210]])
  assert.equal(frames.at(-1).kind,'crit')
  assert.ok(Math.abs(frames.at(-1).contact+400-10000)<500)
})

test('szörnytámadások mindkét oldalon',()=>{
  const base={name:'Őr',cls:'Harcos',hp:160,atk:12,armor:.2,luck:7,shield:false,lvl:2,sprite:''}
  for(const [sprite,motion] of Object.entries({goblin:'rush',golem1:'hammer',golem2:'hammer',wisp:'ink',wizard:'magic',demon:'claw',kraken:'sweep'})){
    const monster={...base,sprite:'monsters/'+sprite+'.png'}
    assert.equal(fight(monster,base,seeded(3)).beats[0].action,motion)
    assert.equal(fight(base,monster,seeded(3)).beats[1].action,motion)
  }
})
