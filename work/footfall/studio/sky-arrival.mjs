// One high-detail city at a time. The same local geometry, orientation and
// camera as the playable street are transformed into the harbour scene.
// All other addresses, trains and the central hub stay in that scene.
import * as T from 'three'
import {districts,localCity,fmt} from './atlas.mjs'
import {look} from './navigation.mjs'
import {S,C,V,pi} from './dockyard.mjs'
import {smooth} from './fairway.mjs'
const up=V(0,1,0)
const vec=p=>V(p.x,p.y,p.z)
export function coordinates(anchor){
 const d=districts[anchor.id]
 const entry=look(d,d.id<50?0:12)
 const local=p=>V(...p).sub(d.center).applyAxisAngle(up,-d.yaw).divideScalar(d.scale)
 const lens=local(entry[1]),pivot=local(entry[2])
 const centre=vec(anchor),azimuth=Math.atan2(centre.x,centre.z)
 const s=anchor.r/(d.id<50?47:56)
 // Face inwards from slightly to one side, leaving room for both the local
 // tower and the central windmill on the skyline.
 const skew=(d.id%2?-1:1)*.235
 const rot=azimuth+skew-Math.atan2(lens.x,lens.z)
 const place=v=>v.clone().applyAxisAngle(up,rot).multiplyScalar(s).add(centre)
 const end={eye:place(lens),aim:place(pivot),f:entry[3]}
 return {d,anchor,centre,azimuth,s,rot,end,place}
}
export function rooftop(site,aspect=16/9){
 const {d,anchor,centre,azimuth}=site,r=anchor.r
 const compact=smooth((1.22-aspect)/.77)
 const sign=d.id%2?-1:1
 // The low pair 447 / 448 lie on nearly the same radial line. Approach
 // the lower terrace from the other side so the lens clears the high pier.
 // The path is invariant across screen sizes. Only the lens adapts. This
 // also preserves position when the screen is rotated mid-flight.
 const a=azimuth+(d.id===446?.393:sign*.231)
 const dir=V(S(a),0,C(a))
 const reach=d.id<50?2.79:2.68
 const eye=centre.clone().addScaledVector(dir,r*reach)
 // The eye sits slightly over the roofs, close enough for balconies and
 // streets but never at an extreme grazing angle with the plaza floor.
 eye.y+=r*1.21
 const tilt=T.MathUtils.clamp(centre.y/Math.hypot(centre.x,centre.z),-.286,.36)
 const aim=centre.clone().addScaledVector(dir,-r*.33)
 aim.y+=r*(.53-tilt*.45)
 return {eye,aim,f:49.5+5.7*compact}
}
export function settle(site,from,f,aspect){
 const u=smooth(f),end=site.end
 // Match the entry field of view, including the portrait safe-area policy
 // of the street renderer. harbormaster applies the port projection later.
 const targetF=Math.min(100,Math.atan(Math.tan(end.f*pi/360)*Math.max(1,1.24/aspect))*360/pi)
 const adjusted=Math.atan(Math.tan(targetF*pi/360)/Math.max(1,1.052/aspect))*360/pi
 return {eye:from.eye.clone().lerp(end.eye,u),aim:from.aim.clone().lerp(end.aim,u),f:T.MathUtils.lerp(from.f,adjusted,u)}
}
export function cityWindow(port,lib,base){
 const batches=[],icons=new Map(),slot=new T.Group()
 slot.name='空から見る街';slot.visible=false
 port.scene.traverse(obj=>{
  if(obj.userData.districtRanges)batches.push(obj)
  const id=obj.userData.skyCity
  if(id!=null){if(!icons.has(id))icons.set(id,[]);icons.get(id).push(obj)}
 })
 port.scene.add(slot)
 let current=null,unmask=null
 function mask(id){
  // Keep buffer addresses stable. Suppress just the selected city in its
  // merged mesh by turning its faces into zero-area triangles temporarily.
  const batch=batches.find(m=>m.userData.districtRanges.has(id))
  const [start,end]=batch.userData.districtRanges.get(id)
  const index=batch.geometry.index,saved=index.array.slice(start,end)
  const invalidate=()=>{index.addUpdateRange(start,end-start);index.needsUpdate=true}
  index.array.fill(0,start,end);invalidate()
  const visible=icons.get(id)||[]
  for(const m of visible)m.visible=false
  return ()=>{index.array.set(saved,start);invalidate();for(const m of visible)m.visible=true}
 }
 function hide(){
  if(!current)return
  unmask();unmask=null;slot.clear();slot.visible=false;current=null
 }
 function show(id,detail=true){
  if(current?.d.id===id&&(!detail||slot.children.length))return current
  if(!Number.isInteger(id)||!districts[id])return null
  const site=coordinates(id<50?port.world[id]:port.far[id-50])
  const city=detail?localCity(lib,base,site.d):null
  // Reuse packed geometry. The harbour lighting can change while a city
  // is being examined, so only the new mesh instances receive this material.
  city?.traverse(o=>{if(o.isMesh)o.material=port.material})
  hide()
  slot.position.copy(site.centre);slot.rotation.y=site.rot;slot.scale.setScalar(site.s)
  slot.name='空の街 '+fmt(id);if(city)slot.add(city)
  unmask=mask(id);slot.visible=!!city;slot.updateMatrixWorld(true);current=site
  return current
 }
 function depth(cam,weight=1){
  if(!current)return
  const distance=cam.position.distanceTo(current.centre)
  const k=weight*(1-smooth((distance/current.anchor.r-5)/3.8))
  const fog=port.scene.fog
  port.scene.userData.shore.set(distance+current.anchor.r*1.4,distance+current.anchor.r*5.2,.31*k)
  fog.near=T.MathUtils.lerp(fog.near,distance*.6,k)
  fog.far=T.MathUtils.lerp(fog.far,distance+current.centre.length()*1.49+348,k)
 }
 return {show,hide,slot,depth,get current(){return current},get id(){return current?.d.id??-1}}
}
