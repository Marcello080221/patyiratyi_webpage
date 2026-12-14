import {classes,seeded} from '../supabase/functions/_shared/model.ts'
import {fight} from '../supabase/functions/_shared/combat.ts'

for(const subject of ['Paladin','Bárd','Druida','Nekromanta']) for (const rules of ['paired','advanced']) {
  let wins=0, rounds=0, count=0, magicWins=0, openingWins=0
  for(let lvl=1;lvl<=100;lvl++) for(const cls of classes) for(let seed=1;seed<=12;seed++){
    const base={name:'Őr',lvl,hp:80+lvl*18,atk:12+lvl*2,luck:5*lvl,armor:.2,shield:cls==='Harcos',sprite:''}
    const blade={...base,cls:subject,shield:false}
    const other={...base,cls}
    for(const first of [true,false]){
      const replay=fight(first?blade:other,first?other:blade,seeded(seed*7919+lvl),rules)
      const won=first===replay.won
      wins+=Number(won)
      openingWins+=Number(won && first)
      magicWins+=Number(won && cls==='Mágus')
      rounds+=replay.beats.at(-1).round
      count++
    }
  }
  console.log({subject,rules,count,win:wins/count,opening:openingWins*2/count,againstMage:magicWins*classes.length/count,rounds:rounds/count})
}
