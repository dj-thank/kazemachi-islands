import {voyageAt,stopMs,illumination} from '../work/voyager/bloomnight/tide/voyage.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {openBook} from '../harbour/sqlite.mjs'
import {harbour,lease} from '../harbour/service.mjs'
import {sortSquare,nearby} from '../harbour/lanterns.mjs'
import {eventAt,puzzleFor} from '../work/voyager/bloomnight/almanac/core.mjs'
import {validPose,packPose,validTrail,randomTicket,limit} from '../work/voyager/bloomnight/tide/protocol.mjs'
const host='https://town.test'
const makePose=(town,x=0)=>[town,x,43,42,-7,0,0,0xe4aa33,0]
function server(t,hosted=false,capacity=1600){
 const env={DB:openBook()}
 t.after(()=>env.DB.close())
 let n=Date.UTC(2026,5,7,2,21)
 const run=harbour({hosted,clock:()=>n,capacity})
 return {db:env.DB,now:()=>n,tick:m=>n+=m,call:async function(path,body,expect=200,method=body?'POST':'GET',headers={}){
  const response=await run(new Request(host+'/api/tide/'+path,{method,headers:{'Content-Type':'application/json',origin:host,...headers},...(body!==undefined?{body:typeof body==='string'?body:JSON.stringify(body)}:{})}),env)
  const result=await response.json()
  assert.equal(response.status,expect,JSON.stringify(result).slice(0,140))
  assert.match(response.headers.get('cache-control'),/no-store/)
  return result
 }}
}
const receiptFor=(s,t)=>{
 const e=eventAt(t,s.now()-2100),p=puzzleFor(e),solution={stars:p.sequence,garden:p.targets,weave:p.turns,bells:p.sequence,lantern:p.colours}[e.game]
 return {townId:t,eventId:e.id,startedAt:s.now()-2100,completedAt:s.now(),solution}
}
test('all 501 landings occur exactly once per circuit, including the port and departure boundaries',()=>{
 for(const t of [-501*stopMs,0,Date.now()]){
  const places=new Set()
  for(let i=0;i<501;i++){
   const ship=voyageAt(t+i*stopMs)
   assert(ship.town>=0&&ship.town<=500);places.add(ship.town)
   assert.deepEqual(voyageAt(ship.since),voyageAt(ship.until-1))
   assert.equal(voyageAt(ship.until).town,ship.next)
  }
  assert.equal(places.size,501);assert.equal(voyageAt(t).town,voyageAt(t+501*stopMs).town)
 }
 assert.equal(illumination(0).next,1);assert.equal(illumination(1).next,3)
 assert.equal(illumination(1000).next,null);assert.equal(illumination(1500).level,1)
})
test('the sky post only counts one light per traveller at the right stop, with no ghost crew on departure',async t=>{
 const s=server(t)
 const q=voyageAt(s.now()),ask={town:q.town,voyage:q.no,artist:randomTicket(),ticket:randomTicket()}
 const other={...ask,artist:randomTicket(),ticket:randomTicket()}
 await s.call('send',ask,409)
 await s.call('pulse',{ticket:ask.ticket,pose:makePose(q.next)})
 await s.call('send',ask,409)
 s.tick(2000)
 await s.call('pulse',{ticket:ask.ticket,pose:makePose(q.town)})
 await s.call('send',{...ask,voyage:q.no-1},422)
 const a=await s.call('send',ask)
 assert.equal(a.number,1);assert(a.added);assert.equal(a.cargo.n,1)
 s.tick(900)
 await s.call('pulse',{ticket:other.ticket,pose:makePose(q.town)})
 const b=await s.call('send',other)
 assert.equal(b.number,2);assert.equal(b.cargo.n,2);assert(!JSON.stringify(b).includes(other.artist))
 const again=await s.call('send',ask)
 assert.equal(again.number,1);assert(!again.added);assert.equal(again.cargo.n,2)
 assert.equal((await s.call('map')).cargo.n,2)
 assert.equal((await s.call('pulse',{ticket:ask.ticket,pose:makePose(q.town)})).cargo.n,2)
 s.tick(q.until-s.now())
 assert.equal((await s.call('map')).cargo.n,0)
 await s.call('send',ask,422)
 await s.call('send',{...ask,town:q.next,voyage:q.no+1},409)
})
test('full rooms protect existing guests, accept town transfers and recycle expired leases without a sweep',async t=>{
 const s=server(t,false,2)
 const a={ticket:randomTicket(),pose:makePose(17)},b={ticket:randomTicket(),pose:makePose(87)},c={ticket:randomTicket(),pose:makePose(17)}
 await s.call('pulse',a);await s.call('pulse',b)
 assert.equal((await s.call('pulse',c,503)).reason,'full')
 s.tick(3000);a.pose=makePose(87)
 assert.equal((await s.call('pulse',a)).here,2)
 s.tick(lease-2000)
 assert.equal((await s.call('pulse',c)).world,2)
 await s.call('pulse',b,503)
 await s.call('leave',{ticket:c.ticket})
 assert.equal((await s.call('pulse',b)).here,2)
})
test('HTTP room lifecycle, interpolation samples, signal expiry and no cross-town leakage',async t=>{
 const s=server(t),a=randomTicket(),b=randomTicket(),outside=randomTicket()
 const arrival=await s.call('pulse',{ticket:a,pose:makePose(0),displayName:'private',mesh:'my-name.glb'})
 const trace=[[-1900,1,42,5,64,1],[-965,0,42,14,64,1]]
 const pose=makePose(0,99);pose[8]=1
 const bob=await s.call('pulse',{ticket:b,pose,trail:trace})
 assert.deepEqual(bob.peers,[[arrival.id,...makePose(0)]])
 assert(!JSON.stringify(bob).includes(a)&&!JSON.stringify(bob).includes('private'))
 const remote=await s.call('pulse',{ticket:outside,pose:makePose(500)})
 assert.equal(remote.here,1);assert.equal(remote.world,3);assert.deepEqual(remote.peers,[])
 const me=await s.call('pulse',{ticket:a,pose:makePose(0)})
 assert.deepEqual(me.trails[bob.id][1],trace)
 assert.equal(me.peers[0].at(-1),1)
 s.tick(6501)
 const mute=await s.call('pulse',{ticket:a,pose:makePose(0)})
 assert.equal(mute.peers[0].at(-1),0)
 s.tick(400)
 assert.equal((await s.call('pulse',{ticket:a,pose:makePose(500)})).here,2)
 await s.call('leave',{ticket:a})
 assert.deepEqual((await s.call('map')).seats,[[0,1,0],[500,1,0]])
 s.tick(lease+100);assert.deepEqual((await s.call('map')).seats,[])
})
test('same-day receipt is deduplicated across reconnects, mismatched solutions and absent guests cannot add lights',async t=>{
 const s=server(t),ticket=randomTicket(),artist=randomTicket(),receipt=receiptFor(s,23)
 await s.call('ring',{ticket,artist,receipt},409)
 await s.call('pulse',{ticket,pose:makePose(23)})
 await s.call('ring',{ticket,artist,receipt:{...receipt,solution:[78]}},422)
 const v=await s.call('ring',{ticket,artist,receipt})
 assert(v.added);assert.equal(v.lights.n,1)
 const b=randomTicket()
 await s.call('pulse',{ticket:b,pose:makePose(23)})
 const again=await s.call('ring',{ticket:b,artist,receipt})
 assert(!again.added);assert.equal(again.lights.n,1)
 await s.call('ring',{ticket:b,artist:randomTicket(),receipt})
 assert.deepEqual((await s.call('map')).lights,[[23,2,s.now()]])
 s.tick(86400000)
 assert.deepEqual((await s.call('map')).lights,[])
 await s.call('ring',{ticket:b,artist,receipt},422)
})
test('bounded JSON and trajectories, origin and retry checks reject invalid messages',async t=>{
 const s=server(t),ticket=randomTicket()
 for(const p of [[-1,0,0],[501,0,0],makePose(501),makePose(0,1e7),null,{},'A'])assert(!validPose(p))
 assert(!validTrail([[0,1,0,0,1,1]]));assert(!validTrail([[-8,0,1,0,1,1],[-20,0,1,0,1,1]]))
 assert(validPose(packPose(500,{x:.11,z:.42,floor:1.78,yaw:7.22},0,{preset:'star',color:'#a439d5'})))
 await s.call('pulse','{}',403,'POST',{origin:'https://somewhere.test'})
 await s.call('pulse','ab',415,'POST',{'content-type':'text/plain'})
 await s.call('pulse','}',400);await s.call('pulse','x'.repeat(1025),413)
 await s.call('pulse',{ticket,pose:makePose(1000)},400)
 await s.call('pulse',{ticket,pose:makePose(1),trail:[[1234]]},400)
 for(let i=0;i<3;i++)await s.call('pulse',{ticket,pose:makePose(23)})
 await s.call('pulse',{ticket,pose:makePose(23)},429)
 s.tick(1600);await s.call('pulse',{ticket,pose:makePose(23)})
 await s.call('map?secret=never',undefined,404)
})
test('only trusted Sites identity can opt into a cloud journal. Stale versions cannot replace or delete one',async t=>{
 const s=server(t,true),local=server(t,false)
 const owner={'oai-authenticated-user-id':'test-a'},guest={'oai-authenticated-user-id':'test-b'}
 await local.call('journal',undefined,401,'GET',owner)
 await s.call('journal',undefined,401)
 assert.deepEqual(await s.call('journal',undefined,200,'GET',owner),{rev:0})
 const raw={rev:0,book:{v:1,last:{t:467,at:s.now(),p:[.32,1,2,1,0]},post:[2,4,999],letters:[1,12],marks:[[23,'2026-12-12',0]],name:'not shared',avatar:'not shared',_unrelated:true}}
 const store=await s.call('journal',raw,200,'PUT',owner)
 assert.equal(store.rev,1)
 const saved=await s.call('journal',undefined,200,'GET',owner)
 assert(!JSON.stringify(saved).includes('not shared'));assert.deepEqual(saved.book.post,[2,4])
 assert.deepEqual(await s.call('journal',undefined,200,'GET',guest),{rev:0})
 await s.call('journal',raw,409,'PUT',owner)
 await s.call('journal',{...raw,rev:1},200,'PUT',owner)
 await s.call('journal',{rev:1},409,'DELETE',owner)
 await s.call('journal',{rev:2},200,'DELETE',owner)
 assert.deepEqual(await s.call('journal',undefined,200,'GET',owner),{rev:0})
})
test('HTTP nearest visitors are independent of insertion order and crowd size',async t=>{
 const s=server(t)
 for(let i=65;i>=0;i--)await s.call('pulse',{ticket:randomTicket(),pose:makePose(23,10*i)})
 const result=await s.call('pulse',{ticket:randomTicket(),pose:makePose(23,0)})
 assert.equal(result.peers.length,limit)
 assert.deepEqual(result.peers.map(p=>p[2]),Array.from({length:limit},(_,i)=>i*10))
})
test('dense real-time streets include a late joiner in front of a crowd',()=>{
 const room={seats:new Set()}
 const add=(i,x,z)=>{const who={id:i,pose:[23,x,0,z],packet:String(i),room};room.seats.add(who);return who}
 const self=add(0,0,0)
 for(let i=1;i<=998;i++)add(i,200+i%3,42+i)
 add(999,1,0)
 sortSquare(room)
 const ids=nearby(self).split(',').map(Number)
 assert.equal(ids.length,16);assert.equal(ids[0],999);assert(!ids.includes(0))
})
test('recent stops preserve visit order across autosaves, imports merge and typed records reject bad locations',async t=>{
 const mem=new Map()
 globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)}
 t.after(()=>{delete globalThis.localStorage})
 const {makeJournal}=await import('../work/voyager/bloomnight/tide/journal.mjs')
 const journal=()=>makeJournal({data:{seen:[],opened:[]},save(){}},{})
 const a=journal()
 for(let i=0;i<9;i++)a.savePlace(i,{x:1,z:2,floor:1,yaw:0,pitch:.1},true)
 const b=journal()
 assert.deepEqual(b.state.stops.slice(-5).reverse(),[8,7,6,5,4])
 b.pin(23);b.merge({v:1,seen:[8,500,-1],pinned:[1,1000],last:{t:501,at:1}},true)
 assert.deepEqual(b.state.pinned,[1,23]);assert.equal(b.state.last.t,8)
 assert(b.state.seen.includes(500));assert(!b.state.seen.includes(-1))
})
