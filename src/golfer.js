import * as T from 'three'
import {kit,contact} from './resort.js'

export const impact=.62
export function golfer(p){
 const {group,tube,block}=kit(p.scene)
 const rig=group(),pivot=group(-.51,1.46,.266,rig)
 const shaft=group(0,0,0,pivot)
 const length=Math.hypot(.51,1.31)
 shaft.rotation.z=Math.atan2(.51,1.31)
 tube(0xcad8ec,0,-length/2,0,.037,length,.037,shaft)
 tube(0x133353,0,-.48,0,.068,.67,.068,shaft)
 for(let i=0;i<8;i++)tube(0xffb12d,0,-.18-.085*i,0,.07,.022,.07,shaft)
 const head=group(.51,-1.31,0,pivot)
 block(0x103450,0,0,0,.62,.23,.17,.05,head)
 block(0xffbc20,0,0,-.086,.55,.16,.016,.008,head)
 block(0xffffff,0,.117,0,.034,.01,.145,.005,head)
 const shade=contact(rig,2.5,2,.58)
 const toys=[]
 const down=new T.Vector3(0,-1,0),v=new T.Vector3()
 return function pose(q,angle,t,flight,power,lobby){
  const id=q.id
  if(!toys[id]){
   const toy=p.toy(id,2.62)
   rig.add(toy.root)
   toy.hands=['left','right'].map(s=>toy.root.getObjectByName(s+'_wrist'))
   toy.brows=toy.eyes.map(eye=>block(0x382137,0,0,0,.33,.075,.08,.03,eye.parent))
   toys[id]=toy
  }
  toys.forEach((o,i)=>o.root.visible=id===i)
  const c=toys[id],{root,hands}=c
  rig.position.set(q.x,0,q.z);rig.rotation.y=-angle
  const u=flight?.time??0,amp=.28+.075*power
  const smooth=T.MathUtils.smoothstep
  const swing=u<.38?-.098-(amp-.098)*smooth(u,0,.38):
   u<impact?-amp*Math.cos((u-.38)/.24*Math.PI/2):
   amp*Math.sin(Math.min(1,(u-impact)/.28)*Math.PI/2)*(1-smooth(u,1.05,1.64))
  pivot.rotation.x=swing
  const offset=[1.13,1.55,1.16,1.2][id]
  root.position.set(-offset,.012,.16)
  shade.position.set(-offset,.012,.16)
  pivot.visible=!flight?.mood&&flight?.travel==null
  if(flight?.travel!=null){
   const {x,z,dir}=flight.walk
   rig.position.set(x,0,z);rig.rotation.y=dir
   root.position.set(0,.015,0);root.rotation.y=0;shade.position.set(0,.012,0)
   c.brows.forEach(o=>o.visible=false)
   const step=Math.sin(flight.travel*17)
   c.pose(t,'idle',0,(m,arms)=>{
    const rail=Math.min(flight.travel,2.7-flight.travel)
    m.air=.22*Math.abs(step)+.77*Math.exp(-((rail-.84)**2)/.019);m.tilt=.08*step;m.flop=.23*step
    for(const a of arms){
     a.kick=.46*step*a.s;a.lift=.42*Math.max(0,a.s*Math.cos(flight.travel*17))
     a.forward=.27-.77*step*a.s
    }
   })
   return
  }
  if(flight?.mood){
   const {mood,reaction:r}=flight
   const happy=mood==='happy',mad=mood==='mad'
   const beat=Math.sin(r*13),hop=Math.abs(Math.sin(r*6))
   const weight=smooth(r,0,.22)
   rig.rotation.y=0
   root.rotation.y=.16*Math.sin(r*5)
   root.position.set(0,.012,0);shade.position.set(0,.012,0)
   for(const hand of hands){
    hand.parent.scale.y=hand.scale.y=1
    hand.position.y=c.data.joints.wrist[1]
   }
   c.pose(t,'idle',0,(m,arms)=>{
    m.air=happy?.99*hop:0
    m.rise=happy?-.12*(1-hop):mad?.11*beat:-.24*weight
    m.lean=happy?-.09:mad?.14:.21*weight
    m.nod=happy?-.1*hop:mad?.13+.12*beat:.34*weight
    m.roll=happy?.14*beat:mad?.04*beat:-.22*weight
    m.flop=happy?.33*beat:mad?.24*beat:-.48*weight
    m.look=mad?.21*beat:.1*Math.sin(5*r)
    m.tilt=happy?.15*Math.sin(6*r):0
    m.flap=happy?.93*hop:0
    for(const a of arms){
     a.open=happy?2.21+.43*beat:mad?.94+.21*a.s*beat:.18
     a.forward=happy?.19:mad?1.25+.58*a.s*beat:.36
     a.lift=mad?.59*Math.max(0,a.s*beat):0
     a.kick=happy?.25*a.s*hop:0
    }
   })
   c.eyes.forEach((eye,i)=>{
    eye.scale.y=happy?.61:mad?.68:.86
    const s=Math.sign(eye.position.x)
    const brow=c.brows[i]
    brow.visible=!happy
    brow.rotation.z=s*(mad?.55:-.42)
    brow.position.copy(eye.position)
    brow.position.y+=.17;brow.position.z+=.103
   })
   return
  }
  c.brows.forEach(o=>o.visible=false)

  root.rotation.y=1.39
  c.pose(t,'idle',0,(m,arms)=>{
   m.twist=.34*swing;m.shift=.17*swing;m.lean=.12+.04*Math.cos(t*2)
   m.nod=lobby?-.12:.24-.21*smooth(u,.62,.98)
   m.look=(lobby?-.68:.13)+.48*smooth(u,.62,1.13)-m.twist*.4
   m.flop+=.23*swing
   arms.forEach(a=>a.step=.11)
  })
  // Solve both shoulders to separate points along the same rigid grip.
  hands.forEach((hand,i)=>{
   const arm=hand.parent
   v.set(0,-(i?.62:.37),0)
   shaft.localToWorld(v);arm.parent.worldToLocal(v);v.sub(arm.position)
   const reach=-hand.position.y+(id===3?.056:.18)
   arm.scale.y=v.length()/reach
   arm.quaternion.setFromUnitVectors(down,v.normalize())
   hand.scale.y=1/arm.scale.y
   hand.position.y=-(reach-(id===3?.056:.18)/arm.scale.y)
  })
 }
}
