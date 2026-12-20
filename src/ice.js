// Coordinates are metres across and up the rink. All simulations use the same clock.
export const dt=1/120, R=.53, house=13, rail=5-R, drag=4.5
export const layouts=[
 [],[[-2.25,8],[2.25,8]],[[-3.1,11],[3.1,11],[0,7]],
 [[-1,5.8],[1,9.3]],[[0,9.5],[-2.5,5.2],[2.5,5.2]]
]
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const distance=s=>Math.hypot(s.x,s.y-house)
export function score(s){
 const d=distance(s)
 return s.out?0:d<=.93?5:d<=2?3:d<=3.18?1:0
}
export function launch(id,{angle,power,spin}){
 const speed=power/72*Math.sqrt(2*drag*house),a=angle*Math.PI/180
 return {id,x:0,y:0,u:speed*Math.sin(a),v:speed*Math.cos(a),spin,yaw:0,out:false}
}
function bounce(s,x,y,r,other,hit){
 const dx=s.x-x,dy=s.y-y,d=Math.hypot(dx,dy)
 if(d>=r)return
 const nx=dx/(d||1),ny=dy/(d||1),split=other?.5:1
 const depth=(r-d)*split
 s.x+=nx*depth;s.y+=ny*depth
 if(other){other.x-=nx*depth;other.y-=ny*depth}
 const approach=(s.u-(other?.u||0))*nx+(s.v-(other?.v||0))*ny
 if(approach>=0)return
 const impulse=-approach*split*(other?1.89:1.83)
 const kick=s.spin*Math.min(.48,impulse*.09)
 s.u+=nx*impulse-ny*kick;s.v+=ny*impulse+nx*kick
 if(other){
   other.u-=nx*impulse-ny*kick;other.v-=ny*impulse+nx*kick
   other.spin+=s.spin*.18
 }
 s.spin*=other?.62:-.72
 if(approach<-.55)hit?.(s,-approach,other?'hit':'bank',other)
}
export function step(stones,posts,sweep=false,hit){
 let moving=false
 for(const s of stones){
   if(s.out)continue
   const speed=Math.hypot(s.u,s.v)
   if(!speed)continue
   const brush=sweep&&s===stones.at(-1)
   const scale=Math.max(0,1-drag*dt*(brush?.36:1)/speed)
   const turn=s.spin*dt*(brush?.025:.24),c=Math.cos(turn),b=Math.sin(turn)
   const u=(c*s.u+b*s.v)*scale,v=(c*s.v-b*s.u)*scale
   s.x+=(u+s.u)*dt/2;s.y+=(v+s.v)*dt/2
   s.yaw+=s.spin*speed*dt*.46
   s.u=u;s.v=v
   if(!scale)s.spin=0
   // Clear the launch area before the next turn, including rebounds.
   if(s.y>17||s.y<-.85||(!scale&&s.y<1.15)){
     s.out=true;s.u=s.v=0;hit?.(s,speed,'out');continue
   }
   moving=true
   if(Math.abs(s.x)>rail)bounce(s,Math.sign(s.x)*5,s.y,R,null,hit)
   for(const [x,y] of posts)bounce(s,x,y,R+.52,null,hit)
 }
 // Visit the incoming stone first so its spin transfers on the first impact.
 for(let i=stones.length-1;i>0;i--){
   const s=stones[i]
   if(s.out)continue
   for(let j=0;j<i;j++){
     const o=stones[j]
     if(!o.out&&Math.abs(s.x-o.x)<2*R&&Math.abs(s.y-o.y)<2*R)
       bounce(s,o.x,o.y,2*R,o,hit)
   }
 }
 return moving
}
export function simulate(board,posts,id,shot,trace){
 const stones=[...board.map(s=>({...s})),launch(id,shot)]
 for(let i=0;i<800;i++){
   if(!step(stones,posts,false,trace?.hit))break
   if(trace&&i%3===0)trace.sample(stones.at(-1))
 }
 return stones
}
// Sample draws, curved approaches, rail shots and direct takeouts, then evaluate
// the entire resulting house including damage to friendly stones.
export function plan(board,posts,id,level,totals,nextId){
 const candidates=[]
 const evaluate=stones=>{
   let value=0
   for(const s of stones){
     if(s.out)continue
     const weight=s.id===id?1:-clamp(.84+(totals[s.id]-totals[id])*.04,.55,1.25)
     value+=weight*(score(s)+.4/(.5+distance(s)))
   }
   return value
 }
 const rnd=()=>Math.random()*2-1
 const targets=board.filter(s=>!s.out&&s.y>2)
 for(let i=0;i<[12,70,240][level];i++){
   let spin=i%3?rnd():0, power=72+rnd()*7
   let angle=rnd()*10-spin*11
   if(i%5===1){angle=(35+rnd()*7)*Math.sign(rnd());power=90+rnd()*9}
   if(targets.length&&i%3===0){
     const t=targets[Math.floor(Math.random()*targets.length)]
     angle=Math.atan2(t.x,t.y)*180/Math.PI+rnd()*2
     power=82+rnd()*18
   }
   if(!i){power=72;angle=spin=0}
   const shot={angle:clamp(angle,-45,45),power,spin}
   const after=simulate(board,posts,id,shot)
   candidates.push({shot,after,value:evaluate(after)+rnd()*[2,.6,.12][level]})
 }
 const rank=(a,b)=>b.value-a.value
 candidates.sort(rank)
 const shortlist=candidates.slice(0,10)
 // Estimate exposure to a direct takeout or a draw around a guard.
 // The final throw of an end has no reply.
 if(level===2&&nextId!=null){
   for(const option of shortlist){
     const replies=[{power:72,angle:0,spin:0},{power:73,angle:11,spin:-1},{power:73,angle:-11,spin:1}]
     for(const target of option.after){
       if(target.id!==id||!score(target))continue
       const angle=Math.atan2(target.x,target.y)*180/Math.PI
       for(const offset of [-1.3,0,1.3])replies.push({power:94,angle:angle+offset,spin:0})
     }
     const worst=Math.min(...replies.map(r=>evaluate(simulate(option.after,posts,nextId,r))))
     option.value=.55*option.value+.45*worst
   }
   shortlist.sort(rank)
 }
 const choice=shortlist[0].shot
 const error=[7,2,.45][level]
 choice.angle=clamp(choice.angle+rnd()*error,-45,45)
 choice.power=clamp(choice.power+rnd()*error,25,100)
 return choice
}
