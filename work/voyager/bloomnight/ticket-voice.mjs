// These fixed studio takes have no network dependencies. Speech shares the
// game's volume and mute controls. Late decodes may never resurrect a cue.
import {voices as first} from './ticket-lines.mjs'
import {encore} from './second-cast.mjs'
const voices={...first,...encore}
// One recording can serve both the short walk and the film itinerary.
voices.wish=[...first.wish]
voices.wish[1]='Could we save a little night for those coming off the night shift?'
import {say,$} from './language.mjs'
const cap='kazemachi.voicewalk.1'
export function radioDrama(sound,path){
 let play=true,now=null,sequence=0
 try{play=localStorage.getItem(cap)!=='off'}catch{}
 let shelf=new Map(),activeCtx=null,announced='',dipped=null
 const box=$('film-voice'),line=$('yo-line')
 function resetCaption(){
   if(line.hasAttribute('data-spoken')){line.removeAttribute('data-spoken');path.labels()}
   box.hidden=true;announced=''
 }
 function duck(bus,v){
  if(!bus)return
  const d=bus.pages.gain,t=bus.ctx.currentTime
  d.cancelScheduledValues(t);d.setTargetAtTime(v,t,v<1?.047:.344)
 }
 function stop(){
   sequence++
   if(now?.mix){
     const {source,mix}=now,t=mix.context.currentTime
     mix.gain.cancelScheduledValues(t);mix.gain.setTargetAtTime(0,t,.014)
     try{source.stop(t+.087)}catch{}
   }
   if(dipped){duck(dipped,1);dipped=null}
   if(now)resetCaption()
   now=null
 }
 function load({ctx},k){
   if(ctx!==activeCtx){shelf.clear();activeCtx=ctx}
   if(!shelf.has(k)){
     const row=voices[k],b=atob(row[3]),out=new Uint8Array(b.length)
     for(let i=0;i<b.length;i++)out[i]=b.charCodeAt(i)
     shelf.set(k,ctx.decodeAudioData(out.buffer).catch(()=>null))
   }
   return shelf.get(k)
 }
 function sayLine(k,mode='walk',wait=0){
  if(!voices[k]||!play||document.hidden)return
  stop()
  const [ja,en,duration]=voices[k]
  const q=now={k,mode,duration,ja,en,wait,elapsed:0,token:sequence}
  const engine=sound.festivalMixer()
  if(!engine||!sound.pref.enabled||!sound.pref.speech)return
  load(engine,k).then(buffer=>{
   if(!buffer||sequence!==q.token||document.hidden||now!==q||!sound.pref.enabled||!sound.pref.speech||q.elapsed-q.wait>.63)return
   const {ctx,pages,talk}=engine
   if(ctx.state!=='running')return
   const track=ctx.createBufferSource(),mix=ctx.createGain()
   mix.gain.value=.945;track.buffer=buffer;track.connect(mix);mix.connect(talk)
   const delay=Math.max(0,q.wait-q.elapsed)
   q.start=ctx.currentTime+delay;q.mix=mix;q.source=track
   q.duration=buffer.duration
   if(delay<.12){duck(engine,.42);dipped=engine}
   else q.engine=engine
   track.onended=()=>{track.disconnect();mix.disconnect();if(q===now)q.done=true}
   track.start(q.start)
  }).catch(()=>{})
 }
 function update(dt,where){
   const q=now
   if(!q)return
   if(document.hidden||!where(q.mode,q.k)){stop();return}
   q.elapsed+=dt
   const u=q.mix&&q.mix.context.state==='running'?q.mix.context.currentTime-q.start:q.elapsed-q.wait
   if(u>=q.duration+.282){stop();return}
   if(q.engine&&u>-.13){duck(q.engine,.42);dipped=q.engine;q.engine=null}
   if(u<-.015)return
   const txt=say(q.ja,q.en)
   if(q.mode==='walk'&&path.follow){
     box.hidden=true
     if(!line.hasAttribute('data-spoken')||line.textContent!==txt){
       line.setAttribute('data-spoken','');line.textContent=txt
     }
   }else if(announced!==txt){
     box.dataset.line=q.mode;box.dataset.cue=q.k;box.textContent=txt;box.hidden=false
     announced=txt
   }
 }
 function toggle(){play=!play;if(!play)stop()
   try{localStorage.setItem(cap,play?'on':'off')}catch{}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 return {say:sayLine,stop,toggle,update,get enabled(){return play},get line(){return now?.k||''},get speaking(){return !!now?.mix&&now.mix.context.currentTime>=now.start&&!now.done}}
}
