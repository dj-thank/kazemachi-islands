// SPDX-License-Identifier: MIT
// An isolated copy of the packed server. No external host or remote target.
import {fork} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Agent,request} from 'node:http'
import {brotliDecompressSync,gunzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'
const count=process.argv.includes('--crowd')?1000:32
const width=Math.min(48,count)
const site=new URL('../dist/portable/',import.meta.url)
const raw=readFileSync(new URL('dist/風待ち群島_空に咲く夜.html',site))
const sha=b=>createHash('sha256').update(b).digest('hex')
const child=fork(fileURLToPath(new URL('./crowd-host.mjs',import.meta.url)),[],{
 env:{...process.env,KAZEMACHI_TEST_SQLITE:'0',KAZEMACHI_TEST_PACKED:'1'},
 stdio:['ignore','inherit','inherit','ipc'],windowsHide:true
})
const clients=Array.from({length:count},()=>new Agent({keepAlive:true,maxSockets:1,maxFreeSockets:1}))
const sockets=new Set(),encoding=i=>i%5===4?'gzip':'br'
const limit=setTimeout(()=>{for(const a of clients)a.destroy();if(child.connected)child.disconnect();process.exit(1)},300000)
const times=stamps=>{
 const v=stamps.sort((a,b)=>a-b)
 return [.5,.95,.99,1].map(x=>Math.round(v[Math.ceil(x*v.length)-1]*10)/10)
}
let port,opened=0,peak=0,bytes=0,retried=0
function ask(i,op='GET',path='/',added={},collect=false){
 return new Promise((ok,no)=>{
  const tick=performance.now(),agent=clients[i]
  const q=request({host:'127.0.0.1',port,method:op,path,agent,headers:{'Accept-Encoding':encoding(i),...added}},r=>{
   const h=createHash('sha256'),parts=[]
   let n=0
   r.on('data',b=>{bytes+=b.length;n+=b.length;h.update(b);if(collect)parts.push(b)})
   r.on('error',no)
   r.on('end',()=>ok({status:r.statusCode,hash:h.digest('hex'),ms:performance.now()-tick,
    headers:r.headers,n,raw:collect?Buffer.concat(parts):null}))
  })
  q.on('socket',s=>{
   if(sockets.has(s))return
   sockets.add(s)
   let accepted=false
   s.on('connect',()=>{accepted=true;opened++;peak=Math.max(peak,opened)})
   s.on('close',()=>{if(accepted)opened--})
  })
  q.setTimeout(75000,()=>q.destroy(Error('local transfer exceeded time budget')))
  q.on('error',no);q.end()
 })
}
async function read(i,...args){
 try{return await ask(i,...args)}
 catch(e){
  if(!['ECONNRESET','EPIPE'].includes(e.code))throw e
  retried++;await wait(31);return ask(i,...args)
 }
}
async function wave(parallel,step){
 let next=0,active=0,high=0
 const begin=performance.now(),timings=[]
 async function runner(){
  while(next<count){
   active++;high=Math.max(active,high)
   timings.push(await step(next++));active--
  }
 }
 await Promise.all(Array.from({length:parallel},runner))
 assert.equal(timings.length,count)
 return {responses:timings.length,maxRequests:high,elapsedMs:Math.round(performance.now()-begin),ms50_95_99_Max:times(timings)}
}
try{
 const ready=once(child,'message')
 const lost=once(child,'exit').then(([code])=>({code}))
 const first=await Promise.race([ready,lost])
 assert(first[0]?.port,'Could not start packed game')
 port=first[0].port
 const tags={}
 for(const i of [0,4]){
  const x=await read(i,'GET','/',{},true),enc=encoding(i)
  assert.equal(x.status,200);assert.equal(x.headers['content-encoding'],enc)
  assert.equal(sha(enc==='br'?brotliDecompressSync(x.raw):gunzipSync(x.raw)),sha(raw))
  tags[enc]={hash:x.hash,etag:x.headers.etag,size:x.n}
 }
 const before=bytes
 const matches=(x,i,c)=>{assert.equal(x.status,c);assert.equal(x.headers.etag,tags[encoding(i)].etag);return x.ms}
 const wave1=await wave(count,async i=>matches(await read(i,'HEAD'),i,200))
 const initialConnected=opened
 console.log('local handshake',initialConnected,wave1)
 const cached=await wave(count,async i=>matches(await read(i,'GET','/',{'If-None-Match':tags[encoding(i)].etag}),i,304))
 assert.equal(bytes,before)
 const partial=await wave(count,async i=>{
  const name='audio/s'+String(i%501).padStart(3,'0')+'.mp3'
  const x=await read(i,'GET','/'+name,{Range:'bytes=1024-3071'})
  assert.equal(x.status,206);assert.equal(x.n,2048)
  assert.equal(x.hash,sha(readFileSync(new URL(name,site)).subarray(1024,3072)))
  return x.ms
 })
 const start=bytes
 const cold=await wave(width,async i=>{
  const x=await read(i)
  assert.equal(x.hash,tags[encoding(i)].hash);assert.equal(x.n,tags[encoding(i)].size)
  if((i+1)%200===0)console.log('complete compressed copies',i+1)
  return matches(x,i,200)
 })
 const status=once(child,'message')
 child.send('read')
 const [{rssMB,loopP99}]=await status
 const report={count,initialConnected,peakConnections:peak,pageBytes:raw.length,pageHash:sha(raw),encoded:{br:tags.br.size,gzip:tags.gzip.size},
  wave1,cached,partial,cold,downloadBytes:bytes-start,rssMB,loopP99,retried,failures:0}
 console.log(JSON.stringify(report))
}finally{
 for(const a of clients)a.destroy()
 const end=child.exitCode==null?once(child,'exit'):null
 if(child.connected)child.send('close')
 if(end)await end
 clearTimeout(limit)
}
