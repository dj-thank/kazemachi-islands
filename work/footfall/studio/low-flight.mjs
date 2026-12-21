// Collide the camera's whole travel segment with static solids in district
// metres. A large delta at Shift speed can otherwise cross both walls in
// one frame. Side impacts only remove velocity into the wall.
const {min,max,cos,sin,abs,PI,hypot}=Math
const margin=.183
function clip(o,p,v,limit){
 let lo=-Infinity,hi=limit,normal
 for(const n of o.planes){
  const dist=n[0]*(p.x-o.x)+n[1]*(p.y-o.y)+n[2]*(p.z-o.z)-n[3]-margin
  const speed=n[0]*v.x+n[1]*v.y+n[2]*v.z
  if(abs(speed)<1e-9){if(dist>0)return;continue}
  const t=-dist/speed
  if(speed<0){if(t>lo){lo=t;normal=n}}
  else hi=min(hi,t)
  if(lo>hi)return
 }
 // Permit exit if a pilot cancels another mode while already inside.
 if(lo>=-1e-7&&lo<=limit&&hi>=0&&normal)return {t:max(0,lo),n:normal}
}
function slide(v,n){
 const into=v.x*n[0]+v.y*n[1]+v.z*n[2]
 if(into<0){v.x-=n[0]*into;v.y-=n[1]*into;v.z-=n[2]*into}
}
export function pilotSpace(q,houses,city){
 const all=[]
 function solid(x,y,z,halfWidth,halfDepth,height,heading=0,segments=4,bottom=1){
  const planes=[[0,1,0,height],[0,-1,0,0]]
  for(let i=0;i<segments;i++){
   const a=heading+2*PI*i/segments
   const r=segments===4?(i%2?halfDepth:halfWidth):halfWidth
   // For circular island bases, taper each side towards the keel.
   const slope=(1-bottom)*r/height,w=1/hypot(1,slope)
   planes.push([cos(a)*w,-slope*w,-sin(a)*w,r*bottom*w])
  }
  const radius=(segments===4?hypot(halfWidth,halfDepth):halfWidth*max(1,bottom)/cos(PI/segments))+margin+.04
  all.push({x,y,z,height,planes,radius})
 }
 function box(u,v,y,w,d,h){
  const p=q.at(u,v,y)
  solid(p.x,p.floor,p.z,w*.5,d*.5,h,q.a)
 }
 // The same individual heights used by the eight rendered homes.
 for(const h of houses){
  box(h.x,h.z,0,5.08,h.w+.45,h.height+.41)
  box(h.x-Math.sign(h.x)*2.98,h.z,2.29,1.48,h.w,.61)
  box(h.x-Math.sign(h.x)*2.73,h.z,3.06,.85,h.w-.62,h.height-3.06)
 }
 for(const s of [-1,1]){
  box(5.5*s,14.22,0,2.38,4.34,2.84)
  box(5.96*s,34.511,0,1.89,6.86,1.56)
 }
 box(0,19.279,-2.78,23.16,22.07,2.794)
 box(0,19.279,-1.132,26.43,24.63,1.16)
 box(0,34.82,-2.08,12,8.73,2.096)
 box(0,34.82,-.84,14.976,9.29,.864)
 box(0,3.65,-.73,5.07,7.56,.744)
 box(0,1.54,3.14,4.7,.21,.845)
 box(0,35.04,4.31,8.97,7.71,1.635)
 box(0,30.994,4.42,1.89,.58,1.89)
 for(const v of [31.97,38.096])box(0,v,3.214,6.975,.25,1.35)
 const blocks=/^(?:m_(?:citruscafe|airpost|ribbonwear|tunestudio|leafbook)|house|office|kiosk|p_stall\d)$/
 for(const m of city?.children||[]){
  const {x,y,z}=m.position,k=m.name
  if(k==='atoll'){
   const r=m.scale.x,h=m.scale.y
   solid(x,y-h*.125,z,r,r,h*.125,0,24,.93)
   solid(x,y-h*.49,z,.928*r,.928*r,h*.365,0,24,.69)
   solid(x,y-h*.87,z,.627*r,.627*r,h*.38,0,24,.31)
  }else if(k==='crown'){
   solid(x,y,z,12.78,12.78,4.16,0,28)
  }else if(blocks.test(k)){
   const b=m.geometry.boundingBox,s=sin(m.rotation.y),c=cos(m.rotation.y)
   const dx=(b.max.x+b.min.x)*m.scale.x/2,dz=(b.max.z+b.min.z)*m.scale.z/2
   const w=(b.max.x-b.min.x)*m.scale.x/2,d=(b.max.z-b.min.z)*m.scale.z/2
   solid(x+dx*c+dz*s,y+b.min.y*m.scale.y,z-dx*s+dz*c,w,d,(b.max.y-b.min.y)*m.scale.y,m.rotation.y)
  }
 }
 return function constrain(p,v){
  let first=null
  const next=p.clone(),delta=v.clone()
  for(let pass=0;pass<4&&delta.lengthSq()>1e-12;pass++){
   let hit=null,t=1
   const x=next.x+delta.x*.5,z=next.z+delta.z*.5
   const rx=abs(delta.x)*.5,rz=abs(delta.z)*.5
   const low=next.y+min(0,delta.y)-margin,high=next.y+max(0,delta.y)+margin
   for(const o of all){
    if(high<o.y||low>o.y+o.height||abs(o.x-x)>o.radius+rx||abs(o.z-z)>o.radius+rz)continue
    const h=clip(o,next,delta,t)
    if(h){t=h.t;hit=h}
   }
   if(!hit){
    if(!first)return false
    next.add(delta);break
   }
   first??=hit
   next.addScaledVector(delta,max(0,t-.0001))
   delta.multiplyScalar(1-t);slide(delta,hit.n)
   slide(v,hit.n)
  }
  if(!first)return false
  p.copy(next)
  return true
 }
}

