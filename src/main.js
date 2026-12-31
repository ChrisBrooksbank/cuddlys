import {installIntro} from './intro.js'
import './style.css'
import {danceMusic} from './music.js'
import './scene.js'
import * as T from 'three'
import {createPerogi} from './perogi.js'
import {createGeorge} from './george.js'
import {createHamish} from './hamish.js'
import {createMonty} from './monty.js'
import {createElement,Volume2,VolumeX,Maximize,Minimize,Flame,Feather,Check,Hand,ArrowUpFromLine,RotateCw,Music2,ArrowRight,Undo2} from 'lucide'
const $=s=>document.querySelector(s)
function icon(i){return createElement(i,{ 'stroke-width':2.5 })}
const canvas=$('#model')
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const small=matchMedia('(max-width: 760px)').matches
const characters=[createMonty,createHamish,createGeorge,createPerogi].map(create=>create(small?.52:1))
// All toys share Monty's metre-to-screen scale on the stump.
const m=characters[0].metresPerUnit
const scene=new T.Scene()
const camera=new T.OrthographicCamera(-3,3,3,-3,.1*m,40*m)
camera.position.set(0,3.55*m,12*m)
camera.lookAt(0,2.23*m,0)
scene.add(new T.HemisphereLight(0xfff6ee,0xeae0d8,1.23))
function light(x,y,z,power,color){
 const l=new T.DirectionalLight(color,power)
 l.position.set(x,y,z).multiplyScalar(m)
 if(x<0){
   l.castShadow=true
   l.shadow.mapSize.set(1024,1024)
   Object.assign(l.shadow.camera,{left:-5*m,right:5*m,top:5*m,bottom:-5*m,near:.5*m,far:500*m})
   l.shadow.camera.updateProjectionMatrix()
   l.shadow.normalBias=.032*m
   l.shadow.bias=-.0003
   l.shadow.radius=5
   l.target.position.y=2.2*m
   scene.add(l.target)
 }
 scene.add(l)
}
light(-4,6,4,2.12,0xfff9ed)
light(4,3,-3,3.29,0xffe9bc)
light(3,1,4,.51,0xfff5f1)
let current
let angle=-.18,target=.23,drag,action='idle',start=0,active,chosen=false
function resize(unit=m){
 camera.position.set(0,3.55*unit,12*unit)
 camera.lookAt(0,2.23*unit,0)
 const w=canvas.clientWidth,h=canvas.clientHeight
 const size=Math.max(5.25,4.35*h/w)*unit
 camera.bottom=-2.625*unit
 camera.top=size+camera.bottom
 camera.right=size*.5*w/h
 camera.left=-camera.right
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
 renderer.setSize(w,h,false)
}

let last=performance.now()
function draw(t){
 if(document.getElementById('intro')?.open){requestAnimationFrame(draw);return}
 const {data,root,pose}=current
 const dt=Math.max(0,t-last)/1000
 last=t
 const now=t*.001
 let p=Math.max(0,now-start)/data.clips[action].seconds
 if(p>=1 && action!=='idle'){
   action='idle'
   stopMusic?.()
   stopMusic=null
   active?.classList.remove('playing')
   p=0
 }
 angle+=(target-angle)*(1-Math.exp(-dt*10))
 root.rotation.y=angle
 const {frame,height}=pose(now,action,p)
 camera.zoom=1-.145*frame
 camera.position.y=(3.55+.38*frame)*m
 $('#shadow').style.opacity=Math.max(.055,.43-.31*height)
 camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 requestAnimationFrame(draw)
}

canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 drag=[e.clientX,target]
}
canvas.onpointermove=e=>{if(drag)target=drag[1]+(e.clientX-drag[0])*7/canvas.clientWidth}
canvas.onlostpointercapture=()=>{drag=null}
canvas.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault()
   target+=e.key==='ArrowLeft'?-.36:.36
 }
}
let stopMusic
let sound=localStorage.mute!=='true',audio
function chime(notes){
 if(!sound)return
 audio??=new AudioContext()
 audio.resume()
 notes.forEach((f,i)=>{
   const t=audio.currentTime+i*.105,o=audio.createOscillator(),g=audio.createGain()
   o.frequency.value=f
   g.gain.setValueAtTime(.001,t)
   g.gain.exponentialRampToValueAtTime(.073,t+.012)
   g.gain.exponentialRampToValueAtTime(.001,t+.39)
   o.connect(g).connect(audio.destination)
   o.start(t)
   o.stop(t+.4)
 })
}
function music(){
 stopMusic?.()
 stopMusic=null
 if(sound&&action==='dance'){
   audio??=new AudioContext()
   audio.resume()
   stopMusic=danceMusic(audio,current.data.clips.dance,performance.now()*.001-start)
 }
}
function showSound(){
 $('#sound').replaceChildren(icon(sound?Volume2:VolumeX))
 $('#sound').ariaLabel=sound?'Turn sound off':'Turn sound on'
}
showSound()
$('#sound').onclick=()=>{sound=!sound;localStorage.mute=!sound;showSound();music();if(action!=='dance')chime([523,659])}
$('#full').append(icon(Maximize))
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>{
 $('#full').replaceChildren(icon(document.fullscreenElement?Minimize:Maximize))
 $('#full').ariaLabel=document.fullscreenElement?'Exit full screen':'Full screen'
}
function play(name,b){
 active?.classList.remove('playing')
 active=b
 active?.classList.add('playing')
 action=name
 start=performance.now()*.001
 current.interrupt(start)
 music()
 target=Math.round(angle/(2*Math.PI))*2*Math.PI+.13
}
for(const [name,symbol,notes] of [['Wave',Hand,[523,659]],['Jump',ArrowUpFromLine,[392,784]],['Spin',RotateCw,[523,659,784]],['Dance',Music2,[]],['Breathe fire',Flame,[196,147,98]],['Fly',Feather,[392,523,659,784]]]){
 const b=document.createElement('button')
 b.dataset.action=name==='Breathe fire'?'fire':name.toLowerCase()
 b.append(icon(symbol),name)
 b.onclick=()=>{play(b.dataset.action,b);if(notes.length)chime(notes)}
 $('#moves').append(b)
}
const title=$('h1').textContent
function selection(value){
 chosen=value
 const {name}=current.data
 $('h1').textContent=chosen?name+' is ready!':title
 $('#choose').replaceChildren(chosen?'Change character':'Choose '+name,icon(chosen?Undo2:ArrowRight))
}
function preview(character){
 if(current)scene.remove(current.root)
 current=character
 for(const b of $('#moves').children)b.hidden=!current.data.clips[b.dataset.action]
 scene.add(current.root)
 const ratio=current.data.measurements.height/characters[0].data.measurements.height
 $('#shadow').setAttribute('transform',`translate(250 59) scale(${ratio}) translate(-250 -59)`)
 const {name,species,personality,id}=current.data
 $('h2').textContent=name
 $('.species').textContent='The '+species
 $('#bio').textContent=personality.bio
 canvas.ariaLabel=name+' the '+species+'. Drag or use arrow keys to rotate.'
 for(const item of characters){
   if(item===current)item.button.setAttribute('aria-current','true')
   else item.button.removeAttribute('aria-current')
 }
 selection(localStorage.character===id)
 angle=-.18
 play('idle')
 resize()
}
for(const item of characters){
 const b=item.button=document.createElement('button')
 b.className='portrait'
 b.ariaLabel=b.title=item.data.name
 const img=new Image()
 img.alt=''
 scene.add(item.root)
 resize(item.metresPerUnit)
 item.root.rotation.y=-.18
 renderer.render(scene,camera)
 scene.remove(item.root)
 img.src=canvas.toDataURL()
 const mark=document.createElement('span')
 mark.append(icon(Check))
 b.append(img,mark)
 b.onclick=()=>item===current?$('#moves button').click():preview(item)
 $('nav').append(b)
}
preview(characters.find(item=>item.data.id===localStorage.character)??characters[0])
new ResizeObserver(()=>resize()).observe(canvas)
draw(performance.now())
$('#choose').onclick=()=>{
 selection(!chosen)
 if(chosen){localStorage.character=current.data.id;play('jump');chime([523,659,784,1047])}
 else {localStorage.removeItem('character');play('idle');chime([659,523])}
}
$('#village').onclick=e=>{e.currentTarget.href='?village='+current.data.id}
document.querySelector('#curl').onclick=e=>{e.currentTarget.href='?curling='+current.data.id}
document.querySelector('#race').onclick=e=>{e.currentTarget.href='?racing='+current.data.id}
document.querySelector('#tennis').onclick=e=>{e.currentTarget.href='?tennis='+current.data.id}
installIntro({
 onStart(){play('idle')},
 onSound(enabled){sound=enabled;localStorage.mute=!sound;showSound()}
})
