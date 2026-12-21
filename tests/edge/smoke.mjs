// SPDX-License-Identifier: MIT
// Offline verification of the exact deployed files and the separate identity policies.
// No credentials or external service are required. Both databases are disposable.
import {Miniflare} from 'miniflare'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {randomTicket} from '../../work/voyager/bloomnight/tide/protocol.mjs'
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const root=fileURLToPath(new URL('../../dist/',import.meta.url))
const page=JSON.parse(readFileSync(resolve(root,'build.json'),'utf8'))
async function validate(hosted){
 const dir=resolve(root,hosted?'sites':'edge')
 const read=name=>readFileSync(resolve(dir,name))
 const assets={directory:resolve(dir,'client'),binding:'ASSETS',
  routerConfig:{has_user_worker:true,invoke_user_worker_ahead_of_assets:false},
  assetConfig:{html_handling:'auto-trailing-slash',not_found_handling:'none'}}
 const local=new Miniflare({cf:false,host:'127.0.0.1',port:0,modules:true,script:read('server/index.js').toString('utf8'),
  assets,compatibilityDate:'2026-07-30',d1Databases:{DB:'dress-rehearsal'},d1Persist:false,verbose:false})
 try{
  const {origin}=await local.ready
  assert(origin.startsWith('http://127.0.0.1:'))
  const db=await local.getD1Database('DB')
  for(const f of ['0000_tide','0001_short_notes','0002_note_pacing'])for(const line of read('drizzle/'+f+'.sql').toString('utf8').split('--> statement-breakpoint'))await db.prepare(line.trim()).run()
  assert.equal(sha(readFileSync(resolve(root,'風待ち群島_空に咲く夜.html'))),page.sha)
  assert(read('client/index.html').length<25*1024*1024)
  for(const f of ['index.html','audio/s000.mp3','audio/s500.mp3','Fumi.glb','THREE-LICENSE.txt']){
   const path=f==='index.html'?'?lang=ja&visit=whale':f
   const r=await fetch(origin+'/'+path,{redirect:'error'})
   assert.equal(r.status,200)
   assert.equal(sha(await r.bytes()),sha(read('client/'+f)),path)
  }
  async function send(endpoint,status=200,method='GET',body,id){
   const headers={'Content-Type':'application/json',Origin:origin}
   if(id)headers['oai-authenticated-user-id']='fixture-'+id
   const r=await fetch(origin+'/api/tide/'+endpoint,{method,headers,body:body?JSON.stringify(body):undefined,redirect:'error'})
   assert.equal(r.status,status,endpoint+' '+method)
   assert.match(r.headers.get('Cache-Control'),/no-store/)
   return r.json()
  }
  const info=await send('info')
  assert.equal(info.hosted,hosted)
  assert(!info.signedIn&&info.online&&info.socket&&info.stream==="town-v1"&&info.places===501)
  assert.equal((await send('info',200,'GET',null,'A')).signedIn,hosted)
  const guests=[randomTicket(),randomTicket()]
  for(const [i,ticket] of guests.entries()){
   const p=await send('pulse',200,'POST',{ticket,pose:[23,i,0,0,0,1,0,456,0]})
   assert.equal(p.here,i+1);assert.equal(p.peers.length,i)
  }
  assert.deepEqual((await send('map')).seats,[[23,2,0]])
  assert(info.chat&&info.aliases)
  const anna=await send('pulse',200,'POST',{ticket:guests[0],nick:'花の音',pose:[23,0,0,0,0,1,0,456,0]})
  await send('note',200,'POST',{ticket:guests[0],town:23,body:'花が咲いたよ'})
  const ben=await send('pulse',200,'POST',{ticket:guests[1],nick:'花の音',pose:[23,1,0,0,0,1,0,456,0],notes:true,tags:true})
  assert.notEqual(anna.id,ben.id)
  assert.equal(ben.tags[anna.id],'花の音')
  assert.equal(ben.notes[0].nick,'花の音')
  assert.equal(ben.notes[0].text,'花が咲いたよ')
  assert.equal((await send('visitors',200,'POST',{ticket:guests[1]})).list.length,2)
  const ribbon=(Math.floor(Date.now()/1000)+1600)+'.'+randomTicket()
  const lead=await send('pulse',200,'POST',{ticket:guests[0],ribbon,pose:[23,0,0,0,0,1,0,456,0]})
  const meet=await send('pulse',200,'POST',{ticket:guests[1],ribbon,pose:[23,9,0,0,0,1,0,456,0]})
  assert.deepEqual(meet.stops,[[23,1]])
  assert.deepEqual(meet.known,[lead.id])
  assert(!JSON.stringify(meet).includes(ribbon))
  const other=await send('pulse',200,'POST',{ticket:guests[0],pose:[499,0,0,0,0,1,0,456,0]})
  assert(!('stops'in other)&&!('known'in other))
  for(const ticket of guests)await send('leave',200,'POST',{ticket})
  assert.deepEqual((await send('map')).seats,[])
  const book={v:1,last:{t:456,at:Date.now(),p:[0,0,0,0,0]},trail:[0,456],letters:[426],seen:[0,456,426]}
  await send('journal',401)
  if(!hosted){
   await send('journal',401,'GET',null,'A')
   await send('journal',401,'PUT',{rev:0,book},'A')
   assert.equal((await db.prepare('SELECT count(*) AS n FROM harbour_book').first()).n,0)
  }else{
   assert.equal((await send('journal',200,'GET',null,'A')).rev,0)
   assert.equal((await send('journal',200,'PUT',{rev:0,book},'A')).rev,1)
   assert.equal((await send('journal',200,'GET',null,'B')).rev,0)
   await send('journal',409,'PUT',{rev:0,book},'A')
   await send('journal',409,'DELETE',{rev:1},'B')
   assert.equal((await send('journal',200,'GET',null,'A')).book.last.t,456)
   await send('journal',200,'DELETE',{rev:1},'A')
   assert.equal((await send('journal',200,'GET',null,'A')).rev,0)
  }
  console.log(hosted?'Local hosted fixture':'Local guest fixture','passed · assets, isolation, journal, 2 guests, clean departure')
 }finally{await local.dispose()}
}
await validate(false)
await validate(true)
