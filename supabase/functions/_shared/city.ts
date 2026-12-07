import { dayKey, minute, requireRule, type Hero } from './model.ts'

export type District = {
  guard: {end: number; hours: number; reward: number} | null
  mountUntil: number
  album: string[]
  fortress: {wood: number; stone: number; mill: number; quarry: number; producedAt: number}
  pet: {level: number; lastFeed: string}
}
export type CityCommand = {type:'guard'; hours:number} | {type:'collectGuard'|'cancelGuard'|'mount'|'mill'|'quarry'|'feed'}
export function district(h: Hero, now: number): District {
  return h.district ??= {guard:null,mountUntil:0,album:[],fortress:{wood:0,stone:0,mill:1,quarry:1,producedAt:now},pet:{level:0,lastFeed:''}}
}
export function resources(d: District, now: number) {
  const f=d.fortress
  const hours=Math.max(0, Math.floor((now-f.producedAt)/(60*minute)))
  return {wood:Math.min(100*f.mill,f.wood+hours*f.mill*4),stone:Math.min(100*f.quarry,f.stone+hours*f.quarry*3),producedAt:f.producedAt+hours*60*minute}
}
export function cityCommand(h: Hero, cmd: CityCommand, now: number) {
  const d=district(h,now)
  switch(cmd.type) {
    case 'guard': {
      requireRule(!d.guard && !h.trip && Number.isInteger(cmd.hours) && cmd.hours>=1 && cmd.hours<=10,'Szolgálathoz térj vissza az expedícióról és válassz 1–10 órát.')
      d.guard={end:now+cmd.hours*60*minute,hours:cmd.hours,reward:cmd.hours*(20+h.lvl*5)}
      h.note='Megkezdted az őrszolgálatot.';break
    }
    case 'collectGuard':
      requireRule(d.guard && d.guard.end<=now,'Az őrszolgálat még tart.')
      h.gold+=d.guard.reward;h.note='Átvetted a zsoldot: '+d.guard.reward+' arany.';d.guard=null;break
    case 'cancelGuard':
      requireRule(d.guard && d.guard.end>now,'Nincs megszakítható szolgálat.')
      d.guard=null;h.note='Véget vetettél a szolgálatnak.';break
    case 'mount':
      requireRule(h.gold>=100,'A hátasbérlethez 100 arany kell.')
      h.gold-=100;d.mountUntil=Math.max(now,d.mountUntil)+14*86400000;h.note='A postakanca 14 napig a rendelkezésedre áll.';break
    case 'mill': case 'quarry': {
      requireRule(h.lvl>=25,'Az erőd a 25. szinten nyílik.')
      const f=d.fortress
      Object.assign(f,resources(d,now))
      const level=f[cmd.type], cost=(level-1)*6
      requireRule(level<20 && f.wood>=cost && f.stone>=cost && h.gold>=level*50,'A fejlesztéshez több nyersanyag vagy arany kell.')
      f.wood-=cost;f.stone-=cost;h.gold-=level*50;f[cmd.type]++
      h.note='Elkészült az épület fejlesztése.';break
    }
    case 'feed': {
      requireRule(h.lvl>=75 && d.pet.lastFeed!==dayKey(now) && h.gold>=100,'A kedvenc naponta egyszer etethető 100 aranyért, a 75. szinttől.')
      h.gold-=100;d.pet.lastFeed=dayKey(now);d.pet.level++;h.attrs.lck++
      h.note='A postagriff megerősödött. +1 szerencse.';break
    }
  }
}
