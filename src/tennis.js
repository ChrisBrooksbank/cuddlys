import {cup,finishEvent,lockCup} from './club.js'
import './tennis.css'
import {court} from './court.js'
import {match,ready,step,award,dt,scoreText,clamp} from './rally.js'
import {createElement,ChevronLeft,ChevronRight,Volume2,VolumeX,Maximize,Pause,CircleHelp,ArrowLeft,Play,RotateCcw,Star} from 'lucide'

const $=s=>document.querySelector(s)
const icon=i=>createElement(i,{'stroke-width':2.8}).outerHTML
const btn=(id,i,title)=>`<button id="${id}" aria-label="${title}" title="${title}">${icon(i)}</button>`
document.body.innerHTML=`
<canvas></canvas>
<a href="/">${icon(ArrowLeft)} Cuddlys</a>
<nav>${btn('sound',Volume2,'Sound')}${btn('full',Maximize,'Full screen')}${btn('help',CircleHelp,'Controls')}${btn('pause',Pause,'Pause')}</nav>
<main>
<header><small>★ &nbsp; SUNNY PARK &nbsp; ★</small><h1>Cuddly <em>Tennis</em></h1></header>
<section><div id="choose"></div>
<footer><label>Opponent<select id="level"><option value="0">Gentle CPU</option><option value="1" selected>Club CPU</option><option value="2">Pro CPU</option><option value="-1">Player 2</option></select></label>
<label>First to<select id="length"><option value="1">1 game</option><option value="2">2 games</option><option value="3">3 games</option></select></label>
<button class="go" id="start">${icon(Play)} Play</button></footer></section>
</main>
<aside hidden></aside><div id="hint"></div><div id="rally"></div>
<div id="pads" hidden></div>
<article hidden><strong>● &nbsp; REPLAY</strong><button id="skip">Skip ›</button></article>
<div id="veil" hidden><section id="dialog"></section></div>`
await document.fonts.load('700 24px Fredoka')
const canvas=$('canvas'),world=court(canvas),toys=world.toys
const fav=Math.max(0,toys.findIndex(t=>t.data.id===(new URLSearchParams(location.search).get('tennis')||localStorage.character)))
const ids=[fav,(fav+1)%4],name=i=>toys[ids[i]].data.name
let resultAt=0
let m,mode='home',muted=false,audio,frames=[],cursor=0,clock=0,prev,point,wasGame,pausedMode
const keys=new Set(),touches=new Map(),latch=[0,0]
function tone(freq,duration=.1,volume=.065,finish=freq,delay=0){
 if(!audio||muted)return
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(finish,t+duration)
 g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+duration)
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+duration)
}
function unlock(){
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
}
window.addEventListener('pointerdown',unlock)
if(cup)lockCup({level:cup.level,length:0})
function choose(){
 $('#choose').innerHTML=ids.map((id,i)=>`<div class="team t${i}">${btn('prev'+i,ChevronLeft,'Previous cuddly '+(i+1))}<div><small>${i?$('#level').value==='-1'?'PLAYER 2':'COMPUTER':'PLAYER 1'}</small>${name(i)}</div>${btn('next'+i,ChevronRight,'Next cuddly '+(i+1))}</div>`).join('<b>VS</b>')
 if(cup){$('#choose').querySelectorAll('button').forEach(b=>b.disabled=true);return}
 ids.forEach((_,i)=>[-1,1].forEach(d=>{
   $(d<0?'#prev'+i:'#next'+i).onclick=()=>{
     do ids[i]=(ids[i]+4+d)%4
     while(ids[i]===ids[1-i])
     choose();tone(550)
   }
 }))
}
choose()
$('#level').onchange=choose
function clear(){
 keys.clear();touches.clear();latch.fill(0)
 document.querySelectorAll('.stick i').forEach(i=>i.style.transform='')
}
function show(state){
 clear();mode=state
 document.body.classList.toggle('result',state==='result')
 if(state==='result'){
   resultAt=clock
   const cheers=[['Woohoo!','Oh, antlers!'],['Moo-rvellous!','Hmph!'],['Yippee!','Bananas!'],['Roar!','Grrr!']]
   const grumble=m.hits%3===1
   const speaker=grumble?1-point:point
   const bubble=document.createElement('div')
   bubble.className='quip t'+speaker
   bubble.textContent=cheers[ids[speaker]][+grumble]
   bubble.onanimationend=()=>bubble.remove()
   document.body.append(bubble)
 }else $('.quip')?.remove()
 $('main').hidden=!!m
 $('aside').hidden=!m
 $('#pause').hidden=!m
 $('a').hidden=!!m
 $('#pads').hidden=state!=='play'
 $('article').hidden=state!=='replay'
 $('#veil').hidden=!['help','pause','result'].includes(state)
 $('#hint').textContent=$('#rally').textContent=''
}
show('home')
function scores(state=m){
 document.querySelectorAll('.s3').forEach((el,i)=>el.classList.toggle('lit',state.power[i]>=1))
 $('aside').innerHTML=ids.map((id,i)=>`<div class="row t${i}"><img src="${toys[id].img}"><span>${name(i)}<i style="width:${state.power[i]*100}%"></i></span><small>${state.server===i?'●':''}</small><b>${state.games[i]}</b><b>${scoreText(state.points,i)}</b></div>`).join('')
}
function serve(){
 ready(m);frames=[];scores();show('play')
 const [a,b]=m.points
 const info=a>=3&&b>=3?a===b?'Deuce':`Advantage ${name(+(b>a))}`:Math.max(a,b)===3?m.games[+(b>a)]===m.goal-1?'Match point':'Game point':''
 $('#hint').textContent=[info,m.server&&m.level>=0?name(1)+' serving':name(m.server)+' · Hold '+(m.server?'Enter':'Space')+' or Hit'].filter(Boolean).join('  ·  ')
}
function start(){
 m=match(+$('#length').value,+$('#level').value)
 $('#pads').innerHTML=[0,1].slice(0,m.level<0?2:1).map(i=>`<div class="pad t${i}" data-i="${i}"><button class="stick" aria-label="Move and aim"><i></i></button>${['Hit','Slice','Lob',icon(Star)].map((n,j)=>`<button class="shot s${j}" data-shot="${j}" aria-label="${j===3?'Star shot':n}">${n}</button>`).join('')}</div>`).join('')
 serve();tone(370,.28,.08,740)
}
$('#start').onclick=start
function dialog(state,title,body,actions){
 show(state)
 $('#dialog').innerHTML=`<h2>${title}</h2>${body}<div class="actions">${actions.map(([label],i)=>`<button class="${i?'':'go'}">${label}</button>`).join('')}</div>`
 document.querySelectorAll('.actions button').forEach((el,i)=>el.onclick=actions[i][1])
}
function home(){m=null;show('home')}
function pause(){
 if(!['play','replay'].includes(mode))return
 const back=mode,hint=$('#hint').textContent
 pausedMode=mode
 dialog('pause','Time out',`<p>First to ${m.goal} · ${m.hits} shots</p>`,[['Resume',()=>{show(back);$('#hint').textContent=hint}],['Controls',help],['Restart',start],['Change players',home]])
}
function help(){
 const back=mode,hint=$('#hint').textContent
 dialog('help','How to play',`<p>Hold <b>Hit</b> to serve or chase and return. Steer left or right while holding. Aim towards the net for depth, towards yourself for a shorter ball.</p>
 <p>Move early and hit just before contact for a <b>Perfect</b>. Slice curves short. Lob over a net rusher. Fill the gold bar and use ★ for a power drive.</p>
 <p><b>Move · Hit · Slice · Lob · ★</b><br>P1 &nbsp; WASD · Space · F · G · H<br>P2 &nbsp; Arrows · Enter · K · L · ;<br>Pad &nbsp; Left stick · A · B · X · Y<br>Lobby &nbsp; D-pad selects players, X changes opponent, Y changes length. B replays a point.</p>
 <p>Mouse &nbsp; Hold left, right or middle on the court to aim a drive, slice or lob. Click ★ for power. Touch the stick to move or aim. P2 plays at the top.</p>
 <p>Win four points by two. Yellow dot serves. Games are shown before points. Esc pauses.</p>`,[['Got it',()=>{if(back==='pause'){show(pausedMode);pause()}else{show(back);$('#hint').textContent=hint}}]])
}
$('#help').onclick=help
$('#pause').onclick=pause
$('#sound').onclick=()=>{$('#sound').innerHTML=icon((muted=!muted)?VolumeX:Volume2);tone(700)}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
function result(){
 scores()
 const done=m.winner!=null
 dialog('result',name(point)+(done?' wins!':wasGame?' takes the game!':' scores!'),
 `<p>${m.hits===1?'Ace':m.hits+' shots'} &nbsp; · &nbsp; ${done||wasGame?m.games.join(' – '):m.points.map((_,i)=>scoreText(m.points,i)).join(' – ')}</p>`,
 done&&cup?[['Cup standings',()=>location.href='?cup'],['Replay',replay]]:[[done?'Rematch':'Next point',done?start:serve],[icon(RotateCcw)+' Replay',replay],['Change players',home]])
}
function replay(){cursor=0;show('replay');scores(frames[0])}
$('#skip').onclick=result
const layout=[['KeyA','KeyD','KeyW','KeyS','Space','KeyF','KeyG','KeyH'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','KeyK','KeyL','Semicolon']]
function action(){
 if(mode==='home')start()
 else if(mode==='replay')result()
 else if(mode!=='play')($('#dialog button:focus')||$('#dialog button')).click()
}
window.onkeydown=e=>{
 if(e.target.tagName==='SELECT'&&mode==='home')return
 if(e.code==='Escape'){if(!e.repeat)mode==='pause'||mode==='help'?$('#dialog button').click():pause();return}
 if(!layout.flat().includes(e.code))return
 e.preventDefault()
 if(mode!=='play'){
   if(!e.repeat&&['Space','Enter'].includes(e.code))action()
   return
 }
 keys.add(e.code)
 layout.forEach((row,i)=>{if(!e.repeat&&row.indexOf(e.code)>=4)buffer(i,row.indexOf(e.code)-4)})
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{clear();pause()}
window.oncontextmenu=e=>e.preventDefault()
function buffer(i,shot){latch[i]={until:clock+.32,shot}}
function move(e){
 const touch=touches.get(e.pointerId)
 if(!touch)return
 const {stick,mouse}=touch
 if(stick){
   const r=stick.getBoundingClientRect()
   touch.x=clamp((e.clientX-r.x-r.width/2)/(.35*r.width),-1,1)
   touch.z=clamp((e.clientY-r.y-r.height/2)/(.35*r.height),-1,1)
   stick.firstChild.style.transform=`translate(${touch.x*60}%,${touch.z*60}%)`
 }else if(mouse){
   touch.x=clamp((e.clientX-innerWidth/2)/Math.min(innerWidth*.38,innerHeight*.25),-1,1)
   touch.z=clamp((e.clientY/innerHeight-.42)*3,-1,1)
 }
}
window.addEventListener('pointerdown',e=>{
 if(mode!=='play')return
 const el=e.target.closest('.pad button'),mouse=e.target===canvas
 if(!el&&!mouse)return
 const i=el?+el.parentElement.dataset.i:+(m.level<0&&e.pointerType==='touch'&&e.clientY<innerHeight/2)
 const stick=el?.matches('.stick')?el:null
 const shot=mouse?[0,2,1][e.button]:+el.dataset.shot
 if(!stick)buffer(i,shot)
 e.target.setPointerCapture(e.pointerId)
 touches.set(e.pointerId,{i,stick,mouse,shot})
 move(e)
})
window.onpointermove=move
window.onpointerup=window.onpointercancel=e=>{
 const stick=touches.get(e.pointerId)?.stick
 if(stick)stick.firstChild.style.transform=''
 touches.delete(e.pointerId)
}
let lastButtons=[]
function inputs(){
 const pads=Array.from(navigator.getGamepads?.()||[]).filter(Boolean)
 const pressed=(p,j)=>!!p?.buttons[j]?.pressed
 const buttons=[0,9,1,14,15,12,13,2,3].map(j=>pressed(pads[0],j))
 buttons.forEach((on,j)=>{
   if(!on||lastButtons[j])return
   if(j===1)mode==='play'?pause():action()
   else if(j===0&&mode!=='play')action()
   else if(mode==='home'&&!cup){
     if(j>=3&&j<=6)$('#'+(j%2?'prev':'next')+(j>4?1:0)).click()
     if(j===7)$('#level').selectedIndex=($('#level').selectedIndex+1)%4
     if(j===8)$('#length').selectedIndex=($('#length').selectedIndex+1)%3
     choose()
   }else if(j===2&&mode==='result')replay()
   else if(j>=3&&j<=6&&['pause','result'].includes(mode)){
     const list=[...document.querySelectorAll('#dialog button')]
     const current=Math.max(0,list.indexOf(document.activeElement))
     list[(current+(j%2?-1:1)+list.length)%list.length].focus()
   }
 })
 lastButtons=buttons
 return layout.map((row,i)=>{
   const pad=pads[i],k=row.map(code=>+keys.has(code))
   const axis=j=>Math.abs(pad?.axes[j])>.17?pad.axes[j]:0
   let x=k[1]-k[0]||axis(0)||+pressed(pad,15)-pressed(pad,14)
   let z=k[3]-k[2]||axis(1)||+pressed(pad,13)-pressed(pad,12)
   let shot=[3,2,1,0].find(j=>k[4+j]||pressed(pad,j))
   for(const t of touches.values())if(t.i===i){
     if(!t.stick)shot=t.shot
     if(t.stick||t.mouse){x=t.x;z=t.z}
   }
   if(shot==null&&latch[i]?.until>clock)shot=latch[i].shot
   return {x,z,hit:shot!=null,shot}
 })
}
function update(c){
 const f=m.flight,t=f?.t
 const winner=step(m,c)
 if(m.flight!==f){
   const shot=m.flight
   scores();tone(shot.star?820:355,.15,.16,85)
   if(shot.perfect||shot.star)tone(650,.3,.08,1300)
   $('#hint').textContent=''
   $('#rally').textContent=(shot.star?'★ Star! ':shot.perfect?'Perfect! ':shot.type===1?'Slice ':shot.type===2?'Lob ':'')+'×'+m.hits

 }else if(f&&t<f.duration&&f.t>=f.duration)tone(225,.12,.09,80)
 if((m.flight||m.players[m.server].charge)&&(!frames.length||m.time-frames.at(-1).time>=.016)){
   frames.push(structuredClone(m))
   if(frames.length>720)frames.shift()
 }
 if(winner!=null){
   point=winner;wasGame=award(m,winner);scores()
   tone(440,.42,.12,880)
   if(!muted&&audio){
     const pitch=[523,392,659,784][ids[winner]]
     for(const [i,n] of [1,1.25,1.5,2].entries())tone(pitch*n,.27,.052,pitch*n, .08*i)
   }
   result()
   if(m.winner!=null){
     finishEvent('tennis',m.winner===0?2:0)
     for(let i=0;i<60;i++){
       const confetti=document.createElement('i')
       confetti.className='confetti'
       confetti.style.left=Math.random()*100+'vw'
       confetti.style.background=['#ff5742','#fff447','#54fce6','#fff'][i%4]
       confetti.style.animationDuration=1.8+Math.random()*2+'s'
       confetti.onanimationend=()=>confetti.remove()
       document.body.append(confetti)
     }
   }
 }
}
let acc=0
function loop(now){
 const delta=Math.min(.08,(now-(prev??now))/1000)
 prev=now;clock+=delta
 const c=inputs()
 if(mode==='play'){
   acc+=delta
   while(acc>=dt&&mode==='play'){update(c);acc-=dt}
 }
 if(mode==='replay'){
   cursor+=delta*(cursor>frames.length-92?30:60)
   if(cursor>=frames.length)result()
 }
 const view=mode==='replay'?frames[Math.floor(cursor)]:m
 world.render(ids,view,mode==='result'?clock-resultAt:!m?clock:view.time,mode==='replay',mode==='result'?point:-1)
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
