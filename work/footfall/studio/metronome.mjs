import {chords,beatMs} from './ensemble.mjs'
import {sounds} from './signals.mjs'
// The five in-house mono WAVs share a 44-byte PCM header. Decode once, on a gesture.
// Audio uses the context's clock, independently of render frame rate. Only edits
// are sent across the network. Browsers on the same machine share the beat epoch.
export function metronome({paint,players,fail,silent=()=>false}){
 let context,buffers,interval,scheduled=-1,painted=-1,enabled=false,revision=0
 const active=new Set()
 function tick(){
 if(!enabled)return
 const now=Date.now(),n=Math.floor(now/beatMs),playersNow=players()
 // The visible beat and stamp are independent of the audio device.
 if(n!==painted){painted=n;paint(n%8,chords(playersNow,n%8))}
 if(silent()||context?.state!=='running'){scheduled=n;return}
 if(n>scheduled+1||Math.abs(n-scheduled)>3)scheduled=n-1
 for(let event=scheduled+1;event*beatMs<now+180;event++){
 const tones=chords(playersNow,event%8),start=context.currentTime+Math.max(0,(event*beatMs-now)/1000)
 for(let i of tones){
 const src=context.createBufferSource(),gain=context.createGain()
 src.buffer=buffers[i];gain.gain.value=.365/Math.sqrt(tones.length)
 src.connect(gain).connect(context.destination)
 const entry={src,start,gain};active.add(entry);src.onended=()=>{active.delete(entry);src.disconnect();gain.disconnect()}
 src.start(start)
 }
 scheduled=event
 }
 }
 function silence(){
 for(let e of active){
 e.gain.gain.cancelScheduledValues(context.currentTime);e.gain.gain.setTargetAtTime(0,context.currentTime,.007)
 e.src.stop(context.currentTime+.022)
 }
 active.clear()
 }
 function stop(){
 revision++;enabled=false;clearInterval(interval);interval=undefined;scheduled=painted=-1;silence();paint(-1,[])
 }
 function refresh(){
 if(!enabled)return
 silence();const n=Math.floor(Date.now()/beatMs)
 scheduled=n;paint(n%8,chords(players(),n%8));tick()
 }
 function audio(epoch){
 if(silent())return
 try{
 if(!context){
 context=new AudioContext()
 buffers=sounds.slice(0,5).map(s=>{
 const bytes=s.wave(),data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const count=(bytes.length-44)/2,b=context.createBuffer(1,count,data.getUint32(24,true)),v=b.getChannelData(0)
 for(let i=0;i<count;i++)v[i]=data.getInt16(44+i*2,true)/32768
 return b
 })
 }
 context.resume().then(()=>{if(enabled&&epoch===revision)tick()}).catch(()=>{if(enabled&&epoch===revision&&!silent())fail()})
 }catch{if(enabled&&epoch===revision&&!silent())fail()}
 }
 function start(){
 if(enabled)return
 enabled=true;revision++;painted=scheduled=Math.floor(Date.now()/beatMs)
 interval=setInterval(tick,35);audio(revision)
 }
 function soundChanged(){
 if(!enabled)return
 revision++;silence();scheduled=Math.floor(Date.now()/beatMs)
 if(!silent())audio(revision)
 }
 addEventListener('pagehide',stop)
 return {start,stop,refresh,soundChanged,get running(){return enabled}}
}
