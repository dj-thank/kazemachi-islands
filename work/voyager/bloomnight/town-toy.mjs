// SPDX-License-Identifier: MIT
// A limited vocabulary of solids serves both the plaza and the close lens.
import * as T from 'three'
import {editions} from './town-editions.mjs'
const shapes=new Map(),cache=new Map(),ink=0x16354d,gold=0xffbe41
function shape(type,hole){
 const key=type===5?'ring'+hole:type
 if(!shapes.has(key)){
  const geo=type===0?new T.BoxGeometry():type===1?new T.SphereGeometry(.5,12,8):
   type===5?new T.TorusGeometry(.5-hole,hole,6,20):new T.CylinderGeometry([0,0,.5,0,.25][type],.5,1,14)
  geo.computeBoundingBox()
  shapes.set(key,geo)
 }
 return shapes.get(key)
}
export const courtName='旅の工芸広場'
export function gift(t){
 if(!editions[t])return
 if(cache.has(t))return cache.get(t)
 const obj=makeSolid(editions[t][4],editions[t][2],5.38,7.8)
 cache.set(t,obj)
 if(cache.size>18)cache.delete(cache.keys().next().value)
 return obj
}
export function makeSolid(parts,palette,span,height){
 const out=[],bounds=new T.Box3()
 const paints=[ink,0xfff2d6,gold,...palette,0xf15448,0x18b994,0x42cfee,0xffa0bc]
 for(let i=0;i<parts.length;i+=10){
  const [type,c,x,y,z,w,h,d,az,ay]=parts.slice(i,i+10)
  const thick=Math.min(.21,Math.max(.055,Math.round(15*d/Math.max(w,h))/30))
  const g=shape(type,thick),matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,ay*Math.PI/180,az*Math.PI/180,'YXZ'))
  matrix.scale(new T.Vector3(w,h,type===5?d/(2*thick):d)).setPosition(x,y,z)
  const box=new T.Box3()
  const p=new T.Vector3()
  for(let j=0;j<g.attributes.position.count;j++)box.expandByPoint(p.fromBufferAttribute(g.attributes.position,j).applyMatrix4(matrix))
  bounds.union(box)
  out.push({g,matrix,c:paints[c]})
 }
 const size=bounds.getSize(new T.Vector3()),mid=bounds.getCenter(new T.Vector3())
 const scale=Math.min(span/Math.hypot(size.x,size.z),height/size.y)
 const base=new T.Matrix4().makeScale(scale,scale,scale).multiply(new T.Matrix4().makeTranslation(-mid.x,-bounds.min.y,-mid.z))
 for(const o of out)o.matrix.premultiply(base)
 return {height:scale*size.y,out}
}
export function exhibit(b,t){
 const item=gift(t)
 if(!item)return
 for(const o of item.out)b.push(o.g,o.c,o.matrix)
}
export function courtSite(pads){
 const pad=pads.find(p=>p.street===courtName),from=pads.find(p=>p.street==='工芸通り')
 if(!pad||!from)return null
 const {x,y,z}=pad
 const angle=Math.atan2(from.x-x,from.z-z)
 return {x,y,z,angle,entry:{x:x+Math.sin(angle)*8.01,z:z+Math.cos(angle)*8.01,yaw:-angle,floor:y,pitch:.122}}
}
export function installCourt(b,l,level,t){
 const loc=courtSite(level.pads)
 if(!loc)return
 const {x,y,z,angle}=loc
 const item=gift(t),cols=editions[t]?.[2]||[ink,0xce465e,gold]
 b.in(x,y,z,angle,()=>{
  b.cyl(ink,0,.19,0,2.94,3.14,.39,24)
  b.cyl(cols[1],0,.57,0,2.68,2.92,.4,24)
  b.cyl(gold,0,.795,0,2.85,2.7,.11,24)
  b.cyl(0xfff3c8,0,.917,0,2.79,2.8,.137,24)
  b.in(0,.972,0,0,()=>exhibit(b,t))
  for(let i=0;i<24;i++)b.at(2.85,.501,Math.PI*i/12,()=>b.box(i%2?gold:0xfff8dd,0,0,0,.154,.29,.127))
 })
 l.in(x,y+.088,z,0,()=>{l.ring(cols[2],3.7,0,.043,36,4);l.ring(0xffd379,4.1,0,.033,36,4)})
 return {...loc,height:(item?.height||0)+1}
}
