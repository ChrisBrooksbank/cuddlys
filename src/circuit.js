import {CatmullRomCurve3,Vector3} from 'three'

export const layouts=[
 [[560,500],[870,500],[1010,396],[930,260],[745,244],[561,100],[238,100],[105,300],[242,500]],
 [[560,500],[870,500],[1010,310],[890,100],[718,146],[565,314],[355,111],[161,127],[110,363],[254,500]]
]
export function circuit(points){
 const spline=new CatmullRomCurve3(points.map(([x,y])=>new Vector3(x,0,y)),true)
 spline.arcLengthDivisions=1200
 const length=Math.max(120,Math.ceil(spline.getLength()))
 const raw=spline.getSpacedPoints(length).slice(0,length).map(p=>({x:p.x,y:p.z}))
 // Round abrupt changes at control points to fit the full-width road.
 const samples=raw.map((_,i)=>{
  let x=0,y=0
  for(let j=-60;j<=60;j+=4){
   const p=raw[(i+j+length)%length]
   x+=p.x;y+=p.y
  }
  return {x:x/31,y:y/31}
 })
 const wrap=d=>(d%length+length)%length
 const get=d=>samples[wrap(d)]
 for(const [d,p] of samples.entries()){
  const a=get(d-4),b=get(d+4)
  p.angle=Math.atan2(b.y-a.y,b.x-a.x)
 }
 function at(distance,offset=0){
  const d=wrap(distance),i=Math.floor(d),f=d-i,a=get(i),b=get(i+1)
  const angle=a.angle+f*Math.atan2(Math.sin(b.angle-a.angle),Math.cos(b.angle-a.angle))
  return {x:a.x+(b.x-a.x)*f-Math.sin(angle)*offset,y:a.y+(b.y-a.y)*f+Math.cos(angle)*offset,angle}
 }
 for(const [d,p] of samples.entries()){
  p.bend=Math.sin(get(d+24).angle-get(d-24).angle)
  p.limit=Math.min(560,Math.sqrt(43500/Math.max(Math.abs(p.bend),.01)))
 }
 // Equal centre-line distance for both slots. Preview the braking curve.
 for(const [d,p] of samples.entries()){
  p.safe=520
  for(let i=0;i<=245;i+=5)p.safe=Math.min(p.safe,Math.sqrt(get(d+i).limit**2+960*i))
 }
 const path='M'+samples.filter((_,i)=>i%7===0).map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join('L')+'Z'
 return {length,at,samples,path}
}

export function issue({samples,length}){
 if(length<560)return 'Make the circuit longer.'
 for(let i=0;i<length;i+=6){
  const p=samples[i]
  if(p.x<62||p.y<62||p.x>1058||p.y>538)return 'Move the track away from the edge.'
  const turn=samples[(i+12)%length].angle-p.angle
  if(Math.cos(turn)<.982)return 'Smooth out the sharp bend.'
  for(let j=i+180;j<Math.min(length,length+i-180);j+=8){
   const q=samples[j]
   if((p.x-q.x)**2+(p.y-q.y)**2<134**2)return 'Leave more room between sections.'
  }
 }
 return ''
}
