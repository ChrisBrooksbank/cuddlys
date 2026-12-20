import jpeg from 'jpeg-js'
import fs from 'node:fs'
const {data,width}=jpeg.decode(fs.readFileSync(process.argv[2] ?? 'reference/back.jpg'))
// Relative reflectance of the pile on the back. Remove broad lighting gradients.
const n=512,values=new Uint8Array(n*n)
function sample(x,y){return data[4*((1260-x)*width+1840+y)+1]}
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 let avg=0
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)avg+=sample(x+i*9,y+j*9)/81
 values[y*n+x]=Math.max(0,Math.min(255,128*(sample(x,y)+6)/(avg+6)))
}
fs.writeFileSync('src/pile.bin',values)
