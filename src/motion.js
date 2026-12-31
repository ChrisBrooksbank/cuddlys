import * as T from 'three'
const {PI,sin,cos}=Math, tau=2*PI
const ease=(a,b,x)=>T.MathUtils.smootherstep(x,a,b)
const windowed=(x,a,b,c,d)=>ease(a,b,x)*(1-ease(c,d,x))
const bump=(x,center,width)=>Math.exp(-(((x-center)/width)**2))
const down=new T.Vector3(0,-1,0)

// Work in character space. The feet have independent targets so they can stay
// planted while the soft leg stretches and the hips travel over the support foot.
export function animator({data,turn,pelvis,neck,sides}){
 const perform={monty,hamish,george,perogi}[data.id]
 const tail=pelvis.getObjectByName('tailPivot'),bell=neck.getObjectByName('bellPivot')
 const hip=new T.Vector3(),direction=new T.Vector3(),inverse=new T.Quaternion()
 const joints=[turn,pelvis,neck,...[tail,bell].filter(Boolean),...sides.flatMap(o=>[o.leg,o.foot,o.arm,o.eye,o.ear,o.horn,o.wrist,o.wing].filter(Boolean))]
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
 function pose(t,action='idle',p=0,choreography){
   const breath=t*tau/data.clips.idle.seconds
   const still=1-windowed(p,0,.11,.9,1)*(action==='idle'?0:1)
   let shift=.021*sin(breath*.5)*still, rise=.012*sin(breath)
   const arms=sides.map(({s})=>({
     s,open:(data.seated ? -.044 : .45)+.035*sin(breath-.5),forward:.18+.046*cos(breath*.62+s),curl:0,
     step:0,lift:0,kick:0,toe:0,yaw:0
   }))
   const motion=perform({data,action,p,breath,still,arms})
   // Sport poses share the same foot placement and leg solver as the character clips.
   choreography?.(motion,arms)
   shift+=motion.shift
   rise+=motion.rise+motion.air
   const {pivot,turnAngle,tilt,twist,lean,nod,look,roll,flop,air,zoom}=motion
   if(tail)tail.rotation.set(0,motion.swing,-(motion.liftTail??0))
   if(bell)bell.rotation.z=motion.swing
   turn.rotation.y=turnAngle
   // Keep the supporting foot close to the centre during the wind-up and spin.
   turn.position.x=pivot*cos(turnAngle)
   turn.position.z=-pivot*sin(turnAngle)
   pelvis.position.set(shift,data.joints.pelvis[1]+rise,0)
   pelvis.rotation.set(lean,twist,tilt,'YXZ')
   inverse.copy(pelvis.quaternion).invert()
   neck.position.y=data.joints.neck[1]+.028*sin(breath-.37)
   neck.rotation.set(-.08+.033*cos(breath)+nod,.122*sin(breath*.5)*still+look,.045*cos(breath)*still+roll)
   sides.forEach(({arm,leg,foot,ear,eye,horn,wrist,wing,s},i)=>{
     const a=arms[i]
     if(wing)wing.rotation.set(0,s*motion.fold,s*motion.flap)
     arm.rotation.set(-a.forward,0,s*a.open,'ZXY')
     wrist.rotation.z=s*a.curl
     foot.position.set(s*(data.joints.hip[0]+a.step),.32+air+a.lift,.09+a.kick)
     foot.rotation.set(a.toe,s*.068+a.yaw,0)
     hip.copy(leg.position).applyQuaternion(pelvis.quaternion).add(pelvis.position)
     direction.copy(foot.position).sub(hip).applyQuaternion(inverse)
     const stretch=data.seated?1:direction.length()/.95
     leg.scale.set(1/Math.sqrt(stretch),stretch,1/Math.sqrt(stretch))
     leg.quaternion.setFromUnitVectors(down,direction.normalize())
     ear.rotation.z=s*(.058*sin(breath)+flop+.09*bump((t+s*.12)%6,3,.1))
     if(horn)horn.rotation.z=s*.28*flop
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

function monty({data,action,p,arms}){
   let pivot=0,shift=0,rise=0,turnAngle=0
   let tilt=0,twist=0,lean=0,nod=0,look=0,roll=0,flop=0,air=0,zoom=0
   if(action==='wave'){
     const up=windowed(p,.04,.25,.74,.97)
     const hello=sin(tau*data.clips.wave.cycles*(p-.22)/.56)*windowed(p,.16,.29,.69,.84)
     shift+=.14*up
     tilt=.079*up
     look=-.19*up
     roll=.085*up
     nod=.1*bump(p,.22,.08)-.065*up+.08*bump(p,.81,.08)
     arms[0].open+=(1.63)*up+.289*hello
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
     rise+=-.247*load-.219*land+.033*bump(p,.91,.052)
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
   return {pivot,shift,rise,turnAngle,tilt,twist,lean,nod,look,roll,flop,air,zoom}
}

// A short flight between two contacts, in seconds, beats or clip progress.
function hop(x,start,end){
  const u=T.MathUtils.clamp((x-start)/(end-start),0,1)
  return 4*u*(1-u)
}

function hamish({action,p,breath,still,arms,data}){
  let shift=0,rise=0,turnAngle=0,tilt=0,twist=0,lean=0,air=0
  let nod=.07*sin(breath)*still,roll=.095*sin(breath*.5)*still,look=0
  let swing=.09*sin(breath-.4)*still,flop=0
  if(action==='wave'){
    const up=windowed(p,.04,.26,.72,.98)
    const pat=cos(4*PI*(p-.25)/.5)*up
    arms[1].open+=1.65*up+.35*pat
    arms[1].forward+=.56*up
    arms[1].curl=.44*pat
    tilt=.14*up
    roll+=.18*up
    nod+=.18*pat
    swing-=.4*up+.19*pat
    flop=.15*pat
  }
  if(action==='jump'){
    air=.53*hop(p,.19,.53)+.27*hop(p,.61,.85)
    const squash=bump(p,.14,.07)+bump(p,.57,.052)+.6*bump(p,.88,.05)
    rise=-.115*squash
    nod+=.25*squash-.31*air
    flop=.38*squash-.52*air
    swing+=.28*sin(5*PI*p)*sin(PI*p)
    for(const a of arms){
      a.open+=1.68*air
      a.forward+=.84*air
    }
  }
  if(action==='spin'){
    const spread=windowed(p,.05,.27,.76,.97)
    turnAngle=-tau*(ease(.07,.49,p)+ease(.51,.93,p))*.5
    tilt=.15*sin(2*turnAngle)*spread
    look=.38*cos(turnAngle)*spread
    swing+=.64*sin(4*PI*p)*spread
    flop=.2*spread
    for(const a of arms)a.open+=1.4*spread
  }
  if(action==='dance'){
    const b=p*data.clips.dance.beats
    const sway=windowed(b,0,1,7,9),clap=windowed(b,7,9,15,17)
    const shake=windowed(b,15,17,23,25),bounce=windowed(b,23,25,31,33)
    const finish=windowed(b,31,33,36,38),dip=windowed(b,36,38,38.5,40)
    const side=sin(PI*b/2),pulse=cos(tau*b),quick=sin(PI*b)
    const rock=side*(sway+finish)+quick*shake
    shift=.13*rock
    tilt=-.26*rock
    roll+=-.14*side*sway+.23*quick*shake
    twist=.43*quick*shake
    look=.39*side*(sway+clap)-.26*quick*shake
    nod+=.19*pulse*(clap+bounce)+.36*dip
    swing+=.74*sin(PI*b-.65)*shake+.5*sin(PI*b/2-.6)*(sway+finish)
    flop=.22*pulse*(bounce+clap)+.29*quick*shake
    air=.36*hop(b%2,.18,1.72)*bounce
    rise=-.09*dip-.07*pulse*clap
    lean=.22*dip
    for(const a of arms){
      a.open+=(.68+.59*a.s*side)*sway+(.47-.55*pulse)*clap+
        .89*shake+(.86+.69*a.s*quick)*bounce+1.77*finish+.54*dip
      a.forward+=.68*clap+.31*bounce+.21*dip
      a.curl=-.24*pulse*clap+.33*quick*finish
    }
  }
  return {pivot:0,shift,rise,turnAngle,tilt,twist,lean,nod,look,roll,flop,air,zoom:0,swing}
}

function george({action,p,breath,still,arms,data}){
  let shift=.07*sin(breath)*still,rise=0,turnAngle=0,tilt=0,twist=0,lean=0,air=0
  let nod=0,roll=.13*sin(breath)*still,look=.16*sin(breath*.5)*still
  let swing=.41*sin(breath)*still,liftTail=.12*(1-cos(breath))*still,flop=0
  if(action==='wave'){
    const up=windowed(p,.01,.21,.79,.99)
    const wave=sin(8*PI*p)*up
    for(const a of arms){
      a.open+=1.56*up+.48*a.s*wave
      a.curl=.54*a.s*wave
      a.forward+=.28*up
    }
    tilt=.14*wave
    roll+=.22*wave
    swing+=.66*wave
    rise=.07*up*cos(8*PI*p)
  }
  if(action==='jump'){
    const crouch=windowed(p,0,.15,.18,.3)+windowed(p,.71,.8,.81,1)
    air=1.32*hop(p,.27,.75)
    rise=-.28*crouch
    lean=.27*crouch
    roll+=.17*air
    liftTail+=.54*crouch+.42*air
    for(const a of arms){
      a.open+=1.32*air
      a.forward-=.62*crouch
      a.step=.49*air
      a.lift=.21*air
      a.toe=.42*air
    }
  }
  if(action==='spin'){
    const tuck=windowed(p,.06,.31,.63,.89)
    turnAngle=2*tau*ease(.08,.91,p)
    air=.67*hop(p,.3,.69)
    twist=-.48*sin(tau*p)*tuck
    liftTail+=.76*tuck
    swing+=.63*tuck
    arms[0].open+=2.13*tuck
    arms[1].forward+=1.15*tuck
    arms[1].lift=.67*tuck
    arms[1].kick=.55*tuck
    arms[1].toe=-.54*tuck
  }
  if(action==='dance'){
    const b=p*data.clips.dance.beats
    const run=windowed(b,0,.75,7,9),vine=windowed(b,7,9,15,17)
    const mill=windowed(b,15,17,23,25),star=windowed(b,23,25,31,33)
    const spin=windowed(b,31,33,35,36),freeze=windowed(b,35,36,39,40)
    const side=sin(PI*b),slow=sin(PI*b/2),pulse=cos(tau*b)
    const leap=hop(b%2,.28,1.72)*star
    turnAngle=-tau*ease(32,35.5,b)
    shift=.23*side*run+.34*slow*vine-.27*freeze
    tilt=-.33*slow*vine+.16*side*run+.27*freeze
    twist=.37*side*(run+mill)
    lean=.18*run+.12*mill
    look=-.45*slow*vine+.42*freeze
    nod=.13*pulse*run-.24*vine+.16*freeze
    roll+=.16*side*mill-.3*freeze
    air=.88*leap+.35*spin
    rise=-.12*pulse*run-.15*(star-leap)
    liftTail+=.38*(run+vine+star+spin)+.52*freeze+.24*mill
    swing+=.72*side*run+.91*slow*(vine+mill)+.63*spin
    flop=.19*pulse*(run+star)
    for(const a of arms){
      const knee=Math.max(0,-a.s*side)*run
      const pose=a.s===1?freeze:0
      a.lift=.59*knee+.31*leap+.53*pose
      a.kick=.59*knee+.45*pose
      a.step=.48*leap+.22*pose
      a.toe=-.57*knee+.45*leap
      a.open+=.28*run+(1.36+.84*a.s*slow)*vine+
        (1.02+.91*a.s*side)*mill+1.66*leap+1.04*spin+1.66*freeze-1.38*pose
      a.forward+=.91*a.s*side*run+.35*vine+.91*a.s*cos(PI*b)*mill
      a.curl=.46*a.s*side*(vine+mill)+.34*freeze
    }
  }
  return {pivot:0,shift,rise,turnAngle,tilt,twist,lean,nod,look,roll,flop,air,zoom:0,swing,liftTail}
}

function perogi({action,p,breath,still,arms,data}){
  let shift=0,rise=0,turnAngle=0,tilt=0,twist=0,lean=0,air=0
  let nod=.063*sin(breath)*still,roll=.075*sin(breath/2)*still,look=.13*sin(breath/2)*still
  let swing=.24*sin(breath)*still,fold=.46,flap=-.19+.09*sin(breath),flop=0
  for(const a of arms){
    a.open+=.51
    a.forward+=.39
  }
  if(action==='wave'){
    const up=windowed(p,0,.22,.74,1),wave=up*sin(6*PI*p)
    arms[0].open+=1.68*up+.36*wave
    arms[0].curl=.54*wave
    roll=.21*up
    flap+=.32*wave
    swing+=.56*wave
    tilt=-.13*up
  }
  if(action==='jump'||action==='fly'){
    const fly=action==='fly'
    const spread=windowed(p,0,.2,.78,1)
    const beat=sin(tau*p*(fly?12:5))*spread
    const glide=windowed(p,.12,.32,.68,.9)
    air=fly?glide*(3.65+.18*beat):1.84*hop(p,.19,.8)
    rise=-.14*(bump(p,.12,.058)+bump(p,.88,.058))
    shift=fly?1.35*sin(tau*p)*glide:0
    turnAngle=fly?.94*cos(tau*p)*glide:0
    tilt=fly?-.32*sin(tau*p)*glide:.09*beat
    lean=(fly?.49:.13)*glide
    nod=-lean-.16*spread
    flap+=.44*spread+.69*beat
    fold-=.36*spread
    flop=.16*beat
    swing+=.5*sin(4*PI*p)*spread
    for(const a of arms){
      a.open+=1.03*spread
      a.forward+=.48*glide
      a.toe=.48*glide
      a.kick=-.41*glide
    }
  }
  if(action==='fire'){
    const ready=windowed(p,0,.22,.81,1)
    const puff=windowed(p,.19,.31,.71,.83)
    turnAngle=1.02*ready
    shift=-1.12*ready
    lean=-.21*ready+.29*puff
    nod=-.23*ready+.13*puff+.045*sin(8*PI*p)*puff
    flap+=.56*ready
    for(const a of arms)a.open+=.65*ready
  }
  if(action==='spin'){
    const wide=windowed(p,0,.26,.72,1)
    turnAngle=tau*ease(.06,.94,p)
    flap+=wide*(.52+.28*sin(6*PI*p))
    tilt=.22*sin(turnAngle)
    swing-=.68*wide
    air=.5*wide
    for(const a of arms)a.open+=1.14*wide
  }
  if(action==='dance'){
    const b=p*data.clips.dance.beats
    const beat=sin(tau*b),side=sin(PI*b/2)
    const wings=windowed(b,0,1,7,9),wag=windowed(b,7,9,15,17)
    const glide=windowed(b,15,17,23,25),bounce=windowed(b,23,25,31,33)
    const twirl=windowed(b,31,33,35,37),bow=windowed(b,36,38,39,40)
    turnAngle=tau*ease(32,36,b)+.85*side*wag
    shift=side*(.36*wings+1.1*glide)
    tilt=-side*(.2*wings+.4*glide)
    swing+=.84*sin(PI*b)*wag+.46*twirl
    air=glide*(1.9+.23*beat)+bounce*hop(b%2,.15,1.84)+twirl*.66
    flap+=(.5+.61*beat)*(wings+glide+bounce)+.7*twirl
    nod+=.21*beat*wag+.39*bow
    lean=.29*bow
    for(const a of arms)a.open+=wings*(.79+.67*a.s*side)+glide+air*.21+1.24*twirl
  }
  return {pivot:0,shift,rise,turnAngle,tilt,twist,lean,nod,look,roll,flop,air,zoom:0,swing,fold,flap}
}