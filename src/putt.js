// Each obstacle is [centre x, centre z, radius]. The ball travels from +z to -z.
export const holes=[
 ['Sunshine Pier',0,[], 'meadow'],
 ['Hamish Hill',1.7,[[-1,0,1.1],[2,2,.54]],'mill'],
 ['Coconut Cove',-2,[[0,-.5,.94],[-2,2,.66],[1.9,-3,.72]],'jungle'],
 ['Otter Crossing',.5,[[-2.5,0,1.48],[2.5,0,1.48]],'bridge'],
 ['Buoy Bay',2,[[0,1,.86],[2.2,-1,.76],[-1.6,-3,.62]],'snow'],
 ['Tidal Pools',-1.8,[[1.7,2,1.08],[-1.5,-1,1.18]],'falls'],
 ['Sandcastle Gate',0,[[-1.65,-1,.8],[1.65,-1,.8],[0,2.6,.52]],'castle'],
 ['Dolphin Jump',-1.2,[[0,-1,.94],[2.3,1,.6],[-2.2,2.7,.57]],'ramp'],
 ['Perogi’s Reef',1.8,[[0,2.6,.9],[-2,-.6,.86],[1,-2,.72],[2.5,1,.51]],'volcano']
]
// Whirlpool centres and exit velocity direction. Spin and incoming speed carry through.
export const tunnels={
 falls:[[-.45,2.6],[1.15,-2.45],-.84],
 volcano:[[-1.95,2.3],[-.62,-3.36],1.03]
}
export const total=p=>p.card.reduce((a,b)=>a+b,0)+p.strokes
export function round(ids){
 return {hole:0,turn:0,players:ids.map(id=>({id,x:0,z:5,strokes:0,card:[]})),seq:0}
}
export function putt(state,angle,power,curve=0){
 const game=structuredClone(state),p=game.players[game.turn]
 const [,goal,rocks,theme]=holes[game.hole]
 const tunnel=tunnels[theme]
 let warped=false
 const dt=1/120,path=[]
 let x=p.x,z=p.z,y=0,vy=0,vx=Math.sin(angle)*power,vz=-Math.cos(angle)*power,sunk=false
 for(let i=0;i<750;i++){
  // Side spin decays as the ball rolls. Rebounds retain the remaining spin.
  if(curve&&!y){
   const turn=curve*.007*Math.exp(-i/140),c=Math.cos(turn),s=Math.sin(turn)
   ;[vx,vz]=[vx*c-vz*s,vz*c+vx*s]
  }
  x+=vx*dt;z+=vz*dt
  if(theme==='ramp'&&z<=1&&z-vz*dt>1&&Math.abs(x)<1.12&&vz<-2)vy=-vz*.62
  if(tunnel&&!warped&&!y&&Math.hypot(x-tunnel[0][0],z-tunnel[0][1])<.54){
   warped=true
   const [,exit,dir]=tunnel,speed=Math.max(3.1,Math.hypot(vx,vz)*.82)
   x=exit[0];z=exit[1];vx=Math.sin(dir)*speed;vz=-Math.cos(dir)*speed
   vy=1.26
  }
  vy-=12*dt;y=Math.max(0,y+vy*dt)
  if(!y)vy=0
  if(Math.abs(x)>3.32){x=Math.sign(x)*3.32;vx*=-.78}
  if(Math.abs(z)>6.32){z=Math.sign(z)*6.32;vz*=-.78}
  if(y<.7)for(const [cx,cz,r] of rocks){
   const d=Math.hypot(x-cx,z-cz)
   if(d>=r+.18)continue
   const nx=(x-cx)/d,nz=(z-cz)/d,dot=Math.min(0,nx*vx+nz*vz)
   x=cx+nx*(r+.18);z=cz+nz*(r+.18)
   vx-=1.84*dot*nx;vz-=1.84*dot*nz
  }
  const speed=Math.hypot(vx,vz)
  sunk=y<.08&&Math.hypot(x-goal,z+5)<.4&&speed<6
  if(sunk){x=goal;z=-5;y=-.14}
  const slope=theme==='ramp'&&Math.abs(x)<1.12&&z>=1&&z<2.2
  path.push([x,y+(slope?(2.2-z)*.26:0),z])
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
 return {game,path,sunk}
}
