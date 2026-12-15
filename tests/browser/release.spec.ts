import {test, expect} from '@playwright/test'
import {writeFileSync,mkdirSync} from 'node:fs'

test('kiadási próba',async({page},info)=>{
  test.setTimeout(150000)
  const folder='docs/proba/'+(process.env.BASELINE?'eredeti':'uj')+'-'+info.project.name
  mkdirSync(folder,{recursive:true})
  const client=await page.context().newCDPSession(page)
  await client.send('Emulation.setCPUThrottlingRate',{rate:4})
  await client.send('Network.enable')
  await client.send('Network.setCacheDisabled',{cacheDisabled:true})
  await client.send('Network.emulateNetworkConditions',{offline:false,latency:50,downloadThroughput:1500000,uploadThroughput:500000})
  await page.addInitScript(()=>{
    const metrics={lcp:0,cls:0,long:0,frames:[] as number[]}
    Object.assign(window,{metrics})
    new PerformanceObserver(list=>{for(const entry of list.getEntries()) metrics.lcp=entry.startTime}).observe({type:'largest-contentful-paint',buffered:true})
    new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!('hadRecentInput' in entry && entry.hadRecentInput))metrics.cls+=Number(Reflect.get(entry,'value'))}).observe({type:'layout-shift',buffered:true})
    new PerformanceObserver(list=>{metrics.long+=list.getEntries().length}).observe({type:'longtask',buffered:true})
    let prev=performance.now()
    function tick(t:number){metrics.frames.push(t-prev);prev=t;requestAnimationFrame(t)}
    requestAnimationFrame(tick)
    const random=crypto.getRandomValues.bind(crypto)
    Object.defineProperty(crypto,'getRandomValues',{value:(a:Uint32Array)=>a instanceof Uint32Array&&a.length===1?a.fill(75):random(a)})
  })
  const click=async(name:string)=>page.getByRole('button',{name,exact:true}).first().click()
  const shot=async(name:string)=>page.screenshot({path:folder+'/'+name+'.jpg',quality:86})
  const results=[]
  for(const width of (info.project.name==='mobil'?[360,390]:[1440])){
    await page.setViewportSize({width,height:width>400?900:800})
    for(let i=0;i<3;i++){
      await page.goto('/')
      await page.getByRole('button',{name:'Új helyi profil'}).waitFor()
      await page.waitForTimeout(500)
      results.push(await page.evaluate(()=>{
        const entries=performance.getEntriesByType('resource') as PerformanceResourceTiming[]
        const bytes=(items:PerformanceResourceTiming[])=>items.reduce((sum,e)=>sum+e.encodedBodySize,0)
        return {width:innerWidth,...Reflect.get(window,'metrics'),frames:undefined,requests:entries.length,bytes:bytes(entries),js:bytes(entries.filter(e=>e.name.endsWith('.js')))}
      }))
    }
  }
  const record=process.env.TRAILER && info.project.name==='asztali'
  const pictures:{data:string;time:number}[]=[]
  if(record){
    client.on('Page.screencastFrame',frame=>{
      pictures.push({data:frame.data,time:Date.now()})
      void client.send('Page.screencastFrameAck',{sessionId:frame.sessionId})
    })
    await client.send('Page.startScreencast',{format:'jpeg',quality:80,maxWidth:960,maxHeight:600})
  }
  await click('Új helyi profil')
  await click('Hős létrehozása')
  await page.getByLabel('A hős neve').fill('Boróka')
  await shot('hos')
  await click('Kaland indítása')
  await page.getByRole('heading',{name:'Boróka'}).waitFor()
  const visit=async(name:string)=>{
    const menu=page.getByRole('button',{name:'Helyszínek menü'})
    if(await menu.isVisible())await menu.click()
    await page.getByRole('navigation',{name:'Helyszínek'}).getByRole('button',{name,exact:true}).click()
  }
  await visit('Aréna')
  await page.evaluate(()=>Reflect.get(window,'metrics').frames=[])
  if(record)await click('Kihívás')
  else await click('Gyakorlópárbaj')
  await page.evaluate(()=>new Promise<void>(resolve=>{
    const frames:number[]=[]
    let previous=performance.now()
    function tick(t:number){
      frames.push(t-previous)
      previous=t
      if(frames.length<45)requestAnimationFrame(tick)
      else {Reflect.get(window,'metrics').samples=frames;resolve()}
    }
    requestAnimationFrame(tick)
  }))
  if(record)await page.waitForTimeout(1700)
  await shot('harc')
  results.push(await page.evaluate(()=>{
    const frames=Reflect.get(window,'metrics').samples.sort((a:number,b:number)=>a-b)
    return {battleP95:frames[Math.floor(frames.length*.95)]}
  }))
  await click('Bezárás')
  await click('← Várostérkép')
  await visit('Kártyaszoba')
  await click('Osztás')
  await page.locator('h2').filter({hasText:'Blackjack'}).scrollIntoViewIfNeeded()
  await page.waitForTimeout(1600)
  await shot('asztal')
  if(await page.getByRole('button',{name:'Megállok'}).isVisible())await click('Megállok')
  await page.waitForTimeout(2100)
  await page.locator('.wheel').scrollIntoViewIfNeeded()
  await click('Pörgetés')
  await page.waitForTimeout(4000)
  await shot('kerek')
  await expect(page.locator('.wheel button')).toBeDisabled()
  if(record){
    await client.send('Page.stopScreencast')
    const video=await page.evaluate(async images=>{
      const canvas=document.createElement('canvas')
      canvas.width=960
      canvas.height=600
      const ctx=canvas.getContext('2d')!
      const recorder=new MediaRecorder(canvas.captureStream(30),{mimeType:'video/webm'})
      const chunks:Blob[]=[]
      recorder.ondataavailable=e=>chunks.push(e.data)
      const done=new Promise<string>(resolve=>recorder.onstop=()=>{
        const reader=new FileReader()
        reader.onload=()=>resolve(String(reader.result).split(',')[1])
        reader.readAsDataURL(new Blob(chunks))
      })
      recorder.start()
      const start=performance.now()
      for(const frame of images){
        const image=new Image()
        image.src='data:image/jpeg;base64,'+frame.data
        await image.decode()
        await new Promise(resolve=>setTimeout(resolve,frame.time-images[0].time+start-performance.now()))
        ctx.drawImage(image,0,0,960,600)
      }
      recorder.stop()
      return done
    },pictures)
    writeFileSync(folder+'/jatek.webm',Buffer.from(video,'base64'))
  }else writeFileSync(folder+'/meres.json',JSON.stringify(results,null,2))
})
