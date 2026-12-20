// Original 120 bpm cue and foley. Write interleaved stereo s16le to stdout.
const rate=48000, length=30*rate
const mix=new Float32Array(length*2)
let seed=23
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const {sin,exp,PI}=Math,tau=2*PI
function voice(at,duration,gain,pan,sample){
 const start=Math.round(at*rate),l=gain*Math.sqrt(1-pan),r=gain*Math.sqrt(1+pan)
 for(let i=0;i<duration*rate&&i+start<length;i++){
  const v=sample(i/rate)*Math.min(1,i/80,(duration*rate-i)/500)
  mix[2*(i+start)]+=v*l
  mix[2*(i+start)+1]+=v*r
 }
}
function note(at,n,kind,amp=.1,duration=1.45,pan=0){
 const f=440*2**((n-69)/12)*tau
 voice(at,duration,amp,pan,t=>{
  const a=t*f,p=t/duration
  if(kind==='bell')return exp(-4*p)*(sin(a)+.43*sin(2.008*a)+.21*sin(3.63*a)*exp(-8*t)+.16*sin(5.44*a)*exp(-9*t))
  if(kind==='pluck')return exp(-14*t)*(sin(a)+.5*sin(2*a)+.24*sin(3*a)+.11*sin(5*a))
  if(kind==='horn')return Math.min(1,t*14)*(1-p**4)*(sin(a)+.62*sin(2*a)+.36*sin(3*a)+.14*sin(4*a))
  if(kind==='reed')return Math.min(1,t*40)*(1-p*p)*(sin(a+.05*sin(t*31))+.27*sin(3*a)+.06*sin(5*a))
  return sin(PI*p)**.8*(sin(a*.996)+sin(a*1.004)+.42*sin(2*a+.17*sin(t*36))+.16*sin(3*a))
 })
}
const chords=[[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,62],[48,55,64,67],[45,52,60,67],[41,48,57,64],[43,50,59,65],[40,47,55,62],[41,48,57,64],[43,50,59,65],[45,52,60,67],[43,50,59,65],[48,55,64,71],[41,48,57,64]]
for(const [bar,chord] of chords.entries()){
 if(bar===12)continue
 const at=bar*2
 chord.forEach((n,i)=>{
  note(at,n,'strings',bar<8?.021:.032,bar===11?2:2.28,i%2?.54:-.54)
  if(bar<2||bar===13)note(at+i*.25,n+12,'bell',.053,1.65,i*.28-.4)
  if(bar>=2&&bar<8){
   note(at+i*.5,chord[i%2?1:0],'pluck',.099,.46,-.22)
   note(at+i*.5+.25,chord[2+i%2],'pluck',.05,.25,.32)
  }
  if(bar>=9&&bar<11)note(at,n+12,'horn',.035,1.9,.18)
 })
}
function tune(start,notes,step,kind,gain){
 notes.forEach((n,i)=>{if(n)note(start+i*step,n,kind,gain,step*1.6,.12)})
}
tune(.5,[76,79,83,0,81,79,76],.5,'bell',.073)
tune(4,[52,55,60,0,57,0,64,62,60,0,52,55,57,59,60,64],.25,'reed',.08)
tune(8,[76,79,84,86,88,86,84,79,76,72,67,0,64,67,72,0],.25,'reed',.067)
tune(12,[81,0,79,76,74,0,79,0],.5,'bell',.062)
tune(16,[52,59,64,67,69,72,76,81,79,0,74,71],.5,'horn',.082)
tune(25.5,[64,67,72,76,79,84,83,79,81,79,76,72],.25,'bell',.074)
for(const n of [36,48,55,64,67,72])note(28.46,n,'strings',.032,1.48)
function air(at,dur,amp,pan,cut){
 let low=0
 voice(at,dur,amp,pan,t=>{
  low+=(random()*2-1-low)*cut
  return low*sin(PI*t/dur)**2
 })
}
for(const start of [.36,1.4,2.85]){
 for(let j=0;j<3;j++)voice(start+j*.14,.126,.023,j*.3-.6,t=>sin(t*PI/.126)*sin(tau*t*(2100+5500*t+j*120)))
}
air(0,4,.056,-.45,.02)
air(1.43,1.2,.13,.2,.063)
for(let i=0;i<20;i++){
 const at=5+i
 air(at,.045,.112,.25,.69)
 note(at,i%2?85:90,'pluck',.028,.09)
}
for(const at of [5.97,6.28,6.58,6.89,7.19,9.69,10.13,12.41,13.33,15.5,21.79,27.07]){
 voice(at,.26,.21,0,t=>sin(2*PI*(62*t+4*(1-exp(-30*t))))*exp(-16*t))
 air(at,.14,.24,0,.12)
}
air(8.1,1.62,.26,.45,.043)
for(const at of [12,12.18,13,13.26,14.48,15.55,28.7,28.87])note(at,at%1<.1?88:95,'bell',.111,.9,-.16)
for(let j=0;j<10;j++)air(17.25+j*.41,.36,.19,j*.12-.7,.024)
air(19.86,2.42,.44,.41,.043)
for(let i=0;i<27;i++)note(18+random()*5,84+[0,4,7,12][i%4],'bell',.019,.55,random()*2-1)
air(21.67,2.33,.4,-.31,.015)
// Abrupt silence before the shutter. Two short mechanical clicks.
mix.fill(0,Math.round(24.22*rate)*2,25*rate*2)
for(const t of [24.96,25.076]){
 air(t,.072,.5,0,.85)
 note(t,56,'pluck',.22,.17)
}
for(const delay of [.082,.136,.227,.352]){
 for(let i=Math.floor(rate*delay)*2;i<mix.length;i++){
  mix[i]+=mix[(i-Math.floor(rate*delay)*2)^1]*.117
 }
}
const out=Buffer.alloc(length*4)
mix.forEach((v,i)=>out.writeInt16LE(Math.round(31600*Math.tanh(1.64*v)*Math.min(1,(mix.length-i)/18000)),i*2))
process.stdout.write(out)
