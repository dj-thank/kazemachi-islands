// SPDX-License-Identifier: MIT
// Real WebSocket connections to a loopback Worker. No configurable network target.
import {Miniflare} from 'miniflare'
import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {WebSocket} from 'ws'
import {randomTicket} from '../../work/voyager/bloomnight/tide/protocol.mjs'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('../../',import.meta.url)),n=Number(process.argv[2]||12)
assert(Number.isInteger(n)&&n>=4&&n<=1000&&n%2===0)
const code=await build({absWorkingDir:root,entryPoints:['harbour/worker.mjs'],bundle:true,write:false,platform:'browser',format:'esm',target:'es2022',define:{KZ_SITES_IDENTITY:'true'}})
const local=new Miniflare({cf:false,host:'127.0.0.1',port:0,modules:true,script:code.outputFiles[0].text,
 compatibilityDate:'2026-07-30',d1Databases:{DB:'tide-websocket'},d1Persist:false,verbose:false})
const peers=Array.from({length:n},(_,i)=>({ticket:randomTicket(),pose:[i%2?53:54,10*i,0,0,0,1,0,0x22bbdd,0],nick:'灯'+i}))
let heartbeat,frames=0,peak=0,origin
const errors=[],connectTimes=[],changes=[]
const p95=a=>Math.round(a.sort((a,b)=>a-b)[Math.floor(.95*a.length)])
async function until(f,description,timeout=12500){
 const end=Date.now()+timeout
 while(!f()){
  assert.equal(errors.length,0,errors[0])
  if(Date.now()>=end)throw Error('Timed out '+description+' '+peers.filter(p=>p.ws?.readyState===1).length+' connected, '+frames+' frames')
  await wait(23)
 }
}
async function pulse(p,body={}){
 const {pose,nick,ticket}=p
 const res=await fetch(origin+'/api/tide/pulse',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify({ticket,pose,nick,...body})})
 assert.equal(res.status,200)
 const reply=await res.json()
 p.id=reply.id
 return reply
}
function send(p,data){p.ws.send(JSON.stringify(data))}
async function connect(p){
 const start=performance.now(),url=origin.replace('http:','ws:')+'/api/tide/live'
 const ws=p.ws=new WebSocket(url,{origin,perMessageDeflate:false,handshakeTimeout:15000})
 p.ready=false;p.frame=p.notes=p.ack=null
 ws.on('open',()=>send(p,{ticket:p.ticket,pose:p.pose,watch:p.watch===true}))
 ws.on('error',e=>errors.push('socket '+e.message))
 ws.on('close',(code,reason)=>{if(ws===p.ws&&!p.left)errors.push(code+' '+reason)})
 ws.on('message',bytes=>{
  try{
   const m=JSON.parse(bytes)
   if(ws!==p.ws||p.left)return
   assert.equal(m.town,p.pose[0])
   assert(!bytes.toString().includes(p.ticket))
   if(m.ready){
    assert.equal(m.id,p.id);assert.equal(m.stream,'town-v1')
    p.ready=true;connectTimes.push(performance.now()-start)
   }
   if(m.peers){
    assert(m.peers.length<=16&&m.peers.every(q=>q[1]===m.town&&q[0]!==p.id))
    assert(m.peers.every(q=>m.tags[q[0]].startsWith('灯')))
    frames++;peak=Math.max(peak,m.peers.length);p.frame=m
    if(p.since&&m.peers.some(v=>v[4]===p.want)){changes.push(performance.now()-p.since);p.since=0}
   }
   if(m.notes)p.notes=m.notes
   if(m.ack)p.ack=m
  }catch(e){errors.push(e.message)}
 })
 await until(()=>p.ready,'opening')
}
async function batches(list,fn){
 for(let i=0;i<list.length;i+=18){await Promise.all(list.slice(i,i+18).map(p=>fn(p)));await wait(12)}
}
try{
 origin=(await local.ready).origin
 assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/)
 const db=await local.getD1Database('DB')
 for(const file of ['0000_tide','0001_short_notes','0002_note_pacing']){
  for(const stmt of readFileSync(root+'drizzle/'+file+'.sql','utf8').split('--> statement-breakpoint'))await db.prepare(stmt.trim()).run()
 }
 const info=await (await fetch(origin+'/api/tide/info')).json()
 assert(info.socket&&info.hosted&&info.stream==='town-v1')
 const start=performance.now()
 peers[0].watch=peers[1].watch=peers[2].watch=true
 heartbeat=setInterval(()=>{for(const p of peers)if(p.ready&&p.ws?.readyState===1&&!p.left)send(p,p.pose)},4500)
 await batches(peers,async p=>{await pulse(p);await connect(p)})
 await until(()=>peers.every(p=>p.frame?.here===n/2),'split rooms')
 console.log('split',n,Math.round(performance.now()-start),'ms',frames,'frames')
 const [a,c,b]=peers
 await until(()=>[a,c,b].every(p=>p.notes?.length===0),'initial chat')
 const chat=performance.now()
 send(a,{town:54,post:1,body:'花の時計で会おう'})
 await until(()=>a.ack?.status===200&&b.notes[0]?.text==='花の時計で会おう','chat')
 const delivery=Math.round(performance.now()-chat)
 assert.equal(c.notes.length,0)
 send(a,{town:54,post:2,body:'急いでね'})
 await until(()=>a.ack?.ack===2,'throttle')
 assert.equal(a.ack.status,429)
 for(let turn=1;turn<=4;turn++){
  const z=turn*52
  for(const p of peers){p.pose[3]=z;p.want=z;p.since=performance.now();send(p,p.pose)}
  await until(()=>peers.every(p=>!p.since),'movement')
 }
 console.log('walking',n,'chat',delivery,'ms',changes.length,'changes')
 const moving=peers.filter(p=>p.pose[0]===53)
 await batches(moving,async p=>{
  p.left=true;p.ws.close();p.pose[0]=54
  await pulse(p);p.left=false;await connect(p)
 })
 await until(()=>peers.every(p=>p.frame?.here===n&&p.frame.peers.length===Math.min(n-1,16)),'festival')
 const splitSample=changes.length
 for(let i=0;i<4;i++){
  const z=470+i*64
  for(const p of peers){p.pose[3]=z;p.want=z;p.since=performance.now();send(p,p.pose)}
  await until(()=>peers.every(p=>!p.since),'festival movement')
  console.log('festival',i+1,'p95',p95(changes.slice(-n)),'ms','last',Math.round(Math.max(...changes.slice(-n))),'ms')
 }
 assert.equal((await (await fetch(origin+'/api/tide/map')).json()).seats[0][1],n)
 assert.equal(new Set(peers.map(p=>p.id)).size,n)
 assert.equal(peers.filter(p=>p.ws.readyState===WebSocket.OPEN).length,n)
 assert.equal(errors.length,0,errors[0])
 console.log('PASS',JSON.stringify({connected:n,from:2,to:1,frames,peak,chatMs:delivery,handshakeP95ms:p95(connectTimes),splitP95ms:p95(changes.slice(0,splitSample)),joinedP95ms:p95(changes.slice(splitSample)),moveSamples:changes.length,errors:errors.length}))
}finally{
 clearInterval(heartbeat)
 for(const p of peers){p.left=true;p.ws?.terminate()}
 await local.dispose()
}
