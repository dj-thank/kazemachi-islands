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
const n=1000,tag=process.argv[3]||'edge-'+Date.now()
assert(n>1&&n<=1300&&Number.isInteger(n)&&/^[\w-]+$/.test(tag))
const target=resolve(dir,'harbour/worker.mjs')
const bundle=await build({entryPoints:[target],bundle:true,write:false,platform:'browser',format:'esm',target:'es2022',define:{KZ_SITES_IDENTITY:'true'},legalComments:'none'})
const service=new Miniflare({cf:false,host:'127.0.0.1',port:0,modules:true,script:bundle.outputFiles[0].text,compatibilityDate:'2026-07-30',d1Databases:{DB:'tide-sample'},d1Persist:false,verbose:false})
const people=Array.from({length:n},(_,i)=>({ticket:randomTicket(),pose:[53,i,0,0,0,1,0,0,0],notes:true,tags:true,nick:"旅人灯"+i}))
try{
 const origin=(await service.ready).origin
 const db=await service.getD1Database('DB')
 for(const file of ['0000_tide','0001_short_notes','0002_note_pacing']){
  for(const stmt of readFileSync(resolve(dir,'drizzle/'+file+'.sql'),'utf8').split('--> statement-breakpoint'))await db.prepare(stmt.trim()).run()
 }
 async function post(path,data,status=200){
  const res=await fetch(origin+'/api/tide/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  const reply=await res.json()
  assert.equal(res.status,status,JSON.stringify(reply).slice(0,150))
  return reply
 }
 const result=[]
 async function run(tag,fn,expected){
  let total=0,max=0
  const times=[],start=performance.now()
  for(let i=0;i<n;i+=20){
   await Promise.all(people.slice(i,i+20).map(async(u,j)=>{
    const s=performance.now(),v=await fn(u,j+i)
    times.push(performance.now()-s)
    if(v.peers){max=Math.max(max,v.peers.length);total=Math.max(total,v.world);assert(v.peers.length<=16)}
    if(expected){assert.equal(v.here,n);assert.equal(v.world,n);assert.equal(v.notes.length,12);assert(v.notes.every(x=>x.text.startsWith('花市場')&&x.nick==='旅人灯'+x.text.split(' ').at(-1)));assert.equal(Object.keys(v.tags).length,v.peers.length);assert(Object.values(v.tags).every(n=>n.startsWith('旅人灯')))}
   }))
   await delay(32)
  }
  times.sort((a,b)=>a-b)
  const row={tag,n,ms:Math.round(performance.now()-start),p95:+times[949].toFixed(2),max,total};console.log(row);result.push(row)
 }
 const msg=(u,body)=>({ticket:u.ticket,town:53,body})
 await post('note',msg({ticket:randomTicket()},'test'),409)
 await post('note',msg(people[1],'<script>'),422)
 await run('admit',u=>post('pulse',u))
 const {list}=await post('visitors',{ticket:people[0].ticket})
 assert.equal(new Set(list.map(row=>row[0])).size,n)
 assert.equal(new Set(list.map(row=>row[2])).size,n)
 assert(list.every(row=>row[1]===53&&row[2].startsWith('旅人灯')))
 await post('pulse',{...people[0],nick:'<script>'},422)
 await run('send',(u,i)=>post('note',msg(u,'花市場を歩こう '+i)))
 await run('read',u=>post('pulse',u),true)
 await run('again',u=>post('pulse',u),true)
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM harbour_note').first()).n,1000)
 const moved=await post('pulse',{...people[0],pose:[54,...people[0].pose.slice(1)]})
 assert.equal(moved.notes.length,0)
 console.log('PASS',JSON.stringify(result))
}finally{await service.dispose()}
