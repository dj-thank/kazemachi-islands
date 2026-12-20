// The overview and the streets share the embedded score. Wind, footfalls and
// short navigation cues are mixed independently of the recorded music.
import {bytes} from './soundscape.mjs'
import {read} from './social.mjs'
const music=typeof TOWN_SOUNDS==='undefined'?{}:TOWN_SOUNDS.music
const notes=[0,7,12,14,16,19,21,24,26,28,31,33,36]
const hz=m=>146.83238396*2**(m/12)
export function airScore(){
 let ctx,volume,wind,filter,panner,echo,feedback,enabled=false,inside=true,lastTone=-1
 let mode=0,playing=null,waiting='',serial=0
 const cache=new Map()
 async function score(){
  if(!audible()||!ctx)return
  const key=['port','encore','night'][mode]
  const value=music[key]||music.plaza
  if(!value||waiting===key||playing?.key===key&&!waiting)return
  const token=++serial
  waiting=key
  try{
   if(!cache.has(key))cache.set(key,ctx.decodeAudioData(bytes(value.base)))
   const data=await cache.get(key)
   if(token!==serial||!audible())return
   const src=ctx.createBufferSource(),mix=ctx.createGain(),t=ctx.currentTime
   src.buffer=data;src.loop=true;mix.gain.value=0;src.connect(mix);mix.connect(volume)
   const n=Number(read('town.volume.v1',{})?.music??61)
   mix.gain.setTargetAtTime(Number.isFinite(n)?Math.min(1,Math.max(0,n/100)):.61,t,.31)
   src.onended=()=>{src.disconnect();mix.disconnect()}
   if(playing){
    playing.mix.gain.setTargetAtTime(0,t,.28)
    playing.src.stop(t+1.64)
   }
   src.start();playing={key,src,mix}
  }catch{cache.delete(key)}
  finally{if(token===serial)waiting=''}
 }
 function setup(){
  if(ctx)return
  const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
  if(!Audio)throw Error('AudioContext unavailable')
  ctx=new Audio({latencyHint:'interactive'})
  volume=ctx.createGain();volume.gain.value=0
  const guard=ctx.createDynamicsCompressor()
  guard.threshold.value=-17;guard.ratio.value=5;guard.knee.value=10
  volume.connect(guard);guard.connect(ctx.destination)
  const n=ctx.sampleRate*4,buffer=ctx.createBuffer(1,n,ctx.sampleRate)
  let noise=buffer.getChannelData(0),seed=75,white=0
  for(let j=0;j<n;j++){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   white=.94*white+.06*(2*seed/4294967296-1)
   noise[j]=white*2.3
  }
  const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true
  wind=ctx.createGain();wind.gain.value=.035
  filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=390;filter.Q.value=.66
  panner=ctx.createStereoPanner()
  src.connect(filter);filter.connect(wind);wind.connect(panner);panner.connect(volume);src.start()
  echo=ctx.createDelay(.8);echo.delayTime.value=.37
  feedback=ctx.createGain();feedback.gain.value=.19
  echo.connect(feedback);feedback.connect(echo);feedback.connect(volume)
 }
 function ping(freq,start,decay,amp,pan=0,bright=false){
  const p=ctx.createStereoPanner();p.pan.value=pan;p.connect(volume);p.connect(echo)
  const n=bright?3:2
  for(let j=0;j<n;j++){
   const o=ctx.createOscillator(),g=ctx.createGain()
   o.type='sine';o.frequency.value=freq*[1,2.003,3.995][j]
   const len=decay*(j?.46:1)
   const a=g.gain
   a.setValueAtTime(.00001,start)
   a.exponentialRampToValueAtTime(amp*[1,.17,.065][j],start+(bright?.016:.068))
   a.exponentialRampToValueAtTime(.00001,start+len)
   o.connect(g);g.connect(p);o.start(start);o.stop(start+len+.04)
   o.onended=()=>{o.disconnect();g.disconnect()}
  }
 }
 function audible(){return enabled&&inside&&!document.hidden}
 function mix(){
  if(!ctx)return
  const now=ctx.currentTime,on=audible()
  volume.gain.cancelScheduledValues(now)
  volume.gain.setTargetAtTime(on?.58:0,now,on?.15:.036)
  if(on){ctx.resume().catch(()=>{});score()}
  else if(document.hidden)ctx.suspend().catch(()=>{})
 }
 function call(i){
  if(!audible()||!ctx)return
  const t=ctx.currentTime+.017
  for(const [j,note] of [[0,i+3],[1,i+5],[2,i+6]])
   ping(hz(notes[note%notes.length]+(mode===1?-5:mode===2?-2:0)),t+j*.16,2.02,.075-j*.012,(j-1)*.37,true)
 }
 async function set(value){
  if(value){
   setup()
   await ctx.resume()
   if(ctx.state!=='running')throw Error('音の再生を開始できません')
  }
  enabled=value;mix()
  if(value)call(2)
  return enabled
 }
 function tick(cam,speed,phase){
  if(!audible()||!ctx)return
  const t=ctx.currentTime
  if(t-lastTone>.11||lastTone<0){
   lastTone=t
   filter.frequency.setTargetAtTime(260+speed*360+Math.max(0,Math.min(165,cam.position.y*.64)),t,.37)
   wind.gain.setTargetAtTime(.053+speed*.117,t,.48)
   panner.pan.setTargetAtTime(.42*Math.sin(t*.29),t,.74)
  }
  score()
 }
 document.addEventListener('visibilitychange',mix)
 return {set,tick,call,get active(){return enabled},setLight(v){mode=v;call(1+v);score()},enter(v){inside=v;mix()}}
}
