// Controller contract only. This tiny DOM substitute does not claim visual/browser validation.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createAlmanac} from '../work/voyager/bloomnight/almanac/visit.mjs'
import {DAY_MS,eventAt,puzzleFor,validateCompletion} from '../work/voyager/bloomnight/almanac/core.mjs'
function surface(){
 const nodes=[]
 class Element{
  open=false;innerHTML='';listeners={};textContent=''
  addEventListener(k,fn){this.listeners[k]=fn}
  setAttribute(){}
  focus(){}
  remove(){this.removed=true}
  showModal(){this.open=true}
  close(){this.open=false;queueMicrotask(()=>this.listeners.close?.())}
  querySelector(selector){return selector===':focus'?null:{focus(){},textContent:'',disabled:false}}
  click(action){this.listeners.click({target:{closest:()=>({dataset:{action}})}})}
 }
 globalThis.document={createElement:()=>{const e=new Element();nodes.push(e);return e},head:{append(){}},body:{append(){}},activeElement:{focus(){}}}
 return {nodes,get dialog(){return nodes[1]}}
}
const settle=()=>new Promise(resolve=>setImmediate(resolve))
test('all five mini-game controllers emit a valid receipt and distinguish local results',async()=>{
 const oldDocument=globalThis.document
 try{
  const visited=new Set(),base=Math.floor(Date.parse('2026-12-20T09:00:00Z')/DAY_MS)*DAY_MS
  for(let t=1;t<=100&&visited.size<5;t++){
   let now=base+600000,e=eventAt(t,now)
   if(visited.has(e.game))continue
   visited.add(e.game)
   const fake=surface();let received=null,closed=0
   const ui=createAlmanac({now:()=>now,language:()=>t%2?'ja':'en',onClose:()=>closed++,onComplete:r=>{received=r;return {ok:true,local:true}}})
   assert.equal(ui.open(t,{title:'Test town'}),true);assert.equal(ui.isOpen,true)
   assert.equal(ui.open(t),false)
   const p=puzzleFor(e),click=a=>fake.dialog.click(a)
   if(e.game==='stars'||e.game==='bells')for(const n of p.sequence)click('pick:'+n)
   if(e.game==='garden')for(let i=0;i<3;i++){click('select:'+i);for(let n=0;n<p.targets[i];n++)click('drop')}
   if(e.game==='weave')for(let i=0;i<3;i++)for(let n=0;n<p.turns[i];n++)click('rotate:'+i)
   if(e.game==='lantern')for(let i=0;i<3;i++)for(let n=0;n<p.colours[i];n++)click('colour:'+i)
   now+=3000;click('finish');await settle()
   assert.ok(received);assert.equal(validateCompletion(received,now).ok,true)
   assert.match(fake.dialog.innerHTML,/旅の手帳に記録しました|Recorded in your travel notebook/)
   assert.doesNotMatch(fake.dialog.innerHTML,/Delivered as a journey mark/)
   click('close');await settle();assert.equal(ui.isOpen,false);assert.equal(closed,1)
   ui.destroy();assert.ok(fake.nodes.every(n=>n.removed))
  }
  assert.equal(visited.size,5)
 }finally{globalThis.document=oldDocument}
})
test('failed submission leaves the solved work available for retry and Escape closes',async()=>{
 const oldDocument=globalThis.document
 try{
  const fake=surface();let now=Date.parse('2026-12-20T09:00:00Z'),calls=0
  const ui=createAlmanac({now:()=>now,onComplete:()=>{calls++;return false}})
  ui.open(1);const e=ui.activeEvent,p=puzzleFor(e),click=a=>fake.dialog.click(a)
  if(e.game==='stars'||e.game==='bells')for(const n of p.sequence)click('pick:'+n)
  if(e.game==='garden')for(let i=0;i<3;i++){click('select:'+i);for(let n=0;n<p.targets[i];n++)click('drop')}
  if(e.game==='weave')for(let i=0;i<3;i++)for(let n=0;n<p.turns[i];n++)click('rotate:'+i)
  if(e.game==='lantern')for(let i=0;i<3;i++)for(let n=0;n<p.colours[i];n++)click('colour:'+i)
  now+=2000;click('finish');await settle();assert.equal(ui.isOpen,true)
  click('finish');await settle();assert.equal(calls,2)
  let stopped=false
  fake.dialog.listeners.keydown({key:'Escape',preventDefault(){},stopPropagation(){stopped=true}})
  await settle();assert.equal(stopped,true);assert.equal(ui.isOpen,false)
  ui.destroy()
 }finally{globalThis.document=oldDocument}
})
