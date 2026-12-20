import * as T from 'three'
import {stops} from './skyport.mjs'
const {sin:S,cos:C,PI:pi,hypot,max,min}=Math
const V=(...xyz)=>new T.Vector3(...xyz)
export const smooth=x=>(x=T.MathUtils.clamp(x,0,1),x*x*(3-2*x))
export function fromStop(i,aspect=16/9){
 const [,p,a,f]=stops[i]
 const k=i===0?smooth((1.29-aspect)/.56):0
 return {eye:V(...p).lerp(V(303,159,950),k),aim:V(...a).lerp(V(0,-5,0),k),f}
}
// The pilot crosses a real continuous void under the concourse. The shaft of
// the machinery begins below it. Exit past the last arch, then turn back.
export function flyThrough(f){
 const v=T.MathUtils.clamp(f/.785,0,1),s=2*v-1,turn=smooth((f-.765)/.235)
 const z=-212*(s+.86*s*s*s)-32*turn
 const eye=V(5.3*S(2*pi*v)-77*turn,-64+6.2*253/(253+s*s*1126)-44*turn,z)
 const yaw=turn*(pi-.16)-.066*C(v*tau),pitch=.016+.142*s*s+.235*turn+.038*C(v*4*pi)
 const aim=eye.clone().addScaledVector(V(-S(yaw)*C(pitch),S(pitch),-C(yaw)*C(pitch)),123+270*turn)
 return {eye,aim,f:69+4*S(pi*v)-7*turn}
}
const tau=2*pi
export function fromWalk(angle=.37033,yaw=-.122,pitch=.073,radius=204.49){
 const eye=V(radius*S(angle),12.89,radius*C(angle))
 const y=angle-pi/2+yaw
 return {eye,aim:eye.clone().addScaledVector(V(S(y)*C(pitch),S(pitch),C(y)*C(pitch)),4.8),f:74}
}
export function approach(start,dest,f){
 const u=smooth(f),target=V(dest.x,dest.y+dest.r*.37,dest.z)
 const dir=start.eye.clone().sub(target)
 const z=dir.length()
 if(!z)dir.set(0,.33,1)
 const end=target.clone().addScaledVector(dir.normalize(),min(z,dest.r*3.43))
 end.y+=min(1,z/(dest.r*4))*.54*dest.r
 const eye=start.eye.clone().lerp(end,u)
 const aim=start.aim.clone().lerp(target,smooth(f*1.68))
 return {eye,aim,f:T.MathUtils.lerp(start.f,49,u)}
}
export function adapt(f,aspect,street=false){
 const k=street?.7:1.052
 return min(street?95:106,2*Math.atan(Math.tan(f*pi/360)*max(1,k/aspect))*180/pi)
}
// Test in world space. Resolve a nearby foreground island before a distant
// one. Opaque architecture blocks clicking a harbour hidden behind it.
export function selector(port,cam){
 const raycaster=new T.Raycaster(),point=new T.Vector2(),to=V(),projected=V()
 const solids=[]
 port.scene.traverse(m=>{
  if(m.isMesh&&!m.isInstancedMesh&&/^(交流広場|潮の都|雲上都市|出迎えの回廊|大桟橋|風待ち環線|外海線|外海連絡橋|風待ちの花桟橋|大環港|機関|七帆|風車|海|鏡の街|風門|出発回廊|湾をつなぐ|街路灯|大風|風抜け|風の機関|七枚|帆の|吹き|軸|主棟|七色|風見|中枢)/.test(m.name))solids.push(m)
 })
 const items=[...port.world,...port.far].map(d=>({d,center:V(d.x,d.y+d.r*(d.id<50?.39:.12),d.z)}))
 return function pick(x,y,touch=false){
  if(cam.position.length()<254&&cam.position.y<43&&cam.position.y>-83&&Math.hypot(cam.position.x,cam.position.z)<132)return null
  point.set(2*x/innerWidth-1,1-2*y/innerHeight)
  raycaster.setFromCamera(point,cam)
  const ray=raycaster.ray,scale=2*Math.tan(cam.fov*pi/360)/innerHeight
  let hits=[]
  for(const {d,center} of items){
   const depth=to.subVectors(center,ray.origin).dot(ray.direction)
   if(depth<.01||depth>2070)continue
   let distance=ray.distanceSqToPoint(center),r=d.r*(d.id<50?1.352:1.076)+scale*depth*(touch?8:2)
   if(distance>r*r)continue
   const rank=depth*(1+distance/(r*r)*(d.id<50?.29:.46))
   hits.push({d,center,depth,rank})
  }
  if(!hits.length)return null
  hits.sort((a,b)=>a.rank-b.rank)
  const {d,center,depth}=hits[0]
  raycaster.far=depth-d.r*.38
  if(raycaster.intersectObjects(solids,false).length)return null
  projected.copy(center).project(cam)
  return {d,x:innerWidth*(1+projected.x)/2,y:innerHeight*(1-projected.y)/2,r:Math.min(146,d.r/(scale*depth))}
 }
}
