import {cup,finishEvent,lockCup} from './club.js'
import './curling.css'
import {pond,colors} from './pond.js'
import {launch,step,score,simulate,plan,dt,layouts,clamp,house} from './ice.js'
import {createElement,Volume2,VolumeX,ArrowLeft,CircleHelp,Pause,Play,Map,RotateCcw,FastForward,ChevronsUp,Trophy,Snowflake,Maximize,Minimize} from 'lucide'
const $=s=>document.querySelector(s)
const icon=i=>createElement(i,{'stroke-width':2.6}).outerHTML
const button=(id,i,label)=>`<button id="${id}" aria-label="${label}" title="${label}">${icon(i)}</button>`
const dial=(id,name,min,max,step)=>`<label>${name}<output id="${id}Val"></output><input aria-label="${name}" type="range" id="${id}" min="${min}" max="${max}" step="${step}"></label>`
document.body.innerHTML=`
<canvas id="pond" aria-label="Curling pond. Tap the ice to aim or pull back and release."></canvas>
<div id="tools">
 ${button('view',Map,'Overhead view')}${button('help',CircleHelp,'How to play')}${button('audio',Volume2,'Sound')}${button('full',Maximize,'Full screen')}${button('pause',Pause,'Pause')}
</div>
<a href="/" id="home">${icon(ArrowLeft)} Cuddlys</a>
<div id="lobby" class="card">
 <div class="overline">${icon(Snowflake)} Cuddlys Party ${icon(Snowflake)}</div>
 <h1>Cuddly Curling</h1>
 <div class="caption">Choose who’s playing</div>
 <div id="roster"></div>
 <div class="settings"><label>Computer skill<select id="level"><option>Gentle</option><option selected>Skilled</option><option>Expert</option></select></label>
 <label>Guide<select id="guide"><option>Full</option><option>Short</option></select></label>
 <label>Rounds<select id="rounds"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>5</option></select></label></div>
 <button class="primary" id="start">${icon(Play)} Play now</button>
 <small id="summary"></small>
</div>
<div id="scores" hidden></div>
<div id="status" aria-live="polite"></div>
<div id="deck" hidden>
 ${dial('angle','Aim',-45,45,.1)}${dial('spin','Curl',-1,1,.05)}${dial('power','Power',25,100,.1)}
 <button id="go" class="primary">${icon(ChevronsUp)} Launch</button>
</div>
<div id="flight" hidden>
 <button id="brush" class="primary">Hold to sweep</button>
 <button id="skip">${icon(FastForward)} Skip</button>
</div>
<div id="result" hidden></div>
<div id="veil" hidden><div class="card" id="dialog"></div></div>`
await document.fonts.load('600 20px Fredoka')
const canvas=$('#pond'),world=pond(canvas),riders=world.riders
const name=id=>riders[id].data.name
const pic=id=>`<img style="--team:${colors[id]}" src="${riders[id].img}" alt="">`
const fav=Math.max(0,riders.findIndex(r=>r.data.id===(new URLSearchParams(location.search).get('curling')||localStorage.character)))
const order=cup?[fav,...[1,2,3].map(i=>(i+fav)%4)]:[fav,...[0,1,2,3].filter(i=>i!==fav)]
const roles=['Player','CPU','Off','Off']
$('#roster').innerHTML=order.map((id,i)=>`<label>${pic(id)}${name(id)}<select aria-label="${name(id)}" id="role${i}">${['Player','CPU','Off'].map(r=>`<option ${r===roles[i]?'selected':''}>${r}</option>`).join('')}</select></label>`).join('')
function setup(){
 roles.forEach((r,i)=>roles[i]=$('#role'+i).value)
 const people=roles.filter(r=>r==='Player').length,bots=roles.filter(r=>r==='CPU').length
 $('#start').disabled=!people||people+bots<2
 $('#level').disabled=!bots
 $('#summary').textContent=!people?'Choose at least one human player':people+bots<2?'Add a friend or computer opponent':people+' player'+(people===1?'':'s')+(bots?' + '+bots+' CPU':' · Pass and play')+'  ·  3 sleds each per round'
}
$('#roster').onchange=setup
setup()
if(cup)lockCup({role0:0,role1:1,role2:2,role3:2,level:cup.level,rounds:cup.level})

let audio,noise,sound=localStorage.mute!=='true'
function unlock(){
 if(!sound||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
 if(!noise){
   noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
   const arr=noise.getChannelData(0)
   for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
 }
}
function note(hz,len=.24,volume=.06,delay=0,end=hz){
 if(!audio||!sound)return
 const t=audio.currentTime+delay,g=audio.createGain()
 let source
 if(hz){
   source=audio.createOscillator()
   source.frequency.setValueAtTime(hz,t);source.frequency.exponentialRampToValueAtTime(end,t+len)
   source.connect(g)
 }else{
   source=audio.createBufferSource();source.buffer=noise
   const filter=audio.createBiquadFilter();filter.frequency.value=end||1800
   source.connect(filter).connect(g)
 }
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 g.connect(audio.destination);source.start(t);source.stop(t+len)
}
function tune(notes){notes.forEach((n,i)=>note(n,.38,.055,i*.105))}
function soundIcon(){
 $('#audio').innerHTML=icon(sound?Volume2:VolumeX)
 $('#audio').ariaLabel=sound?'Mute':'Unmute'
}
soundIcon()
$('#audio').onclick=()=>{sound=!sound;localStorage.mute=!sound;unlock();soundIcon();note(880)}
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>$('#full').innerHTML=icon(document.fullscreenElement?Minimize:Maximize)

let phase='lobby',players=[],totals,round,rounds,turn,id,level,board=[],layout=[],winners=[]
let shot,clock=0,acc=0,dragging,brushing=false,fuel,top=false,history=[],events=[],summary='',paused=false,replayed=0
const isBot=()=>roles[order.indexOf(id)]==='CPU'
const hide=(q,h)=>$(q).hidden=h
function hud(){
 const lobby=phase==='lobby',won=phase==='win',aim=phase==='aim',moving=phase==='moving',replay=phase==='replay'
 hide('#lobby',!lobby);hide('#home',!lobby);hide('#scores',lobby||won)
 hide('#view',lobby||won);hide('#pause',lobby||won)
 hide('#deck',!aim);hide('#flight',!(moving||replay))
 hide('#brush',!moving||isBot());hide('#result',!['rest','end','win'].includes(phase))
 $('#status').textContent=aim?'Tap ice to aim  ·  Pull back to fire':phase==='cpu'?name(id)+' is aiming…':replay?'Slow motion':moving?name(id)+' on the ice':''
 if(lobby||won)return
 $('#scores').innerHTML=`<div class="round">Round ${round} / ${rounds} <span>Sled ${1+Math.floor(turn/players.length)} / 3</span></div>`+
 players.map(k=>`<div class="team ${k===id?'active':''}" style="--team:${colors[k]}">${pic(k)}<div>${name(k)}<small>${roles[order.indexOf(k)]==='CPU'?'CPU':'Player'}</small></div><b>${totals[k]}</b><em>+${board.reduce((a,s)=>a+(s.id===k?score(s):0),0)}</em></div>`).join('')
}
function state(p){phase=p;clock=acc=0;dragging=null;brushing=false;hud()}
function begin(){
 unlock();tune([392,523,659])
 players=order.filter((k,i)=>roles[i]!=='Off')
 totals=[0,0,0,0];rounds=Number($('#rounds').value);level=$('#level').selectedIndex
 round=0;top=false;$('#view').classList.remove('on');winners=[]
 nextRound()
}
$('#start').onclick=begin
function nextRound(){
 round++;turn=0;layout=layouts[(round-1)%layouts.length]
 board=[];world.clear();ready()
}
function ready(){
 id=players[(turn+round-1)%players.length]
 world.clear();history=[];events=[];fuel=.68
 $('#brush').style.setProperty('--fuel','100%')
 $('#brush').disabled=false
 const reply=turn+1<players.length*3?players[(turn+round)%players.length]:null
 shot=isBot()?plan(board,layout,id,level,totals,reply):{angle:0,spin:0,power:$('#guide').selectedIndex?60:72}
 state(isBot()?'cpu':'aim')
 predict()
}
function predict(){
 const path=[]
 let last={x:0,y:0},contact=false
 const future=simulate(board,layout,id,shot,{
   hit:(s,v,type)=>{if(type==='hit')contact=true},
   sample:s=>{
     if(!contact&&Math.hypot(last.x-s.x,last.y-s.y)>.34){
       path.push([s.x,s.y]);last={x:s.x,y:s.y}
     }
   }
 })
 world.guide(path,future.at(-1),$('#guide').selectedIndex===1)
 for(const key of ['angle','spin','power']){
   const input=$('#'+key)
   input.value=shot[key]
   const n=+input.value
   $('#'+key+'Val').textContent=key==='power'?Math.round(n*10)/10+'%':!n?'Straight':(n<0?'L ':'R ')+(key==='angle'?Math.abs(n)+'°':Math.round(100*Math.abs(n))+'%')
   input.style.setProperty('--fill',100*(n-input.min)/(input.max-input.min)+'%')
 }
}
for(const k of ['angle','spin','power'])$('#'+k).oninput=e=>{shot[k]=+e.target.value;predict()}
function fire(){
 if(phase!=='aim'&&phase!=='cpu')return
 unlock();note(0,.54,.13);note(340,.23,.055,0,120)
 board.push(launch(id,shot));state('moving')
 world.clear();record()
}
$('#go').onclick=fire
function record(){history.push(board.map(s=>({...s})))}
function impact(s,v,type){
 world.burst(s,Math.min(40,Math.round(v*5)))
 note(0,.2,.09)
 note(type==='bank'?380:185,.21,.12,0,65)
 if(type==='hit')note(740,.16,.035)
 if(type==='out')note(480,.43,.07,0,92)
}
function advance(fast=false){
 const sweep=brushing&&fuel>0&&!isBot()
 if(sweep){
   fuel=Math.max(0,fuel-dt)
   $('#brush').style.setProperty('--fuel',100*fuel/.68+'%')
   $('#brush').disabled=!fuel
 }
 const moving=step(board,layout,sweep,(s,v,type)=>{
   events.push({s:{...s},v,type,frame:history.length})
   if(!fast)impact(s,v,type)
 })
 record()
 if(!fast&&history.length%18===0)note(0,.26,sweep?.086:.026,0,sweep?4200:1800)
 if(!moving||history.length>800)finish()
}
function finish(){
 const s=board.at(-1),points=score(s)
 const diff=board.reduce((a,b,i)=>a+(b.id!==id?score(history[0][i])-score(b):0),0)
 const banks=events.some(e=>e.type==='bank')
 summary=s.out?'Off the pond!':(banks&&points?'Bank shot! ':points===5?'Bullseye! ':name(id)+' ')+(points?'+'+points:'outside the rings')
 if(diff>0)summary+=' · Denied '+diff
 if(points||diff>0)tune(points===5?[523,659,784,1047]:[523,784])
 else note(330,.38,.04,0,221)
 result()
}
function result(){
 const last=turn+1===players.length*3
 state(last?'end':'rest')
 const next=players[(turn+round)%players.length]
 $('#result').innerHTML=`<div>${summary}</div><div class="row"><button id="replay">${icon(RotateCcw)} Replay</button><button class="primary" id="next">${last?(round===rounds?'Podium':'Next round'):name(next)+' next'} ${icon(Play)}</button></div>`
 $('#replay').onclick=()=>{world.clear();replayed=0;state('replay')}
 $('#next').onclick=()=>{
   if(!last){turn++;ready();return}
   for(const s of board)totals[s.id]+=score(s)
   if(round<rounds){nextRound();return}
   const ranks=players.slice().sort((a,b)=>totals[b]-totals[a])
   winners=ranks.filter(k=>totals[k]===totals[ranks[0]])
   layout=[];state('win')
   tune([523,659,784,1047,784,1047,1319])
   $('#result').innerHTML=`<div>${icon(Trophy)} ${winners.length>1?'Shared victory!':name(winners[0])+' wins!'}</div><div class="row standings">${ranks.map(k=>name(k)+' '+totals[k]).join(' · ')}</div><div class="row"><button id="menu">Setup</button><button class="primary" id="again">Play again</button></div>`
   finishEvent('curling',winners.includes(fav)?winners.length===1?2:1:0)
   $('#menu').onclick=lobby;$('#again').onclick=begin
   if(cup){
    $('#menu').hidden=true
    $('#again').textContent='Cup standings'
    $('#again').onclick=()=>location.href='?cup'
   }
 }
}
$('#skip').onclick=()=>{
 if(phase==='replay')result()
 else while(phase==='moving')advance(true)
}
function lobby(){close();winners=[];layout=[];state('lobby')}
function close(){paused=false;hide('#veil',true)}
function dialog(help){
 paused=true;brushing=false;dragging=null
 hide('#veil',false)
 $('#dialog').innerHTML=(help?`<h2>How to play</h2>
 <p><strong>Closest scores most.</strong> Each sled’s centre earns 5 in red, 3 in white or 1 in blue. The + scores can change until the last shot. Most points across all rounds wins.</p>
 <p><strong>Tap a spot</strong> to set aim and power, then launch. Or drag down anywhere on the pond and release. The full guide predicts your finish. The short guide shows just your opening line.</p>
 <p><strong>Curl</strong> around guards or bank off wood. Both ends are open and sleds stopping inside the launch line are out. Hold Sweep after launch to go farther and straighter. You get a short burst per shot.</p>
 <p><strong>Try the map</strong> for a clear view. Use arrows to aim and adjust power, A/D to curl, Space to fire or hold it again to sweep.</p>`:'<h2>Paused</h2>')+
 '<button class="primary" id="resume">'+(help?'Got it':'Resume')+'</button>'+(phase!=='lobby'&&!help?'<button id="quit">End match &amp; return to setup</button>':'')
 $('#resume').onclick=close
 if($('#quit'))$('#quit').onclick=lobby
}
$('#help').onclick=()=>dialog(true)
$('#pause').onclick=()=>dialog(false)
$('#view').onclick=()=>{$('#view').classList.toggle('on',top=!top)}
canvas.onpointerdown=e=>{
 if(phase!=='aim'||paused||!e.isPrimary)return
 canvas.setPointerCapture(e.pointerId);dragging={x:e.clientX,y:e.clientY,orig:{...shot}}
}
canvas.onpointermove=e=>{
 if(!dragging||!e.isPrimary)return
 const dx=dragging.x-e.clientX,dy=e.clientY-dragging.y
 if(dy<14)return
 dragging.pulled=true
 shot.angle=clamp(Math.atan2(dx,dy)*180/Math.PI,-45,45)
 shot.power=clamp(Math.hypot(dx,dy)*100/Math.min(innerHeight*.23,190),25,100)
 predict()
}
canvas.onpointerup=e=>{
 if(!dragging||!e.isPrimary)return
 if(dragging.pulled){
   if(e.clientY-dragging.y>=14)fire()
   else{shot=dragging.orig;predict()}
 }else{
   const p=world.pick(e.clientX,e.clientY)
   if(p&&p.y>0){
     shot.angle=clamp(Math.atan2(p.x,p.y)*180/Math.PI,-45,45)
     shot.power=clamp(72*Math.sqrt(Math.hypot(p.x,p.y)/house),25,100)
     predict()
   }
 }
 dragging=null
}
canvas.onpointercancel=()=>{dragging=null}
$('#brush').onpointerdown=e=>{$('#brush').setPointerCapture(e.pointerId);brushing=true}
$('#brush').onlostpointercapture=()=>brushing=false
window.onblur=()=>{brushing=false;dragging=null}
window.onkeydown=e=>{
 if(e.code==='Escape'){
   if(paused)close()
   else if(!['lobby','win'].includes(phase))dialog(false)
   return
 }
 if(paused||!['aim','moving'].includes(phase))return
 if(e.code==='Space'){
   e.preventDefault()
   if(!e.repeat){
     if(phase==='aim')fire()
     else brushing=true
   }
 }else if(phase==='aim'){
   const controls={ArrowLeft:['angle',-1],ArrowRight:['angle',1],ArrowUp:['power',1],ArrowDown:['power',-1],KeyA:['spin',-.05],KeyD:['spin',.05]}
   if(!controls[e.code])return
   e.preventDefault()
   const [key,delta]=controls[e.code],input=$('#'+key)
   shot[key]=clamp(shot[key]+delta*(e.shiftKey?.1:1),+input.min,+input.max)
   predict()
 }
}
window.onkeyup=e=>{if(e.code==='Space')brushing=false}
let last=performance.now(),time=0
function frame(now){
 const elapsed=Math.min(.15,(now-last)/1000);last=now
 requestAnimationFrame(frame)
 if(paused)return
 time+=elapsed;clock+=elapsed
 if(phase==='cpu'&&clock>1.2)fire()
 if(phase==='moving'){
   acc+=elapsed
   while(acc>=dt&&phase==='moving'){acc-=dt;advance()}
 }
 let stones=board,view=top?'top':'normal'
 const aim=phase==='aim'||phase==='cpu'
 if(aim)stones=[...board,launch(id,{...shot,power:0})]
 if(phase==='replay'){
   const frame=Math.floor(clock*.55/dt)
   while(replayed<events.length&&events[replayed].frame<=frame){
     const {s,v,type}=events[replayed++]
     impact(s,v,type)
   }
   if(frame>=history.length)result()
   else stones=history[frame]
 }
 if(phase==='lobby'||phase==='win'){
   view=phase
   const cast=phase==='lobby'?order:players.slice().sort((a,b)=>totals[b]-totals[a])
   const spots=cast.length===4?[[-.61,-.38],[.61,-.38],[-1.79,.15],[1.79,.15]]:
     cast.length===3?[[0,-.38],[-1.3,.15],[1.3,.15]]:[[-.65,0],[.65,0]]
   stones=cast.map((k,i)=>({...launch(k,{angle:0,power:0,spin:0}),x:spots[i][0],y:spots[i][1],yaw:-spots[i][0]*.14,lift:winners.includes(k)?.48:0}))
 }
 world.render({stones,layout,view,aim,follow:!top&&!aim&&view==='normal',dt:elapsed,t:time,sweeping:brushing&&fuel>0,winners})
}
hud()
requestAnimationFrame(frame)
