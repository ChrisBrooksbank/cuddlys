import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:process.env.PW_BUNDLED?undefined:'chrome',args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:800}})
const errors=[]
page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
await page.goto('http://127.0.0.1:5173/')
await page.locator('#intro .skip').click()
assert.equal(await page.evaluate(()=>localStorage.introSeen),'1')
await page.waitForSelector('#moves button')
// Sample each rig directly so even low frame rates cover all five dance phrases.
await page.evaluate(async()=>{
 const signatures={}
 for(const name of ['Monty','Hamish','George','Perogi']){
   const module=await import('/src/'+name.toLowerCase()+'.js')
   const toy=module['create'+name](.1)
   const pelvis=toy.root.getObjectByName('pelvis')
   for(const [action,clip] of Object.entries(toy.data.clips)){
     const samples=[]
     for(let i=0;i<=160;i++){
       const p=i/160
       toy.pose(p*clip.seconds,action,p)
       toy.root.updateMatrixWorld()
       toy.root.traverse(node=>{
         if(!node.matrixWorld.elements.every(Number.isFinite))throw Error(name+' invalid '+action)
       })
       samples.push(pelvis.rotation.z.toFixed(3),pelvis.rotation.x.toFixed(3),
         toy.root.getObjectByName('turn').rotation.y.toFixed(3),
         ...toy.root.getObjectByName('neck').quaternion.toArray().map(v=>v.toFixed(3)))
     }
     const seen=signatures[action]??=new Set()
     if(seen.has(samples.join()))throw Error(name+' repeated '+action)
     seen.add(samples.join())
   }
 }
})
console.log('Distinct character motions passed')
for (const [name,duration] of Object.entries({Wave:3150,Jump:1880,Spin:2500,Dance:20000})){
 const button=page.getByRole('button',{name,exact:true})
 console.log(name); await button.click()
 assert(await button.evaluate(el=>el.classList.contains('playing')))
 await page.waitForTimeout(duration*.29)
 await page.screenshot({path:'.test'+name+'.png',clip:{x:125,y:120,width:610,height:550}})
 await page.waitForSelector('.playing',{state:'detached',timeout:22000})
 console.log(name,'passed')
}
await page.click('nav button:nth-child(2)')
assert.equal(await page.locator('h2').textContent(),'Hamish')
assert.equal(await page.locator('.species').textContent(),'The Cow')
assert.equal(await page.locator('nav button:disabled').count(),0)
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
assert.equal(await page.evaluate(()=>localStorage.getItem("character")),'hamish')
assert.equal(await page.locator('h1').textContent(),'Hamish is ready!')
await page.getByRole('button',{name:'George',exact:true}).click()
assert.equal(await page.locator('.species').textContent(),'The Monkey')
assert.match(await page.locator('#bio').textContent(),/36 cm/)
for(const name of ['Wave','Jump','Spin','Dance']){
 await page.getByRole('button',{name,exact:true}).click()
 assert.equal(await page.locator('.playing').textContent(),name)
}
await page.getByRole('button',{name:'Choose George'}).click()
await page.reload()
await page.waitForSelector('text=George is ready!')
assert.equal(await page.evaluate(()=>localStorage.getItem('character')),'george')
await page.screenshot({path:'.testgeorgeMobile.png'})
await page.getByRole('button',{name:'Perogi',exact:true}).click()
assert.equal(await page.locator('.species').textContent(),'The Kraków Dragon')
assert.match(await page.locator('#bio').textContent(),/26 cm/)
for(const name of ['Breathe fire','Fly']){
 await page.getByRole('button',{name,exact:true}).click()
 assert.equal(await page.locator('.playing').textContent(),name)
}
await page.click('#choose')
await page.reload()
await page.waitForSelector('text=Perogi is ready!')
await page.click('nav button:first-child')
assert.equal(await page.locator('#moves button:visible').count(),4)
await page.getByRole('button',{name:'Choose Monty'}).click()
await page.reload()
await page.waitForSelector('text=Monty is ready!')
assert.equal(await page.evaluate(()=>localStorage.getItem('character')),'monty')
await page.click('#choose')
assert.equal(await page.evaluate(()=>localStorage.getItem("character")),null)
assert.deepEqual(errors,[])
console.log('Selection passed')
await browser.close()
