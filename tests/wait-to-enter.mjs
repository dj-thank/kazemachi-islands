// Admission is acknowledged by /pulse before the client tries an upgrade.
// Keep the retry interval even across gestures, title changes and other busy events.
import assert from 'node:assert/strict'
import test from 'node:test'
import {createRadio} from '../work/voyager/bloomnight/tide/radio.mjs'
import {setImmediate} from 'node:timers/promises'

test('a full town stays playable without premature joins or competing WebSocket attempts',async t=>{
 let now=1777608000000
 const methods=[],ws=[]
 const originals=new Map()
 function provide(k,v){
  originals.set(k,Object.getOwnPropertyDescriptor(globalThis,k))
  Object.defineProperty(globalThis,k,{configurable:true,writable:true,value:v})
 }
 t.after(()=>{for(const [k,o] of originals){if(o)Object.defineProperty(globalThis,k,o);else delete globalThis[k]}})
 t.mock.method(Date,'now',()=>now)
 provide('location',new URL('http://127.0.0.1:1/'))
 provide('document',{hidden:false,addEventListener(){}})
 provide('addEventListener',()=>{})
 provide('WebSocket',class{constructor(){ws.push(now)} close(){}})
 provide('fetch',async(url,options)=>{
  const key=url.split('/').at(-1)
  if(key==='info')return Response.json({v:1,socket:true,now,online:true})
  if(key==='leave')return Response.json({now,left:true})
  assert.equal(key,'pulse')
  const request=JSON.parse(options.body)
  methods.push([request.pose[0],now])
  if(methods.length===1)return Response.json({reason:'full'},{status:503,headers:{'Retry-After':'24'}})
  return Response.json({now,world:1,here:1,peers:[],town:request.pose[0]})
 })
 const sky=createRadio({enabled:true,onPeers:()=>{},onSpark:()=>{}})
 await setImmediate()
 const one=[23,0,0,0,0,1,0,0,0],other=[467,810,0,40,30,1,0,0,1]
 sky.update(one);await setImmediate()
 assert.equal(sky.state.status,'full')
 assert(sky.waiting()>=24&&sky.waiting()<=32)
 for(let i=0;i<23;i++){
  now+=1000
  sky.changing();sky.update(i%2?one:other)
  await setImmediate()
 }
 assert.equal(await sky.ring({townId:467}),false)
 assert.equal(methods.length,1)
 assert.equal(ws.length,0)
 now+=9500
 sky.update(other);await setImmediate()
 assert.equal(sky.waiting(),0)
 assert.equal(sky.state.status,'linked')
 assert.equal(methods.length,2);assert.equal(methods[1][0],467)
 assert.equal(ws.length,0)
 sky.update(other)
 assert.equal(ws.length,1)
 sky.leave()
})

test('a dropped first handshake retries once in the street, honours server delays and never loops during solo play',async t=>{
 let now=1777608000000
 const calls=[],visits=[],session=new Map()
 function provide(k,v){
  session.set(k,Object.getOwnPropertyDescriptor(globalThis,k))
  Object.defineProperty(globalThis,k,{configurable:true,writable:true,value:v})
 }
 t.after(()=>{for(const [k,o] of session){if(o)Object.defineProperty(globalThis,k,o);else delete globalThis[k]}})
 t.mock.method(Date,'now',()=>now)
 t.mock.method(Math,'random',()=>.5)
 provide('location',new URL('http://127.0.0.1/'))
 const doc={hidden:false,addEventListener(){}}
 provide('document',doc)
 provide('addEventListener',()=>{})
 provide('fetch',async(url,opt)=>{
  if(url.endsWith('/info')){
   calls.push(now)
   if(calls.length===1)throw new DOMException('aborted','AbortError')
   if(calls.length===2)return Response.json({reason:'busy'},{status:503,headers:{'Retry-After':'8'}})
   if(calls.length===3)return new Response('',{status:404})
   return Response.json({v:1,socket:false,online:true,now,ribbons:1})
  }
  if(url.endsWith('/leave'))return Response.json({left:true,now})
  if(!url.endsWith('/pulse'))throw Error('unexpected method')
  const {pose}=JSON.parse(opt.body)
  visits.push(pose[0])
  return Response.json({now,world:1,here:1,town:pose[0],peers:[]})
 })
 const q=createRadio({enabled:true,onPeers(){},onSpark(){}})
 await setImmediate()
 const tick=async ms=>{
  now+=ms
  for(let k=0;k<10;k++)q.update([23,0,0,0,0,1,0,0,0])
  await setImmediate()
 }
 assert.equal(q.state.status,'offline')
 await tick(1000);assert.equal(calls.length,1)
 await tick(600);assert.equal(calls.length,2)
 await tick(7900);assert.equal(calls.length,2)
 await tick(150);assert.equal(calls.length,3)
 await tick(59000);assert.equal(calls.length,3)
 doc.hidden=true
 await tick(2300);assert.equal(calls.length,3)
 doc.hidden=false
 await tick(20);assert.equal(calls.length,4)
 await tick(20);assert.deepEqual(visits,[23])
 assert.equal(q.state.status,'linked')
 assert.equal(q.state.supportsTickets,true)
 q.toggle(false)
 await tick(120000)
 assert.equal(q.state.status,'solo')
 assert.equal(calls.length,4);assert.deepEqual(visits,[23])
})
