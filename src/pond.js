import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {createMonty} from './monty.js'
import {createGeorge} from './george.js'
import {createHamish} from './hamish.js'
import {createPerogi} from './perogi.js'
import {score,house,clamp} from './ice.js'

export const colors=['#f3454c','#147dec','#ffae12','#9747ec']
const pi=Math.PI,rand=Math.random
function map(w,h,paint){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 paint(c.getContext('2d'))
 const t=new T.CanvasTexture(c)
 t.colorSpace=T.SRGBColorSpace
 return t
}
function ice(c){
 c.scale(100,100)
 c.translate(5,18)
 const g=c.createLinearGradient(0,-18,0,4)
 ;['#69b5d9','#b1ecff','#84d2f2','#509dd0'].forEach((v,i)=>g.addColorStop(i/3,v))
 c.fillStyle=g;c.fillRect(-5,-18,10,22)
 function ring(x,y,r,color,width=0){
   c.beginPath();c.arc(x,y,r,0,pi*2)
   if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
   else{c.fillStyle=color;c.fill()}
 }
 for(let i=0;i<450;i++){
   c.save();c.translate(10*rand()-5,22*rand()-18);c.scale(1,.35)
   ring(0,0,rand()*2,i%2?'#ffffff0e':'#0062ba09');c.restore()
 }
 c.fillStyle='#ffffff98'
 for(const x of [-4.75,-.018,4.71])c.fillRect(x,-18,.04,22)
 for(const y of [-17,-13,-4,-.02])c.fillRect(-5,y,10,.05)
 for(const y of [-17,-4]){
   c.fillStyle='#2072ab80';c.fillRect(-5,y+.05,10,.08)
 }
 ring(0,-house,3.27,'#ffffff')
 ring(0,-house,3.18,'#1776cf')
 ring(0,-house,2.04,'#fffbeb')
 ring(0,-house,.96,'#ff5256')
 ring(0,-house,.93,'#fa434b')
 ring(0,-house,.24,'#fffbeb')
 ring(0,0,1.16,'#ffffffbe',.05)
 ring(0,0,1.32,'#ffffff76',.025)
 for(let i=0;i<60;i++){
   const a=i*pi/30
   ring(3.49*Math.cos(a),-house+3.49*Math.sin(a),i%5?.028:.075,'#ffffffce')
 }
 c.font='bold .52px Fredoka';c.textAlign='center';c.textBaseline='middle'
 for(const d of [-1,1])for(const [x,n] of [[2.61,1],[1.48,3],[.6,5]]){
   c.fillStyle=n===3?'#1962a1':'white';c.fillText(n,d*x,-house)
 }
 for(const x of [-4.25,4.25])for(let i=0;i<5;i++){
   c.fillStyle='#ffffffaa';c.beginPath()
   c.moveTo(x-.28,-5-i*.53);c.lineTo(x,-5.26-i*.53);c.lineTo(x+.28,-5-i*.53);c.lineTo(x,-5.12-i*.53);c.fill()
 }
 for(let i=0;i<5400;i++){
   const x=rand()*10-5,y=rand()*22-18
   c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()-.5,y-rand()*1.8)
   c.strokeStyle=i%3?'#ffffff30':'#3179af1c';c.lineWidth=.004+rand()*.009;c.stroke()
 }
 for(let i=0;i<13000;i++)ring(rand()*10-5,rand()*22-18,rand()*.018,'#ffffff70')
 for(const d of [-1,1])for(let i=0;i<5;i++){
   const x=d*5,y=-16+i*4
   const light=c.createRadialGradient(x,y,0,x,y,2.3)
   light.addColorStop(0,'#ffe997af');light.addColorStop(1,'#fffde100')
   c.fillStyle=light;c.fillRect(x-2.3,y-2.3,4.6,4.6)
 }
}
function mesh(parent,geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
}
const basic=opts=>new T.MeshBasicMaterial(opts)
const box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,10)
function shape(p,geo,color,x,y,z,w=1,h=1,d=w){
 const m=mesh(p,geo,new T.MeshLambertMaterial({color}),x,y,z)
 m.scale.set(w,h,d);return m
}
// Batch static scenery and resting riders into one draw per object.
function batch(group){
 group.updateMatrixWorld(true)
 const parts=[]
 group.traverseVisible(m=>{
   if(!m.isMesh||m.material.vertexColors||m.material.transparent)return
   const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
   for(const k in geo.attributes)if(!['position','normal'].includes(k))geo.deleteAttribute(k)
   geo.applyMatrix4(m.matrixWorld)
   const data=new Float32Array(geo.attributes.position.count*3)
   if(Array.isArray(m.material)){
     for(const {start,count,materialIndex} of geo.groups)
       for(let j=start;j<start+count;j++)m.material[materialIndex].color.toArray(data,j*3)
   }else for(let j=0;j<data.length;j+=3)m.material.color.toArray(data,j)
   geo.setAttribute('color',new T.BufferAttribute(data,3))
   parts.push(geo)
 })
 return new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true}))
}
const glow=map(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'white');g.addColorStop(.2,'#ffffff77');g.addColorStop(1,'#ffffff00')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
function scenery(scene){
 const trees=new T.Group(),lights=[]
 const cone=new T.ConeGeometry(1,1,9),rock=new T.DodecahedronGeometry()
 function pine(x,z,h){
   shape(trees,box,0x613b3d,x,.55,z,h*.11,1.4)
   for(let j=0;j<3;j++){
     const w=h*(.29-j*.053),y=h*(.35+j*.225)
     shape(trees,cone,j%2?0x126068:0x135067,x,y,z,w,h*.48)
     shape(trees,cone,0xe0f4ff,x,y+h*.065,z,w*.96,h*.43)
   }
 }
 const bulb=(x,y,z)=>lights.push(x,y,z)
 function rope(x,z,X,Z){
   const points=[]
   for(let i=0;i<=24;i++){
     const t=i/24,p=new T.Vector3(x+(X-x)*t,3.3-3.6*t*(1-t),z+(Z-z)*t)
     points.push(p)
     if(i%2)bulb(p.x,p.y-.085,p.z)
   }
   shape(trees,new T.TubeGeometry(new T.CatmullRomCurve3(points),24,.022,5),0x193853,0,0,0)
 }
 shape(trees,box,0xc2e6ff,0,-.56,-12,90,1,80)
 for(let i=0;i<80;i++)pine(rand()*56-28,-21-rand()*17,3+rand()*10)
 for(const d of [-1,1]){
   for(let i=0;i<65;i++)pine(d*(8+rand()*14),rand()*24-20,2+rand()*6)
   for(let i=0;i<32;i++)shape(trees,rock,0xe2f5ff,d*(6.5+rand()),.1,4-i*.72,1.4,.4+rand()*.65,1.35)
   shape(trees,box,0x633331,d*5.18,.165,-7,.36,.4,22)
   for(let i=0;i<22;i++){
     shape(trees,box,i%2?0xcb7745:0xe39d62,d*5.19,.32,3.5-i,.38,.23,.985)
     shape(trees,box,0xeaffff,d*5.19,.47,3.5-i,.44,.11,1)
   }
   for(let z=-18;z<=3;z+=7){
     shape(trees,box,0x75423d,d*6.1,1.6,z,.23,3.5)
     shape(trees,ball,0xffffff,d*6.1,3.43,z,.23,.14)
     if(z<3)rope(d*6.1,z,d*6.1,z+7)
   }
   for(let z=-16;z<=0;z+=4){
     const x=d*5.25
     shape(trees,box,0x243451,x,.76,z,.46,.64)
     shape(trees,box,0xffbd52,x,1.23,z,.38,.45)
     shape(trees,cone,0x27405a,x,1.59,z,.47,.35)
     shape(trees,cone,0xf3ffff,x,1.67,z,.39,.29)
     bulb(x,1.24,z)
   }
 }
 rope(-6.1,-18,0,-18);rope(0,-18,6.1,-18)
 shape(trees,box,0x603633,0,1.6,-18,.22,3.5)
 for(let i=0;i<20;i++)shape(trees,rock,0xffffff,i-10,0,-18.8,1.46,.65+rand()*.55,1.42)
 scene.add(batch(trees))
 const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lights,3))
 for(const size of [.22,1.45]){
   scene.add(new T.Points(geo,new T.PointsMaterial({size,color:size<1?0xfffce0:0xffa629,map:size>1?glow:null,transparent:true,blending:T.AdditiveBlending,depthWrite:false})))
 }
 const pos=new Float32Array(2100)
 for(let i=0;i<pos.length;i+=3){pos[i]=rand()*36-18;pos[i+1]=rand()*13;pos[i+2]=rand()*27-21}
 const snow=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(pos,3)),new T.PointsMaterial({map:glow,size:.15,opacity:.88,transparent:true,depthWrite:false}))
 scene.add(snow)
 return (dt,t)=>{
   for(let i=1;i<pos.length;i+=3)pos[i]=(pos[i]+13-dt*(.6+i%7*.105))%13
   snow.position.x=Math.sin(t*.53)
   snow.geometry.attributes.position.needsUpdate=true
 }
}

function sled(color){
 const g=new T.Group()
 for(const [y,r,h,c] of [[.075,.47,.12,0x472d39],[.16,.53,.11,color],[.23,.525,.04,0xffffff],[.275,.51,.065,0xbe6731],[.32,.47,.035,0xfbb85e]]){
   shape(g,new T.CylinderGeometry(r,r,h,36),c,0,y,0)
 }
 for(const d of [-1,1])shape(g,box,0x743429,d*.28,.342,0,.018,.01,.72)
 return batch(g)
}
export function pond(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 const camera=new T.PerspectiveCamera(52,1,.1,85),scene=new T.Scene()
 scene.add(new T.HemisphereLight(0xfff9fd,0xffd4c3,1.55))
 for(const [x,y,z,power,col] of [[-5,7,4,1.84,0xfff2df],[4,4,-6,2.3,0xbee6ff]]){
   const l=new T.DirectionalLight(col,power);l.position.set(x,y,z);scene.add(l)
 }
 const riders=[createMonty,createHamish,createGeorge,createPerogi].map((fn,i)=>{
   const toy=fn(.085),root=toy.root
   root.scale.multiplyScalar([1.64,1.05,1.36,1.32][i]/toy.data.measurements.height)
   const rest=batch(root)
   scene.add(root)
   renderer.setSize(176,176,false)
   const height=[.99,.59,.78,.72][i]
   camera.position.set(0,height+.22,1.59);camera.lookAt(0,height,0)
   renderer.render(scene,camera)
   const img=canvas.toDataURL()
   scene.remove(root)
   return {...toy,img,rest,base:sled(colors[i])}
 })
 scene.background=new T.Color(0x6998c9)
 scene.fog=new T.FogExp2(0x729acc,.028)
 const snowfall=scenery(scene)
 const plane=(parent,w,h,mat,x,y,z)=>{
   const obj=mesh(parent,new T.PlaneGeometry(w,h),mat,x,y,z)
   obj.rotation.x=-pi/2;return obj
 }
 const floor=map(1000,2200,ice)
 floor.anisotropy=4
 plane(scene,10,22,basic({map:floor}),0,0,-7)
 const posts=Array.from({length:3},()=>{
   const g=new T.Group()
   for(const [y,w,h,c] of [[.35,.52,.7,0x984b30],[.47,.53,.15,0xffb120],[.76,.57,.16,0xffffff]])
     shape(g,new T.CylinderGeometry(w,w,h,18),c,0,y,0)
   const post=batch(g);scene.add(post);return post
 })
 const shadow=basic({map:glow,transparent:true,color:0x113661,depthWrite:false,opacity:.94})
 const pieces=Array.from({length:12},()=>{
   const group=new T.Group(),body=new T.Group()
   scene.add(group);group.add(body)
   const podium=shape(group,new T.CylinderGeometry(.54,.58,1,40),0xffb62c,0,0,0)
   plane(group,2.5,2.1,shadow,.08,.014,-.08)
   const rim=mesh(group,new T.RingGeometry(.565,.65,40),basic({color:0xffffff}),0,.02)
   rim.rotation.x=-pi/2
   return {group,body,rim,podium}
 })
 const dot= new T.CircleGeometry(.078,12)
 dot.rotateX(-pi/2)
 const dots=new T.InstancedMesh(dot,basic({color:0x164879}),130)
 dots.frustumCulled=false;scene.add(dots)
 const marker=mesh(scene,new T.RingGeometry(.43,.52,48),basic({color:0xffffff}),0,.035)
 marker.rotation.x=-pi/2
 const tracks=new T.InstancedMesh(dot,basic({color:0xffffff,transparent:true,opacity:.44,depthWrite:false}),480)
 tracks.frustumCulled=false;scene.add(tracks);tracks.count=0
 const mat=new T.Matrix4()
 let cursor=0
 const flecks=Array.from({length:96},()=>({life:0}))
 const spray=new T.InstancedMesh(new T.OctahedronGeometry(.055),basic({color:0xfffcea}),flecks.length)
 spray.frustumCulled=false;scene.add(spray)
 let spark=0
 function burst(s,n){
   for(let i=0;i<n;i++){
     const a=rand()*2*pi
     Object.assign(flecks[spark++%flecks.length],{x:s.x,y:.1,z:-s.y,u:Math.sin(a)*3,v:rand()*4,w:Math.cos(a)*3,life:.22+rand()*.3})
   }
 }
 function guide(path,target,limited){
   marker.material.visible=!limited
   if(limited)path=path.slice(0,9)
   dots.count=Math.min(path.length,130)
   path.slice(0,dots.count).forEach(([x,y],i)=>dots.setMatrixAt(i,mat.makeTranslation(x,.034,-y)))
   dots.instanceMatrix.needsUpdate=true
   marker.position.set(target.x,.035,-target.y)
   marker.material.color.set(target.out?0xe73346:score(target)?0xffdc35:0xffffff)
 }
 const ray=new T.Raycaster(),icePlane=new T.Plane(new T.Vector3(0,1,0),0)
 function pick(x,y){
   ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera)
   const p=ray.ray.intersectPlane(icePlane,new T.Vector3())
   return p&&{x:p.x,y:-p.z}
 }
 let focus=0,side=0,zoom=0,prev=''
 function render({stones,layout,view,aim,follow,dt,t,sweeping,winners=[]}){
   const aspect=innerWidth/innerHeight,portrait=aspect<.85
   if(canvas.width!==Math.floor(innerWidth*renderer.getPixelRatio())||canvas.height!==Math.floor(innerHeight*renderer.getPixelRatio())){
     renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
     renderer.setSize(innerWidth,innerHeight,false)
   }
   camera.aspect=aspect
   posts.forEach((m,i)=>{
     m.visible=!!layout[i]
     if(m.visible)m.position.set(layout[i][0],0,-layout[i][1])
   })
   const show=view==='lobby'||view==='win'
   const top=view==='top'
   const active=stones.at(-1)
   const blend=prev!==view?1:1-Math.exp(-dt*4)
   prev=view
   const settled=follow&&(active.out||(!active.u&&!active.v))
   focus+=((settled?12:follow?clamp(active.y,0,13):0)-focus)*blend
   side+=((follow&&!settled?active.x*.65:0)-side)*blend
   zoom+=((follow?1:0)-zoom)*blend
   camera.clearViewOffset()
   if(show){
     camera.fov=40
     const stacked=innerWidth<=800&&innerHeight>540||aspect<1
     const dist=view==='win'?Math.max(5.3,1.85*stones.length/aspect):stacked?Math.max(7,6.3/aspect):Math.max(6.8,12.3/aspect)
     camera.position.set(0,1+dist*.43,dist)
     camera.lookAt(0,1,0)
     if(view==='win')camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.063,innerWidth,innerHeight)
     else camera.setViewOffset(innerWidth,innerHeight,stacked?0:-innerWidth*.218,stacked?innerHeight*.26:0,innerWidth,innerHeight)
   }else{
     const h=top?18:portrait?13:9
     const z=top?-6:portrait?7:6.4
     const fov=top?Math.max(71,2*Math.atan(.305/aspect)*180/pi):portrait?62:53
     const tilt=top?1.568:portrait?.785:.704
     camera.position.set(side,h-zoom*(h-(portrait?8:5)),z-zoom*(z-5)-focus)
     camera.rotation.set(-(tilt+zoom*((portrait?1.04:.814)-tilt)),0,0)
     camera.fov=fov+zoom*((portrait?83:58)-fov)
     if(!top)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.02,innerWidth,innerHeight)
   }
   camera.updateProjectionMatrix()
   dots.visible=marker.visible=aim
   tracks.visible=!show
   pieces.forEach((piece,i)=>{
     const {group,body,rim}=piece,s=stones[i]
     group.visible=!!s&&!s.out
     if(!group.visible)return
     const r=riders[s.id],live=show||s===active
     if(piece.id!==s.id||piece.live!==live||piece.show!==show||(live&&r.root.parent!==body)){
       body.clear()
       if(piece.base)group.remove(piece.base)
       piece.base=r.base.clone();group.add(piece.base)
       body.add(live?r.root:r.rest.clone())
       Object.assign(piece,{id:s.id,live,show})
     }
     const speed=Math.hypot(s.u,s.v)
     group.position.set(s.x,s.lift||0,-s.y)
     piece.podium.visible=!!s.lift
     piece.podium.scale.y=s.lift||1
     piece.podium.position.y=-(s.lift||0)/2
     const size=show?1:top?.48:1-.42*clamp(s.y/11,0,1)
     body.scale.setScalar(size)
     body.position.y=.34
     body.visible=!top
     piece.base.rotation.y=s.yaw
     body.rotation.set(-.015*speed,s.yaw-.13,.023*s.u+.035*Math.sin(t*4+i))
     rim.material.color.set(colors[s.id])
     if(live){
       const dance=winners.includes(s.id)
       r.pose(t,dance?'dance':show?'wave':speed>1?'jump':'idle',dance?t%20/20:show?(t*.26+i*.29)%1:speed>1?.23+.03*Math.sin(8*t):0)
     }
     if(speed>.1&&follow){
       tracks.setMatrixAt(cursor++%480,mat.makeScale(1.35,1,1.35).setPosition(s.x,.023,-s.y))
       tracks.count=Math.min(cursor,480);tracks.instanceMatrix.needsUpdate=true
       burst(s,sweeping&&live?6:1)
     }
   })
   spray.count=0
   for(const p of flecks){
     if(p.life<=0)continue
     p.life-=dt;p.v-=10*dt;p.x+=dt*p.u;p.y+=dt*p.v;p.z+=dt*p.w
     spray.setMatrixAt(spray.count++,mat.makeTranslation(p.x,p.y,p.z))
   }
   spray.instanceMatrix.needsUpdate=true
   snowfall(dt,t)
   renderer.render(scene,camera)
 }
 return {riders,render,pick,guide,burst,clear(){cursor=tracks.count=0}}
}
