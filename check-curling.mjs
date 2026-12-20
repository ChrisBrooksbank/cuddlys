import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {dt,launch,step,simulate,score,layouts,plan} from './src/ice.js'

const draw={angle:0,power:72,spin:0}
const first=simulate([],[],0,draw)
assert.equal(score(first[0]),5)
const hit=simulate(first,[],1,{...draw,power:95})
assert.equal(score(hit[0]),0)
assert.equal(score(first[0]),5)
assert.ok(score(hit[1])>=3)
assert.equal(score(simulate([],layouts[2],1,draw)[0]),0)
for(const side of [-1,1]){
 const curve=simulate([],[],0,{...draw,spin:side})[0]
 assert.ok(curve.x*side>2)
 const bank=simulate([],[],0,{angle:34.5*side,power:85,spin:0})[0]
 assert.ok(score(bank)>0)
}
const short=launch(0,{...draw,power:65})
for(let i=0;i<4/dt;i++)step([short],[],i*dt<.4)
assert.ok(score(short)>3)
for(const posts of layouts){
 let board=[]
 for(let i=0;i<12;i++){
   const shot=plan(board,posts,i%4,i%3,[0,0,0,0],i===11?null:(i+1)%4)
   board=simulate(board,posts,i%4,shot)
   for(const s of board){
     assert.ok(Number.isFinite(s.x+s.y))
     assert.ok(!s.u&&!s.v)
   }
 }
}
console.log('Physics, scoring and AI passed')
const browser=await chromium.launch({channel:process.env.PW_BUNDLED?undefined:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:1280,height:800},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.argv[2]||'http://127.0.0.1:5173/')
 await p.waitForSelector('nav button:nth-child(4)')
 await p.click('#curl')
 await p.selectOption('#rounds','1')
 await p.selectOption('#role1','Player')
 await p.click('#start')
 await p.click('#pause')
 await p.click('#resume')
 await p.click('#go')
 await p.waitForSelector('#next')
 assert.match(await p.innerText('#result'),/Bullseye/)
 await p.click('#replay')
 await p.click('#skip')
 await p.setViewportSize({width:390,height:844})
 await p.tap('#next')
 await p.tap('#view')
 await p.touchscreen.tap(195,260)
 await p.keyboard.press('KeyD')
 assert.match(await p.innerText('#spinVal'),/R/)
 await p.tap('#view')
 await p.mouse.move(180,370)
 await p.mouse.down()
 await p.mouse.move(195,505,{steps:3})
 await p.mouse.up()
 const brush=await p.locator('#brush').boundingBox()
 await p.mouse.move(brush.x+30,brush.y+20)
 await p.mouse.down()
 await p.waitForTimeout(350)
 await p.mouse.up()
 await p.waitForSelector('#next')
 for(let i=2;i<6;i++){
   await p.tap('#next')
   await p.tap('#go')
   await p.tap('#skip')
 }
 await p.tap('#next')
 await p.waitForSelector('#again')
 await p.tap('#again')
 await p.tap('#pause')
 await p.tap('#quit')
 await p.waitForSelector('#start')
 await p.selectOption('#role1','CPU')
 await p.selectOption('#guide','Short')
 await p.tap('#start')
 await p.tap('#go')
 await p.tap('#skip')
 await p.tap('#next')
 await p.waitForSelector('#next')
 assert.match(await p.innerText('#scores .active'),/CPU/)
 assert.deepEqual(errors,[])
 console.log('Desktop, mobile, replay, pass and play, rematch and CPU passed')
}finally{await browser.close()}
