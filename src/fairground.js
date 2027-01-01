import * as T from 'three'
import {kit,batch} from './resort.js'
import {hazards} from './links.js'

const red=0xef3b3e,cream=0xfff5d5,blue=0x103f66,gold=0xffbc13
export function attraction(h,parent){
 const {group,tube,puff,block}=kit(parent)
 const animate=[]
 if(h.mill){
  const [x,z]=h.mill,body=group(x,0,z)
  for(const s of [-1,1]){
   tube(cream,s*1.65,1.25,0,.825,2.5,.73,body)
   for(const y of [.5,1.9])tube(red,s*1.65,y,0,.835-.045*y,.24,.835-.045*y,body)
  }
  block(cream,0,2.33,0,4.62,1.48,1.86,.24,body)
  tube(cream,0,3.95,0,1.91,2.64,1.27,body)
  tube(blue,0,3.13,0,2.05,.24,2.05,body)
  tube(red,0,5.95,0,1.74,1.62,.14,body)
  puff(gold,0,6.78,0,.2,.2,.2,body)
  for(const s of [-1,1])puff(blue,s*.75,4.45,1.23,.27,.45,.23,body)
  batch(body)
  const rotor=group(x,2.28,z+1.25)
  for(let i=0;i<4;i++){
   const g=group(0,0,0,rotor);g.rotation.z=i*Math.PI/2
   block(blue,0,-1,0,.15,2.1,.19,.05,g)
   block(gold,0,-1.54,.06,.52,1.39,.17,.055,g)
   for(let j=0;j<4;j++)block(red,0,-2.11+j*.38,.16,.5,.125,.04,.012,g)
  }
  puff(red,0,0,.2,.39,.39,.24,rotor)
  puff(gold,0,0,.42,.18,.18,.1,rotor)
  batch(rotor);animate.push(t=>rotor.rotation.z=t*1.32)
 }
 if(h.gate){
  const [x,z]=h.gate,g=group(x,0,z)
  for(let j=-2;j<=2;j++)block(blue,j*.36,.66,0,.14,1.32,.25,.05,g)
  for(const y of [.18,.93])block(gold,0,y,0,1.84,.18,.27,.035,g)
  batch(g);animate.push(t=>g.position.y=hazards(h,t)[0][3])
 }
 if(h.dino){
  const [x,z]=h.dino,skin=h.mill?0xda5068:0x20b776,belly=0xffdd74
  const body=group(x,0,z)
  puff(skin,0,3.34,0,1.94,1.75,1.76,body)
  puff(belly,0,3.15,.93,1.4,1.36,.97,body)
  for(let j=0;j<19;j++){
   const r=.93-j*.043
   puff(skin,-.012*j*j,3.12+.042*j,-1-j*.18,r,r,r,body)
   if(j%2===0)tube(gold,-.012*j*j,3.18+.042*j+r,-1-j*.18,r*.46,r*.9,0,body)
  }
  for(const s of [-1,1]){
   puff(skin,s*1.57,3.55,1.11,.37,.56,.57,body).rotation.x=-.75
   for(let j=0;j<3;j++)puff(cream,s*(1.35+j*.2),3.25,1.62,.11,.15,.19,body)
  }
  batch(body)
  const head=group(0,5.02,.59,body)
  puff(skin,0,.56,0,1.69,1.53,1.4,head)
  puff(skin,0,.08,1,1.68,.93,1.35,head)
  puff(0x5d2538,0,-.47,1.07,1.46,.51,1.21,head)
  puff(belly,0,-.8,1.12,1.45,.32,1.21,head)
  for(const s of [-1,1]){
   puff(cream,s*.74,1.12,1.05,.53,.64,.41,head)
   puff(blue,s*.72,1.11,1.41,.29,.4,.19,head)
   puff(0xffffff,s*.72+.085,1.26,1.58,.084,.094,.07,head)
   puff(0x11534b,s*.63,.37,2.19,.153,.109,.07,head)
   tube(gold,s*.96,1.92,-.25,.31,1.03,0,head)
   for(let j=0;j<3;j++)tube(cream,s*(.22+j*.42),-.56,2.19-j*.14,0,.39,.165,head)
  }
  batch(head)
  const feet=[-1,1].map(s=>{
   const foot=group(x+s*1.24,0,z)
   puff(skin,0,1.34,0,.75,1.38,.74,foot)
   puff(skin,0,.48,.11,.78,.49,.93,foot)
   for(let j=-1;j<=1;j++)puff(cream,j*.39,.22,.88-.12*j*j,.19,.186,.33,foot)
   batch(foot);return foot
  })
  animate.push(t=>{
   const legs=hazards(h,t).slice(-2)
   feet.forEach((o,i)=>o.position.y=legs[i][3])
   body.position.y=.13*Math.abs(Math.sin(2.45*t))
   head.rotation.set(.14+.11*Math.cos(t*2.45),.39*Math.sin(t*1.4),.09*Math.sin(t*2.45))
  })
 }
 return t=>animate.forEach(fn=>fn(t))
}

export function sign(n,h,parent){
 const {tube,group,block}=kit(parent)
 const g=group(-h.sections[0][2]-.22,0,4)
 tube(blue,0,.98,0,.09,2,.09,g)
 block(blue,0,1.85,0,1.65,1.94,.18,.16,g)
 batch(g)
 const canvas=document.createElement('canvas');canvas.width=192;canvas.height=240
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#113f63';ctx.fillRect(0,0,192,240)
 ctx.textAlign='center';ctx.fillStyle='#fff9da';ctx.font='900 138px system-ui';ctx.fillText(n,96,146)
 ctx.fillStyle='#ffcc36';ctx.font='bold 38px system-ui';ctx.fillText('PAR '+h.par,96,207)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const face=new T.Mesh(new T.PlaneGeometry(1.47,1.78),new T.MeshBasicMaterial({map}))
 face.position.set(0,1.85,.1);g.add(face)
}
