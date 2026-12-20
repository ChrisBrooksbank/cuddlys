import * as T from 'three'
import {createPlush} from './plush.js'
import rig from './monty.json'

export const data={
  seated:true,id:'hamish',name:'Hamish',species:'Cow',
  measurements:{unit:'m',height:.19},
  personality:{bio:'Hamish is 19 cm tall. Look for his golden ribbon and little bell, then try a spin to see his tufted tail.'},
  joints:{
    pelvis:[0,1.01,0],neck:[0,1.65,.61],hip:[.68,0,-.3],ankle:[0,0,0],
    shoulder:[.46,.91,.82],wrist:[0,-1.37,0],ear:[.78,.55,-.11]
  },
  clips:{
    idle:{seconds:4.7,loop:true}, wave:{seconds:2.8}, jump:{seconds:1.75}, spin:{seconds:3},
    dance:{...rig.clips.dance,phrases:["sway","hoof claps","bell shakes","bounces","curtsy"]}
  },
  pile:{seed:314,density:4400,length:.053},
  radii:{
    belly:[.91,1.58,1.02],head:[.89,.82,.88],muzzle:[.63,.51,.62],
    arm:[.29,.86,.32],leg:[.46,.79,.69],foot:[.37,.31,.56]
  }
}

function accessories(neck,add,group,suede){
  const gold=new T.MeshStandardMaterial({color:0xe8bf55,metalness:.53,roughness:.38})
  const brass=new T.MeshStandardMaterial({color:0xad7846,metalness:.66,roughness:.4})
  const mesh=(geo,mat,pos)=>add(neck,new T.Mesh(geo,mat),pos)
  const ribbon=mesh(new T.CylinderGeometry(.729,.725,.155,96),gold,[0,-.105,-.11])
  ribbon.rotation.x=.29
  for(const y of [-.076,.076]){
    const edge=add(ribbon,new T.Mesh(new T.TorusGeometry(.728,.012,6,80),gold),[0,y,0])
    edge.rotation.x=Math.PI/2
  }
  for(const s of [-1,1]){
    const loop=mesh(new T.TorusGeometry(.094,.029,8,24),gold,[s*.105,-.305,.668])
    loop.scale.y=.67
    loop.rotation.z=s*.42
  }
  mesh(new T.TorusGeometry(.067,.019,10,24),brass,[0,-.393,.706]).rotation.y=.66
  const profile=[[.18,0],[.19,.025],[.155,.06],[.128,.23],[.1,.28],[0,.295]]
  const bell=group(neck,'bellPivot',[0,-.393,.706])
  add(bell,new T.Mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40),brass),[0,-.348,.073])
  add(bell,new T.Mesh(new T.SphereGeometry(.047,16,12),brass),[0,-.344,.073])
  return [-1,1].map(s=>{
    const path=new T.CatmullRomCurve3([[0,0,0],[.31,.09,-.04],[.65,.26,-.1],[.9,.48,-.16]].map(([x,y,z])=>new T.Vector3(s*x,y,z)))
    const geo=new T.TubeGeometry(path,36,1,24)
    const {position}=geo.attributes
    for(let i=0;i<=36;i++){
      const t=i/36,center=path.getPointAt(t)
      const radius=(.166-.087*t)*Math.sqrt(1-t**16)
      for(let k=0;k<=24;k++){
        const n=i*25+k
        const v=new T.Vector3().fromBufferAttribute(position,n).lerp(center,1-radius)
        position.setXYZ(n,v.x,v.y,v.z)
      }
    }
    geo.computeVertexNormals()
    geo.clearGroups()
    for(let i=0;i<36;i++)geo.addGroup(i*144,144,i>28?1:0)
    const joint=group(neck,s<0?"right_horn":"left_horn",[s*.63,.96,-.16])
    add(joint,new T.Mesh(geo,[suede('#b19982'),suede('#634539')]),[0,0,0])
    return joint
  })
}

export function createHamish(quality=1){
  return createPlush(data,quality,({oval,group,add,suede,turn,pelvis,neck})=>{
    const {joints:j,radii:r,pile:{length:L}}=data
    const coat='#966441',tuft='#b07137'
    oval(pelvis,[0,.57,.04],r.belly,coat,L).rotation.x=.31
    oval(pelvis,[0,1.47,.42],[.71,.89,.71],coat,L).rotation.x=.36
    oval(neck,[0,.55,0],r.head,coat,L)
    oval(neck,[0,.39,.74],r.muzzle,coat,L)
    oval(neck,[0,.41,1.15],[.596,.426,.294],'#805338',.022)
    const nose=new T.PlaneGeometry(.56,.49,16,16)
    const {position}=nose.attributes
    for(let i=0;i<position.count;i++){
      const y=position.getY(i),x=position.getX(i)*(.9+.42*y)
      position.setXYZ(i,x,y,.302*Math.sqrt(1-(x/.596)**2-((y+.065)/.426)**2))
    }
    nose.computeVertexNormals()
    add(neck,new T.Mesh(nose,suede('#563627')),[0,.475,1.15])
    const horns=accessories(neck,add,group,suede)
    oval(pelvis,[0,-.65,-1.27],[.144,.16,.79],coat,L).rotation.x=-.24
    for(let i=-2;i<=2;i++){
      const hair=oval(pelvis,[i*.047,-.84,-2.04],[.075,.081,.29+.03*Math.sin(i)],tuft,.081)
      hair.rotation.y=-.14*i
    }
    for(let i=-2;i<=2;i++){
      const curl=oval(neck,[i*.116,1.334-.029*i*i,.22],[.107,.124,.377],tuft,.067,-.3)
      curl.rotation.x=.31+.09*Math.sin(i*2)
      curl.rotation.y=-.32
    }
    return [-1,1].map(s=>{
      const joint=(parent,key)=>group(parent,(s<0?'right_':'left_')+key,j[key].map((v,i)=>i?v:v*s))
      const horn=horns[s<0?0:1]
      const ear=joint(neck,'ear')
      oval(ear,[.245*s,0,0],[.39,.269,.178],coat,L,s*.52)
      oval(ear,[.26*s,0,.114],[.266,.153,.084],'#633d29',.035,s*.36)
      const eye=oval(neck,[.626*s,.75,.632],[.095,.11,.09],'#100d09')
      oval(eye,[-.028,.04,.082],[.016,.016,.008],'#ffffff')
      const arm=joint(pelvis,'shoulder')
      oval(arm,[0,-.805,0],r.arm,coat,L)
      const wrist=joint(arm,'wrist')
      oval(wrist,[0,-.201,0],[.313,.359,.343],coat,L)
      const leg=joint(pelvis,'hip')
      oval(leg,[0,-.221,0],r.leg,coat,L)
      const foot=joint(turn,'ankle')
      oval(foot,[0,0,0],r.foot,coat,L)
      return {s,arm,wrist,leg,foot,eye,horn,ear}
    })
  })
}
