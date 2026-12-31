const routes=new URLSearchParams(location.search)
const place=['village','cup','cabin','studio','cabinet','film','golf'].find(k=>routes.has(k))
if(place){
 document.body.replaceChildren()
 const {open}=place==='golf'?await import('./golf.js'):await import('./village.js')
 open(place)
}else if(routes.has('tennis')){
 document.title='Cuddly Tennis · Cuddlys'
 document.body.innerHTML='<div style="text-align:center;padding-top:45vh;font:bold 24px system-ui">Preparing the court…</div>'
 await import('./tennis.js')
}else if(new URLSearchParams(location.search).has('racing')){
 document.title='Slot Racers · Cuddlys'
 document.body.innerHTML='<div style="position:fixed;inset:0;background:#10263c;color:#ffda58;text-align:center;padding-top:45vh;font:bold 25px system-ui">Warming up the engines…</div>'
 await import('./racing.js')
}else if(new URLSearchParams(location.search).has('curling')){
 document.title='Cuddly Curling · Cuddlys'
 document.body.innerHTML='<div style="position:fixed;inset:0;background:#163456;color:white;text-align:center;padding-top:43vh;font:bold 25px system-ui">Freezing the pond…</div>'
 await import('./curling.js')
}else await import('./main.js')
