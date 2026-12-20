import './racing.css'
import {circuit,drawBoard,drawCar} from './circuit.js'
import {createElement,ArrowLeft,Volume2,VolumeX,Pause,Play,Flag,RotateCcw} from 'lucide'

const icon=i=>createElement(i,{'stroke-width':2.6}).outerHTML
const $=id=>document.getElementById(id)
const drivers=['Monty','Hamish','George','Perogi']
const chosen=new URLSearchParams(location.search).get('racing')||localStorage.character
const driver=Math.max(0,drivers.findIndex(n=>n.toLowerCase()===chosen))
document.body.innerHTML=`
<header><a href="/">${icon(ArrowLeft)} Cuddlys</a>
<h1>${icon(Flag)} Slot Racers</h1>
<div><button id="sound" aria-label="Sound"></button>
<button id="pause" aria-label="Pause" disabled>${icon(Pause)}</button></div></header>
<main>
<div class="board"><canvas width="2240" height="1200" aria-label="Two lane woodland slot-car track"></canvas>
<div id="banner" role="status" hidden></div></div>
<section id="setup">
<label>Circuit<select id="route"><option>Duck Pond</option><option>Pine Pass</option></select></label>
<label>Opponent<select id="mode"><option>Easy CPU</option><option>Pro CPU</option><option>Player 2</option></select></label>
<label>Laps<select id="laps"><option>3</option><option selected>5</option><option>10</option></select></label>
<button id="start">Race now ${icon(Play)}</button></section>
<section id="controls" hidden>
${[0,1].map(i=>`<button class="pad" id="pad${i}"><span id="name${i}"></span><strong id="cue${i}"></strong><span id="lap${i}"></span><small id="time${i}"></small><i id="speed${i}"></i></button>`).join('')}
</section>
<footer><span id="tip"></span><button id="reset" hidden>${icon(RotateCcw)} Setup</button></footer>
</main>`
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
const bg=canvas.cloneNode(),paint=bg.getContext('2d')
paint.scale(2,2);ctx.scale(2,2)
const clock=t=>t.toFixed(2)+'s'
let track,cars,phase='setup',paused=false,time,total,duo,record,key
let engine,gain,audio,sound=localStorage.mute!=='true'
function soundIcon(){
 $('sound').innerHTML=icon(sound?Volume2:VolumeX)
 $('sound').ariaLabel=sound?'Mute':'Enable sound'
}
soundIcon()
$('sound').onclick=()=>{sound=!sound;localStorage.mute=!sound;soundIcon();beep(580);motor()}
function beep(hz,duration=.12){
 if(!sound||!window.AudioContext)return
 audio??=new AudioContext()
 const o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=hz;g.gain.value=.07
 g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+duration)
 o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+duration)
}
function motor(){
 if(!audio)return
 if(!engine){
  engine=audio.createOscillator()
  engine.type='triangle'
  gain=audio.createGain()
  gain.gain.value=0
  engine.connect(gain).connect(audio.destination)
  engine.start()
 }
 const speed=cars[0].speed
 engine.frequency.setTargetAtTime(60+speed*.46,audio.currentTime,.045)
 gain.gain.setTargetAtTime(sound&&!paused&&phase==='race'?speed*.000065:0,audio.currentTime,.03)
}
function banner(message){
 $('banner').hidden=!message
 $('banner').textContent=message
}
function draw(){
 ctx.drawImage(bg,0,0,1120,600)
 cars.forEach(({distance,spin},i)=>{
  const p=track.at(distance,i?24:-24)
  drawCar(ctx,p,i,spin)
  if(spin>0){
   ctx.font='700 28px Fredoka';ctx.textAlign='center'
   ctx.strokeStyle='#202c41';ctx.lineWidth=6;ctx.strokeText('Oops!',p.x,p.y-32)
   ctx.fillStyle='#ffda55';ctx.fillText('Oops!',p.x,p.y-32)
  }
 })
}
function setup(){
 phase='setup';paused=false
 $('pause').disabled=true;$('pause').innerHTML=icon(Pause);$('pause').ariaLabel='Pause'
 $('setup').hidden=false;$('controls').hidden=$('reset').hidden=true
 duo=$('mode').selectedIndex===2
 const index=$('route').selectedIndex
 track=circuit(index)
 drawBoard(paint,track,index)
 key='slot.best.'+index
 record=Number(localStorage[key])||Infinity
 cars=[0,1].map(i=>({name:drivers[(driver+i)%4],distance:0,speed:0,spin:0,lap:0,last:0,best:Infinity,held:false}))
 $('tip').textContent=`${cars[0].name} in red · Hold ${duo?'A or L':'Space'} or your pedal to go. Release on LIFT.`+(isFinite(record)?' Best lap '+clock(record):'')
 banner('');draw();motor()
}
$('route').onchange=$('mode').onchange=$('reset').onclick=setup
setup()
$('start').onclick=()=>{
 if(phase==='finish')setup()
 total=Number($('laps').value)
 $('setup').hidden=true;$('controls').hidden=$('reset').hidden=false
 $('pause').disabled=false
 $('pad1').disabled=!duo
 $('tip').textContent='Hold to accelerate · Release on LIFT to avoid spinning out'
 cars.forEach((car,i)=>{
  $('name'+i).textContent=car.name+' · '+(duo?['A','L'][i]:i?'CPU':'Space')
 })
 phase='count';time=-3;banner('3');beep(390);hud()
}
function pause(){
 if(!['count','race'].includes(phase))return
 paused=!paused;motor()
 cars.forEach(c=>c.held=false)
 $('pause').innerHTML=icon(paused?Play:Pause)
 $('pause').ariaLabel=paused?'Resume':'Pause'
 banner(paused?'Paused':time<0?Math.ceil(-time):'')
}
$('pause').onclick=pause
window.onblur=()=>{if(!paused)pause()}
function press(i,held){
 if((i&&!duo)||paused||!['count','race'].includes(phase))return
 cars[i].held=held
}
for(const i of [0,1]){
 const pad=$('pad'+i)
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);press(i,true)}
 pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=()=>press(i,false)
 pad.oncontextmenu=e=>e.preventDefault()
}
window.onkeydown=window.onkeyup=e=>{
 if(e.code==='Escape'&&e.type==='keydown'&&!e.repeat)pause()
 if(!['count','race'].includes(phase))return
 const i=['KeyA','KeyL'].indexOf(e.code)
 if(i>=0||e.code==='Space'){
  e.preventDefault()
  if(!e.repeat)press(Math.max(i,0),e.type==='keydown')
 }
}
function road(car){
 return track.samples[Math.floor(car.distance%track.length)]
}
function hud(){
 motor()
 cars.forEach((car,i)=>{
  $('time'+i).textContent=clock(Math.max(0,time-car.last))
  const lift=car.lift=road(car).safe<520 && car.speed>road(car).safe-(car.lift?120:68)
  $('cue'+i).textContent=car.spin?'SPIN!':i&&!duo?Math.round(car.speed*.4)+' km/h':lift?'LIFT':'HOLD'
  $('lap'+i).textContent='Lap '+Math.min(total,car.lap+1)+' / '+total
  $('pad'+i).classList.toggle('lift',lift&&!car.spin&&(!i||duo))
  $('pad'+i).classList.toggle('down',car.held)
  $('speed'+i).style.width=car.speed/5.2+'%'
 })
}
function finish(winner){
 phase='finish'
 $('pause').disabled=true
 banner(winner.name+' wins!  '+clock(time))
 $('controls').hidden=true;$('setup').hidden=false
 $('start').innerHTML='Race again '+icon(RotateCcw)
 const best=Math.min(cars[0].best,duo?cars[1].best:Infinity)
 if(best<record){
  localStorage[key]=best
  record=best
 }
 $('tip').textContent=cars.map(c=>c.name+' · '+(isFinite(c.best)?clock(c.best):'No lap')).join('   /   ')+(isFinite(record)?'   •   Best lap '+clock(record):'')
 beep(880,.6)
}
function step(dt){
 const prev=time
 time+=dt
 if(phase==='count'){
  if(Math.ceil(-prev)!==Math.ceil(-time)){
   banner(time<0?Math.ceil(-time):'Go!')
   beep(time<0?390:780,.3)
  }
  if(time<0)return
  phase='race'
 }
 if(prev<.65&&time>=.65)banner('')
 let winner
 cars.forEach((car,i)=>{
  if(car.spin>0){car.spin=Math.max(0,car.spin-dt);return}
  const {safe,limit}=road(car)
  if(i&&!duo)car.held=car.speed<safe*($('mode').selectedIndex ? .78 : .55)
  car.speed=Math.max(0,Math.min(520,car.speed+dt*(car.held?375:-630)))
  if(car.speed>limit+16){
   car.speed=0;car.spin=1;beep(112,.45);return
  }
  car.distance+=car.speed*dt
  if(car.distance>=(car.lap+1)*track.length){
   car.best=Math.min(car.best,time-car.last);car.last=time;car.lap++
   if(!i)beep(660,.23)
   if(car.lap===total&&(!winner||car.distance>winner.distance))winner=car
  }
 })
 if(winner)finish(winner)
}
let last=performance.now()
function frame(now){
 let dt=Math.min(.12,(now-last)/1000)
 last=now
 if(!paused&&['race','count'].includes(phase)){
  while(dt>0&&phase!=='finish'){
   const slice=Math.min(dt,1/120);step(slice);dt-=slice
  }
  hud();draw()
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
