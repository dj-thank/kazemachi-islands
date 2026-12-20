// Genuine concurrent loopback connections. Never accepts an external URL.
import {fork} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import {WebSocket} from 'ws'
import {dayTrip} from './day-trip.mjs'
import {connectionLost,retryConnection} from '../work/voyager/bloomnight/tide/resilience.mjs'
import http from 'node:http'
import {validPose,randomTicket,limit} from '../work/voyager/bloomnight/tide/protocol.mjs'
const N=Number(process.env.KAZEMACHI_TEST_PLAYERS||1000)
assert(Number.isInteger(N)&&N>=20&&N<=1500)
const wholeDay=process.argv.includes('--day'),mixed=process.argv.includes('--mixed')
if(wholeDay)assert.equal(N,1000)
const batchSeconds=wholeDay?480:Number(process.env.KAZEMACHI_TEST_SECONDS||20)
assert(Number.isInteger(batchSeconds)&&batchSeconds>=3&&batchSeconds<=600)
const together=process.env.KAZEMACHI_TEST_RIBBONS==='1'
const invitations=together?Array.from({length:Math.ceil(N/5)},()=>Math.floor(Date.now()/1000+1800)+'.'+randomTicket()):[]
const watched=new Set()
function observe(a,msg){
 if(together&&msg.known?.length){
  const ids=msg.known,group=Math.floor(a.i/5)
  assert(ids.length<=4&&ids.every((id,j)=>id===msg.peers[j][0]))
  if(ids.length===4&&msg.here===N&&a.town===23){
   const names=new Set(cohort.slice(group*5,group*5+5).map(person=>person.id))
   assert(ids.every(id=>names.has(id)))
   watched.add(a.i)
  }
 }
}
const child=fork(new URL('crowd-host.mjs',import.meta.url),[],{execArgv:[],stdio:['ignore','inherit','inherit','ipc']})
const deadline=setTimeout(()=>{console.error('bounded test deadline');process.exitCode=1;if(child.connected)child.disconnect();process.exit(1)},(180+batchSeconds*4)*1000)
const sockets=new Set(),agents=[],errors=[]
let posts=0,replies=0,unexpected=0,seenAll=0,peakPeerCount=0,bytes=0,updates=0
const starts=[],lag=new Map(),rounds=[]
const retried={pulse:0,send:0,ring:0,leave:0}
const reasons={}
function recover(path,err){
 retried[path]++
 const key=err?.code||err?.name
 reasons[key]=1+(reasons[key]||0)
}
// Millisecond snapshots are already integers. A histogram retains exact ranks,
// without sorting millions of items on the event loop before closing the sockets.
function latency(){
 const pairs=[...lag.entries()].sort((a,b)=>a[0]-b[0])
 const count=pairs.reduce((a,[,n])=>a+n,0)
 function q(p){
  let nth=Math.floor(p*(count-1))
  for(const [ms,n] of pairs){if(nth<n)return ms;nth-=n}
 }
 return {count,p50ms:q(.5),p95ms:q(.95),p99ms:q(.99),maxms:q(1)}
}
const cohort=Array.from({length:N},(_,i)=>({i,ticket:randomTicket(),town:i%501,agent:new http.Agent({keepAlive:true,maxSockets:1}),step:0,replies:0}))
const stream=cohort.filter(a=>!mixed||a.i%10<7)
const streamCount=stream.length
function pose(a){
 const t=a.step++/8+a.i
 return [a.town,Math.round(840*Math.sin(t)),0,Math.round(720*Math.cos(t)),Math.round(Math.sin(t)*280),1,a.i%5,(a.i*9339)%0xffffff,a.step%53===0?1:0]
}
function report(list){
 const a=[...list].sort((a,b)=>a-b)
 const q=p=>Math.round(100*a[Math.floor(p*(a.length-1))])/100
 return {count:a.length,p50ms:q(.5),p95ms:q(.95),p99ms:q(.99),maxms:q(1)}
}
try{
 const [{port}]=await once(child,'message')
 const origin='http://127.0.0.1:'+port
 const read=async()=>{child.send('read');return (await once(child,'message'))[0]}
 function connect(a){
  return new Promise((resolve,reject)=>{
   const at=performance.now()
   const ws=new WebSocket('ws://127.0.0.1:'+port+'/api/tide/live',{origin,perMessageDeflate:false,handshakeTimeout:14000})
   a.ws=ws;sockets.add(ws)
   ws.on('open',()=>ws.send(JSON.stringify({ticket:a.ticket,pose:pose(a)})))
   ws.on('message',b=>{
    try{
     bytes+=b.length
     const m=JSON.parse(b.toString())
     if(m.ready){a.id=m.id;starts.push(performance.now()-at);resolve();return}
     if(a.town!==m.town)return
     if(together&&!watched.has(a.i))observe(a,m)
     const rows=m.peers
     if(rows.length>limit||rows.some(row=>row[0]===a.id||row[1]!==a.town||!validPose(row.slice(1))))throw Error('unexpected snapshot')
     peakPeerCount=Math.max(peakPeerCount,rows.length)
     if(m.world===N&&m.here===N)a.all=true
     if(rows.length)a.hasPeers=true
     a.replies++;replies++
     const ms=Date.now()-m.now
     lag.set(ms,1+(lag.get(ms)||0))
    }catch(e){errors.push(e.message)}
   })
   ws.on('error',e=>{errors.push(e.message);reject(e)})
   ws.on('close',()=>{if(!ws.expected)unexpected++;sockets.delete(ws)})
  })
 }
 function disconnect(a){a.ws.expected=true;a.ws.close()}
 async function post(a,path,body){
  const at=performance.now(),once=()=>attempt(a,path,body)
  if(path==='leave'){
   try{return await once()}catch(err){
    if(!connectionLost(err))throw err
    recover(path,err)
    return once()
   }
  }
  const result=await retryConnection(once,()=>true,err=>recover(path,err))
  result.ms=performance.now()-at
  return result
 }
 function attempt(a,path,body){
  return new Promise((resolve,reject)=>{
   if(together&&path==='pulse')body.ribbon=invitations[Math.floor(a.i/5)]
   const at=performance.now(),payload=JSON.stringify(body)
   const req=http.request(origin+'/api/tide/'+path,{method:'POST',agent:a.agent,headers:{origin,'Content-Type':'application/json','Content-Length':Buffer.byteLength(payload)}},res=>{
    let raw='';res.setEncoding('utf8')
    res.on('data',b=>raw+=b)
    res.on('end',()=>{
     try{
      const m=JSON.parse(raw)
      assert.equal(res.statusCode,200)
      if(path==='pulse'){
       if(mixed&&a.i%10>=7){
        if(!a.id)a.id=m.id
        if(m.world===N&&m.here===N)a.all=true
        if(m.peers.length)a.hasPeers=true
       }
       if(together&&!watched.has(a.i))observe(a,m)
       assert.equal(m.town,a.town);assert.equal(m.id,a.id)
       assert(m.peers.length<=limit&&m.peers.every(p=>p[1]===a.town&&p[0]!==m.id))
      }
      posts++;resolve({ms:performance.now()-at,data:m})
     }catch(e){reject(e)}
    })
   })
   req.setTimeout(21000,()=>req.destroy(Error('timed out')))
   req.on('error',reject);req.end(payload)
  })
 }
 async function ramp(group,op,size=35,ms=50){
  const todo=[]
  for(let i=0;i<group.length;i+=size){
   todo.push(...group.slice(i,i+size).map(op));await wait(ms)
  }
  return Promise.all(todo)
 }
 const trip=wholeDay?dayTrip({cohort,post,ramp,pose,chart:async()=>{const res=await fetch(origin+'/api/tide/map');assert(res.ok);return res.json()}}):null
 await ramp(stream,connect)
 assert.equal(sockets.size,streamCount)
 let offset=0
 const move=setInterval(()=>{
  for(let j=offset;j<cohort.length;j+=5){
   const a=cohort[j]
   if(a.ws?.readyState===1&&a.id){a.ws.send(JSON.stringify(pose(a)));updates++}
  }
  offset=(offset+1)%5
 },40)
 try{
  for(const name of ['spread','one-square','homecoming']){
   if(name==='one-square')for(const a of cohort)a.town=23
   if(name==='homecoming'){
    seenAll=cohort.filter(a=>a.all).length
    for(const a of cohort)a.town=a.i%50+1
    const reset=cohort.filter(a=>a.i%10===0)
    for(const a of reset)disconnect(a)
    await wait(360)
    await ramp(reset,a=>{a.id=null;return connect(a)},20,75)
   }
   const t=performance.now()
   let lap=0,results=[]
   do{
    const start=performance.now()
    const points=await ramp(cohort,a=>post(a,'pulse',{ticket:a.ticket,pose:pose(a)}),20,80)
    results.push(...points.map(p=>p.ms))
    if(trip)await trip.run()
    const remain=batchSeconds*1000-(performance.now()-t)
    const delay=Math.max(0,Math.min(remain,6800-(performance.now()-start)))
    if(delay>0)await wait(delay)
    lap++
   }while(performance.now()-t<batchSeconds*1000-1000)
   const now=await read(),map=await (await fetch(origin+'/api/tide/map')).json()
   const live=map.seats.reduce((s,r)=>s+r[1],0)
   assert.equal(live,N);assert.equal(now.count,streamCount);assert.equal(now.visitors,N)
   assert.equal(now.towns,new Set(cohort.map(a=>a.town)).size)
   assert.equal(map.seats.length,now.towns)
   rounds.push({name,live,seconds:Math.round((performance.now()-t)/100)/10,lap,pulse:report(results),...now})
   console.error('passed',name,live,'in',now.towns,'towns',report(results))
  }
 }finally{clearInterval(move)}
 const brief={meetings:together?{groups:invitations.length,travellersWhoFoundFour:watched.size}:undefined,day:trip?.finish(),players:N,websocket:streamCount,httpOnly:N-streamCount,ready:report(starts),latency:latency(),retried,reasons,seenAll,reconnects:starts.length-streamCount,peakPeerCount,minPackets:Math.min(...stream.map(a=>a.replies)),unexpected,errors:errors.slice(0,5),allReceivedOthers:cohort.every(a=>a.hasPeers),posts,replies,bytes,updates,rounds}
 for(const a of stream)disconnect(a)
 await ramp(cohort,a=>post(a,'leave',{ticket:a.ticket}),40,25)
 await wait(500)
 const end=await read()
 brief.after={connections:end.count,rooms:end.towns,visible:(await(await fetch(origin+'/api/tide/map')).json()).seats.length}
 console.log(JSON.stringify(brief))
 assert(Object.values(retried).reduce((s,n)=>s+n,0)<=.03*posts)
 if(together&&N%5===0&&batchSeconds>=15)assert.equal(watched.size,N)
 assert.equal(end.visitors,0)
 assert.deepEqual(brief.after,{connections:0,rooms:0,visible:0})
 assert.equal(unexpected,0);assert.equal(errors.length,0);assert.equal(seenAll,N);assert(brief.allReceivedOthers)
}finally{
 clearTimeout(deadline)
 for(const a of cohort)a.agent.destroy()
 for(const w of sockets)w.terminate()
 if(child.connected){const exited=once(child,'exit');child.send('close');await exited}
}
