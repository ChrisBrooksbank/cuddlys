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
