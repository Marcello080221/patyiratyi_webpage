import test from 'node:test'
import assert from 'node:assert/strict'
import { applyCommand, publicHero } from '../supabase/functions/_shared/engine.ts'
import { defaultLook, classes, seeded, minute, dayKey } from '../supabase/functions/_shared/model.ts'
import { refreshDay, importHero } from '../supabase/functions/_shared/hero.ts'
import { fighter, fight } from '../supabase/functions/_shared/combat.ts'
import { encounter } from '../supabase/functions/_shared/content.ts'
const noon = Date.parse('2026-12-02T11:00:00Z')
function campaign(cls='Harcos') {
  const rng=seeded(193)
  let now=noon, hero=applyCommand(null,{type:'create',name:'Réz Réka',cls,look:defaultLook},now,rng).hero
  const action=command=>{const out=applyCommand(hero,command,now,rng);hero=out.hero;return out}
  const wait=ms=>{now+=ms;hero=refreshDay(hero,now)}
  const trip=()=>{
    action({type:'start',index:0})
    for(let i=0;hero.trip && i<100;i++){
      switch(hero.trip.stage){
        case 'trail': {const opts=encounter(hero.trip).options;action({type:'choose',index:opts.findIndex(o=>hero.trip.clues<2?o.clue:o.glory===5)});break}
        case 'battle':action({type:'fight'});break
        case 'loot':action({type:'loot',index:0});break
        case 'rest':wait(hero.trip.until-now);action({type:'resume'});break
        case 'finish':action({type:'finish'});break
      }
    }
    assert.equal(hero.trip,null)
  }
  return {action,wait,trip,get h(){return hero},get now(){return now}}
}
for(const cls of classes)test(cls+' az első szintről a kazamata végéig eljut',()=>{
  const g=campaign(cls)
  for(let n=0;!g.h.key && n<300;n++){
    if(g.h.thirst<10)g.wait(24*60*minute)
    g.trip()
    while(g.h.points>0)g.action({type:'train',attr:g.h.points%2?'con':({Harcos:'str',Felderítő:'dex',Mágus:'int'})[cls]})
    const weapon=g.h.stock.smith.find(it=>it.slot==='weapon' && it.atk>g.h.eq.weapon.atk && it.price<=g.h.gold && g.h.inv.length<20)
    if(weapon){g.action({type:'buy',id:weapon.id});g.action({type:'equip',id:weapon.id})}
    for(const it of [...g.h.inv])g.action({type:'sell',id:it.id})
  }
  assert.ok(g.h.key,'A 10. szintet elérő expedíció megadja a kulcsot')
  for(let tries=0;g.h.floors<10 && tries<100;tries++){
    g.action({type:'dungeon'});g.wait(60*minute)
    while(g.h.points>0)g.action({type:'train',attr:'con'})
  }
  assert.equal(g.h.floors,10)
  assert.ok([...g.h.inv,...g.h.chest].some(i=>i.art==='epic'))
  assert.throws(()=>g.action({type:'dungeon'}))
})
test('régi Tolvaj mentése, tárgy, drágakő, bájital és bányaszint',()=>{
  const old={name:'Régi',cls:'Tolvaj',lvl:20,xp:3,gold:200,energy:7,look:defaultLook,points:3,mine:12,attrs:{str:9,dex:22,int:10,con:12,lck:8},inv:[],eq:{weapon:{id:'wpn',slot:'weapon',name:'Kard',rarity:1,atk:12,def:0,price:50,socket:{t:'dex',size:1,lv:3}}},gems:[{t:'all',lv:9,size:2}],buffs:[{a:'dex',until:noon+minute}]}
  const h=importHero(old,noon,seeded(4));assert.equal(h.cls,'Felderítő');assert.equal(h.thirst,70);assert.deepEqual(h.eq.weapon,old.eq.weapon);assert.equal(h.mine,12);assert.deepEqual(h.gems,old.gems);assert.deepEqual(h.buffs,old.buffs)
  assert.throws(()=>applyCommand(h,{type:'import',legacy:old},noon,seeded(1)))
  assert.throws(()=>importHero({...old,gold:-2},noon,seeded(5)))
})
test('budapesti napváltás, téli és nyári időszámítás',()=>{
  for(const stamp of ['2026-12-02T23:00:00Z','2026-07-02T22:00:00Z']){
    const t=Date.parse(stamp);const g=campaign();const h=g.h
    h.day=dayKey(t-1);h.thirst=0;h.arenaWins=10
    refreshDay(h,t-1);assert.equal(h.thirst,0)
    refreshDay(h,t);assert.equal(h.thirst,100);assert.equal(h.arenaWins,0)
    h.thirst=70;const stock=structuredClone(h.stock);refreshDay(h,t+1);assert.deepEqual(h.stock,stock);assert.equal(h.thirst,70)
  }
})
test('megtelt táska, pontosan egyszer átvehető zsákmány',()=>{
  const g=campaign();g.action({type:'start',index:0})
  const h=g.h;h.trip.step=5;h.trip.stage='loot';h.inv=Array.from({length:20},(_,i)=>({...h.eq.weapon,id:'t'+i}))
  const item=h.trip.loot;g.action({type:'loot',index:0});assert.equal(g.h.chest[0].id,item.id)
  assert.throws(()=>g.action({type:'loot',index:0}));assert.throws(()=>g.action({type:'claim',id:item.id}))
  g.action({type:'sell',id:'t0'});g.action({type:'claim',id:item.id});assert.equal(g.h.inv.length,20)
})
test('a csata visszajátszható és a mágus megkerüli a pajzsot',()=>{
  const g=campaign('Mágus');const p=fighter(g.h,noon);const foe={...p,cls:'Harcos',shield:true}
  const a=fight(p,foe,seeded(1)),b=fight(p,foe,seeded(1))
  assert.deepEqual(a,b);assert.ok(a.events.filter(e=>e.who==='p').every(e=>e.dmg>0));assert.equal(g.h.gold,100)
})
test('őrszolgálat kizárja az expedíciót és csak egyszer fizet',()=>{
  const g=campaign();g.action({type:'guard',hours:2});assert.throws(()=>g.action({type:'start',index:0}))
  assert.throws(()=>g.action({type:'collectGuard'}));g.wait(120*minute);g.action({type:'collectGuard'});assert.equal(g.h.gold,150)
  assert.throws(()=>g.action({type:'collectGuard'}));g.action({type:'mount'});g.action({type:'start',index:0});assert.equal(g.h.trip.offer.wait,1.5)
})
test('blackjack tét, folytatás és a bank zárt lapja',()=>{
  const h=campaign().h
  const {hero}=applyCommand(h,{type:'deal',bet:10},noon,()=>.32)
  assert.equal(hero.cards.phase,'play');assert.equal(hero.gold,90);assert.equal(publicHero(hero).cards.dealer.length,1);assert.equal(hero.cards.dealer.length,2)
  const done=applyCommand(structuredClone(hero),{type:'stand'},noon,()=>.32).hero
  assert.equal(done.cards.phase,'done');assert.throws(()=>applyCommand(done,{type:'stand'},noon,()=>.32))
})
