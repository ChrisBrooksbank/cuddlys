import {cup,finishEvent,lockCup} from './club.js'
import './racing.css'
import {advance,newCar} from './slot-physics.js'
import {speedway} from './speedway.js'
import {editTrack} from './track-editor.js'
import {circuit,layouts} from './circuit.js'
import {createElement,ArrowLeft,Volume2,VolumeX,Pause,Play,Flag,Map,Camera,RotateCcw,Pencil} from 'lucide'

const icon=i=>createElement(i,{'stroke-width':2.6}).outerHTML
const $=id=>document.getElementById(id)
const drivers=['Monty','Hamish','George','Perogi']
const chosen=new URLSearchParams(location.search).get('racing')||localStorage.character
const driver=Math.max(0,drivers.findIndex(n=>n.toLowerCase()===chosen))
document.body.innerHTML=`
<header><a href="/">${icon(ArrowLeft)} Cuddlys</a>
<h1>${icon(Flag)} Slot Racers</h1>
<div><button id="view" aria-label="Overhead view">${icon(Map)}</button><button id="sound" aria-label="Sound"></button>
<button id="pause" aria-label="Pause" disabled>${icon(Pause)}</button></div></header>
<main>
<div class="board"><canvas id="raceway" aria-label="3D slot car circuit"></canvas><svg id="mini" viewBox="-10 -10 1140 620" hidden></svg><div id="advice" hidden></div><div id="telemetry" hidden></div>
<div id="banner" role="status" hidden></div></div>
<div id="editor" hidden></div>
<section id="setup">
<button id="edit">${icon(Pencil)} Edit track</button>
<label>Circuit<select id="route"><option>Duck Pond</option><option>Pine Pass</option></select></label>
<label>Opponent<select id="mode"><option>Easy CPU</option><option>Pro CPU</option><option>Player 2</option></select></label>
<label>Laps<select id="laps"><option>3</option><option selected>5</option><option>10</option></select></label>
<button id="start">Race now ${icon(Play)}</button></section>
<section id="controls" hidden>
${[0,1].map(i=>`<button class="pad" id="pad${i}"><span id="name${i}"></span><strong id="cue${i}"></strong><span id="lap${i}"></span><small id="time${i}"></small><i id="speed${i}"></i></button>`).join('')}
</section>
<footer><span id="tip"></span><button id="reset" hidden>${icon(RotateCcw)} Setup</button></footer>
</main>`
const game=speedway($('raceway'),driver)
let custom=JSON.parse(localStorage.slotTrack||'null'),overview=false,current
if(custom)$('route').add(new Option('My Track'))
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
 if(phase==='edit')return
 const active=phase==='race'||phase==='count'
 game.render(cars,overview||(duo&&active)?'map':active?'chase':'intro',performance.now()/1000)
}
function view(){
 overview=!overview
 $('view').innerHTML=icon(overview?Camera:Map)
 $('view').ariaLabel=overview?'Car view':'Overhead view'
 if(phase==='race'||phase==='count')hud()
 draw()
}
$('view').onclick=view
function setup(){
 phase='setup';paused=false
 $('pause').disabled=true;$('pause').innerHTML=icon(Pause);$('pause').ariaLabel='Pause'
 $('start').innerHTML='Race now '+icon(Play)
 $('setup').hidden=false;$('controls').hidden=$('reset').hidden=true
 duo=$('mode').selectedIndex===2
 const index=$('route').selectedIndex
 const points=layouts[index]||custom
 if(points!==current){
  current=points;track=circuit(points);game.build(track,index)
  $('mini').innerHTML='<path d="'+track.path+'" stroke="#fff4d6" stroke-width="64" fill="none"/><circle id="dot1" r="54" fill="#158bff"/><circle id="dot0" r="54" fill="#ff302d"/>'
 }
 $('view').disabled=false
 $('mini').setAttribute('hidden','');$('advice').hidden=$('telemetry').hidden=true
 key='slot.3d.best.'+(index===2?JSON.stringify(points):index)
 record=Number(localStorage[key])||Infinity
 cars=[0,1].map(i=>newCar(drivers[(driver+i)%4]))
 $('tip').textContent=`${cars[0].name} in red · Hold ${duo?'A or L':'Space'} or your pedal to go. Release on LIFT.`+(isFinite(record)?' Best lap '+clock(record):'')
 banner('');draw();motor()
}
$('route').onchange=$('mode').onchange=$('reset').onclick=setup
if(cup){
 lockCup({route:cup.level?1:0,mode:cup.level===2?1:0,laps:0})
 $('edit').hidden=true
}
setup()
$('edit').onclick=()=>{
 phase='edit';$('editor').hidden=false
 $('setup').hidden=true;$('view').disabled=true
 document.body.classList.add('editing')
 const close=()=>{
  document.body.classList.remove('editing')
  $('editor').hidden=true;setup()
 }
 editTrack($('editor'),current,points=>{
  custom=points;localStorage.slotTrack=JSON.stringify(points)
  if($('route').length===2)$('route').add(new Option('My Track'))
  $('route').selectedIndex=2
  close()
 },close)
}
$('start').onclick=()=>{
 if(phase==='finish')setup()
 total=Number($('laps').value)
 $('setup').hidden=true;$('controls').hidden=$('reset').hidden=false
 $('pause').disabled=false
 $('view').disabled=duo
 $('telemetry').hidden=false
 $('pad1').disabled=!duo
 $('tip').textContent='Release on LIFT · Clean corners earn a boost'
 cars.forEach((car,i)=>{
  $('name'+i).textContent=car.name+' · '+(duo?['A','L'][i]:i?'CPU':'Space')
 })
 phase='count';time=-3;banner('3');beep(390);hud();draw()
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
const surface=$('raceway')
surface.onpointerdown=e=>{
 if(duo||paused||!['count','race'].includes(phase))return
 surface.setPointerCapture(e.pointerId);press(0,true)
}
surface.onlostpointercapture=surface.onpointerup=surface.onpointercancel=()=>press(0,false)
window.onkeydown=window.onkeyup=e=>{
 if(e.code==='KeyC'&&e.type==='keydown'&&!e.repeat&&!$('view').disabled)view()
 if(e.code==='Escape'&&e.type==='keydown'&&!e.repeat)pause()
 if(!['count','race'].includes(phase))return
 const i=['KeyA','KeyL'].indexOf(e.code)
 if(i>=0||e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW'){
  e.preventDefault()
  if(!e.repeat)press(Math.max(i,0),e.type==='keydown')
 }
}
function hud(){
 motor()
 $('mini').toggleAttribute('hidden',duo||overview)
 const first=cars[0].distance>=cars[1].distance
 $('telemetry').textContent=duo?(first?cars[0]:cars[1]).name+' leads':(first?'1st':'2nd')+' · '+Math.round(cars[0].speed*.4)+' km/h'
 cars.forEach((car,i)=>{
  const point=track.at(car.distance)
  $('dot'+i).setAttribute('cx',point.x);$('dot'+i).setAttribute('cy',point.y)
  $('time'+i).textContent=clock(Math.max(0,time-car.last))
  const lift=car.lift
  if(!i){
   $('advice').hidden=duo||(!lift&&!car.spin&&!car.boost)
   $('advice').textContent=car.spin?'Spin out!':lift?'▼ LIFT ▼':'BOOST!'
  }
  $('cue'+i).textContent=car.spin?'SPIN!':i&&!duo?Math.round(car.speed*.4)+' km/h':lift?'LIFT':car.boost?'BOOST':'HOLD'
  $('lap'+i).textContent='Lap '+Math.min(total,car.lap+1)+' / '+total
  $('pad'+i).classList.toggle('lift',lift&&!car.spin&&(!i||duo))
  $('pad'+i).classList.toggle('down',car.held)
  $('speed'+i).style.width=car.speed/5.2+'%'
 })
}
function finish(winner){
 phase='finish'
 cars.forEach(car=>{car.held=false;car.spin=car.boost=car.speed=0})
 $('mini').setAttribute('hidden','');$('advice').hidden=$('telemetry').hidden=true
 $('view').disabled=false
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
 finishEvent('racing',winner===cars[0]?2:0)
 if(cup){
  $('start').innerHTML='Cup standings'
  $('start').onclick=()=>location.href='?cup'
 }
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
  const pace=i&&!duo?(cup?[.6,.73,.83][cup.level]:$('mode').selectedIndex ? .83 : .64):0
  const event=advance(car,track,dt,pace)
  if(event==='spin')beep(112,.45)
  if(event==='boost')beep(990,.18)
  if(car.distance>=(car.lap+1)*track.length){
   car.best=Math.min(car.best,time-car.last);car.last=time;car.lap++
   if(!i)beep(660,.23)
   if(car.lap===total&&(!winner||car.distance>winner.distance))winner=car
  }
 })
 if(winner)finish(winner)
}
let last=performance.now(),lastPaint=0
function frame(now){
 let dt=Math.min(.12,(now-last)/1000)
 last=now
 if(!paused&&['race','count'].includes(phase)){
  while(dt>0&&phase!=='finish'){
   const slice=Math.min(dt,1/120);step(slice);dt-=slice
  }
  if(phase!=='finish')hud()
  else motor()
 }
 if(!paused&&phase!=='edit'&&performance.now()-lastPaint>=15){
  lastPaint=performance.now();draw()
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
