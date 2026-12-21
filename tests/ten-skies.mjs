// SPDX-License-Identifier: MIT
// Run separately with node tests/ten-skies.mjs
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {guardFoundations,terraces,kindAt,circuit} from '../work/voyager/bloomnight/sky-contours.mjs'
import {gift} from '../work/voyager/bloomnight/town-toy.mjs'
import {editions} from '../work/voyager/bloomnight/town-editions.mjs'
import {prints} from '../work/voyager/bloomnight/craft-prints.mjs'
const T=createRequire(new URL('../package.json',import.meta.url))('three')
const src=readFileSync(new URL('../work/footfall/studio/low-flight.mjs',import.meta.url),'utf8')
// Exercise only the newly introduced volumes, with the normal swept-contact solver.
const isolate=src.slice(0,src.indexOf(' function box('))+'solid(...q);'+src.slice(src.indexOf(' return function constrain(p,v){'))
const pilotSpace=(await import('data:text/javascript;base64,'+Buffer.from(isolate).toString('base64'))).pilotSpace
let faces=0,probes=0,base=0,verts=0,minHeight=Infinity,maxHeight=0
assert.equal(new Set(prints).size,501)
for(let t=1;t<=500;t++){
  const data=editions[t],item=gift(t)
  assert.ok(data&&data[0].length===7&&data[1].length===7&&data[4].length===item.out.length*10)
  assert.ok(prints[t].startsWith('data:image/webp;base64,'))
  assert.ok(Number.isFinite(item.height)&&item.height>0&&item.height<=7.8001)
  let low=Infinity,high=-Infinity,rad=0
  minHeight=Math.min(minHeight,item.height);maxHeight=Math.max(maxHeight,item.height)
  const p=new T.Vector3()
  for(const o of item.out){
    const pos=o.g.attributes.position
    for(let j=0;j<pos.count;j++){
      p.fromBufferAttribute(pos,j).applyMatrix4(o.matrix)
      low=Math.min(low,p.y);high=Math.max(high,p.y);rad=Math.max(rad,Math.hypot(p.x,p.z));verts++
    }
  }
  assert(Math.abs(low)<1e-5&&Math.abs(high-item.height)<1e-5&&rad<=2.7,'floor '+t)
}
for(const t of circuit){
 const data=[],pods=terraces(kindAt(t-1))
 guardFoundations((...args)=>data.push(args),t-1)
 assert.equal(data.length,pods.length)
 for(let i=0;i<data.length;i++){
  const args=data[i],{x,z,top,h,r,faces:n,spin,foot}=pods[i],stop=pilotSpace(args)
  const hit=(p,v)=>{assert(stop(p,v),'passed through '+t+' '+i);probes++;return p}
  const V=(...a)=>new T.Vector3(...a)
  assert(hit(V(x,top+40,z),V(0,-120,0)).y>top)
  assert(hit(V(x,top-h-40,z),V(0,120,0)).y<top-h)
  for(let m=0;m<n;m++){
   const a=spin+(m+.5)*2*Math.PI/n,s=Math.sin(a),c=Math.cos(a),y=top-h*.5
   const p=hit(V(x+100*s,y,z+100*c),V(-100*s,0,-100*c))
   const q=hyp(p.x-x,p.z-z),extent=(foot+(r-foot)*(p.y-top+h)/h)*Math.cos(Math.PI/n)
   assert(q>=extent-.01,'wall inside '+t)
   faces++
  }
  base++
 }
}
function hyp(a,b){return Math.hypot(a,b)}
console.log({art:500,verts,minHeight,maxHeight,base,faces,probes})

import {library} from '../work/footfall/studio/world.mjs'
import {districts,prepare,localCity} from '../work/footfall/studio/atlas.mjs'
import {townPaths} from '../work/footfall/studio/footpaths.mjs'
import {cityLevel} from '../work/footfall/studio/settlements.mjs'
import {lots} from '../work/voyager/bloomnight/borough-layout.mjs'
const lib=library(),atlas=prepare(lib),fail=[],sums={},log=[],{abs,hypot}=Math
function issue(id,why,...p){sums[why]=(sums[why]||0)+1;if(fail.length<5000)fail.push([id+1,why,...p.map(v=>Number(v.toFixed(2)))])}
let spans=0,branches=new Set();let paths=0,checks=0,places=0,links=0
for(const d of districts){
 let id=d.id
 const city=localCity(lib,atlas,d),level=cityLevel(townPaths(d,city)),pads=level.pads
 const i=pads.findIndex(x=>x.street==='旅の工芸広場'),a=pads[i],b=pads.slice(0,i).filter(x=>x.street==='工芸通り')[0]
 if(!a||!b)throw new Error('No court '+id)
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
 const sample=(p,q,r1=0,r2=0,tag='main')=>{
  let count=Math.max(1,Math.ceil((dist(p,q)-r1-r2)*4))
  for(const dir of [1,-1]){
  let prior=dir>0?p.y:q.y
  for(let jj=0;jj<=count;jj++){
   const j=dir>0?jj:count-jj
   const t=(r1+(dist(p,q)-r1-r2)*j/count)/dist(p,q),x=p.x+(q.x-p.x)*t,z=p.z+(q.z-p.z)*t
   const y=level.ground(x,z,prior)
   checks++
   if(y==null||!isFinite(y)||Math.abs(y-prior)>.39){issue(id,'gap-'+tag,x,z,prior,dir);break}
   prior=y
  }
  }
 }
 branches.add([a.x,a.y,a.z].map(v=>v.toFixed(2)).join())
 for(const m of city.children.filter(m=>m.name==='slip'&&m.userData.walkway)){
  const u=m.matrix.elements,pos=m.position
  const at=i=>({x:pos.x+i*u[8],y:pos.y+i*u[9],z:pos.z+i*u[10]})
  spans++
  sample(at(-5),at(5),0,0,'bridge')
 }
 const market=level.market
 assert(market,'no market '+id)
 const landing=market.spawn(0,10.6)
 const towards=market.at(0,Math.hypot(a.x-market.pad.x,a.z-market.pad.z)-3.65)
 towards.y=a.y
 sample(towards,landing,0,0,'entry')
 const end=market.spawn(0,-6.65)
 sample(landing,end,0,0,'highstreet')
 for(const house of market.houses){
  const target=market.facing(house.j),v=market.local(target.x,target.z)
  assert.equal(market.active(target),house.j)
  sample(market.spawn(0,v.w),target,0,0,'shop')
 }
 sample(b,a,0,3.41)
 for(const p of pads.slice(i).filter(v=>['旅の工芸広場','五軒通り','風見の端','工房の小径'].includes(v.street))){
  places++
  for(const q of pads){if(p!==q&&dist(p,q)<p.r+q.r)issue(id,'overlap',p.x,p.z,q.x,q.z)}
  for(const h of lots({id},pads[0]))if(dist(h,p)<p.r+2.8&&h.y<p.y+2&&h.top>p.y)issue(id,'house',h.x,h.z)
 }
 for(let t=0;t<8;t++){let x=a.x+Math.sin(.785398*t)*6,z=a.z+Math.cos(.785398*t)*6;if(level.ground(x,z,a.y)==null)issue(id,'landing',x,z)}
 let sides=pads.slice(i+1).filter(x=>x.street==='風見の端'),ends=pads.slice(i+1).filter(x=>x.street==='工房の小径')
 for(const side of sides){sample(a,side,3.41,.8,'wing');paths++
  if(ends.length){const e=ends.slice().sort((p,q)=>dist(side,p)-dist(side,q))[0];sample(side,e,0,0,'end');sample(e,b,0,0,'back');links++}
 }
 log.push([id+1,i,pads.length,level.paths.length])
}
console.log({sums,places,paths,links,checks,spans,branches:branches.size,total:log.length});console.log(fail.slice(0,5))
assert.equal(log.length,500)
assert.equal(branches.size,500)
if(fail.length)console.log(JSON.stringify(fail.slice(0,80)))
assert.equal(fail.length,0)
