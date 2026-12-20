import {animator} from './motion.js'
import * as T from 'three'
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js'
import data from './monty.json'
import pileURL from './pile.bin?url'
export {data}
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
const {colors:c,joints:j,radii:r,pile,clips}=data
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

// Smoothly join three padded fingers to the palm of the antler.
function antlerGeometry(){
  const n=48, mc=new MarchingCubes(n,new T.MeshStandardMaterial(),false,false,20000)
  const lobes=[[0,0,.61,.34],[-.42,.24,.205,.43],[0,.32,.215,.48],[.43,.25,.225,.5]]
  mc.isolation=0
  for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const X=x*2/n-1,Y=y*2/n-1,Z=z*2/n-1
    let f=-10
    for(const [a,b,w,h] of lobes){
      const d=1-Math.hypot((X-a-Y*.22)/w,(Y-b)/h,Z/.205)
      f=Math.max(d,f)+Math.max(.27-Math.abs(d-f),0)**2/1.08
    }
    mc.field[x+n*(y+n*z)]=f
  }
  mc.update()
  const geo=new T.BufferGeometry()
  for(const k of ['position','normal'])geo.setAttribute(k,new T.BufferAttribute(mc.geometry.attributes[k].array.slice(0,mc.count*3),3))
  return geo
}

export function createMonty(quality=1){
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
  const sphere=new T.SphereGeometry(1,48,32)
  const antlers=antlerGeometry()
  function suede(color){
    const m=new T.MeshStandardMaterial({color,roughness:1})
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float grain=fract(sin(dot(floor(vViewPosition.xy*420.),vec2(12.9898,78.233)))*43758.545);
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
  const L=pile.length
  oval(pelvis,[0,.5,0],r.belly,c.coat,L)
  oval(neck,[0,.55,0],r.head,c.coat,L)
  oval(neck,[0,.132,.783],r.muzzle,c.snout,L*.84)
  const sides=[-1,1].map(s=>{
    const side=s<0?'right':'left'
    const joint=(parent,key)=>group(parent,side+'_'+key,j[key].map((v,i)=>i?v:v*s))
    const horn=joint(neck,'antler')
    const ant=add(horn,new T.Mesh(antlers,suede(c.antler)),[s*.28,.17,0])
    ant.scale.set(s*1.1,.89,1.2)
    ant.rotation.z=-s*.37
    const ear=joint(neck,'ear')
    oval(ear,[.23*s,0,0],[.45,.25,.2],c.coat,L*.66,s*.4)
    oval(ear,[.26*s,0,.131],[.32,.153,.09],c.ear,L*.33,s*.4)
    const eye=oval(neck,[s*.407,.846,.78],[.108,.107,.099],c.eye)
    oval(eye,[-.034,.037,.088],[.019,.019,.009],'#ffffff')
    oval(eye,[.038,-.021,.089],[.009,.009,.005],'#ffeec9')
    oval(neck,[s*.39,.347,1.404],[.077,.042,.039],'#59301e',0,s*.44)
    const arm=joint(pelvis,'shoulder')
    oval(arm,[0,-.49,0],r.arm,c.coat,L)
    const wrist=joint(arm,'wrist')
    for(const h of [-1,1])oval(wrist,[.098*h,-.186,0],[.142,.251,.201],c.hoof,L*.2)
    const leg=joint(pelvis,'hip')
    oval(leg,[0,-.376,0],r.leg,c.coat,L)
    const foot=joint(turn,'ankle')
    oval(foot,[0,0,0],r.foot,c.coat,L*.68)
    oval(foot,[0,-.204,.04],[.336,.107,.406],c.sole,L*.18)
    for(const h of [-1,1])oval(foot,[h*.149,-.081,.313],[.201,.205,.222],c.hoof,L*.25)
    return {s,arm,leg,ear,eye,horn,foot,wrist}
  })
  const {pose,interrupt}=animator({turn,pelvis,neck,sides})
  root.traverse(o=>{
    if(o.isMesh){
      o.castShadow=o.material!==fuzz
      o.receiveShadow=true
    }
  })
  pose(0)
  return {root,pose,interrupt}
}
