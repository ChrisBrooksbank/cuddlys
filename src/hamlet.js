import * as T from 'three'
import {kit,batch,grain,contact,sunshine} from './resort.js'
import './golf.css'
const {sin,cos,PI}=Math
const ivory=0xfff3ce,wood=0x935134,brown=0x613343,berry=0xeb3951,gold=0xffbc19,blue=0x145079
const greens=[0x138963,0x51b747,0x91d335,0x2aaa61]
export function hamlet(p){
 sunshine(p,19)
 document.body.classList.add('hamlet')
 const {scene}=p,{group,shape,tube,block,puff}=kit(scene)
 const floor=shape(new T.PlaneGeometry(100,100),0xffffff,0,0,0)
 floor.rotation.x=-PI/2;floor.castShadow=false
 floor.material.map=grain('#93d452');floor.material.map.repeat.set(10,10)
 const layout=group()
 function hoop(c,x,y,z,r,w,g){
  return shape(new T.TorusGeometry(r,w,8,32),c,x,y,z,g)
 }
 function flower(x,y,z,s,i,g){
  const c=[0xff7361,0xffc322,0xfffce8,0xfa6396][i%4]
  tube(c,x,y,z,s,.12,s*.82,g,7)
  tube(0xffe166,x,y+.065,z,s*.42,.04,s*.42,g,6)
 }
 function shrub(x,z,s,g){
  for(let j=0;j<3;j++)puff(greens[j],x+s*(j-1)*.44,.29*s,z+.11*sin(j*5),s*.49,s*(j===1?.68:.47),s*.46,g)
  for(let i=0;i<5;i++)flower(x+.32*s*(i-2),(.71-.06*(i-2)**2)*s,z+s*.25,.105*s,i,g)
 }
 function cottage(i,g){
  const roof={3:0xe74443,4:0x178ca9,5:0x8053c4}[i]
  const edge={3:0xa42a38,4:0x105071,5:0x563087}[i]
  block(wood,0,.29,0,3.06,.45,2.35,.12,g)
  block(i===4?0xffb75e:ivory,0,1.17,0,2.94,1.65,2.25,.14,g)
  const triangle=new T.Shape()
  triangle.moveTo(-1.48,0);triangle.lineTo(0,1.22);triangle.lineTo(1.48,0)
  shape(new T.ExtrudeGeometry(triangle,{depth:2.24,bevelEnabled:false}),ivory,0,1.91,-1.12,g)
  for(const s of [-1,1]){
   block(wood,s*1.33,1.15,1.1,.14,1.7,.19,.04,g)
   block(edge,s*.83,2.46,0,2.31,.28,2.93,.1,g).rotation.z=-s*.67
   for(let j=0;j<5;j++){
    block(roof,s*(1.49-j*.338),2.09+j*.267,0,.53,.22,2.93,.085,g).rotation.z=-s*.67
   }
   block(ivory,s*.83,2.48,1.48,2.27,.17,.13,.05,g).rotation.z=-s*.67
   block(wood,s*.94,1.27,1.15,.64,.83,.11,.05,g)
   block(blue,s*.94,1.27,1.21,.51,.69,.05,.02,g)
   block(ivory,s*.94,1.27,1.25,.056,.68,.055,.02,g)
   block(ivory,s*.94,1.27,1.25,.54,.069,.055,.02,g)
   block(edge,s*.94,.85,1.29,.75,.21,.29,.04,g)
   for(let j=0;j<4;j++)flower(s*.94+j*.15-.22,1.02,1.36,.102,j,g)
   shrub(s*1.48,.69,.73,g)
  }
  block(wood,.86,2.79,-.58,.45,1.25,.5,.06,g)
  block(brown,.86,3.41,-.58,.56,.22,.6,.06,g)
  block(edge,0,.93,1.19,.91,1.41,.19,.095,g)
  puff(edge,0,1.56,1.19,.454,.38,.1,g)
  puff(gold,.27,.94,1.32,.075,.075,.075,g)
  block(wood,0,.16,1.44,1.13,.19,.49,.056,g)
  hoop(wood,0,2.38,1.19,.29,.081,g)
  puff(blue,0,2.38,1.17,.28,.28,.06,g)
  if(i===4){
   block(blue,0,2.37,1.35,1.25,.82,.27,.12,g)
   block(blue,0,2.84,1.32,.58,.24,.22,.04,g)
   hoop(ivory,0,2.37,1.55,.26,.07,g)
   puff(0x41ceea,0,2.37,1.54,.21,.21,.08,g)
   puff(ivory,-.1,2.47,1.63,.055,.055,.055,g)
  }
  if(i===5)for(const s of [-1,1]){
   tube(edge,1.25*s,1.35,-.75,.55,2.58,.55,g)
   tube(roof,1.25*s,3.06,-.75,.73,1.36,0,g)
   puff(gold,1.25*s,3.78,-.75,.125,.125,.125,g)
  }
  if(i===3)for(const s of [-1,1])puff(berry,.26*s,2.4,1.36,.28,.24,.12,g)
 }
 function site(i,g){
  const base=group(0,0,0,g)
  const o=base
  tube(0xb57547,0,.052,0,2.04,.16,2.01,o,48)
  tube(0xffdc8e,0,.15,0,2.02,.09,1.94,o,48)
  tube(0x65b847,0,.205,0,1.89,.055,1.89,o,48)
  const b=group(0,.22,0,o)
  if([3,4,5].includes(i))cottage(i,b)
  if(i===7){
   block(0x9e234e,0,1.19,0,3,2.36,1.92,.19,b)
   block(brown,0,1.28,1,2.7,1.69,.13,.04,b)
   block(0xfff9dc,0,1.28,1.1,2.4,1.44,.08,.04,b)
   const play=tube(berry,0,1.28,1.2,.48,.13,.48,b,3)
   play.rotation.set(PI/2,0,0);play.rotateY(PI/2)
   block(berry,0,2.39,.13,3.5,.43,2.67,.17,b)
   for(let k=-5;k<=5;k++)puff(0xffdf5e,k*.293,2.39,1.47,.087,.087,.087,b)
   for(const s of [-1,1]){
    tube(gold,s*1.49,1.23,1,.14,2.21,.14,b)
    hoop(brown,s*.51,2.97,.29,.45,.116,b)
    for(let k=0;k<4;k++)block(brown,s*.51,2.97,.29,.07,.88,.09,.015,b).rotation.z=k*PI/4
   }
  }
  if(i===1){
   tube(ivory,0,.14,0,1.79,.32,1.79,b,42)
   tube(0x22c8ed,0,.32,0,1.59,.08,1.59,b,42)
   tube(blue,0,.59,0,.88,.52,.59,b)
   tube(gold,0,1.09,0,.45,.65,.17,b)
   tube(gold,0,1.84,0,.28,1.21,.96,b)
   hoop(0xffe06a,0,2.45,0,.97,.095,b).rotation.x=PI/2
   tube(0xd77c10,0,2.43,0,.91,.025,.91,b)
   for(const s of [-1,1])hoop(gold,.91*s,1.99,0,.41,.104,b)
   for(let j=0;j<10;j++){
    const a=j*PI/5
    puff(0x89edff,1.31*sin(a),.5,1.31*cos(a),.09,.26,.09,b)
   }
  }
  if(i===0){
   tube(0x85dfff,0,.16,0,1.87,.31,1.87,b)
   ;[1.57,1.15,.78,.39].forEach((r,k)=>tube([blue,ivory,berry,ivory][k],0,.32+.022*k,0,r,.03,r,b,48))
   for(const s of [-1,1]){
    const stone=group(.72*s,.44,.36*s,b)
    tube(0x435575,0,.17,0,.45,.31,.45,stone)
    tube(s===1?berry:gold,0,.37,0,.39,.13,.32,stone)
    block(s===1?berry:gold,0,.54,0,.12,.33,.13,.04,stone)
    block(s===1?berry:gold,.11,.69,0,.35,.11,.15,.04,stone)
   }
  }
  if(i===2){
   block(0x2185a8,0,.15,0,3.69,.24,2.65,.11,b)
   block(0x126192,0,.28,0,3.24,.05,2.27,.02,b)
   for(const s of [-1,1]){
    block(ivory,0,.32,s*1.1,3.2,.035,.06,.01,b)
    block(ivory,s*1.57,.32,0,.06,.035,2.25,.01,b)
    block(ivory,s*.98,.32,0,.04,.035,2.25,.01,b)
    tube(blue,0,.71,s*1.24,.06,.85,.06,b)
   }
   for(let k=0;k<=13;k++)block(ivory,0,.72,k*.18-1.17,.033,.68,.03,.01,b)
   for(let k=0;k<5;k++)block(ivory,0,.43+k*.16,0,.04,.036,2.52,.01,b)
   puff(0xd6f737,-.88,.78,.37,.46,.46,.46,b)
   hoop(ivory,-.88,.78,.37,.45,.023,b).rotation.y=.84
  }
  if(i===6){
   tube(0x37435a,0,.12,0,1.91,.23,1.91,b,48)
   tube(0x70bb38,0,.25,0,.96,.09,.96,b)
   for(let k=0;k<22;k++){
    const a=k*PI/11
    block(ivory,1.43*sin(a),.25,1.43*cos(a),.2,.025,.046,.01,b).rotation.y=a
    block(k%2?berry:ivory,1.85*sin(a),.32,1.85*cos(a),.52,.19,.15,.035,b).rotation.y=a
   }
   for(const s of [-1,1]){
    const car=group(0,.49,1.36*s,b)
    block(s>0?berry:blue,0,.11,0,1.37,.42,.74,.15,car)
    block(0x19364a,0,.39,0,.72,.36,.63,.14,car)
    for(const a of [-1,1])for(const z of [-.37,.37])tube(brown,.41*a,0,z,.21,.15,.21,car).rotation.x=PI/2
   }
  }
  if(i===8){
   tube(0x97da36,0,.17,0,1.85,.31,1.85,b)
   tube(blue,.41,.34,-.32,.32,.045,.32,b)
   for(let k=0;k<7;k++)tube(k%2?ivory:blue,.41,.55+k*.39,-.32,.061,.4,.061,b)
   block(berry,.97,2.61,-.32,1.13,.71,.08,.04,b)
   puff(gold,.41,3.14,-.32,.13,.13,.13,b)
   puff(ivory,-.71,.79,.48,.46,.46,.46,b)
  }
  if([0,2,6,8].includes(i))for(const s of [-1,1])shrub(s*1.42,-1.32,.85,b)
  batch(o)
  const shadow=contact(g,5.6,5.6,.74);shadow.position.y=.042
 }
 const gardenTrees=[]
 function clearView(hero,zoom){
  for(const tree of gardenTrees){
   const dz=tree.position.z-hero.z,dx=Math.abs(tree.position.x-hero.x)
   const across=1-T.MathUtils.smoothstep(dx,.85,1.8)
   const depth=T.MathUtils.smoothstep(dz,-1.5,0)*(1-T.MathUtils.smoothstep(dz,3,5))
   tree.scale.setScalar(1-.92*zoom*across*depth)
  }
 }
 return {site,landscape,clearView}
 function landscape(dx,dz){
  layout.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});layout.clear()
  const g=group(0,0,0,layout)
  gardenTrees.length=0
  function tree(x,z,s,n,parent=g){
   tube(wood,x,1*s,z,.27*s,2*s,.2*s,parent,8)
   for(let j=0;j<3;j++){
    const c=greens[(n+j)%4]
    if(n%3)tube(c,x,(1.37+.67*j)*s,z,(1.19-.19*j)*s,1.67*s,.07,parent,10)
    else puff(c,x+(j-1)*.48*s,(1.95+.72*(j%2))*s,z,s*.93,s*1.08,s*.92,parent)
   }
  }
  for(let n=0;n<100;n++){
   const a=n*2.4,r=3.45+(n%5)*1.43
   const f=1/Math.max(Math.abs(sin(a)),Math.abs(cos(a)))
   if(cos(a)*f>.96&&r<6.2)continue
   tree((dx+r)*sin(a)*f,(dz+r)*cos(a)*f,.74+.135*(n%7),n)
  }
  for(const s of [-1,1]){
   for(const k of [-1,0,1]){
    const path=group(0,0,0,g)
    if(s===1)path.rotation.y=PI/2
    const [x,z]=s===1?[dz,dx]:[dx,dz]
    block(0xe9b571,k*x,.014,0,1.58,.028,z*2,.01,path)
    block(0xffde99,k*x,.031,0,1.39,.019,z*2,.009,path)
    for(let j=0;j<z*3;j++){
     const a=sin(j*37+k*59)
     puff(0xf3c47f,x*k+a*.46,.04,j*.66-z,.1+.05*a,.012,.069,path)
    }
   }
   for(const h of [-1,1]){
    const x=dx*.5*s,z=dz*.5*h
    shrub(x+.31,z+1.48,1.13,g)
    const oak=group(x+s*.46,0,z-1.05,layout)
    tree(0,0,.85,h===1?0:1,oak)
    batch(oak);gardenTrees.push(oak)
    for(let j=0;j<14;j++){
     const a=2.4*j
     flower(x+cos(a)*(dx*.5-1.12),.105,z+sin(a)*(dz*.5-1.12),.106,j,g)
    }
    for(let j=0;j<6;j++){
     const fx=x+.32*j-.8
     block(ivory,fx,.36,z-1.68,.23,.71,.13,.05,g)
    }
    block(wood,x,.36,z-1.73,2.11,.12,.12,.03,g)
    for(let j=0;j<3;j++)shrub(s*(dx+2.11),z+1.14*(j-1),1.13,g)
   }
  }
  // Festoon flags stretch between cedar posts along the back of the square.
  for(const side of [-1,1]){
   for(const x of [1.73,dx-1.73])tube(wood,x*side,1.34,-dz-1.64,.061,2.68,.061,g)
   const span=dx-3.46
   for(let j=0;j<9;j++){
    const u=(j+.5)/9,x=(1.73+span*u)*side,y=2.62-.39*sin(u*PI)
    block(wood,x,y,-dz-1.64,span/9+.035,.036,.036,.01,g).rotation.z=-side*1.16*cos(u*PI)/span
    tube([berry,gold,blue,ivory][j%4],x,y-.19,-dz-1.64,.01,.38,span/23,g,4)
   }
   for(let j=0;j<27;j++){
    const z=j-13,x=(dx+4.32+.65*sin(z*.65))*side
    puff(0xffde96,x,.025,z,1.91,.1,2,g)
    puff(0x38cbdb,x,.084,z,1.62,.103,1.69,g)
    puff(0xb1fff9,x+.69*sin(j*12),.195,z,.23,.012,.045,g)
   }
  }
  batch(g)
 }
}
