import {createServer} from 'vite'
const server=await createServer({server:{port:5192,host:'127.0.0.1',strictPort:true,hmr:false,watch:null}})
await server.listen()
import {chromium} from 'playwright'
import {writeFile,mkdir} from 'node:fs/promises'
const [dir,...times]=process.argv.slice(2)
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await page.goto('http://127.0.0.1:5192/film/')
 await page.waitForFunction(()=>window.ready)
 const frames=times.length?times.map(Number):Array.from({length:Number(process.env.END||720)-Number(process.env.START||0)},(_,i)=>(i+Number(process.env.START||0))/24)
 const start=Date.now()
 for(const [i,t] of frames.entries()){
  const frame=await page.evaluate(t=>window.frame(t),t)
  await writeFile(dir+'/'+Math.round(t*24)+'.jpg',Buffer.from(frame,'base64'))
  if(i%24===0||times.length) console.log(t,(Date.now()-start)/1000)
 }
}finally{await browser.close();await server.close()}
