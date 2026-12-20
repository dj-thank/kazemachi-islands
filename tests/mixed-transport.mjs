// Real HTTP + WebSocket clients against one disposable local server.
import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {setTimeout as delay} from 'node:timers/promises'
import {createServer} from 'node:http'
import {WebSocket} from 'ws'
import {attachHarbour} from '../harbour/node.mjs'
import {randomTicket} from '../work/voyager/bloomnight/tide/protocol.mjs'
const pose=(town,x=0,gesture=0)=>[town,x,0,0,0,1,1,2534427,gesture]
test('a shared ribbon survives socket upgrade, prioritises a distant companion and is revocable',{timeout:15000},async t=>{
 const s=await street(t),key=(Math.floor(Date.now()/1000)+1600)+'.'+randomTicket(),a=randomTicket(),b=randomTicket()
 await s.pulse(a,pose(23,0),false,key)
 const ws=await s.dial(a,pose(23,0))
 for(let i=1;i<=35;i++)await s.pulse(randomTicket(),pose(23,i))
 const friend=await s.pulse(b,pose(23,4300),false,key)
 assert.deepEqual(friend.known,[ws.id])
 const v=await ws.until(msg=>msg.known?.[0]===friend.id,'missing partner')
 assert(!JSON.stringify(v).includes(key));assert.equal(v.peers[0][0],friend.id)
 const pair=await s.dial(b,pose(23,4300))
 assert.equal(pair.id,friend.id)
 await pair.until(m=>m.known?.[0]===ws.id,'lost linked friend after upgrade')
 await delay(100)
 await s.pulse(b,pose(23,4301),true)
 ws.reset();ws.pose(pose(23,5))
 await ws.until(m=>m.peers?.length===16&&!m.known&&!m.peers.some(p=>p[0]===friend.id),'ticket stayed after ending the meeting')
})
async function street(t){
 const server=createServer((q,r)=>{if(!marina.handle(q,r)){r.writeHead(404);r.end()}})
 const marina=attachHarbour(server)
 const sockets=new Set()
 t.after(async()=>{
  for(const client of sockets)client.terminate()
  marina.close();server.closeAllConnections()
  await new Promise(done=>server.close(done))
 })
 server.listen(0,'127.0.0.1');await once(server,'listening')
 const origin='http://127.0.0.1:'+server.address().port
 async function action(op,data){
  const response=await fetch(origin+'/api/tide/'+op,{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(data)})
  assert.equal(response.status,200)
  return response.json()
 }
 async function dial(ticket,point){
  const page=new WebSocket(origin.replace('http','ws')+'/api/tide/live',{origin,perMessageDeflate:false})
  const frames=[]
  sockets.add(page)
  page.on('message',data=>frames.push(JSON.parse(data)))
  page.on('close',()=>sockets.delete(page))
  await once(page,'open')
  page.send(JSON.stringify({ticket,pose:point}))
  const until=async(fn,hint)=>{
   for(let i=0;i<65;i++){
    const seen=frames.find(fn)
    if(seen)return seen
    await delay(50)
   }
   assert.fail(hint+' · '+JSON.stringify(frames.at(-1)))
  }
  const {id}=await until(r=>r.ready,'seat registration')
  return {id,until,reset(){frames.length=0},pose(point){page.send(JSON.stringify(point))},close(){page.close();return once(page,'close')}}
 }
 return {dial,pulse:(ticket,point,live=false,ribbon)=>action('pulse',{ticket,pose:point,live,ribbon}),leave:ticket=>action('leave',{ticket}),marina}
}
test('an HTTP-only visitor and a WebSocket visitor see each other, including waves and a clean return to WebSocket', {timeout:18000},async t=>{
 const s=await street(t),a=randomTicket(),b=randomTicket()
 const ws=await s.dial(a,pose(23))
 await s.pulse(a,pose(23),true)
 const guest=await s.pulse(b,pose(23,198,1))
 assert.equal(guest.peers.length,1)
 assert.equal(guest.peers[0][0],ws.id)
 await ws.until(v=>v.here===2&&v.world===2&&v.peers.length===1&&v.peers[0][0]===guest.id&&v.peers[0][9]===1,'missing the HTTP wave')
 ws.pose(pose(23,640,2))
 await delay(240)
 const look=await s.pulse(b,pose(23,198,1))
 assert.equal(look.peers[0][2],640)
 assert.equal(look.peers[0][9],2)
 const upgraded=await s.dial(b,pose(23,470,3))
 assert.equal(upgraded.id,guest.id)
 await ws.until(v=>v.here===2&&v.world===2&&v.peers[0]?.[2]===470&&v.peers[0][9]===3,'double-counted after upgrading')
 await upgraded.close()
 await s.pulse(b,pose(77,451))
 await ws.until(v=>v.here===1&&v.world===2&&v.peers.length===0,'cross-town visitor')
 await s.leave(b)
 ws.reset()
 ws.pose(pose(23,641))
 await ws.until(v=>v.here===1&&v.world===1&&!v.peers.length,'guest did not leave')
 await ws.close()
})
test('an HTTP viewer receives the current street and the closest sixteen across both transports', {timeout:15000},async t=>{
 const s=await street(t),me=randomTicket(),a=randomTicket()
 const ws=await s.dial(a,pose(39,9200))
 await s.pulse(a,pose(39,9200),true)
 for(let n=0;n<18;n++)await s.pulse(randomTicket(),pose(23,200+n*20))
 ws.pose(pose(23,1,4))
 await delay(260)
 const frame=await s.pulse(me,pose(23))
 assert.equal(frame.peers.length,16)
 assert.equal(frame.peers[0][0],ws.id)
 assert.equal(frame.peers[0][9],4)
 assert.equal(new Set(frame.peers.map(p=>p[0])).size,16)
 ws.pose(pose(38,1))
 await delay(250)
 const next=await s.pulse(me,pose(23))
 assert(!next.peers.some(p=>p[0]===ws.id))
 await ws.close()
})
