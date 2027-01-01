import './park.css'
import * as T from 'three'
import {createMonty} from './monty.js'
import {createHamish} from './hamish.js'
import {createGeorge} from './george.js'
import {createPerogi} from './perogi.js'
import {names} from './club.js'
export const $=s=>document.querySelector(s)
export const params=new URLSearchParams(location.search)
export const fav=Math.max(0,names.findIndex(n=>n.toLowerCase()===(params.get('village')||params.get('golf')||sessionStorage.visitor||localStorage.character)))
export const options=(list,selected=0)=>list.map((n,i)=>`<option value="${i}" ${selected===i?'selected':''}>${n}</option>`).join('')
export function park(title,home=false,perspective=false){
 document.title=title+' · Cuddlys'
 document.body.innerHTML=`<header><a href="${home?'/':'?village'}">‹ ${home?'Cuddlys':'Village'}</a><h1>${title}</h1><button id="audio"></button></header><main><canvas></canvas></main><footer></footer>`
 const canvas=$('canvas'),main=$('main'),foot=$('footer'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio))
 const scene=new T.Scene(),camera=perspective?new T.PerspectiveCamera(48,1,.04,170):new T.OrthographicCamera(-1,1,1,-1,.01,150)
 const sun=new T.DirectionalLight(0xffedce,2.18)
 sun.position.set(-6,12,6)
 scene.add(sun,new T.HemisphereLight(0xfffaff,0xffdeb9,1.84))
 function frame(width,height,angle=.58,x=0,y=0,z=0){
  const aspect=canvas.clientWidth/canvas.clientHeight
  const size=Math.max(width/aspect,height)/2
  Object.assign(camera,{left:-size*aspect,right:size*aspect,top:size,bottom:-size})
  camera.position.set(x,y+40*Math.sin(angle),z+40*Math.cos(angle))
  camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 const mesh=(geo,color,x,y,z,parent=scene)=>{
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,flatShading:true}))
  m.position.set(x,y,z);parent.add(m);return m
 }
 const box=(c,x,y,z,w,h,d,p)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p)
 const disc=(c,x,y,z,r,h,p)=>mesh(new T.CylinderGeometry(r,r,h,32),c,x,y,z,p)
 const cone=(c,x,y,z,r,h,p)=>mesh(new T.ConeGeometry(r,h,10),c,x,y,z,p)
 const ball=(c,x,y,z,r,p)=>mesh(new T.SphereGeometry(r,18,14),c,x,y,z,p)
 function tree(x,z,s=1,color=0x288564){
  disc(0x76462c,x,.5*s,z,.15*s,s)
  disc(0x639746,x,.012,z,.67*s,.024)
  for(let i=0;i<3;i++)cone(i===2?0x74b94c:color,x,(1+i*.49)*s,z,(.78-i*.15)*s,1.33*s)
 }
 function toy(i,height){
  const t=[createMonty,createHamish,createGeorge,createPerogi][i](.18)
  t.root.scale.multiplyScalar(height/t.data.measurements.height)
  scene.add(t.root)
  return t
 }
 const pos=e=>{
  const rect=canvas.getBoundingClientRect(),r=new T.Raycaster()
  r.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera)
  return r.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0)),new T.Vector3())
 }
 let audio
 function tone(freq,duration=.32){
  if(localStorage.mute==='true')return
  audio??=new AudioContext()
  audio.resume()
  const o=audio.createOscillator(),g=audio.createGain()
  o.frequency.value=freq;g.gain.value=.08
  g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+duration)
  o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+duration)
 }
 const sound=()=>$('#audio').textContent=localStorage.mute==='true'?'Muted':'Sound on'
 sound()
 $('#audio').onclick=()=>{localStorage.mute=localStorage.mute!=='true';sound();tone(660)}
 function run(update){
  let last=performance.now()
  renderer.setAnimationLoop(now=>{
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(w<1||h<1)return
   if(renderer.getSize(new T.Vector2()).x!==w||renderer.getSize(new T.Vector2()).y!==h)renderer.setSize(w,h,false)
   update(now/1000,Math.min(.1,(now-last)/1000));last=now
   renderer.render(scene,camera)
  })
 }
 return {scene,camera,renderer,canvas,main,foot,frame,mesh,box,disc,cone,ball,tree,toy,pos,tone,run}
}
