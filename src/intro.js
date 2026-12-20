import {createElement,Volume2,VolumeX,SkipForward} from 'lucide'
import './intro.css'

export function installIntro({onStart,onSound}){
 const replay=document.querySelector('#replay')
 const dialog=document.createElement('dialog')
 dialog.id='intro'
 dialog.setAttribute('aria-label','The Perfect Picture')
 dialog.innerHTML=`
  <video playsinline aria-label="Monty sets a camera timer. George swings in, Hamish leaps up and Perogi swoops into their group photo."></video>
  <div>
   <button class="audio"></button>
   <button class="resume" hidden>Play movie</button>
   <button class="skip">Skip intro</button>
  </div>`
 document.body.append(dialog)
 const video=dialog.querySelector('video')
 const audio=dialog.querySelector('.audio')
 const resume=dialog.querySelector('.resume')
 const skip=dialog.querySelector('.skip')
 skip.append(createElement(SkipForward))
 function muted(value){
  video.muted=value
  audio.replaceChildren(createElement(value?VolumeX:Volume2),value?'Sound on':'Mute')
 }
 function finish(remember=true){
  if(!dialog.open)return
  if(remember)localStorage.introSeen='1'
  video.pause()
  video.removeAttribute('src')
  video.load()
  dialog.close()
 }
 async function start(){
  onStart()
  resume.hidden=true
  dialog.showModal()
  video.src='/perfect-picture.mp4'
  muted(localStorage.mute==='true')
  try{
   await video.play()
  }catch(error){
   if(!dialog.open||error.name==='AbortError')return
   if(error.name!=='NotAllowedError')return finish(false)
   // Autoplay restrictions apply to this viewing only.
   muted(true)
   try{await video.play()}catch{resume.hidden=false}
  }
 }
 audio.onclick=()=>{
  muted(!video.muted)
  onSound(!video.muted)
 }
 resume.onclick=()=>video.play().then(()=>resume.hidden=true,()=>finish(false))
 skip.onclick=()=>finish()
 dialog.oncancel=e=>{e.preventDefault();finish()}
 video.onended=()=>finish()
 video.onerror=()=>finish(false)
 replay.onclick=start
 if(new URLSearchParams(location.search).has('movie')||
   (!localStorage.introSeen&&!matchMedia('(prefers-reduced-motion: reduce)').matches)) start()
}
