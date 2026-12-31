export const names=['Monty','Hamish','George','Perogi']
export const cups=['Woodland','Golden Acorn','Ultimate Cuddly']
export const events=['curling','racing','tennis']
export const awards=[
 ['racing','Finish a race','Aviator goggles'],
 ['curling','Finish a curling match','Tartan tam'],
 ['photo','Save a group picture','Sun shades'],
 ['champion','Win a cup','Royal crown'],
 ['tennis','Finish a tennis match',''],
 ['golf','Complete nine holes',''],
 ['ace','Score a hole in one',''],
 ['secret','Find the golden mushroom','']
]
export function earn(key){
 if(localStorage['badge.'+key])return
 localStorage['badge.'+key]='1'
 const prize=awards.find(a=>a[0]===key)
 if(!prize)return
 const toast=document.createElement('div')
 toast.style.cssText='position:fixed;top:12%;left:50%;transform:translateX(-50%);padding:12px 18px;border-radius:22px;background:#ffdf78;color:#412911;font:bold 16px system-ui;z-index:999;pointer-events:none;text-align:center'
 toast.textContent='★ '+(prize[2]?prize[2]+' unlocked':prize[1])
 document.body.append(toast)
 setTimeout(()=>toast.remove(),2400)
}
export const readCup=()=>JSON.parse(localStorage.tournament||'null')
const params=new URLSearchParams(location.search)
const run=readCup()
export const cup=run&&run.id===params.get('run')&&events[run.scores.length]&&params.get(events[run.scores.length])===names[run.player].toLowerCase()?run:null
export function points(run){
 const a=run.scores.reduce((sum,v)=>sum+v,0)
 return [a,run.scores.length*2-a]
}
export function finishEvent(game,score){
 earn(game)
 if(!cup)return
 const current=readCup()
 if(current?.id!==cup.id||events[current.scores.length]!==game)return
 current.scores.push(score)
 localStorage.tournament=JSON.stringify(current)
 if(current.scores.length===3){
  const [a,b]=points(current)
  if(a>b){
   earn('champion')
   const key='wins.'+current.level
   localStorage[key]=Number(localStorage[key]||0)+1
  }
 }
}
export function lockCup(settings){
 if(!cup)return
 for(const [id,index] of Object.entries(settings)){
  const el=document.getElementById(id)
  el.selectedIndex=index
  el.disabled=true
 }
 const home=document.querySelector('a[href="/"]')
 if(home){home.href='?cup';home.textContent='‹ Cup'}
}
