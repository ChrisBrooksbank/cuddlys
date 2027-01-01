import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function sunshine({renderer,scene},size){
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const [sun,sky]=scene.children
 sun.position.set(9,14,6)
 sun.castShadow=true
 sun.intensity=2.12
 sky.color.set(0xfffaff)
 sky.groundColor.set(0xffd6b2)
 sky.intensity=1.63
 Object.assign(sun.shadow.camera,{left:-size,right:size,bottom:-size,top:size,near:.1,far:55})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(2048,2048)
 sun.shadow.normalBias=.018
 sun.shadow.bias=-.00018
 sun.shadow.radius=3
 document.body.classList.add('resort')
}

export function kit(parent){
 const group=(x=0,y=0,z=0,p=parent)=>{
  const g=new T.Group();g.position.set(x,y,z);p.add(g);return g
 }
 function shape(geo,color,x,y,z,p=parent){
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color}))
  mesh.position.set(x,y,z);mesh.receiveShadow=mesh.castShadow=true;p.add(mesh);return mesh
 }
 const block=(c,x,y,z,w,h,d,r=.05,p)=>shape(new RoundedBoxGeometry(w,h,d,1,r),c,x,y,z,p)
 const tube=(c,x,y,z,r,h,top=r,p,n=24)=>shape(new T.CylinderGeometry(top,r,h,n),c,x,y,z,p)
 function puff(c,x,y,z,w,h=w,d=w,p){
  const o=shape(new T.SphereGeometry(1,12,8),c,x,y,z,p);o.scale.set(w,h,d);return o
 }
 return {group,shape,block,tube,puff}
}

// Combine static scenery into a single vertex-coloured draw per group.
export function batch(g,shadow=true){
 g.updateWorldMatrix(true,true)
 const inverse=g.matrixWorld.clone().invert(),parts=[]
 g.traverse(o=>{
  if(!o.isMesh)return
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
  geo.deleteAttribute('uv')
  const rgb=new Float32Array(geo.attributes.position.count*3)
  for(let i=0;i<rgb.length;i+=3)o.material.color.toArray(rgb,i)
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  parts.push(geo);o.geometry.dispose();o.material.dispose()
 })
 g.clear()
 const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true}))
 mesh.castShadow=shadow;mesh.receiveShadow=shadow;g.add(mesh)
 return mesh
}

export function contact(parent,w,d,strength=.54){
 const geo=new T.PlaneGeometry(w,d)
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{strength:{value:strength}},
  vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v; uniform float strength; void main(){gl_FragColor=vec4(.02,.13,.18,strength*pow(max(0.,1.-4.*dot(v-.5,v-.5)),2.));}'})
 const m=new T.Mesh(geo,mat);m.rotation.x=-Math.PI/2;parent.add(m);return m
}

export function grain(base,striped=false){
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d')
 ctx.fillStyle=base;ctx.fillRect(0,0,512,512)
 if(striped){
  ctx.fillStyle='#f7ff9950'
  for(let j=0;j<8;j++)ctx.fillRect(0,j*64,512,32)
 }
 const img=ctx.getImageData(0,0,512,512)
 for(let i=0;i<img.data.length;i+=4){
  const noise=(Math.random()-.5)*34
  for(let j=0;j<3;j++)img.data[i+j]+=noise
 }
 ctx.putImageData(img,0,0)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8
 return tex
}
