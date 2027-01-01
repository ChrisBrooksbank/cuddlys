import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {putt,round,total} from './src/putt.js'

for(const count of [1,2,3,4]){
 let g=round(Array.from({length:count},(_,i)=>i))
 // Known routes at a fixed phase, including the windmill, jump and portals.
 const shots=[
  [[5,9]],
  [[-4,8],[-24,8]],
  [[15.5,10],[-4.75,5.75]],
  [[-16,10],[-11.25,9.25]],
  [[31.75,10],[-32.5,10],[68,3.25]],
  [[-23,9.5],[44,10]],
  [[26.5,10],[-1.75,9],[25.75,5.75]],
  [[-4.5,10],[-31,9.25]],
  [[40.25,9.25],[54.25,9.5]]
 ]
 while(g.hole<9){
  const p=g.players[g.turn],route=shots[g.hole]
  const [a,power]=route[p.strokes]
  const result=putt(g,a*Math.PI/180,power,0,1)
  assert.equal(result.sunk,p.strokes===route.length-1,'hole '+g.hole)
  g=result.game
 }
 assert(g.players.every(q=>total(q)===shots.flat().length))
}
const tee=round([0])
const right=putt(tee,0,6,1),left=putt(tee,0,6,-1)
assert(right.path[80][0]>0)
assert.equal(right.path[80][0],-left.path[80][0])
assert.deepEqual(right,putt(tee,0,6,1))
const shortcut=putt({...tee,hole:5},-23*Math.PI/180,9.5)
assert(shortcut.path.some(([x,y,z])=>x===-6&&z===-18&&y>0))
assert(putt({...tee,hole:7},0,10).path.some(([,y])=>y>.7))
assert(putt({...tee,hole:1},0,9,0,0).blocked)
assert(!putt({...tee,hole:1},0,9,0,.6).blocked)
let capped=round([0,1])
for(let i=0;i<16;i++)capped=putt(capped,0,.5).game
assert.equal(capped.hole,1)
assert.equal(capped.turn,1)
async function openingShot(page){
 await page.locator('#aim:visible').evaluate(el=>{
  el.value='5'
  el.dispatchEvent(new Event('input'))
 })
 await page.locator('#power:visible').evaluate(el=>{
  el.value='9.15'
  el.dispatchEvent(new Event('input'))
 })
 await page.click('#hit')
}
const browser=await chromium.launch({channel:process.env.PW_BUNDLED?undefined:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const base=process.argv[2]||'http://127.0.0.1:5173/'
 const errors=[]
 const page=await browser.newPage({viewport:{width:390,height:844}})
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(base+'?village=george')
 await page.waitForSelector('.sign')
 assert.equal(await page.locator('.sign').count(),9)
 await page.click('#explore')
 await page.getByText('Whole village').click()
 await page.click('a[href="?studio"]')
 await page.selectOption('#pose','1')
 await page.selectOption('#face','1')
 await page.click('#prop')
 const download=page.waitForEvent('download')
 await page.click('#save')
 assert.equal((await download).suggestedFilename(),'Cuddlys.png')
 await page.goto(base+'?cabin')
 await page.getByText('Sun shades').click()
 assert.equal(await page.evaluate(()=>localStorage['wear.george']),'2')
 await page.goto(base+'?cup')
 await page.getByText('Golden Acorn Cup',{exact:false}).click()
 for(const [game,score] of [['curling',2],['racing',0],['tennis',2]]){
  await page.click('.panel a')
  await page.waitForSelector('#start')
  assert(await page.locator(game==='racing'?'#mode':'#level').isDisabled())
  if(process.argv[2])break
  await page.evaluate(async([game,score])=>{
   const {finishEvent}=await import('/src/club.js')
   finishEvent(game,score)
   finishEvent(game,score)
  },[game,score])
  await page.goto(base+'?cup')
 }
 if(!process.argv[2]){
  await page.waitForSelector('#reset')
  assert.equal(await page.evaluate(()=>localStorage['wins.1']),'1')
 }
 await page.goto(base+'?film')
 await page.click('#play')
 await page.waitForFunction(()=>document.querySelector('#caption')?.innerText.includes('fell'))
 await page.click('#play')
 await page.goto(base+'?golf')
 await page.click('#local')
 await page.click('#view')
 await page.selectOption('#curve','1')
 await page.selectOption('#curve','0')
 await openingShot(page)
 await page.waitForFunction(()=>document.querySelector('footer')?.innerText.includes('▶ Perogi'))
 await openingShot(page)
 await page.waitForFunction(()=>document.title.includes('Golf')&&document.querySelector('h1')?.innerText.includes('Hamish Hill'))
 assert.deepEqual(errors,[])
 console.log('Golf physics, village, studio, wardrobe, cup, film and local golf passed')
}finally{await browser.close()}
