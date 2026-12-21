// SPDX-License-Identifier: MIT
// Local workerd + disposable D1 only. No external load target can be supplied.
import {Miniflare} from 'miniflare'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {voyageAt} from '../../work/voyager/bloomnight/tide/voyage.mjs'
import {retryConnection} from '../../work/voyager/bloomnight/tide/resilience.mjs'
import {randomTicket} from '../../work/voyager/bloomnight/tide/protocol.mjs'
import {puzzleFor,eventAt} from '../../work/voyager/bloomnight/almanac/core.mjs'
import {setTimeout as delay} from 'node:timers/promises'
import http from 'node:http'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const dir=fileURLToPath(new URL('../../',import.meta.url))
const n=Number(process.argv[2]||1000),tag=process.argv[3]||'edge-'+Date.now()
assert(n>1&&n<=1300&&Number.isInteger(n)&&/^[\w-]+$/.test(tag))
const target=resolve(dir,'harbour/worker.mjs')
const bundle=await build({entryPoints:[target],bundle:true,write:false,platform:'browser',format:'esm',target:'es2022',define:{KZ_SITES_IDENTITY:'true'},legalComments:'none'})
const service=new Miniflare({cf:false,host:'127.0.0.1',port:0,modules:true,script:bundle.outputFiles[0].text,compatibilityDate:'2026-07-30',d1Databases:{DB:'tide-sample'},d1Persist:false,verbose:false})
const sockets=new Set(),errors=[]
const cohort=Array.from({length:n},(_,i)=>({i,ticket:randomTicket(),artist:randomTicket(),agent:new http.Agent({keepAlive:true,maxSockets:1,maxFreeSockets:1,timeout:40000})}))
let retries=0,received=0,posted=0,success=0
const sorted=x=>[...x].sort((a,b)=>a-b)
const metric=x=>{let a=sorted(x);return [0.5,0.95,0.99,1].map(q=>Number(a[Math.round((a.length-1)*q)]?.toFixed(1)))}
const inject=process.env.KAZEMACHI_TEST_LOSS==='1'
const together=process.env.KAZEMACHI_TEST_RIBBONS==='1'
const invites=together?Array.from({length:Math.ceil(n/5)},()=>Math.floor(Date.now()/1000+1800)+'.'+randomTicket()):[]
const known=new Map()
const summary={n,pass:false,rounds:[],error:[],droppedForTest:0,refusedForTest:0,secondTry:0,reason:{},recovered:{pulse:0,ring:0,leave:0,send:0}}
if(together)summary.meetings={groups:invites.length,checked:0,townChecks:0}
try{
 async function durable(a,path,body){
  const at=performance.now()
  const p=await retryConnection(()=>post(a,path,body),()=>true,(err,times)=>{
   retries++;summary.recovered[path]++
   if(times>1)summary.secondTry++
   const type=err.code||err.name;summary.reason[type]=1+(summary.reason[type]||0)
  })
  p.elapsed=performance.now()-at
  return p
 }
 const origin=(await service.ready).origin
 if(!origin.startsWith('http://127.0.0.1:'))throw Error('Unexpected host')
 const db=await service.getD1Database('DB')
 const migration=readFileSync(resolve(dir,'drizzle/0000_tide.sql'),'utf-8').split('--> statement-breakpoint').map(x=>x.trim())
 for(const file of ['0001_short_notes','0002_note_pacing'])migration.push(...readFileSync(resolve(dir,'drizzle/'+file+'.sql'),'utf8').split('--> statement-breakpoint').map(x=>x.trim()))
 for(const stmt of migration)await db.prepare(stmt).run()
 async function get(path){
  const res=await fetch(origin+'/api/tide/'+path)
  assert.equal(res.status,200)
  return res.json()
 }
 function post(a,path,body){
  return new Promise((resolve,reject)=>{
   if(a.refused&&path==='pulse'){
    a.refused=false;summary.refusedForTest++
    return reject(Object.assign(Error('Simulated full reconnect queue'),{code:'ECONNREFUSED'}))
   }
   const start=performance.now()
   const raw=JSON.stringify(body)
   const r=http.request(origin+'/api/tide/'+path,{method:'POST',agent:a.agent,headers:{Origin:origin,'Content-Type':'application/json','Content-Length':Buffer.byteLength(raw)}},res=>{
    let body='';res.setEncoding('utf8');res.on('data',x=>body+=x)
    res.on('end',()=>{try{received+=body.length;posted+=raw.length;if(res.statusCode!==200)throw Error(res.statusCode+' / '+path+' / '+body.slice(0,136));const msg=JSON.parse(body);success++;resolve({msg,elapsed:performance.now()-start})}catch(e){reject(e)}})
   })
   r.on('socket',s=>{
    if(!sockets.has(s)){sockets.add(s);s.once('close',()=>sockets.delete(s))}
    if(a.breakNext&&path==='pulse'){a.breakNext=false;summary.droppedForTest++;a.refused=a.i%32===0;s.destroy()}
   })
   r.on('error',reject)
   r.setTimeout(7500,()=>r.destroy(Object.assign(Error('timeout'),{code:'ETIMEDOUT'})))
   r.end(raw)
  })
 }
 const cap=await get('info');assert(cap.hosted&&!cap.signedIn&&cap.socket&&cap.stream==="town-v1"&&cap.online);console.log('edge ready',cap)
 const period=n<100?1300:4050
 async function ramp(group,task,duration=period){
  const start=performance.now(),todo=[]
  const step=n>300?8:2
  for(let i=0;i<group.length;i+=step){
   const wait=duration*i/group.length+start-performance.now()
   if(wait>0)await delay(wait)
   for(const c of group.slice(i,i+step))todo.push(task(c).catch(e=>{errors.push(e.message.slice(0,105));return {elapsed:-1}}))
  }
  const all=await Promise.all(todo)
  return {elapsed:all.map(x=>x.elapsed).filter(v=>v>=0),span:Math.round(performance.now()-start)}
 }
 const loop=Number(process.env.KAZEMACHI_TEST_ROUNDS||(n>100?3:2))
 assert(Number.isInteger(loop)&&loop>=2&&loop<=100)
 for(const plan of ['spread','gather','return']){
  const elapsed=[]
  let span=0,peak=0,reopened=0
  for(let tick=0;tick<loop;tick++){
   const result=await ramp(cohort,async a=>{
    const i=a.i
    a.t=plan==='gather'?23:plan==='return'?i%50+1:i%501
    if(tick===0&&plan==='return'&&i%10===0){a.agent.destroy();reopened++}
    if(inject&&plan==='spread'&&tick===Math.min(15,loop-1)&&i%8===0)a.breakNext=true
    const x=Math.round(Math.sin(i*5+tick)*520),z=Math.round(Math.cos(tick+2*i)*1380)
    const pose=[a.t,x,30,z,51,1,i%5,i*29,0],trail=Array.from({length:14},(_,k)=>[(k-14)*360,x+k*41,30,z-k*48,42,1])
    const g=Math.floor(i/5),ribbon=invites[g]
    const p=await durable(a,'pulse',{ticket:a.ticket,pose,trail,ribbon})
    const v=p.msg
    if(together){
     known.set(v.id,g)
     if(tick>0){
      const others=Math.min(5,n-g*5)-1
      assert.equal(v.stops.reduce((sum,r)=>sum+r[1],0),others)
      summary.meetings.townChecks++
      const expected=plan==='gather'?others:0
      assert.equal(v.known.length,expected)
      assert(v.known.every((id,j)=>known.get(id)===g&&v.peers[j][0]===id))
      if(expected)summary.meetings.checked++
     }
    }
    assert.equal(v.town,a.t);assert(v.peers.length<=16);assert(v.peers.every(q=>q[1]===a.t&&q[0]!==v.id))
    if(plan==='gather'&&tick>0){assert.equal(v.here,n);assert.equal(v.peers.length,Math.min(16,n-1))}
    peak=Math.max(peak,v.peers.length)
    return p
   })
   elapsed.push(...result.elapsed);span+=result.span
   console.error(plan,tick,'success',result.elapsed.length,'open sockets',sockets.size,'distribution',metric(result.elapsed),'errors',errors.slice(0,2))
   if(errors.length>=Math.max(5,n*.03))throw Error('stop: excessive errors')
   if(n<100)await delay(500)
  }
  const map=await get('map'),live=map.seats.reduce((s,row)=>s+row[1],0)
  const outcome={plan,live,connected:sockets.size,towns:map.seats.length,peak,posts:elapsed.length,ms:span,ms50_95_99_Max:metric(elapsed),reopened}
  summary.rounds.push(outcome)
  assert.equal(live,n);assert.equal(sockets.size,n);assert.equal(map.seats.length,plan==='gather'?1:Math.min(n,plan==='spread'?501:50))
  if(plan==='gather'){
   const a=cohort[0],start=Date.now()-2900,e=eventAt(a.t,start),p=puzzleFor(e),solution={stars:p.sequence,garden:p.targets,weave:p.turns,bells:p.sequence,lantern:p.colours}[e.game]
   const body={ticket:a.ticket,artist:a.artist,receipt:{townId:a.t,startedAt:start,completedAt:Date.now(),solution,eventId:e.id}}
   const first=(await durable(a,'ring',body)).msg,second=(await durable(a,'ring',body)).msg
   assert(first.added&&!second.added&&first.lights.n===1&&second.lights.n===1);summary.dedup=true
  }
 }
 if(process.env.KAZEMACHI_TEST_CREW==='1'){
  // Do not let the six-minute clock tick over in the middle of this scenario.
  const dock=voyageAt(Date.now())
  if(dock.until-Date.now()<29000)await delay(dock.until-Date.now()+250)
  const stop=voyageAt(Date.now()),assigned=new Set()
  const arrivals=await ramp(cohort,async a=>{
   const pose=[stop.town,a.i%13,30,0,51,0,a.i%5,a.i*23,1]
   return durable(a,'pulse',{ticket:a.ticket,pose})
  })
  assert.equal(arrivals.elapsed.length,n)
  const lights=await ramp(cohort,async a=>{
   const send={ticket:a.ticket,artist:a.artist,town:stop.town,voyage:stop.no}
   const p=await durable(a,'send',send)
   assert.equal(p.msg.added,true)
   assert(!assigned.has(p.msg.number))
   assigned.add(p.msg.number)
   return p
  })
  assert.equal(assigned.size,n);assert.equal(Math.max(...assigned),n)
  const count=(await get('map')).cargo
  assert.equal(count.n,n)
  assert.equal(count.no,stop.no)
  summary.festival={town:stop.town,lights:count.n,ms50_95_99_Max:metric(lights.elapsed)}
  console.log('shared sky',summary.festival)
 }
 const before=(await db.prepare('SELECT COUNT(*) as n FROM harbour_seat').first()).n
 assert.equal(before,n)
 await ramp(cohort,async c=>{
  return durable(c,'leave',{ticket:c.ticket})
 },n<120?680:3000)
 const left=await get('map')
 assert.equal(left.seats.length,0);assert.equal(left.lights.length,1)
 assert.equal(errors.length,0);assert(retries<=.03*success,'more than 3% of operations needed a retry')
 if(inject){assert.equal(summary.droppedForTest,Math.ceil(n/8));assert(summary.recovered.pulse>=summary.droppedForTest)
  assert.equal(summary.refusedForTest,Math.ceil(n/32));assert(summary.secondTry>=summary.refusedForTest)
 }
 summary.remaining=left.seats.length;summary.pass=true
}finally{
 for(const a of cohort)a.agent.destroy()
 await service.dispose()
 Object.assign(summary,{received,posted,success,retries,error:errors.slice(0,6),failures:errors.length})
 mkdirSync(resolve(dir,'dist/load'),{recursive:true})
 writeFileSync(resolve(dir,'dist/load/'+tag+'.json'),JSON.stringify(summary,null,2));console.log(JSON.stringify(summary))
}
