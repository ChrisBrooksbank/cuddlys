export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
export const side=i=>i?-1:1
export const dt=1/120
export function scoreText(points,i){
 const p=points[i],q=points[1-i]
 return Math.min(p,q)>=3 ? p>q?'AD':'40' : ['0','15','30','40'][p]
}
export function award(m,i){
 const p=m.points
 if(++p[i]>=4 && p[i]-p[1-i]>=2){
   m.points=[0,0]
   m.server=1-m.server
   if(++m.games[i]>=m.goal)m.winner=i
   return true
 }
 return false
}
export function ready(m){
 const dir=side((m.points[0]+m.points[1])%2)
 m.players=[0,1].map(i=>({x:dir*side(i)*2,z:side(i)*8.45,swing:1,charge:0,run:0,hand:1,grip:1,stride:0,depth:0,lean:0,pace:0,energy:1}))
 const p=m.players[m.server]
 m.ball={x:p.x+.75*side(m.server),z:p.z,y:1.3}
 m.time=m.hits=0
 m.cpuAim=m.cpuShot=0
 m.flight=null
 m.turn=m.server
 m.cpuDelay=1.15
}
export function match(goal,level){
 const m={goal,level,points:[0,0],games:[0,0],server:0,power:[0,0]}
 ready(m)
 return m
}
// Horizontal travel slows on the first bounce. The second bounce ends the point.
export function sample(f,t){
 const u=t/f.duration,v=Math.max(0,t-f.duration)
 const k=Math.min(1,u)+v*.58/f.duration
 return {x:f.x+(f.tx-f.x)*k+f.spin*Math.sin(Math.PI*Math.min(1,u))-f.spin*v,
 z:f.z+(f.tz-f.z)*k,y:.14+(v?6*v*(.88-v):(f.y-.14)*(1-u)+4*f.arc*u*(1-u))}
}
function strike(m,p,c){
 const i=m.turn,s=side(i),b=m.ball,serve=!m.flight
 const type=c.shot, lob=type===2, slice=type===1
 const perfect=!serve && p.charge<.19 && Math.abs(b.z-p.z)<1.15
 const star=m.power[i]>=1 && !serve && type===3
 m.power[i]=star?0:Math.min(1,m.power[i]+(perfect?.5:.26))
 const strength=perfect?1:Math.min(.72,p.charge*1.2)
 const tx=serve?-Math.sign(p.x)*(2.2-1.55*Math.sign(p.x)*c.x):c.x*4.65
 const tz=-s*(serve?4.25:lob?7.65:clamp(6.6-s*c.z*1.35-(slice?1.9:0),2.6,7.85))
 const distance=Math.hypot(tx-b.x,tz-b.z)
 const duration=serve?.97:clamp(distance/(star?24:lob?8:slice?10:11.8+strength*4.4),lob?1.28:.54,1.85)
 const mid=b.z/(b.z-tz)
 const clearance=(1.28-(b.y-.14)*(1-mid))/(4*mid*(1-mid))
 m.flight={...b,tx,tz,duration,arc:Math.max(clearance,lob?4.6:serve?1.36:slice?1.05:1.45-strength*.42),
  spin:slice?(tx>0?-1:1)*1.3:0,t:0,type,star,perfect,serve}
 if(serve)p.hand=1
 p.contact={x:b.x-p.x,y:b.y,z:b.z-p.z,serve,type,star}
 p.swing=0
 p.charge=0
 m.turn=1-i
 m.hits++
 m.cpuDelay=[.36,.26,.16][Math.max(0,m.level)]+Math.random()*.23+(perfect?.14:0)
 m.cpuAim=(p.x>0?-1:1)*([.32,.55,.8][Math.max(0,m.level)]+Math.random()*.45)
 if(m.level===0&&i===0&&m.hits>=3&&Math.random()<.26)m.cpuDelay+=duration+.48
 m.cpuShot=Math.abs(p.z)<4?2:Math.random()<.23?1:0
}
// Find a reachable intercept, including volleys when playing close to the net.
function intercept(f,p){
 const t=(p.z-f.z)/(f.tz-f.z)
 return sample(f,clamp((t>1?1+(t-1)/.58:t)*f.duration,Math.max(f.t,f.serve?f.duration+.12:0),f.duration+.46))
}
export function step(m,inputs){
 m.time+=dt
 m.cpuDelay-=dt
 const f=m.flight
 if(f){
   f.t+=dt
   m.ball=sample(f,f.t)
   if(f.t>=f.duration+.88)return 1-m.turn
 }
 for(let i=0;i<2;i++){
   const p=m.players[i],s=side(i),turn=i===m.turn,cpu=i===1&&m.level>=0
   p.swing+=dt
   let c=inputs[i],speed=8.8
   if(cpu){
     speed=[4.4,5.85,6.95][m.level]*p.energy
     c={x:clamp(m.cpuAim||0,-1,1),z:0,shot:m.power[i]>=1&&m.level>0?3:m.cpuShot||0,hit:turn&&m.cpuDelay<=0}
   }
   let dx=c.x,dz=c.z
   if(cpu&&!turn){dx=-p.x*.72;dz=-7.75-p.z;speed*=.8}
   if(turn&&!f&&p.charge>0)c={...c,hit:true,shot:p.serveShot,x:p.serveX}
   if(turn&&!f&&c.hit){p.serveShot=c.shot;p.serveX=c.x}
   if(turn&&(c.hit||cpu)){
     if(c.hit)p.charge+=dt
     dx=dz=0
     if(f&&c.hit){
       if(!cpu)speed=m.level===2?5.35:6.35
       const target=intercept(f,p)
       dx=target.x-p.x-p.hand*s*.84
       dz=target.z-p.z
     }
   }else p.charge=0
   if(!f&&turn)dx=dz=0
   const scale=dt*speed/Math.max(1,Math.hypot(dx,dz))
   p.x=clamp(p.x+dx*scale,-6.25,6.25)
   p.z=s*clamp(s*(p.z+dz*scale),1.25,10.1)
   p.run=Math.min(1,Math.hypot(dx,dz))
   p.lean+=.1*(clamp(dx,-1,1)-p.lean)
   p.pace+=.12*(p.run-p.pace)
   p.depth+=.12*(clamp(dz,-1,1)-p.depth)
   p.stride+=Math.hypot(dx,dz)*scale*3.15
   if(cpu)p.energy=clamp(p.energy+dt*(.075-p.run*.145),.6,1)
   if(turn&&f&&f.t<.22)p.hand=Math.sign((f.tx-p.x)*s)||1
   p.grip+=clamp(p.hand-p.grip,-dt*9,dt*9)
   if(!turn||!c.hit)continue
   const b=m.ball
   if(!f){
     b.y=1.3+1.54*Math.sin(p.charge*4.38)
     b.x=p.x+s*(.75-1.49*clamp(p.charge/.48,0,1))
     if(p.charge>=.51){strike(m,p,c);break}
   }else if(s*b.z>.7 && (!f.serve||f.t>f.duration) && b.y<2.34 &&
     Math.hypot((p.x-b.x)/1.86,(p.z-b.z)/1.32)<=1){
     strike(m,p,c)
     break
   }
 }
}
