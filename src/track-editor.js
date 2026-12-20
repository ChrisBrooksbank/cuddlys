import {circuit,issue} from './circuit.js'

export function editTrack(panel,original,save,cancel){
 let points=structuredClone(original),history=[],drag,selected=0,error
 panel.innerHTML=`
 <h2>Track workshop</h2>
 <p>Drag a point to shape the road. Tap the road to add a point.</p>
 <svg id="plan" viewBox="0 0 1120 600" aria-label="Editable circuit"></svg>
 <p id="validation" role="status"></p>
 <div class="tools"><button id="undo">Undo</button><button id="remove">Remove point</button>
 <button id="cancel">Cancel</button><button id="save">Save &amp; drive</button></div>`
 const $=id=>panel.querySelector('#'+id),svg=$('plan')
 function draw(){
  const track=circuit(points)
  error=issue(track)
  if(points.some(([x,y],i)=>points.some(([u,v],j)=>j!==i&&Math.hypot(x-u,y-v)<55)))error='Move the points further apart.'
  $('validation').textContent=error||'Ready to race · '+points.length+' points · Saving replaces My Track on this device'
  $('save').disabled=!!error
  $('remove').disabled=points.length<=5
  $('undo').disabled=!history.length
  svg.innerHTML=`<path d="${track.path}" fill="none" stroke="${error?'#b34b42':'#26364b'}" stroke-width="120"/>
  <path d="${track.path}" fill="none" stroke="#fff2ca" stroke-dasharray="22 15" stroke-width="5"/>
  ${points.map(([x,y],i)=>`<circle data-id="${i}" cx="${x}" cy="${y}" r="30" fill="${i===selected?'#ffce3c':'#41bced'}" stroke="white" stroke-width="6"/>`).join('')}
  <text x="${points[0][0]}" y="${points[0][1]+12}" text-anchor="middle" font-size="35" pointer-events="none">⚑</text>`
 }
 const coords=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 svg.onpointerdown=e=>{
  if(drag!=null)return
  const {x,y}=coords(e)
  let i=points.findIndex(([a,b])=>Math.hypot(x-a,y-b)<43)
  if(i<0){
   if(points.length>=18){$('validation').textContent='Maximum 18 points. Remove one first.';return}
   let best=80
   points.forEach(([a,b],j)=>{
    const [c,d]=points[(j+1)%points.length],u=c-a,v=d-b
    const t=Math.min(1,Math.max(0,((x-a)*u+(y-b)*v)/(u*u+v*v)))
    const distance=Math.hypot(x-a-u*t,y-b-v*t)
    if(distance<best){best=distance;i=j+1}
   })
   if(i<0)return
   history.push(structuredClone(points));points.splice(i,0,[Math.round(x),Math.round(y)])
  }else history.push(structuredClone(points))
  selected=i;drag=e.pointerId;svg.setPointerCapture(drag);draw()
 }
 svg.onpointermove=e=>{
  if(e.pointerId!==drag)return
  const {x,y}=coords(e)
  points[selected]=[Math.round(Math.min(1060,Math.max(60,x))),Math.round(Math.min(540,Math.max(60,y)))]
  draw()
 }
 svg.onlostpointercapture=svg.onpointerup=svg.onpointercancel=e=>{
  if(e.pointerId===drag)drag=null
 }
 $('undo').onclick=()=>{points=history.pop();selected=0;draw()}
 $('remove').onclick=()=>{history.push(structuredClone(points));points.splice(selected,1);selected=0;draw()}
 $('cancel').onclick=cancel
 $('save').onclick=()=>{if(!error)save(points)}
 draw()
}
