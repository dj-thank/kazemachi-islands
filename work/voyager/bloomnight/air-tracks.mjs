// Every cue is original audio, available as a local bank or a site with lazy loading.
// The portable edition never needs a server, microphone or network connection.
import album from '../../../atelier/post.json' with {type:'json'}
export const {letters,radio,rituals}=album
export const number=t=>String(t).padStart(3,'0')
export const track=t=>'s'+number(t)
export const enhanced=()=>!!document.getElementById('air-e000')
const local=()=>!!document.getElementById('air-s000')
const cache=new Map(),misses=new Map()
let owner=null
export function audioBytes(key){
 if(!/^(?:[sabcq]\d{3}|[def]0[01]\d)$/.test(key))return Promise.reject(Error('Invalid recording'))
 const node=document.getElementById('air-'+key)
 if(node){
  const data=node.textContent.trim()
  if(Uint8Array.fromBase64)return Promise.resolve(Uint8Array.fromBase64(data).buffer)
  const raw=atob(data),v=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)v[i]=raw.charCodeAt(i)
  return Promise.resolve(v.buffer)
 }
 if(local()||location.protocol==='file:')return Promise.reject(Error('Missing recording: '+key))
 const addr=new URL('./audio/'+key+'.mp3',location.href)
 const timer=AbortSignal.timeout?.(12000)
 return fetch(addr,{signal:timer,credentials:'omit',mode:'same-origin',redirect:'error'}).then(r=>{
  if(!r.ok||!(r.headers.get('content-type')||'').includes('audio/')&&r.headers.get('content-type')?.includes('text/html'))throw Error('Cannot open '+key)
  return r.arrayBuffer()
 })
}
export const available=key=>!misses.has(key)||performance.now()>misses.get(key)
export function bufferFor(ctx,key,retry=false){
 if(owner!==ctx){cache.clear();owner=ctx}
 if(!ctx)return Promise.resolve(null)
 if(!retry&&!available(key))return Promise.resolve(null)
 if(cache.has(key)){
  const v=cache.get(key)
  cache.delete(key);cache.set(key,v)
  return v
 }
 const next=Promise.resolve().then(()=>audioBytes(key)).then(b=>ctx.decodeAudioData(b)).then(buffer=>{
  if(buffer.length<1024||buffer.duration>45)throw Error('Unexpected clip length')
  misses.delete(key);return buffer
 }).catch(()=>{
  if(cache.get(key)===next)cache.delete(key)
  misses.set(key,performance.now()+45000)
  return null
 })
 cache.set(key,next)
 const k=key[0]==='s'
 const keys=[...cache.keys()].filter(s=>(s[0]==='s')===k)
 if(keys.length>(k?2:9))cache.delete(keys[0])
 return next
}
// Keep the plaza's dancers and the two players responding to what is actually
// heard. Four unsigned samples per frame are the contract with stageNotes().
export function performanceTape(buffer){
 const a=buffer.getChannelData(0),b=buffer.numberOfChannels>1?buffer.getChannelData(1):a
 const size=Math.ceil(buffer.length/buffer.sampleRate*25),tape=new Uint8Array(size*4)
 const amp=x=>Math.min(255,Math.round(255*Math.sqrt(x*2.8)))
 for(let j=0;j<size;j++){
  const i0=Math.floor(j*a.length/size),end=Math.floor((j+1)*a.length/size)
  let l=0,r=0,y=0,bass=0,pitch=0
  for(let i=i0;i<end;i+=4){
   const d=(a[i]+b[i])*.5
   y+=(d-y)*.065
   l+=Math.abs(a[i]);r+=Math.abs(b[i]);bass+=Math.abs(y);pitch+=Math.abs(d-y)
  }
  const n=4/Math.max(1,end-i0)
  tape.set([amp(bass*n*1.9),amp(l*n),amp(r*n),amp(pitch*n*1.65)],j*4)
 }
 return tape
}
