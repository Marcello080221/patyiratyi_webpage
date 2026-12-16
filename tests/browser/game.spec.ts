import { regionScene, regionScenes } from '../../src/sceneAssets'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function openPlace(page: Page, name: string) {
  const back=page.getByRole('button',{name:'← Várostérkép'})
  if(await back.isVisible())await back.click()
  const menu=page.getByRole('button',{name:'Helyszínek menü'})
  if(await menu.isVisible() && await menu.getAttribute('aria-expanded')==='false')await menu.click()
  await page.getByRole('navigation',{name:'Helyszínek'}).getByRole('button',{name,exact:true}).click()
}
test('teljes ablakos térkép, karakteralkotás és mentett expedíció félidőig',async({page,context},info)=>{
  const failures:string[]=[]
  page.on('pageerror',err=>failures.push(err.message))
  page.on('response',res=>{if(res.status()>=400)failures.push(res.status()+' '+res.url())})
  await page.addInitScript(()=>Object.defineProperty(Crypto.prototype,'randomUUID',{value:undefined,configurable:true}))
  await page.goto('/')
  await page.getByRole('button',{name:'Új helyi profil'}).click()
  await expect(page.getByRole('heading',{name:'Várostérkép'})).toBeVisible()
  await expect(page.locator('.town-map>img')).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth))
  expect(await page.locator('.world').evaluate(el=>Math.round(el.getBoundingClientRect().width))).toBe(await page.evaluate(()=>innerWidth))
  await page.screenshot({path:info.outputPath('varosterkép.png')})
  await page.getByRole('button',{name:'Hős létrehozása'}).click()
  await page.getByLabel('A hős neve').fill('Pecsét Kata')
  await page.getByRole('button',{name:'Mágus',exact:true}).click()
  await page.getByRole('button',{name:'Kaland indítása'}).click()
  await expect(page.getByRole('heading',{name:'Pecsét Kata'})).toBeVisible()
  await page.locator('.building-map').getByRole('button',{name:'Fegyverbolt'}).click()
  const offer=page.getByRole('button',{name:/Vétel/}).first()
  await offer.focus()
  await expect(page.getByText('a viselt tárgyhoz képest',{exact:false}).first()).toBeVisible()
  const slot=page.getByRole('button',{name:/Üres hely/}).first()
  if(info.project.name==='asztali') await offer.dragTo(slot)
  else {await offer.click();await slot.click()}
  await expect(page.locator('.bag-slots img').first()).toBeVisible()
  await openPlace(page,'Karakterlap')
  await page.getByRole('button',{name:'Felvesz',exact:true}).first().click()
  await openPlace(page,'Fogadó')
  await page.getByRole('button',{name:'Elindulok'}).first().click()
  await page.locator('.decision').first().click()
  await page.reload()
  await page.getByRole('button',{name:/Pecsét Kata/}).click()
  await openPlace(page,'Fogadó')
  await expect(page.getByRole('heading',{name:/2\. tisztás/})).toBeVisible()
  const second=await context.newPage()
  await second.goto('/Game')
  await second.getByRole('button',{name:/Pecsét Kata/}).click()
  await openPlace(second,'Fogadó')
  await expect(second.getByRole('heading',{name:/2\. tisztás/})).toBeVisible()
  await second.close()
  for(let i=0;i<4;i++)await page.locator('.decision').first().click()
  await page.getByRole('button',{name:'Megküzdök vele'}).click()
  await expect(page.getByRole('dialog',{name:'Csata visszajátszása'})).toBeVisible()
  const skip=page.getByRole('button',{name:'Átugrás'})
  if(await skip.isVisible())await skip.click()
  await page.getByRole('button',{name:'Tovább',exact:true}).click()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth))
  expect(failures).toEqual([])
})


test('négy évszak épületei, régióképek és kreditek az elkészült buildben', async ({page}, info) => {
  const mobile = info.project.name === 'mobil'
  if (mobile) await page.setViewportSize({width:360,height:800})
  await page.emulateMedia({reducedMotion:'reduce'})
  const failures: string[] = []
  page.on('console', message => {if (message.type() === 'error') failures.push(message.text())})
  page.on('pageerror', error => failures.push(error.message))
  page.on('response', response => {if (response.status() >= 400) failures.push(response.url())})
  await page.goto('/')
  await page.getByRole('button',{name:'Új helyi profil'}).click()
  const directory = page.getByRole('navigation',{name:'Helyszínek'})
  const menu = page.getByRole('button',{name:'Helyszínek menü'})
  const names = await page.locator('.building-map [role="button"]').evaluateAll(items=>items.map(item=>item.getAttribute('aria-label')!))
  await expect(page.locator('.town-directory')).toHaveCount(0)
  expect(names).toHaveLength(8)
  for (const season of ['Tél','Tavasz','Nyár','Ősz']) {
    for (const name of names) {
      if (mobile) await menu.click()
      await page.getByRole('button',{name:season,exact:true}).click()
      await expect.poll(() => page.locator('.town-map>img').evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
      const hotspot = page.locator('.building-map').getByRole('button',{name,exact:true})
      if (mobile) await hotspot.tap()
      else {await hotspot.focus(); await page.keyboard.press('Enter')}
      await expect(page.getByRole('heading',{name,exact:true,level:1})).toBeVisible()
      await page.getByRole('button',{name:'← Várostérkép'}).click()
    }
  }
  await expect(page.locator('.weather')).toBeHidden()
  if (mobile) await expect(page.locator('.pan-hint')).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth))
  await page.screenshot({path:info.outputPath('terkep.png'),fullPage:true})
  if (mobile) await menu.click()
  await directory.getByRole('button',{name:'Bánya'}).click()
  await expect(page.getByRole('heading',{name:'Bánya',level:1})).toBeVisible()
  await page.getByRole('button',{name:'← Várostérkép'}).click()
  if (mobile) await menu.click()
  await page.getByRole('button',{name:'Alkotók és források'}).click()
  const links = page.getByRole('dialog').getByRole('link')
  await expect(links).toHaveCount(2)
  for (const link of await links.all()) {
    const response = await page.request.get((await link.getAttribute('href'))!)
    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain('text/plain')
    expect(await response.text()).toContain('Pecsétváros')
  }
  for (const [index,scene] of regionScenes.entries()) {
    expect(await page.evaluate(async src=>{
      const image=new Image()
      image.src=src
      await image.decode()
      return image.naturalWidth
    },regionScene(index))).toBe(960)
    const response = await page.request.get('/art/' + scene + '.webp')
    expect(response.ok()).toBe(true)
    expect((await response.body()).toString('ascii', 8, 12)).toBe('WEBP')
  }
  expect(failures).toEqual([])
})

test('gyakorlópárbaj és egyszeri arénaelszámolás',async({page},info)=>{
  await page.goto('/')
  await page.getByRole('button',{name:'Új helyi profil'}).click()
  await page.getByRole('button',{name:'Hős létrehozása'}).click()
  await page.getByLabel('A hős neve').fill('Pajzs Kata')
  await page.getByRole('button',{name:'Kaland indítása'}).click()
  await expect(page.getByRole('heading',{name:'Pajzs Kata'})).toBeVisible()
  await openPlace(page,'Aréna')
  const saved=()=>page.evaluate(()=>JSON.stringify(localStorage))
  const initial=await saved()
  await page.getByRole('button',{name:'Gyakorlópárbaj'}).dblclick()
  const dialog=page.getByRole('dialog')
  const button=(name:string)=>dialog.getByRole('button',{name,exact:true})
  await button('Szünet').click()
  await button('Következő esemény').click()
  await button('Következő esemény').click()
  await expect(dialog.locator('.combat-result p')).toContainText('Blokk')
  await page.screenshot({path:info.outputPath('parviadal.png')})
  await button('4×').click()
  await button('Folytatás').click()
  await button('Átugrás').click()
  await button('Napló').click()
  await expect(dialog.locator('li').last()).toContainText('Kritikus')
  await button('Újranézés').click()
  await button('Bezárás').click()
  expect(await saved()).toBe(initial)
  const challenge=page.locator('.room-arena .ledger button').first()
  await challenge.dblclick()
  await expect(dialog).toBeVisible()
  const awarded=await saved()
  expect(awarded).not.toBe(initial)
  await button('2×').click()
  await button('Átugrás').click()
  await button('Újranézés').click()
  await button('Bezárás').click()
  expect(await saved()).toBe(awarded)
  await page.reload()
  await page.getByRole('button',{name:/Pajzs Kata/}).click()
  await openPlace(page,'Aréna')
  await page.getByRole('button',{name:'Legutóbbi arénaharc újranézése'}).click()
  await expect(button('2×')).toHaveAttribute('aria-pressed','true')
  await button('Átugrás').click()
  await button('Bezárás').click()
  expect(await saved()).toBe(awarded)
})

test('azonos végállapot minden sebességen és átugráskor',async({page},info)=>{
  test.setTimeout(90000)
  if(info.project.name==='mobil')await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/')
  await page.getByRole('button',{name:'Új helyi profil'}).click()
  await page.getByRole('button',{name:'Hős létrehozása'}).click()
  await page.getByLabel('A hős neve').fill('Pecsét Pál')
  await page.getByRole('button',{name:'Kaland indítása'}).click()
  await expect(page.getByRole('heading',{name:'Pecsét Pál'})).toBeVisible()
  await openPlace(page,'Aréna')
  await page.getByRole('button',{name:'Gyakorlópárbaj'}).click()
  const dialog=page.getByRole('dialog'), button=(name:string)=>dialog.getByRole('button',{name,exact:true})
  await button('Átugrás').click()
  const hp=await dialog.locator('.duel-hud small').allTextContents()
  const result=await dialog.locator('.combat-result').innerText()
  for(const speed of [4,2,1]){
    await button('Újranézés').click()
    await button(speed+'×').click()
    await expect(button('Tovább')).toBeVisible({timeout:34000})
    expect(await dialog.locator('.duel-hud small').allTextContents()).toEqual(hp)
    expect(await dialog.locator('.combat-result').innerText()).toBe(result)
  }
})

test('teljes két szakaszos út, teli táska és újratöltött pihenő',async({page},info)=>{
  const {applyCommand}=await import('../../supabase/functions/_shared/engine')
  const {defaultLook,seeded,capacity}=await import('../../supabase/functions/_shared/model')
  const now=new Date('2026-12-02T11:00:00Z')
  await page.clock.install({time:now})
  const hero=applyCommand(null,{type:'create',cls:'Mágus',name:'Rév Kata',look:defaultLook},+now,seeded(3)).hero
  hero.attrs.int=350
  hero.inv=Array.from({length:capacity},(_,i)=>({...hero.eq.weapon!,id:'teszt-'+i}))
  await page.goto('/')
  await page.evaluate(h=>localStorage.setItem('pecsetvaros-preview-v1',JSON.stringify({hero:h,version:1,id:'fixture'})),hero)
  async function enter(){
    await page.reload()
    await page.getByRole('button',{name:/Rév Kata/}).click()
    await openPlace(page,'Fogadó')
  }
  await enter()
  await page.getByRole('button',{name:'Elindulok'}).first().click()
  const route=page.locator('.trip-route [aria-current=step]')
  const first=await route.innerText()
  for(let leg=0;leg<2;leg++){
    if(leg===1)expect(await route.innerText()).not.toBe(first)
    for(let i=0;i<5;i++)await page.locator('.decision').filter({hasText:'Nyom ·'}).click()
    await page.getByRole('button',{name:'Megküzdök vele'}).click()
    await page.getByRole('button',{name:'Átugrás'}).click()
    await page.getByRole('button',{name:'Tovább',exact:true}).click()
    if(leg===0){
      await page.getByRole('button',{name:'Táska rendezése'}).click()
      await page.getByRole('button',{name:/Elad ·/}).first().click()
      await page.getByRole('button',{name:/Vissza ide · Fogadó/}).click()
      await page.getByRole('button',{name:'1 gomba',exact:true}).click()
      await enter()
      await page.clock.fastForward(5*60000)
      await page.getByRole('button',{name:'Folytatom az utat'}).click()
      await page.screenshot({path:info.outputPath('expedicio.png')})
    }
  }
  await expect(page.getByText(/alap XP ×/)).toContainText('1 gomba')
  await page.getByRole('button',{name:'Jutalom átvétele'}).click()
  await expect(page.getByRole('button',{name:'Elindulok'})).toHaveCount(2)
  await openPlace(page,'Pecsétpince')
  await page.screenshot({path:info.outputPath('pince.png')})
})

test('a pince záróharca vereség után felszereléscserével újrapróbálható',async({page},info)=>{
  const {applyCommand}=await import('../../supabase/functions/_shared/engine')
  const {defaultLook,seeded}=await import('../../supabase/functions/_shared/model')
  const now=new Date('2026-12-02T11:00:00Z')
  const hero=applyCommand(null,{type:'create',cls:'Mágus',name:'Pince Pál',look:defaultLook},+now,seeded(12)).hero
  hero.key=true;hero.floors=9
  hero.inv=[{...hero.eq.weapon!,id:'fixture-bot',name:'Próbabot',atk:9000}]
  await page.clock.install({time:now})
  await page.goto('/')
  await page.evaluate(h=>localStorage.setItem('pecsetvaros-preview-v1',JSON.stringify({hero:h,version:1,id:'fixture'})),hero)
  await page.reload()
  await page.getByRole('button',{name:/Pince Pál/}).click()
  await openPlace(page,'Pecsétpince')
  await page.screenshot({path:info.outputPath('emeletek.png')})
  const duel=async(result:string)=>{
    await page.getByRole('button',{name:'Kihívás',exact:true}).click()
    await page.getByRole('button',{name:'Átugrás'}).click()
    await expect(page.getByRole('heading',{name:result,exact:true})).toBeVisible()
    await page.getByRole('button',{name:'Tovább',exact:true}).click()
  }
  await duel('Vereség')
  await expect(page.locator('.room-dungeon .ledger button')).toBeDisabled()
  await openPlace(page,'Karakterlap')
  await page.getByRole('button',{name:'Felvesz'}).click()
  await page.clock.fastForward(61*60000)
  await openPlace(page,'Pecsétpince')
  await duel('Győzelem')
  await expect(page.locator('.dungeon-route .cleared')).toHaveCount(10)
})

test('régi Árnypenge profil, második kéz és futárlevél',async({page},info)=>{
  const {applyCommand}=await import('../../supabase/functions/_shared/engine')
  const {defaultLook,seeded}=await import('../../supabase/functions/_shared/model')
  const hero=applyCommand(null,{type:'create',cls:'Árnypenge',name:'Hold Anna',look:defaultLook},Date.now(),seeded(10)).hero
  hero.lvl=3
  hero.inv.push({...hero.eq.weapon!,name:'Holdtőr',id:'second'})
  await page.goto('/')
  await page.evaluate(h=>localStorage.setItem('pecsetvaros-preview-v1',JSON.stringify({hero:h,version:1,id:'old'})),hero)
  await page.reload()
  await page.getByRole('button',{name:/Hold Anna/}).click()
  await openPlace(page,'Karakterlap')
  await page.getByRole('button',{name:'Második kézbe'}).click()
  await expect(page.locator('.ledger').filter({hasText:'Második penge'})).toContainText('Holdtőr')
  await openPlace(page,'Városnegyed')
  await page.getByRole('button',{name:'Futárlevél felvétele'}).click()
  await expect(page.getByRole('button',{name:'Kézbesítés folyamatban'})).toBeDisabled()
  await page.locator('.courier-board').scrollIntoViewIfNeeded()
  await page.screenshot({path:info.outputPath('futar.png')})
  await openPlace(page,'Aréna')
  await page.getByRole('button',{name:'Kihívás',exact:true}).first().click()
  await page.getByRole('button',{name:'Átugrás'}).click()
  await page.getByRole('button',{name:'Napló',exact:true}).click()
  await expect(page.locator('.duel-log li').first()).toContainText('1. penge')
  await page.screenshot({path:info.outputPath('penge.png')})
})
test('műhely, levéltár, griff, építés és napi kerék',async({page},info)=>{
  const {applyCommand}=await import('../../supabase/functions/_shared/engine')
  const {defaultLook,seeded}=await import('../../supabase/functions/_shared/model')
  const hero=applyCommand(null,{type:'create',cls:'Bárd',name:'Réz Dalma',look:defaultLook},Date.now(),seeded(10)).hero
  Object.assign(hero,{lvl:75,gold:3000,key:true,floors:10})
  await page.goto('/')
  await page.evaluate(h=>localStorage.setItem('pecsetvaros-preview-v1',JSON.stringify({hero:h,version:1,id:'fixture'})),hero)
  await page.reload()
  await page.getByRole('button',{name:/Réz Dalma/}).click()
  const capture=async(selector:string,name:string)=>{
    await page.locator(selector).scrollIntoViewIfNeeded()
    await page.screenshot({path:info.outputPath(name+'.png')})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth))
  }
  await openPlace(page,'Fegyverbolt')
  await page.locator('.workshop summary').click()
  await page.getByRole('button',{name:/2 sebzés · 75/}).click()
  await expect(page.locator('.workshop')).toContainText('150 arany')
  await capture('.workshop','muhely')
  await openPlace(page,'Pecsétpince')
  await capture('.archive','leveltar')
  await openPlace(page,'Városnegyed')
  await page.getByRole('button',{name:/Fűrészmalom/}).click()
  await expect(page.locator('.building')).toBeVisible()
  await page.getByRole('button',{name:/Etetés/}).click()
  await page.getByRole('button',{name:/Kézbesítés ·/}).click()
  await expect(page.locator('.roost button')).toBeDisabled()
  await capture('.roost','erod')
  await openPlace(page,'Kártyaszoba')
  await page.getByRole('button',{name:'Pörgetés'}).click()
  await expect(page.locator('.wheel button')).toBeDisabled()
  await expect(page.locator('.wheel p')).toContainText('Mai nyereményed')
  const winner=page.locator('.dial .winning')
  await expect(page.locator('.wheel p')).toContainText(' '+await winner.innerText()+' arany')
  // Rotating the square bounding box changes its height but preserves its centre.
  const offset=await winner.evaluate(el=>{
    const label=el.getBoundingClientRect(), dial=el.parentElement!.getBoundingClientRect()
    return {x:label.x+label.width/2-dial.x-dial.width/2,y:label.y+label.height/2-dial.y-dial.height/2,radius:46*Number(getComputedStyle(el.parentElement!).zoom)}
  })
  expect(Math.abs(offset.x)).toBeLessThan(1)
  expect(Math.abs(offset.y+offset.radius)).toBeLessThan(1)
  await capture('.wheel','kerek')
})

test('idézés léptetett visszajátszásban',async({page},info)=>{
  const {applyCommand}=await import('../../supabase/functions/_shared/engine')
  const {defaultLook,seeded}=await import('../../supabase/functions/_shared/model')
  const hero=applyCommand(null,{type:'create',cls:'Nekromanta',name:'Köd Lili',look:defaultLook},Date.now(),seeded(10)).hero
  hero.rivals[0].hp=300
  await page.goto('/')
  await page.evaluate(h=>localStorage.setItem('pecsetvaros-preview-v1',JSON.stringify({hero:h,version:1,id:'fixture'})),hero)
  await page.reload()
  await page.getByRole('button',{name:/Köd Lili/}).click()
  await expect(page.locator('.corner-face')).toBeVisible()
  await page.screenshot({path:info.outputPath('sarok.png')})
  await openPlace(page,'Aréna')
  await page.locator('.room-arena .ledger button').first().click()
  const dialog=page.getByRole('dialog')
  await dialog.getByRole('button',{name:'Szünet'}).click()
  const faces=dialog.locator('.still-face')
  const positions=()=>faces.evaluateAll(items=>items.map(el=>el.getBoundingClientRect().toJSON()))
  const initial=await positions()
  for(let i=0;i<3;i++){
    await dialog.getByRole('button',{name:'Következő esemény'}).click()
    expect(await positions()).toEqual(initial)
    if(i===1)await expect(dialog.locator('.strike-item img')).toHaveAttribute('alt',hero.eq.weapon!.name)
  }
  await expect(dialog.locator('.battle-state').first()).toContainText('2 kör')
  await expect(dialog.locator('.duel-hud')).toHaveCount(2)
  await page.screenshot({path:info.outputPath('idezes.png')})
})


test('élő várostérkép és csökkentett mozgás', async ({page},info)=>{
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('/')
  await page.getByRole('button',{name:'Új helyi profil'}).click()
  const map=page.locator('.town-map')
  await expect(map.locator('.town-place')).toHaveCount(8)
  for(const place of await map.locator('.town-place').all()){
    await expect(place.locator('..').locator('.town-light').first()).toBeVisible()
    if(info.project.name==='asztali') {
      await place.hover()
      await expect(place).toHaveCSS('stroke','rgb(255, 246, 188)')
    }
  }
  for(const selector of ['.town-light','.forge-smoke circle','.weather i']){
    const animated=map.locator(selector).first()
    await expect.poll(()=>animated.evaluate(el=>Number(el.getAnimations()[0]?.currentTime))).toBeGreaterThan(0)
  }
  const river=map.locator('canvas.river-current')
  const surface=()=>river.evaluate(el=>{
    const ctx=(el as HTMLCanvasElement).getContext('2d')!
    const sample=ctx.getImageData(270,195,40,20).data
    return Array.from(sample).reduce((sum,value)=>sum+value,0)
  })
  const before=await surface()
  await expect.poll(surface).toBeGreaterThan(0)
  await expect.poll(surface).not.toBe(before)
  await page.screenshot({path:info.outputPath('town.png')})
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(map.locator('.weather')).toBeHidden()
  await expect(map.locator('.forge-smoke')).toBeHidden()
  await expect(map.locator('.river-current')).toBeHidden()
  await expect(map.locator('.town-light').first()).toHaveCSS('animation-name','none')
})

test('hóesés lefelé és folyómeder mind a négy évszakban', async ({page},info)=>{
  const mobile=info.project.name==='mobil'
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('/')
  await page.getByRole('button',{name:'Új helyi profil'}).click()
  for(const name of ['Tél','Tavasz','Nyár','Ősz']){
    if(mobile)await page.getByRole('button',{name:'Helyszínek menü'}).click()
    await page.getByRole('button',{name,exact:true}).click()
    const river=page.locator('.river-current')
    await expect.poll(()=>river.evaluate(el=>{
      const ctx=(el as HTMLCanvasElement).getContext('2d')!
      const pixels=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height).data
      let count=0
      for(let i=3;i<pixels.length;i+=4)if(pixels[i])count++
      return count
    })).toBeGreaterThan(30000)
    await expect.poll(()=>river.evaluate(el=>{
      const ctx=(el as HTMLCanvasElement).getContext('2d')!
      return [ctx.getImageData(350,91,1,1).data[3],ctx.getImageData(94,291,1,1).data[3]]
    })).toEqual([0,0])
    await page.screenshot({path:info.outputPath(name+'.png')})
    if(name!=='Tél')continue
    const down=await page.locator('.weather i').evaluateAll(flakes=>{
      const animations=flakes.map(el=>el.getAnimations()[0])
      const times=animations.map(anim=>anim.effect!.getTiming())
      animations.forEach(anim=>{anim.pause();anim.effect!.updateTiming({delay:0})})
      let last=flakes.map(()=>-Infinity)
      for(let step=0;step<40;step++){
        animations.forEach((anim,i)=>{anim.currentTime=Number(times[i].duration)*step/40})
        const positions=flakes.map(el=>el.getBoundingClientRect().top)
        if(positions.some((y,i)=>y<=last[i]))return false
        last=positions
      }
      return last.every(y=>y>innerHeight)
    })
    expect(down).toBe(true)
  }
})
