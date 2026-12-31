import * as T from 'three'
import {park,$,fav,options} from './park.js'
import {awards,cups,events,names,points,readCup,earn} from './club.js'
import {dress} from './outfit.js'
const titles={village:'Cuddlys Village',cup:'Championship',cabin:'Dressing room',studio:'Photo studio',cabinet:'Trophy cabinet',film:'The Lost Star'}
export function open(place){
 const p=park(titles[place],place==='village')
 const {scene,main,foot,canvas,frame,disc,ball,box,tree,toy,run,tone}=p
 if(place==='village')return village(p)
 if(place==='film')return film(p)
 const panel=html=>main.insertAdjacentHTML('beforeend',`<section class="panel">${html}</section>`)
 function clearing(color=0x91c654){
  disc(color,0,-.26,0,33,.52)
  for(let i=0;i<17;i++)tree(i-8,-4-Math.sin(i*2),1+Math.sin(i*4)*.5)
  for(let i=0;i<44;i++)ball([0xffef8f,0xff8f98,0xffffff][i%3],7*Math.sin(i*17),.04,3*Math.cos(i*13),.072)
 }
 if(place==='cup'||place==='cabinet'){
  clearing()
  const r=readCup()
  if(place==='cabinet'){
   panel(`<h2>🏆 My trophies</h2>${cups.map((c,i)=>`<div class="line">${c} Cup <b>${localStorage['wins.'+i]||0} wins</b></div>`).join('')}
   <h2>Woodland badges</h2>${awards.map(([id,task,reward])=>`<div class="line">${localStorage['badge.'+id]?'★':'☆'} ${task}<small>${reward}</small></div>`).join('')}`)
   foot.innerHTML='<a href="?cup" class="go">Championship</a><a href="?cabin">Wear prizes</a>'
  }else if(!r){
   panel(`<h2>🏆 Choose a cup</h2><p>Curling, Slot Racers and Tennis against one rival. A win earns two points and a draw earns one.</p>
   <select aria-label="Your character" id="player">${options(names,fav)}</select><p id="rival"></p>
   ${cups.map((c,i)=>`<button class="go">${c} Cup · ${['Easy','Medium','Hard'][i]}</button>`).join('')}`)
   const player=$('#player')
   player.onchange=()=>$('#rival').textContent='Against '+names[(+player.value+1)%4]
   player.onchange()
   document.querySelectorAll('.panel button').forEach((b,level)=>b.onclick=()=>{
    localStorage.tournament=JSON.stringify({player:+player.value,level,scores:[],id:crypto.randomUUID()})
    location.reload()
   })
  }else{
   const [a,b]=points(r),n=r.scores.length,ids=[r.player,(r.player+1)%4]
   const next=['Curling','Slot Racers','Tennis']
   const rows=next.map((name,i)=>`<div class="line" style="animation-delay:${i*.14}s">${name}<strong>${i<n?r.scores[i]+' – '+(2-r.scores[i]):i===n?'Up next':'—'}</strong></div>`).join('')
   const title=cups[r.level]+' Cup'
   if(n===3){
    $('h1').textContent=title
    const cast=ids.map((id,i)=>{
     const height=a===b?1:(a>b)===(i===0)?1.45:.64,x=i?1.23:-1.23
     const t=toy(id,2.1)
     t.root.position.set(x,height,0)
     disc(height>1?0xffb520:0x92afc0,x,height/2,0,1.12,height)
     const medal=disc(height>1?0xffe04b:0xeaf7ff,x,height*.54,1.13,.24,.1)
     medal.rotation.x=Math.PI/2
     return t
    })
    const confetti=Array.from({length:88},(_,i)=>box([0xff5678,0xffd631,0x178da5,0xffffff][i%4],Math.random()*9-4.5,Math.random()*7,Math.random()*4-2,.1,.19,.03))
    foot.innerHTML=`<h2>${a===b?'Shared podium':names[ids[+(a<b)]]+' wins!'} · ${a} – ${b}</h2><a href="?cabinet">Trophies</a>`
    run((t,dt)=>{
     frame(6,5.2,.21,0,1.98)
     cast.forEach((c,i)=>c.pose(t,a===b||(a>b)===(i===0)?'dance':'wave',t/c.data.clips[a===b||(a>b)===(i===0)?'dance':'wave'].seconds%1))
     confetti.forEach(o=>{o.rotation.x+=dt*3;o.rotation.y+=dt*2;if((o.position.y-=dt*1.25)<0)o.position.y=6})
    })
   }else{
    panel(`<h2>${title}</h2><h2>${names[ids[0]]} ${a} – ${b} ${names[ids[1]]}</h2>${rows}
     <a class="go" href="?${events[n]}=${names[r.player].toLowerCase()}&run=${r.id}">Play ${next[n]} ›</a>`)
   }
   foot.insertAdjacentHTML('beforeend',`<button id="reset">${n===3?'New cup':'Abandon cup'}</button>`)
   $('#reset').onclick=()=>{if(n===3||confirm('Clear this cup’s scores?')){localStorage.removeItem('tournament');location.reload()}}
   if(n===3)return
  }
  run(()=>frame(10,7,.42,0,1))
  return
 }
 if(place==='cabin'){
  clearing()
  let i=fav
  const cast=names.map((n,k)=>toy(k,3.5))
  foot.innerHTML=`<select id="who" aria-label="Character">${options(names,i)}</select><div class="row" id="items"></div><a href="?cabinet">How to unlock</a>`
  function show(){
   i=+$('#who').value
   cast.forEach((t,k)=>t.root.visible=i===k)
   const key='wear.'+names[i].toLowerCase()
   $('#items').innerHTML=['Original',...awards.slice(0,4).map(a=>a[2])].map((label,j)=>{
    const locked=j&&!localStorage['badge.'+awards[j-1][0]]
    return `<button aria-pressed="${Number(localStorage[key]??-1)===j-1}" ${locked?'disabled':''}>${locked?'🔒 ':''}${label}</button>`
   }).join('')
   $('#items').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{
    localStorage[key]=j-1
    dress(cast[i].root.getObjectByName('neck'),cast[i].data.id)
    tone(630);show()
   })
  }
  $('#who').onchange=show;show()
  run(t=>{frame(5.3,5.6,.14,0,2.16);cast[i].pose(t);cast[i].root.rotation.y=.45*Math.sin(t)})
  return
 }
 studio(p,clearing)
}

function village({scene,main,foot,frame,camera,canvas,pos,disc,box,ball,cone,tree,toy,run,tone}){
 sessionStorage.visitor=names[fav].toLowerCase()
 const places=['curling','cup','tennis','cabin','studio','cabinet','racing','film','golf']
 const labels=['Curling','Cup','Tennis','Dress up','Photos','Trophies','Racers','Cinema','Crazy Golf']
 const cast=names.map((n,i)=>toy(i,i===fav?2.14:1.56))
 const hero=cast[fav].root,target=new T.Vector3(-2.55,0,1.94)
 hero.position.copy(target)
 box(0x8ac55c,0,-.3,0,90,.6,90)
 for(let i=0;i<94;i++){
  const a=i*2.4,r=13.65+(i%7)*.73
  tree(Math.cos(a)*r,Math.sin(a)*r,.9+i%5*.22)
 }
 function path(x,z,w,d){box(0xf6d598,x,.014,z,w,.03,d,paths)}
 const sites=places.map((key,i)=>{
  const g=new T.Group()
  scene.add(g)
  const color=[0x459ad8,0xffbb23,0x078060,0xdc5343,0xe4904e,0x478d64,0x49535b,0x933b55,0x9dd845][i]
  disc(0x659e44,0,.04,0,1.92,.07,g)
  if(i===0||i===6||i===8){
   disc(color,0,.11,0,1.8,.13,g)
   if(!i)[1.2,.87,.57,.27].forEach((r,j)=>disc([0x1a599f,0xffffff,0xd3334b,0xfff6de][j],0,.19+.01*j,0,r,.02,g))
   else if(i===6){
    disc(0x80bd54,0,.19,0,1.03,.08,g)
    for(let j=0;j<14;j++)box(0xfff3cc,1.43*Math.cos(j*.45),.18,1.43*Math.sin(j*.45),.21,.03,.065,g).rotation.y=-j*.45-Math.PI/2
    box(0xf24630,1.26,.32,.4,.44,.32,.7,g)
   }else{
    disc(0xffffff,0,1.32,0,.042,2.34,g)
    box(0xe73432,.48,2.21,0,.98,.58,.06,g)
    ball(0xffffff,-.72,.43,.49,.25,g)
   }
  }else if(i===2){
   box(color,0,.11,0,3.4,.17,2.3,g)
   for(const z of [-1,1])box(0xffffff,0,.21,z,3.16,.03,.05,g)
   for(const x of [-1.56,1.56])box(0xffffff,x,.21,0,.06,.03,2,g)
   box(0xfff9e8,0,.48,0,.06,.58,2.3,g);ball(0xddee33,-.68,.56,0,.33,g)
   g.rotation.y=.35
  }else if(i===1){
   disc(0x904529,0,.25,0,1,.5,g);disc(color,0,.8,0,.26,.9,g)
   const cup=cone(color,0,1.45,0,.99,1.47,g);cup.rotation.z=Math.PI
   for(const s of [-1,1])ball(color,s*.9,1.68,0,.25,g)
  }else{
   const y=i===5?.86:0
   disc(0x784428,0,.55,0,.51,1,g)
   box(0xffd08a,0,.88+y,0,2.42,1.58,1.89,g)
   const roof=cone(color,0,2.19+y,0,1.83,1.11,g)
   roof.scale.z=.81
   box(0x764129,.64,2.47+y,-.32,.37,1.08,.42,g)
   if(i===5)for(const s of [-1,1])box(0x77432b,s*.87,.51,.8,.22,1.02,.22,g)
   box(0x7c442e,0,.68+y,.966,.68,1.19,.1,g)
   for(const s of [-1,1])box(0x3a777b,s*.81,1.06+y,.977,.46,.58,.12,g)
   if(i===7)box(0xfffbed,0,1.11,1.1,2,.98,.08,g)
  }
  const link=document.createElement('a')
  link.className='sign';link.textContent=labels[i];link.href='?'+key+(i%2===0&&i!==4?'='+sessionStorage.visitor:'')
  main.append(link)
  return {g,link}
 })
 for(let i=0;i<90;i++){
  const x=Math.sin(i*47)*12,z=Math.sin(i*23)*12
  if(Math.abs(x)<1||Math.abs(z)<1)continue
  for(const s of [-1,0,1])ball([0xffed86,0xfffce6,0xff94a6][i%3],x+s*.17,.085,z+s*s*.14,.093)
 }
 const paths=new T.Group()
 scene.add(paths)
 let ratio
 const mushroom=ball(0xed3f27,0,.47,0,.32)
 const stalk=disc(0xffedbf,0,.22,0,.16,.42)
 const ring=disc(0xffde63,0,0,0,.72,.045)
 const keys=new Set()
 window.onkeydown=e=>keys.add(e.key.toLowerCase())
 window.onkeyup=e=>keys.delete(e.key.toLowerCase())
 window.onblur=()=>keys.clear()
 canvas.onpointerdown=e=>{
  const ray=new T.Raycaster(),rect=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera)
  const hit=sites.find(({g})=>ray.intersectObject(g,true).length)
  if(hit){hit.link.click();return}
  target.copy(pos(e))
  if(target.distanceTo(mushroom.position)<1){earn('secret');tone(900)}
 }
 foot.innerHTML=`<p>Tap a building or sign to enter. Tap the ground to walk.</p><a class="go" href="?cup">🏆 Championship</a><a href="?golf">Online golf</a>`
 run((t,dt)=>{
  const aspect=canvas.clientWidth/canvas.clientHeight,dx=Math.max(4.9,Math.min(8,6*aspect)),dz=aspect<1?8.7:6.2
  if(ratio!==aspect){
   ratio=aspect
   frame(2*dx+5,2*dz*.65+5.6,.695,0,.58)
   paths.children.forEach(o=>{o.geometry.dispose();o.material.dispose()});paths.clear()
   for(const v of [-1,0,1]){
    path(v*dx,0,1.07,dz*2)
    path(0,v*dz,dx*2,1.07)
   }
   sites.forEach(({g,link},i)=>{
    g.position.set((i%3-1)*dx,0,(Math.floor(i/3)-1)*dz)
    const v=g.position.clone().add(new T.Vector3(0,0,2.12)).project(camera)
    link.style.left=(v.x+1)*50+'%';link.style.top=(1-v.y)*50+'%'
   })
   mushroom.position.set(-dx*.51,.47,-dz*.5)
   stalk.position.set(mushroom.position.x,.23,mushroom.position.z)
  }
  const vx=+keys.has('arrowright')-keys.has('arrowleft'),vz=+keys.has('arrowdown')-keys.has('arrowup')
  if(vx||vz)target.set(hero.position.x+vx,0,hero.position.z+vz)
  target.clamp(new T.Vector3(-dx-1,0,-dz-1),new T.Vector3(dx+1,0,dz+1))
  const delta=target.clone().sub(hero.position);delta.y=0
  const walk=delta.length()>.05
  hero.rotation.y=walk?Math.atan2(delta.x,delta.z):.22
  hero.position.add(delta.clampLength(0,dt*6));hero.position.y=.13+(walk?.21*Math.abs(Math.sin(t*10)):0)
  ring.position.set(hero.position.x,.087,hero.position.z)
  mushroom.material.color.set(localStorage['badge.secret']||Math.sin(t*4)>.5?0xffce28:0xdc3925)
  cast.forEach((c,i)=>{
   if(i!==fav){
    c.root.position.set(dx*.58*Math.sin(t*.51+i*2),.12+.12*Math.abs(Math.sin(t*5)),(i%2?1:-1)*dz*.49)
    c.root.rotation.y=Math.cos(t*.51+i*2)
   }
   c.pose(t,t%8>6?'wave':'idle',Math.max(0,(t%8-6)/2))
  })
 })
}

function studio({scene,renderer,canvas,camera,frame,foot,toy,ball,disc,run,tone},clearing){
 clearing()
 canvas.style.cssText='aspect-ratio:12/7;width:min(100%, calc((100dvh - 190px)*12/7));height:auto;max-height:100%;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)'
 canvas.parentElement.className='studio'
 canvas.parentElement.insertAdjacentHTML('beforeend','<div id="focus"></div>')
 const cast=names.map((n,i)=>{
  const t=toy(i,[2.75,1.96,2.5,2.38][i])
  t.root.position.x=(i-1.5)*2.15
  t.root.rotation.y=(1.5-i)*.16
  return {t,pose:0,face:0}
 })
 const props=[0xff3954,0xffcc32,0x3bcbd1].map((color,i)=>{
  const g=new T.Group()
  scene.add(g)
  const x=(i-1)*4
  ball(color,x,3.34+(i%2)*.7,-1,.49,g).scale.y=1.15
  disc(0xffffff,x,1.63+(i%2)*.35,-1,.015,3.3+(i%2)*.7,g)
  g.visible=false
  return g
 })
 const poses=['idle','wave','jump','dance']
 foot.innerHTML=`<p>Choose a friend, then drag to move.</p><select id="who" aria-label="Character">${options(names,fav)}</select>
 <select id="pose" aria-label="Pose">${options(['Relax','Wave','Jump','Dance'])}</select>
 <select id="face" aria-label="Expression">${options(['Bright eyes','Wink','Sleepy'])}</select>
 <select id="sky" aria-label="Background">${options(['Meadow','Sunset','Moonlight'])}</select>
 <button id="prop" aria-pressed="false">Balloons</button><button class="go" id="save">Save photo</button>`
 const current=()=>cast[+$('#who').value]
 const syncLabel=()=>$('#focus').textContent='✦  '+current().t.data.name+'  ✦'
 syncLabel()
 $('#who').onchange=()=>{syncLabel();for(const id of ['face','pose'])$('#'+id).value=current()[id]}
 for(const id of ['face','pose'])$('#'+id).onchange=e=>current()[id]=+e.target.value
 $('#prop').onclick=e=>{props.forEach(o=>o.visible=!o.visible);e.target.ariaPressed=String(props[0].visible)}
 $('#sky').onchange=()=>{
  const n=+$('#sky').value
  scene.background=new T.Color([0x95dcff,0xffac83,0x283164][n])
  scene.fog=new T.Fog(scene.background,39+n*-1.3,48-n)
 }
 $('#sky').onchange()
 function move(e){
  const r=canvas.getBoundingClientRect()
  const v=new T.Vector3((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2,0).unproject(camera)
  const o=current().t.root
  o.position.x=T.MathUtils.clamp(v.x,-4,4)
  o.position.z=T.MathUtils.clamp((1.5-v.y)*2,-1.8,1.8)
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);move(e)}
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))move(e)}
 $('#save').onclick=()=>{
  const old=renderer.getPixelRatio(),w=canvas.clientWidth,h=canvas.clientHeight
  renderer.setPixelRatio(1);renderer.setSize(1800,1050,false)
  camera.left=-5.4;camera.right=5.4;camera.top=3.15;camera.bottom=-3.15;camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  const link=document.createElement('a')
  link.href=canvas.toDataURL();link.download='Cuddlys.png';link.click()
  renderer.setPixelRatio(old);renderer.setSize(w,h,false)
  earn('photo');tone(990)
 }
 run(()=>{
  frame(10.8,6.3,.18,0,1.9)
  for(const {t,pose,face} of cast){
   t.pose(1.1,poses[pose],[0,.47,.5,.33][pose])
   t.eyes.forEach((eye,i)=>eye.scale.y=face===2||face===1&&!i?.08:1)
  }
 })
}

function film({scene,frame,main,foot,tree,toy,disc,mesh,ball,run,tone}){
 scene.background=new T.Color(0x182655)
 scene.fog=new T.Fog(0x283868,41,53)
 disc(0x265d65,0,-.3,0,38,.6)
 for(let i=-10;i<=10;i++)tree(i,-5+Math.sin(i),.8+Math.cos(i*4)*.36,0x153d50)
 const stars=Array.from({length:85},(_,i)=>ball(0xffefb8,10*Math.sin(i*41),3+6*Math.abs(Math.cos(i*243)),-7,.047))
 const shape=new T.Shape()
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5,r=i%2?.34:.78
  shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
 }
 shape.closePath()
 const star=mesh(new T.ExtrudeGeometry(shape,{depth:.1,bevelSize:.04,bevelThickness:.05}),0xffd443,0,0,0)
 star.material.emissive.set(0xffaa14)
 const glow=new T.PointLight(0xffb63c,12,8)
 scene.add(glow)
 const cast=names.map((n,i)=>toy(i,[2.45,1.76,2.15,2][i]))
 main.insertAdjacentHTML('beforeend','<div id="caption"><span>The Lost Star</span></div>')
 foot.innerHTML='<button class="go" id="play">Play short film</button><a href="?village">Skip</a>'
 let playing=false,t=0,beat=-1
 $('#play').onclick=()=>{
  if(t>=25)t=0
  playing=!playing
  $('#play').textContent=playing?'Pause':'Continue'
  tone(392)
 }
 const ease=(a,b)=>T.MathUtils.smootherstep(t,a,b)
 const notes=[392,494,587,740,659,587,494,440,330,392,494,587,523,494,440,392]
 const keys=[[0,-4,6],[3,-2.9,5],[5,-2.85,.72],[7,-2.3,2.75],[9,-.96,.75],[11,.1,3],[13,1,.73],[15,2,3.53],[16.5,3,2.25],[20,0,6],[26,0,6]]
 const lines=[[0,'The Lost Star'],[3,'One little star fell out of bed.'],[6,'Monty gave it a nudge.'],[8.6,'Hamish gave it a bounce.'],[12.5,'George gave it a great big toss!'],[16,'And Perogi flew it home.'],[21,'Goodnight, little star.']]
 run((now,dt)=>{
  if(playing)t=Math.min(25,t+dt)
  if(t>=25){playing=false;$('#play').textContent='Watch again'}
  if(playing&&beat!==Math.floor(t*2)){
   beat=Math.floor(t*2);tone(notes[beat%16]*(beat>=32?1.5:1),.9)
   if(beat%4===0)tone(notes[beat%16]/2,1.6)
  }
  const i=keys.findIndex(k=>k[0]>t),[start,x,y]=keys[i-1],[end,u,v]=keys[i]
  const f=ease(start,end)
  star.position.set(x+(u-x)*f,y+(v-y)*f+.12*Math.sin(t*5),.69)
  star.rotation.z=.24*Math.sin(t*3)+6.28*ease(13,15)
  glow.position.copy(star.position);glow.position.z+=1
  const wide=1-ease(3,5)+ease(16,20)
  frame(6+wide*4,5+wide*3,.1,star.position.x*(1-wide)*.75,1.8+wide*1.28)
  cast.forEach((c,j)=>{
   const fly=ease(16,19.8)-ease(20,22.4)
   c.root.position.set((j-1.5)*2*(j===3?1-fly:1),j===3?fly*3.36:0,0)
   c.root.rotation.y=(star.position.x-c.root.position.x)*.18
   const f=ease([4.7,8,12,15][j],[7.2,10.8,14.9,21][j])
   c.pose(t,t>21?'wave':['wave','jump','jump','fly'][j],t>21?(t-21)/4:f)
  })
  stars.forEach((s,i)=>s.scale.setScalar(1+.52*Math.sin(i+t*4)))
  $('#caption span').textContent=lines.findLast(l=>l[0]<=t)[1]
 })
}
