import * as T from 'three'
import {packPose,signals} from './protocol.mjs'
const {sin,cos,PI,max,min,abs,exp,atan2,hypot}=Math
const v=(...p)=>new T.Vector3(...p)
const UP=v(0,1,0)
// Treat the sky above each town as part of its plaza. The last safe footstep
// in the passport stays untouched. A small hold prevents flapping at a border.
export function airspace(){
 let active=null,candidate=null,since=0
 return function observe(a,origin,look,signal,n){
  const {air,world,journey}=a,p=a.runner.p
  if(!air||journey){
   active=candidate=null
   return {world,pose:packPose(origin,p,journey?4:p.jump>.04?2:p.speed>.2?1:0,look,signal)}
  }
  const w=air.over()||air.nearest()||world
  if(!active)active=w
  if(w===active)candidate=null
  else if(w!==candidate){candidate=w;since=n}
  else if(n-since>=370){active=w;candidate=null}
  const {position,yaw}=air.options
  const local=active.local(position)
  const hidden=max(abs(local.x),abs(local.z),abs(local.y))>1999
  const point={x:local.x,z:local.z,floor:local.y,yaw:yaw+active.rot}
  return {world:active,pose:packPose(active.id+1,point,hidden?4:3,look,hidden?0:signal)}
 }
}
// Two folded-letter fans. The creases are separate facets, with an airmail
// stripe, gold foil tips and tiny stars. They never change the imported rig.
export function airmail(){
 const group=new T.Group(),coords=[],rgb=[]
 group.name='Airmail · folded wings'
 const face=(a,b,c,color)=>{
  coords.push(...a,...b,...c)
  const m=new T.Color(color)
  for(let i=0;i<3;i++)rgb.push(m.r,m.g,m.b)
 }
 const ink=0x105562,sea=0x188e9d,lagoon=0x49c8c1,snow=0xfff3d1,gold=0xffbf50,rose=0xe35b56
 function line(a,b,t){return a.map((x,i)=>x+(b[i]-x)*t)}
 function panel(base,a,b,c1,c2){
  const mid=line(a,b,.5);mid[2]-=.104
  for(const [l,r,paper] of [[a,mid,c1],[mid,b,c2]]){
   let s=base,q=base
   for(const [d,col] of [[.71,paper],[.76,gold],[.877,snow],[.96,rose],[1,ink]]){
    const x=line(base,l,d),y=line(base,r,d)
    face(s,x,y,col);if(s!==q)face(s,y,q,col)
    s=x;q=y
   }
  }
 }
 const root=[.125,.96,-.19]
 const edge=[[1.82,.64,-.34],[1.57,.30,-.62],[1.22,.07,-.76],[.88,-.08,-.88]]
 const tips=edge.map(([x,y,z])=>[x,y+1,z])
 panel(root,tips[0],tips[1],sea,ink)
 panel(root,tips[1],tips[2],lagoon,sea)
 panel(root,tips[2],tips[3],sea,ink)
 const rail=[.13,1.05,-.186]
 face(root,rail,tips[0],gold);face(rail,[1.68,1.59,-.29],tips[0],snow)
 face([1.68,1.59,-.29],[1.84,1.81,-.296],tips[0],gold)
 for(const [x,y,r] of [[1.02,1.229,.079],[.74,1.13,.045],[.565,1.068,.025]]){
  const pt=(i,k)=>[x+cos(i*PI/4)*r*k,y+sin(i*PI/4)*r*k*1.4,-.573]
  for(let i=0;i<8;i++)face([x,y,-.58],pt(i,i%2?.34:1),pt(i+1,i%2?1:.34),i%2?snow:gold)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
 const left=new T.Mesh(g,mat),right=new T.Mesh(g,mat)
 right.scale.x=-1
 group.add(left,right);group.visible=false
 function mount(body,t,reduce,slim=false){
  group.visible=true
  group.position.copy(body.position)
  group.quaternion.copy(body.quaternion)
  group.scale.copy(body.scale)
  if(slim)group.scale.x*=.77
  const rise=reduce?0:.071*sin(2.96*t)+.024*sin(5.92*t)
  left.rotation.z=rise;right.rotation.z=-rise
  left.position.y=right.position.y=-rise*.105
 }
 return {group,mount,dispose(){group.removeFromParent();mat.dispose();g.dispose()}}
}
// If two ticket holders are following the same flight curve, a sparse HTTP
// update can be several seconds behind. Compare the last fix with a bounded
// section of the actual flight path. Never extrapolate across a change of town.
export function pairedArc(task,point,stamp,n,cache){
 if(task?.style!=='route'||task.cab||task.duration<3||!Number.isFinite(stamp)||n-stamp>4620)return false
 if(cache.task!==task||cache.fix!==stamp||!cache.point?.equals(point)){
  cache.task=task;cache.fix=stamp;cache.point=point.clone()
  let lo=max(0,task.t-4.4/task.duration),hi=min(1,task.t+1.35/task.duration)
  for(let i=0;i<13;i++){
   const mid=(hi-lo)/3,u=lo+mid,v=hi-mid
   if(task.sample(u).distanceToSquared(point)<task.sample(v).distanceToSquared(point))hi=v
   else lo=u
  }
  const t=(lo+hi)/2
  cache.anchor=task.sample(t).distanceToSquared(point)<6.25?t:-2
 }
 const lag=(task.t-cache.anchor)*task.duration
 return lag>=-1.35&&lag<=4.4
}
// The network point in mode 3 is the pilot's eye. In formation we put almost
// coincident pilots into left and right wing slots, away from the near plane.
// These are visual offsets only. No control over another pilot's movement.
export function formation(){
 const eye=v(),right=v(),ahead=v(),up=v(),target=v(),delta=v(),slots=[]
 let s,narrow,flight,ground,wide,facing,same
 function begin(a,group,zone){
  same=a.world.id+1===zone
  s=group.scale.x
  const camera=a.camera
  eye.copy(camera.position).sub(group.position).applyAxisAngle(UP,-group.rotation.y).divideScalar(s)
  const axis=new T.Quaternion().setFromAxisAngle(UP,-group.rotation.y).multiply(camera.quaternion)
  right.set(1,0,0).applyQuaternion(axis)
  ahead.set(0,0,-1).applyQuaternion(axis)
  up.set(0,1,0).applyQuaternion(axis)
  narrow=camera.aspect<.83
  wide=max(.23,min(1.1,camera.aspect*Math.tan(camera.fov*PI/360)))
  flight=!!a.air;ground=a.level
  facing=atan2(ahead.x,-ahead.z)
  slots.length=0
 }
 function clear(o){
  o.actor.group.visible=o.shadow.visible=o.beacon.visible=false
  if(o.wings)o.wings.group.visible=false
  o.spawn=true
 }
 function frame(a,group,o,remote,yaw,mode,t,dt){
  const fly=mode===3,body=o.actor.group
  const d=eye.distanceTo(remote),m=d*s
  o.escort=!!(a.air?.progress&&fly&&o.friend&&pairedArc(a.air.progress,o.point.clone().multiplyScalar(s).applyAxisAngle(UP,group.rotation.y).add(group.position),o.fixAt,performance.now(),o.arc??={}))
  if(mode>3||!flight&&!fly||!o.escort&&m>(o.friend?170:108)||!fly&&d>70)return clear(o)
  target.copy(remote)
  let f=1,near=false
  if(fly){
   // Keep the remote traveller at a readable size against the whole skyline.
   f=min(2.85,max(.56,.64+m*.044))/s
   near=flight&&(o.escort||m<2.45)
   if(near){
    const i=slots.length/3,row=Math.floor(i/2),side=i%2===0?1:-1
    const depth=(narrow?4.60:4.28)+row*1.36
    const lateral=side*min((narrow?1.06:2.21)+.42*row,depth*wide*.67)
    f=(narrow?.443:.595)/s
    target.copy(eye).addScaledVector(ahead,depth/s).addScaledVector(right,lateral/s)
     .addScaledVector(up,(-.20+.28*row)/s)
    target.y-=f*.84
    yaw=PI-facing
   }else{
    if(m<1.82)return clear(o)
    target.y-=f*.87
   }
   for(let i=0;i<slots.length;i+=3){
    delta.set(slots[i],slots[i+1],slots[i+2])
    if(target.distanceTo(delta)<f*.97)return clear(o)
   }
   slots.push(target.x,target.y,target.z)
   if(!o.simple&&!o.wings){o.wings=airmail();group.add(o.wings.group)}
  }else{
   if(d<2.48)return clear(o)
   if(same){
    const floor=ground.ground(target.x,target.z,target.y)
    if(floor==null||abs(floor-target.y)>1.7)return clear(o)
    if(mode!==2)target.y=floor
   }
  }
  const k=1-exp(-dt*(o.fast?13:o.trace?10:4.85))
  if(near||o.spawn||o.aloft!==fly||body.position.distanceTo(target)*s>11){
   body.position.copy(target);body.rotation.y=yaw;body.scale.setScalar(f);o.spawn=false
  }else{
   body.position.lerp(target,k)
   body.rotation.y+=atan2(sin(yaw-body.rotation.y),cos(yaw-body.rotation.y))*k
   body.scale.setScalar(body.scale.x+(f-body.scale.x)*k)
  }
  o.aloft=fly
  if(body.position.distanceTo(eye)<f*1.8)return clear(o)
  const signal=o.signal&&performance.now()-o.since<4900?o.signal:0
  body.visible=true
  o.shadow.visible=false
  if(!o.simple)o.actor.update(dt,{mode:fly?'fly':mode===1?'walk':'idle',speed:.76,emote:signals[signal]})
  if(fly&&!o.simple)o.wings.mount(body,t+o.turn,a.reduced,narrow)
  else if(o.wings)o.wings.group.visible=false
  const beacon=o.beacon
  beacon.visible=!o.simple
  beacon.position.copy(body.position).y+=2.07*body.scale.x
  beacon.scale.setScalar((signal?1.77:o.friend?1.25:.78)*body.scale.x)
  beacon.rotation.y=a.reduced?0:t*1.28
  beacon.material.color.setHex(o.friend?0xffc64d:signal?0xffa680:0x70f9f5)
 }
 return {begin,frame,clear,separation:point=>eye.distanceTo(point)*s}
}
