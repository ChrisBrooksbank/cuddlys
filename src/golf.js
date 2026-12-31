import * as T from 'three'
import {park,$,params,fav,options} from './park.js'
import {holes,putt,round,total} from './putt.js'
import {earn,names} from './club.js'

export function open(){
 const p=park('Crazy Golf')
 const {main,foot,canvas,pos,scene,frame,disc,ball,box,tree,toy,run,tone}=p
 const objects=new T.Group()
 scene.add(objects)
 const cast=names.map((n,i)=>toy(i,1.7))
 const balls=[0xfff9ea,0xff8735,0x8cdcff,0xff78b0].map(c=>ball(c,0,.2,5,.19))
 const marker=disc(0xffd347,0,.046,5,.34,.035)
 const dots=Array.from({length:14},()=>disc(0xfff784,0,.04,0,.067,.038))
 for(let i=0;i<42;i++)tree((i%2?1:-1)*(6+Math.sin(i*61)*1.24),i*.68-7,1+.38*Math.cos(i*11))
 let trail,trailKey
 let game=round([fav]),active=false,flight,angle=0,power=7.5,mill,water=[],built=-1
 const room=params.get('room')
 let seat=null,busy=false,waiting=true
 const cursor='progress.'+room
 if(room)game.seq=Number(localStorage[cursor]||0)
 const panel=html=>{
  $('.panel')?.remove()
  main.insertAdjacentHTML('beforeend',`<section class="panel">${html}</section>`)
 }
 function lobby(){
  panel(`<h2>Nine woodland holes</h2><p>Fewest shots wins. Each hole ends after eight putts.</p>
   <select aria-label="First golfer" id="golfer">${options(names,fav)}</select>
   <button class="go" id="solo">Play solo</button>
   <label>Local players <select id="count"><option>2</option><option>3</option><option>4</option></select></label>
   <button id="local">Pass and play</button>
   <button id="online">Invite a friend online</button><p id="error"></p>`)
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
  power=Math.min(8,Math.max(.5,Math.sqrt(4.8*Math.hypot(q.x-holes[game.hole][1],q.z+5))+.25))
  $('h1').textContent=(game.hole+1)+' / 9 · '+holes[game.hole][0]
  foot.innerHTML=`<div class="row">${room?`You play ${names[game.players[seat].id]} · `:""}${game.players.map((q,i)=>`<span>${i===game.turn?'▶ ':''}${names[q.id]} ${total(q)}</span>`).join('')}</div>
  <p id="status" aria-live="polite">${mine()?'Shot '+(q.strokes+1)+' · Tap the green to aim':'Waiting for '+names[q.id]+'…'}</p>
  <div class="row" ${mine()?'':'hidden'}><label>Aim <input id="aim" type="range" min="-180" max="180" step=".25"></label>
  <label>Power <input id="power" type="range" min=".5" max="10" step=".05"></label><button id="hit" class="go">Putt</button></div>`
  $('#aim').value=angle*180/Math.PI;$('#power').value=power
  $('#aim').oninput=e=>angle=+e.target.value*Math.PI/180
  $('#power').oninput=e=>power=+e.target.value
  $('#hit').onclick=()=>{
   if(!active||flight||busy||!mine())return
   if(room)sync('putt')
   else animate(putt(game,angle,power))
  }
 }
 canvas.onpointerdown=e=>{
  if(!active||flight||!mine()||busy)return
  const v=pos(e),q=player()
  angle=Math.atan2(v.x-q.x,q.z-v.z)
  $('#aim').value=angle*180/Math.PI
 }
 function animate(result){
  flight={...result,time:0}
  $('#hit').disabled=true;tone(390,.15)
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
   const data=await request({room,action,key:localStorage['seat.'+room],seq:game.seq,angle,power})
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
    const {angle,power,game:after}=data.next
    const result=putt(game,angle,power)
    animate({...result,game:after})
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
 function build(){
  objects.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
  objects.clear();mill=null;water=[]
  built=game.hole
  const [,x,rocks,theme]=holes[built]
  const snow=theme==='snow',lava=['castle','volcano'].includes(theme)
  const wood=lava?0x653747:0xab6339
  if(!built)for(let i=0;i<32;i++){
   const a=i*2.4,x=(i%2?-1:1)*(4.2+.76*Math.cos(a)),z=Math.sin(a)*6
   for(let j=0;j<5;j++)ball(0xfffdee,x+.13*Math.sin(j*1.256),.13,z+.13*Math.cos(j*1.256),.093,objects)
   ball(0xffc733,x,.19,z,.102,objects)
  }
  const block=(...args)=>box(...args,objects),circle=(...args)=>disc(...args,objects)
  block(snow?0xe1f9ff:lava?0x834442:0x8ebd4f,0,-.56,0,60,.46,60)
  for(let j=0;j<13;j++)block(snow?(j%2?0x89ced5:0x9dd8dc):(j%2?0x46ad64:0x50b96c),0,-.16,j-6,7,.32,1)
  for(const s of [-1,1]){
   block(wood,s*3.62,.07,0,.24,.38,13.46)
   block(wood,0,.07,s*6.62,7,.38,.24)
   for(const z of [-6.62,0,6.62])circle(0xf8cb79,s*3.62,.18,z,.23,.46)
  }
  circle(0xfff5c0,x,.011,-5,.47,.02);circle(0x163c31,x,.031,-5,.402,.023)
  circle(0xfff4d9,x,1.14,-5,.033,2.28)
  block(0xeb3545,x+.49,2,-5,.95,.58,.065)
  for(const [a,b,r] of rocks){
   circle(wood,a,.34,b,r,.68)
   circle(snow?0xffffff:lava?0xff8054:0xffd065,a,.7,b,r,.08)
   if(theme==='castle'){
    circle(0x624161,a,1,b,r*.85,1.7)
    p.cone(0xef462d,a,2.24,b,r,1.17,objects)
   }
   if(theme==='jungle'){
    for(let i=0;i<6;i++){
     const leaf=ball(0x168449,a+Math.sin(i)*.39,1.33,b+Math.cos(i)*.39,.58,objects)
     leaf.scale.set(.38,.31,1.35);leaf.rotation.y=i
    }
    ball(0xffdf27,a,.96,b+.42,.27,objects).scale.y=1.6
   }
  }
  if(theme==='mill'){
   circle(0xffe4a5,-1,1,0,.85,2)
   p.cone(0xd35937,-1,2.45,0,1.11,1,objects)
   mill=new T.Group();objects.add(mill);mill.position.set(-1,1.75,.89)
   for(let i=0;i<2;i++)box(0xfff5d6,0,0,0,.26,2.78,.11,mill).rotation.z=i*Math.PI/2
   disc(0xb54428,0,0,0,.19,.28,mill).rotation.x=Math.PI/2
  }
  if(theme==='bridge'||theme==='falls'){
   block(0x29abe0,0,-.02,0,35,.05,2)
   for(let i=-4;i<=4;i++)block(0xd69a53,0,.025,i*.244,theme==='bridge'?2.2:7,.04,.219)
   for(let i=0;i<17;i++)water.push(block(i%2?0x54ceee:0x99ebff,-4.4,1,i*.12-1,.48,3,.12))
  }
  if(theme==='castle'){
   block(0xa1543a,0,1.41,-1,2.34,.48,.83)
   for(let i=-1;i<=1;i++)block(0xffb248,i*.72,1.78,-1,.4,.27,.7)
  }
  if(theme==='ramp'){
   const slope=block(0xffb443,0,.12,1.6,2.24,.07,1.25);slope.rotation.x=.26
  }
  if(lava||snow)for(const s of [-1,1]){
   p.cone(lava?0x513a4b:0x7ea5c6,s*4.3,1.2,-7,2.3,4,objects)
   p.cone(lava?0xff682c:0xffffff,s*4.3,2.81,-7,.82,1.44,objects)
  }
 }
 run((t,dt)=>{
  frame(10.5,14.25,1.06,0,.38)
  if(game.hole<9&&game.hole!==built)build()
  if(mill)mill.rotation.z=t*1.55
  water.forEach((o,i)=>o.position.y=1+.28*Math.sin(i*3+t*6))
  cast.forEach(c=>c.root.visible=false)
  balls.forEach(o=>o.visible=false)
  dots.forEach(o=>o.visible=false)
  marker.visible=active&&!flight&&game.hole<9
  if(game.hole===9)return
  const q=player(),c=cast[q.id]
  marker.position.set(q.x,.046,q.z)
  c.root.visible=true;c.root.position.set(q.x>0?-4.45:4.45,.05,q.z*.78)
  c.root.rotation.y=q.x>0?1.24:-1.24
  c.pose(t,flight?'wave':'idle',flight?Math.min(flight.time,1):0)
  game.players.forEach((s,i)=>{
   const b=balls[i]
   b.visible=s.card.length===game.hole&&(i===game.turn||flight!=null||Math.hypot(q.x-s.x,q.z-s.z)>.28)
   b.position.set(s.x,.2,s.z)
  })
  if(flight){
   flight.time+=dt
   const index=Math.floor(flight.time*120)
   const [x,y,z]=flight.path[Math.min(index,flight.path.length-1)]
   balls[game.turn].position.set(x,y+.2,z)
   if(index>=flight.path.length){
    $('#status').textContent=flight.sunk?q.strokes?'In the cup!':'Hole in one!':q.strokes===7?'Eight shots · Moving on':'At rest'
    if(index>flight.path.length+85){
     if(flight.sunk){
      if(!q.strokes&&mine())earn('ace')
      tone(990)
     }
     game=flight.game;flight=null
     if(room)localStorage[cursor]=game.seq
     controls()
    }
   }
  }else if(active&&mine()){
   const key=[game.seq,angle,power].join('/')
   if(key!==trailKey){trail=putt(game,angle,power).path;trailKey=key}
   const preview=trail
   dots.forEach((o,i)=>{
    const v=preview[Math.floor((i+1)*Math.min(85,preview.length-1)/14)]
    o.visible=true;o.position.set(v[0],v[1]+.067,v[2])
   })
  }
 })
}
