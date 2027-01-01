import {seaside} from './seaside.js'
import {golfer,impact} from './golfer.js'
import {contact} from './resort.js'
import './golf.css'
import * as T from 'three'
import {park,$,params,fav,options} from './park.js'
import {holes,putt,round,total} from './putt.js'
import {earn,names} from './club.js'

export function open(){
 const p=park('Crazy Golf',false,true)
 const {main,foot,canvas,pos,scene,camera,disc,ball,run,tone}=p
 document.body.classList.add('golf')
 const coast=seaside(p),pose=golfer(p)
 const par=holes.reduce((sum,h)=>sum+h.par,0)
 const confetti=Array.from({length:56},(_,i)=>{
  const o=p.box([0xffc400,0x1ccaff,0xff4d60,0xfffcdd][i%4],0,0,0,.07,.15,.018)
  o.visible=false
  return o
 })
 const balls=[0xfff9fa,0xff8735,0x8cdcff,0xff78b0].map(c=>{
  const b=ball(c,0,.18,5,.18);b.castShadow=true;b.material.flatShading=false
  b.shade=contact(scene,.78,.78,.82);return b
 })
 const dots=Array.from({length:40},()=>disc(0xffffff,0,.04,0,.056,.025))
 const trail=Array.from({length:12},(_,i)=>{
  const bead=ball(0xffde43,0,0,0,.11*(1-i/13))
  bead.material.emissive.set(i<4?0xfff7bd:0xffae14)
  return bead
 })
 const banner=document.createElement('div')
 banner.className='result'
 main.append(banner)
 const endpoint=new T.Mesh(new T.RingGeometry(.21,.28,32),new T.MeshBasicMaterial({color:0xffd328}))
 endpoint.rotation.x=-Math.PI/2;scene.add(endpoint)
 let clock=0,phase=0,assisted=false,built=-1,curve=0,map=false,heading=0,preview
 let game=round([fav]),active=false,flight,angle=0,power=7.5
 const room=params.get('room')
 if(room)assisted=params.has('junior')
 let seat=null,busy=false,waiting=true
 const cursor='progress.'+room
 if(room)game.seq=Number(localStorage[cursor]||0)
 const panel=html=>{
  $('.panel')?.remove()
  main.insertAdjacentHTML('beforeend',`<section class="panel">${html}</section>`)
 }
 function lobby(){
  panel(`<small>9 HOLES &nbsp; ★ &nbsp; PAR ${par} &nbsp; ★ &nbsp; ${holes.reduce((s,h)=>s+h.length,0)} M</small><h2>Sunshine Bay</h2><p>Click or drag to aim · Set power · Putt</p>
   <select aria-label="First golfer" id="golfer">${options(names,fav)}</select>
   <button class="go" id="solo">Play solo</button>
   <label class="assist"><input id="assist" type="checkbox"> Junior mode · Help aim &amp; show full path</label>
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
    location.href='?golf&room='+data.room+(assisted?'&junior':'')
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
  banner.textContent=''
  if(game.hole===9){
   active=false
   earn('golf')
   const sorted=game.players.slice().sort((a,b)=>total(a)-total(b))
   const winners=sorted.filter(p=>total(p)===total(sorted[0])).map(p=>names[p.id])
   panel(`<h2>${sorted.length===1?'Round complete':winners.join(' & ')+' win'+(winners.length===1?'s':'')+'!'}</h2>
    ${sorted.map(p=>`<div class="line">${names[p.id]}<small>${p.card.join(' · ')}</small><b>${total(p)}</b></div>`).join('')}
    <a href="?golf" class="go">New round</a><a href="?cabinet">Badges</a>`)
   foot.textContent='Final scorecard · Par '+par
   return
  }
  const q=player()
  const h=holes[game.hole],distance=Math.hypot(h.goal-q.x,q.z-h.end)
  const bearing=Math.atan2(h.goal-q.x,q.z-h.end)
  angle=assisted?bearing:q.strokes?Math.round(bearing*12/Math.PI)*Math.PI/12:0
  curve=0;preview=null
  power=assisted?Math.min(9.6,Math.max(.5,Math.sqrt(4.8*distance)+.16)):distance>8?7:distance>3?5:3
  // Offer a safe first line around obstacles. The player can always override it.
  if(assisted&&!putt(game,angle,power,0,clock+impact).sunk){
   const direct=angle,basePower=power
   let best=Infinity
   for(const d of [0,12,-12,24,-24,36,-36,48,-48,62,-62]){
    const a=direct+d*Math.PI/180
    for(const speed of [basePower,basePower*.8,basePower*1.16]){
     const strength=T.MathUtils.clamp(speed,.5,10)
     const [x,,z]=putt(game,a,strength,0,clock+impact).path.at(-1)
     const score=Math.hypot(x-h.goal,z-h.end)+Math.abs(d)*.012
     if(score<best){
      best=score;angle=Math.atan2(Math.sin(a),Math.cos(a));power=strength
     }
    }
   }
  }
  heading=angle
  const hint=q.strokes?distance.toFixed(1)+' m to cup':h.length+' m · '+h.hint
  $('h1').textContent=(game.hole+1)+' / 9 · '+h.name+' · Par '+h.par
  foot.innerHTML=`<div class="row">${room?`You play ${names[game.players[seat].id]} · `:""}${game.players.map((q,i)=>`<span>${i===game.turn?'▶ ':''}${names[q.id]} ${total(q)}</span>`).join('')}</div>
  <div class="card" hidden>${holes.map((hole,i)=>`<span class="${i===game.hole?'current':''}">${i+1}<b>${q.card[i]??'–'}</b></span>`).join('')}</div>
  <p id="status" aria-live="polite">${mine()?'Shot '+(q.strokes+1)+' · '+hint:'Waiting for '+names[q.id]+'…'}</p>
  <div class="row shots" ${mine()?'':'hidden'}>
   <label>Aim <output id="degrees"></output><input id="aim" type="range" min="-180" max="180" step=".25"></label>
   <label>Power <output id="strength"></output><input id="power" type="range" min=".5" max="10" step=".05"></label>
   <select id="curve" aria-label="Curve shot"><option value="0">Straight</option><option value="-1">Curve left</option><option value="1">Curve right</option></select>
   <button id="flag" title="Aim at the cup (F)">⚑ Flag</button><button id="view" title="Toggle view (M)">Map</button><button id="hit" class="go">Putt</button>
   <small>Drag to aim · Scroll for power &nbsp; | &nbsp; ← → Aim · ↑ ↓ Power · Shift for precision · F Flag · M Map · Space Putt</small>
  </div>`
  setAim(angle);setPower(power)
  $('#aim').oninput=e=>setAim(T.MathUtils.degToRad(+e.target.value))
  $('#power').oninput=e=>setPower(+e.target.value)
  $('#curve').onchange=e=>{curve=+e.target.value;e.target.blur()}
  $('#flag').onclick=()=>setAim(bearing)
  $('.shots').addEventListener('click',e=>{
   if(e.detail&&e.target.matches('button'))e.target.blur()
  })
  $('#view').textContent=map?'3D':'Map'
  $('.card').hidden=!map
  $('#view').onclick=()=>{
   map=!map;$('.card').hidden=!map
   $('#view').textContent=map?'3D':'Map'
  }
  $('#hit').onclick=()=>{
   if(!canPlay())return
   held.clear()
   phase=clock+impact
   if(room)sync('putt')
   else animate(putt(game,angle,power,curve,phase))
  }
 }
 const canPlay=()=>active&&!flight&&!busy&&mine()
 function setAim(a){
  angle=Math.atan2(Math.sin(a),Math.cos(a))
  const degrees=T.MathUtils.radToDeg(angle)
  $('#aim').value=degrees
  $('#degrees').textContent=+degrees.toFixed(2)+'°'
 }
 function setPower(value){
  power=T.MathUtils.clamp(value,.5,10)
  $('#power').value=power
  $('#strength').textContent=+(power*10).toFixed(1)+'%'
  $('#power').style.setProperty('--fill',(power-.5)/9.5*100+'%')
 }
 function aimAt(e){
  if(!canPlay())return
  const v=pos(e),q=player()
  if(v&&Math.hypot(v.x-q.x,q.z-v.z)>.15)setAim(Math.atan2(v.x-q.x,q.z-v.z))
 }
 canvas.onpointerdown=e=>{
  if(!canPlay()||!e.isPrimary||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  aimAt(e)
 }
 canvas.onpointermove=e=>{
  if(e.isPrimary&&canvas.hasPointerCapture(e.pointerId))aimAt(e)
 }
 canvas.onwheel=e=>{
  if(!canPlay()||e.ctrlKey||!e.deltaY)return
  e.preventDefault()
  setPower(power-Math.sign(e.deltaY)*(e.shiftKey?.05:.2))
 }
 const held=new Map()
 let shiftHeld=false
 const directions={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:2,KeyW:2,ArrowDown:-2,KeyS:-2}
 const actions={Space:'#hit',Enter:'#hit',KeyM:'#view',KeyF:'#flag'}
 function adjust(dir,fine,scale){
  if(Math.abs(dir)===1)setAim(angle+T.MathUtils.degToRad(dir*(fine?.25:1)*scale))
  else setPower(power+Math.sign(dir)*(fine?.05:.2)*scale)
 }
 window.addEventListener('keydown',e=>{
  shiftHeld=e.shiftKey
  if(!canPlay()||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('select,a,input:not([type=range])'))return
  if(e.target.matches('button')&&['Space','Enter'].includes(e.code))return
  const dir=directions[e.code],action=actions[e.code]
  if(!dir&&!action)return
  e.preventDefault()
  if(e.repeat)return
  if(action)$(action).click()
  else{
   adjust(dir,e.shiftKey,1)
   held.set(e.code,{dir,time:0})
  }
 })
 window.addEventListener('keyup',e=>{shiftHeld=e.shiftKey;held.delete(e.code)})
 window.addEventListener('blur',()=>held.clear())
 function animate(result){
  flight={...result,time:0}
  map=false;$('.card').hidden=true
  $('.shots').hidden=true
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
   const data=await request({room,action,key:localStorage['seat.'+room],seq:game.seq,angle,power,curve,phase})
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
    ;({angle,power,curve=0,phase=0}=data.next)
    const result=putt(game,angle,power,curve,phase)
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
 function view(b,dt,h){
  const aspect=canvas.clientWidth/canvas.clientHeight,portrait=aspect<.92
  camera.aspect=aspect
  const x=b.position.x,z=b.position.z
  if(flight?.travel!=null){
   const next=holes[built+1],u=T.MathUtils.smootherstep(flight.travel,0,2.7)
   const dx=next.worldX-h.worldX,dz=next.worldZ-h.worldZ
   const midX=T.MathUtils.lerp(h.goal,dx,u),midZ=T.MathUtils.lerp(h.end,dz+5,u)
   eye.set(midX+5*Math.sin(Math.PI*u),5+4*Math.sin(Math.PI*u),midZ+7)
   target.set(midX,0,midZ-3)
  }else if(flight?.mood){
   const q=player()
   eye.set(q.x,1.96,q.z+(portrait?6.3:4.9))
   target.set(q.x,1.35,q.z)
  }else if(map){
   const xs=h.rails.map(r=>r.x),min=Math.min(...xs),max=Math.max(...xs)
   // Fit the playable area between the scorecard and the shot controls.
   const top=Math.max($('header').offsetHeight,$('.card').getBoundingClientRect().bottom)
   const bottom=foot.offsetHeight
   const fraction=Math.max(.35,1-(top+bottom)/canvas.clientHeight)
   const span=Math.max((h.length+3)/fraction,(max-min+2)/aspect)
   const cx=(min+max)/2,cz=5-h.length/2+span*(bottom-top)/(2*canvas.clientHeight)
   eye.set(cx,span/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2))),cz+.01);target.set(cx,0,cz)
  }else if(!active){
   eye.set(portrait?2.35:2.8,portrait?2.65:2.12,portrait?11.12:9.65)
   target.set(portrait?-1.09:1.06,portrait?-.18:1.16,4.36)
  }else{
   const chase=flight?T.MathUtils.smoothstep(flight.time,.67,1.42):0
   const offset=(portrait?.59:1.38)*(1-chase)
   const landmark=(h.dino||h.mill||h.gate)
   const show=landmark&&z>landmark[1]+4?(1-chase):0
   const d=(portrait?8.2:5.65)+show*2-chase*1.52
   const a=Math.sin(heading),c=Math.cos(heading)
   eye.set(x-a*d+c*offset,(portrait?3.94:3.31)+chase*4.1,z+c*d+a*offset)
   target.set(x+a*1.86-.33*c,.8-.47*chase,z-c*1.86-.33*a)
   if(show){
    target.x+=show*((landmark[0]-x)*.29-a*4)
    target.y+=show*1.09
   }
  }
  const f=ready?1-Math.exp(-dt*8):1
  camera.position.lerp(eye,f);focus.lerp(target,f);camera.lookAt(focus)
  camera.clearViewOffset();camera.updateMatrixWorld()
  if(active&&!map&&!flight){
   // Keep the ball clear of the controls even on short screens.
   const ballY=(1-b.position.clone().project(camera).y)*canvas.clientHeight/2
   const lift=Math.max(0,ballY+42+foot.offsetHeight-canvas.clientHeight)
   camera.setViewOffset(canvas.clientWidth,canvas.clientHeight,0,lift,canvas.clientWidth,canvas.clientHeight)
  }
  ready=true
 }
 function react(q,h){
  const [x,,z]=flight.path.at(-1)
  const left=Math.hypot(x-h.goal,z-h.end)
  const lost=left>Math.hypot(q.x-h.goal,q.z-h.end)-.4
  flight.mood=flight.sunk?'happy':q.strokes===7||left<1.5?'sad':flight.blocked||lost?'mad':null
  flight.reaction=0
  $('#status').textContent=flight.sunk?(!q.strokes?'Hole in one!':q.strokes+1<h.par?'Under par!':q.strokes+1===h.par?'Par!':'In the cup!'):
   q.strokes===7?'Eight shots · Moving on':flight.mood==='sad'?'So close!':flight.mood==='mad'?'Ouch!':left.toFixed(1)+' m to go'
  if(flight.sunk){
   banner.textContent='★ '+$('#status').textContent+' ★'
   if(!q.strokes&&mine())earn('ace')
   ;[660,830,990,1320].forEach((hz,i)=>setTimeout(()=>tone(hz),i*95))
  }else if(flight.mood){
   tone(flight.mood==='mad'?130:420)
   setTimeout(()=>tone(flight.mood==='mad'?110:285),175)
  }
  if(flight.mood)ready=false
 }
 function finish(h,dt){
  if(flight.game.hole!==built&&built<8){
   if(flight.travel==null){
    banner.textContent=''
    flight.travel=0;flight.mood=null;ready=false
    const next=holes[built+1]
    $('#status').textContent='Next · '+next.name+' · Par '+next.par+' · '+next.length+' m'
   }
   flight.travel+=dt
   const dest=holes[built+1],dx=dest.worldX-h.worldX-h.goal,dz=dest.worldZ-h.worldZ+5-h.end
   const u=T.MathUtils.smootherstep(flight.travel,0,2.7)
   flight.walk={x:h.goal+dx*u,z:h.end+dz*u,dir:Math.atan2(dx,dz)}
   if(flight.travel<2.7)return
   const next=holes[built+1]
   const shift=new T.Vector3(h.worldX-next.worldX,0,h.worldZ-next.worldZ)
   camera.position.add(shift);focus.add(shift)
  }
  confetti.forEach(o=>o.visible=false)
  game=flight.game;flight=null
  if(room)localStorage[cursor]=game.seq
  controls()
 }
 run((t,dt)=>{
  if(game.hole===9)return
  clock+=dt
  if(canPlay())for(const key of held.values()){
   key.time+=dt
   if(key.time>.22)adjust(key.dir,shiftHeld,Math.min(dt,key.time-.22)*(Math.abs(key.dir)===1?65:22))
  }
  confetti.forEach((o,i)=>{
   o.visible=flight?.mood==='happy'
   if(!o.visible)return
   const u=flight.reaction,dir=i*2.4,speed=1.3+i%6*.38
   o.position.set(player().x+Math.sin(dir)*speed*u,1.2+u*(6+i%5)-6.4*u*u,player().z+Math.cos(dir)*speed*u)
   o.rotation.set(i+u*8,u*11,i-u*7)
   if(o.position.y<0)o.visible=false
  })
  if(game.hole!==built){built=game.hole;coast.build(built)}
  const h=holes[built],q=player(),b=balls[game.turn]
  balls.forEach((o,i)=>{
   const s=game.players[i]
   o.visible=!!s&&s.card.length===game.hole&&(i===game.turn||Math.hypot(q.x-s.x,q.z-s.z)>.35)
   if(o.visible)o.position.set(s.x,.18,s.z)
  })
  if(map)b.scale.setScalar(Math.max(1,h.length/15))
  else balls.forEach(o=>o.scale.setScalar(1))
  const aiming=active&&!flight&&mine()
  if(aiming){
   const key=[game.seq,angle,power,curve].join('/')
   if(key!==preview?.key||(assisted||map)&&(h.mill||h.gate||h.dino)&&clock-preview.stamp>.09)
    preview={key,stamp:clock,...putt(game,angle,power,curve,clock+impact)}
   const path=assisted||map?preview.path:preview.path.slice(0,105)
   const [x,y,z]=path.at(-1)
   endpoint.position.set(x,Math.max(.042,y),z)
   endpoint.material.color.set(assisted&&preview.sunk?0xffde25:0xffffff)
   endpoint.scale.setScalar((map?1.5:1)+.09*Math.sin(t*6))
   dots.forEach((o,i)=>{
    const v=path[Math.floor((i+1)*(path.length-1)/41)]
    o.position.set(v[0],Math.max(.045,v[1]+.035),v[2])
    o.scale.setScalar(map?2:1.2)
    o.visible=i%Math.max(1,Math.floor(210/path.length))===0
    o.material.color.set((i-Math.floor(t*10))%6?0xffffff:0xffbc00)
   })
  }else dots.forEach(o=>o.visible=false)
  endpoint.visible=aiming&&(assisted||map)
  trail.forEach((bead,i)=>{
   const index=flight?Math.floor((flight.time-impact)*120)-2*(i+1):-1
   const point=flight?.path[index]
   bead.visible=!!point
   if(point)bead.position.set(point[0],point[1]+.18,point[2])
  })
  if(flight){
   flight.time=flight.time<impact?Math.min(impact,flight.time+dt):flight.time+dt
   clock=flight.phase+flight.time-impact
   const index=Math.floor((flight.time-impact)*120)
   if(index>=0){
    if(!flight.hit){flight.hit=true;tone(440,.1);tone(890,.07)}
    const [x,y,z]=flight.path[Math.min(index,flight.path.length-1)]
    b.position.set(x,y+.18,z)
    const rest=(index-flight.path.length)/120
    if(rest>.36&&flight.reaction==null)react(q,h)
    if(flight.reaction!=null)flight.reaction+=dt
    if(flight.travel!=null||rest>(flight.mood?1.95:.78)){
     finish(h,dt)
     if(!flight)return
    }
   }
  }
  coast.update(t,clock,b.position.x,b.position.z)
  balls.forEach(o=>{
   o.shade.visible=o.visible
   o.shade.position.set(o.position.x,.036,o.position.z)
   o.shade.material.uniforms.strength.value=.79/(1+Math.max(0,o.position.y-.18)*3)
  })
  pose(q,angle,t,flight,power,!active)
  view(b,dt,h)
  coast.clearView(camera,flight?.mood?focus:b.position,map)
 })
}
