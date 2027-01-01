import {holes,hazards,tunnels} from './links.js'
export {holes,tunnels}
export const total=p=>p.card.reduce((a,b)=>a+b,0)+p.strokes
export function round(ids){
 return {hole:0,turn:0,players:ids.map(id=>({id,x:0,z:5,strokes:0,card:[]})),seq:0}
}
export function putt(state,angle,power,curve=0,phase=0){
 const game=structuredClone(state),p=game.players[game.turn]
 const h=holes[game.hole],{goal,end,rocks,theme}=h
 const tunnel=tunnels[theme]
 let warped=false,blocked=false
 const dt=1/120,path=[]
 let x=p.x,z=p.z,y=0,vy=0,vx=Math.sin(angle)*power,vz=-Math.cos(angle)*power,sunk=false
 for(let i=0;i<750;i++){
  // Side spin decays as the ball rolls. Rebounds retain the remaining spin.
  if(curve&&!y){
   const turn=curve*.007*Math.exp(-i/140),c=Math.cos(turn),s=Math.sin(turn)
   ;[vx,vz]=[vx*c-vz*s,vz*c+vx*s]
  }
  x+=vx*dt;z+=vz*dt
  if(theme==='ramp'&&z<=-3&&z-vz*dt>-3&&Math.abs(x)<1.12&&vz<-2)vy=-vz*.78
  if(tunnel&&!warped&&!y&&Math.hypot(x-tunnel[0][0],z-tunnel[0][1])<.54){
   warped=true
   const [,exit,dir]=tunnel,speed=Math.max(3.1,Math.hypot(vx,vz)*.82)
   x=exit[0];z=exit[1];vx=Math.sin(dir)*speed;vz=-Math.cos(dir)*speed
   vy=1.26
  }
  vy-=12*dt;y=Math.max(0,y+vy*dt)
  if(!y)vy=0

  function bounce(cx,cz,r,restitution){
   const d=Math.hypot(x-cx,z-cz)
   if(d>=r+.18)return false
   const nx=d?(x-cx)/d:0,nz=d?(z-cz)/d:1
   const dot=Math.min(0,nx*vx+nz*vz)
   x=cx+nx*(r+.18);z=cz+nz*(r+.18)
   vx-=(1+restitution)*dot*nx;vz-=(1+restitution)*dot*nz
   return true
  }
  for(const [cx,cz,r] of rocks){
   if(y<(theme==='castle'?2.2:.74))bounce(cx,cz,r,.84)
  }
  if(h.dino||h.mill||h.gate)for(const [cx,cz,r,lift] of hazards(h,phase+i*dt)){
   if(lift<y+.36&&bounce(cx,cz,r,.92))blocked=true
  }
  for(const {x:a,z:b,dx,dz,len} of h.rails){
   const u=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(len*len)))
   bounce(a+u*dx,b+u*dz,0,.78)
  }
  const speed=Math.hypot(vx,vz)
  sunk=y<.08&&Math.hypot(x-goal,z-end)<.34&&speed<3.45
  if(sunk){x=goal;z=end;y=-.14}
  const slope=theme==='ramp'&&Math.abs(x)<1.12&&z>=-3&&z< -1.8
  path.push([x,y+(slope?(-1.8-z)*.26:0),z])
  if(sunk||(!y&&speed<.04))break
  const drag=y?1:Math.max(0,1-2.4*dt/speed)
  vx*=drag;vz*=drag
 }
 game.seq++;p.strokes++;p.x=x;p.z=z
 if(sunk||p.strokes===8)p.card.push(p.strokes)
 if(game.players.every(q=>q.card.length>game.hole)){
  game.hole++
  for(const q of game.players)Object.assign(q,{x:0,z:5,strokes:0})
  game.turn=game.hole%game.players.length
 }else{
  do game.turn=(game.turn+1)%game.players.length
  while(game.players[game.turn].card.length>game.hole)
 }
 return {game,path,sunk,blocked,phase}
}
