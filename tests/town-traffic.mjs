// SPDX-License-Identifier: MIT
import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {openBook} from '../harbour/sqlite.mjs'
import {harbour,seatId,lease} from '../harbour/service.mjs'
import {districts} from '../harbour/districts.mjs'
import {cleanNote,cooldown,echoWindow} from '../work/voyager/bloomnight/tide/note.mjs'
import {crowdPace,renderBudget,useRig} from '../work/voyager/bloomnight/tide/crowd.mjs'
import {distantTravellers} from '../work/voyager/bloomnight/tide/distant.mjs'
import {randomTicket} from '../work/voyager/bloomnight/tide/protocol.mjs'

function fixture(t){
 const DB=openBook()
 t.after(()=>DB.close())
 let now=Date.UTC(2026,11,21,6)
 const a=districts(),b=districts()
 function route(district){
  const f=harbour({hosted:true,socket:true,districts:district,clock:()=>now})
  return async(path,data,user='')=>{
   const origin='https://night.test'
   const r=await f(new Request(origin+'/api/tide/'+path,{method:'POST',body:JSON.stringify(data),
    headers:{'Content-Type':'application/json',Origin:origin,...(user?{'oai-authenticated-user-id':user}:{})}}),{DB})
   return {code:r.status,data:await r.json()}
  }
 }
 return {DB,a,b,first:route(a),second:route(b),now:()=>now,step:n=>now+=n}
}
const person=(town,x=0)=>({ticket:randomTicket(),nick:'小舟',pose:[town,x,0,0,0,1,0,678,0]})
test('short notes fold punctuation and block repeated phrases, links and control characters',()=>{
 for(const s of ['ひ な た','ひな　た!','ひなた'])assert.equal(cleanNote(s).key,'ひなた')
 for(const s of ['星'.repeat(9),'ハロー'.repeat(6),'ＨＴＴＰＳ：//example.jp','＠hello','×\u200bú','＜b＞','012-3456-789','www . mail . test','a\nhi'])assert.equal(cleanNote(s),null)
 for(const s of ['おはよう!!','ﾜｸﾜｸ','星空がきれい✨','Meet at the railway at five.','🌅'])assert(cleanNote(s))
})
test('two Workers share an atomic cooldown, limit long copied text, and keep distinct visitors separate',async t=>{
 const {first,second,step}=fixture(t),a=person(53),b=person(53),artist=randomTicket()
 await first('pulse',a);await second('pulse',b)
 const msg=(p,body)=>({town:53,ticket:p.ticket,body,artist})
 const replies=await Promise.all([first('note',msg(a,'夕景を観よう')),second('note',msg(b,'夕景を観よう'))])
 assert.deepEqual(replies.map(r=>r.code).sort(),[200,429])
 step(cooldown+50)
 const again=await second('note',msg(b,'夕 景 を 観 よ う！'))
 assert.equal(again.code,429);assert.equal(again.data.reason,'echo')
 assert(again.data.delay>37000)
 step(echoWindow)
 assert.equal((await first('note',msg(a,'夕景を観よう'))).code,409)
 await first('pulse',a)
 assert.equal((await first('note',msg(a,'夕景を観よう'))).code,200)
 const long='中央の音楽堂までおいでください'
 for(let i=0;i<5;i++){
  const p=person(53);await first('pulse',p)
  const reply=await second('note',{town:53,ticket:p.ticket,body:long})
  assert.equal(reply.code,i<4?200:429)
 }
 const copy=await first('pulse',{...a,notes:true})
 assert.equal(copy.data.notes.length,5)
 assert(copy.data.notes.every(n=>!('motif' in n)&&!('writer' in n)))
})
test('independent Worker rooms reconcile across D1, remove transfers, reject stale poses and retire seats',async t=>{
 const {DB,a,b,first,second,step,now}=fixture(t)
 const x=person(54),y=person(54,275)
 await first('pulse',x);await second('pulse',y)
 const one=await a.join(DB,await seatId(x.ticket),54,now())
 const two=await b.join(DB,await seatId(y.ticket),54,now())
 assert.equal(await a.join(DB,await seatId(x.ticket),55,now()),null)
 assert.equal(a.frame(one,now()).here,1)
 await a.refresh(DB,one.room,now(),true)
 assert.equal(a.frame(one,now()).here,2)
 assert.equal(a.frame(one,now()).peers[0][0],two.id)
 step(2000)
 b.move(two,[54,635,0,0,0,1,0,678,1],now());step(1100)
 await b.persist(DB,two.room,now())
 await second('note',{town:54,ticket:y.ticket,body:'到着したよ'})
 step(2000);await a.refresh(DB,one.room,now(),true)
 assert.equal(a.frame(one,now()).peers[0][2],635)
 assert.equal(one.room.notes[0].text,'到着したよ')
 y.pose[0]=1;step(100);await second('pulse',y)
 assert.equal(b.move(two,[54,7,0,0,0,1,0,678,0],now()),false)
 step(2000);await a.refresh(DB,one.room,now(),true)
 assert.equal(a.frame(one,now()).here,1)
 step(lease);assert.equal(a.frame(one,now()),null)
})
test('the faster cadence needs a fresh small-world count even across Worker boundaries',async t=>{
 const {DB,a,b,first,second,now,step}=fixture(t)
 const one=person(53)
 await first('pulse',one)
 const seat=await b.join(DB,await seatId(one.ticket),53,now())
 assert.equal(b.quiet(seat.room,now()),false)
 await b.refresh(DB,seat.room,now(),true)
 assert.equal(b.quiet(seat.room,now()),true)
 assert(seat.room.readAt<=now()+940)
 step(13000)
 assert.equal(b.quiet(seat.room,now()),false)
 for(let i=0;i<32;i++)await first('pulse',person(i))
 await b.refresh(DB,seat.room,now(),false)
 assert.equal(b.quiet(seat.room,now()),false)
 step(4000)
 await second('pulse',person(53))
 assert.equal(b.quiet(seat.room,now()),false)
 const peer=await a.join(DB,await seatId(one.ticket),53,now())
 assert.equal(a.quiet(peer.room,now()),false)
})
test('quality pressure has entry and exit delays and respects the compact display budget',()=>{
 const g=crowdPace(true)
 function advance(n,seconds,dt=.02){for(let i=0;i<Math.floor(seconds/dt);i++)g.tune(n,dt)}
 advance(1000,.85);assert.equal(g.level,0)
 advance(1,2);assert.equal(g.level,0)
 advance(20,2);assert.equal(g.level,1)
 advance(70,2);assert.equal(g.level,2)
 advance(35,9);assert.equal(g.level,2)
 advance(1,5);assert.equal(g.level,2)
 advance(1,3);assert.equal(g.level,0)
 advance(8,6,.085);assert.equal(g.level,2)
 advance(1,8);assert.equal(g.level,0)
 assert.equal(renderBudget(2,true),4);assert.equal(useRig(6,false,true,2),true)
 assert(!useRig(34,true,false,0));assert(!useRig(75,true,true,1,true))
 assert(useRig(22,true,false,0)&&!useRig(22,false,false,0))
})
test('far travellers use at most two instanced meshes and empty streets show none',()=>{
 const art=distantTravellers(),anchor=new Group()
 art.begin()
 for(let i=0;i<16;i++){
  anchor.position.set(5,i,10)
  art.draw(anchor,0x399eff,i%2?3:1,.2,0,0,false)
 }
 art.end()
 assert.equal(art.count,16);assert.equal(art.group.children.length,2)
 for(const m of art.group.children){
  assert(m.visible&&m.isInstancedMesh&&m.count===8)
  assert(m.instanceMatrix.array.every(Number.isFinite))
 }
 art.begin();art.end()
 assert.equal(art.count,0)
 assert(art.group.children.every(m=>!m.visible))
})
