import * as T from 'three'
import {createMonty} from '../src/monty.js'
import {createHamish} from '../src/hamish.js'
import {createGeorge} from '../src/george.js'
import {createPerogi} from '../src/perogi.js'
import '@fontsource/fredoka/700.css'
const W=1280,H=720
const renderer=new T.WebGLRenderer({alpha:true,antialias:false})
renderer.setSize(W,H)
const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,W/H,.01,15)
const [M,Ham,G,P]=[createMonty,createHamish,createGeorge,createPerogi].map(make=>{
 const toy=make(.19)
 scene.add(toy.root)
 return toy
})
scene.add(new T.HemisphereLight(0xd8efff,0xf6b392,.83))
function light(x,y,z,col,power){
 const l=new T.DirectionalLight(col,power)
 l.position.set(x,y,z)
 scene.add(l)
}
light(-4,6,4,0xffedd8,2.05)
light(-4,5,-6,0xffbf65,8)
light(4,2,-1,0x8bdeff,2.25)
const canvas=document.createElement('canvas')
canvas.width=W
canvas.height=H
document.body.append(canvas)
const ctx=canvas.getContext('2d')
const bg=new Image()
bg.src='./glade.jpg'
await Promise.all([bg.decode(),document.fonts.load('700 100px Fredoka')])
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const {PI,sin,cos,abs}=Math
const ease=(t,a,b)=>T.MathUtils.smootherstep(t,a,b)
const pulse=(t,c,w)=>Math.exp(-(((t-c)/w)**2))
let seed=118
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function put(parent,obj,x=0,y=0,z=0){
 parent.add(obj)
 obj.position.set(x,y,z)
 return obj
}
function mesh(parent,shape,color,...p){
 const mat=color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.54})
 return put(parent,new T.Mesh(shape,mat),...p)
}
function paint(w,h,draw){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'))
 const texture=new T.CanvasTexture(c)
 texture.colorSpace=T.SRGBColorSpace
 return texture
}
const rings=paint(1024,1024,c=>{
 c.fillStyle='#c2834b';c.fillRect(0,0,1024,1024)
 c.translate(518,540)
 for(let i=0;i<68;i++){
  c.beginPath()
  for(let a=0;a<6.31;a+=.01){
   const r=8*i+sin(a*5+i*.11)*4+sin(15*a)*2+rand()
   c.lineTo(cos(a)*r,sin(a)*r)
  }
  c.strokeStyle=i>60?'#603720':'#733b2160'
  c.lineWidth=i>60?10:1+rand()*3;c.stroke()
 }
 for(let i=0;i<50000;i++){
  c.fillStyle=rand()<.5?'#ffe59934':'#682e2321'
  c.fillRect(rand()*1024-512,rand()*1024-512,rand()*5,1)
 }
})
const bark=paint(2048,256,c=>{
 c.fillStyle='#432526';c.fillRect(0,0,2048,256)
 for(let i=0;i<3000;i++){
  const x=rand()*2048,y=rand()*400-100
  c.strokeStyle=['#3e1a1a','#ae6431','#572a1b','#814b27','#cb7345'][i%5]+'99'
  c.lineWidth=rand()*19
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+8,y+30,x-10,y+40,x+2,y+110);c.stroke()
 }
})
const wood=map=>new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.008})
const stump=put(scene,new T.Mesh(new T.CylinderGeometry(.54,.57,.22,128),[wood(bark),wood(rings),wood(rings)]),0,-.11)
const shade=paint(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#1b0601');g.addColorStop(.5,'#32140a99');g.addColorStop(1,'#31160b00')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
for(const toy of [M,Ham,G,P]){
 const w=toy.data.measurements.height
 toy.shadow=mesh(scene,new T.PlaneGeometry(w*1.15,w*.79),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}))
 toy.shadow.rotation.x=-PI/2
}
// Brass-trimmed box camera and spring shutter.
const box=put(scene,new T.Group(),.107,.19,.129)
const brass='#dfa557',ink='#162335'
const block=(x,y,z,w,h,d,col)=>mesh(box,new RoundedBoxGeometry(w,h,d,3,.008),col,x,y,z)
block(0,0,0,.222,.144,.107,'#6c2921')
block(0,0,.052,.208,.127,.014,ink)
for(const y of [-.067,.067])block(0,y,0,.227,.019,.114,brass)
block(.059,.036,.065,.053,.03,.01,'#9ec5ce')
for(const [r,z,col] of [[.061,.065,brass],[.055,.082,ink],[.049,.098,brass],[.044,.101,ink],[.037,.103,'#215060'],[.03,.106,'#0c1724']]){
 mesh(box,new T.CylinderGeometry(r,r,.014,64),col,-.018,-.003,z).rotation.x=PI/2
}
mesh(box,new T.SphereGeometry(.006),0xfff9e8,-.034,.014,.111)
const shutter=mesh(box,new T.CylinderGeometry(.018,.018,.019,32),0xf63a28,-.075,.083)
const led=mesh(box,new T.SphereGeometry(.007),new T.MeshBasicMaterial({color:0xff5722}),.075,-.033,.063)
for(let i=0;i<3;i++){
 const leg=put(box,new T.Group(),0,-.07)
 leg.rotation.y=i*2*PI/3
 mesh(leg,new T.CylinderGeometry(.006,.009,.15),brass,.042,-.06).rotation.z=.6
}
const moth=put(scene,new T.Group())
const wings=[-1,1].map(s=>{
 const wing=put(moth,new T.Group())
 for(const [x,y,r] of [[.052,.025,.046],[.036,-.024,.029]]){
  for(const [k,col] of [[1,0x5e291b],[.88,0xff9d14],[.54,0xffef84]]){
   const o=mesh(wing,new T.SphereGeometry(r*k,24,15),new T.MeshBasicMaterial({color:col}),s*x,y)
   o.scale.set(.86,1,.04/k)
  }
 }
 return wing
})
const dust=Array.from({length:160},()=>[rand()*W,rand()*H,rand(),rand()*7])
const vignette=ctx.createRadialGradient(640,345,210,640,345,765)
vignette.addColorStop(0,'#17062000');vignette.addColorStop(1,'#10091a99')
function atmosphere(t){
 ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H)
 ctx.globalCompositeOperation='screen'
 for(const [x,y,d,a] of dust){
  ctx.fillStyle='rgba(255,221,112,'+(.14+.13*sin(a+t*2))+')'
  ctx.beginPath();ctx.arc((x+t*d*22)%W,(y+H-t*d*16+17*sin(t+a)+H)%H,.7+d**6*6,0,PI*2);ctx.fill()
 }
 ctx.globalCompositeOperation='source-over'
}
function actor(toy,t,x,y,z,yaw=0,tilt=0,nod=0,look=0,roll=0){
 toy.pose(t)
 const {root,shadow}=toy
 root.visible=true
 root.position.set(x,y,z)
 root.rotation.set(0,yaw,tilt,'ZYX')
 const neck=root.getObjectByName('neck')
 neck.rotation.x+=nod;neck.rotation.y+=look;neck.rotation.z+=roll
 shadow.visible=Math.hypot(x,z)<.43&&y>=0
 shadow.material.opacity=.86/(1+15*y)
 shadow.position.set(x,.002,z)
}
function arms(toy,open,forward){
 for(const [s,name] of [[-1,'right'],[1,'left']]){
  toy.root.getObjectByName(name+'_shoulder').rotation.set(-forward,0,s*open,'ZXY')
 }
}
function shot(x,y,z,d,angle=.09,pan=0){
 camera.position.set(x+d*sin(pan),y+d*sin(angle),z+d*cos(pan)*cos(angle))
 camera.lookAt(x,y,z)
 camera.updateMatrixWorld()
}
function opening(t){
 const move=ease(t,0,4),press=pulse(t,5.03,.22),run=ease(t,5.58,7.68)
 if(t<4){
  moth.visible=true
  moth.position.set(-1.25+2.55*move,.78-.38*move+.09*sin(t*4),.53+.32*sin(t*2))
  moth.rotation.z=.37*cos(4*t)
  wings.forEach((wing,i)=>wing.rotation.y=(i?1:-1)*(1+sin(t*32))*.66)
  shot(0,.73-.43*move,0,2.86-1.46*move,.13,-.3+.43*move)
 }else if(t<5.56){
  shot(.082,.225,.18,.47-.05*(t-4),.21,-.11)
 }else{
  shot(-.045,.333,0,1.24+.13*run,.09,.12-.24*run)
 }
 box.visible=t<8
 shutter.position.y=.083-.014*press
 led.material.color.set(t>=5&&sin(15*t)>0?0xffed73:0xc72d18)
 actor(M,t,-.18+.018*run,.042*abs(sin(12*t))*sin(PI*run),-.075*run,.52-.43*run,.05*sin(t*12)*run*(1-run)*4,.34-.3*run,.28-.42*run,.09*sin(5*t))
 const arm=M.root.getObjectByName('left_shoulder')
 arm.rotation.z=.92-.16*press-.37*run
 arm.rotation.x=-1.13+.3*press+.65*run
 M.root.getObjectByName('right_shoulder').rotation.z-=.84*run+.21*sin(t*13)*run
}
function render(t){
 ctx.clearRect(0,0,W,H)
 for(const toy of [M,Ham,G,P])toy.root.visible=toy.shadow.visible=false
 box.visible=moth.visible=false
 stump.visible=true
 vine.visible=false;fire.intensity=0
 if(t<8)opening(t)
 else story(t)
 const zoom=1.04+.14*ease(t,0,4)+.27*Math.max(0,1-camera.position.z)
 ctx.save()
 ctx.filter='blur('+Math.round(2+(zoom-1)*21)+'px)'
 ctx.drawImage(bg,-W*(zoom-1)*.5-camera.position.x*32,-H*(zoom-1)*.5+12*sin(t*.5),W*zoom,H*zoom)
 ctx.restore()
 renderer.render(scene,camera)
 ctx.drawImage(renderer.domElement,0,0)
 atmosphere(t)
 if(t>=17.5)sparks(t)
 if(t<1){ctx.fillStyle='rgba(8,14,23,'+(1-ease(t,0,1))+')';ctx.fillRect(0,0,W,H)}
}
window.frame=t=>{
 if(t>=25)finale(t)
 else render(t)
 return canvas.toDataURL('image/jpeg',.955).split(',')[1]
}
window.ready=true
// Grazing sunlight scattered by the soft pile, with a cool edge on the far side.
const fur=new Set()
scene.traverse(o=>{
 if(!o.material?.vertexColors||fur.has(o.material))return
 fur.add(o.material)
 const compile=o.material.onBeforeCompile
 o.material.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float rim=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.0);
   float sun=max(0.,dot(normal,vec3(-.74,.67,0.)));
   outgoingLight+=rim*diffuseColor.rgb*(vec3(.28,.64,1.4)+sun*vec3(13.,6.,1.));
   #include <opaque_fragment>
  `)
 }
})
const fire=put(scene,new T.PointLight(0xff7821,0,1.8,2))
const vine=mesh(scene,new T.CylinderGeometry(.008,.006,1),0x557038)
function story(t){
 if(t<12){
  const swing=ease(t,7.65,9.57),flip=ease(t,9,9.7),hit=pulse(t,10.12,.24)
  const jump=.32*sin(PI*flip)
  const x=1.02-.84*swing-.14*hit,y=.68*(1-swing)+jump+.064*pulse(t,9.88,.085)
  const angle=2*PI*flip+.49*(1-swing)+.43*hit
  actor(G,t,x+.18*sin(angle),y+.18*(1-cos(angle)),.069,-.4*(1-swing),angle,0,-.3*hit,.24*sin(t*6))
  arms(G,2.66-2.15*swing+hit,.23)
  G.root.getObjectByName('left_shoulder').rotation.z+=ease(t,10.35,10.8)*(1.56+.32*sin(t*18))
  if(t<9){
   vine.visible=true
   vine.rotation.z=.5*(1-swing)
   vine.position.set(x-.14-.5*sin(vine.rotation.z),y+.68,.07)
  }
  actor(M,t,-.15,0,-.065,.2,.14*hit,-.31+.67*swing,.42,-.15*hit)
  arms(M,.48+.81*hit,1.23*hit)
  if(t<9.58)shot(x,y+.185,.06,.77+.46*swing,.04,.17*swing)
  else shot(.008,.313,0,1.23-.09*ease(t,10,12),.095,-.14+.11*(t-9.58))
 }else if(t<14.16){
  const hop=.074*Math.max(0,sin((t-12)*7))**2
  actor(Ham,t,0,-.202+hop,.61,.26-.55*ease(t,12.5,13.6),.09*sin(t*10),-.085,.08,.15*sin(t*7))
  Ham.root.getObjectByName('bellPivot').rotation.z=.55*sin(15*t)
  arms(Ham,.34+hop*13,.81)
  shot(0,-.075,.61,.52-.045*ease(t,12,14.16),.04,-.23+.17*(t-12))
 }else if(t<17.5){
  const lift=ease(t,14.15,15.57),up=ease(t,16.12,17)
  actor(M,t,-.16,0,-.054,.18,.06,.38-.72*up,.2+.29*up,-.18+.32*up)
  arms(M,.66,1.32-.89*lift)
  actor(G,t,.18,0,.015,-.24,-.09,.33-.8*up,-.22+.92*up,.15)
  actor(Ham,t,-.03,.24*sin(PI*lift),.27-.11*lift,0,.17*sin(t*10)*(1-lift),-.39*up,up*.41)
  shot(0,.15+.15*lift,.11,.82+.49*lift,.12,.19-.12*(t-14))
 }else if(t<21){
  stump.visible=false
  const fly=ease(t,17.5,20.45),dive=ease(t,20.45,21)
  dragon(t,.66-1.13*fly,.65+.07*sin(t*4)-.25*dive,0,-1.25+1.18*fly,.24*sin(t*5))
  shot(P.root.position.x-.18+.18*fly,.81+.05*sin(t*4)-.24*dive,0,1.33-.69*fly-.29*dive,-.09)
 }else{
  const arrive=ease(t,20.96,21.85),hit=pulse(t,21.87,.24),burst=ease(t,21.67,23.7),settle=ease(t,23.4,24.94)
  const air=burst-settle
  actor(M,t,-.158+.055*settle,0,-.08,.1,.15*hit+.13*air,.08-.32*air,.3-.3*settle,.19*settle)
  arms(M,.55+1.48*burst-1.06*settle,.66*settle)
  actor(G,t,.18-.081*hit+.09*air-.04*settle,.31*air+.075*settle,.05,-.24,-.14-.65*air,.11,-.18,.19)
  arms(G,.51+1.56*burst-1.2*settle,.24)
  actor(Ham,t,-.025-.235*burst-.14*air,.42*air+.09*settle,.17,0,.54*air+.14*settle,-.2,-.12)
  Ham.root.getObjectByName('bellPivot').rotation.z=sin(8*t)*.56
  dragon(t,.98-.74*arrive-.31*settle,.83-.58*arrive+.21*air-.202*settle,.164,-1+.71*arrive+.49*settle,.48*arrive-.62*settle)
  const push=ease(t,23,24.98)
  shot(0,.305+.11*air+.016*push,0,1.39+.41*air-.11*push,.077,-.18+.34*burst-.16*settle)
 }
}
function dragon(t,x,y,z,yaw,roll){
 actor(P,t,x,y,z,yaw,roll,.09*sin(t*9))
 P.root.traverse(o=>{
  if(o.name==='wing'){
   const s=Math.sign(o.scale.x)
   o.rotation.y=s*(.7*sin(15*t)+.25)
   o.rotation.z=s*(.31*cos(15*t)+.14)
  }
 })
 fire.position.set(x+.12,y+.15,z+.08)
 fire.intensity=(.052+.017*sin(32*t))*(1-ease(t,22.6,24.86))
}
function sparks(t){
 const centre=P.root.position.clone()
 centre.y+=.095
 centre.project(camera)
 const x=(centre.x+1)*640,y=(1-centre.y)*360
 const explode=ease(t,21.65,22.32)
 ctx.save()
 ctx.globalCompositeOperation='lighter'
 ctx.globalAlpha=1-ease(t,23,24.95)
 for(const [a,b,r,q] of dust){
  const u=(r+(t-17.5)*(1.15-.92*explode))%1
  const sx=x+(112+(690+120*cos(q))*u)*(1-explode)+cos(q)*u*780*explode
  const sy=y+sin(q+u*4)*u*110+explode*(sin(q)*u*540+u*u*130)
  const size=(2+a/172)*(1-u)
  ctx.fillStyle='#ff7b2033'
  ctx.beginPath();ctx.arc(sx,sy,size*2,0,PI*2);ctx.fill()
  ctx.fillStyle='#ffb834'
  ctx.beginPath();ctx.arc(sx,sy,size*.54,0,PI*2);ctx.fill()
 }
 ctx.restore()
}
let photograph
function finale(t){
 if(!photograph){
  render(599/24)
  photograph=document.createElement('canvas')
  photograph.width=W;photograph.height=H
  photograph.getContext('2d').drawImage(canvas,0,0)
 }
 const pull=ease(t,25.15,27.1),pop=ease(t,28.04,28.8)
 ctx.save()
 ctx.filter='blur(9px) brightness(.69)'
 ctx.drawImage(bg,-65,-37,W+130,H+74)
 ctx.restore()
 atmosphere(t)
 if(pop>0){
  for(const toy of [M,Ham,G,P])toy.root.visible=toy.shadow.visible=false
  stump.visible=false
  actor(Ham,t,0,0,0,-.08,.08,-.04,.19,.16*sin(t*8))
  Ham.shadow.visible=false
  shot(0,.12,0,.41)
  renderer.render(scene,camera)
  ctx.save()
  ctx.translate(343,318-178*pop-16*pulse(t,28.69,.11))
  ctx.rotate(-.075)
  ctx.drawImage(renderer.domElement,-355,-200,710,400)
  ctx.restore()
 }
 ctx.save()
 ctx.translate(640-283*pull,360+37*pull+12*pulse(t,27.1,.09))
 ctx.rotate(-.081*pull)
 const scale=1-.32*pull
 ctx.scale(scale,scale)
 const width=W-462*pull
 ctx.shadowColor='#1812249e';ctx.shadowBlur=48;ctx.shadowOffsetY=26
 ctx.fillStyle='#fffae7'
 ctx.fillRect(-width/2-23,-383,width+46,794)
 ctx.shadowColor='transparent'
 ctx.drawImage(photograph,(W-width)/2,0,width,H,-width/2,-360,width,H)
 ctx.restore()
 const title=ease(t,26.6,27.52)+.045*pulse(t,27.47,.13)
 if(title>0){
  ctx.save()
  ctx.translate(932,370)
  ctx.rotate(-.06)
  ctx.scale(title,title)
  ctx.textAlign='center'
  ctx.font='700 148px Fredoka'
  ctx.lineJoin='round'
  ctx.strokeStyle='#472336';ctx.lineWidth=23;ctx.strokeText('Cuddlys',0,35)
  ctx.strokeStyle='#fff3be';ctx.lineWidth=20;ctx.strokeText('Cuddlys',0,26)
  const gold=ctx.createLinearGradient(0,-85,0,41)
  gold.addColorStop(0,'#ffe177');gold.addColorStop(1,'#ed731e')
  ctx.fillStyle=gold;ctx.fillText('Cuddlys',0,26)
  ctx.setLineDash([4,5]);ctx.lineWidth=2.4;ctx.strokeStyle='#bc4c20';ctx.strokeText('Cuddlys',0,26)
  ctx.font='700 33px Fredoka';ctx.letterSpacing='4px'
  ctx.fillStyle='#fff6da';ctx.fillText('THE PERFECT PICTURE',0,110)
  for(const [x,y] of [[-222,-116],[151,-122],[247,79]]){
   ctx.save();ctx.translate(x,y);ctx.rotate(.15*sin(7*t+x))
   const s=1+.25*sin(7*t+x);ctx.scale(s,s)
   ctx.fillStyle='#ffdb6e'
   ctx.fill(new Path2D('M0 -32 Q3 -3 21 0 Q3 3 0 32 Q-3 3 -21 0 Q-3 -3 0 -32'))
   ctx.restore()
  }
  ctx.restore()
 }
 ctx.fillStyle='rgba(255,252,231,'+(1-ease(t,25,25.67))+')'
 ctx.fillRect(0,0,W,H)
}
