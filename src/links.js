// Each cross-section is [distance from tee, centre, half width].
// Shared by the deck mesh, rail collisions, map and camera.
const layouts=[
 ['Sunshine Pier',2,1.5,17,'meadow',
  [[-2,0,3.5],[4,0,3.5],[9,1,2.65],[14,2,4],[19,2,3]], [[-.6,-3,.65],[3.85,-7,.72]],'Bank past the beach balls'],
 ['Hamish Hill',3,-4,25,'mill',
  [[-2,0,4],[6,0,4],[11,0,3.3],[15,0,4],[21,-4,3.4],[27,-4,4]], [[-1.65,-5,.83],[1.65,-5,.83],[-.8,-15,.72]],'Time the sails or take the outside lane'],
 ['Dino Lagoon',3,5,27,'jungle',
  [[-2,0,3.8],[5,0,3.8],[10,3,4.6],[15,4,4.6],[19,7,3],[24,6,4],[29,5,3.6]], [[1,-5,.94],[5,-9,.66],[7,-17,.72]],'Dodge the stomping feet'],
 ['Otter Crossing',4,-6,31,'bridge',
  [[-2,0,4],[6,0,4],[11,-4,3.5],[14,-5,1.42],[20,-5,1.42],[24,-5,4.5],[28,-7,3.9],[33,-6,3.6]], [[-1,-3,1],[-5,-18,1.18],[-8,-21,.63]],'Line up with the narrow bridge'],
 ['Buoy Bay',4,1,34,'buoy',
  [[-2,0,4],[5,0,4],[12,5,3.7],[16,5,3.5],[23,-2,3.6],[27,-2,3.7],[32,1,4],[36,1,3]], [[1,-2,.94],[6,-8,1.1],[1,-14,.7],[-3,-19,.9],[1,-24,.9]],'Curve through the slalom'],
 ['Tidal Pools',4,-5,36,'falls',
  [[-2,0,3.6],[6,0,4],[12,-3,4.6],[18,-7,3.6],[22,-7,3.5],[28,-2,4.2],[34,-4,4.4],[38,-5,3.4]], [[-1,-2,.89],[-2,-7,1.32],[-8,-13,.94],[-4,-19,1.05],[-1,-26,.8]],'Blue whirlpool → gold exit'],
 ['Sandcastle Gate',4,4,35,'castle',
  [[-2,0,4],[6,0,4],[12,3,3.4],[16,3,3.6],[21,0,3.7],[26,0,4],[32,4,4],[37,4,3.5]], [[0,0,.76],[1.25,-8,.93],[4.75,-8,.93],[-1.7,-18,.94],[1.7,-18,.94],[3,-24,.8]],'Wait for the drawbridge to lift'],
 ['Dolphin Jump',4,-3,38,'ramp',
  [[-2,0,3.5],[8,0,3.5],[14,0,4.6],[19,-4,3.6],[24,-7,3.7],[30,-7,3],[35,-3,4],[40,-3,3.4]], [[0,-6,1.35],[-3,-12,.82],[-8,-18,.85],[-6,-23,.67],[-2,-28,.87]],'Hit the ramp hard to clear the wall'],
 ['Perogi’s Reef',5,4,43,'volcano',
  [[-2,0,4],[6,0,4],[12,-3,4.5],[17,-4,4.5],[23,1,3.3],[29,5,4],[34,5,3.5],[39,3,4],[45,4,4]], [[0,-.5,1],[-6,-6,.8],[-3,-11,.95],[1,-17,.75],[3.35,-23,.84],[6.65,-23,.84],[3,-30,.93]],'Find the portal, then beat the sails']
]
export const tunnels={
 falls:[[-5.25,-7],[-6,-18],.76],
 volcano:[[-1,-7],[3,-20],.39]
}
let worldX=0,worldZ=0
export const holes=layouts.map(([name,par,goal,length,theme,sections,rocks,hint],i)=>{
 const left=sections.map(([d,x,w])=>[x-w,5-d])
 const right=sections.map(([d,x,w])=>[x+w,5-d])
 const outline=[...left,...right.reverse()]
 const rails=outline.map(([x,z],j)=>{
  const [a,b]=outline[(j+1)%outline.length],dx=a-x,dz=b-z
  const len=Math.hypot(dx,dz)
  return {x,z,dx,dz,len}
 })
 const mill=i===1?[0,-5]:i===8?[5,-23]:null
 const dino=i===2?[3.45,-6]:i===8?[-4,-6]:null
 const gate=i===6?[3,-8]:null
 const hole={name,par,goal,length,theme,sections,rocks,hint,rails,worldX,worldZ,mill,dino,gate,end:5-length}
 worldX+=goal+(i%2?6:-6);worldZ-=length+11
 return hole
})

// Phase is captured at impact and replayed by both browsers and the server.
export function hazards(h,t){
 const bodies=[]
 if(h.mill){
  const [x,z]=h.mill
  for(let j=0;j<4;j++){
   const a=t*1.32+j*Math.PI/2
   if(Math.cos(a)>.81)bodies.push([x+2.13*Math.sin(a),z+1.25,.255,2.28-2.23*Math.cos(a)])
  }
 }
 if(h.dino){
  const [x,z]=h.dino
  for(const s of [-1,1])bodies.push([x+1.24*s,z,.78,Math.max(0,.93*s*Math.sin(2.45*t))])
 }
 if(h.gate){
  const [x,z]=h.gate
  const lift=.69+.68*Math.sin(t*2.15)
  for(let i=-3;i<=3;i++)bodies.push([x+i*.25,z,.16,lift])
 }
 return bodies
}
