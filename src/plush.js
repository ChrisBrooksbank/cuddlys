import {dress} from './outfit.js'
import {animator} from './motion.js'
import * as T from 'three'
import pileURL from './pile.bin?url'
const samples=new Uint8Array(await (await fetch(pileURL)).arrayBuffer())
const tex=new T.DataTexture(samples,512,512,T.RedFormat)
tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping
tex.minFilter=T.LinearMipMapLinearFilter
tex.magFilter=T.LinearFilter
tex.generateMipmaps=true
tex.needsUpdate=true
const mirror=u=>{const i=Math.floor(u*512)&1023;return i<512?i:1023-i}
function pileValue(u,v){return samples[mirror(v)*512+mirror(u)]/128}


const PI=Math.PI, sin=Math.sin, cos=Math.cos
function add(parent,obj,p){
  parent.add(obj)
  obj.position.set(...p)
  return obj
}
function group(parent,name,p){
  const g=add(parent,new T.Group(),p)
  g.name=name
  return g
}

export function createPlush(data,quality,build){
  const {joints:j,radii:r,pile}=data
  let seed=pile.seed
  const random=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
  const root=new T.Group()
  root.name=data.name
  const turn=group(root,'turn',[0,0,0])
  const pelvis=group(turn,'pelvis',j.pelvis)
  const neck=group(pelvis,'neck',j.neck)
  const fuzz=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  // Both sides of a tuft share the underlying plush surface normal.
  fuzz.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))
  }
  const sphere=quality<.2?new T.SphereGeometry(1,18,12):new T.SphereGeometry(1,48,32)
  function suede(color){
    const m=new T.MeshStandardMaterial({color,roughness:1})
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.545);
        diffuseColor.rgb*=.82+.34*grain;
      `)
    }
    return m
  }
  function oval(parent,p,size,color,length=0,angle=0){
    const g=group(parent,'',p)
    g.rotation.z=angle
    const [a,b,d]=size
    const plush=length>.03
    const mat=plush?new T.MeshStandardMaterial({color,roughness:1,bumpMap:tex,bumpScale:.028}):
      length?suede(color):new T.MeshStandardMaterial({color,roughness:.24})
    if(plush)mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        diffuseColor.rgb *= pow(texture2D(bumpMap,vBumpMapUv).r*1.84,1.45);
      `)
    }
    const surface=plush?sphere.clone():sphere
    const U=Math.ceil(PI*(a+d)/1.1),V=PI*b/1.13
    const seam=size===r.belly
    function shape(x,y,z){
      const crease=seam?.061*Math.exp(-155*x*x):0
      const squash=size===r.muzzle?1.09-.09*y*y:1
      const w=1-crease+.014*sin(x*8+y*5)*sin(z*6-y*4)
      return new T.Vector3(x*a*w*squash,y*b*w,z*d*w*squash)
    }
    if(plush){
      const {position,uv}=surface.attributes
      for(let i=0;i<position.count;i++){
        const v=shape(position.getX(i),position.getY(i),position.getZ(i))
        position.setXYZ(i,...v.toArray())
        uv.setXY(i,uv.getX(i)*U,uv.getY(i)*V)
      }
      surface.computeVertexNormals()
    }
    const base=add(g,new T.Mesh(surface,mat),[0,0,0])
    if(!plush){base.scale.set(...size);return g}
    const count=Math.floor(4*PI*(a*b+b*d+a*d)/3*pile.density*quality)
    const pos=[],norm=[],rgb=[],col=new T.Color(color)
    for(let i=0;i<count;i++){
      const t=random()*2*PI,v=random()*2-1,u=Math.sqrt(1-v*v),x=-u*cos(t),z=u*sin(t)
      const N=new T.Vector3(x/a,v/b,z/d).normalize()
      const P=shape(x,v,z)
      const W=new T.Vector3(random()-.5,random()-.5,random()-.5).cross(N).normalize().multiplyScalar(.009/Math.sqrt(quality))
      const reflectance=pileValue(U*t/(2*PI),V*(.5+Math.asin(v)/PI))
      const flow=sin(P.x*14+P.y*9+sin(P.z*16))+sin(P.z*22-P.y*13+P.x*4)
      const seamShade=seam?1-.53*Math.exp(-155*x*x):1
      // Compress the pile around the bead eyes and where stuffed panels meet.
      const socket=size===r.head && z>0 ?
        Math.exp(-48*((Math.abs(P.x)-.407)**2+(P.y-.296)**2)) : 0
      let ao=1-.65*socket
      if(seam){
        ao*=1-.61*Math.max(0,v)**1.5
        ao*=1-.47*Math.exp(-12*((Math.abs(P.x)-.8)**2+(P.y-.28)**2))
      }
      if(size===r.leg)ao*=1-.56*Math.max(0,-x*Math.sign(parent.position.x))**3
      if(size===r.arm)ao*=1-.62*Math.max(0,-x*Math.sign(parent.position.x))**2
      if(size===r.foot)ao*=1-.45*Math.abs(v)**2
      if(size===r.muzzle)ao*=1-.38*Math.max(0,-v)
      const len=length*(.34+random()*.34+.34*reflectance)*seamShade*(1-.86*socket)
      const tip=P.clone().addScaledVector(N,len*.85)
      tip.x+=len*(.38*flow+.22*(random()-.5))
      tip.y-=len*(.63+.29*cos(P.x*17-P.z*13))
      tip.z+=len*(.48*sin(P.y*14+P.x*11)+.14*flow)
      const light=(.74+random()*.4)*Math.pow(reflectance,1.5)*seamShade*ao
      for(const s of [-1,1,0]){
        pos.push(...(s?P.clone().addScaledVector(W,s):tip).toArray())
        norm.push(...N.toArray())
        rgb.push(...col.clone().multiplyScalar(light*(s?.44:1.35)).toArray())
      }
    }
    const geo=new T.BufferGeometry()
    for(const [key,arr] of Object.entries({position:pos,normal:norm,color:rgb}))geo.setAttribute(key,new T.Float32BufferAttribute(arr,3))
    add(g,new T.Mesh(geo,fuzz),[0,0,0])
    return g
  }
  const sides=build({add,group,oval,suede,turn,pelvis,neck})
  const {pose,interrupt}=animator({data,turn,pelvis,neck,sides})
  root.traverse(o=>{
    if(o.isMesh){
      o.castShadow=o.material!==fuzz
      o.receiveShadow=true
    }
  })
  pose(0)
  // Calibrate once, before animation changes the height.
  const bounds=new T.Box3().setFromObject(root,true)
  const metresPerUnit=data.measurements.height/(bounds.max.y-bounds.min.y)
  root.scale.setScalar(metresPerUnit)
  dress(neck,data.id)
  return {data,root,pose,interrupt,metresPerUnit,eyes:sides.map(s=>s.eye)}
}
