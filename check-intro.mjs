import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const base=process.argv[2]||'http://127.0.0.1:5173/'
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const open=page.locator('#intro[open]')
 const playing=()=>page.waitForFunction(()=>document.querySelector('video')?.currentTime>.12)
 await page.goto(base)
 await playing()
 assert.equal(await page.locator('video').evaluate(v=>v.videoWidth),1280)
 assert.equal(await page.locator('video').evaluate(v=>v.duration),30)
 await page.locator('#intro .skip').click()
 await page.reload()
 await page.waitForSelector('#moves button')
 assert.equal(await open.count(),0)
 await page.locator('#sound').click()
 await page.locator('#replay').click()
 await playing()
 assert(await page.locator('video').evaluate(v=>v.muted))
 await page.locator('#intro .audio').click()
 assert.equal(await page.evaluate(()=>localStorage.mute),'false')
 await page.locator('video').evaluate(v=>v.currentTime=29.54)
 await open.waitFor({state:'hidden'})
 await page.locator('#replay').click()
 await page.keyboard.press('Escape')
 await open.waitFor({state:'hidden'})
 await page.evaluate(()=>localStorage.removeItem('introSeen'))
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.reload()
 await page.waitForSelector('#moves button')
 assert.equal(await open.count(),0)
 await page.emulateMedia({reducedMotion:'no-preference'})
 for(const game of ['racing','curling']){
  await page.goto(base+'?'+game)
  await page.waitForSelector('canvas',{state:'attached'})
  assert.equal(await page.locator('#intro').count(),0)
 }
 assert.deepEqual(errors,[])
 console.log('First play, skip, persistence, replay, audio, ending, Escape, reduced motion and game links passed')
}finally{await browser.close()}
