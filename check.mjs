import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:800}})
const errors=[]
page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
await page.goto('http://127.0.0.1:5173/')
await page.waitForSelector('#moves button')
for (const [name,duration] of Object.entries({Wave:3150,Jump:1880,Spin:2500,Dance:20000})){
 const button=page.getByRole('button',{name,exact:true})
 console.log(name); await button.click()
 assert(await button.evaluate(el=>el.classList.contains('playing')))
 await page.waitForTimeout(duration*.29)
 await page.screenshot({path:'.test'+name+'.png',clip:{x:125,y:120,width:610,height:550}})
 await page.waitForSelector('.playing',{state:'detached',timeout:22000})
 console.log(name,'passed')
}
await page.setViewportSize({width:390,height:844})
for(const name of ['Dance','Turn sound off','Turn sound on','Spin','Jump','Wave']){
 await page.getByRole('button',{name,exact:true}).click()
 await page.waitForTimeout(275)
}
assert.equal(await page.locator('.playing').textContent(),'Wave')
console.log('Interruptions and audio controls passed')
await page.click('#choose')
await page.reload()
await page.waitForSelector('text=Change character')
assert.equal(await page.evaluate(()=>localStorage.getItem("character")),'monty')
await page.click('#choose')
assert.equal(await page.evaluate(()=>localStorage.getItem("character")),null)
assert.deepEqual(errors,[])
console.log('Selection passed')
await browser.close()


