// A small foot-launched wind skiff. Axes are local to the pilot. Port is
// always on the inside of a turn; the tangent, altitude and range are free.
import * as T from 'three'
import {object,swatch as p,pi,S,C,V} from './dockyard.mjs'
import {addItem} from './port-neighbours.mjs'
import {skiffGuards,waterways} from './estuary.mjs'
import {adapt} from './fairway.mjs'
const {clamp,smoothstep,damp}=T.MathUtils
const {abs,hypot,max,min,atan2}=Math
const cruiseSpeed=56
const ink=0x113b60,peacock=0x007d8e,jade=0x13ccc3,silk=0xfff7dc
function wing(x,u,v){
 // A curved leading spar, a scooped trailing edge and upturned tips.
 return [x*(.19+u*2.12),.045-.14*S(pi*u)+.318*u**4+.16*S(pi*v)*(1-u*.68),
  -1.15+1.83*u**1.6+v*(1.92-1.34*u-.24*S(u*pi))]
}
function boat(group,material){
 object(group,material,'風乗りの双葉翼',b=>{
  for(const side of [-1,1]){
   const sail=(u,v)=>wing(side,u,v)
   const band=(color,u0,u1,v0=0,v1=1)=>b.sheet(color,12,7,(u,v)=>sail(u0+(u1-u0)*u,v0+(v1-v0)*v))
   band(ink,0,.235);band(p.gold,.235,.265)
   band(silk,.265,.766,0,.825);band(peacock,.265,.766,.825)
   band(jade,.766,.817);band(ink,.817,.854);band(p.gold,.854,.88)
   band(p.red,.88,.958);band(silk,.958,1)
   for(const [y,c,r] of [[0,peacock,.041],[1,ink,.022]]){
    b.path(c,Array.from({length:14},(_,i)=>sail(i/13,y)),r,25,6)
   }
   for(const x of [.265,.55,.818,1])b.path(x===.55?0xe8ba75:p.gold,Array.from({length:7},(_,i)=>sail(x,i/6)),.013,10,5)
   for(const c of [-1,1])b.rod(ink,[side*.18,-.115,c*.26],sail(.543,c>0?.92:.12),.024,7)
   const tip=sail(1,.74)
   b.ball(ink,...tip,.077,.087,.238)
   b.ball(p.sun,tip[0],tip[1]+.012,tip[2]+.18,.067,.073,.113)
   b.sheet(p.marine,4,3,(u,v)=>[side*(2.268+.067*v),.33+.33*v,.76+.475*u+v*(.279-.378*u)])
   b.rod(p.gold,[side*2.26,.339,.72],[side*2.34,.68,1.055],.019)
  }
  b.ball(ink,0,-.06,0,.35,.228,1.397,22)
  b.ball(p.teal,0,.031,0,.376,.19,1.464,22)
  b.ball(p.gold,0,.118,0,.397,.154,1.338,20)
  b.ball(silk,0,.162,0,.371,.129,1.259,20)
  b.cyl(peacock,0,.281,0,.392,.4,.061,32)
  b.ring(p.gold,.394,.316,.018,42)
  b.cyl(ink,0,.316,0,.337,.34,.014,28)
  for(const d of [-1,1]){
   b.rod(ink,[d*.143,.211,.78],[d*.33,.227,1.237],.071,10)
   b.rod(p.gold,[d*.25,.224,1.088],[d*.313,.226,1.225],.078,10)
   b.ball(jade,d*.333,.228,1.262,.051,.051,.081)
  }
  b.ball(p.gold,0,.16,-1.28,.161,.161,.184)
  b.ball(p.coral,0,.215,-1.39,.112,.102,.12)
 })
}
// The wakes are laid down in world coordinates, so a sharp turn leaves a
// curve instead of rotating the entire trail with the pilot.
function wake(parent,side){
 const n=32,geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(n*6),3).setUsage(T.DynamicDrawUsage)
 const colors=[],idx=[]
 for(let j=0;j<n;j++){
  const u=j/(n-1)
  for(let k=0;k<2;k++)colors.push(.14+.61*u,.965,1,.76*(1-u)**1.8)
  const i=2*j
  if(j)idx.push(i-2,i-1,i,i,i-1,i+1)
 }
 geo.setIndex(idx);geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false})
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.name='翼端の風の糸';parent.add(mesh)
 const last=V(),lead=V(),d=V(),tangent=V(),behind=V(),w=V(),prev=V()
 const points=Array.from({length:n},()=>V())
 let unused=0
 return (skiff,cam,dt,v,reset=false)=>{
  lead.set(side*2.311,.375,1.306).applyMatrix4(skiff.matrixWorld)
  if(reset){for(const a of points)a.copy(lead);last.copy(lead);unused=0}
  // Sample multiple points when a device delivers a late frame.
  const rate=96,travel=dt*rate,count=Math.floor(unused+travel)
  for(let i=0;i<count;i++){
   const p=points.pop()
   p.copy(last).lerp(lead,clamp((i+1-unused)/max(1e-8,travel),0,1))
   points.unshift(p)
  }
  last.copy(lead);unused=unused+travel-count
  mesh.visible=v>.08
  if(!mesh.visible)return
  prev.copy(lead)
  for(let j=0;j<n;j++){
   const t=j/(n-1),p=j?points[j-1]:lead
   behind.subVectors(cam,p)
   tangent.subVectors(points[j],prev)
   d.crossVectors(behind,tangent)
   if(d.lengthSq()>.000001)w.copy(d).normalize().multiplyScalar((.034+.033*t)*(1-t*t)*min(1,v*1.76))
   const flutter=(.24*S(t*8.1+side)+.1*S(t*16+side*2))*t
   pos.setXYZ(j*2,p.x-w.x,p.y-w.y+flutter,p.z-w.z)
   pos.setXYZ(j*2+1,p.x+w.x,p.y+w.y+flutter,p.z+w.z)
   prev.copy(p)
  }
  pos.needsUpdate=true
 }
}
export function guardRange(y){
 // Leave room for the suspended roofs, all five platforms, the undercroft
 // and the moving parts of the pendulum.
 return 158+170*smoothstep(y,-184,-37)+81*smoothstep(y,30,105)+18*smoothstep(y,-240,-178)*(1-smoothstep(y,-178,-103))
}
export function boardState(world,far,lines){
 const fixed=lines||{major:waterways(world,far).ways.filter(w=>w.major)}
 const obstacles=[...world,...far].filter(k=>hypot(k.x,k.z)<1080).map(k=>({
  x:k.x,y:k.y+.4*k.r,z:k.z,r:(k.id<50?2.23:1.48)*k.r+11
 }))
 obstacles.push(...skiffGuards(fixed))
 // Hash the swept lanes in horizontal cells. Ascents and dives still test
 // three-dimensional clearance against the exact nearest sample.
 const buckets=new Map()
 const cell=x=>Math.floor(x/70),key=(x,z)=>x*1024+z
 for(const o of obstacles){
  for(let i=cell(o.x-o.r-3);i<=cell(o.x+o.r+3);i++)for(let j=cell(o.z-o.r-3);j<=cell(o.z+o.r+3);j++){
   const id=key(i,j)
   if(!buckets.has(id))buckets.set(id,[])
   buckets.get(id).push(o)
  }
 }
 function move(s,dt,input){
  const count=max(1,Math.ceil(dt/.016)),delta=dt/count
  const {turn,lift,rush,approach}=input
  const cruise=turn?turn*(rush?150:92):s.auto?cruiseSpeed:0
  for(let j=0;j<count;j++){
   s.across=damp(s.across,cruise,5.8,delta)
   s.vertical=damp(s.vertical,lift*(rush?147:81),6.8,delta)
   s.forward=damp(s.forward,approach*(rush?172:97),6,delta)
   let h=clamp(s.h+s.vertical*delta,-656,481)
   let r=clamp(s.r-s.forward*delta,guardRange(h),982)
   const a=s.a+s.across*delta/r
   let x=S(a)*r,z=C(a)*r
   // Deflect around settlements. A small guard volume also keeps the
   // camera and wing tips clear when backing away from the central city.
   for(let k=0;k<9;k++){
    let nudged=false
    for(const o of buckets.get(key(cell(x),cell(z)))||[]){
     if(abs(h-o.y)>o.r||abs(x-o.x)>o.r||abs(z-o.z)>o.r)continue
     const dx=x-o.x,dy=h-o.y,dz=z-o.z
     const dist=hypot(dx,dy,dz)
     if(dist>=o.r||!dist)continue
     const w=o.r/dist-1
     x+=dx*w;h+=dy*w;z+=dz*w;nudged=true
    }
    h=clamp(h,-656,481)
    const rr=hypot(x,z),next=clamp(rr,guardRange(h),982)
    if(next!==rr){x*=next/rr;z*=next/rr}
    if(!nudged)break
   }
   const obstaclesHere=buckets.get(key(cell(x),cell(z)))||[]
   if(obstaclesHere.some(o=>hypot(x-o.x,h-o.y,z-o.z)<o.r-.35))continue
   const prev=s.a
   s.h=h;s.r=hypot(x,z);s.a=prev+Math.atan2(S(atan2(x,z)-prev),C(atan2(x,z)-prev))
   s.yaw=damp(s.yaw,clamp(s.across/71,-1,1)*(s.forward>8?.69:1.08),5,delta)
   s.bank=damp(s.bank,clamp((cruise-s.across)*-.0056-s.across*.00094,-.36,.36),6.6,delta)
   s.tilt=damp(s.tilt,clamp(s.vertical*.0031,-.26,.26),4.9,delta)
  }
  s.speed=clamp(hypot(s.across,s.forward,s.vertical)/103,0,1)
 }
 return {move,obstacles}
}
export function windrider(port,lib){
 const rig=new T.Group(),body=new T.Group(),root=new T.Group()
 root.name='風乗りの航路';rig.name='双葉の飛行艇';root.visible=false
 port.scene.add(root);root.add(rig);rig.add(body);boat(body,port.material)
 const state=boardState(port.world,port.far,port.lines),wakes=[wake(root,-1),wake(root,1)]
 const deck=new T.Group();body.add(deck)
 let rider=null,id=-1,s=null
 function choose(avatar){
  if(!Number.isInteger(avatar)||avatar<0||avatar>=30)avatar=0
  if(!rider||avatar!==id){
   if(rider)deck.remove(rider)
   id=avatar
   const key='r_'+String(id+1).padStart(2,'0')
   rider=addItem(deck,port.material,lib,key,0,.334,-.039,1.346,pi-.21)
  }
 }
 function launch(avatar,auto=true){
  choose(avatar)
  s={a:.303,h:87,r:591,auto,across:0,vertical:0,forward:0,speed:0,bank:0,yaw:0,tilt:0}
  root.visible=true
 }
 const forward=V(),up=V(),eye=V(),target=V(),normal=V(),right=V()
 function frame(dt,input,aspect,t,reset){
  if(dt)state.move(s,dt,input)
  const {a,h,r,tilt,bank,yaw}=s
  const pitch=clamp(atan2(29-h,r),-.78,.58)
  normal.set(S(a),0,C(a))
  forward.copy(normal).multiplyScalar(-C(pitch));forward.y=S(pitch)
  up.copy(normal).multiplyScalar(S(pitch));up.y=C(pitch)
  rig.position.copy(normal).multiplyScalar(r);rig.position.y=h
  rig.rotation.set(pitch,a,0,'YXZ')
  body.rotation.set(tilt,-yaw,bank+.021*S(t*2.1),'YXZ')
  body.position.y=.057*S(t*2.48)
  deck.rotation.set(-tilt*.34,-yaw*.88,-bank*.23,'YXZ')
  const f=57.6+2.6*s.speed,view=adapt(f,aspect)
  const projected=Math.tan(view*pi/360),sep=8.38+max(0,(.58/aspect)-1)*2.55
  right.set(C(a),0,-S(a))
  const lookAhead=clamp(.36*(aspect-.4),.14,.36)+.047*yaw
  eye.copy(rig.position).addScaledVector(forward,-sep).addScaledVector(up,projected*sep*(aspect<.73?.404:.48))
   .addScaledVector(right,projected*sep*min(aspect,2)*lookAhead)
  target.copy(eye).addScaledVector(forward,r+sep)
  body.updateWorldMatrix(true,false)
  for(const f of wakes)f(body,eye,dt,s.speed,reset)
  return {eye,aim:target,f}
 }
 return {launch,choose,frame,get state(){return root.visible?s:null},hide(){root.visible=false}}
}

