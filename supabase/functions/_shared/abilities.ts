import type { HeroClass, Random } from './model.ts'

export type Ability = {
  label:string
  power:number
  incoming:number
  block:number
  dodge:number
  follow?:string
  bear?:boolean
  melody?:number
}
export function ability():Ability {
  return {label:'',power:1,incoming:1,block:0,dodge:0}
}

// Both sides enter a round before initiative. Only song and summon draw RNG.
export function enterRound(cls:HeroClass, round:number, previous:Ability, rng:Random) {
  const state=ability()
  const phase=(round-1)%3
  if(cls==='Paladin'){
    state.label=['Alapállás','Védőállás','Támadóállás'][phase]
    state.incoming=[.86,.8,1][phase]
    state.power=[1,.8,1.2][phase]
    if(phase===1)state.block=.2
  }
  if(cls==='Bárd' && phase!==2){
    state.melody=phase===0 ? [15,25,35][Math.floor(rng()*3)] : previous.melody
    state.power=1+(state.melody ?? 0)/100
    state.label='Csatadal +'+state.melody+'% · '+(2-phase)+' kör'
  }
  if(cls==='Druida'){
    state.dodge=.12
    state.bear=previous.bear
    if(phase===2)state.follow='Saslecsapás'
  }
  if(cls==='Nekromanta' && phase!==2){
    const minion=phase===0 ? ['Csontőr','Kopó','Gólem'][Math.floor(rng()*3)] : previous.follow
    state.follow=minion
    state.label=minion+' · '+(2-phase)+' kör'
    if(minion==='Gólem')state.block=.18
  }
  return state
}
