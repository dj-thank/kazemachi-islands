// The high arc turns above the cloud line. A straight final approach keeps the
// destination in the centre of the picture. No zoom cut or crossfade.
import * as T from 'three'
import {rooftop} from './sky-arrival.mjs'
import {smooth,fromStop} from './fairway.mjs'
const {atan2,sin,cos,hypot,abs}=Math,lerp=T.MathUtils.lerp
const bearing=v=>atan2(v.x,v.z)
const radius=v=>hypot(v.x,v.z)
const gap=(a,b)=>atan2(sin(b-a),cos(b-a))
// Pairs of horizontal run (per unit height) and heading correction.
// The route test checks each against the meshes after layout changes.
const corrected={"18":1,"41":1,"42":2,"67":9,"69":1,"112":12,"116":1,"119":1,"129":10,"133":9,"134":9,"147":1,"148":3,"151":1,"159":1,"162":1,"163":1,"164":1,"172":1,"189":1,"195":1,"231":2,"236":1,"294":1,"311":1,"316":1,"334":2,"336":5,"346":1,"363":1,"366":1,"376":1,"381":1,"382":1,"385":1,"386":1,"435":2,"437":1,"441":2,"445":1,"461":1}
const variants=[[1.27,0],[.91,0],[.6,0],[1.78,0],[1.11,.29],[1.11,-.29],[.71,.32],[.71,-.32],[1.42,-.51],[1.42,.51],[.44,-.28],[.44,.28],[.91,.76],[.91,-.76],[.28,0]]
export function skyLane(site,aspect=16/9,n=corrected[site.d.id+1]||0){
 const origin=fromStop(20),dest=rooftop(site,aspect)
 const [scale,turn]=variants[n],h=origin.eye.y-dest.eye.y
 const k=n===0?Math.min(scale,Math.max(.48,(1660-radius(dest.eye))/h)):Math.min(scale,(2400-radius(dest.eye))/h)
 const course=bearing(dest.eye.clone().sub(dest.aim))+turn
 const gate=dest.eye.clone().add(new T.Vector3(sin(course)*k*h,h,cos(course)*k*h))
 const a=bearing(origin.eye),angle=gap(a,bearing(gate)),r0=radius(origin.eye),r1=radius(gate)
 let arc=.91+abs(angle)*1.01+abs(r0-r1)/1600
 let descent=2.77+Math.sqrt(gate.distanceTo(dest.eye)/960)*.84
 let duration=arc+descent
 function pose(progress){
  const time=progress*duration
  if(time>=duration)return dest
  if(time<=0)return origin
  if(time<arc){
   const u=smooth(time/arc),az=a+angle*u,r=lerp(r0,r1,u)
   return {eye:new T.Vector3(sin(az)*r,origin.eye.y,cos(az)*r),aim:origin.aim.clone().lerp(dest.aim,u),f:lerp(origin.f,57,u)}
  }
  const t=(time-arc)/descent,d=(1-smooth(t))**1.91
  return {eye:dest.eye.clone().lerp(gate,d),aim:dest.aim.clone(),f:lerp(57,dest.f,smooth(t))}
 }
 // Calibrate the arc and the descent separately, once at departure. The
 // smallest rooftops and the most oblique arrivals need a little more time.
 const phase=(start,dt)=>{
  let last,peak=0
  for(let i=0;i<=72;i++){
   const v=pose((start+dt*i/72)/duration)
   const ray=v.aim.clone().sub(v.eye).normalize()
   if(last)peak=Math.max(peak,ray.angleTo(last)*72)
   last=ray
  }
  return Math.max(dt,peak/(57*Math.PI/180))
 }
 const sweep=phase(0,arc),settling=phase(arc,descent)
 arc=sweep;descent=settling;duration=arc+descent
 return {pose,gate,dest,duration,n,arc}
}

