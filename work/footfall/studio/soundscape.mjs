import {bufferFor,track,available,letters,performanceTape} from 'islands:air-tracks'
import {read,save} from './social.mjs'
import {topic} from './sky-games.mjs'
import script from './lines.json' with {type:'json'}
const {min,max,round,abs,sin,PI:pi,hypot}=Math
const assets=typeof TOWN_SOUNDS==='undefined'?{music:{},voice:{}}:TOWN_SOUNDS
const volume=v=>min(1,max(0,v/100))
const DEFAULT={music:61,speech:81,effect:51,enabled:true,dynamic:true}
import {scenes} from './track-info.mjs'
import {stageNotes} from './performance.mjs'
const music=Object.fromEntries(Object.entries(assets.music).map(([k,v])=>[k,{scene:scenes[k],title:v.title}]))
function choose(at){
 const {id,phase,j,air,street,band}=at
 const zone=topic(id)
 if(j&&j.stage!=='approach'&&!j.walking)return 'ride'
 if(air||j?.walking&&j.stage==='enroute')return 'sky'
 if(zone===5||band)return phase===1?'encore':'concert'
 if(phase===2)return 'night'
 if(phase===1)return 'encore'
 if(street)return 'plaza'
 if(id<0)return 'port'
 if([1,2,4,6].includes(zone))return 'garden'
 if([3,8,9].includes(zone))return 'water'
 return 'port'
}
export async function decodeClip(ctx,payload){
 if(!payload.startsWith('/art/'))return ctx.decodeAudioData(bytes(payload))
 const res=await fetch(payload,{mode:'same-origin',redirect:'error',signal:AbortSignal.timeout?.(15000)})
 if(!res.ok)throw Error('Clip unavailable')
 return ctx.decodeAudioData(await res.arrayBuffer())
}
export function bytes(b64){
 const data=atob(b64)
 const out=new Uint8Array(data.length)
 for(let i=0;i<out.length;i++)out[i]=data.charCodeAt(i)
 return out.buffer
}
export function townSound({active,caption,externalMute,footstep}){
 const old=read('town.volume.v1',{})
 const pref={...DEFAULT}
 for(const k of ['music','speech','effect'])if(Number.isFinite(old?.[k]))pref[k]=round(100*volume(old[k]))
 if(typeof old?.dynamic==='boolean')pref.dynamic=old.dynamic
 pref.enabled=read('muteAll',false)!==true
 const health=document.querySelector('meta[name="kazemachi-voice"]')&&location.protocol==='http:'&&['localhost','127.0.0.1'].includes(location.hostname)?'checking':'offline'
 const sound={pref,tracks:music,current:'',override:'auto',refresh:null,status:'',health}
 let ctx=null,unlocking=false,duck=null,master=null,bed=null,talk=null,effects=null
 let phase={id:0,phase:0},voice=0,cue=0,channel=null,foreground=null,pending=null
 let clack=0,clicks=null,keyStamp=null,performanceAt=null
 let bell=null,token=0,bellFade=null
 const memory=new Map()
 const statusListeners=new Set()
 sound.onStatus=fn=>{statusListeners.add(fn);return ()=>statusListeners.delete(fn)}
 function state(t){sound.status=t;sound.refresh?.();for(const fn of statusListeners)fn(t)}
 function graph(){
  if(ctx)return ctx
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return null
  try{
   ctx=new Audio({latencyHint:'interactive'})
   const g=(parent,gain)=>{const x=ctx.createGain();x.gain.value=gain;x.connect(parent);return x}
   master=g(ctx.destination,0);duck=g(master,1);bed=g(duck,.42);talk=g(master,.84);effects=g(master,.33);bellFade=g(effects,1)
   // Only transport effects use a short burst of band-limited noise.
   // All songs and spoken clips come from the actual model renders.
   const n=round(ctx.sampleRate*.145)
   clicks=ctx.createBuffer(1,n,ctx.sampleRate)
   const samples=clicks.getChannelData(0)
   let x=0
   for(let i=0;i<n;i++){
    x=x*.77+(Math.random()-.5)*.45
    samples[i]=(x+.14*sin(2*pi*94*i/ctx.sampleRate))*Math.exp(-i/n*5.6)
   }
  }catch(e){ctx=null;state('このブラウザでは音声を再生できません')}
  return ctx
 }
 function ramp(node,value,t=.14){
  if(!node)return
  const p=node.gain,time=ctx.currentTime
  p.cancelScheduledValues(time);p.setTargetAtTime(value,time,t)
 }
 function adjust(){
  if(!ctx)return
  ramp(master,active()&&pref.enabled&&!document.hidden?.91:0,.06)
  ramp(bed,volume(pref.music)*((music[sound.current]?.scene==='音楽堂'||sound.override!=='auto')?.91:.65),.21)
  ramp(talk,volume(pref.speech)*1.17,.035)
  ramp(effects,volume(pref.effect)*.82,.14)
 }
 async function unlock(){
  if(!active()||!pref.enabled||!graph())return
  if(ctx.state==='suspended'&&!unlocking){
   unlocking=true
   try{await ctx.resume()}catch{}finally{unlocking=false}
  }
  adjust();startScore()
 }
 function stop(source,sec=0){
  if(!source)return
  try{source.stop(ctx.currentTime+sec)}catch{}
 }
 function cancel(clear=true){
  voice++
  pending?.abort();pending=null
  stop(channel);channel=null
  if(clear)caption('',0)
  if(ctx){ramp(duck,bell?.34:1,.32);ramp(bellFade,1,.19)}
  state('')
 }
 function mute(){
  pref.enabled=!pref.enabled
  externalMute(!pref.enabled)
  if(pref.enabled)unlock()
  else{cancel();hushBell()}
  adjust();sound.refresh?.()
 }
 function set(key,value){
  if(key==='dynamic'){pref.dynamic=!!value;if(!pref.dynamic)cancel()}
  else if(['music','speech','effect'].includes(key)){
   pref[key]=round(volume(value)*100)
   if(key==='speech'&&!pref.speech)cancel()
   if(key==='music'&&pref.music)unlock()
   if(key==='effect'&&!pref.effect)hushBell()
  }
  save('town.volume.v1',pref);adjust();sound.refresh?.()
 }
 function buffer(k,base){
  if(!ctx||!base)return Promise.resolve(null)
  if(!memory.has(k)){
   const promise=decodeClip(ctx,base).catch(()=>{memory.delete(k);state('この音声を読み込めませんでした');return null})
   memory.set(k,promise)
   const major=[...memory.keys()].filter(k=>k.startsWith('score:'))
   if(major.length>3)memory.delete(major[0])
  }
  const value=memory.get(k);memory.delete(k);memory.set(k,value)
  return value
 }
 async function startScore(){
  if(!active()||!ctx||!pref.enabled||document.hidden||!pref.music)return
  const wanted=sound.override!=='auto'?sound.override:performanceAt?.track||choose(phase)
  const town=phase.id+1
  const own=sound.neighbourhood&&phase.street&&!phase.air&&!phase.j&&!phase.band&&!performanceAt&&sound.override==='auto'&&!!letters[town]&&available(track(town))
  const key=own?track(town):assets.music[wanted]?wanted:Object.keys(assets.music)[0]
  if(!key||key===keyStamp)return
  keyStamp=key
  const pass=++cue
  const data=await (own?bufferFor(ctx,key):buffer('score:'+key,assets.music[key].base))
  if(pass!==cue)return
  if(!data){keyStamp=null;return}
  const g=ctx.createGain(),s=ctx.createBufferSource()
  const t=ctx.currentTime;s.buffer=data;s.loop=true;s.connect(g);g.connect(bed)
  if(foreground){ramp(foreground.g,0,.36);stop(foreground.s,2.35)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+(foreground?1.25:.55))
  s.onended=()=>{s.disconnect();g.disconnect()}
  s.start(t)
  foreground={s,g,key,t,duration:data.duration,tape:own?performanceTape(data):new Uint8Array(bytes(assets.music[key].motions))};sound.townMusic=own?letters[town].music:'';sound.current=key;adjust();sound.refresh?.()
 }
 function play(id){
  if(id!=='auto'&&!music[id]){state('音源の読込が完了していません');return}
  if(!pref.enabled)mute()
  if(!pref.music)set('music',DEFAULT.music)
  performanceAt=null;sound.override=id;keyStamp=null;unlock();sound.refresh?.()
 }
 // A live performance belongs to this bandstand. It must not restart
 // the same tune or take the listener's mute preference away.
 function perform(track){
  if(!music[track])return false
  sound.override='auto';performanceAt={track,day:phase.phase}
  if(pref.enabled&&pref.music)unlock()
  sound.refresh?.()
  return true
 }
 function hushBell(){
  token++
  if(bell){stop(bell);bell=null}
  if(ctx)ramp(duck,channel?.21:1,.22)
 }
 async function chime(){
  if(!active()||!pref.enabled||!pref.effect||!assets.cues?.bell||!graph())return
  hushBell();const ticket=token
  unlock()
  const data=await buffer('cue:bell',assets.cues.bell)
  if(!data||ticket!==token||!active()||!pref.enabled||!pref.effect)return
  const node=ctx.createBufferSource()
  bell=node;node.buffer=data;node.connect(bellFade)
  ramp(duck,channel?.18:.34,.067);ramp(bellFade,channel?.28:1,.044)
  node.onended=()=>{
   node.disconnect()
   if(bell===node){bell=null;ramp(duck,channel?.21:1,.46)}
  }
  node.start()
 }
 function turnOff(){
  cancel();hushBell();cue++;keyStamp=null;performanceAt=null;sound.override='auto';sound.current=''
  if(foreground){ramp(foreground.g,0,.056);stop(foreground.s,.38);foreground=null}
  if(ctx)ramp(master,0,.036)
 }
 function speakBuffer(data,line,tag,status){
  if(!data||tag!==voice||!active()||!pref.enabled)return
  stop(channel)
  const node=ctx.createBufferSource()
  channel=node;node.buffer=data;node.connect(talk)
  ramp(duck,.21,.052);ramp(bellFade,.28,.057)
  caption(line,Math.max(1940,data.duration*1000+410))
  state(status)
  node.onended=()=>{
   node.disconnect()
   if(channel===node){
    channel=null;ramp(duck,bell?.34:1,.27);ramp(bellFade,1,.145)
    if(voice===tag&&sound.status===status)state('')
   }
  }
  node.start(ctx.currentTime+.052)
 }
 async function sample(key,force=true){
  const [i,line]=script.clips[key]||[]
  if(!line)return
  if(force&&!pref.enabled)mute()
  cancel();const tag=voice
  caption(line,2520)
  if(!pref.enabled||!pref.speech||!graph())return
  unlock()
  const data=await buffer('voice:'+key,assets.voice[key])
  speakBuffer(data,line,tag,'収録音声を再生中')
  return tag
 }
 const request=async(line,index,tag)=>{
  const task=new AbortController()
  pending=task
  const timer=setTimeout(()=>task.abort(),180000)
  try{
   state('このPCで合成しています…')
   const r=await fetch('/voice',{method:'POST',headers:{'Content-Type':'application/json'},signal:task.signal,body:JSON.stringify({text:line,voice:index})})
   if(!r.ok){
    const err=Error(r.status===429||r.status===409?'別の音声を合成中です。少し待ってお試しください。':'音声を生成できませんでした。')
    throw err
   }
   const raw=await r.arrayBuffer()
   if(tag!==voice)return
   const rendered=await ctx.decodeAudioData(raw)
   if(tag===voice&&channel){
    const old=channel
    await new Promise(resolve=>old.addEventListener('ended',resolve,{once:true}))
   }
   speakBuffer(rendered,line,tag,'CPU で生成した音声を再生中')
  }catch(e){
   if(tag===voice)state(e.name==='AbortError'?'合成が時間内に終わりませんでした':e.message)
  }finally{
   clearTimeout(timer)
   if(pending===task){pending=null;sound.refresh?.()}
  }
 }
 async function readLine(line,index=0){
  if(sound.health!=='ready')return
  line=line.trim()
  if(!line||line.length>120){state('120文字までの文を入力してください');return}
  if(!pref.enabled)mute()
  if(!pref.speech)set('speech',DEFAULT.speech)
  cancel()
  if(!graph())return
  unlock()
  await request(line,index,voice)
 }
 async function say(key,more='',force=false){
  if(force&&!pref.speech)set('speech',DEFAULT.speech)
  const tag=await sample(key,force)
  if(tag!==voice||!pref.enabled||!pref.speech||!active()||!more||!pref.dynamic||sound.health!=='ready'||!ctx)return
  if(more.replace(/\s/g,'')===script.clips[key][1].replace(/\s/g,''))return
  const task=more.normalize('NFKC').slice(0,120)
  await request(task,script.clips[key][0],tag)
 }
 async function detect(){
  if(!document.querySelector('meta[name="kazemachi-voice"]')||location.protocol!=='http:'||!['localhost','127.0.0.1'].includes(location.hostname))return
  try{
   const r=await fetch('/voice-info',{cache:'no-store'})
   const profile=r.ok&&await r.json()
   sound.health=profile?.engine==='Irodori'&&profile?.cpu===true?'ready':'offline'
   sound.residents=sound.health==='ready'&&profile.residents===1000
  }catch{sound.health='offline'}
  sound.refresh?.()
 }
 function wheels(seconds){
  const r=ctx.createBufferSource(),p=ctx.createGain()
  r.buffer=clicks;r.playbackRate.value=.78+Math.random()*.24
  p.gain.value=.16
  r.connect(p);p.connect(effects);r.start(ctx.currentTime+seconds)
  r.onended=()=>{p.disconnect();r.disconnect()}
 }
 function update(id,phaseOfDay,j,air,dt,street=false,stageDistance=Infinity){
  // The duet comes into earshot before the visitor reaches the piano.
  // Different entry and exit radii keep the music steady at the boundary.
  const band=street&&!j&&!air&&stageDistance<(phase.band&&phase.id===id?8.6:6.42)
  const nearStage=stageDistance<9.8
  if(phase.id!==id||j&&j.stage!=='approach'&&!phase.journeyStarted)sound.override='auto'
  if(performanceAt&&(phase.id!==id||phaseOfDay!==performanceAt.day||!nearStage||air||j))performanceAt=null
  phase={id,phase:phaseOfDay,j,air,street,band,journeyStarted:!!(j&&j.stage!=='approach')}
  if(!ctx||!pref.enabled)return
  startScore()
  if(j?.stage==='enroute'&&!j.walking&&pref.effect){
   clack-=dt
   if(clack<=0&&dt>0){wheels(0);wheels(.109);clack=.343+.15*abs(2*j.travel-1)**3}
  }
  if(!air&&!j&&street&&pref.music&&foreground&&stageDistance<35){
   return {...stageNotes(foreground.tape,ctx.currentTime-foreground.t,foreground.duration),id}
  }
 }
 function stamp(fast){
  if(active()&&pref.enabled&&pref.effect&&ctx)footstep(fast,volume(pref.effect))
 }
 function sync(){pref.enabled=read('muteAll',false)!==true;adjust();sound.refresh?.()}
 window.addEventListener('keydown',unlock,true)
 window.addEventListener('pointerdown',unlock,true)
 document.addEventListener('visibilitychange',()=>{adjust();if(!document.hidden&&ctx)unlock()})
 window.addEventListener('pagehide',turnOff)
 Object.assign(sound,{update,mute,set,detect,say,sample,read:readLine,play,perform,unlock,turnOff,cancel,sync,stamp,chime,hushBell})
 Object.defineProperty(sound,'speaking',{get(){return !!(channel||pending)}})
 Object.defineProperty(sound,'live',{get(){return pref.dynamic&&sound.health==='ready'}})
 detect();return sound
}

