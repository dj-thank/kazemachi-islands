// SPDX-License-Identifier: MIT
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {library} from '../work/footfall/studio/world.mjs'
import {districts,prepare,localCity} from '../work/footfall/studio/atlas.mjs'
import {townPaths} from '../work/footfall/studio/footpaths.mjs'
import {cityLevel} from '../work/footfall/studio/settlements.mjs'
import {street,neighbor,journal,stampKey,award,twist,delivery} from '../work/voyager/bloomnight/street-life.mjs'
import {makeSolid} from '../work/voyager/bloomnight/town-toy.mjs'
import {compose,wave} from '../work/voyager/bloomnight/duet-sound.mjs'
import {startDuet,pathFor,volume,order,pages,tally,stepTrail,startTrail,trail,stopTrail} from '../work/voyager/bloomnight/footlights.mjs'
const names=[new Set(),new Set()],models=new Set(),songs=new Set(),stamps=new Set(),letters=new Set(),replies=new Set(),groups=new Set()
const lib=library(),atlas=prepare(lib),sample=new T.Vector3()
const src=readFileSync(new URL('../work/footfall/studio/low-flight.mjs',import.meta.url),'utf8')
const isolate=src.slice(0,src.indexOf(' function box('))+'solid(...q);'+src.slice(src.indexOf(' return function constrain(p,v){'))
const pilotSpace=(await import('data:text/javascript;base64,'+Buffer.from(isolate).toString('base64'))).pilotSpace
const V=(...a)=>new T.Vector3(...a)
let duets=0,audio=0,probes=0,verts=0,paths=0,drops=0,joins=0
const memory=new Map()
Object.defineProperty(globalThis,'localStorage',{value:{setItem(k,v){memory.set(k,v)},getItem:k=>memory.get(k)||null},configurable:true})
function geometry(parts,paint){
 const raw=parts.join(',')
 assert(!models.has(raw));models.add(raw)
 const item=makeSolid(parts,paint,5.38,7.8)
 let low=Infinity,high=-Infinity,rad=0
 for(const o of item.out){
  const p=o.g.attributes.position
  assert(Number.isInteger(o.c))
  for(let j=0;j<p.count;j++){
   sample.fromBufferAttribute(p,j).applyMatrix4(o.matrix)
   low=Math.min(low,sample.y);high=Math.max(high,sample.y)
   rad=Math.max(rad,Math.hypot(sample.x,sample.z));verts++
  }
 }
 assert(Math.abs(low)<1e-5&&Math.abs(high-item.height)<1e-5&&rad<=2.701)
}
const partial=process.argv.includes('--development')
for(const d of districts){
 const t=d.id+1,s=street(t),book=volume(t)
 assert.equal(s.t,t)
 assert.equal(s.stores.length,5)
 assert.equal(s.objects.length,3)
 assert.equal(s.melody.length,8)
 songs.add(s.melody.join())
 assert(s.dest!==t&&s.dest>0&&s.dest<=500)
 for(const actor of [s.guide,s.fromId,s.toId]){
  const person=neighbor(actor)
  assert(person.id===actor&&person.name&&person.face.startsWith('data:image/'))
 }
 for(const [j,b]of s.stores.entries()){
  for(const [i,l]of ['ja','en'].entries()){
   assert(b[l].length===6&&b[l].every(z=>z.trim()))
   names[i].add(b[l][0].toLowerCase())
   if(!i)replies.add(b[l][4])
  }
  if(j<3){
   geometry(s.objects[j],b.paint)
   for(const day of [20261222,20261231,20270101]){
    const a=twist(t,j,day)
    for(const i of [2,0,1]){
     assert(!a.aligned(i))
     for(let c=0;c<3;c++)a.turn(i)
     assert(a.aligned(i))
    }
    assert(a.solved);assert(journal.restored[t]&(1<<j))
   }
  }
 }
 if(!partial){
  for(const lang of ['ja','en']){
   const m=s.mail[lang]
   assert(m.length===13&&m.every(x=>x&&x!=='お手紙です。'&&x!=='A letter.'),t)
   assert(m[2]!==m[3]&&m[4]!==m[5],t)
  }
  stamps.add(s.mail.stamp.join(''))
  letters.add(s.mail.ja.join('\n'))
 }
 for(let ch=0;ch<2;ch++){
  journal.letter={t,ch,step:1}
  assert.equal(delivery().go,s.dest)
  journal.letter.step=2;assert.equal(delivery().go,t);drops+=2
 }
 journal.letter=null
 assert(book&&pages(t).includes(t)&&order(t)>=0&&order(t)<=4)
 if(!groups.has(book)){
  groups.add(book);geometry(book.artifact,book.paint)
  assert.equal(tally(t),0)
 }
 const level=cityLevel(townPaths(d,localCity(lib,atlas,d))),m=level.market
 assert(m&&m.t===t)
 for(const pos of [10.27,9.8,9.4,9.1])assert.equal(m.active(m.spawn(.16,pos,.012)),-1,'arrival '+t)
 for(const x of m.bounds){
  const stop=pilotSpace([x.x,x.y,x.z,x.hw,x.hd,x.h,x.a])
  for(const u of [-1,1]){
   const top=u===1?x.y+x.h:x.y
   const p=V(x.x,top+u*12,x.z)
   assert(stop(p,V(0,-u*22,0))&&(p.y-top)*u>0);probes++
   for(let axis=0;axis<2;axis++){
    const theta=x.a+axis*Math.PI/2,r=axis?x.hd:x.hw,X=u*Math.cos(theta),Z=-u*Math.sin(theta)
    const q=V(x.x+12*X,x.y+x.h*.5,x.z+12*Z)
    assert(stop(q,V(-12*X,0,-12*Z))&&Math.hypot(q.x-x.x,q.z-x.z)>=r,t)
    probes++
   }
  }
 }
 for(const h of m.houses){
  const target=m.facing(h.j)
  assert.equal(m.active(target),h.j)
  for(const u of [-1,1])for(const v of [-1,1]){
   const x=h.world(u*(h.width/2+.08),0,v*(h.depth/2+.07))
   assert(Math.hypot(x.x-m.pad.x,x.z-m.pad.z)<m.pad.r,'corner '+t)
   joins++
  }
 }
 for(const day of [20261221,20261222,20261231,20270101,20270311,20270417]){
  let a=m.spawn(.16,10.27)
  for(const node of pathFor(t,day)){
   const stop=m.spawn(node.u,node.w)
   for(let i=0;i<=60;i++){
    const x=a.x+(stop.x-a.x)*i/60,z=a.z+(stop.z-a.z)*i/60
    const levelY=level.ground(x,z,m.pad.y)
    assert(Number.isFinite(levelY)&&Math.abs(levelY-m.pad.y)<.18,'trail '+t+' / '+day);paths++
   }
   a=stop
  }
 }
 for(let mask=0;mask<16;mask++){
  startDuet(t,s.guide,20261221)
  const pair=trail(t)
  assert.equal(pair.route.length,4)
  assert.equal(stepTrail(t,m,m.spawn(0,10.27)),0)
  for(let i=0;i<4;i++){
   const w=pair.route[i].w,u=mask&(1<<i)?1.04:-1.04
   const p=m.spawn(u,w)
   assert.equal(stepTrail(t,m,{...p,floor:p.floor+1}),0)
   assert.equal(stepTrail(t,m,m.spawn(u*3,w)),0)
   assert(Math.abs(level.ground(p.x,p.z,m.pad.y)-p.floor)<.18)
   assert.equal(stepTrail(t,m,p),i+1)
   assert.equal(stepTrail(t,m,p),0)
   assert(pair.notes[i][0][0]<pair.notes[i][1][0])
  }
  const row=journal.duets[t]
  assert(row.length===11&&row[1]===s.guide&&row[2]===mask)
  assert(row.slice(3).every(n=>Number.isInteger(n)&&n>=48&&n<=84))
  if(mask===(t%16)){
   const song=compose(t,row),wav=wave(song)
   assert(wav.byteLength===44+song.size*4)
   for(const channel of song.channels){
    let power=0
    for(const value of channel){
     assert(Number.isFinite(value)&&Math.abs(value)<.92)
     power+=value*value
    }
    assert(power>25&&Math.abs(channel.at(-1))<.001)
   }
   audio++
  }
  duets++
  stopTrail()
 }
 startTrail(t)
 assert.equal(stepTrail(t,m,m.spawn(.16,10.27),2),0)
 for(const [i,a]of trail(t).route.entries())assert.equal(stepTrail(t,m,m.spawn(a.u,a.w),i+3),i+1)
 stopTrail()
 if(order(t)<4)award(t,order(t))
 if(t%10===0)assert.equal(tally(t),10)
}
// Both the chapter and its keepsake should identify a single district.
for(const lang of ['ja','en']){
 for(const i of [0,13]){
  const entries=[...groups].map(book=>book[lang][i].normalize('NFKC').trim().toLowerCase())
  assert(entries.every(Boolean))
  assert.equal(new Set(entries).size,50,lang+' duplicate '+(i?'keepsake':'chapter'))
 }
}
assert.equal(groups.size,50);assert.equal(models.size,1550);assert.equal(songs.size,500)
assert.equal(names[0].size,2500);assert.equal(names[1].size,2500)
if(!partial){assert.equal(letters.size,500);assert.equal(stamps.size,500)}
const readback=await import('../work/voyager/bloomnight/street-life.mjs?readback')
assert.deepEqual(readback.journal,journal)
console.log(JSON.stringify({towns:districts.length,groups:groups.size,brands:names.map(v=>v.size),models:models.size,verts,songs:songs.size,stamps:stamps.size,replies:replies.size,letters:letters.size,drops,paths,joins,probes,duets,audio,save:memory.get(stampKey).length}))
