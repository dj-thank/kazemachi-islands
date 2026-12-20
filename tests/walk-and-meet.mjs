import {cameraHeight,cutsView} from '../work/voyager/bloomnight/tide/headroom.mjs'
import {signpost} from '../work/voyager/bloomnight/tide/gathering.mjs'
import test from 'node:test'
import {once} from 'node:events'
import {createServer} from 'node:http'
import http from 'node:http'
import {gunzipSync,brotliDecompressSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {letterBird} from '../atelier/letter-bird.mjs'
import {validateGLB} from '../work/voyager/bloomnight/wardrobe/validate.mjs'
import {placeFriends,bearing,garland} from '../work/voyager/bloomnight/tide/gathering.mjs'
import {roadPoints} from '../work/voyager/bloomnight/tide/post-road.mjs'
import {relayFor,connectedRoutes} from '../work/voyager/bloomnight/tide/relay.mjs'
import {publicFiles} from '../harbour/static.mjs'
test('six plates per town, refuse a mixed-height edge, shift round a blocked spot',()=>{
 const q={a:Math.PI/4,at:(x,z)=>({x,z,floor:1})}
 for(let town=0;town<=500;town++){
  const a=roadPoints({q,ground:()=>1},town)
  assert.equal(a.length,6)
  assert.equal(new Set(a.map(x=>x.side+'-'+x.i)).size,6)
  assert(a.every(x=>x.town===town&&x.y===1&&Math.abs(x.x-(x.side?0:.21))<.9))
 }
 const b=roadPoints({q,ground:(x,z)=>Math.abs(z-19.05)<.13?null:1},23)
 assert.equal(b.length,6)
 assert.notEqual(b[0].z,19.05)
 assert.equal(roadPoints({q,ground:(x,z)=>Math.sin(z*8)+Math.cos(x*6)},2).length,0)
})
test('one daily itinerary follows actual links and survives imports, next day uses a new start',()=>{
 const links=Array.from({length:501},(_,i)=>[[(i+500)%501],[(i+1)%501]])
 const today='2026-12-02',tomorrow='2026-12-03'
 for(let t=0;t<=500;t++){
  const r=relayFor(links,[],today,t)
  const [a,b,c]=r.towns
  assert.equal(a,t);assert.equal(r.next,t);assert.equal(new Set(r.towns).size,3)
  assert(links[a].some(x=>x[0]===b)&&links[b].some(x=>x[0]===c))
  const m=[[a,today,1],[b,today,4]]
  const partial=relayFor(links,m,today,c)
  assert.equal(partial.completed,2);assert.equal(partial.next,c);assert.equal(partial.awarded,false)
  m.push([c,today,2])
  const done=relayFor(links,m,today,c)
  assert(done.awarded);assert.equal(done.next,undefined);assert.equal(connectedRoutes(links,done.signed).length,2)
  assert.equal(relayFor(links,m,tomorrow,c).completed,0)
 }
})
test('16 arrivals at one gate occupy separate reachable points and stay put while looking around',()=>{
 const f=placeFriends(),p={x:0,z:0,yaw:Math.PI*.25}
 const people=Array.from({length:16},()=>({place:new Vector3()}))
 f.start(p,()=>.2)
 const fit=o=>f.fit(o,new Vector3(0,.2,0),0)
 const pos=people.map(o=>fit(o).clone())
 for(const [i,v] of pos.entries()){
  assert(v.length()>1)
  for(const w of pos.slice(0,i))assert(v.distanceTo(w)>.96)
 }
 p.yaw+=1.8;f.start(p,()=>.2)
 people.forEach((o,i)=>assert.deepEqual(fit(o),pos[i]))
 f.start(p,()=>null)
 assert.equal(fit(people[0]),null)
 assert.equal(bearing({x:0,z:0,yaw:0},0,-7).angle,0)
 assert.equal(bearing({x:0,z:0,yaw:Math.PI/2},1,0).angle,0)
})
test('the camera clears the glasshouse entrance along the whole boom in every station orientation',()=>{
 for(let id=0;id<=500;id++){
  const c=Math.cos(id*.028),s=Math.sin(id*.028),y=(id%17)*.07
  const at=(u,v)=>({x:u*c+v*s+id,z:-u*s+v*c-65})
  const q={uv:(x,z)=>({u:(x-id)*c-(z+65)*s,v:(x-id)*s+(z+65)*c}),y}
  const p={...at(0,40.41),floor:y+.0255}
  const limit=(u,v,h=2.34)=>cameraHeight(q,p,at(u,v).x,at(u,v).z,y+h)-y
  assert(limit(3.407,41.119)<2)
  assert(limit(4.65,41.37,3.62)<2)
  assert(Math.abs(limit(0,36.95)-2.34)<1e-6)
  assert(Math.abs(limit(3.407,41.119,1.82)-1.82)<1e-6)
 }
 const p={x:0,z:0,yaw:0}
 assert(cutsView(p,{x:.15,z:2.14},true,3.4))
 assert(cutsView(p,{x:.22,z:.35},false,0))
 assert(!cutsView(p,{x:0,z:-1.5},true,3.4))
})
test('a just-arrived friend cannot turn the camera toward a rounding error',()=>{
 const p={x:31,z:10,yaw:0}
 const candidate=(x,z,friend=false)=>({friend,mode:0,point:{x,z},actor:{group:{visible:false}}})
 assert.equal(signpost(p,[candidate(31.002,9.99,true)]),null)
 const selected=signpost(p,[candidate(32,11),candidate(40,11,true)])
 assert(selected.friend&&selected.distance===9)
})
test('a pair of replies forms a finite bridge of stars, including reduced-motion mode',()=>{
 const arc=garland()
 arc.begin({x:0,z:1,floor:.3},new Vector3(3,.4,7),2000)
 arc.tick(2250,false,false);assert(arc.group.visible);assert.equal(arc.group.children[0].count,64)
 assert(arc.group.children[0].instanceMatrix.array.every(Number.isFinite))
 arc.tick(5000,false,true);assert.equal(arc.group.children[0].count,16)
 arc.tick(7400,false,false);assert(!arc.group.visible)
})
test('Fumi is a reproducible, self-contained animated costume built from source',async()=>{
 const bytes=await letterBird()
 assert(bytes.equals(await letterBird()))
 assert.doesNotThrow(()=>validateGLB(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)))
 const json=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString())
 assert.deepEqual(json.animations.map(a=>a.name).sort(),['Dance','Fly','Idle','Walk','Wave'])
 assert(!json.buffers[0].uri)
})
test('precompressed client, conditional GET and audio ranges use the original bytes',async t=>{
 const page=Buffer.from('Welcome!'.repeat(8192))
 const send=publicFiles(page),server=createServer((req,res)=>send(req,res,req.url))
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 t.after(()=>server.close())
 const request=(path,headers={},method='GET')=>new Promise((yes,no)=>{
  http.request({host:'127.0.0.1',port:server.address().port,path,method,headers},res=>{
   const chunks=[];res.on('data',b=>chunks.push(b));res.on('end',()=>yes({status:res.statusCode,head:res.headers,bytes:Buffer.concat(chunks)}))
  }).on('error',no).end()
 })
 for(const [accept,coding,unpack] of [['br, gzip','br',brotliDecompressSync],['br;q=0, gzip','gzip',gunzipSync],['identity',undefined,b=>b]]){
  const back=await request('/',{'Accept-Encoding':accept})
  assert.equal(back.head['content-encoding'],coding);assert(page.equals(unpack(back.bytes)))
  const again=await request('/',{'Accept-Encoding':accept,'If-None-Match':back.head.etag})
  assert.equal(again.status,304);assert.equal(again.bytes.length,0)
 }
 const song=readFileSync(new URL('../audio/s023.mp3',import.meta.url))
 const partial=await request('/audio/s023.mp3',{Range:'bytes=1-30'})
 assert.equal(partial.status,206);assert(partial.bytes.equals(song.subarray(1,31)))
 assert((await request('/audio/s023.mp3',{Range:'bytes=-100'})).bytes.equals(song.subarray(-100)))
 assert.equal((await request('/audio/s023.mp3',{Range:'bytes=300-1'})).status,416)
 assert.equal((await request('/audio/s023.mp3',{},'HEAD')).bytes.length,0)
 assert.equal((await request('/audio/s999.mp3')).status,404)
 assert.equal((await request('/package.json')).status,404)
})
