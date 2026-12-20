// Both slots use the same centre-line distance, so the lanes race equally.
const routes=[
 'M560 508 H886 C1060 508 1060 270 892 270 H765 C620 270 706 90 533 90 H244 C39 90 39 508 243 508 Z',
 'M560 508 H869 C1086 508 1070 92 883 92 C713 92 783 321 605 321 C427 321 518 92 330 92 H238 C42 92 42 508 251 508 Z'
]
export function circuit(index){
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 path.setAttribute('d',routes[index])
 const length=path.getTotalLength()
 const point=d=>path.getPointAtLength((d+length)%length)
 const samples=Array.from({length:Math.ceil(length)},(_,d)=>{
  const {x,y}=point(d),a=point(d-3),b=point(d+3)
  return {x,y,angle:Math.atan2(b.y-a.y,b.x-a.x)}
 })
 function at(d,offset=0){
  const {x,y,angle}=samples[Math.floor((d+length)%length)]
  return {x:x-Math.sin(angle)*offset,y:y+Math.cos(angle)*offset,angle}
 }
 for(const [d,p] of samples.entries()){
  const bend=Math.abs(Math.sin(at(d+24).angle-at(d-24).angle))
  p.limit=Math.min(560,Math.sqrt(43500/Math.max(bend,.01)))
 }
 // Look ahead along the braking curve to give time to lift before a bend.
 for(const [d,p] of samples.entries()){
  p.safe=520
  for(let i=0;i<=230;i+=5){
   const limit=samples[(d+i)%samples.length].limit
   p.safe=Math.min(p.safe,Math.sqrt(limit**2+1000*i))
  }
 }
 return {length,at,samples,route:new Path2D(routes[index])}
}

export function drawBoard(ctx,track,index){
 let seed=73
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function oval(x,y,r,h,color){
  ctx.fillStyle=color
  ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,7);ctx.fill()
 }
 ctx.fillStyle=index?'#75bb8c':'#92ce74'
 ctx.fillRect(0,0,1120,600)
 ctx.save();ctx.transform(1,0,-.42,1,0,0)
 ctx.fillStyle='#fff3af20'
 for(let i=0;i<1400;i+=104)ctx.fillRect(i,0,52,600)
 ctx.restore()
 for(let i=0;i<3200;i++)oval(rand()*1120,rand()*600,rand()*3+1,1.6,i%2?'#30683f25':'#ffffcd44')
 const lx=index?285:350,ly=index?302:298
 for(const [r,c] of [[1.06,'#5ea251'],[1,'#ffe2a2'],[.91,'#39abc2'],[.85,'#67dce1']])
  oval(lx,ly,r*(index?109:169),r*93,c)
 for(let i=0;i<24;i++)oval(lx+rand()*136-68,ly+rand()*100-50,rand()*12,1.5,'#fff9')
 for(const [x,y] of [[lx-32,ly+18],[lx+21,ly-20],[lx+43,ly+2]]){
  oval(x,y+4,12,7,'#2894ad');oval(x,y,11,7,'#ffcf30');oval(x+6,y-6,7,7,'#ffe345')
  oval(x+12,y-5,5,2,'#f37b30');oval(x+8,y-8,1.5,1.5,'#2f3439')
 }
 const trees=[]
 for(let i=0;i<530;i++){
  const x=rand()*1120,y=rand()*600,r=10+rand()*19
  if(Math.hypot((x-lx)/(index?139:199),(y-ly)/120)<1||track.samples.some((p,j)=>j%16===0&&Math.hypot(x-p.x,y-p.y)<71+r))continue
  if(y>366&&y<460&&x>392&&x<728)continue
  trees.push({x,y,r})
 }
 for(const {x,y,r} of trees.sort((a,b)=>a.y-b.y)){
  oval(x+6,y+7,r,r*.83,'#175a4855')
  oval(x,y,r,r,'#196349');oval(x,y-4,r*.96,r*.89,'#268653')
  oval(x-3,y-9,r*.78,r*.69,rand()<.5?'#50ad52':'#72bb4e')
  oval(x-6,y-14,r*.39,r*.26,'#cbeb7455')
 }
 // Grandstand and spectators
 ctx.fillStyle='#365663';ctx.fillRect(420,395,280,44)
 for(let j=0;j<3;j++){
  ctx.fillStyle='#77959a';ctx.fillRect(423,398+j*13,274,10)
  for(let i=0;i<21;i++){
   const x=430+13*i,y=400+j*13
   oval(x,y+2,6,6,'#26354b')
   oval(x,y,5,5,['#fc5a50','#ffe490','#f9f4dc','#49d4ed'][Math.floor(rand()*4)])
  }
 }
 ctx.fillStyle='#ffbc37';ctx.fillRect(415,381,290,14)
 for(let i=0;i<15;i++){ctx.fillStyle='#fff4d1';ctx.fillRect(419+19*i,381,9,14)}
 const stroke=(line,width,color,dash=[])=>{
  ctx.setLineDash(dash);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(line)
 }
 ctx.save();ctx.translate(0,7);stroke(track.route,126,'#28523d88');ctx.restore()
 stroke(track.route,124,'#374358');stroke(track.route,120,'#fff7d9')
 stroke(track.route,120,'#f45442',[19,19]);stroke(track.route,101,'#20283b')
 stroke(track.route,96,'#495367');stroke(track.route,2,'#f4f0dcaa',[14,11])
 for(const lane of [-24,24]){
  const line=new Path2D()
  for(let d=0;d<track.length;d+=3){
   const p=track.at(d,lane);line.lineTo(p.x,p.y)
  }
  line.closePath()
  stroke(line,11,'#33394b');stroke(line,8,'#9daabb');stroke(line,4,'#182338')
 }
 for(let j=0;j<12;j++)for(let i=0;i<3;i++){
  ctx.fillStyle=(i+j)%2?'#19263a':'#fff';ctx.fillRect(584+8*i,460+8*j,8,8)
 }
 for(let d=95;d<track.length;d+=143){
  const p=track.at(d)
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle)
  const arrow=new Path2D('M-9 -8 L1 0 L-9 8 H0 L10 0 L0 -8Z')
  ctx.fillStyle=track.samples[d].safe<355?'#ffc83f':'#ffffffbb';ctx.fill(arrow);ctx.restore()
 }
}

export function drawCar(c,p,i,spin){
 c.save();c.translate(p.x,p.y);c.rotate(p.angle+spin*6.28)
 const box=(x,y,w,h,r,color)=>{
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 box(-26,-13,56,34,10,'#11192888')
 for(const x of [-20,10])for(const y of [-18,12])box(x,y,12,6,2,'#121826')
 box(-27,-16,54,32,9,'#fff9df')
 box(-25,-14,48,28,8,i?'#0086fa':'#fa352e')
 for(const y of [-6,2])box(-25,y,48,4,0,'#fff7dc')
 box(-16,-12,25,24,6,'#152b43');box(3,-9,4,18,2,'#73c6de')
 box(-12,-10,14,20,3,i?'#42cbff':'#ff7850')
 for(const y of [-11,6])box(19,y,5,5,2,'#fff6ac')
 box(-27,-15,5,30,2,'#1a253a')
 c.restore()
}
