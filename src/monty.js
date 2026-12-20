import * as T from 'three'
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js'
import {createPlush} from './plush.js'
import data from './monty.json'
export {data}

// Smoothly join three padded fingers to the palm of the antler.
function antlerGeometry(){
  const n=48, mc=new MarchingCubes(n,new T.MeshStandardMaterial(),false,false,20000)
  const lobes=[[0,0,.61,.34],[-.42,.24,.205,.43],[0,.32,.215,.48],[.43,.25,.225,.5]]
  mc.isolation=0
  for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const X=x*2/n-1,Y=y*2/n-1,Z=z*2/n-1
    let f=-10
    for(const [a,b,w,h] of lobes){
      const d=1-Math.hypot((X-a-Y*.22)/w,(Y-b)/h,Z/.205)
      f=Math.max(d,f)+Math.max(.27-Math.abs(d-f),0)**2/1.08
    }
    mc.field[x+n*(y+n*z)]=f
  }
  mc.update()
  const geo=new T.BufferGeometry()
  for(const k of ['position','normal'])geo.setAttribute(k,new T.BufferAttribute(mc.geometry.attributes[k].array.slice(0,mc.count*3),3))
  return geo
}

export function createMonty(quality=1){
  return createPlush(data,quality,buildMonty)
}

function buildMonty({add,group,oval,suede,turn,pelvis,neck}){
  const {colors:c,joints:j,radii:r,pile}=data
  const antlers=antlerGeometry()
  const L=pile.length
  oval(pelvis,[0,.5,0],r.belly,c.coat,L)
  oval(neck,[0,.55,0],r.head,c.coat,L)
  oval(neck,[0,.132,.783],r.muzzle,c.snout,L*.84)
  const sides=[-1,1].map(s=>{
    const side=s<0?'right':'left'
    const joint=(parent,key)=>group(parent,side+'_'+key,j[key].map((v,i)=>i?v:v*s))
    const horn=joint(neck,'antler')
    const ant=add(horn,new T.Mesh(antlers,suede(c.antler)),[s*.28,.17,0])
    ant.scale.set(s*1.1,.89,1.2)
    ant.rotation.z=-s*.37
    const ear=joint(neck,'ear')
    oval(ear,[.23*s,0,0],[.45,.25,.2],c.coat,L*.66,s*.4)
    oval(ear,[.26*s,0,.131],[.32,.153,.09],c.ear,L*.33,s*.4)
    const eye=oval(neck,[s*.407,.846,.78],[.108,.107,.099],c.eye)
    oval(eye,[-.034,.037,.088],[.019,.019,.009],'#ffffff')
    oval(eye,[.038,-.021,.089],[.009,.009,.005],'#ffeec9')
    oval(neck,[s*.39,.347,1.404],[.077,.042,.039],'#59301e',0,s*.44)
    const arm=joint(pelvis,'shoulder')
    oval(arm,[0,-.49,0],r.arm,c.coat,L)
    const wrist=joint(arm,'wrist')
    for(const h of [-1,1])oval(wrist,[.098*h,-.186,0],[.142,.251,.201],c.hoof,L*.2)
    const leg=joint(pelvis,'hip')
    oval(leg,[0,-.376,0],r.leg,c.coat,L)
    const foot=joint(turn,'ankle')
    oval(foot,[0,0,0],r.foot,c.coat,L*.68)
    oval(foot,[0,-.204,.04],[.336,.107,.406],c.sole,L*.18)
    for(const h of [-1,1])oval(foot,[h*.149,-.081,.313],[.201,.205,.222],c.hoof,L*.25)
    return {s,arm,leg,ear,eye,horn,foot,wrist}
  })
  return sides
}
