import * as T from 'three'
import {scoreText} from './rally.js'
import lake from './lake.png'

const pi=Math.PI
function paw(c,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=col
 for(const [dx,dy,a,b,rot] of [[0,.31,.6,.43,0],[-.66,-.14,.19,.29,-.6],[.66,-.14,.19,.29,.6],[-.25,-.5,.2,.31,-.22],[.25,-.5,.2,.31,.22]]){
   c.beginPath();c.ellipse(dx,dy,a,b,rot,0,2*pi);c.fill()
 }
 c.restore()
}
function paint(c){
 c.scale(64,64);c.translate(16,16)
 const turf=c.createLinearGradient(0,-14,0,13)
 turf.addColorStop(0,'#77bf48');turf.addColorStop(.54,'#43ad66');turf.addColorStop(1,'#198459')
 c.fillStyle=turf;c.fillRect(-16,-16,32,32)
 for(let i=-16;i<16;i+=2){
   c.fillStyle='#ffe88a18';c.fillRect(i,-16,1,32)
   c.fillStyle='#00584213';c.fillRect(-16,i,32,1)
 }
 for(let j=0;j<22;j++){
   c.strokeStyle='#103d6010';c.lineWidth=j*.028
   c.strokeRect(-6.18,-8.27,12.36,16.54)
 }
 c.fillStyle='#083f68';c.fillRect(-6.14,-8.24,12.28,16.48)
 c.strokeStyle='#ffe694';c.lineWidth=.046;c.strokeRect(-6.1,-8.2,12.2,16.4)
 c.fillStyle='#135ab5';c.fillRect(-5.9,-8,11.8,16)
 const blue=c.createLinearGradient(-5,-8,5,8)
 blue.addColorStop(0,'#07bed3');blue.addColorStop(.56,'#098add');blue.addColorStop(1,'#2352bb')
 c.fillStyle=blue;c.fillRect(-5,-8,10,16)
 c.fillStyle='#c6ffff14';c.fillRect(-5,-4.5,10,9)
 c.save()
 c.beginPath();c.rect(-5,-8,10,16);c.clip()
 c.rotate(.6)
 for(let i=-11;i<11;i+=1.55){
   c.fillStyle='#dafaff0a';c.fillRect(i,-12,.775,24)
   c.fillStyle='#10308807';c.fillRect(-12,i,24,.775)
 }
 c.restore()
 paw(c,0,0,1.67,'#ddffff24')
 for(let n=0;n<235000;n++){
   c.fillStyle=n%2?'#fffbd323':'#03304526'
   const x=Math.random()*24-12,y=Math.random()*27-13.5
   c.fillRect(x,y,.02,absGrass(x,y)?.058:.018)
 }
 function absGrass(x,y){return Math.abs(x)>6.16||Math.abs(y)>8.26}
 c.lineWidth=.083;c.strokeStyle='white'
 c.strokeRect(-5.9,-8,11.8,16);c.strokeRect(-5,-8,10,16);c.strokeRect(-5,-4.5,10,9)
 c.fillStyle='white';c.fillRect(-.04,-4.5,.08,9)
 for(const d of [-1,1]){
   c.fillRect(-.04,d*7.9-.1,.08,.2)
   c.save();c.rotate(d*pi/2)
   c.fillStyle='#faffcebc';c.textAlign='center';c.font='700 .64px Fredoka'
   c.fillText('SUNNY  PARK',0,7.62)
   for(const side of [-1,1]){
     paw(c,side*2.65,7.39,.36,'#fffdaa')
     for(let j=0;j<3;j++)c.fillRect(side*3.22,7.25+j*.15,side*(2.65-.42*j),.045)
   }
   c.restore()
 }
 for(const [x,y,w,h] of [[-9.4,0,2.1,17],[9.4,0,2.2,17],[0,-13,14,2.1]]){
   c.save();c.translate(x,y);c.scale(w,h)
   const shade=c.createRadialGradient(0,0,0,0,0,1)
   shade.addColorStop(0,'#102547ac');shade.addColorStop(1,'#0a263200')
   c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore()
 }
}
export function stadium(scene,texture,mesh,board){
 const panorama=new T.TextureLoader().load(lake,()=>{vista.visible=true})
 panorama.colorSpace=T.SRGBColorSpace
 const vista=mesh(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:panorama,fog:false}),0,7,-24)
 vista.visible=false
 // Extend the upper sky for tall phone cameras while keeping the mountains at the horizon.
 const sky=texture(32,128,c=>{
   const gradient=c.createLinearGradient(0,0,0,128)
   gradient.addColorStop(0,'#218adf');gradient.addColorStop(.6,'#218adf')
   gradient.addColorStop(1,'#218adf00')
   c.fillStyle=gradient;c.fillRect(0,0,32,128)
 })
 const haze=board(scene,1,1,sky,0,0,-23.98)
 haze.material.fog=false
 const floor=mesh(scene,new T.PlaneGeometry(32,32),new T.MeshStandardMaterial({map:texture(2048,2048,paint)}),0,0,0)
 floor.rotation.x=-pi/2;floor.receiveShadow=true
 const lawn=mesh(scene,new T.PlaneGeometry(80,80),'#398865',0,-.03,0)
 lawn.rotation.x=-pi/2
 let seed=221
 const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 const orb=new T.SphereGeometry(1,9,6),bloom=new T.IcosahedronGeometry(1,0),box=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,10)
 const parts=new Map(),object=new T.Object3D()
 function add(g,col,x,y,z,a,b=a,d=a,roll=0,tilt=0,yaw=0){
   if(!parts.has(g))parts.set(g,[])
   object.position.set(x,y,z);object.scale.set(a,b,d)
   object.rotation.set(tilt,yaw,roll,'YXZ');object.updateMatrix()
   parts.get(g).push([object.matrix.clone(),new T.Color(col)])
 }
 const navy='#113059',wood='#985331',cream='#fff3cb',gold='#ffb931',green='#07594c'
 const palette=['#ff6759','#ffe954','#3eddcf','#fff5dc','#ff89be','#9260ec']
 const banner=texture(1024,152,c=>{
   c.fillStyle='#123555';c.fillRect(0,0,1024,152)
   c.textAlign='center';c.font='700 91px Fredoka'
   c.fillStyle='#fff5cf';c.fillText('Cuddlys',512,106)
   for(const x of [193,831])paw(c,x,76,60,'#ffdc54')
   c.fillStyle='#3f91ad'
   for(let i=0;i<13;i++)for(const x of [0,950])c.fillRect(x,i*12,73,4)
 })
 // Bears, bunnies and cubs on stepped timber bleachers.
 function fan(x,y,z,side,index){
   const fur=['#d38348','#f6c677','#ee9c85','#fff0d3','#ad6840','#b5c1d7'][Math.floor(rand()*6)]
   const shirt=palette[Math.floor(rand()*6)],rabbit=index%5===0
   const dx=side?-side:0,dz=side?0:1
   function part(col,u,v,w,a,b=a,d=a){
     add(orb,col,x+dx*w+dz*u,y+v,z+dz*w-dx*u,side?d:a,b,side?a:d)
   }
   part(shirt,0,-.33,0,.235,.27,.2)
   part(fur,0,0,0,.304,.279,.26)
   part(cream,0,-.09,.212,.146,.102,.071)
   part('#382033',0,-.063,.286,.046,.034,.019)
   for(const s of [-1,1]){
     part(fur,s*.196,rabbit?.27:.195,0,.102,rabbit?.24:.11,.088)
     part('#ffab9d',s*.196,rabbit?.29:.21,.069,.057,rabbit?.14:.06,.026)
     part('#321f32',s*.116,.013,.237,.035,.047,.023)
     part(fur,s*.235,index%3?-.26:-.05,.15,.095,.115,.088)
   }
   if(index%4===0)part(shirt,0,.195,.135,.26,.055,.22)
 }
 function flowers(x,y,z){
   add(orb,rand()>.5?'#298348':'#549d30',x,y,z,.44,.39,.42)
   for(let j=0;j<5;j++){
     const a=rand()*6.28,r=rand()*.38
     const px=x+r*Math.sin(a),pz=z+r*Math.cos(a),py=y+.42-r*.38
     add(orb,palette[(j+Math.floor(rand()*3))%5],px,py,pz,.094,.088,.094)
     add(orb,gold,px,py+.073,pz,.044)
   }
 }
 for(const s of [-1,1]){
   add(box,navy,s*9.35,.58,0,.43,1.16,26)
   for(const y of [.105,1.12])add(box,gold,s*9.35,y,0,.55,.074,26)
   add(box,cream,s*9.35,1.22,0,.54,.13,26)
   for(let i=-2;i<=2;i++)board(scene,5.1,.79,banner,s*9.121,.61,i*5.15).rotation.y=-s*pi/2
   for(let j=0;j<3;j++){
     add(box,wood,s*(9.94+j*.79),1+j*.52,0,1,.49,24)
     add(box,cream,s*(9.94+j*.79),1.25+j*.52,0,1,.06,24)
     for(let i=0;i<30;i++)fan(s*(9.98+j*.79),1.75+j*.52,i*.79-11.5,s,i+j)
   }
   for(let i=0;i<3;i++){
     const z=-9.15+i*8.7
     for(const d of [-1,1])add(box,wood,s*11.7,2.36,z+d*3.38,.145,4.72,.145)
     for(let n=0;n<12;n++){
       const col=n%2?cream:i===1?'#e34a4b':'#118a93'
       add(box,col,s*10.73,4.31,z+(n-5.5)*.62,3.95,.125,.623,s*.245)
       add(orb,col,s*8.83,3.8,z+(n-5.5)*.62,.086,.235,.311)
     }
   }
   for(let i=0;i<34;i++)flowers(s*8.83,.24,i*.72-12)
   for(let j=0;j<9;j++){
     const x=s*(12.6+rand()*2),z=j*2.4-15
     const h=3+rand()*2.6
     add(box,wood,x,1,z,.43,2.6,.43)
     for(let k=0;k<4;k++)add(cone,['#165f52','#247f58','#369854','#5aa943'][k],x,1.7+k*h*.195,z,2.1-k*.36,h*.44,2.3-k*.36)
   }
   // Arched corner planters, rose trees and lakeside railing.
   for(let i=0;i<2;i++){
     const x=s*(8+i*3),z=-14-i
     add(box,wood,x,2,z,.39,4,.42)
     for(let j=0;j<24;j++){
       const a=rand()*pi*2,r=rand()*2.5
       const cx=x+Math.cos(a)*r,cy=4.7+rand()*1.52-r*.48,cz=z+Math.sin(a)*r
       add(orb,'#cc4778',cx,cy,cz,.95,.77,.91)
       for(let k=0;k<52;k++){
         const theta=rand()*6.28,dy=rand()*2-1,rad=Math.sqrt(1-dy*dy)
         const tint=Math.floor((dy+1)*1.35+rand()*1.3)
         add(bloom,['#b93b70','#f76590','#ff99b4','#ffced3'][tint],cx+Math.cos(theta)*rad,cy+dy*.84,cz+Math.sin(theta)*rad,.19+rand()*.16,.22,.23,theta)
       }
     }
   }
   for(let n=0;n<14;n++)flowers(s*(.35+n*.67),.55,-12.48)
   add(box,wood,s*5,.26,-12.55,10,.49,.87)
   add(box,cream,s*5,.48,-12.55,10,.09,.92)
   for(let n=0;n<8;n++)add(box,green,s*(n*1.36+.4),.81,-12.94,.095,1.62,.095)
   add(box,green,s*5,1.4,-12.94,10,.12,.13)
   add(box,gold,s*5,1.49,-12.94,10,.06,.16)
   // Gold-capped posts with tensioning ferrules.
   add(box,navy,s*6.12,.65,0,.2,1.3,.24)
   for(const y of [.12,1.14])add(box,gold,s*6.12,y,0,.245,.087,.28)
   add(box,navy,s*6.12,.07,0,.44,.14,.49)
   add(orb,gold,s*6.12,1.34,0,.149)
 }
 const net=texture(2048,180,c=>{
   c.fillStyle='#0b244630';c.fillRect(0,0,2048,180)
   c.fillStyle='#061930df'
   for(let i=0;i<2048;i+=17){c.fillRect(i,0,2.4,180);c.fillRect(0,i,2048,2.4)}
   c.fillStyle='#fffef4';c.fillRect(0,0,2048,16);c.fillRect(1019,0,10,180)
 })
 const cord=board(scene,12.23,1.1,net,0,.61,0)
 cord.geometry=new T.PlaneGeometry(12.23,1.1,40,1)
 const positions=cord.geometry.attributes.position
 for(let i=0;i<=40;i++)positions.setY(i,.55-.145*Math.sin(pi*i/40))
 const shadow=board(scene,12.26,.72,net,.24,.012,-.36)
 shadow.rotation.x=-pi/2;shadow.material.color.set('#133373');shadow.material.opacity=.62
 // Freestanding scoreboard with a brass surround and individual score tiles.
 for(const d of [-1,1]){
   add(box,green,2.83*d,1.35,-12.18,.27,2.7,.31)
   add(orb,gold,d*3.16,4.51,-12.18,.145)
 }
 add(box,green,0,2.95,-12.32,6.75,3.09,.39)
 add(box,gold,0,2.95,-12.1,6.54,2.94,.1)
 add(box,green,0,4.51,-12.28,7.04,.18,.75)
 add(box,gold,0,4.62,-12.28,7.1,.055,.79)
 const display=texture(1280,558,()=>{})
 board(scene,6.39,2.79,display,0,2.95,-12.03)
 let last=''
 function score(m,names){
   const key=JSON.stringify([names,m?.points,m?.games,m?.server])
   if(last===key)return
   last=key
   const c=display.image.getContext('2d')
   c.fillStyle='#072d32';c.fillRect(0,0,1280,558)
   c.fillStyle='#ffd473';c.textAlign='left';c.font='700 57px Fredoka'
   c.fillText('SUNNY PARK',55,82)
   c.textAlign='center';c.font='700 51px Fredoka'
   c.fillText('GAMES',855,82);c.fillText('PTS',1115,82)
   for(let i=0;i<2;i++){
     const y=122+i*209
     c.fillStyle=i?'#1963c6':'#d8443a';c.fillRect(34,y,25,191)
     c.fillStyle='#11504a';c.fillRect(61,y,650,191)
     c.fillStyle='#001919';c.fillRect(733,y,243,191);c.fillRect(991,y,250,191)
     c.fillStyle='#fff8d7';c.font='700 117px Fredoka';c.textAlign='left'
     c.fillText(names[i],95,y+137,493)
     c.textAlign='center';c.font='700 156px Fredoka'
     c.fillText(m?.games[i]??0,855,y+148)
     c.fillStyle='#ffda51';c.fillText(m?scoreText(m.points,i):0,1115,y+148)
     if((m?.server??0)===i){
       c.fillStyle='#e0fb40';c.beginPath();c.arc(650,y+96,31,0,pi*2);c.fill()
     }
   }
   display.needsUpdate=true
 }
 const wave={value:0},cheer={value:0}
 for(const [geo,list] of parts){
   const batch=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),list.length)
   list.forEach(([mat,col],i)=>{batch.setMatrixAt(i,mat);batch.setColorAt(i,col)})
   if(geo===orb)batch.material.onBeforeCompile=shader=>{
     shader.uniforms.uTime=wave;shader.uniforms.uCheer=cheer
     shader.vertexShader='uniform float uTime, uCheer;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       vec3 seat=instanceMatrix[3].xyz;
       if(abs(seat.x)>9.5 && abs(seat.x)<12.2 && seat.y>1.29 && seat.y<3.6){
         float phase=floor((seat.z+11.895)/.79)*1.7;
         transformed.y+=(.035+.23*uCheer)*abs(sin(uTime*5.+phase))/length(instanceMatrix[1].xyz);
       }
       #include <project_vertex>`)
   }
   if(geo===box)batch.castShadow=true
   batch.receiveShadow=true
   scene.add(batch)
 }
 const petalGeo=new T.SphereGeometry(1,6,4)
 const petals=new T.InstancedMesh(petalGeo,new T.MeshBasicMaterial({color:'#ffb9cc'}),65)
 petals.frustumCulled=false;scene.add(petals)
 return (t,m,names,show,aspect)=>{
   score(m,names)
   wave.value=t;cheer.value=show&&m?1:Math.max(0,1-(m?.flight?.t??2)*1.8)
   const size=show?Math.max(62,aspect*27):Math.max(74,aspect*41)
   vista.scale.set(size,size/3,1);vista.position.y=show?3:4.7
   haze.scale.set(size*2,74,1);haze.position.y=vista.position.y+size/6+32
   sky.repeat.y=74/5;sky.offset.y=0
   for(let i=0;i<65;i++){
     object.position.set((i*7.27+t*.84)%29-14.5,8-((t*.84+i*3.94)%8),-13+((i*29.7)%23)+Math.sin(t+i))
     object.scale.set(.068,.016,.042)
     object.rotation.set(t*3+i,t+i,i*3+t);object.updateMatrix()
     petals.setMatrixAt(i,object.matrix)
   }
   petals.instanceMatrix.needsUpdate=true
 }
}