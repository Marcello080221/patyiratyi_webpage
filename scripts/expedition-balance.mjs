import {applyCommand} from '../supabase/functions/_shared/engine.ts'
import {fighter,fight} from '../supabase/functions/_shared/combat.ts'
import {dungeonEnemy,encounter,item} from '../supabase/functions/_shared/content.ts'
import {classes,defaultLook,mainAttr,seeded,slots} from '../supabase/functions/_shared/model.ts'

const start=Date.UTC(2026,11,2,8)
function scenario(cls,level,build,version,seed){
  const rng=seeded(seed)
  let now=start
  let h=applyCommand(null,{type:'create',cls,name:'Mérőhős',look:defaultLook},now,rng).hero
  h.lvl=level
  h.attrs.con+=level-1
  h.attrs[mainAttr[cls]]+=(level-1)*2
  h.eq={}
  if(build!=='üres')for(const slot of slots){
    if(slot==='shield' && cls!=='Harcos')continue
    h.eq[slot]=item(rng,level,slot,build==='erős'?2:0,cls)
  }
  const action=cmd=>{const out=applyCommand(h,cmd,now,rng);h=out.hero;return out}
  const before=h.gold, weapon=item(seeded(seed),level,'weapon',1,cls)
  const upgrade=Math.round(fighter({...h,eq:{...h.eq,weapon}},now).atk-fighter(h,now).atk)
  const boss=fight(fighter(h,now),dungeonEnemy(Math.min(9,Math.max(0,level-10))),seeded(seed)).won
  let trips=0,losses=0,lossRounds=0,first=false,levelUp=null
  while(h.thirst>=10 && now-start<86400000){
    action({type:'start',index:0})
    if(version===1){delete h.trip.version;delete h.trip.secondRegion}
    while(h.trip && now-start<86400000 && losses<20){
      const t=h.trip
      switch(t.stage){
        case 'trail':{
          const need=t.clues-(t.firstClues??0)<2
          const index=encounter(t).options.findIndex(o=>need?o.clue:o.glory===5)
          action({type:'choose',index});break
        }
        case 'battle':{
          const {replay}=action({type:'fight'})
          if(!replay.won){losses++;lossRounds+=Math.ceil(replay.events.length/2)}
          break
        }
        case 'rest':now=t.until;action({type:'resume'});break
        case 'loot':action({type:'loot',index:1});break
        case 'finish':action({type:'finish'});trips++;if(trips===1)first=losses===0
          if(levelUp===null && h.lvl>level)levelUp=trips
          break
      }
    }
    if(h.trip)break
  }
  return {version,cls,level,build,seed,first,losses,lossRounds,levelUp,boss,gold:h.gold-before,upgrade,trips}
}
const rows=[]
for(const version of [1,2])for(const cls of classes)for(const level of [1,5,10,20,25,75])
  for(const build of ['üres','átlagos','erős'])for(const seed of [193,482,930])rows.push(scenario(cls,level,build,version,seed))
if(process.argv.includes('--details'))console.log(JSON.stringify(rows))
else for(const version of [1,2]){
  const group=rows.filter(r=>r.version===version)
  const sum=k=>group.reduce((n,r)=>n+Number(r[k]),0)
  const advanced=group.filter(r=>r.levelUp!==null)
  console.log({version,runs:group.length,firstWin:sum('first')/group.length,bossWin:sum('boss')/group.length,
    lossRounds:sum('lossRounds')/sum('losses'),advanced:advanced.length,meanTripsToLevel:sum('levelUp')/advanced.length,
    meanDayGold:sum('gold')/group.length,meanWeaponChange:sum('upgrade')/group.length})
}
