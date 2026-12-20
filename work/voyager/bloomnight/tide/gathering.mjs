// A rendezvous is a view onto the ordinary nearby-player feed.  No extra position
// history, analytics or contact list. All offsets below are visual, in local metres.
import * as T from 'three'
const {sin,cos,hypot,PI,abs,min,max,atan2,round}=Math
const tau=PI*2
export function bearing(p,x,z){
 const dx=x-p.x,dz=z-p.z
 const turn=atan2(dx,-dz)-p.yaw
 return {d:hypot(dx,dz),angle:atan2(sin(turn),cos(turn))}
}
export function signpost(p,nearby){
 let best=null
 const t=performance.now()
 for(const o of nearby.values()){
  if(o.mode>=3)continue
  const point=o.actor.group.visible?o.actor.group.position:o.point
  const {d,angle}=bearing(p,point.x,point.z)
  if(d<.18)continue
  const signal=o.signal&&t-o.since<5200?o.signal:0
  const score=d-(signal&&d<18?24:0)-(o.friend?10000:0)
  if(!best||score<best.score)best={d,angle,score,signal,point,friend:!!o.friend}
 }
 if(!best)return null
 const distance=round(best.d),sector=(round(best.angle*4/PI)+8)%8
 return {...best,distance,sector,arrow:['↑','↗','→','↘','↓','↙','←','↖'][sector]}
}
export function placeFriends(){
 const occupied=[]
 let p,query
 function start(player,ground){
  p=player;query=ground;occupied.length=0;occupied.push(p.x,p.z)
 }
 const clear=(x,z)=>{
  for(let i=0;i<occupied.length;i+=2){
   const dx=x-occupied[i],dz=z-occupied[i+1]
   if(dx*dx+dz*dz<.945)return false
  }
  return true
 }
 function reserve(x,z,y,at){
  occupied.push(x,z)
  at.set(x,y,z)
  return at
 }
 function fit(o,at,mode){
  if(mode>1||hypot(p.x-at.x,p.z-at.z)>63)return at
  if(clear(at.x,at.z)){
   o.slot=null
   return reserve(at.x,at.z,at.y,o.place)
  }
  // Freeze the fan when travellers arrive together. Looking around must not spin
  // friends around the camera. Try the same slot first to avoid reshuffling.
  const base=o.slot?.base??p.yaw,fs=sin(base),fc=cos(base)
  const old=o.slot?.i
  for(let j=old==null?0:-1;j<32;j++){
   const i=j===-1?old:j
   if(j!==-1&&i===old)continue
   const side=i%2===0?1:-1,ring=Math.floor(i/8),row=Math.floor(i/2)%4
   const w=side*(1.24+ring*1.215+.095*sin(i*4.1)),v=1.39+row*1.31+.14*cos(i*3.87)
   const x=at.x+fs*v+fc*w,z=at.z-fc*v+fs*w
   if(!clear(x,z))continue
   const floor=query(x,z,at.y)
   if(floor==null||abs(floor-at.y)>.24)continue
   if([.25,.5,.75].some(k=>{
    const h=query(at.x+(x-at.x)*k,at.z+(z-at.z)*k,at.y)
    return h==null||abs(h-at.y)>.28
   }))continue
   if(old!==i)o.slot={base,i}
   return reserve(x,z,floor,o.place)
  }
  o.slot=null
  return null
 }
 return {start,fit}
}

// Two replies make a twisting strand of letter-stars. Instances share one draw call.
export function garland(){
 const group=new T.Group(),tmp=new T.Object3D()
 const gems=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({toneMapped:false}),64)
 gems.frustumCulled=false
 const tone=[0xffde92,0xfe9f81,0x72ffe4,0xfffbeb,0xffdf90]
 for(let i=0;i<64;i++)gems.setColorAt(i,new T.Color(tone[i%5]))
 group.add(gems);group.visible=false;group.name='Twin constellations'
 let anchor=null,until=0
 const a=new T.Vector3(),b=new T.Vector3()
 function begin(p,other,now){
  a.set(p.x,p.floor,p.z)
  b.copy(other)
  anchor=true;until=now+5200
 }
 function tick(now,lite,reduce){
  group.visible=!!anchor&&now<until
  if(!group.visible){anchor=null;return}
  const v=1-(until-now)/5200
  const n=gems.count=reduce?16:lite?37:64
  const turn=atan2(b.z-a.z,b.x-a.x)
  const swell=min(1,v*5,(1-v)*4)
  for(let i=0;i<n;i++){
   const u=i/(n-1)
   const loop=(i%2?1:0)*PI+u*tau*1.45+(reduce?0:v*15)
   const f=reduce?u:u+sin(v*tau)*.016
   const w=sin(u*PI)
   const lift=reduce?0:max(0,(v-.72)*3.8)
   const side=cos(loop)*(.075+.23*w+.5*lift)+1.19*w
   tmp.position.lerpVectors(a,b,f)
   tmp.position.x+=sin(turn)*side;tmp.position.z-=cos(turn)*side
   tmp.position.y+=1.95+w*(.7+min(1.6,hypot(b.x-a.x,b.z-a.z)*.11))+sin(loop)*(.055+.18*w)+lift*(1+w)
   tmp.rotation.set(loop*.2,loop,loop*.21)
   tmp.scale.set(1,1.8,1).multiplyScalar((i%6===0?.102:.054+.008*sin(loop))*swell)
   tmp.updateMatrix();gems.setMatrixAt(i,tmp.matrix)
  }
  gems.instanceMatrix.needsUpdate=true
 }
 return {group,begin,tick}
}
