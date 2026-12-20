import * as T from 'three'
import data from './monty.json'
const {PI,sin,cos}=Math, tau=2*PI
const ease=(a,b,x)=>T.MathUtils.smootherstep(x,a,b)
const windowed=(x,a,b,c,d)=>ease(a,b,x)*(1-ease(c,d,x))
const bump=(x,center,width)=>Math.exp(-(((x-center)/width)**2))
const down=new T.Vector3(0,-1,0)

// Work in character space. The feet have independent targets so they can stay
// planted while the soft leg stretches and the hips travel over the support foot.
export function animator({turn,pelvis,neck,sides}){
 const hip=new T.Vector3(),direction=new T.Vector3(),inverse=new T.Quaternion()
 const joints=[turn,pelvis,neck,...sides.flatMap(o=>[o.leg,o.foot,o.arm,o.eye,o.ear,o.horn,o.wrist])]
 const previous=joints.map(j=>({p:j.position.clone(),q:j.quaternion.clone(),s:j.scale.clone()}))
 let blendStart=-10,frame=0,previousFrame=0,height=0,previousHeight=0
 function interrupt(t){
   blendStart=t
   previousFrame=frame
   previousHeight=height
   joints.forEach((j,i)=>{
     previous[i].p.copy(j.position)
     previous[i].q.copy(j.quaternion)
     previous[i].s.copy(j.scale)
   })
 }
 function pose(t,action='idle',p=0){
   const breath=t*tau/data.clips.idle.seconds
   const still=1-windowed(p,0,.11,.9,1)*(action==='idle'?0:1)
   let pivot=0
   let shift=.021*sin(breath*.5)*still, rise=.012*sin(breath), turnAngle=0
   let tilt=0,twist=0,lean=0,nod=0,look=0,roll=0,flop=0,air=0
   let zoom=0
   const arms=sides.map(({s})=>({
     s,open:.45+.035*sin(breath-.5),forward:.18+.046*cos(breath*.62+s),curl:0,
     step:0,lift:0,kick:0,toe:0,yaw:0
   }))
   if(action==='wave'){
     const up=windowed(p,.04,.25,.74,.97)
     const hello=sin(tau*data.clips.wave.cycles*(p-.22)/.56)*windowed(p,.16,.29,.69,.84)
     shift+=.14*up
     tilt=.079*up
     look=-.19*up
     roll=.085*up
     nod=.1*bump(p,.22,.08)-.065*up+.08*bump(p,.81,.08)
     arms[0].open+=1.63*up+.289*hello
     arms[0].forward+=.215*up
     arms[0].curl=.32*hello
     arms[1].open+=.14*up
     flop=.08*hello
     zoom=.45*up
   }
   if(action==='jump'){
     const load=windowed(p,0,.175,.18,.32),land=windowed(p,.646,.755,.76,.97)
     const flight=T.MathUtils.clamp((p-.31)/.35,0,1)
     air=4*flight*(1-flight)*data.clips.jump.height
     const reach=windowed(p,.15,.395,.49,.79)
     rise+=air-.247*load-.219*land+.033*bump(p,.91,.052)
     lean=.16*(load+land)-.066*reach
     nod=.115*(load+land)-.186*reach
     flop=.34*(bump(p,.32,.077)-bump(p,.64,.096))+.18*sin(34*p)*land
     for(const a of arms){
       a.open+=1.39*reach-.17*load+.21*land
       a.forward+=.36*reach-.54*load
       a.kick=a.s*.35*air
       a.lift=.16*air
       a.toe=(.3+a.s*.26)*air
     }
     zoom=windowed(p,.045,.42,.54,.93)
   }
   if(action==='spin'){
     const turnProgress=ease(.145,.84,p)
     const wind=windowed(p,0,.16,.17,.395)
     const settle=windowed(p,.65,.84,.85,1)
     const wide=windowed(p,.05,.31,.7,.96)
     turnAngle=tau*data.clips.spin.turns*turnProgress
     pivot=data.joints.hip[0]*wide
     twist=-.51*wind+.244*settle
     look=-.34*wind+.35*wide*cos(tau*turnProgress)-.224*settle
     shift-=.23*wide
     rise+=.054*wide-.124*(wind+settle)
     tilt=.095*wide*sin(tau*turnProgress)
     for(const a of arms){
       a.open+=1.06*wide+.17*wind
       a.forward+=a.s*(.48*wind-.33*wide+.36*settle)
       a.lift=.19*wide*(a.s===1?1:0)
       a.kick=-a.lift
       a.toe=a.lift*1.9
     }
     flop=.16*wide
     zoom=.44*wide
   }
   if(action==='dance'){
     const b=p*data.clips.dance.beats
     const groove=windowed(b,0,1,37,39.8)
     const rock=windowed(b,0,1,7,9)
     const disco=windowed(b,7,9,15,17)
     const kicks=windowed(b,15,17,23,25)
     const shuffle=windowed(b,23,25,30,32)
     const finale=windowed(b,31,33,36,37.7)
     const bow=windowed(b,37,38.25,38.45,40)
     const side=sin(PI*(b-.18)),slow=sin(.5*PI*(b-.24)),pulse=cos(tau*b)
     const step=side*(rock+kicks+finale)+slow*(disco+shuffle)
     shift+=.22*step
     rise+=groove*(-.076-.084*pulse)-.126*bow
     tilt=-.098*step
     lean=.073*groove+.26*bow-.086*disco
     twist=.29*slow*(rock+disco)+.32*side*shuffle-.19*side*kicks
     nod=.092*cos(tau*(b-.12))*groove+.29*bow-.115*disco
     look=.22*sin(PI*(b-.04))*rock-.28*slow*disco+.29*side*(shuffle+kicks)
     roll=-.105*slow*disco+.077*cos(PI*b)*rock
     flop=.14*cos(tau*(b-.19))*groove
     turnAngle=tau*ease(31.8,35.75,b)
     air=.38*windowed(b,35.8,36.47,36.47,37.1)
     rise+=air
     for(const a of arms){
       const s=a.s
       const tap=Math.max(0,-s*side)**2
       const point=(1+s*slow)/2
       const slide=Math.max(0,-s*slow)**2
       a.step=.24*rock*tap+.27*shuffle*slide+.12*disco*slide
       a.lift=tap*(.15*rock+.335*kicks+.12*finale)+slide*(.135*shuffle+.095*disco)
       a.kick=.49*kicks*tap+.21*s*side*shuffle+.09*rock*tap
       a.toe=-.59*kicks*tap+.18*shuffle*slide
       a.yaw=s*(.31*rock*tap+.28*slide*shuffle)
       a.open+=rock*(.4+.32*s*side)+disco*(.12+1.61*point)
         +kicks*(.73+.19*s*side)+shuffle*(.55+.38*s*side)+finale*(1+.21*pulse)+.33*bow+.86*air
       a.forward+=rock*(.4-.52*s*side)+disco*(.6-.4*point)
         +kicks*(.24+.67*s*side)+shuffle*(.35-.79*s*side)+.23*bow
       a.curl=.25*sin(tau*b+s)*groove
     }
     zoom=.83*windowed(b,0,2,37,40)
   }
   turn.rotation.y=turnAngle
   // Keep the supporting foot close to the centre during the wind-up and spin.
   turn.position.x=pivot*cos(turnAngle)
   turn.position.z=-pivot*sin(turnAngle)
   pelvis.position.set(shift,data.joints.pelvis[1]+rise,0)
   pelvis.rotation.set(lean,twist,tilt,'YXZ')
   inverse.copy(pelvis.quaternion).invert()
   neck.position.y=data.joints.neck[1]+.028*sin(breath-.37)
   neck.rotation.set(-.08+.033*cos(breath)+nod,.122*sin(breath*.5)*still+look,.045*cos(breath)*still+roll)
   sides.forEach(({arm,leg,foot,ear,eye,horn,wrist,s},i)=>{
     const a=arms[i]
     arm.rotation.set(-a.forward,0,s*a.open,'ZXY')
     wrist.rotation.z=s*a.curl
     foot.position.set(s*(data.joints.hip[0]+a.step),.32+air+a.lift,.09+a.kick)
     foot.rotation.set(a.toe,s*.068+a.yaw,0)
     hip.copy(leg.position).applyQuaternion(pelvis.quaternion).add(pelvis.position)
     direction.copy(foot.position).sub(hip).applyQuaternion(inverse)
     const stretch=direction.length()/.95
     leg.scale.set(1/Math.sqrt(stretch),stretch,1/Math.sqrt(stretch))
     leg.quaternion.setFromUnitVectors(down,direction.normalize())
     ear.rotation.z=s*(.058*sin(breath)+flop+.09*bump((t+s*.12)%6,3,.1))
     horn.rotation.z=s*.28*flop
     eye.scale.y=1-.94*bump(t%4.3,3.8,.078)
   })
   const blend=ease(0,.31,t-blendStart)
   if(blend<1)joints.forEach((j,i)=>{
     j.position.lerp(previous[i].p,1-blend)
     j.quaternion.slerp(previous[i].q,1-blend)
     j.scale.lerp(previous[i].s,1-blend)
   })
   frame=T.MathUtils.lerp(previousFrame,zoom,blend)
   height=T.MathUtils.lerp(previousHeight,air,blend)
   return {frame,height}
 }
 return {pose,interrupt}
}
