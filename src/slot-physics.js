export function newCar(name){
 return {name,distance:0,speed:0,spin:0,lap:0,last:0,best:Infinity,held:false,
  slip:0,coast:0,lift:false,boost:0,corner:false}
}

// A short slide can be saved by lifting. Staying on the power spins the car.
export function advance(car,track,dt,pace=0){
 if(car.spin>0){
  car.spin=Math.max(0,car.spin-dt)
  return
 }
 const road=track.samples[Math.floor(car.distance%track.length)]
 const {safe,limit}=road
 if(pace)car.held=car.speed<safe*pace
 car.coast=car.held?0:car.coast+dt
 car.boost=Math.max(0,car.boost-dt)
 const drag=car.coast<.55&&car.speed<safe-25?118:650
 const acceleration=car.boost?610:375
 car.speed=Math.max(0,Math.min(520,car.speed+dt*(car.held?acceleration:-drag)))
 car.slip=Math.max(0,car.slip+dt*Math.max(-6,(car.speed-limit-8)/32))
 if(car.slip>=1){
  car.speed=car.slip=car.boost=0
  car.lift=car.corner=false
  car.spin=1
  return 'spin'
 }
 car.distance+=car.speed*dt
 car.lift=safe<520&&car.speed>safe-(car.lift?82:62)
 // Hit the apex near the grip limit to earn a burst on the exit.
 if(limit<330&&car.speed>limit*.77&&!car.held)car.corner=true
 if(car.corner&&safe>390){
  car.corner=false
  if(car.speed>160&&!pace){car.boost=.48;return 'boost'}
 }
}
