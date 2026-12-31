// Each obstacle is [centre x, centre z, radius]. The ball travels from +z to -z.
export const holes=[
 ['Daisy Dell',0,[], 'meadow'],
 ['Hamish Hill',1.7,[[-1,0,1.1],[2,2,.54]],'mill'],
 ['Banana Bend',-2,[[0,-.5,.94],[-2,2,.66],[1.9,-3,.72]],'jungle'],
 ['Otter Crossing',.5,[[-2.5,0,1.48],[2.5,0,1.48]],'bridge'],
 ['Snowcap Summit',2,[[0,1,.86],[2.2,-1,.76],[-1.6,-3,.62]],'snow'],
 ['Fern Falls',-1.8,[[1.7,2,1.08],[-1.5,-1,1.18]],'falls'],
 ['Dragon Gate',0,[[-1.65,-1,.8],[1.65,-1,.8],[0,2.6,.52]],'castle'],
 ['Highland Hop',-1.2,[[0,-1,.94],[2.3,1,.6],[-2.2,2.7,.57]],'ramp'],
 ['Perogi’s Peak',1.8,[[0,2.6,.9],[-2,-.6,.86],[1,-2,.72],[2.5,1,.51]],'volcano']
]
export const total=p=>p.card.reduce((a,b)=>a+b,0)+p.strokes
export function round(ids){
 return {hole:0,turn:0,players:ids.map(id=>({id,x:0,z:5,strokes:0,card:[]})),seq:0}
}
export function putt(state,angle,power){
 const game=structuredClone(state),p=game.players[game.turn]
 const [,goal,rocks,theme]=holes[game.hole]
 const dt=1/120,path=[]
 let x=p.x,z=p.z,y=0,vy=0,vx=Math.sin(angle)*power,vz=-Math.cos(angle)*power,sunk=false
 for(let i=0;i<750;i++){
  x+=vx*dt;z+=vz*dt
  if(theme==='ramp'&&z<=1&&z-vz*dt>1&&Math.abs(x)<1.12&&vz<-2)vy=-vz*.62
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
  path.push([x,y,z])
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
