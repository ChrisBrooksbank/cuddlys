import * as T from 'three'
import {awards} from './club.js'
export function dress(neck,id,index=Number(localStorage['wear.'+id])){
 neck.getObjectByName('costume')?.removeFromParent()
 if(!awards[index]?.[2]||!localStorage['badge.'+awards[index][0]])return
 const group=new T.Group()
 group.name='costume'
 neck.add(group)
 const [x,y,z,top]={monty:[.407,.846,.97,1.44],hamish:[.626,.75,.98,1.44],george:[.212,.876,.78,1.31],perogi:[.68,.99,1.14,1.86]}[id]
 function part(geo,color,x,y,z){
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.38}))
  group.add(mesh);mesh.position.set(x,y,z);return mesh
 }
 const ball=(c,x,y,z,r)=>part(new T.SphereGeometry(r,24,12),c,x,y,z)
 const gold=0xffbd32
 if(index===0||index===2){
  const rim=index?0x311c36:gold,r=Math.min(.35,x*.87)
  part(new T.BoxGeometry(2*x,.067,.06),rim,0,y,z)
  for(const s of [-1,1]){
   part(new T.TorusGeometry(r,.043,8,32),rim,s*x,y,z).scale.y=.84
   ball(index?0x231e43:0x17628a,s*x,y,z,r).scale.set(1,.84,.29)
   ball(0xd4fbff,s*x-r*.29,y+r*.29,z+r*.26,r*.13)
   part(new T.BoxGeometry(.08,.09,.63),rim,s*(x+r),y,z-.3)
  }
 }else if(index===1){
  group.position.y=top;group.rotation.z=.17
  ball(0x194540,0,0,0,.58).scale.y=.27
  const cap=ball(0xc92938,0,.18,0,.72)
  cap.scale.y=.33
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,128,128)
  for(const [color,w,p] of [['#183839',34,12],['#ffe794',4,62]]){
   ctx.fillStyle=color;ctx.fillRect(p,0,w,128);ctx.fillRect(0,p,128,w)
  }
  const map=new T.CanvasTexture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(9,4)
  cap.material.map=map;cap.material.color.set(0xffffff)
  ball(gold,0,.46,0,.125)
 }else{
  group.position.set(0,top-.05,.18)
  part(new T.CylinderGeometry(.49,.42,.31,20),gold,0,.13,0)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,x=.44*Math.sin(a),z=.44*Math.cos(a)
   part(new T.ConeGeometry(.18,.39,5),gold,x,.42,z)
   ball(0xffef97,x,.61,z,.052)
   ball(i%2?0x008996:0xef3362,x,.16,z,.079)
  }
 }
}
