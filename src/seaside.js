import * as T from 'three'
import {kit,batch,grain,sunshine} from './resort.js'
import {holes,tunnels} from './putt.js'
const cream=0xfff5d8,red=0xf43e42,navy=0x113c59,gold=0xffb420
const {sin,cos,PI}=Math
export function seaside(p){
 const {scene}=p
 sunshine(p,10)
 scene.fog=new T.FogExp2(0xbbf5ff,.022)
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
 const shore=group()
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
  for(let j=-2;j<=2;j++)puff(0xfffefe,x+j*2,4+3*sin(i*45)**2,z,3,2.6-.49*Math.abs(j),2.5,shore)
  puff(i%2?0x2fa592:0x369fb4,x,-2,z,6,3+i%6,6,shore)
 }
 for(const [x,z,r] of [[-10,-12,4],[11,-9,4.8],[-9,3,2.6],[8,7,3],[0,18,4]]){
  puff(0xffdd86,x,-.87,z,r,1.26,r*.72,shore)
  puff(0x75c83c,x,-.45,z,r*.77,1.1,r*.58,shore)
  palm(x-1,.28,z,4.6,shore);palm(x+1,.28,z+.6,3.3,shore)
 }
 const tower=group(7.2,0,-14,shore)
 puff(0x886d65,0,-.95,0,3,1.6,2.5,tower)
 for(let i=0;i<5;i++)tube(i%2?red:cream,0,1+i*1.04,0,1.3-.11*i,1.05,1.19-.11*i,tower)
 for(let j=1;j<5;j+=2)puff(navy,0,1+j*1.04,1.16-j*.11,.21,.29,.12,tower)
 tube(navy,0,5.72,0,1.22,.23,1.22,tower)
 tube(gold,0,6.3,0,.69,1,.69,tower)
 for(let j=0;j<8;j++)tube(navy,.7*sin(j*.785),6.3,.7*cos(j*.785),.052,1,.052,tower)
 tube(red,0,7.13,0,1.1,.84,0,tower);puff(gold,0,7.63,0,.2,.2,.2,tower)
 batch(shore,false)
 const boats=[[-5,-10],[6,0],[-13,7],[3,-22]].map(([x,z],i)=>{
  const g=group(x,-.6,z)
  tube(red,0,0,0,.74,.48,1.18,g).scale.z=.47
  tube(navy,0,1.48,0,.048,3,.048,g)
  for(const s of [-1,1]){
   const sail=new T.Shape()
   sail.moveTo(0,0);sail.lineTo(s,0);sail.quadraticCurveTo(s*.58,1.5,0,s===1?2.4:1.85)
   shape(new T.ExtrudeGeometry(sail,{depth:.035,bevelEnabled:false}),s===1?cream:i%2?gold:0xff5661,.08*s,.43,0,g)
  }
  batch(g,false);return g
 })
 const deck=group()
 block(0xbd5e32,0,-.57,0,7.8,1,13.8,.18,deck)
 block(0x116b70,0,-.16,0,7.69,.26,13.69,.1,deck)
 for(const s of [-1,1]){
  for(let i=0;i<13;i++)block(i%2?cream:0xf86b43,3.66*s,.104,i-6,.32,.34,.995,.055,deck)
  for(let i=0;i<7;i++)block(i%2?cream:0xf86b43,i-3,.104,6.66*s,.995,.34,.32,.055,deck)
  for(const z of [-6.65,0,6.65]){
   tube(navy,s*3.67,.05,z,.235,.68,.235,deck)
   tube(gold,s*3.67,.4,z,.24,.1,.24,deck)
  }
 }
 batch(deck)
 const turf=shape(new T.PlaneGeometry(7.04,13.04),0xffffff,0,0,0)
 turf.rotation.x=-PI/2;turf.material.map=grain('#49bc52',true);turf.castShadow=false
 const course=group()
 let rotor,flag,pools=[]
 function build(index){
  course.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});course.clear()
  rotor=null;pools=[]
  shore.rotation.y=[0,.19,-.36,.38,-.12,.3,-.29,.13,-.21][index]
  const [,goal,rocks,theme]=holes[index]
  const props=group(0,0,0,course)
  if(tunnels[theme])pools=tunnels[theme].slice(0,2).map(([x,z],i)=>{
   const pool=group(x,.025,z,course)
   tube(i?gold:0x06cce9,0,0,0,.72,.04,.72,pool)
   tube(0x1742a4,0,.025,0,.61,.03,.61,pool)
   for(let j=0;j<24;j++){
    const r=.56-j*.021
    puff(0x7fffff,r*sin(.39*j),.043,r*cos(.39*j),.068,.016,.068,pool)
   }
   batch(pool);return pool
  })
  tube(cream,goal,.009,-5,.47,.02,.47,props)
  tube(0x102c39,goal,.02,-5,.41,.02,.41,props)
  for(let i=0;i<8;i++)tube(i%2?cream:navy,goal,.17+.34*i,-5,.039,.34,.039,props)
  puff(gold,goal,2.76,-5,.106,.106,.106,props)
  flag=group(goal,2.34,-5,course)
  block(red,.6,0,0,1.19,.69,.044,.02,flag)
  for(let i=0;i<5;i++)block(cream,.53,0,.03,.105,.39,.018,.008,flag).rotation.z=i*PI/5
  for(const [x,z,r] of rocks){
   const color=[red,0x168ad3,0xff7831][index%3]
   tube(navy,x,.33,z,r,.66,r,props)
   for(const y of [.14,.55])tube(color,x,y,z,r+.012,.15,r+.012,props)
   tube(cream,x,.69,z,r,.04,r,props)
   tube(gold,x,.72,z,r*.72,.04,r*.72,props)
   if(theme==='snow'){
    puff(red,x,.72,z,r*.87,r*.83,r*.87,props)
    tube(cream,x,.93,z,.84*r,.17,.8*r,props)
    tube(navy,x,.96+r*.6,z,.075,.61,.075,props)
    puff(gold,x,1.26+r*.6,z,.12,.12,.12,props)
   }
   if(theme==='volcano'){
    for(let j=0;j<5;j++)puff(j%2?0xff4672:0xff8044,x+.43*r*sin(j*2),.8,z+.43*r*cos(j*2),r*.22,.24+.13*j,r*.22,props).rotation.z=.32*sin(j*2)
   }
   if(theme==='jungle')palm(x,.73,z,3*r,props)
   if(theme==='castle'&&z<0){
    tube(0xffc467,x,1.47,z,r,1.52,r*.82,props)
    tube(red,x,2.73,z,r,1,0,props)
    puff(navy,x,1.75,z+r*.83,.13,.26,.08,props)
   }
  }
  if(theme==='castle')block(0xffc467,0,1.75,-1,3.4,.7,.8,.08,props)
  if(theme==='mill'){
   tube(cream,-1,1.42,0,1.05,2.84,.68,props)
   tube(red,-1,3.22,0,1,.96,0,props)
   rotor=group(-1,2.18,1.13,course)
   for(let i=0;i<4;i++){
    const g=group(0,0,0,rotor);g.rotation.z=i*PI/2
    block(navy,0,.92,0,.115,1.87,.09,.04,g)
    block(gold,.12,1.25,0,.34,1.18,.08,.04,g)
    block(red,.12,1.69,.05,.34,.18,.04,.02,g)
   }
   puff(red,0,0,.07,.26,.26,.19,rotor);batch(rotor)
  }
  if(theme==='ramp'){
   block(gold,0,.14,1.6,2.24,.07,1.25,.03,props).rotation.x=.26
   for(const s of [-1,1])block(cream,s*.32,.19,1.6,.8,.03,.17,.01,props).rotation.set(.26,-s*.5,0)
  }
  if(theme==='bridge')for(let i=-5;i<=5;i++)block(0xdb924b,0,.008,i*.24,2.13,.04,.232,.014,props)
  batch(props)
  turf.material.aoMap?.dispose()
  turf.material.aoMap=occlusion(rocks)
  turf.material.needsUpdate=true
 }
 return {build,update(t){
  time.value=t
  pools.forEach(o=>o.rotation.y=t*3)
  if(rotor)rotor.rotation.z=t*1.45
  if(flag)flag.rotation.y=.23*sin(t*4)
  boats.forEach((g,i)=>{g.rotation.z=.09*sin(t*1.8+i);g.position.y=-.62+.09*cos(t*2+i)})
 }}
}

// Trace cosine-weighted hemisphere rays from turf texels against the rail
// planes and bumper cylinders. Bake once per hole, with no frame-time sampling.
function occlusion(rocks){
 const w=96,h=176,data=new Uint8Array(w*h*4)
 const rays=Array.from({length:48},(_,i)=>{
  const u=(i+.5)/48,a=i*2.39996
  return [Math.sin(a),Math.cos(a),Math.sqrt(u/(1-u))]
 })
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=7.04*((i+.5)/w-.5),z=13.04*(.5-(j+.5)/h)
  let visible=0
  outer:for(const [dx,dz,slope] of rays){
   if(Math.abs(x+dx*.27*slope)>3.5||Math.abs(z+dz*.27*slope)>6.5)continue
   for(const [a,b,r] of rocks){
    const t=Math.max(0,Math.min(.72*slope,(a-x)*dx+(b-z)*dz))
    if((x+dx*t-a)**2+(z+dz*t-b)**2<r*r)continue outer
   }
   visible++
  }
  data.fill(255*visible/48,(j*w+i)*4,(j*w+i+1)*4)
 }
 const map=new T.DataTexture(data,w,h)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
