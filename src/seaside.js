import {attraction,sign} from './fairground.js'
import * as T from 'three'
import {kit,batch,grain,sunshine} from './resort.js'
import {holes,tunnels} from './putt.js'
const cream=0xfff5d8,red=0xf43e42,navy=0x113c59,gold=0xffb420
const {sin,cos,PI}=Math
export function seaside(p){
 const {scene}=p
 sunshine(p,15)
 scene.fog=new T.FogExp2(0xbbf5ff,.018)
 const {group,block,tube,puff,shape}=kit(scene)
 const time={value:0}
 const sky=new T.Mesh(new T.SphereGeometry(125,32,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 dir;void main(){dir=position-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir;
   void main(){
    vec3 d=normalize(dir);
    vec3 c=mix(vec3(.76,.98,1.),vec3(.016,.39,.98),smoothstep(-.04,.46,d.y));
    c+=vec3(1.,.84,.5)*pow(max(0.,dot(d,normalize(vec3(.61,.28,-1.)))),65.);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`}))
 scene.add(sky)
 const ocean=shape(new T.PlaneGeometry(195,195),0xffffff,0,-.85,0)
 ocean.rotation.x=-PI/2;ocean.castShadow=false
 ocean.material=new T.ShaderMaterial({uniforms:{time},vertexShader:`
 varying vec3 v; void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
 fragmentShader:`varying vec3 v;uniform float time;
 void main(){
  vec2 p=v.xz;
  float t=time*.85;
  float a=sin(2.2*p.x+3.*p.y+t)+.45*cos(7.*p.x-5.*p.y+t);
  float b=cos(p.y*6.+t*2.+a)+.6*sin(p.y*15.-t+a);
  vec3 r=reflect(normalize(v-cameraPosition),normalize(vec3(.105*a,1.,.12*b)));
  float d=length(v-cameraPosition);
  vec3 sea=mix(vec3(.015,.82,.71),vec3(.007,.32,.73),smoothstep(3.,30.,d+.8*a+b));
  sea+=.055*b+.1*max(a,0.);
  sea+=vec3(1.,.96,.8)*smoothstep(.972,.999,dot(r,normalize(vec3(.5,.52,-1.))));
  sea+=.65*smoothstep(1.49,1.6,b)*smoothstep(.4,.95,a);
  gl_FragColor=vec4(mix(sea,vec3(.61,.92,1.),smoothstep(30.,83.,d)),1.);
  #include <colorspace_fragment>
 }`})
 const horizon=group(),shore=group()
 function palm(x,y,z,h,g){
  const trunk=group(x,y,z,g);trunk.scale.setScalar(h/4)
  for(let i=0;i<10;i++)tube(i%2?0xb96730:0xca803f,.005*i*i,.2+i*.39,0,.24-i*.009,.45,.21-i*.009,trunk,10)
  for(let j=0;j<9;j++){
   const leaf=group(.43,3.97,0,trunk);leaf.rotation.y=j*2.4
   leaf.rotation.z=.42*sin(j*4)
   const geo=new T.SphereGeometry(1,12,10),v=geo.attributes.position
   for(let k=0;k<v.count;k++){
    const u=v.getX(k)+1
    v.setXYZ(k,u*1.18,v.getY(k)*.13+.64*u-.52*u*u+.29*Math.abs(v.getZ(k)),v.getZ(k)*.45)
   }
   geo.computeVertexNormals()
   shape(geo,[0x38b749,0x87d632,0x0d9959][j%3],0,0,0,leaf)
  }
  for(let i=0;i<3;i++)puff(0x8e4721,.45+.23*sin(i*2),3.64,.24*cos(i*2),.23,.29,.23,trunk)
 }
 for(let i=0;i<22;i++){
  const a=i*2.4,x=sin(a)*39,z=cos(a)*39
  for(let j=-2;j<=2;j++)puff(0xfffefe,x+j*2,4+3*sin(i*45)**2,z,3,2.6-.49*Math.abs(j),2.5,horizon)
  if(Math.abs(x)>18)puff(i%2?0x2fa592:0x369fb4,x,-2,z,6,3+i%6,6,horizon)
 }
 for(const [x,z,r] of [[-9,3,2.6],[8,7,3],[0,18,4]]){
  puff(0xffdd86,x,-.87,z,r,1.26,r*.72,shore)
  puff(0x75c83c,x,-.45,z,r*.77,1.1,r*.58,shore)
  palm(x-1,.28,z,4.6,shore);palm(x+1,.28,z+.6,3.3,shore)
 }
 const tower=group(9.5,0,-14,shore)
 puff(0x886d65,0,-.95,0,3,1.6,2.5,tower)
 for(let i=0;i<5;i++)tube(i%2?red:cream,0,1+i*1.04,0,1.3-.11*i,1.05,1.19-.11*i,tower)
 for(let j=1;j<5;j+=2)puff(navy,0,1+j*1.04,1.16-j*.11,.21,.29,.12,tower)
 tube(navy,0,5.72,0,1.22,.23,1.22,tower)
 tube(gold,0,6.3,0,.69,1,.69,tower)
 for(let j=0;j<8;j++)tube(navy,.7*sin(j*.785),6.3,.7*cos(j*.785),.052,1,.052,tower)
 tube(red,0,7.13,0,1.1,.84,0,tower);puff(gold,0,7.63,0,.2,.2,.2,tower)
 batch(shore,false);batch(horizon,false)
 const boats=[[-9,-8],[9,1],[-13,7],[15,-23]].map(([x,z],i)=>{
  const g=group(x,-.6,z)
  tube(red,0,0,0,.74,.48,1.18,g).scale.z=.47
  tube(navy,0,1.48,0,.048,3,.048,g)
  for(const s of [-1,1]){
   const sail=new T.Shape()
   sail.moveTo(0,0);sail.lineTo(s,0);sail.quadraticCurveTo(s*.58,1.5,0,s===1?2.4:1.85)
   shape(new T.ExtrudeGeometry(sail,{depth:.035,bevelEnabled:false}),s===1?cream:i%2?gold:0xff5661,.08*s,.43,0,g)
  }
  batch(g,false);shore.add(g);return g
 })
 const world=group()
 const greens=[],rotors=[],flags=[],pools=[],solids=[]
 const turfMap=grain('#46b951',true)
 const sun=scene.children[0]
 scene.add(sun.target)
 function construct(h,index){
  const {worldX,worldZ,goal,end,theme,rocks,sections,rails}=h
  const course=group(worldX,0,worldZ,world)
  greens.push(course)
  const deck=group(0,0,0,course),props=group(0,0,0,course)
  const color=[0xfa6042,0x178ed7,0xffbc25,0x10ac96,0xe73f51,0x6757c8,0xee8337,0x158ae0,0xf64a75][index]
  const verts=[],uv=[],indices=[]
  sections.forEach(([d,x,w],j)=>{
   for(const s of [-1,1]){
    verts.push(x+s*w,0,5-d)
    uv.push((x+s*w)/8,d/18)
   }
   const a=j*2
   if(j)indices.push(a-2,a-1,a,a,a-1,a+1)
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices);geo.computeVertexNormals()
  const turf=shape(geo,0xffffff,0,0,0,course)
  turf.material.map=turfMap;turf.castShadow=false
  turf.material.aoMap=occlusion(h,geo)
  turf.material.aoMap.channel=1
  for(const {x,z,dx,dz,len} of rails){
   const side=group(x,0,z,deck)
   side.rotation.y=-Math.atan2(dz,dx)
   const edge=(c,u,y,w,height,depth)=>{
    const o=shape(new T.BoxGeometry(w,height,depth),c,u,y,-.13,side)
    return o
   }
   edge(0x995338,len/2,-.54,len+.23,1.07,.32)
   edge(navy,len/2,-.095,len+.22,.17,.34)
   const steps=Math.ceil(len)
   for(let j=0;j<steps;j++)edge(j%2?cream:color,(j+.5)*len/steps,.13,len/steps,.265,.26)
   tube(navy,0,.01,-.12,.19,.68,.19,side,10)
   tube(gold,0,.36,-.12,.19,.09,.19,side,10)
  }
  const next=holes[index+1]
  if(next){
   const dx=next.worldX-worldX-goal,dz=next.worldZ-worldZ+5-end
   const bridge=group(goal,0,end,deck)
   bridge.rotation.y=Math.atan2(dx,dz)
   for(let j=5;j<27;j++){
    shape(new T.BoxGeometry(2.25,.23,.394),j%2?0xd88c52:0xffbe73,0,-.15,j*.4,bridge)
    if(j%4===2&&j<25)for(const s of [-1,1]){
     tube(navy,1.02*s,-.17,j*.4,.104,1.45,.104,bridge,8)
     tube(cream,1.02*s,.54,j*.4,.111,.12,.111,bridge,8)
    }
   }
  }
  batch(deck)
  const marker=group(0,0,0,course);sign(index+1,h,marker);solids.push(marker)
  const obstacle=group(0,0,0,course)
  solids.push(obstacle)
  rotors.push(attraction(h,obstacle))
  const side=index%2?1:-1
  for(const s of [-1,1]){
   const x=s*14+side*2,z=end*.63
   puff(0xffdb86,x,-1,z,4.6,1.4,3.7,props)
   puff(0x87c741,x,-.52,z,3.7,1.32,2.9,props)
   palm(x,.5,z,5,props);palm(x-1.86,.45,z+.45,3.4,props)
  }

  if(tunnels[theme])pools.push(...tunnels[theme].slice(0,2).map(([x,z],i)=>{
   const pool=group(x,.025,z,course)
   tube(i?gold:0x06cce9,0,0,0,.72,.04,.72,pool)
   tube(0x1742a4,0,.025,0,.61,.03,.61,pool)
   for(let j=0;j<24;j++){
    const r=.56-j*.021
    puff(0x7fffff,r*sin(.39*j),.043,r*cos(.39*j),.068,.016,.068,pool)
   }
   batch(pool);return pool
  }))
  tube(cream,goal,.009,end,.47,.02,.47,props)
  tube(0x102c39,goal,.02,end,.41,.02,.41,props)
  for(let i=0;i<8;i++)tube(i%2?cream:navy,goal,.17+.34*i,end,.039,.34,.039,props)
  puff(gold,goal,2.76,end,.106,.106,.106,props)
  const flag=group(goal,2.34,end,course)
  flags.push(flag)
  block(red,.6,0,0,1.19,.69,.044,.02,flag)
  for(let i=0;i<5;i++)block(cream,.53,0,.03,.105,.39,.018,.008,flag).rotation.z=i*PI/5
  for(const [x,z,r] of rocks){
   const props=group(0,0,0,course);solids.push(props)
   const color=[red,0x168ad3,0xff7831][index%3]
   tube(navy,x,.33,z,r,.66,r,props)
   for(const y of [.14,.55])tube(color,x,y,z,r+.012,.15,r+.012,props)
   tube(cream,x,.69,z,r,.04,r,props)
   tube(gold,x,.72,z,r*.72,.04,r*.72,props)
   if(theme==='buoy'){
    puff(red,x,.72,z,r*.87,r*.83,r*.87,props)
    tube(cream,x,.93,z,.84*r,.17,.8*r,props)
    tube(navy,x,.96+r*.6,z,.075,.61,.075,props)
    puff(gold,x,1.26+r*.6,z,.12,.12,.12,props)
   }
   if(theme==='volcano'){
    for(let j=0;j<5;j++)puff(j%2?0xff4672:0xff8044,x+.43*r*sin(j*2),.8,z+.43*r*cos(j*2),r*.22,.24+.13*j,r*.22,props).rotation.z=.32*sin(j*2)
   }
   if(theme==='meadow'){
    puff(cream,x,.86,z,r*.84,r*.84,r*.84,props)
    for(let j=0;j<3;j++)puff(j===0?red:gold,x,.86,z,r*.89,r*.88,r*.44,props).rotation.y=j*1.05
   }
   if(theme==='jungle')palm(x,.73,z,3*r,props)
   if(theme==='castle'&&z<0){
    tube(0xffc467,x,1.47,z,r,1.52,r*.82,props)
    tube(red,x,2.73,z,r,1,0,props)
    puff(navy,x,1.75,z+r*.83,.13,.26,.08,props)
   }
   batch(props)
  }
  if(theme==='castle')for(const [x,z] of [[3,-8],[0,-18]])block(0xffc467,x,1.99,z,3.4,.77,.83,.08,obstacle)
  if(theme==='ramp'){
   block(gold,0,.14,-2.4,2.24,.07,1.25,.03,props).rotation.x=.26
   for(const s of [-1,1])block(cream,s*.32,.19,-2.4,.8,.03,.17,.01,props).rotation.set(.26,-s*.5,0)
  }
  if(theme==='bridge')for(let i=-16;i<=16;i++)block(0xdb924b,-5,.008,i*.24-12,2.82,.04,.232,.014,props)
  batch(props)
 }

 function build(index){

  const h=holes[index]
  world.position.set(-h.worldX,0,-h.worldZ)
  shore.position.copy(world.position)
  greens.forEach((g,i)=>g.visible=Math.abs(index-i)<=2)
 }
 holes.forEach(construct)
 const ray=new T.Raycaster(),dir=new T.Vector3()
 return {build,clearView(camera,ball,overhead){
  horizon.visible=!overhead
  scene.fog.density=overhead?.002:.018
  dir.copy(ball).sub(camera.position)
  ray.far=dir.length()-.23
  ray.set(camera.position,dir.normalize())
  world.updateMatrixWorld()
  for(const g of solids){
   if(!g.parent.visible)continue
   g.visible=overhead||!ray.intersectObject(g,true).length
  }
 },update(t,clock,x,z){
  time.value=t
  sun.position.set(x+9,14,z+6);sun.target.position.set(x,0,z)
  pools.forEach(o=>o.rotation.y=t*3)
  rotors.forEach(fn=>fn(clock))
  flags.forEach(o=>o.rotation.y=.23*sin(t*4))
  boats.forEach((g,i)=>{g.rotation.z=.09*sin(t*1.8+i);g.position.y=-.62+.09*cos(t*2+i)})
 }}
}

// Trace short hemisphere rays near the nearest rail and bumpers into a second UV set.
function occlusion(h,geo){
 const v=geo.attributes.position,uv=[]
 const min=Math.min(...h.rails.map(r=>r.x)),span=Math.max(...h.rails.map(r=>r.x))-min
 for(let i=0;i<v.count;i++)uv.push((v.getX(i)-min)/span,(7-v.getZ(i))/(h.length+4))
 geo.setAttribute('uv1',new T.Float32BufferAttribute(uv,2))
 const w=76,height=168,data=new Uint8Array(w*height*4)
 const rays=Array.from({length:24},(_,i)=>{
  const u=(i+.5)/24,a=i*2.39996
  return [Math.sin(a),Math.cos(a),Math.sqrt(u/(1-u))]
 })
 for(let j=0;j<height;j++)for(let i=0;i<w;i++){
  const x=min+span*(i+.5)/w,z=7-(h.length+4)*(j+.5)/height
  let dist=10
  for(const r of h.rails){
   const u=Math.max(0,Math.min(1,((x-r.x)*r.dx+(z-r.z)*r.dz)/(r.len*r.len)))
   dist=Math.min(dist,(x-r.x-r.dx*u)**2+(z-r.z-r.dz*u)**2)
  }
  let visible=0
  outer:for(const [dx,dz,slope] of rays){
   if(dx>0&&(.265*dx*slope)**2>dist)continue
   for(const [a,b,r] of h.rocks){
    const t=Math.max(0,Math.min(.72*slope,(a-x)*dx+(b-z)*dz))
    if((x+dx*t-a)**2+(z+dz*t-b)**2<r*r)continue outer
   }
   visible++
  }
  data.fill(255*visible/rays.length,(j*w+i)*4,(j*w+i+1)*4)
 }
 const map=new T.DataTexture(data,w,height)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
