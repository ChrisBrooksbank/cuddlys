import {getStore} from '@netlify/blobs'
import {randomUUID} from 'node:crypto'
import {round,putt,holes} from '../../src/putt.js'

const valid=s=>typeof s==='string'&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(s)
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
export default async req=>{
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return reply({},405)
 if(Number(req.headers.get('content-length'))>1024)return reply({},413)
 const data=await req.json().catch(()=>null)
 if(!data||!valid(data.key))return reply({},400)
 const {key,room,action,seq,angle,power,curve=0,phase=0,id}=data
 const store=getStore({name:'golf-v1-'+(Netlify.env.get('CONTEXT')||'local'),consistency:'strong'})
 const read=k=>store.get(k,{type:'json'})
 const write=async(k,v)=>(await store.setJSON(k,v,{onlyIfNew:true})).modified
 if(action==='create'&&Number.isInteger(id)&&id>=0&&id<4){
  const code=randomUUID()
  await write(code,{host:key,id,expires:Date.now()+86400000})
  return reply({room:code})
 }
 if(!valid(room))return reply({},400)
 const meta=await read(room)
 if(meta&&Date.now()>meta.expires){
  const {blobs}=await store.list({prefix:room+'/'})
  await Promise.all(blobs.map(({key})=>store.delete(key)))
  await store.delete(room)
 }
 if(!meta||Date.now()>meta.expires)return reply({error:'This invitation has expired.'},410)
 const guest=room+'/guest'
 if(action==='join'&&key!==meta.host)await write(guest,{key})
 const other=await read(guest)
 const seat=key===meta.host?0:other?.key===key?1:-1
 if(seat<0)return reply({error:'Both seats are taken.'},403)
 if(!other)return reply({waiting:true})
 // Each stroke has its own immutable slot. Only the first legal submission can fill it.
 if(!Number.isInteger(seq)||seq<0||seq>144)return reply({},400)
 const previous=seq?await read(room+'/'+seq):{game:round([meta.id,(meta.id+1)%4])}
 if(!previous)return reply({error:'Reopen this match to synchronise.'},409)
 const {game}=previous
 if(game.hole===holes.length)return reply({seat,game})
 const slot=room+'/'+(seq+1)
 if(action==='putt'){
  if(game.turn!==seat||!Number.isFinite(angle)||Math.abs(angle)>Math.PI||!Number.isFinite(power)||![-1,0,1].includes(curve)||!Number.isFinite(phase)||phase<0||phase>1e8||power<.5||power>10)return reply({},400)
  const next=putt(game,angle,power,curve,phase)
  await write(slot,{angle,power,curve,phase,game:next.game})
 }
 const next=await read(slot)
 return reply({seat,game,next})
}
