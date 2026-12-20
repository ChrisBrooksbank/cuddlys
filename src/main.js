import './style.css'
import {danceMusic} from './music.js'
import './scene.js'
import * as T from 'three'
import {createMonty,data} from './monty.js'
import {createElement,Volume2,VolumeX,Maximize,Minimize,LockKeyhole,Check,Hand,ArrowUpFromLine,RotateCw,Music2,ArrowRight,Undo2} from 'lucide'
const $=s=>document.querySelector(s)
function icon(i){return createElement(i,{ 'stroke-width':2.5 })}
const canvas=$('#model')
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene()
const camera=new T.OrthographicCamera(-3,3,3,-3,.1,40)
camera.position.set(0,3.55,12)
camera.lookAt(0,2.23,0)
const small=matchMedia('(max-width: 760px)').matches
const {root,pose,interrupt}=createMonty(small?.52:1)
scene.add(root,new T.HemisphereLight(0xfff6ee,0xeae0d8,1.23))
function light(x,y,z,power,color){
 const l=new T.DirectionalLight(color,power)
 l.position.set(x,y,z)
 if(x<0){
   l.castShadow=true
   l.shadow.mapSize.set(1024,1024)
   l.shadow.normalBias=.032
   l.shadow.bias=-.0003
   l.shadow.radius=5
   l.target.position.y=2.2
   scene.add(l.target)
 }
 scene.add(l)
}
light(-4,6,4,2.12,0xfff9ed)
light(4,3,-3,3.29,0xffe9bc)
light(3,1,4,.51,0xfff5f1)
let angle=-.18,target=.23,drag,action='idle',start=0,active,chosen=false
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 const size=Math.max(5.25,4.35*h/w)
 camera.top=size*.5
 camera.bottom=-2.625
 camera.top=size+camera.bottom
 camera.right=size*.5*w/h
 camera.left=-camera.right
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
 renderer.setSize(w,h,false)
}
resize()
new ResizeObserver(resize).observe(canvas)
let last=performance.now()
function draw(t){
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
 camera.position.y=3.55+.38*frame
 $('#shadow').style.opacity=.43-.31*height
 camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 requestAnimationFrame(draw)
}
draw(performance.now())
$('.portrait img').src=canvas.toDataURL()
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
   stopMusic=danceMusic(audio,data.clips.dance,performance.now()*.001-start)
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
 interrupt(start)
 music()
 target=Math.round(angle/(2*Math.PI))*2*Math.PI+.13
}
for(const [name,symbol,notes] of [['Wave',Hand,[523,659]],['Jump',ArrowUpFromLine,[392,784]],['Spin',RotateCw,[523,659,784]],['Dance',Music2,[]]]){
 const b=document.createElement('button')
 b.append(icon(symbol),name)
 b.onclick=()=>{play(name.toLowerCase(),b);if(notes.length)chime(notes)}
 $('#moves').append(b)
}
$('.portrait span').append(icon(Check))
$('.portrait').onclick=()=>$('#moves button').click()
for(let i=0;i<3;i++){
 const b=document.createElement('button')
 b.disabled=true
 b.ariaLabel='Locked character'
 b.append(icon(LockKeyhole))
 $('nav').append(b)
}
const title=$('h1').textContent,desc=$('p').textContent
function selection(value){
 chosen=value
 $('h1').textContent=chosen?'Monty is ready!':title
 $('p').textContent=chosen?'Monty is your character. Your choice is saved on this device.':desc
 $('#choose').replaceChildren(chosen?'Change character':'Choose Monty',icon(chosen?Undo2:ArrowRight))
}
selection(localStorage.character===data.id)
$('#choose').onclick=()=>{
 selection(!chosen)
 if(chosen){localStorage.character=data.id;play('jump');chime([523,659,784,1047])}
 else {localStorage.removeItem('character');play('idle');chime([659,523])}
}
