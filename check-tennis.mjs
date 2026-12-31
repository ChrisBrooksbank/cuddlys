import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {match,ready,award,scoreText,step,sample} from './src/rally.js'

const m=match(2,-1)
for(const i of [0,1,0,1,0,1,0])award(m,i)
assert.equal(scoreText(m.points,0),'AD')
award(m,1)
assert.equal(scoreText(m.points,0),'40')
award(m,1)
assert(award(m,1))
assert.equal(m.server,1)
ready(m)
assert.equal(m.turn,1)
for(let i=0;i<4;i++)award(m,1)
assert.equal(m.winner,1)

const idle={hit:false,x:0,z:0,shot:0}
for(const shot of [0,1,2,3]){
 const game=match(1,-1)
 game.power[1]=1
 for(let i=0;i<600&&game.hits<2;i++)step(game,[{...idle,hit:true},{...idle,hit:true,shot,x:1}])
 assert.equal(game.hits,2)
 const f=game.flight
 assert.equal(f.star,shot===3)
 assert.equal(f.tx,4.65)
 assert(sample(f,f.duration*f.z/(f.z-f.tz)).y>1.2)
 assert.equal(sample(f,f.duration).y,.14)
 let winner
 for(let i=0;i<600&&winner==null;i++)winner=step(game,[idle,idle])
 assert.equal(winner,1)
}
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:900,height:620},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
   window.pad={axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))}
   Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]})
 })
 await p.goto(process.argv[2]||'http://localhost:5173/?tennis')
 await p.click('#next0')
 await p.click('#next1')
 assert.match(await p.innerText('#choose'),/George/)
 assert.match(await p.innerText('#choose'),/Perogi/)
 await p.selectOption('#level','-1')
 await p.click('#start')
 await p.keyboard.press('Escape')
 await p.click('#dialog button')
 await p.keyboard.press('Space')
 await p.waitForSelector('#dialog:not([hidden]) button:visible')
 await p.getByText('Replay',{exact:true}).click()
 await p.click('#skip')
 for(const input of ['mouse','touch','pad']){
   await p.getByText('Next point').click()
   if(input==='touch'){
     await p.setViewportSize({width:390,height:844})
     await p.tap('.t0 .s0')
   }else if(input==='mouse')await p.mouse.click(450,320)
   else{
     await p.evaluate(()=>window.pad.buttons[0].pressed=true)
     await p.waitForFunction(()=>document.querySelector('#rally').textContent)
     await p.evaluate(()=>window.pad.buttons[0].pressed=false)
   }
   await p.waitForSelector('#dialog button:visible')
 }
 assert.match(await p.innerText('#dialog'),/George wins/)
 await p.getByText('Change players').click()
 await p.selectOption('#level','1')
 await p.click('#start')
 await p.keyboard.down('Space')
 await p.waitForFunction(()=>document.querySelector('#rally').textContent.includes('×2'))
 await p.keyboard.up('Space')
 assert.deepEqual(errors,[])
 console.log('Tennis scoring, shots, local match, replay, inputs and CPU return passed.')
}finally{await browser.close()}