import * as T from 'three'
import {V,up,arc,mix,clamp,soften,heading} from './airchart.mjs'
import profiles from './rail-profiles.json' with {type:'json'}
import {square,drop} from './settlements.mjs'
const {cos,sin,min,max,abs,hypot,atan2,PI:pi,sqrt}=Math
// One connected transport graph. The train, track sleepers, pedestrians and
// camera consult the same station addresses, tangents and arc lengths.
export function terminus(site){
 const q=square(site.id),s=site.s
 const {x,z,floor}=q.station
 const gate=site.place(V(x,q.y,z)),pos=gate.clone().addScaledVector(up,-drop*s)
 return {id:site.id,site,s,q,gate,pos,edges:[]}
}
// Ease the slope to horizontal on the approach to both platforms. A rack
// section or a broad horseshoe turn earns height gradually between decks.
export function trackCurve(a,b,key,profile=profiles[key]){
 const A=a.pos,B=b.pos,d=B.clone().sub(A),run=hypot(d.x,d.z)||.01
 const [shape=0,side=1,factor=1,skew=0,delay=0,tail=0]=profile||[]
 const cross=V(-d.z/run,0,d.x/run),unit=V(d.x/run,0,d.z/run)
 const control=shape===3?28:shape===1?32:shape===2?52:16
 const sweep=arc(atan2(B.x,B.z)-atan2(A.x,A.z)),start=atan2(A.x,A.z)
 let radius=0,theta=0
 if(shape===1){
  const wanted=max(run*1.012,abs(d.y)*2.89,run+8)*factor
  let l=0,h=pi
  for(let i=0;i<22;i++){const u=(l+h)*.5;if(sin(u)/u<run/wanted)h=u;else l=u}
  theta=(l+h)*.5;radius=.5*run/sin(theta)
 }
 const out=[],dist=[0]
 for(let i=0;i<=control;i++){
  const u=i/control,f=sin(pi*u),p=A.clone().lerp(B,u)
  if(shape===1){
   const v=(u*2-1)*theta
   p.addScaledVector(unit,radius*sin(v)+run*(.5-u))
   p.addScaledVector(cross,radius*(cos(v)-cos(theta))*side)
   p.addScaledVector(unit,skew*radius*f*f)
  }else if(shape===2){
   const r=factor*max(22,(abs(d.y)*3.24+run*.63)/6.28),v=u*pi*2
   p.addScaledVector(unit,r*(sin(v)*cos(skew)-(1-cos(v))*sin(skew)))
   p.addScaledVector(cross,side*r*(sin(v)*sin(skew)+(1-cos(v))*cos(skew)))
  }else if(shape===3){
   const aa=start+sweep*u+skew*f
   const r=mix(hypot(A.x,A.z),hypot(B.x,B.z),u)+factor*f
   p.x=r*sin(aa);p.z=r*cos(aa)
  }else{
   p.addScaledVector(cross,side*min(87,run*.52)*factor*f*(1+skew*cos(pi*u)))
  }
  p.y=0
  if(i>0)dist.push(dist[i-1]+p.distanceTo(out[i-1]))
  out.push(p)
 }
 const span=dist.at(-1)
 const r0=min(.26,max(.048,(a.s*27+2)/span)+delay)
 const r1=min(.26,max(.048,(b.s*27+2)/span)+tail)
 const climb=x=>x<r0?x*x/(2*r0):x>1-r1?1-(r0+r1)*.5-(1-x)**2/(2*r1):x-.5*r0
 for(let i=0;i<=control;i++){
  const x=dist[i]/span
  out[i].y=A.y+d.y*climb(x)/(1-(r0+r1)*.5)-min(3,span*.012)*sin(pi*x)**2
 }
 out[0].copy(A);out[control].copy(B)
 const path=new T.CatmullRomCurve3(out,false,'centripetal')
 path.arcLengthDivisions=control*4
 return path
}
export function createLine(a,b,key,curve=trackCurve(a,b,key)){
 const length=curve.getLength(),duration=clamp(3.9+sqrt(length)*.26+length*.018,6.6,30)
 const color=a.q.palette
 const wide=clamp((a.s+b.s)*.6,.221,.546)
 const line={a,b,key,color,length,duration,curve,wide}
 // Leave each platform tangent to the deck. Width follows the local human
 // scale at each end, reaching a common gauge out on the open part.
 line.frame=(t)=>{
  t=clamp(t)
  const center=curve.getPointAt(t)
  const delta=min(.002,1/length)
  const tangent=curve.getPointAt(min(1,t+delta)).sub(curve.getPointAt(max(0,t-delta))).normalize()
  const yaw=heading(tangent.x,tangent.z),pitch=atan2(tangent.y,hypot(tangent.x,tangent.z))
  const side=V(cos(yaw),0,sin(yaw)),s=mix(t<.5?a.s:b.s,wide,soften(min(t,1-t)*3.6))
  const pt=(x,y=0)=>center.clone().addScaledVector(side,x*s).addScaledVector(up,y*s)
  return {center,tangent,side,s,yaw,pitch,pt,t}
 }
 line.reverse=id=>id===line.b.id
 line.to=id=>line.reverse(id)?a:b
 a.edges.push(line);b.edges.push(line)
 return line
}
export function railNetwork(grid,services){
 const stations=[...grid.sites,grid.site(-1)].map(terminus)
 const stop=id=>stations[id<0?stations.length-1:id]
 const lines=services.map(t=>createLine(stop(t.a.id),stop(t.b.id),t.key))
 const prior=new Map()
 function timetable(id){
  if(prior.has(id))return prior.get(id)
  const origin=stop(id),cost=new Map([[origin,0]]),todo=[origin],previous=new Map()
  while(todo.length){
   todo.sort((a,b)=>cost.get(b)-cost.get(a))
   const q=todo.pop()
   for(const line of q.edges){
    const next=line.to(q.id),d=cost.get(q)+line.duration+1.29
    if(d>=(cost.get(next)??Infinity))continue
    cost.set(next,d);previous.set(next,{from:q,line,to:next,reverse:line.reverse(q.id)})
    if(!todo.includes(next))todo.push(next)
   }
  }
  if(cost.size!==stations.length)throw Error('駅の未接続 '+id)
  const result={cost,previous}
  prior.set(id,result)
  if(prior.size>4)prior.delete(prior.keys().next().value)
  return result
 }
 function trip(from,to){
  if(from===to||!stop(from)||!stop(to))return []
  const direct=stop(from).edges.find(l=>l.to(from).id===to)
  if(direct)return [{from:stop(from),line:direct,to:stop(to),reverse:direct.reverse(from)}]
  const {previous}=timetable(from),hops=[]
  for(let p=stop(to);p.id!==from;){
   const item=previous.get(p)
   if(!item)return []
   hops.push(item);p=item.from
  }
  return hops.reverse()
 }
 return {stations,stop,lines,timetable,trip}
}
// Walking uses the same two triangles per span as the visible cream deck.
// On a bend the smooth centreline differs from the strip at the outer curb,
// especially where the world changes scale on the way into the station.
export const footwayWidth=3.39
export const bridgeSpans=(line,near=true)=>clamp(Math.ceil(line.length/(near?1.08:7.5)),near?55:16,near?910:144)
export const deckRise=(line,f)=>.065+.096*soften(min(f.t,1-f.t)*line.length/(6*f.s))
const lastSpan=new WeakMap()
function walkPoint(line,t,offset){
 const n=bridgeSpans(line),p=clamp(t)*n,i=min(n-1,Math.floor(p))
 let span=lastSpan.get(line)
 if(!span||span.i!==i){
  const a=line.frame(i/n),b=line.frame((i+1)/n)
  span={i,a:a.pt(0,deckRise(line,a)),b:b.pt(0,deckRise(line,b)),
   acrossA:a.side.clone().multiplyScalar(a.s*footwayWidth),acrossB:b.side.clone().multiplyScalar(b.s*footwayWidth)}
  lastSpan.set(line,span)
 }
 // The diagonal runs from the right side of A to the left side of B.
 const u=clamp(offset/footwayWidth),v=p-i,r=min(u,1-v)
 return span.a.clone().lerp(span.b,v).addScaledVector(span.acrossA,r).addScaledVector(span.acrossB,u-r)
}
// Rigid carriages are aligned to the rail pitch, while the camera keeps
// the horizon stable. A rider can look around without changing the route.
export function cabPose(hop,t,walking=false,across=0){
 const f=hop.reverse?1-t:t
 const basis=hop.line.frame(f),direction=hop.reverse?-1:1
 const {s,pt}=basis,along=soften(min(t,1-t)*hop.line.length/(6*s)),offset=(walking?1.87+across*direction:-1.57)*along
 const floor=walking?walkPoint(hop.line,f,offset):pt(offset,.065+along*.475)
 const eye=floor.clone().addScaledVector(up,1.63*s)
 return {basis,pos:eye,foot:floor,s,yaw:arc(basis.yaw+(hop.reverse?pi:0)),pitch:direction*basis.pitch,along,t}
}
export function platformTime(t){
 const ramp=.215
 return t<ramp?t*t/(2*ramp*(1-ramp)):t>1-ramp?1-(1-t)**2/(2*ramp*(1-ramp)):(t-ramp*.5)/(1-ramp)
}
export function service(line,time){
 const travel=line.duration*1.42,cycle=travel+5
 const u=((time+line.key*23.691)%(2*cycle)+2*cycle)%(2*cycle)
 const leg=u%cycle,reverse=u>=cycle
 const k=platformTime(clamp((leg-2.5)/travel))
 const end=clamp((7.4*(reverse?line.b:line.a).s)/line.length,0,.2)
 const beyond=clamp((7.4*(reverse?line.a:line.b).s)/line.length,0,.2)
 const t=mix(end,1-beyond,k)
 return {t:reverse?1-t:t,reverse,stopped:k<=0||k>=1}
}

