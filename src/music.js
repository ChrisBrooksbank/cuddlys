// Original 40-beat accompaniment. Schedule on the audio clock so rendering
// a busy frame never delays a note. Each performance has its own output bus.
export function danceMusic(ctx,clip,elapsed=0){
 const bus=ctx.createGain()
 bus.connect(ctx.destination)
 const origin=ctx.currentTime-elapsed
 const beat=60/clip.bpm
 let end=origin+clip.seconds
 const pitch=midi=>440*2**((midi-69)/12)
 function note(at,hz,duration,level,type='sine',slide){
   const t=Math.max(0,origin+at*beat)
   if(t<ctx.currentTime-.012)return
   const o=ctx.createOscillator(),g=ctx.createGain()
   o.type=type
   o.frequency.setValueAtTime(hz,t)
   if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+.09)
   g.gain.setValueAtTime(.0001,t)
   g.gain.linearRampToValueAtTime(level,t+.009)
   g.gain.exponentialRampToValueAtTime(.0001,t+duration)
   o.connect(g).connect(bus)
   o.start(t)
   o.stop(t+duration+.01)
 }
 const bass=[48,43,45,41,48,43,41,43,48,48]
 const melodies=[
   [64,67,69,0,67,64,60,0],[62,0,67,71,69,67,62,0],
   [69,72,76,0,72,76,72,69],[65,69,72,77,76,0,72,0],
   [72,67,0,64,67,0,72,76],[74,0,71,67,69,71,74,0],
   [65,0,69,72,0,69,65,69],[67,71,74,0,79,74,71,0],
   [60,64,67,72,76,79,84,0],[79,76,72,0,60,0,0,0]
 ]
 melodies.forEach((notes,bar)=>{
   notes.forEach((key,i)=>{
     const at=bar*4+i*.5+(i%2?.058:0)
     if(key)note(at,pitch(key),at===38?.92:.32,.046,'triangle')
     if(at>38)return
     if(i%2===0){
       note(at,143,.21,.087,'sine',51)
       note(at,pitch(bass[bar]+(i===4&&bar!==9?7:0)-12),.42,.075,'triangle')
     }else if(i===3||i===7){
       note(at,pitch(bass[bar]+12),.15,.032)
       note(at,pitch(bass[bar]+19),.18,.022)
     }
   })
 })
 function stop(){
   end=Math.min(end,ctx.currentTime)
   bus.gain.setTargetAtTime(0,end,.012)
   setTimeout(()=>bus.disconnect(),100)
 }
 return stop
}

