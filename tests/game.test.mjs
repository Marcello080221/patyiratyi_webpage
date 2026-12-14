import test from 'node:test'
import assert from 'node:assert/strict'
import { applyCommand, publicHero } from '../supabase/functions/_shared/engine.ts'
import { defaultLook, classes, mainAttr, seeded, minute, dayKey } from '../supabase/functions/_shared/model.ts'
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
    while(g.h.points>0)g.action({type:'train',attr:g.h.points%2?'con':mainAttr[cls]})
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

test('az arénajutalom a lezárt csatához tartozik, az XP-korlátot is követi',()=>{
  for(const count of [0,10]){
    const h=applyCommand(null,{type:'create',name:'Pajzs',cls:'Harcos',look:defaultLook},noon,seeded(2)).hero
    h.arenaWins=count
    h.rivals[0]={...h.rivals[0],hp:1,armor:0,shield:false,cls:'Bárd',lvl:1}
    const {hero,replay}=applyCommand(h,{type:'arena',index:0},noon,seeded(31))
    assert.equal(hero.honor-h.honor,5)
    assert.equal(hero.xp-h.xp,count===0?12:0)
    assert.equal(replay.reward,count===0?'+12 XP · +5 becsület':'+5 becsület')
    hero.note='Másik esemény'
    assert.equal(replay.scene,'arena')
    assert.deepEqual(replay.look,h.look)
  }
})

for(const legacy of [true,false])test('két vereség után is lezárható mentett expedíció · '+(legacy?'régi':'v2'),()=>{
  const rng=seeded(482)
  let now=noon
  let h=applyCommand(null,{type:'create',cls:'Mágus',name:'Rév',look:defaultLook},now,rng).hero
  const run=command=>{const out=applyCommand(JSON.parse(JSON.stringify(h)),command,now,rng);h=out.hero;return out}
  run({type:'start',index:0})
  if(legacy){delete h.trip.version;delete h.trip.secondRegion}
  const foes=[]
  for(let leg=0;leg<2;leg++){
    for(let i=0;i<5;i++)run({type:'choose',index:encounter(h.trip).options.findIndex(o=>o.clue)})
    h.cls='Harcos';h.lvl=1;for(const k in h.attrs)h.attrs[k]=1;h.eq={}
    const attempt=applyCommand(h,{type:'fight'},now,seeded(1));h=attempt.hero
    const loss=attempt.replay
    assert.equal(loss.won,false)
    const step=h.trip.step
    assert.throws(()=>run({type:'resume'}))
    now=h.trip.until;run({type:'resume'})
    assert.equal(h.trip.step,step);assert.equal(h.trip.stage,'battle')
    h.cls='Mágus';h.attrs.int=10000
    const win=run({type:'fight'}).replay
    assert.equal(win.won,true);foes.push(win.enemy.name)
    if(leg===0){run({type:'loot',index:1});now=h.trip.until;run({type:'resume'})}
  }
  assert.equal(foes[0]===foes[1],legacy)
  const mushrooms=h.mushrooms
  run({type:'finish'})
  assert.equal(h.mushrooms,mushrooms+(legacy?0:1));assert.equal(h.trip,null)
  assert.throws(()=>run({type:'finish'}))
})
test('tizedik pinceemelet vereség, időzár és egyetlen zárójutalom',()=>{
  let h=applyCommand(null,{type:'create',cls:'Mágus',name:'Rév',look:defaultLook},noon,seeded(1)).hero
  h.key=true;h.floors=9
  const lost=applyCommand(h,{type:'dungeon'},noon,seeded(12))
  assert.equal(lost.replay.won,false);h=lost.hero
  assert.equal(h.floors,9);assert.throws(()=>applyCommand(h,{type:'dungeon'},noon+minute,seeded(12)))
  h.attrs.int=4000
  const win=applyCommand(h,{type:'dungeon'},h.dungeonAt,seeded(12))
  assert.equal(win.hero.floors,10);assert.equal(win.hero.inv.filter(it=>it.art==='epic').length,1)
  assert.throws(()=>applyCommand(win.hero,{type:'dungeon'},win.hero.dungeonAt,seeded(12)))
})

test('a leszerződött pihenő megmarad napváltás és a hátas lejárta után',()=>{
  const now=Date.parse('2026-12-02T22:59:30Z'),rng=seeded(930)
  let h=applyCommand(null,{type:'create',cls:'Bárd',look:defaultLook,name:'Lovas'},now,rng).hero
  h.district.mountUntil=now+1000
  const contracted=h.offers[0].wait*.75
  h=applyCommand(h,{type:'start',index:0},now,rng).hero
  const first=encounter(h.trip)
  const next=now+minute
  h=refreshDay(JSON.parse(JSON.stringify(h)),next)
  assert.deepEqual(encounter(h.trip),first)
  h.trip.step=5;h.trip.stage='loot'
  h=applyCommand(h,{type:'loot',index:1},next,rng).hero
  assert.equal(h.trip.until,next+contracted*minute)
})
