import {radio,letters,number,bufferFor,track,enhanced} from './air-tracks.mjs'

const ramp=(node,v,t=.05)=>{
 if(!node)return
 const p=node.gain,now=node.context.currentTime
 p.cancelScheduledValues(now);p.setTargetAtTime(v,now,t)
}
function fade(entry,t=.022){
 if(!entry)return
 ramp(entry.g,0,t)
 try{entry.s.stop(entry.s.context.currentTime+t*6)}catch{}
}
function play(ctx,out,buffer,offset=0,loop=false,gain=1){
 const s=ctx.createBufferSource(),g=ctx.createGain()
 s.buffer=buffer;s.loop=loop
 s.connect(g);g.connect(out)
 const t=ctx.currentTime
 g.gain.setValueAtTime(0,t)
 g.gain.linearRampToValueAtTime(gain,t+(loop?.24:.015))
 s.onended=()=>{s.disconnect();g.disconnect()}
 s.start(t,offset%buffer.duration)
 return {s,g,t:t-offset}
}
function jawAt(buffer,t){
 if(!buffer||t<0||t>buffer.duration)return 0
 const a=buffer.getChannelData(0),n=Math.floor(t*buffer.sampleRate)
 const h=buffer.sampleRate*.026
 let e=0,count=0
 for(let i=Math.max(0,Math.floor(n-h));i<Math.min(n+h,a.length);i+=5){e+=Math.abs(a[i]);count++}
 return Math.min(1,Math.max(0,Math.pow(e/Math.max(1,count)*6.3,.61)-.038))
}
// An independent programme clock keeps subtitles, music and the performer's
// mouth in step, including after tab switches and a mid-sentence pause.
export function receiver(sound,{line,done,warning}){
 let bus=null,song=null,voice=null,foley=null,score=null,town=0,order=0,index=-1,queue=[],gap=0,head=0,position=0
 let playing=false,loading=false,paused=false,stamp=0,pending=false,hidden=false,lastDuck=-1,wasEnabled=false
 const plus=enhanced()
 const clock=()=>bus&&bus.ctx.state==='running'?bus.ctx.currentTime:performance.now()/1000
 function silence(){
  fade(voice);fade(foley);fade(song,.054)
  voice=song=foley=null
 }
 function hold(){
  if(!playing)return
  if(!paused&&!hidden)step()
  silence()
 }
 function vocals(){
  const row=queue[index]
  if(!playing||!row||position<0||position>=row.dur||!bus||!sound.pref.enabled||hidden||paused)return
  if(row.buffer&&sound.pref.speech)voice=play(bus.ctx,bus.talk,row.buffer,position,false,.97)
 }
 function backing(){
  if(!playing||!bus||!score||!sound.pref.enabled||hidden||paused)return
  song=play(bus.ctx,bus.master,score,head,true,sound.pref.music/100*(voice?.26:.91))
  lastDuck=-1
 }
 function stage(){
  const item=queue[index]
  if(item){
   line(item.part)
   vocals()
  }else{
   const end=queue.at(-1)?.part
   queue=[];index=-1;line('');if(end)done(end)
  }
 }
 function step(){
  if(!playing||loading||hidden||paused)return
  const ref=clock(),dt=Math.max(0,ref-stamp)
  stamp=ref;head=song&&bus?Math.max(0,bus.ctx.currentTime-song.t):head+dt
  if(index>=0){
   const row=queue[index],before=position
   position=voice?Math.max(0,bus.ctx.currentTime-voice.t):position+dt
   if(before<0&&position>=0){
    // A slow draw can cross the cue point by a sizeable fraction of a
    // second. Start at the very first sample, including the initial consonant.
    position=0;stage()
   }
   if(row&&position>=row.dur){
    fade(voice);voice=null
    if(++index<queue.length){position=-gap;line('')}
    else stage()
   }
  }
  if(song){
   const next=!!voice
   if(lastDuck!==next){ramp(song.g,sound.pref.music/100*(next?.253:.922),next?.048:.28);lastDuck=next}
  }
 }
 function initBus(){
  if(sound.pref.enabled)sound.unlock()
  bus=sound.festivalMixer?.()||null
  wasEnabled=!!sound.pref.enabled
  ramp(bus?.pages,.00001,.045)
  stamp=clock()
 }
 async function tune(t,origin,parts,host=0){
  const changed=!playing||town!==t
  const id=++order
  if(changed){silence();head=0;score=null;initBus()}
  else{
   step();fade(voice);fade(foley);voice=foley=null
   if(!bus&&sound.pref.enabled)initBus()
  }
  town=t;playing=true;paused=false;loading=true;hidden=document.hidden;pending=false
  index=-1;queue=[];position=0
  const ctx=bus?.ctx
  const load=(k,enabled=true)=>ctx&&enabled&&sound.pref.enabled?bufferFor(ctx,k,true):Promise.resolve(null)
  const list=parts.map(part=>{
   const ann=part==='d'
   const key=ann?(plus?'e':'d')+number(host):part+number(origin)
   return {part,key,dur:ann?radio[host].seconds:letters[origin].seconds[part]}
  })
  line('load')
  const fx=plus&&parts.includes('d')&&sound.pref.effect>0
  const shouldScore=sound.pref.music>0,shouldSpeak=sound.pref.speech>0
  const [atlas,effect,...voices]=await Promise.all([score||load(track(t),shouldScore),fx?load('f'+number(host)):null,...list.map(o=>load(o.key,shouldSpeak))])
  if(order!==id||!playing)return
  if(song&&bus){head=Math.max(0,bus.ctx.currentTime-song.t)}
  score=atlas
  pending=!!sound.pref.enabled&&(!ctx||shouldScore&&!score||shouldSpeak&&voices.some(v=>!v)||fx&&!effect)
  if(pending)warning()
  list.forEach((row,i)=>{row.buffer=voices[i];if(row.buffer)row.dur=row.buffer.duration})
  queue=list;index=queue.length?0:-1;loading=false
  stamp=clock();gap=.342
  position=effect?-.487:-.123
  if(!song)backing()
  if(effect&&!paused&&!hidden)foley=play(ctx,bus.effects,effect,0,false,1.13)
  line('')
 }
 function reset(){
  ++order;silence();playing=false;paused=false;loading=false;index=-1;score=null;queue=[];head=0
  if(bus)ramp(bus.pages,1,.24)
  bus=null
 }
 function pause(v){
  if(paused===v||!playing)return
  if(v){hold();paused=true}
  else{paused=false;stamp=clock();backing();vocals()}
 }
 function focus(){
  if(!playing)return
  if(document.hidden){hold();hidden=true}
  else{hidden=false;stamp=clock();backing();vocals()}
 }
 document.addEventListener('visibilitychange',focus)
 window.addEventListener('pagehide',reset)
 return {tune,reset,pause,plus,get paused(){return paused},get loading(){return loading},get missing(){return pending},
  get runtime(){return head},get enabled(){return wasEnabled},
  tick(){
   step()
   const part=queue[index]?.part
   return {
    jaw:voice&&part!=='d'?jawAt(voice.s.buffer,position):0,
    phase:position<0||loading?'':part||'',
    ratio:head/(score?.duration||letters[town].seconds.s)%1,
    head,started:position>=0&&index>=0
   }
  }
 }
}
