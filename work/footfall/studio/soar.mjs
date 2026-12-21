import {V,arc,mix,soften,clamp,heading,harbour,itinerary,arrival,paving,airDirection,airPose} from './airchart.mjs'
import {eye,stopsOnFoot} from './footpaths.mjs'
import {square,underCanopy,stationExit,aboveShops} from './settlements.mjs'
const {sin,cos,exp,PI:pi,hypot,min,max,abs}=Math
export const worldLimit={radius:2540,min:-815,max:910}
export function flight(field,start,source,yaw,pitch){
 const grid=field.grid,position=start.clone(),velocity=V()
 let task=null,speed=0,elapsed=0,near=grid.closest(position),atLimit=false
 const options={source,position,velocity,yaw,pitch,launch:0,elapsed:0}
 let lift=0,forceLift=false,handUntil=0,exit=null
 function turn(x,y){
  if(!x&&!y)return
  options.yaw=arc(options.yaw+x);options.pitch=clamp(options.pitch+y,-1.51,1.51)
  if(task)handUntil=elapsed+.92
  if(lift>0)forceLift=false
 }
 function stop(){velocity.set(0,0,0);speed=0}
 function cancel(){task=null;exit=null;stop();lift=0;forceLift=false;handUntil=0}
 function launch(panorama=false){
  cancel();lift=panorama?1.87:1.37;forceLift=true
  options.launch=lift
  const p=source.local(position),q=field.level(source.id).q
  if(q&&p.y>q.y-.2&&p.y<q.y+3.12&&underCanopy(q,p.x,p.z)){
   const a=stationExit(q,p.x,p.z)
   const end=source.place(V(a.x,p.y,a.z))
   exit={from:position.clone(),end,age:0,duration:clamp(position.distanceTo(end)/source.s/6.9,.5,1.76)}
  }
 }
 function nearest(){
  if(near.dPort<6&&near.score>35)return harbour
  if(near.score<93)return near.near
  return near.dPort<near.dist?harbour:near.best
 }
 function over(){
  if(near.dPort<6&&near.score>35)return harbour
  if(near.score<128)return near.near
  if(near.dPort<65&&near.radius>174)return harbour
  return null
 }
 function target(id,key,spot=null){
  return arrival(field.site(id),field.level(id),key||(id<0?'market':'start'),spot)
 }
 function sail(to,style='route',ground=false,service=null,custom=null){
  const from=ground?source:over(),bottom=style==='land'
  cancel()
  const delta=position.distanceTo(to.eye)
  const path=custom||itinerary(position,to,from,service)
  if(bottom){
   const begin=position.clone(),end=to.eye
   path.duration=clamp(.36+Math.sqrt(delta)*.24,.45,2.5)
   const site=to.site,at=site.local(begin),q=field.level(site.id).q
   if(aboveShops(q,at)||q&&at.y>q.y+3.12&&underCanopy(q,at.x,at.z)){
    const apron=end.clone();apron.y=begin.y
    const split=clamp(begin.distanceTo(apron)/(delta||1),.24,.64)
    path.sample=t=>t<split?begin.clone().lerp(apron,soften(t/split)):apron.clone().lerp(end,soften((t-split)/(1-split)))
   }else path.sample=t=>begin.clone().lerp(end,soften(t))
  }
  task={...path,t:0,age:0,style,cab:!!service,startYaw:options.yaw,startPitch:options.pitch}
  return to
 }
 function land(){
  const s=nearest(),key=s.id<0?stopsOnFoot.reduce((a,b)=>{
   const d=k=>hypot(position.x-k.r*sin(k.a),position.z-k.r*cos(k.a))
   return d(a)<d(b)?a:b
  }).key:'start'
  const q=s===harbour?near.dPort<135:near.score<163
  const spot=q?paving(s,field.level(s.id),position,options.yaw,options.pitch,s===harbour?9:4.5):null
  if(spot)return sail(target(s.id,key,spot),'land')
  return sail(target(s.id,key),'route')
 }
 function route(id,key,ground=false,service=null){return sail(target(id,key),'route',ground,service)}
 function climb(path){return sail(path.to,'launch',true,null,path)}
 function follow(dt,input){
  const {to,age,duration,sample}=task
  const old=position.clone()
  task.age=min(duration,age+dt*(input.fast?2.25:1))
  const r=task.t=task.age/duration
  position.copy(sample(r))
  if(dt>0){velocity.subVectors(position,old).multiplyScalar(1/dt);speed=velocity.length()}
  if(task.style==='land'){
   options.yaw=task.startYaw+arc(to.yaw-task.startYaw)*soften(r)
   options.pitch=mix(task.startPitch,to.pitch,soften(r))
  }else{
   const easeIn=clamp(r*duration/.85)
   const remaining=duration-task.age
   const settleAt=min(3.36,duration*.384)
   if(remaining<=settleAt&&!task.settle){
    task.settle={yaw:options.yaw,pitch:options.pitch,from:r}
   }
   if(task.settle){
    // Capture a single continuous arc. Blending two separately wrapped
    // headings each frame would flip 180 degrees on a vertical approach.
    const anchor=task.settle,ratio=clamp((r-anchor.from)/(1-anchor.from||1))
    const t=r>=1?1:soften(ratio)
    const yaw=anchor.yaw+arc(to.yaw-anchor.yaw)*t
    const pitch=mix(anchor.pitch,to.pitch,t)
    if(elapsed>handUntil||remaining<.75){
     const speed=dt*(input.fast?2.25:1)
     const w=soften((.6-remaining)/.6)
     const d=arc(yaw-options.yaw)
     options.yaw=arc(options.yaw+mix(clamp(d,-speed*3.65,speed*3.65),d,w))
     options.pitch+=mix(clamp(pitch-options.pitch,-speed*2.05,speed*2.05),pitch-options.pitch,w)
    }
   }else if(elapsed>handUntil){
    const fwd=sample(min(.986,r+min(.164,1.36/duration))).sub(position)
    const aim=airPose(fwd)
    const pitch=clamp(aim.pitch,-.84,.51)
    const horizontal=hypot(fwd.x,fwd.z)
    const offset=to.eye.clone().sub(position)
    const guide=airPose(offset).yaw
    const headingWeight=soften((horizontal/(fwd.length()||1)-.08)/.35)
    const yaw=guide+arc(aim.yaw-guide)*headingWeight
    const speed=dt*(input.fast?1.52:1),rate=1.88*speed
    const w=1-exp(-speed*(2.1+easeIn*3.3))
    options.yaw=arc(options.yaw+clamp(arc(yaw-options.yaw)*w,-rate,rate))
    options.pitch+=clamp((pitch-options.pitch)*w,-speed*1.13,speed*1.13)
   }
  }
  if(r>=1){
   position.copy(to.eye);options.yaw=to.yaw;options.pitch=to.pitch
   cancel();return to
  }
 }
 function clampAltitude(dt,descending){
  const {radius,dPort,near:s,score}=near
  atLimit=false
  if(radius>worldLimit.radius){
   position.x*=worldLimit.radius/radius;position.z*=worldLimit.radius/radius;atLimit=true
  }
  if(position.y<worldLimit.min||position.y>worldLimit.max){
   position.y=clamp(position.y,worldLimit.min,worldLimit.max);velocity.y=0;atLimit=true
  }
  // A pilot may go under a floating island. Only approach its deck from
  // above. On empty sky Q remains an ordinary descent with no teleport.
  const home=dPort<6&&score>35?harbour:score<119?s:dPort<15?harbour:null
  if(!home)return
  const point=home.local(position),level=field.level(home.id)
  const q=level.q
  if(q&&point.y>q.y+3.12&&underCanopy(q,point.x,point.z)){
   if(descending&&point.y<q.y+14){
    // Slide a descending pilot out over the clear forecourt above the roof.
    const a=stationExit(q,point.x,point.z)
    const end=home.place(V(a.x,max(point.y,q.y+7.04),a.z))
    const distance=hypot(position.x-end.x,position.z-end.z)
    position.lerp(end,min(1,dt*12.8*home.s/(distance||1)))
    if(point.y<=q.y+7.04){position.y=end.y;velocity.y=max(0,velocity.y)}
   }
   return
  }
  const feet=point.y-eye+max(0,-velocity.y)*dt/home.s
  const floor=(level.airGround||level.ground)(point.x,point.z,feet+.15)
  if(floor==null)return
  if(point.y<floor-.08-max(0,-velocity.y)*dt/home.s)return
  if(point.y<=floor+eye){
   position.y=home.place(V(point.x,floor+eye,point.z)).y
   velocity.y=max(0,velocity.y)
   if(descending&&lift<=0){
    const spot=paving(home,level,position,options.yaw,options.pitch,0)
    if(spot)return target(home.id,home.id<0?'market':'start',spot)
   }
  }
 }
 function move(dt,{forward,side,rise,fast,boost,ring,levelFlight}){
  const {score,dPort,near:close}=near
  // Treat the end of the railway as part of town. A highly scaled island
  // might be only a few world units across yet have a street 75 m from
  // its centre. Blending to cruising speed there is unsafe on descent.
  let distance=score
  if(score<145&&close){
   const q=square(close.id),p=close.local(position),{u,v}=q.uv(p.x,p.z)
   const gap=hypot(max(0,abs(u)-13.2),max(0,-v,v-39.68),max(0,q.y-p.y,p.y-q.y-11))
   distance=min(distance,gap+5)
  }
  const local=clamp((distance-20)/88),quay=clamp((dPort-3)/77)
  const factor=soften(min(local,quay))
  const metres=mix(score<119?15.6*close.s:15.6,52,factor)
  const rate=ring?(fast?28:16)*ring.s:(fast?min(205,metres*3.81)*(boost?1.4:1):metres)
  // Touch pilots can look down at a market without diving into it. Rings
  // and the keyboard retain pitch steering for precision flying.
  const level=levelFlight&&!ring
  const dir=airDirection(options.yaw,level?0:options.pitch).multiplyScalar(forward)
  dir.x+=cos(options.yaw)*side;dir.z+=sin(options.yaw)*side;dir.y+=rise
  if(dir.lengthSq()>1)dir.normalize()
  dir.multiplyScalar(rate)
  const zone=dPort<6&&score>35?harbour:score<118?close:dPort<13?harbour:null
  if(zone&&rise<-.2&&!ring&&abs(forward)+abs(side)<.08){
   const here=zone.local(position),q=field.level(zone.id).q
   const aisle=aboveShops(q,here)
   if(aisle&&here.y<q.y+25){
    const end=zone.place(V(aisle.x,here.y,aisle.z))
    dir.subVectors(end,position)
    dir.setLength(min(dir.length()*5.7,12*zone.s))
    velocity.y=max(0,velocity.y)
   }
  }
  if(lift>0){
   const dock=source===harbour,r=near.radius
   const k=soften(min(1,lift*2.2))
   if(dock&&r>256&&r<281.6&&position.y<12){
    // Glide out from beneath the train station roof before climbing.
    dir.x=-position.x/r*15;dir.z=-position.z/r*15;dir.y=0
    lift=max(.92,lift-dt)
   }else{
    dir.y=max(dir.y,(dock?12.5:16.2*source.s)*k)
    if(!forward&&!side&&forceLift&&elapsed>.18)options.pitch=mix(options.pitch,level?-.42:-.08,1-exp(-1.2*dt))
    lift=max(0,lift-dt)
   }
  }
  // A fast approach brakes progressively in the coordinate scale of the
  // nearest street. Integrate in short steps at very low refresh rates.
  if(level&&!rise&&!lift&&dir.y===0)velocity.y=0
  velocity.lerp(dir,1-exp(-dt*(!forward&&!side&&!rise?12:7.2)))
  if(distance<107||dPort<55)velocity.clampLength(0,rate*1.38)
  let clipped=false
  if(zone&&!ring&&dt>0&&velocity.lengthSq()>1e-9){
   const level=field.level(zone.id)
   if(level.constrain){
    const here=zone.local(position),to=zone.local(position.clone().addScaledVector(velocity,dt)).sub(here)
    if(level.constrain(here,to)){
     clipped=true
     position.copy(zone.place(here))
     velocity.copy(zone.place(to)).sub(zone.place(V())).multiplyScalar(1/dt)
    }
   }
  }
  if(!clipped)position.addScaledVector(velocity,dt)
  near=grid.closest(position);speed=velocity.length()
  return clampAltitude(dt,rise<-.21)
 }
 function advance(dt,input){
  elapsed+=dt;options.elapsed=elapsed
  if(task){
   const next=follow(dt,input);near=grid.closest(position)
   return next
  }
  if(input.rise<0){lift=0;exit=null}
  if(exit){
   exit.age+=dt
   const old=position.clone()
   position.lerpVectors(exit.from,exit.end,soften(exit.age/exit.duration))
   velocity.subVectors(position,old).multiplyScalar(1/(dt||1))
   speed=velocity.length();near=grid.closest(position)
   if(exit.age>=exit.duration){exit=null;stop()}
   return
  }
  const n=max(1,Math.ceil(dt/.024))
  for(let i=0;i<n;i++){
   const q=move(dt/n,input)
   if(q)return q
  }
 }
 return {options,launch,route,climb,nearest,over,land,stop,cancel,turn,advance,
  get speed(){return speed},get progress(){return task},get lifting(){return lift>0},
  get limit(){return atLimit},get proximity(){return near}}
}

