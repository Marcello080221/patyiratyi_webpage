import test from 'node:test'
import assert from 'node:assert/strict'
import {applyCommand} from '../supabase/functions/_shared/engine.ts'
import {fight,fighter} from '../supabase/functions/_shared/combat.ts'
import {defaultLook,minute,seeded} from '../supabase/functions/_shared/model.ts'
import {joinLeague,challenge} from '../supabase/functions/_shared/league.ts'
import {timeline} from '../src/battleTimeline.ts'
const now=Date.parse('2026-12-14T20:00:00Z')
const create=(cls='Árnypenge')=>applyCommand(null,{type:'create',name:cls,cls,look:defaultLook},now,seeded(10)).hero
const run=(h,command,time=now)=>applyCommand(h,command,time,seeded(71)).hero
test('a régi hős új rétegeket kap, a korábbi harc a régi megjelenést őrzi',()=>{
  const hero=run(create(),{type:'arena',index:0})
  const pixel={version:1,face:5,hair:11,coat:11}
  const change=part=>run(hero,{type:'appearance',look:{...hero.look,pixel:{...pixel,...part}}})
  const updated=change({})
  assert.deepEqual(updated.look.pixel,pixel)
  assert.deepEqual(updated.lastArena.look,hero.look)
  assert.throws(()=>change({hair:12}))
  assert.throws(()=>change({face:-1}))
  assert.throws(()=>change({coat:1.5}))
  assert.throws(()=>change({version:2}))
})
test('két penge, külön védekezés, azonos kör, azonnali kiütés',()=>{
  const blade=fighter(create(),now)
  const target=fighter(create('Harcos'),now)
  const rolls=[0,.9,.99,.5]
  const replay=fight(blade,target,()=>rolls.shift()??.9)
  assert.deepEqual(replay.events.slice(0,3).map(e=>[e.who,e.round,e.blade,e.kind]),[['p',1,1,'block'],['p',1,2,'hit'],['e',1,undefined,'hit']])
  assert.deepEqual(timeline(replay).slice(0,2).map(f=>f.contact-420),[160,370])
  let calls=0
  const end=fight(blade,{...target,hp:1},()=>{calls++;return .9})
  assert.equal(end.events.length,1)
  assert.equal(calls,3)
  const old=JSON.parse(JSON.stringify(create()))
  const weapon={...old.eq.weapon,id:'second',atk:50}
  old.inv.push(weapon)
  const equipped=run(old,{type:'offhand',id:'second'})
  assert.ok(fighter(equipped,now).atk>fighter(old,now).atk)
  assert.equal(equipped.inv.length,0)
  assert.equal(equipped.eq.offhand.id,'second')
})
test('a futárlevél feloldása, mentése, lejárata és egyszeri díja',()=>{
  let h=create()
  const board={type:'board',day:h.day}
  assert.throws(()=>run(h,board))
  h.lvl=3
  h=run(h,board)
  assert.throws(()=>run(h,board))
  h=run(h,{type:'start',index:0})
  h.trip.stage='finish'
  h=run(h,{type:'finish'})
  const paid=run(JSON.parse(JSON.stringify(h)),board)
  assert.equal(paid.gold,h.gold+60)
  assert.throws(()=>run(paid,board))
  assert.throws(()=>run(h,board,now+4*60*minute))
})
test('külön ligafiókok, védőpillanatkép, várakozás és önkihívás',()=>{
  const a=joinLeague(create('Mágus'),now,'a').hero
  const b=joinLeague(create('Harcos'),now,'b').hero
  a.attrs.int=9000
  const win=challenge(a,b,now,seeded(6))
  assert.equal(win.hero.league.points,3)
  const next=challenge(win.hero,b,Date.parse('2026-12-31T23:00:00Z'),seeded(6))
  assert.equal(next.hero.league.season,'2027-01')
  assert.equal(next.hero.league.seasonPoints,3)
  assert.equal(next.hero.league.points,6)
  assert.equal(win.hero.honor,a.honor+5)
  assert.equal(b.league.points,0)
  b.name='Új név'
  assert.equal(win.replay.enemy.name,'Harcos')
  assert.throws(()=>challenge(a,a,now,seeded(6)))
  assert.throws(()=>challenge(win.hero,b,now,seeded(6)))
  assert.throws(()=>run(a,{type:'pvp',id:'b',revision:1}))
})
for(const side of ['p','e']){
  test('állások, kivételek, alakok és idézések · '+side,()=>{
    const match=(cls,other='Sárkányőr',roll=0)=>{
      const actor={...fighter(create(cls),now),hp:600,atk:40}
      const foe={...actor,cls:other}
      return fight(...(side==='p'?[actor,foe]:[foe,actor]),()=>roll)
    }
    const guard=match('Paladin')
    assert.ok(guard.beats.some(b=>b.source===side && b.effects.includes('Gyógyító blokk') && b.amount===30))
    for(const cls of ['Paladin','Druida','Nekromanta']){
      assert.ok(match(cls,'Mágus').events.filter(e=>e.who!==side).every(e=>e.dmg>0))
    }
    const song=match('Bárd').beats.filter(b=>b.kind==='state').map(b=>b.effects[0])
    assert.deepEqual(song.slice(0,3),['Csatadal +15% · 2 kör','Csatadal +15% · 1 kör','Hatás vége'])
    const shapes=match('Druida').events.filter(e=>e.who===side)
    assert.ok(shapes.some(e=>e.move==='Medvemancs'))
    assert.ok(shapes.some(e=>e.round===3 && e.move==='Saslecsapás'))
    for(const [index,name] of ['Csontőr','Kopó','Gólem'].entries()){
      const summoned=match('Nekromanta','Sárkányőr',index*.4)
      assert.deepEqual(summoned.events.filter(e=>e.who===side && e.move && e.round<=3).map(e=>e.move),[name,name])
      const hp={p:600,e:600}
      for(const b of summoned.beats){
        assert.equal(b.before,hp[b.target])
        hp[b.target]=b.after
      }
      assert.equal(Math.min(hp.p,hp.e),0)
    }
  })
}
test('műhely, maximális fokozat és lezárt levéltár teljes táskával',()=>{
  let h=create('Bárd')
  const id=h.eq.weapon.id,atk=h.eq.weapon.atk
  assert.throws(()=>run(h,{type:'forge',rank:0,id}))
  assert.throws(()=>run(h,{type:'archive',floor:0}))
  Object.assign(h,{gold:5000,lvl:75,floors:10,key:true})
  for(let rank=0;rank<3;rank++){
    const cmd={type:'forge',rank,id}
    h=run(h,cmd)
    assert.throws(()=>run(h,cmd))
  }
  assert.equal(h.eq.weapon.atk,atk+6)
  assert.throws(()=>run(h,{type:'forge',rank:3,id}))
  h.eq.weapon.atk=99999
  h.inv=Array.from({length:20},(_,i)=>({...h.eq.weapon,id:String(i)}))
  for(let floor=0;floor<4;floor++){
    const time=now+floor*60*minute
    h=run(h,{type:'archive',floor},time)
    assert.equal(h.archive,floor+1)
    assert.throws(()=>run(h,{type:'archive',floor:floor+1},time))
  }
  assert.equal(h.chest.length,4)
  assert.equal(h.chest.at(-1).name,'A levéltáros palástja')
  assert.throws(()=>run(h,{type:'archive',floor:4},now+240*minute))
})
test('építkezés, pörgetés, kézbesítés és bérlet megőrzése',()=>{
  let h=Object.assign(create(),{lvl:75,gold:2000})
  h=run(h,{type:'mill'})
  assert.equal(h.district.fortress.mill,1)
  assert.throws(()=>run(h,{type:'quarry'}))
  h=run(JSON.parse(JSON.stringify(h)),{type:'feed'},now+5*minute)
  assert.equal(h.district.fortress.mill,2)
  h=run(h,{type:'flight'},now+6*minute)
  assert.throws(()=>run(h,{type:'flight'},now+7*minute))
  const cmd={type:'wheel',day:h.day}
  h=run(h,cmd,now+8*minute)
  assert.throws(()=>run(h,cmd,now+9*minute))
  assert.throws(()=>run(h,cmd,now+86400000))
  h=run(h,{type:'mount',kind:2},now+86400000)
  h=run(h,{type:'wheel',day:h.day},now+86400000)
  assert.throws(()=>run(h,{type:'mount',kind:1},now+86400000))
  assert.equal(run(h,{type:'start',index:0},now+86400000).trip.offer.wait,h.offers[0].wait*.6)
})
test('kristályhétvége budapesti napváltással',()=>{
  const friday=Date.parse('2026-12-18T22:59:59Z')
  const mine=time=>applyCommand(create(),{type:'dig'},time,()=>.7).hero.gems.length
  assert.equal(mine(friday),0)
  assert.equal(mine(friday+1000),1)
  assert.equal(mine(friday+2*86400000+1000),0)
})


