import * as T from 'three'
import {createPlush} from './plush.js'
import rig from './monty.json'

export const data={
  seated:true,id:'perogi',name:'Perogi',species:'Kraków Dragon',
  measurements:{unit:'m',height:.26},
  personality:{bio:'Perogi is 26 cm tall. Watch him flap his wings and fly, or breathe a stream of golden fire.'},
  joints:{
    pelvis:[0,.89,0],neck:[0,1.12,.15],hip:[.58,0,-.21],ankle:[0,0,0],
    shoulder:[.68,.89,.11],wrist:[0,-.72,0],ear:[.97,1.13,0]
  },
  clips:{
    fire:{seconds:3.5},fly:{seconds:5.4},idle:{seconds:3.6,loop:true},wave:{seconds:2.6},jump:{seconds:2.1},spin:{seconds:3},
    dance:{...rig.clips.dance,phrases:['wing beats','tail swings','glide','hops','twirl and bow']}
  },
  pile:{seed:260,density:3500,length:.043},
  radii:{
    belly:[.85,1,.79],head:[1.14,1.06,1],muzzle:[.72,.58,.67],
    arm:[.247,.45,.25],leg:[.36,.63,.38],foot:[.29,.285,.39]
  }
}

const purple='#9b63b0',pink='#ffaabb',blush='#ffcccd',ivory='#fff8eb'

// Wrap the embroidered lettering around the curved tummy panel.
function lettering(){
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=144
  const ctx=canvas.getContext('2d')
  ctx.font='bold 126px Arial'
  ctx.textAlign='center'
  ctx.fillStyle='#211527'
  ctx.fillText('Kraków',256,117,494)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const patch=new T.PlaneGeometry(1.04,.3,32,8)
  const pos=patch.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i)
    pos.setXYZ(i,x,y,.32*Math.sqrt(1-(x/.66)**2-(y/.84)**2)+.038)
  }
  patch.computeVertexNormals()
  return new T.Mesh(patch,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
}

export function createPerogi(quality=1){
  const toy=createPlush(data,quality,({oval,group,add,suede,turn,pelvis,neck})=>{
    const {joints:j,radii:r,pile:{length:L}}=data
    const mesh=(parent,geo,color,p)=>add(parent,new T.Mesh(geo,suede(color)),p)
    function cord(parent,points,width,color){
      const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
      return mesh(parent,new T.TubeGeometry(path,32,width,8),color,[0,0,0])
    }
    function spike(parent,p,w,h,color){
      const profile=[[0,-.09],[.86,-.06],[1,.1],[.83,.45],[.46,.86],[.2,.98],[0,1]]
      return mesh(parent,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(w*x,h*y)),24),color,p)
    }
    oval(pelvis,[0,.18,0],r.belly,purple,L)
    const bib=oval(pelvis,[0,.29,.58],[.66,.84,.32],blush,.034)
    add(bib,lettering(),[0,0,0])
    oval(neck,[0,.89,0],r.head,purple,L)
    oval(neck,[0,.6,1.04],r.muzzle,purple,L)
    for(const [y,z,w,h] of [[1.58,.64,.205,.54],[1.85,0,.24,.59],[1.62,-.62,.19,.47]]){
      spike(neck,[0,y,z],w,h,pink).rotation.x=-.22
    }
    cord(neck,[[.14,1.87,-.29],[.31,1.82,-.58],[.48,1.42,-.84],[.27,1.39,-.92],[.14,1.87,-.29]],.026,'#703b89')

    const tail=group(pelvis,'tailPivot',[0,-.28,-.38])
    const profile=[[0,0],[.56,.04],[.525,.42],[.4,.86],[.32,1.46],[.25,1.91],[.16,2.1],[0,2.2]]
    const tube=mesh(tail,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),40),purple,[0,0,0])
    tube.rotation.x=-1.73
    for(let i=0;i<7;i++){
      spike(tail,[0,.36-i*.065,-.69-i*.205],.106-i*.007,.18-i*.012,blush).rotation.x=-.38
    }
    const outline=new T.Shape()
    outline.moveTo(0,0)
    outline.quadraticCurveTo(.53,.33,.87,.84)
    outline.quadraticCurveTo(.97,1,1.04,.79)
    outline.quadraticCurveTo(1.2,.29,1.59,-.04)
    outline.quadraticCurveTo(1.12,-.76,.05,-.45)
    outline.closePath()
    const panel=new T.ExtrudeGeometry(outline,{depth:.065,bevelThickness:.05,bevelSize:.05,bevelSegments:4})
    return [-1,1].map(s=>{
      const joint=(parent,key)=>group(parent,(s<0?'right_':'left_')+key,j[key].map((v,i)=>i?v:v*s))
      const wing=group(pelvis,'wing',[s*.055,.81,-.69])
      wing.scale.x=s
      mesh(wing,panel,purple,[0,0,-.09])
      mesh(wing,panel,pink,[0,0,0])
      for(const x of [.68,1.21]){
        cord(wing,[[.96,.8,.12],[.87+x*.1,.23,.12],[x,-.44,.12]],.014,'#df91ab')
        cord(wing,[[.96,.8,-.14],[.87+x*.1,.23,-.14],[x,-.44,-.14]],.012,'#784d89')
      }
      const ear=joint(neck,'ear')
      oval(ear,[s*.29,.13,0],[.425,.249,.149],purple,L,s*.46)
      spike(ear,[s*.48,.12,0],.21,.46,purple).rotation.z=-s*.18
      const eye=group(neck,'eye',[s*.68,.99,.78])
      eye.rotation.y=s*.63
      oval(eye,[0,0,0],[.297,.484,.092],ivory,.015)
      oval(eye,[0,.006,.019],[.268,.451,.087],'#e1d5cd',.01)
      oval(eye,[-s*.024,-.042,.069],[.21,.313,.062],pink,.01)
      oval(eye,[-s*.024,-.106,.089],[.192,.283,.061],'#19121d',.01)
      oval(eye,[-.06,-.01,.146],[.045,.09,.012],ivory,.01)
      oval(eye,[.047,-.28,.137],[.019,.041,.009],ivory,.01)
      oval(neck,[s*.47,.745,1.618],[.061,.1,.034],pink,.012,-s*.51).rotation.y=s*.55
      spike(neck,[s*.47,.29,1.29],.115,.33,ivory).rotation.z=s*2.68
      const arm=joint(pelvis,'shoulder')
      oval(arm,[0,-.32,0],r.arm,purple,L)
      const wrist=joint(arm,'wrist')
      oval(wrist,[0,-.056,0],[.25,.25,.25],purple,L)
      const leg=joint(pelvis,'hip')
      oval(leg,[0,-.43,0],r.leg,purple,L)
      const foot=joint(turn,'ankle')
      oval(foot,[0,0,.39],r.foot,pink,L)
      for(const x of [-.24,.24])oval(foot,[x,-.04,.296],[.207,.223,.324],pink,L)
      return {s,arm,wrist,leg,foot,eye,ear,wing}
    })
  })
  // Add the plume after calibration so the flame never affects the toy's height.
  const mouth=new T.Group()
  toy.root.getObjectByName('neck').add(mouth)
  mouth.position.set(0,.24,1.39)
  const geometry=new T.SphereGeometry(1,12,8)
  const colors=[0xff5423,0xff9921,0xffdc39,0xfff9ac].map(color=>new T.MeshBasicMaterial({color}))
  for(let i=0;i<60;i++)mouth.add(new T.Mesh(geometry,colors[i%4]))
  mouth.visible=false
  const pose=toy.pose
  toy.pose=(t,action,p,choreography)=>{
    const result=pose(t,action,p,choreography)
    mouth.visible=action==='fire'&&p>.22&&p<.84
    if(mouth.visible){
      mouth.children.forEach((spark,i)=>{
        const age=((p-.22)*5+i/60)%1
        spark.visible=p-age/5>.22&&p-age/5<.64
        const ember=i%5===0
        const radius=ember?.047:(.095+.37*Math.sin(Math.PI*age))*(1-.15*(i%4))
        const spread=age*(ember?1.17:.4)
        spark.position.set(spread*Math.sin(i*7),spread*Math.cos(i*7)+.54*age**2,4.28*age)
        spark.scale.set(radius,radius,radius*1.92).multiplyScalar(1-age**5)
      })
    }
    return result
  }
  return toy
}
