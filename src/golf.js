import {seaside} from './seaside.js'
import {golfer,impact} from './golfer.js'
import {contact} from './resort.js'
import './golf.css'
import * as T from 'three'
import {park,$,params,fav,options} from './park.js'
import {holes,tunnels,putt,round,total} from './putt.js'
import {earn,names} from './club.js'

export function open(){
 const p=park('Crazy Golf',false,true)
 const {main,foot,canvas,pos,scene,camera,disc,ball,run,tone}=p
 document.body.classList.add('golf')
 const coast=seaside(p),pose=golfer(p)
 const balls=[0xfff9fa,0xff8735,0x8cdcff,0xff78b0].map(c=>{
  const b=ball(c,0,.18,5,.18);b.castShadow=true;b.material.flatShading=false
  b.shade=contact(scene,.78,.78,.82);return b
 })
 const dots=Array.from({length:40},()=>disc(0xffffff,0,.04,0,.056,.025))
 const endpoint=new T.Mesh(new T.RingGeometry(.21,.28,32),new T.MeshBasicMaterial({color:0xffd328}))
 endpoint.rotation.x=-Math.PI/2;scene.add(endpoint)
 let assisted=true,built=-1,curve=0,map=false,heading=0,preview
 let game=round([fav]),active=false,flight,angle=0,power=7.5
 const room=params.get('room')
 let seat=null,busy=false,waiting=true
 const cursor='progress.'+room
 if(room)game.seq=Number(localStorage[cursor]||0)
 const panel=html=>{
  $('.panel')?.remove()
  main.insertAdjacentHTML('beforeend',`<section class="panel">${html}</section>`)
 }
 function lobby(){
  panel(`<small>CRAZY GOLF &nbsp; ★ &nbsp; 9 HOLES</small><h2>Sunshine Bay</h2><p>Fewest shots wins · 8 putts per hole</p>
   <select aria-label="First golfer" id="golfer">${options(names,fav)}</select>
   <button class="go" id="solo">Play solo</button>
   <label class="assist"><input id="assist" type="checkbox" checked> Help me aim &amp; show full path</label>
   <label>Local players <select id="count"><option>2</option><option>3</option><option>4</option></select></label>
   <button id="local">Pass and play</button>
   <button id="online">Invite a friend online</button><p id="error"></p>`)
  $('.panel').classList.add('menu')
  $('#golfer').onchange=e=>game=round([+e.target.value])
  $('#assist').onchange=e=>assisted=e.target.checked
  $('#solo').onclick=()=>start(1)
  $('#local').onclick=()=>start(+$('#count').value)
  $('#online').onclick=async()=>{
   $('#online').disabled=true
   try{
    const key=crypto.randomUUID()
    const data=await request({action:'create',id:+$('#golfer').value,key})
    localStorage['seat.'+data.room]=key
    location.href='?golf&room='+data.room
   }catch(e){$('#error').textContent=e.message;$('#online').disabled=false}
  }
 }
 function start(count){
  game=round(Array.from({length:count},(_,i)=>(+$('#golfer').value+i)%4))
  $('.panel').remove();active=true;tone(530);controls()
 }
 const mine=()=>!room||game.turn===seat
 const player=()=>game.players[game.turn]
 function controls(){
  if(game.hole===9){
   active=false
   earn('golf')
   const sorted=game.players.slice().sort((a,b)=>total(a)-total(b))
   const winners=sorted.filter(p=>total(p)===total(sorted[0])).map(p=>names[p.id])
   panel(`<h2>${sorted.length===1?'Round complete':winners.join(' & ')+' win'+(winners.length===1?'s':'')+'!'}</h2>
    ${sorted.map(p=>`<div class="line">${names[p.id]}<small>${p.card.join(' · ')}</small><b>${total(p)}</b></div>`).join('')}
    <a href="?golf" class="go">New round</a><a href="?cabinet">Badges</a>`)
   foot.textContent='Final scorecard'
   return
  }
  const q=player()
  angle=Math.atan2(holes[game.hole][1]-q.x,q.z+5)
  curve=0;preview=null
  power=Math.min(8,Math.max(.5,Math.sqrt(4.8*Math.hypot(q.x-holes[game.hole][1],q.z+5))+.25))
  // Offer a safe first line around obstacles. The player can always override it.
  if(assisted&&!putt(game,angle,power).sunk){
   const direct=angle,basePower=power
   let best=Infinity
   for(const d of [0,12,-12,24,-24,36,-36,48,-48,62,-62]){
    const a=direct+d*Math.PI/180
    for(const speed of [basePower,basePower*.8,basePower*1.16]){
     const strength=T.MathUtils.clamp(speed,.5,10)
     const [x,,z]=putt(game,a,strength).path.at(-1)
     const score=Math.hypot(x-holes[game.hole][1],z+5)+Math.abs(d)*.012
     if(score<best){
      best=score;angle=Math.atan2(Math.sin(a),Math.cos(a));power=strength
     }
    }
   }
  }
  heading=angle
  const hint=!assisted?'Aim and set power':tunnels[holes[game.hole][3]]?'Blue whirlpool → gold exit':'Tap to aim or just putt!'
  $('h1').textContent=(game.hole+1)+' / 9 · '+holes[game.hole][0]
  foot.innerHTML=`<div class="row">${room?`You play ${names[game.players[seat].id]} · `:""}${game.players.map((q,i)=>`<span>${i===game.turn?'▶ ':''}${names[q.id]} ${total(q)}</span>`).join('')}</div>
  <p id="status" aria-live="polite">${mine()?'Shot '+(q.strokes+1)+' · '+hint:'Waiting for '+names[q.id]+'…'}</p>
  <div class="row shots" ${mine()?'':'hidden'}><label>Aim <input id="aim" type="range" min="-180" max="180" step=".25"></label>
  <label>Power <input id="power" type="range" min=".5" max="10" step=".05"></label><select id="curve" aria-label="Curve shot"><option value="0">Straight</option><option value="-1">Curve left</option><option value="1">Curve right</option></select><button id="view">Map</button><button id="hit" class="go">Putt</button></div>`
  $('#aim').value=angle*180/Math.PI;$('#power').value=power
  $('#aim').oninput=e=>angle=+e.target.value*Math.PI/180
  $('#power').oninput=e=>power=+e.target.value
  $('#curve').onchange=e=>curve=+e.target.value
  $('#view').textContent=map?'3D':'Map'
  $('#view').onclick=()=>{map=!map;$('#view').textContent=map?'3D':'Map'}
  $('#hit').onclick=()=>{
   if(!active||flight||busy||!mine())return
   if(room)sync('putt')
   else animate(putt(game,angle,power,curve))
  }
 }
 canvas.onpointerdown=e=>{
  if(!active||flight||!mine()||busy)return
  const v=pos(e),q=player()
  if(!v)return
  angle=Math.atan2(v.x-q.x,q.z-v.z)
  $('#aim').value=angle*180/Math.PI
 }
 function animate(result){
  flight={...result,time:0}
  map=false
  document.querySelectorAll('.shots input,.shots button,.shots select').forEach(o=>o.disabled=true)
  tone(190,.12)
  $('#status').textContent=names[player().id]+' is putting…'
 }
 async function request(body){
  const response=await fetch('/.netlify/functions/fairway',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)})
  const data=await response.json().catch(()=>null)
  if(!data||!response.ok){
   const error=Error(data?.error||'Online golf unavailable. Try again shortly.')
   error.closed=[403,410].includes(response.status)
   throw error
  }
  return data
 }
 async function sync(action){
  if(busy||flight)return
  busy=true
  try{
   const data=await request({room,action,key:localStorage['seat.'+room],seq:game.seq,angle,power,curve})
   if(data.waiting){
    if(!$('#copy')){
     panel('<h2>Waiting for a friend</h2><p>Send this private link to one friend. Open it on a different browser or device within 24 hours.</p><input aria-label="Invitation link" readonly><button class="go" id="copy">Copy invite link</button>')
     $('.panel input').value=location.href
     $('#copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(location.href);$('#copy').textContent='Copied!'}
      catch{$('.panel input').select()}
     }
    }
    return
   }
   seat=data.seat;waiting=false;active=true
   $('.panel')?.remove()
   game=data.game;localStorage[cursor]=game.seq;controls()
   if(data.next){
    ;({angle,power,curve=0}=data.next)
    const result=putt(game,angle,power,curve)
    animate({...result,game:data.next.game})
   }
  }catch(e){
   if(e.closed){
    waiting=active=false
    foot.replaceChildren()
    panel('<p id="problem"></p><a href="?golf">New game</a>')
    $('#problem').textContent=e.message
   }else if($('#status'))$('#status').textContent=e.message
   else{panel('<p id="problem"></p><button id="retry">Try again</button><a href="?golf">New game</a>');$('#problem').textContent=e.message;$('#retry').onclick=()=>sync('join')}
  }finally{busy=false}
 }
 if(room){
  localStorage['seat.'+room]??=crypto.randomUUID()
  panel('<p>Finding your match…</p>')
  sync('join')
  setInterval(()=>{if(!document.hidden&&!$('#retry')&&(waiting||active&&!mine()))sync('poll')},3000)
 }else lobby()
 const eye=new T.Vector3(),target=new T.Vector3(),focus=new T.Vector3()
 let ready=false
 function view(b,dt){
  const aspect=canvas.clientWidth/canvas.clientHeight
  const portrait=aspect<.92
  camera.aspect=aspect
  const x=b.position.x,z=b.position.z
  if(map){
   eye.set(0,Math.max(20,10.7/aspect),.81);target.set(0,0,.8)
  }else if(!active){
   eye.set(portrait?2.35:2.8,portrait?2.65:2.12,portrait?11.12:9.65)
   target.set(portrait?-1.09:1.06,portrait?-.18:1.16,4.36)
  }else{
   const chase=flight?T.MathUtils.smoothstep(flight.time,.67,1.42):0
   const offset=(portrait?.59:1.38)*(1-chase)
   const d=(portrait?8.2:5.65)-chase*1.52
   const a=Math.sin(heading),c=Math.cos(heading)
   eye.set(x-a*d+c*offset,(portrait?3.68:2.94)+chase*3.05,z+c*d+a*offset)
   target.set(x+a*1.36-.33*c,.7-.47*chase,z-c*1.36-.33*a)
  }
  const f=ready?1-Math.exp(-dt*8):1
  camera.position.lerp(eye,f);focus.lerp(target,f);camera.lookAt(focus)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  ready=true
 }
 run((t,dt)=>{
  if(game.hole===9)return
  if(game.hole!==built){built=game.hole;coast.build(built)}
  coast.update(t)
  const q=player(),b=balls[game.turn]
  balls.forEach((o,i)=>{
   const s=game.players[i]
   o.visible=!!s&&s.card.length===game.hole&&(i===game.turn||Math.hypot(q.x-s.x,q.z-s.z)>.35)
   if(o.visible)o.position.set(s.x,.18,s.z)
  })
  const aiming=active&&!flight&&mine()
  if(aiming){
   const key=[game.seq,angle,power,curve].join('/')
   if(key!==preview?.key)preview={key,...putt(game,angle,power,curve)}
   const path=assisted?preview.path:preview.path.slice(0,50)
   const [x,y,z]=path.at(-1)
   endpoint.position.set(x,Math.max(.042,y),z)
   endpoint.material.color.set(preview.sunk?0xffde25:0xffffff)
   dots.forEach((o,i)=>{
    const v=path[Math.floor((i+1)*(path.length-1)/41)]
    o.position.set(v[0],Math.max(.045,v[1]+.035),v[2])
    o.visible=i%Math.max(1,Math.floor(240/path.length))===0
    o.material.color.set((i-Math.floor(t*10))%6?0xffffff:0xffbc00)
   })
  }else dots.forEach(o=>o.visible=false)
  endpoint.visible=aiming&&assisted
  if(flight){
   flight.time=flight.time<impact?Math.min(impact,flight.time+dt):flight.time+dt
   const index=Math.floor((flight.time-impact)*120)
   if(index>=0){
    if(!flight.hit){flight.hit=true;tone(440,.1);tone(890,.07)}
    const [x,y,z]=flight.path[Math.min(index,flight.path.length-1)]
    b.position.set(x,y+.18,z)
    if(index>=flight.path.length){
     if(!flight.done){
      flight.done=true
      $('#status').textContent=flight.sunk?q.strokes?'In the cup!':'Hole in one!':q.strokes===7?'Eight shots · Moving on':'At rest'
      if(flight.sunk){
       if(!q.strokes&&mine())earn('ace')
       ;[660,830,990,1320].forEach((hz,i)=>setTimeout(()=>tone(hz),i*85))
      }
     }
     if(index>flight.path.length+110){
      game=flight.game;flight=null
      if(room)localStorage[cursor]=game.seq
      controls();return
     }
    }
   }
  }
  balls.forEach(o=>{
   o.shade.visible=o.visible
   o.shade.position.set(o.position.x,.036,o.position.z)
   o.shade.material.uniforms.strength.value=.79/(1+Math.max(0,o.position.y-.18)*3)
  })
  pose(q,angle,t,flight,power,!active)
  view(b,dt)
 })
}
