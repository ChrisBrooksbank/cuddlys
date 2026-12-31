import * as T from 'three'
import {createMonty} from './monty.js'
import {createGeorge} from './george.js'
import {createHamish} from './hamish.js'
import {createPerogi} from './perogi.js'
import {clamp,side,sample} from './rally.js'

const pi=Math.PI,rand=Math.random
const teams=['#ff5548','#388bff']
function texture(w,h,draw){
 const c=document.createElement('canvas')
 c.width=w;c.height=h;draw(c.getContext('2d'))
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 return map
}
function mesh(parent,geo,color,x,y,z){
 const obj=new T.Mesh(geo,color.isMaterial?color:new T.MeshStandardMaterial({color}))
 parent.add(obj);obj.position.set(x,y,z)
 return obj
}
function board(parent,w,h,map,x,y,z){
 return mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide}),x,y,z)
}
function paint(c){
 c.scale(64,64);c.translate(16,16)
 c.fillStyle='#12ac91';c.fillRect(-16,-16,32,32)
 for(let n=-16;n<16;n+=2){
   c.fillStyle='#ffffff0e';c.fillRect(n,-16,1,32)
 }
 c.fillStyle='#1671c6';c.fillRect(-5.9,-8,11.8,16)
 c.fillStyle='#218be1';c.fillRect(-5,-8,10,16)
 for(let n=-8;n<8;n+=2){
   c.fillStyle='#ffffff0b';c.fillRect(-5.9,n,11.8,1)
 }
 for(let n=0;n<170000;n++){
   c.fillStyle=n%2?'#ffffff1c':'#0032681d';c.fillRect(rand()*32-16,rand()*32-16,.021,.021)
 }
 c.lineWidth=.078;c.strokeStyle='white'
 c.strokeRect(-5.9,-8,11.8,16);c.strokeRect(-5,-8,10,16)
 c.strokeRect(-5,-4.5,10,9)
 c.fillStyle='white';c.fillRect(-.04,-4.5,.08,9)
 for(const d of [-1,1]){
   c.fillRect(-.04,d*7.9-.1,.08,.2)
   c.save();c.rotate(d*pi/2)
   c.fillStyle='#dcffec85';c.textAlign='center';c.font='700 .59px Fredoka'
   c.fillText('★   CUDDLYS   ★',0,7.55)
   c.restore()
 }
}
function park(scene){
 const floor=mesh(scene,new T.PlaneGeometry(32,32),new T.MeshStandardMaterial({map:texture(2048,2048,paint)}),0,0,0)
 const lawn=mesh(scene,new T.PlaneGeometry(150,150),'#1caf8b',0,-.018,0)
 lawn.rotation.x=-pi/2
 floor.rotation.x=-pi/2;floor.receiveShadow=true
 // Batch the stands, spectators and park by geometry.
 const sphere=new T.SphereGeometry(1,10,7),box=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,8)
 const parts=new Map()
 function add(g,col,x,y,z,a,b=a,d=a,rot=0){
   if(!parts.has(g))parts.set(g,[])
   if(z>=13&&Math.abs(x)<13)return
   const o=new T.Object3D()
   o.position.set(x,y,z);o.scale.set(a,b,d);o.rotation.z=rot;o.updateMatrix()
   parts.get(g).push([o.matrix,new T.Color(col)])
 }
 const palette=['#ff615b','#ffe459','#52dce7','#fff9dc','#ff9fc2']
 const banner=texture(1024,128,c=>{
   c.fillStyle='#184779';c.fillRect(0,0,1024,128)
   c.textAlign='center';c.font='700 86px Fredoka'
   c.fillStyle='#fff8d4';c.fillText('Cuddlys',512,96)
   c.fillStyle='#e5ff55';c.fillText('★   ★',173,96);c.fillText('★   ★',851,96)
 })
 for(const s of [-1,1]){
   add(box,'#145182',0,.65,s*13.5,25,1.3,.5)
   add(box,'#fff5ce',0,1.32,s*13.5,25,.13,.5)
   add(box,'#115482',s*10,.65,0,.5,1.3,27)
   add(box,'#fff5ce',s*10,1.32,0,.55,.13,27)
   for(let i=-1;i<=1;i++){
     if(s<0)board(scene,7.9,1,banner,i*8,.7,s*13.2).rotation.y=s>0?pi:0
     board(scene,7.9,1,banner,s*9.72,.7,i*8).rotation.y=-s*pi/2
   }
   for(let i=0;i<32;i++){
     const x=i*.8-12.4,h=rand()*3
     if(s<0)add(sphere,'#74c7ae',x*3,0,s*27,6,5+h,5)
     if(s<0)add(box,'#9d6140',x*1.6,2,s*18,.45,4,.45)
     if(s<0)add(sphere,i%3?'#60be59':'#98d54b',x*1.6,3.4+h,s*18,1.8,2.6,1.8)
     add(sphere,i%2?'#439954':'#7ac746',s*15,2+h,x*1.5,2.3,3,2.3)
     add(sphere,'#ffffff',x*4,9+h,s*35,4,1.6,2)
     for(let j=0;j<3;j++){
       const z=s*(13.95+j*.86),y=1.53+j*.54
       if(!i)add(box,'#3883ad',0,y-.44,z,26,.6,1)
       const col=palette[Math.floor(rand()*5)]
       add(sphere,col,x,y,z,.35,.37,.33)
       for(const d of [-1,1]){
         add(sphere,col,x+d*.25,y+.26,z,.13)
         add(sphere,'#3d2c45',x+d*.12,y+.04,z-s*.31,.042)
       }
       add(sphere,col,s*(10.6+j*.8),y,x,.38,.45,.38)
       if(!i)add(box,'#3883ad',s*(10.6+j*.8),y-.5,0,1,.6,27)
     }
   }
   for(let i=-3;i<=3;i++){
     const x=i*3.65
     add(box,'white',x,2.85,s*16,.07,5.7,.07)
     add(cone,palette[(i+3)%5],x+.6,5.4,s*16,.42,1.2,.1,-pi/2)
   }
   for(let i=-24;i<=24;i++){
     const z=i*.5
     add(sphere,'#49ad55',s*9.41,.31,z,.51,.55,.51)
     add(sphere,palette[Math.abs(i)%5],s*9.26,.82,z,.14)
   }
   add(box,'#124974',s*6.14,.62,0,.19,1.24,.19)
   add(sphere,'#ffda49',s*6.14,1.26,0,.15)
 }
 for(const [geo,list] of parts){
   const batch=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),list.length)
   list.forEach(([mat,col],i)=>{batch.setMatrixAt(i,mat);batch.setColorAt(i,col)})
   scene.add(batch)
 }
 const net=texture(2048,180,c=>{
   c.fillStyle='#0b284f39';c.fillRect(0,0,2048,180)
   c.fillStyle='#0b284fc4'
   for(let i=0;i<2048;i+=19){c.fillRect(i,0,2,180);c.fillRect(0,i,2048,2)}
   c.fillStyle='#fffef4';c.fillRect(0,0,2048,14);c.fillRect(1020,0,8,180)
 })
 board(scene,12.26,1.04,net,0,.56,0)
 const shadow=board(scene,12.26,.61,net,.24,.012,-.31)
 shadow.rotation.x=-pi/2;shadow.material.color.set('#133373');shadow.material.opacity=.52
}
function racket(scene,i){
 const group=new T.Group()
 scene.add(group)
 const rim=mesh(group,new T.TorusGeometry(.41,.046,8,40),teams[i],0,1.01,0)
 rim.scale.y=1.2
 mesh(group,new T.CylinderGeometry(.051,.064,.56),0x243052,0,.17,0)
 for(const d of [-1,1])mesh(group,new T.CylinderGeometry(.035,.042,.38),teams[i],d*.12,.46,0).rotation.z=-d*.68
 board(group,.8,.96,texture(128,128,c=>{
   c.beginPath();c.arc(64,64,64,0,2*pi);c.clip()
   c.fillStyle='#ffffff55';c.fillRect(0,0,128,128)
   c.fillStyle='white'
   for(let i=0;i<128;i+=11){c.fillRect(i,0,2,128);c.fillRect(0,i,128,2)}
 }),0,1.01,0)
 group.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true})
 return group
}
export function court(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.1,80)
 const sun=new T.DirectionalLight(0xffefd4,2.18)
 sun.position.set(-6,13,7);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.1,far:40})
 sun.shadow.mapSize.setScalar(1536);sun.shadow.normalBias=.022;sun.shadow.bias=-.00025
 scene.add(sun,new T.HemisphereLight(0xfffaff,0xffdfdc,1.78))
 const rim=new T.DirectionalLight(0xcdeaff,1.45);rim.position.set(3,4,-6);scene.add(rim)
 renderer.setSize(160,160,false)
 const toys=[createMonty,createHamish,createGeorge,createPerogi].map((fn,i)=>{
   const toy=fn(.096),h=[2.26,1.76,1.97,2.06][i]
   toy.root.scale.multiplyScalar(h/toy.data.measurements.height)
   scene.add(toy.root)
   camera.position.set(0,h*.65,h*1.25);camera.lookAt(0,h*.52,0)
   renderer.render(scene,camera)
   toy.img=canvas.toDataURL()
   toy.root.visible=false
   return toy
 })
 scene.background=new T.Color('#83dafa');scene.fog=new T.FogExp2(0xb8edff,.014)
 park(scene)
 const shade=texture(64,64,c=>{
   const g=c.createRadialGradient(32,32,0,32,32,32)
   g.addColorStop(0,'#10204abe');g.addColorStop(1,'#10204a00');c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 function shadow(w){
   const o=board(scene,w,w,shade,0,.017,0);o.rotation.x=-pi/2;return o
 }
 function ring(r,color){
   const o=mesh(scene,new T.RingGeometry(r-.06,r,48),new T.MeshBasicMaterial({color}),0,.023,0)
   o.rotation.x=-pi/2;return o
 }
 const props=teams.map((col,i)=>({bat:racket(scene,i),ring:ring(.88,col),shade:shadow(1.9)}))
 const ball=mesh(scene,new T.SphereGeometry(.18,24,16),new T.MeshBasicMaterial({color:0xf5ff29}),0,0,0)
 mesh(ball,new T.TorusGeometry(.178,.013,6,28),'white',0,0,0)
 const spot=shadow(.74),target=ring(.48,'#fff876')
 const trail=Array.from({length:16},()=>mesh(scene,new T.SphereGeometry(.16,8,6),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),0,0,0))
 const sparks=Array.from({length:18},()=>mesh(scene,new T.OctahedronGeometry(.095),new T.MeshBasicMaterial(),0,0,0))
 let w,h
 function render(ids,m,t,replay=false,win=-1){
   if(w!==innerWidth||h!==innerHeight){
     w=innerWidth;h=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,1600/w))
     renderer.setSize(w,h,false);camera.aspect=w/h
   }
   const aspect=w/h,lobby=!m,f=m?.flight,b=m?.ball
   if(lobby){
     camera.position.set(0,2.08,8+(h<670?7.1:6.4))
     camera.lookAt(0,h<570?1.1:h<670?.87:1.04,8);camera.fov=2*Math.atan(Math.max(.424,.54/aspect))*180/pi
   }else{
     const zoom=Math.max(1,(aspect<.85?.94:1.04)/aspect)
     camera.position.set(replay?8:clamp(b.x*.13,-.8,.8),replay?10:aspect<.85?20:13, replay?19:aspect<.85?15:22)
     camera.lookAt(replay?b.x*.42:0,0,replay?b.z*.44:aspect<.85?1:2.4)
     camera.fov=2*Math.atan((replay?.49:.412)*zoom)*180/pi
   }
   camera.updateProjectionMatrix()
   toys.forEach(a=>a.root.visible=false)
   ids.forEach((id,i)=>{
     const {bat,ring,shade}=props[i],toy=toys[id],root=toy.root,p=m?.players[i]
     const x=p?.x??(-side(i)*1.33),z=p?.z??8
     const incoming=m?.turn===i&&f
     const approach=m?.turn===i&&!f?Math.min(1,p.charge*4):incoming&&p.charge?1-T.MathUtils.smoothstep(Math.abs(b.z-p.z),1,3.7):0
     const swing=p?Math.max(.66*approach,Math.sin(pi*clamp((p.swing+.09)/.39,0,1))):0
     const run=p?.pace||0,step=Math.sin(t*17)*run,hand=p?.grip??-side(i)
     const angle=lobby?side(i)*.23:i?0:pi
     root.visible=true
     toy.pose(t,win===i?'dance':'idle',win===i?t%3/3:0)
     root.position.set(x,Math.abs(step)*.115+swing*.1,z)
     root.rotation.set(run*.095,angle+hand*(swing*.79-Math.min(.4,p?.charge||0))+.095*step,-step*.06+(p?.lean||0)*side(i)*.14,'YXZ')
     for(const d of [-1,1]){
       const key=d<0?'right_':'left_'
       const arm=root.getObjectByName(key+'shoulder')
       arm.rotation.z=d*(hand*d>0?1.05:.58)
       arm.rotation.x=hand*d>0?-.48-swing*1.06:step*.72
       root.getObjectByName(key+'ankle').position.z+=d*step*.24
     }
     root.getObjectByName('right_wrist').getWorldPosition(bat.position)
     const left=root.getObjectByName('left_wrist').getWorldPosition(new T.Vector3())
     bat.position.lerp(left,(hand+1)/2)
     bat.position.z-=side(i)*(1-Math.abs(hand))*.74
     bat.rotation.set(.15+swing*.38,angle+hand*(swing*1.56-.32),-hand*(.53+swing*.57),'YXZ')
     if(approach||p?.contact&&p.swing<.26){
       const contact=approach?new T.Vector3(b.x,b.y,b.z):new T.Vector3(x+p.contact.x,p.contact.y,z+p.contact.z)
       const dir=contact.sub(bat.position)
       const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0).applyQuaternion(bat.quaternion),dir.normalize())
       bat.quaternion.premultiply(new T.Quaternion().slerp(q,approach||1-T.MathUtils.smoothstep(p.swing,0,.26)))
     }
     ring.position.set(x,.023,z);shade.position.set(x,.017,z)
     ring.material.color.set(m?.power[i]>=1?'#ffdb30':teams[i])
     ring.scale.setScalar(1+Math.min(.18,p?.charge||0))
   })
   spot.visible=ball.visible=!lobby
   target.visible=!!f
   if(b){
     ball.position.set(b.x,b.y,b.z);ball.rotation.set(t*8,t*5,.4)
     spot.position.set(b.x,.028,b.z)
   }
   if(f){
     target.position.set(f.tx,.029,f.tz)
     target.scale.setScalar(1+.14*Math.sin(t*12))
   }
   const color=f?.star?'#ff9330':f?.type===2?'#ff6bd2':f?.type===1?'#5dffff':'#efff62'
   trail.forEach((o,i)=>{
     const u=f?.t-(i+1)*.009
     o.visible=u>0
     if(o.visible){
       const v=sample(f,u)
       o.position.set(v.x,v.y,v.z);o.material.color.set(color)
       o.scale.setScalar(1-i/17);o.material.opacity=.8-i*.047
     }
   })
   sparks.forEach((o,i)=>{
     const bounce=f&&f.t>f.duration,u=bounce?f.t-f.duration:f?.t
     o.visible=u<.33
     if(!o.visible)return
     const a=i*2.4,r=u*(f.star?8:4)
     o.position.set((bounce?f.tx:f.x)+r*Math.cos(a),(bounce?.12:f.y)+u*(i%6-1)-4*u*u,(bounce?f.tz:f.z)+r*Math.sin(a))
     o.scale.setScalar(1-u*3);o.material.color.set(i%2?color:'white')
   })
   renderer.render(scene,camera)
 }
 return {toys,render}
}