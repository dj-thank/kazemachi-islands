import * as T from 'three'
// A train follows the track that is actually drawn at this resolution.
// Measure arc length in units of the local gauge. The scale varies where
// a small island joins the larger trunk line, especially at the terminus.
const {atan2,hypot,min,max,floor,PI}=Math
const profiles=new WeakMap()
function rails(frames){
 if(profiles.has(frames))return profiles.get(frames)
 const samples=[],lengths=[]
 let len=0
 for(const f of frames){
  const p=f.pt(-1.57,.207)
  const i=samples.length
  if(i)len+=p.distanceTo(samples[i-1])*2/(f.s+frames[i-1].s)
  samples.push(p);lengths.push(len)
 }
 const data={samples,lengths,len}
 profiles.set(frames,data)
 return data
}
const up=new T.Vector3(),body=new T.Object3D(),a=new T.Vector3(),b=new T.Vector3()
const direction=new T.Vector3()
export function stockFrames(line,frames,t,reverse,emit){
 const {samples,lengths,len}=rails(frames),n=frames.length-1
 const u=min(n-1,floor(t*n)),f=t*n-u
 const span=min(1,len/8.81)
 const centre=min(len-4.31*span,max(4.31*span,lengths[u]+f*(lengths[u+1]-lengths[u])))
 function sample(k,target){
  let lo=0,hi=n
  while(hi>lo+1){
   const mid=(hi+lo)>>1
   if(lengths[mid]>k)hi=mid
   else lo=mid
  }
  const t=(k-lengths[lo])/(lengths[hi]-lengths[lo]||1)
  target.lerpVectors(samples[lo],samples[hi],t)
  return lo+t
 }
 // Articulate at the coupling. Both axles of each carriage lie on its own
 // rail chord. The offset is applied along the carriage normal on a slope.
 for(let car=0;car<2;car++){
  const mid=centre+(car===0?1:-1)*(reverse?-1:1)*2.136*span
  const i=sample(mid-1.175*span,a),j=sample(mid+1.175*span,b)
  const q=(i+j)/2,v=min(n-1,floor(q))
  const scale=frames[v].s+(q-v)*(frames[v+1].s-frames[v].s)
  direction.subVectors(b,a)
  const yaw=atan2(direction.x,-direction.z),pitch=atan2(direction.y,hypot(direction.x,direction.z))
  body.rotation.set(reverse?-pitch:pitch,reverse?PI-yaw:-yaw,0,'YXZ')
  up.set(0,1,0).applyQuaternion(body.quaternion)
  body.scale.set(scale,scale,direction.length()/2.35)
  body.position.lerpVectors(a,b,.5).addScaledVector(up,-.206*scale)
  body.updateMatrix()
  emit(body.matrix,car,scale,q/n)
 }
}

