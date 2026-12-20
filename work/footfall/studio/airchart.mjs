// There is only one address for each island in the first-person world.
// Walking coordinates are in metres on a quay, flying coordinates are in
// the harbour. A launch and a touchdown are inverse transforms at the same
// eye position. The old atlas is still available as a separate camera.
import * as T from 'three'
import {coordinates} from './sky-arrival.mjs'
import {reserveAirspace,keepClear} from './overflight.mjs'
import {fmt} from './atlas.mjs'
import {shortName} from './places.mjs'
import {eye,stopsOnFoot,portPaths} from './footpaths.mjs'
import {square,underCanopy,stationExit,aboveShops} from './settlements.mjs'
const {sin,cos,PI:pi,atan2,min,max,hypot,abs,sqrt}=Math
export const V=(...p)=>new T.Vector3(...p)
export const up=V(0,1,0)
export const clamp=(x,a=0,b=1)=>max(a,min(b,x))
export const soften=x=>{x=clamp(x);return x*x*(3-2*x)}
export const arc=a=>atan2(sin(a),cos(a))
export const mix=(x,y,t)=>x+(y-x)*t
export const heading=(x,z)=>atan2(x,-z)
const quay=portPaths(),pier=square(-1)
const pose=quay.spawn('market')
export const harbour={id:-1,s:1,rot:0,d:null,r:311,title:'大環港',code:'港',centre:V(0,65,0),
 place:p=>p.clone(),local:p=>p.clone(),mark:V(pose.x,28,pose.z),key:'market'}
export function siteOf(a){
 const site=coordinates(a),id=a.id,d=site.d
 const local=p=>p.clone().sub(site.centre).applyAxisAngle(up,-site.rot).divideScalar(site.s)
 return Object.assign(site,{id,r:a.r,title:shortName[id]||d.name,code:fmt(id),local,mark:site.place(V(0,23,-9))})
}
export function skyGrid(anchors){
 const sites=anchors.map(siteOf)
 reserveAirspace(sites,harbour)
 for(const o of sites){
  const order=sites.filter(m=>m!==o).sort((a,b)=>o.centre.distanceToSquared(a.centre)-o.centre.distanceToSquared(b.centre))
  o.next=order.slice(0,6).map(m=>m.id)
 }
 const site=id=>id===-1?harbour:sites[id]
 function closest(p){
  let best,dist=Infinity,near,score=Infinity
  for(const s of sites){
   const dd=s.centre.distanceToSquared(p)
   if(dd<dist){best=s;dist=dd}
   if(dd<score*s.s*s.s){near=s;score=dd/(s.s*s.s)}
  }
  const radius=hypot(p.x,p.z)
  const {u,v}=pier.uv(p.x,p.z)
  const dPort=min(hypot(max(0,202-radius,radius-307),max(0,-12-p.y,p.y-15)),
   hypot(max(0,abs(u)-12.94),max(0,-v,v-39.38),max(0,pier.y-p.y,p.y-pier.y-12)))
  return {best,dist:sqrt(dist),near,score:sqrt(score),dPort,radius}
 }
 return {sites,site,closest}
}
export const footEye=(s,p)=>s.place(V(p.x,p.floor+eye,p.z))
export function arrival(site,level,key,spot=null){
 const pose=spot||level.spawn(key)
 const floor=level.ground(pose.x,pose.z,pose.floor)
 if(floor==null)throw Error('Invalid arrival '+site.code)
 const point={...pose,floor}
 return {site,key,point,eye:footEye(site,point),yaw:point.yaw-site.rot,pitch:point.pitch}
}
// Find safe paving below a pilot, including the upper and lower station
// platforms. If the pointer is over empty air prefer an actual landing
// place instead of moving the player into a building.
export function paving(site,level,p,yaw,pitch,limit=3.5){
 const q=site.local(p)
 const sample=(x,z)=>{
  if(level.q&&q.y>level.q.y+3.12&&underCanopy(level.q,x,z))return null
  const floor=(level.airGround||level.ground)(x,z,q.y-eye+.15)
  if(floor==null||q.y<floor+eye-.35)return null
  return {x,z,floor,yaw:yaw+site.rot,pitch:clamp(pitch,-.54,.51)}
 }
 const aisle=limit>0&&aboveShops(level.q,q)
 if(aisle){
  const spot=sample(aisle.x,aisle.z)
  if(spot)return spot
 }
 if(limit>0&&level.q&&q.y>level.q.y+3.12&&underCanopy(level.q,q.x,q.z)){
  const {x,z}=stationExit(level.q,q.x,q.z)
  const apron=sample(x,z)
  if(apron)return apron
 }
 const at=sample(q.x,q.z)
 if(at)return at
 for(let r=.45;r<=limit;r+=.64)for(let i=0;i<20;i++){
  const a=i*pi/10,spot=sample(q.x+sin(a)*r,q.z+cos(a)*r)
  if(spot)return spot
 }
 return null
}
export function airDirection(a,pitch){return V(sin(a)*cos(pitch),sin(pitch),-cos(a)*cos(pitch))}
export function airPose(v){return {yaw:heading(v.x,v.z),pitch:atan2(v.y,hypot(v.x,v.z))}}
// Paths keep to the outside of the working port. At the ends, rise into
// open air above the quay before moving laterally across other roofs.
function outside(p,y,r){const a=atan2(p.x,p.z);return V(r*sin(a),y,r*cos(a))}
const lens=(p,site)=>{
 const v=site.local(p)
 if(site.id<0){
  const r=hypot(v.x,v.z)
  if(r<213)return outside(v,max(24,v.y+9),max(212,r+6))
  if(r>251&&r<284){
   // Come out from under the striped canopy.
   const a=pi/12+Math.round((atan2(v.x,v.z)-pi/12)/(pi/6))*pi/6
   return V(249*sin(a),9.1,249*cos(a))
  }
  return outside(v,max(25,v.y+8),r+5)
 }
 return site.place(V(v.x,max(v.y+13,15.5),v.z))
}
function gateway(p,s){
 if(s.id===-1)return outside(p,max(p.y+39,61),max(334,hypot(p.x,p.z)+30))
 const q=s.local(p),r=hypot(q.x,q.z+9)||1
 return s.place(V(q.x+q.x/r*8,max(38,q.y+25),q.z+(q.z+9)/r*8))
}
// A time profile with slower endpoints gives good visibility at physical
// walking scale without making the cross-ocean part take several minutes.
function curveThrough(nodes){
 const points=[]
 for(const p of nodes)if(!points.length||points.at(-1).distanceToSquared(p)>.0001)points.push(p)
 if(points.length<2)points.push(points[0].clone().addScalar(.0003))
 const curve=new T.CatmullRomCurve3(points,false,'centripetal')
 curve.arcLengthDivisions=480
 return curve
}
export function itinerary(from,to,departure=null,service=null){
 const start=from.clone(),end=to.eye.clone()
 if(departure){
  const p=departure.local(from),q=square(departure.id)
  if(p.y>q.y-.16&&p.y<q.y+3.14&&underCanopy(q,p.x,p.z)){
   const a=stationExit(q,p.x,p.z)
   const at=departure.place(V(a.x,p.y,a.z))
   const next=itinerary(at,to,departure,service)
   const interval=clamp(from.distanceTo(at)/departure.s/6,.56,1.92)
   const duration=interval+next.duration
   const sample=t=>t*duration<interval?from.clone().lerp(at,soften(t*duration/interval)):next.sample((t*duration-interval)/next.duration)
   return {...next,duration,sample,length:next.length+from.distanceTo(at)}
  }
 }
 const last=to.site
 const a=departure?gateway(start,departure):start.clone()
 const b=gateway(end,last),nodes=[start],d=start.distanceTo(end)
 if(d<1.2*last.s){
  nodes.push(end)
 }else if(departure===last&&last.id>=0&&d<75*last.s){
  nodes.push(lens(start,last),a,b,lens(end,last),end)
 }else{
  if(departure)nodes.push(lens(start,departure),a)
  const ar=hypot(a.x,a.z),br=hypot(b.x,b.z)
  const angle=atan2(a.x,a.z),turn=arc(atan2(b.x,b.z)-angle)
  const dist=a.distanceTo(b),midHeight=max(a.y,b.y)+clamp(dist*.117,10,183)
  const divider=max(3,Math.ceil(abs(turn)*4.5),Math.ceil(dist/200))
  for(let k=1;k<divider;k++){
   const t=k/divider,f=sin(t*pi)
   const c=a.clone().lerp(b,t)
   const radius=hypot(c.x,c.z)
   c.y=mix(c.y,midHeight,f**1.25)
   if(service){
    // The on-demand flight follows the regular line's bend, in a separate
    // altitude band above its traffic. Both ends converge over open decks.
    const u=service.a===departure?t:1-t
    const lane=service.curve.getPoint(u)
    c.x=mix(c.x,lane.x,f*f);c.z=mix(c.z,lane.z,f*f)
    c.y=max(c.y,lane.y+24*f)
   }
   if(ar>=313&&br>=313&&abs(turn)>1.04){
    const safe=min(ar,br,386+23*f)
    const tangent=safe+55
    const detour=soften((tangent+55-radius)/110)
    if(detour>0){
     const u=angle+turn*t,r=safe+14*f
     c.x=mix(c.x,r*sin(u),detour);c.z=mix(c.z,r*cos(u),detour)
     if(hypot(c.x,c.z)<safe){
      const q=atan2(c.x,c.z);c.x=safe*sin(q);c.z=safe*cos(q)
     }
    }
   }
   nodes.push(c)
  }
  nodes.push(b,lens(end,last),end)
 }
 const initial=curveThrough(nodes),curve=keepClear(initial,departure,last,curveThrough),length=curve.getLength()
 const duration=clamp(2.4+sqrt(length)*.364+length*.00125,1.45,29)*(service?1.19:1)
 function sample(t){
  t=clamp(t)
  // A squared-sine speed curve. Zero speed at both the first and last
  // frame, even on a multi-kilometre journey to one of the tiny islands.
  const f=t-sin(2*pi*t)/(2*pi)
  return curve.getPointAt(clamp(f))
 }
 return {to,curve,length,duration,sample,nodes:curve.points,adjusted:initial!==curve}
}
export function dockName(key){return stopsOnFoot.find(x=>x.key===key)?.name||'市場通り'}
export function describeSite(s){return s.id<0?s.title:s.code+' '+s.title}

