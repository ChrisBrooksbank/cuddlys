import * as T from 'three'
import {side,clamp} from './rally.js'

const {sin,cos,PI,abs,max}=Math
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const arc=(x,a,b)=>sin(PI*clamp((x-a)/(b-a),0,1))
const left=new T.Vector3(),dir=new T.Vector3(),up=new T.Vector3(),rotation=new T.Quaternion()

// The four toys have different weights, strides, habits and victory routines.
const traits={
 monty:{beat:6.8,bound:.23,flair:1,win:'jump',period:1.85},
 hamish:{beat:5.6,bound:.29,flair:.75,win:'dance',period:16},
 george:{beat:8.9,bound:.39,flair:1.32,win:'spin',period:2.4},
 perogi:{beat:7.4,bound:.48,flair:1.15,win:'fly',period:2.65}
}
function greeting(id,t,i){
 const time=(t+i*2.1)%8
 if(time<2.6)return [id==='george'?'spin':id==='perogi'?'fly':'wave',time/2.6]
 if(time>4&&time<6)return [id==='hamish'?'spin':id==='george'?'wave':'jump',(time-4)/2]
 return ['idle',0]
}
export function animatePlayer(toy,bat,i,m,t,win){
 const {root,data}=toy,id=data.id,style=traits[id],s=side(i)
 const show=!m||win>=0,p=show?null:m.players[i]
 const hand=p?.grip??-s
 const x=p?.x??-s*1.36,z=p?.z??8
 const face=show?s*.18:i?0:PI
 const beat=t*style.beat+i*1.7
 let swing=0,wind=0,contact=0,reach=0,overhead=0,cut=0,lift=0,follow=0
 root.visible=true;bat.visible=true
 root.position.set(x,0,z)
 root.rotation.set(0,face,0)
 if(show){
   const big=m&&(m.winner!=null||m.hits>=5||m.points[i]%2===1)
   const [clip,u]=win===i?(big?[style.win,t%style.period/style.period]:['wave',t%2.5/2.5]):win<0?greeting(id,t,i):['idle',0]
   toy.pose(t,clip,u,(motion,arms)=>{
     if(win>=0&&win!==i){
       const sad=smooth(t,0,.45)*(1-smooth(t,1.4,2.1))
       const stomp=max(0,sin(t*14))*sad*(m.hits%2?1:.25)
       motion.nod+=sad*(m.hits%2?.52:.28);motion.lean+=sad*.18
       motion.rise+=stomp*.15
       motion.tilt+=sad*.13*sin(t*13)
       arms[0].lift+=stomp*.45
       arms[0].kick+=stomp*.24
       arms[1].forward+=sad*.84
       motion.look+=.36*sin(t*8)*sad+s*.36*(1-sad)
       motion.flop-=sad*.4
       arms.forEach(a=>a.open+=.82*(1-sad)*abs(sin(t*6)))
     }else if(win===i){
       const joy=abs(sin(t*5.8))
       motion.air+=.31*joy
       motion.tilt+=.13*sin(t*5.8)
       motion.flop+=.37*cos(t*5.8)
       motion.nod-=.12*joy
       for(const a of arms)a.open+=.78*joy
     }else if(clip==='idle'){
       motion.tilt+=.08*sin(beat*.5)
       motion.nod+=.08*cos(beat)
       motion.rise+=.08*sin(beat)
       motion.look+=s*.33
     }
     for(const a of arms)if(a.s===hand)a.open=Math.max(a.open,.89)
   })
 }else{
   const f=m.flight,b=m.ball,turn=m.turn===i
   const run=p.pace,phase=p.stride,step=sin(phase),bounce=sin(beat)
   const serve=turn&&!f,elapsed=p.swing
   const distance=abs(b.z-z)
   const prepare=serve?smooth(p.charge,0,.18):turn&&p.charge?smooth(p.charge,0,.15):0
   const strike=serve?smooth(p.charge,.36,.51):prepare*(1-smooth(distance,1.18,3.45))
   const release=1-smooth(elapsed,.17,.56)
   contact=max(strike,1-smooth(elapsed,0,.14))
   wind=prepare*(1-strike)
   swing=max(strike,release)
   follow=smooth(elapsed,0,.175)*release
   overhead=serve?prepare:p.contact?.serve?release:0
   cut=p.contact?.type===1?release:0
   lift=p.contact?.type===2?release:0
   reach=contact*clamp((abs(b.x-x)-.8)*1.3,0,1)
   const star=p.contact?.star
   const leap=arc(elapsed,0,.42)*(star?.94:.26)+overhead*.44*contact
   const look=clamp((b.x-x)*-s*.19,-.68,.68)
   const squash=arc(elapsed,.33,.58)
   const spring=arc((beat/(2*PI))%1,.18,.79)
   const airborne=leap+style.bound*(run*abs(step)+(1-run)*spring*.45)
   const turnBody=hand*(wind*.88-follow*1.15)
   root.rotation.y+=turnBody*.44-s*p.lean*.42
   toy.pose(t,'idle',0,(motion,arms)=>{
     motion.air=airborne
     motion.rise+=-.13+.075*bounce-.19*wind-.16*squash+.12*contact
     motion.shift+=hand*(reach*.45+.12*wind)-p.lean*s*.21+.1*step*run
     motion.lean+=.15+.21*run-.28*overhead+.23*cut+.12*squash
     motion.twist+=turnBody*.66+.14*run*step
     motion.tilt+=s*p.lean*.26-hand*(.32*reach+.17*follow)+.07*bounce
     motion.look+=look-turnBody*.73+s*p.lean*.24
     motion.roll+=.1*sin(beat-.4)+hand*.18*wind
     motion.nod+=clamp((1.35-b.y)*.19,-.49,.29)-motion.lean*.65+.07*cos(beat)
     motion.flop+=style.flair*(.21*sin(beat-.55)+.29*run*cos(phase*2)+.46*follow)
     motion.swing=sin(beat)*.44+step*run*.58+turnBody*.52
     motion.liftTail=.38*run+.51*swing
     motion.fold=.32-.25*(run+swing)
     motion.flap=.32+.58*sin(beat*1.75)*(.41+.59*run)+.95*swing
     for(const a of arms){
       const d=a.s,leg=d*step*run,plant=max(0,d*cos(phase))*run
       a.step=.11+leg*p.lean*-s*.42+.12*wind
       a.lift=plant*.42+max(0,-d*hand)*leap*.44
       a.kick=.08+leg*(.51-.15*s*p.depth)+d*hand*(.31*wind-.4*follow)
       a.toe=-.58*plant+.31*leg
       a.yaw=d*(.12+.18*wind)
       const grip=(1+d*hand)/2
       a.open=T.MathUtils.lerp(.64+.33*run+wind*.84+overhead*.72,1.02+.16*bounce+.47*wind+.57*overhead+.45*lift,grip)
       a.forward=T.MathUtils.lerp(.57-leg*1.24+.39*wind,.48-.99*wind+1.02*swing+.29*follow+.27*leg,grip)
       a.curl=.26*sin(beat)+.42*follow
     }
   })
 }
 root.getObjectByName('right_wrist').getWorldPosition(bat.position)
 root.getObjectByName('left_wrist').getWorldPosition(left)
 bat.position.lerp(left,(hand+1)/2)
 bat.position.z-=s*(1-abs(hand))*.78
 if(show){
   bat.visible=win<0
   bat.rotation.set(.23*sin(beat),face+.33*sin(beat*.56),-hand*(.76+.26*sin(beat)),'YXZ')
 }else{
   bat.rotation.set(.24+cut*.63-lift*.5,face+hand*(follow*2.2-wind*1.35-.25),-hand*(.72+.21*sin(beat)+.6*wind-.67*overhead-.86*follow),'YXZ')
   if(contact){
     const c=p.contact
     if(m.turn===i)dir.set(m.ball.x,m.ball.y,m.ball.z)
     else dir.set(x+c.x,c.y,z+c.z)
     dir.sub(bat.position).normalize()
     up.set(0,1,0).applyQuaternion(bat.quaternion)
     rotation.setFromUnitVectors(up,dir)
     bat.quaternion.premultiply(new T.Quaternion().slerp(rotation,contact))
   }
 }
 return {x,z}
}
