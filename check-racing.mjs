import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:process.env.PW_BUNDLED?undefined:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1280,height:800}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const base=process.argv[2]||'http://127.0.0.1:5173/'
 await page.goto(base)
 await page.waitForSelector('#moves button')
 await page.click('#race')
 await page.waitForSelector('#start')
 await page.screenshot({path:'.testRace.jpg'})
 await page.click('#view')
 await page.click('#view')
 await page.click('#edit')
 const dragStart=async y=>{
  const xy=await page.locator('#plan').evaluate((svg,y)=>[500,y].map(row=>{
   const p=new DOMPoint(560,row).matrixTransform(svg.getScreenCTM())
   return [p.x,p.y]
  }),y)
  await page.mouse.move(...xy[0]);await page.mouse.down()
  await page.mouse.move(...xy[1],{steps:3});await page.mouse.up()
 }
 await dragStart(150)
 assert.ok(await page.isDisabled('#save'))
 await page.click('#undo')
 await dragStart(470)
 await page.click('#save')
 assert.equal(await page.inputValue('#route'),'My Track')
 await page.reload()
 await page.waitForSelector('#start')
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.slotTrack)[0][1]),470)
 await page.evaluate(()=>{
  window.requestAnimationFrame=fn=>window.tick=fn
 })
 await page.waitForFunction(()=>!!window.tick,null,{polling:50})
 await page.selectOption('#laps','3')
 await page.click('#start')
 await page.keyboard.press('Escape')
 assert.equal(await page.textContent('#banner'),'Paused')
 await page.keyboard.press('Escape')
 for(let mode=0;mode<3;mode++){
  if(mode===2){
   await page.setViewportSize({width:1200,height:800})
   await page.selectOption('#route','My Track')
   await page.selectOption('#mode','Pro CPU')
   await page.click('#start')
  }
  if(mode===1){
   await page.setViewportSize({width:390,height:844})
   await page.selectOption('#route','Pine Pass')
   await page.selectOption('#mode','Player 2')
   await page.click('#start')
   await page.screenshot({path:'.testRacePhone.jpg'})
  }
  const result=await page.evaluate(duo=>{
   const send=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
   let now=performance.now(),spins=0
   if(duo)send('KeyL',true)
   for(let i=0;i<750&&document.querySelector('#start').offsetWidth===0;i++){
    const cue=document.querySelector('#cue0').textContent
    send(duo?'KeyA':'Space',cue!=='LIFT')
    if(cue==='SPIN!')spins++
    window.tick(now+=100)
   }
   return [document.querySelector('#banner').textContent,document.querySelector('#tip').textContent,spins,document.body.scrollWidth<=innerWidth]
  },mode===1)
  console.log(result)
  assert.match(result[0],/wins/)
  assert.ok(result[3])
  if(!mode)assert.equal(result[2],0)
  await page.click('#start')
  assert.equal(await page.textContent('#lap0'),'Lap 1 / 3')
  await page.click('#reset')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
