import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {createMonty} from './monty.js'
import {createHamish} from './hamish.js'
import {createGeorge} from './george.js'
import {createPerogi} from './perogi.js'

const pi=Math.PI,vec=(...v)=>new T.Vector3(...v)
function add(parent,obj,x=0,y=0,z=0){
 parent.add(obj);obj.position.set(x,y,z);return obj
}
function texture(w,h,draw){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h;draw(canvas.getContext('2d'))
 const t=new T.CanvasTexture(canvas)
 t.colorSpace=T.SRGBColorSpace
 return t
}
function mesh(parent,geometry,material,...pos){
 return add(parent,new T.Mesh(geometry,material),...pos)
}
const standard=(color,metalness=0,roughness=.6)=>new T.MeshStandardMaterial({color,metalness,roughness})
const white=standard(0xfff3d6,.1,.28),dark=standard(0x152036,.15),rubber=standard(0x141622)
const chrome=standard(0xdce8f3,.84,.21)
const shadow=texture(128,128,c=>{
 const g=c.createRadialGradient(64,64,10,64,64,64)
 g.addColorStop(0,'#100a1add');g.addColorStop(.55,'#190f23a0');g.addColorStop(1,'#190f2300')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
const shade=new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false})
function car(scene,index,blue){
 const group=add(scene,new T.Group()),body=add(group,new T.Group())
 const color=blue?0x0975ff:0xf01e24
 const enamel=standard(color,.36,.21)
 const light=new T.MeshBasicMaterial({color:0xfffac8})
 const brake=new T.MeshStandardMaterial({color:0xff3100,emissive:0xff1500})
 const box=(w,h,d,r,m,...p)=>mesh(body,new RoundedBoxGeometry(w,h,d,3,r),m,...p)
 mesh(group,new T.PlaneGeometry(59,87),shade,0,.28,0).rotation.x=-pi/2
 box(29,6,54,3,dark,0,6,0)
 box(30,12,57,5,enamel,0,11,0)
 box(23,5,23,2,dark,0,16,-3)
 box(29,3,4,1,chrome,0,6,27)
 box(26,3,4,1,chrome,0,6,-27)
 box(15,4,2,1,dark,0,10,28)
 box(34,2.2,7,1,enamel,0,21,-25)
 const flames=[]
 const glow=texture(64,128,c=>{
  const g=c.createLinearGradient(0,0,0,128)
  g.addColorStop(0,'#ffffff');g.addColorStop(.25,'#70efff');g.addColorStop(1,'#147dff00')
  c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(64,0);c.lineTo(32,128);c.fill()
 })
 const jet=new T.MeshBasicMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const wheels=[]
 for(const s of [-1,1]){
  const flame=mesh(body,new T.PlaneGeometry(8,28),jet,8*s,6,-42)
  flame.rotation.x=-pi/2;flame.rotation.z=pi
  flames.push(flame)
  box(2,6,2,.5,dark,s*10,18,-24)
  box(3.4,1,16,.45,white,s*3,16.65,16)
  box(3.4,5,1,.45,white,s*3,14,28)
  box(6,4,3,1.4,chrome,s*10,12.5,26.9)
  box(4.8,2.8,2,1,light,s*10,12.5,27.7)
  box(8,3,2,1,brake,s*8,12,-28)
  box(3,2,4,1,dark,s*15,17,6)
  box(2,2,26,.7,white,s*14.5,10,0)
  for(const z of [-17,17]){
   const w=add(group,new T.Group(),s*14.5,7,z)
   wheels.push(w)
   mesh(group,new T.PlaneGeometry(16,20),shade,s*14.5,.35,z).rotation.x=-pi/2
   for(const [radius,width,mat,x] of [[7,6,rubber,0],[4.8,1,chrome,3],[3.8,1,dark,3.5],[1.8,1,enamel,4]]){
    mesh(w,new T.CylinderGeometry(radius,radius,width,28),mat,x*s).rotation.z=pi/2
   }
   for(let k=0;k<5;k++){
    const a=k*pi*.4
    mesh(w,new T.BoxGeometry(.6,1,2.6),chrome,4*s,-2.6*Math.sin(a),2.6*Math.cos(a)).rotation.x=a
   }
  }
 }
 const driver=[createMonty,createHamish,createGeorge,createPerogi][index](.14)
 const seat=add(body,new T.Group(),0,index===1?14:9,-2)
 driver.root.scale.multiplyScalar([36,29,32,30][index]/driver.data.measurements.height)
 seat.add(driver.root)
 box(2,7,2,1,dark,0,17,8)
 box(9,1.3,1.4,.5,chrome,0,20,8)
 const steering=mesh(body,new T.TorusGeometry(5,.85,8,24),dark,0,20,8)
 steering.rotation.x=-.55
 body.traverse(o=>{if(o.isMesh)o.receiveShadow=true})
 return {group,update(state,p,bend,t){
  group.position.set(p.x,0,p.y)
  group.rotation.y=pi/2-p.angle+state.spin*2*pi+state.slip*Math.sign(bend)*.28
  for(const flame of flames)flame.visible=state.boost>0&&state.held
  body.rotation.z=bend*state.speed*.00034
  seat.rotation.z=bend*state.speed*.00054
  seat.position.y=(index===1?14:9)+Math.sin(state.distance*.15)*state.speed*.00055
  driver.pose(t,'idle',0)
  brake.emissiveIntensity=state.held ? .24 : 2
  for(const w of wheels)w.rotation.x=state.distance/7
 }}
}

function ribbon(track){
 const map=texture(512,1024,c=>{
  c.fillStyle='#454858';c.fillRect(0,0,512,1024)
  for(let i=0;i<41000;i++){
   c.fillStyle=i%2?'#e8ecff15':'#0c052326'
   c.fillRect(Math.random()*512,Math.random()*1024,2,2)
  }
  for(const side of [0,1]){
   c.save()
   if(side){c.translate(512,0);c.scale(-1,1)}
   c.fillStyle='#fff0d8';c.fillRect(0,0,36,1024);c.fillRect(49,0,4,1024)
   c.fillStyle='#ed3533'
   for(let y=0;y<1024;y+=128)c.fillRect(0,y,36,64)
   for(const [w,color] of [[30,'#282938'],[22,'#b5bcc8'],[13,'#101423']]){
    c.fillStyle=color;c.fillRect(153.6-w/2,0,w,1024)
   }
   c.restore()
  }
  c.fillStyle='#fffae5'
  for(let i=0;i<1024;i+=128)c.fillRect(252,i,8,60)
 })
 map.wrapT=T.RepeatWrapping;map.repeat.y=Math.round(track.length/240);map.anisotropy=8
 const positions=[],uv=[],indices=[]
 const count=Math.ceil(track.length/3)
 for(let i=0;i<=count;i++){
  for(const offset of [-60,60]){
   const p=track.at(track.length*i/count,offset)
   positions.push(p.x,0,p.y);uv.push(offset<0?0:1,i/count)
  }
  const n=i*2
  if(i<count)indices.push(n,n+1,n+2,n+1,n+3,n+2)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 return new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:.78}))
}

function landscape(track,index){
 const world=new T.Group()
 const road=ribbon(track);road.receiveShadow=true;world.add(road)
 let seed=334
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const sets=new Map()
 function stamp(shape,color,x,y,z,w,h,d,angle=0){
  if(!sets.has(shape))sets.set(shape,[])
  const matrix=new T.Matrix4().makeRotationY(angle).scale(vec(w,h,d)).setPosition(x,y,z)
  sets.get(shape).push([matrix,new T.Color(color)])
 }
 const ball=(color,x,y,z,w,h,d=w)=>stamp('ball',color,x,y,z,w,h,d)
 const start=track.at(27)
 for(let x=0;x<3;x++)for(let i=0;i<18;i++){
  const p=track.at(27+6*x,6*i-51)
  stamp('box',(x+i)%2?0xfff5db:0x192034,p.x,.08,p.y,6.35,.13,6,-p.angle)
 }
 for(const s of [-1,1]){
  const p=track.at(27,66*s)
  stamp('box',0x243150,p.x,43,p.y,5,86,5)
  stamp('box',0xffcc32,p.x,12,p.y,8,26,8)
 }
 const logo=texture(1024,128,c=>{
  c.fillStyle='#122643';c.fillRect(0,0,1024,128)
  for(let x=0;x<32;x++)for(let y=0;y<4;y++)if((x+y)%2&& (x<6||x>25)){
   c.fillStyle='#fff8dd';c.fillRect(32*x,32*y,32,32)
  }
  c.fillStyle='#ffda45';c.font='italic 900 85px Arial';c.textAlign='center';c.fillText('CUDDLYS',512,96)
 })
 const sign=mesh(world,new T.BoxGeometry(5,18,144),new T.MeshBasicMaterial({map:logo}),start.x,88,start.y)
 sign.rotation.y=-start.angle
 const nearest=(x,z)=>{
  let min=Infinity
  for(let j=0;j<track.length;j+=12){
   const p=track.samples[j];min=Math.min(min,(p.x-x)**2+(p.y-z)**2)
  }
  return Math.sqrt(min)
 }
 const pond=index===0
 if(pond){
  ball(0xffd38b,342,-3,285,165,4,104)
  ball(0x36c8e4,342,-2,285,154,5,95)
  for(let i=0;i<3;i++){
   const x=280+50*i,z=264+random()*55
   ball(0xffc025,x,5,z,19,11,12);ball(0xffcf25,x+11,16,z,10,10)
   ball(0xff6d27,x+21,14,z,6,3,5)
   for(const s of [-1,1])ball(0x172437,x+16,18,z+7*s,1.7,1.7)
  }
 }
 for(let i=0;i<800;i++){
  const x=random()*2100-490,z=random()*1600-500
  if(pond&&Math.hypot((x-342)/180,(z-285)/122)<1)continue
  const distance=nearest(x,z)
  if(distance<94)continue
  const size=Math.min(1,(distance-66)/95)*(.46+random()*.77)
  stamp('box',0x764531,x,18*size,z,10*size,39*size,10*size)
  if(i%3===0){
   ball(i%2?0xc5d547:0x80bd46,x,41*size,z,27*size,32*size)
   ball(0x6eae38,x+15*size,33*size,z,21*size,22*size)
  }else for(let j=0;j<3;j++)stamp('pine',[0x1b694d,0x268555,0x4ca454][j],x,(36+j*18)*size,z,(29-j*5)*size,46*size,(29-j*5)*size)
 }
 for(let i=0;i<700;i++){
  const p=track.at(random()*track.length,(i%2?1:-1)*(66+random()*38))
  if(nearest(p.x,p.y)<64)continue
  const h=2+random()*3
  stamp('box',0x487c31,p.x,h*.5-1,p.y,.7,h+2,.7)
  ball([0xffe6a9,0xffbe22,0xff8068,0x96c52e][i%4],p.x,h,p.y,2.4,1.65)
 }
 for(let d=112;d<track.length;d+=87){
  const side=track.samples[d].bend>0?-1:1
  const p=track.at(d,side*68)
  stamp('box',0xf8edca,p.x,17,p.y,1.5,36,1.5)
  stamp('box',[0xff4742,0xffbe20,0x1c95e7][d%5%3],p.x+8,30,p.y,16,10,1)
 }
 for(let i=0;i<54;i++){
  const a=i*2.4,x=560+Math.sin(a)*1440,z=300+Math.cos(a)*1440
  ball(i%2?0x649ab0:0x508e95,x,-50,z,330,170+random()*340)
  if(i%4===0)for(let k=0;k<4;k++)ball(0xfff9e9,x+k*74,425+random()*42,z,95,63)
 }
 for(const [x,y,z,color] of [[-220,260,650,0xfa4c31],[1220,280,80,0x286aff],[270,190,-460,0xf05992]]){
  ball(color,x,y,z,56,70)
  ball(0xffcd48,x,y,z,57,36)
  stamp('box',0x94513b,x,y-84,z,29,24,29)
 }
 const geometry={box:new T.BoxGeometry(),ball:new T.SphereGeometry(1,10,8),pine:new T.ConeGeometry(1,1,10)}
 for(const [shape,list] of sets){
  const items=new T.InstancedMesh(geometry[shape],new T.MeshLambertMaterial(),list.length)
  list.forEach(([matrix,color],i)=>{items.setMatrixAt(i,matrix);items.setColorAt(i,color)})
  items.castShadow=items.receiveShadow=true;world.add(items)
 }
 world.userData.sign=sign;return world
}

export function speedway(canvas,driver){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(44,1,1,3800)
 const overhead=new T.OrthographicCamera(-600,600,320,-320,1,3000)
 overhead.position.set(560,1250,300);overhead.up.set(0,0,-1);overhead.lookAt(560,0,300)
 scene.fog=new T.FogExp2(0xffebce,.00095)
 const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer)
 scene.environment=pmrem.fromScene(room,.04).texture
 scene.environmentIntensity=.5
 room.dispose();pmrem.dispose()
 const sky=mesh(scene,new T.SphereGeometry(2800,32,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 v;void main(){
   vec3 d=normalize(v);float sun=max(0.,dot(d,normalize(vec3(-1.,.38,.55))));
   vec3 c=mix(vec3(1.,.73,.46),vec3(.13,.59,1.),smoothstep(.02,.55,d.y));
   gl_FragColor=vec4(c+vec3(1.,.63,.22)*(pow(sun,12.)*.7+pow(sun,360.)+smoothstep(.996,.997,sun)),1.);
   #include <colorspace_fragment>
  }`
 }))
 const ground=mesh(scene,new T.PlaneGeometry(5000,5000),standard(0x76a641),560,-2,300)
 ground.rotation.x=-pi/2;ground.receiveShadow=true
 add(scene,new T.HemisphereLight(0xfffaff,0xffc7a0,1.02))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 const sun=add(scene,new T.DirectionalLight(0xffe0ad,2.48),-380,850,880)
 add(scene,sun.target,560,0,300)
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-690,right:690,top:690,bottom:-690,near:10,far:2600})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00018;sun.shadow.normalBias=.62;sun.shadow.radius=3
 add(scene,new T.DirectionalLight(0xf0f7ff,.76),4,3,-4)
 // Scenery casts a cached shadow map. Moving toys use soft contact shadows.
 const racers=[car(scene,driver,false),car(scene,(driver+1)%4,true)]
 let world,track,aspect,view,last=0
 function build(route,index){
  if(world){
   world.removeFromParent()
   world.traverse(o=>{
    o.geometry?.dispose()
    if(o.material&&o.material!==shade){o.material.map?.dispose();o.material.dispose()}
    if(o.isInstancedMesh)o.dispose()
   })
  }
  track=route;world=landscape(track,index);scene.add(world);renderer.shadowMap.needsUpdate=true
 }
 function render(cars,mode,t){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const ratio=Math.min(devicePixelRatio,1.65,Math.sqrt(1800000/(w*h)))
  if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
   renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
  }
  aspect=w/h
  const poses=cars.map((state,i)=>{
   const p=track.at(state.distance,i?24:-24)
   racers[i].update(state,p,track.samples[Math.floor(state.distance%track.length)].bend,t)
   return p
  })
  const bird=mode==='map'
  world.userData.sign.visible=mode!=='chase'||cars[0].distance%track.length<72||cars[0].distance%track.length>180
  scene.fog.density=bird?0:.00114
  if(bird){
   const portrait=aspect<1
   overhead.up.set(portrait?1:0,0,portrait?0:-1)
   overhead.lookAt(560,0,300)
   const width=portrait?Math.max(320,570*aspect):Math.max(570,320*aspect)
   Object.assign(overhead,{left:-width,right:width,top:width/aspect,bottom:-width/aspect})
   overhead.updateProjectionMatrix()
  }else{
   const p=poses[0],intro=mode==='intro',a=p.angle
   const target=vec(p.x,18,p.y),dir=vec(Math.cos(a),0,Math.sin(a)),side=vec(-dir.z,0,dir.x)
   const dest=target.clone()
   if(intro){
    target.addScaledVector(side,18)
    dest.copy(target).addScaledVector(dir,108).addScaledVector(side,-67+10*Math.sin(t*.4))
    dest.y=42
    cam.fov=41
   }else{
    const ahead=track.at(cars[0].distance+62,-24)
    target.set(ahead.x,15,ahead.y)
    dest.addScaledVector(dir,-112)
    dest.y=76
    cam.fov=56+cars[0].speed*.012+cars[0].boost*6
   }
   const blend=view===mode?1-Math.exp(-17*Math.max(0,t-last)):1
   cam.position.lerp(dest,blend)
   cam.aspect=aspect;cam.fov=Math.max(cam.fov,2*Math.atan(.50/aspect)*180/pi)
   cam.lookAt(target);cam.updateProjectionMatrix()
   sky.position.copy(cam.position)
  }
  view=mode;last=t
  renderer.render(scene,bird?overhead:cam)
 }
 return {build,render}
}
