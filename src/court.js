import * as T from 'three'
import {createMonty} from './monty.js'
import {createGeorge} from './george.js'
import {createHamish} from './hamish.js'
import {createPerogi} from './perogi.js'
import {clamp,side,sample} from './rally.js'

import {stadium} from './stadium.js'
import {animatePlayer} from './tennis-motion.js'
const pi=Math.PI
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
// Sweep a tapered ribbon through the racket's actual path, also in slow motion.
function swingTrail(scene,col){
 const geo=new T.BufferGeometry(),points=new Float32Array(18*3),colors=new Float32Array(18*4)
 const index=[]
 for(let j=0;j<8;j++){
   const k=j*2
   index.push(k,k+1,k+2,k+1,k+3,k+2)
 }
 geo.setIndex(index)
 geo.setAttribute('position',new T.BufferAttribute(points,3))
 geo.setAttribute('color',new T.BufferAttribute(colors,4))
 const ribbon=mesh(scene,geo,new T.MeshBasicMaterial({transparent:true,vertexColors:true,side:T.DoubleSide,depthWrite:false}),0,0,0)
 ribbon.frustumCulled=false
 const history=[],color=new T.Color()
 return (bat,p,t,active)=>{
   if(!active||t<history[0]?.time||t-history[0]?.time>.16)history.length=0
   ribbon.visible=active
   if(!active)return
   if(!history.length||history[0].time!==t){
     const v=new T.Vector3(0,1,0).applyQuaternion(bat.quaternion)
     history.unshift({time:t,outer:bat.position.clone().addScaledVector(v,1.46),inner:bat.position.clone().addScaledVector(v,.86)})
     if(history.length>9)history.pop()
   }
   color.set(p.contact?.star?'#ffda39':col)
   history.forEach(({time,outer,inner},j)=>{
     outer.toArray(points,6*j);inner.toArray(points,6*j+3)
     const a=Math.max(0,1-(t-time)/.15)*Math.min(1,(.4-p.swing)*9)
     colors.set([1,1,1,a*.85,color.r,color.g,color.b,.03*a],8*j)
   })
   geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true
   geo.setDrawRange(0,6*(history.length-1))
 }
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
   const toy=fn(.115),h=[2.36,1.94,2.12,2.18][i]
   toy.root.scale.multiplyScalar(h/toy.data.measurements.height)
   scene.add(toy.root)
   camera.position.set(0,h*.65,h*1.25);camera.lookAt(0,h*.52,0)
   renderer.render(scene,camera)
   toy.img=canvas.toDataURL()
   toy.root.visible=false
   return toy
 })
 scene.background=new T.Color('#218adf');scene.fog=new T.FogExp2(0xb8edff,.014)
 const park=stadium(scene,texture,mesh,board)
 function expression(kind){
   const sprite=new T.Sprite(new T.SpriteMaterial({map:texture(128,128,c=>{
     c.lineJoin=c.lineCap='round'
     c.beginPath()
     if(kind===0){
       c.moveTo(64,111);c.bezierCurveTo(-56,36,45,-9,64,39)
       c.bezierCurveTo(83,-9,184,36,64,111)
     }else if(kind===1){
       for(let j=0;j<4;j++){
         c.moveTo(51,11);c.quadraticCurveTo(52,53,11,51)
         c.translate(128,0);c.rotate(pi/2)
       }
     }else{
       for(let i=0;i<10;i++){
         const r=i%2?28:55
         c.lineTo(64+Math.sin(i*pi/5)*r,64-Math.cos(i*pi/5)*r)
       }
       c.closePath()
     }
     c.strokeStyle='white';c.lineWidth=kind===1?25:13;c.stroke()
     if(kind===1){c.strokeStyle='#fc4223';c.lineWidth=14;c.stroke()}
     else{c.fillStyle=kind?'#ffcf12':'#ff3263';c.fill()}
   }),transparent:true,depthWrite:false}))
   scene.add(sprite);return sprite
 }
 const moods=[expression(0),expression(1),expression(2),expression(0),expression(2)]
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
 const props=teams.map((col,i)=>({bat:racket(scene,i),sweep:swingTrail(scene,col),ring:ring(.88,col),shade:shadow(1.9)}))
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
   const show=lobby||win>=0,portrait=aspect<.84
   park(t,m,ids.map(id=>toys[id].data.name),show,aspect)
   const mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep
   if(show){
     const close=win>=0?smooth(t,1.45,2.42)*(1-smooth(t,4.2,5.25)):0
     const focus=win>=0?-side(win)*mix(portrait?0:.15,1.36,close):0
     camera.position.set(Math.sin(t*.42)*.45+focus,1.65,8+(h<670?7.45:6.92)-close*(portrait?3.1:2.14))
     camera.lookAt(focus,win>=0?(portrait?1.3:.94+close*.25):h<570?1.14:h<670?.86:1.02,8)
     camera.fov=2*Math.atan(Math.max(.413,(portrait?.49:.51)/aspect))*180/pi
   }else if(replay){
     // Track down the sideline, tightening on the final bounce.
     const close=smooth(Math.abs(b.z),1,7)
     camera.position.set(6.8+Math.sin(t*.6),5.6,11+b.z*.67)
     camera.lookAt(b.x*.82,1.18,b.z*.87)
     camera.fov=2*Math.atan((.46-.10*close)*Math.max(1,.91/aspect))*180/pi
   }else{
     const near=m.players[0],far=m.players[1]
     const serving=m.server===0&&m.hits<2
     const intro=serving?1-smooth(f?f.t+.25:near.charge*.49,.04,.84):0
     const push=smooth(b.z,-7,7)
     const follow=clamp(.34*near.x+.23*b.x+.14*far.x,-3.2,3.2)
     const wide=Math.max(0,Math.abs(near.x)-3.3)
     const track=mix(follow,near.x*.88,intro)
     const height=portrait?mix(16.3,6.9,intro):mix(9.65-1.2*push,3.65,intro)
     const distance=portrait?mix(13.6,13.75,intro):mix(21.7-push*1.7+wide*.53,14.55,intro)
     camera.position.set(track,height,distance)
     camera.lookAt(track*(portrait?.85:.52),portrait?mix(0,1,intro):mix(1.06,.98,intro),portrait?mix(1.32,3.7,intro):mix(1.28,4.35,intro))
     const width=portrait?mix(.337,.295,intro)/aspect:Math.max(.36,.49/aspect)
     camera.fov=2*Math.atan(width+wide*.008)*180/pi
   }
   camera.updateProjectionMatrix()
   toys.forEach(a=>a.root.visible=false)
   ids.forEach((id,i)=>{
     const {bat,ring,shade}=props[i],toy=toys[id],p=m?.players[i]
     const {x,z}=animatePlayer(toy,bat,i,m,t,win)
     props[i].sweep(bat,p,t,!show&&p.swing<.4)
     ring.position.set(x,.023,z);shade.position.set(x,.017,z)
     ring.material.color.set(m?.power[i]>=1?'#ffdb30':teams[i])
     ring.scale.setScalar(1+Math.min(.18,p?.charge||0))
   })
   moods.forEach((sprite,j)=>{
     const grumpy=j===1,person=grumpy?1-win:win
     const age=(t+j*.33)%1.52
     const size=(grumpy?.51:.41)*Math.sin(pi*age/1.52)
     sprite.visible=win>=0&&(!grumpy||t<1.54)
     sprite.scale.setScalar(size)
     if(sprite.visible){
       const toy=toys[ids[person]]
       toy.root.getObjectByName('neck').getWorldPosition(sprite.position)
       sprite.position.y+=.38
       sprite.position.x+=(grumpy?-.59:(j%2?1:-1)*(.38+.24*age))-.09
       sprite.position.y+=(grumpy?.53:.42+age*.55)
       sprite.position.z=8.95
       sprite.material.rotation=(grumpy?.29:.17)*Math.sin(11*t+j)
     }
   })
   spot.visible=ball.visible=!show
   target.visible=!show&&!!f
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
     o.visible=!show&&u>0
     if(o.visible){
       const v=sample(f,u)
       o.position.set(v.x,v.y,v.z);o.material.color.set(color)
       o.scale.setScalar(1-i/17);o.material.opacity=.8-i*.047
     }
   })
   sparks.forEach((o,i)=>{
     const bounce=f&&f.t>f.duration,u=bounce?f.t-f.duration:f?.t
     o.visible=!show&&u<.33
     if(!o.visible)return
     const a=i*2.4,r=u*(f.star?8:4)
     o.position.set((bounce?f.tx:f.x)+r*Math.cos(a),(bounce?.12:f.y)+u*(i%6-1)-4*u*u,(bounce?f.tz:f.z)+r*Math.sin(a))
     o.scale.setScalar(1-u*3);o.material.color.set(i%2?color:'white')
   })
   renderer.render(scene,camera)
 }
 return {toys,render}
}
