import * as T from 'three'
import {createPlush} from './plush.js'
import rig from './monty.json'

export const data={
  id:'george',name:'George',species:'Monkey',
  measurements:{unit:'m',height:.36},
  personality:{bio:'George is 36 cm tall. Give him a wave to see his little thumbs, then spin him around to spot his long, curly tail.'},
  joints:{
    pelvis:[0,1.52,0],neck:[0,1.58,.08],hip:[.455,0,0],ankle:[0,0,0],
    shoulder:[.68,1.19,0],wrist:[0,-1.12,0],ear:[.582,.69,0]
  },
  clips:{
    idle:{seconds:2.4,loop:true}, wave:{seconds:2.45}, jump:{seconds:1.65}, spin:{seconds:2.35},
    dance:{...rig.clips.dance,phrases:["high knees","vine swings","windmills","star jumps","spin and freeze"]}
  },
  pile:{seed:736,density:4200,length:.059},
  radii:{
    belly:[.826,1.015,.665],head:[.657,.765,.629],muzzle:[.366,.361,.337],
    arm:[.27,.718,.296],leg:[.396,.79,.415],foot:[.316,.303,.491]
  }
}

export function createGeorge(quality=1){
  return createPlush(data,quality,({oval,group,add,suede,turn,pelvis,neck})=>{
    const {joints:j,radii:r,pile:{length:L}}=data
    const coat='#b87d58',sand='#deb998'
    oval(pelvis,[0,.654,0],r.belly,coat,L)
    oval(neck,[0,.65,0],r.head,coat,.044)
    oval(neck,[0,.859,.444],[.466,.423,.21],sand,.033)
    oval(neck,[0,.508,.627],r.muzzle,sand,.034)

    const tail=new T.CatmullRomCurve3([
      [0,.105,-.432],[-.135,-.197,-.74],[-.535,-.645,-.856],
      [-.946,-1.041,-.735],[-1.23,-1.099,-.547],[-1.37,-.915,-.417]
    ].map(p=>new T.Vector3(...p)))
    const pivot=group(pelvis,'tailPivot',tail.getPoint(0).toArray())
    const tailRoot=group(pivot,'tail',tail.getPoint(0).negate().toArray())
    add(tailRoot,new T.Mesh(new T.TubeGeometry(tail,48,.121,20),suede(sand)),[0,0,0])
    oval(tailRoot,tail.getPoint(1).toArray(),[.121,.121,.121],sand,.02)

    return [-1,1].map(s=>{
      const joint=(parent,key)=>group(parent,(s<0?'right_':'left_')+key,j[key].map((v,i)=>i?v:v*s))
      const ear=joint(neck,'ear')
      oval(ear,[s*.071,0,0],[.211,.281,.161],sand,.042)
      oval(ear,[s*.067,0,.109],[.128,.18,.061],'#c3997a',.033)
      const eye=oval(neck,[s*.212,.876,.638],[.081,.091,.067],'#150f10')
      oval(eye,[-.024,.033,.061],[.014,.014,.009],'#ffffff')
      oval(neck,[s*.051,.727,.919],[.015,.076,.015],'#36241f',.01,-s*.765).rotation.x=-.57
      const arm=joint(pelvis,'shoulder')
      oval(arm,[0,-.502,0],r.arm,coat,L)
      const wrist=joint(arm,'wrist')
      oval(wrist,[0,-.19,0],[.216,.351,.236],sand,.018)
      oval(wrist,[-s*.147,-.165,.127],[.123,.195,.122],sand,.018,-s*.29)
      const leg=joint(pelvis,'hip')
      oval(leg,[0,-.355,0],r.leg,coat,L)
      const foot=joint(turn,'ankle')
      oval(foot,[0,0,.102],r.foot,sand,.018)
      return {s,arm,wrist,leg,foot,eye,ear}
    })
  })
}
