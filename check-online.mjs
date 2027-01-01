import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const base=process.argv[2]
assert(base,'Pass a Netlify preview URL ending in /')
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
 const errors=[]
 const a=await browser.newPage(),b=await browser.newPage({viewport:{width:390,height:844}})
 for(const p of [a,b])p.on('pageerror',e=>errors.push(e.message))
 await a.goto(base+'?golf')
 await a.click('#online')
 await a.waitForSelector('#copy')
 await b.goto(a.url())
 await openingShot(a)
 await openingShot(b)
 for(const p of [a,b])await p.waitForFunction(()=>document.querySelector('h1')?.textContent.includes('Hamish Hill'))
 assert.deepEqual(errors,[])
 console.log('Two independent browsers completed the first hole online')
}finally{await browser.close()}
