// A walking game. Search from where the visitor is standing, using the
// same heights and step limit as the controller (including ramps and stairs).
import * as T from 'three'
import {Yard,swatch as c} from './dockyard.mjs'
import {arc,heading,clamp} from './airchart.mjs'
const {sin,cos,min,max,round,abs,hypot,PI:pi}=Math
const flat=(a,b)=>hypot(a.x-b.x,a.z-b.z)
function floorAlong(level,a,x,z,res=.16){
 const X=x-a.x,Z=z-a.z,n=Math.ceil(hypot(X,Z)/res)
 let h=a.floor
 for(let i=1;i<=n;i++){
  const next=level.ground(a.x+X*i/n,a.z+Z*i/n,h)
  if(next==null||abs(next-h)>.59)return null
  h=next
 }
 return h
}
function search(level,p,roundNo,span){
 const start={x:p.x,z:p.z,floor:p.floor,u:0,v:0,parent:null,d:0}
 const todo=[start],key=(i,j)=>i*8192+j,found=new Set([0])
 const a=p.yaw,cs=cos(a)*span,sn=sin(a)*span
 const limit=level.id<0?59:39,spread=roundNo%2?-1:1
 const order=[[0,1],[spread,1],[-spread,1],[spread,0],[-spread,0],[spread,-1],[-spread,-1],[0,-1]]
 let top=start,rank=0
 for(let i=0;i<todo.length&&i<5900;i++){
  const s=todo[i]
  const degrees=roundNo%4===0?0:roundNo%4===1?1.08:roundNo%4===2?-1.08:2.7
  const score=(s.v*cos(degrees)+s.u*sin(degrees))*span*.45+flat(s,start)*.51+s.d*.49+abs(s.floor-start.floor)*.46
  if(score>rank){top=s;rank=score}
  if(s.d>=limit)continue
  for(const [dx,dz] of order){
   const u=s.u+dx,v=s.v+dz,index=key(u,v)
   if(found.has(index))continue
   const x=p.x+cs*u+sn*v,z=p.z+sn*u-cs*v
   const h=floorAlong(level,s,x,z)
   if(h==null)continue
   found.add(index)
   todo.push({x,z,u,v,floor:h,parent:s,d:s.d+span*(dx&&dz?Math.SQRT2:1)})
  }
 }
 const path=[]
 for(let s=top;s;s=s.parent)path.push({x:s.x,z:s.z,floor:s.floor,d:s.d})
 return path.reverse()
}
export function letterCourse(level,position,roundNo=0){
 let path=search(level,position,roundNo,.86)
 if(path.at(-1).d<11)path=search(level,position,roundNo,.38)
 if(path.at(-1).d<7.7)path=search(level,position,roundNo,.19)
 if(path.at(-1).d<3.86||path.length<8)return null
 // Short side decks are out-and-back walks. Markers are released in order.
 if(path.at(-1).d<16){
  const distance=path.at(-1).d
  path.push(...path.slice(0,-1).reverse().map(s=>({...s,d:2*distance-s.d})))
 }
 const length=path.at(-1).d
 const marks=Array.from({length:5},(_,i)=>path.findIndex(s=>s.d>=length*(i+1)/5-.001))
 return {level,path,marks,length}
}
export function collectLetters(plan){
 const {level,path,marks}=plan
 const s={plan,index:0,cursor:0,next:marks[0],complete:false,seconds:0,active:false}
 function near(p){
  let best=0,d=Infinity
  const start=s.index?marks[s.index-1]:0
  for(let i=start;i<=s.next;i++){
   const q=path[i],length=flat(p,q)+abs(p.floor-q.floor)
   if(length<d){d=length;best=i}
  }
  s.cursor=best
  let look=best
  for(let i=best;i<=s.next&&path[i].d<=path[best].d+3.3;i++){
   const q=path[i],h=floorAlong(level,p,q.x,q.z,.22)
   if(h==null||abs(h-q.floor)>.42)break
   look=i
  }
  s.aim=path[look]
  s.distance=path[s.next].d-path[best].d+d
 }
 function step(p,dt=0){
  if(s.complete)return false
  if(p.speed>.12)s.active=true
  if(s.active)s.seconds+=dt
  const q=path[s.next]
  if(flat(p,q)<1.26&&abs(p.floor-q.floor)<1.09){
   const height=floorAlong(level,p,q.x,q.z,.125)
   if(height!=null&&abs(height-q.floor)<.59){
    s.index++
    if(s.index===marks.length){s.complete=true;return true}
    s.next=marks[s.index];near(p);return true
   }
  }
  near(p);return false
 }
 return {step,s}
}
const palette=[0xff7652,0x8559cd,0x31a969,0x19a4db,0xf04a88,0xf29d16,0x406ada,0x00b7b4,0xaa62ce,0xff8937]
const built=new Map()
function shape(key,material,make){
 if(!built.has(key)){
  const b=new Yard();make(b)
  built.set(key,b.mesh(material).geometry)
 }
 return new T.Mesh(built.get(key),material)
}
function letter(kind,material){
 const ink=palette[kind],body=shape('envelope'+kind,material,b=>{
  b.box(ink,0,0,0,.875,.581,.088)
  for(const side of [-1,1]){
   const z=side*.071
   b.box(c.milk,0,0,z,.794,.508,.067)
   for(const sign of [-1,1])b.rod(ink,[sign*.396,.222,z*1.58],[0,-.049,z*1.58],.019,7)
   b.ball(c.sun,0,-.043,z*1.81,.077,.077,.033,9)
  }
 })
 const left=new T.Group(),right=new T.Group()
 for(const [sign,group] of [[1,right],[-1,left]]){
  const wing=shape('wing',material,b=>{
   for(let i=0;i<3;i++)b.ball(c.milk,.16-i*.034,i*-.094,0,.216-i*.034,.081,.068,8)
   b.box(0xffce49,.251,-.013,0,.045,.109,.139)
  })
  wing.scale.x=sign
  group.add(wing);group.position.x=.41*sign;body.add(group)
 }
 return {body,left,right}
}
export function letterArt(field,site,play){
 const {s}=play,{path,marks}=s.plan,material=field.material
 const root=new T.Group()
 root.name='風の落とし物';root.scale.setScalar(site.s);root.rotation.y=site.rot
 root.position.copy(site.id===-1?new T.Vector3():site.centre)
 const {body,left,right}=letter(site.d?.kind??9,material)
 const circle=shape('circle',material,b=>{
  b.tor(0xffaa1d,0,0,0,.74,.059,false,28,6);b.tor(c.milk,0,-.015,0,.819,.037,false,28,5)
 })
 const dots=Array.from({length:min(path.length,92)},(_,i)=>{
  const d=shape('trail',material,b=>{
   for(const side of [-1,1])b.rod(0xff930b,[side*.177,0,-.066],[0,0,.076],.047,6)
   b.ball(c.milk,0,-.05,0,.24,.044,.18,10)
  })
  root.add(d);return d
 })
 root.add(circle,body);field.root.add(root)
 const glints=Array.from({length:11},()=>{const m=shape('shine',material,b=>b.ball(c.sun,0,0,0,.048,.09,.047,6));root.add(m);return m})
 let release=-1e3
 function update(t,p,score){
  if(score){
   release=t
   for(const m of glints)m.userData.at=path[marks[s.index-1]]
  }
  for(const [i,m] of glints.entries()){
   const elapsed=t-release
   m.visible=elapsed>=0&&elapsed<.7
   if(m.visible){
    const at=m.userData.at,a=i*2.4
    m.position.set(at.x+sin(a)*elapsed*2,at.floor+1+elapsed*(3.2+sin(i))-3*elapsed*elapsed,at.z+cos(a)*elapsed*2)
    m.scale.setScalar(1.4-elapsed*2)
   }
  }
  if(s.complete)return
  const target=path[s.next],u=t*2.55
  body.position.set(target.x,target.floor+1.26+.14*sin(u),target.z)
  circle.position.set(target.x,target.floor+.086,target.z)
  circle.scale.setScalar(.89+.13*sin(u))
  body.rotation.y=Math.atan2(p.x-target.x,p.z-target.z)
  body.rotation.z=.121*sin(t*2.51)
  left.rotation.z=-(right.rotation.z=.306+.41*sin(t*12))
  for(const [j,m] of dots.entries()){
   const i=max(1,s.cursor-1)+j
   m.visible=i<s.next&&i<path.length&&i<s.cursor+17
   if(!m.visible)continue
   const a=path[i],next=path[i+1]
   m.position.set(a.x,a.floor+.145+.035*sin(u-j*.7),a.z)
   m.rotation.y=Math.atan2(next.x-a.x,next.z-a.z)
   m.scale.setScalar(.86+.27*sin(2*u-j*.73))
  }
 }
 return {update,dispose(){field.root.remove(root);root.clear()}}
}
export function trailInfo(s,p){
 const delta=arc(heading(s.aim.x-p.x,s.aim.z-p.z)-p.yaw)
 const target=s.plan.path[s.next]
 return {delta,distance:round(s.distance),left:s.plan.marks.length-s.index,target}
}

