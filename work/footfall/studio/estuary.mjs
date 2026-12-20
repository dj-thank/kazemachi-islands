// Windward and leeward lines join the five public concourses. Distances here
// are in harbour units. The same data drives the geometry, moving cabs,
// picking, and the low-altitude collision guard for the player's skiff.
import * as T from 'three'
import {gardenPlan,lowerGardens,cloudTides} from './archipelago.mjs'
import {riverTraffic} from './sky-swarms.mjs'
import {object,Yard,swatch as p,ribbon,pi,tau,S,C,rng,polar,V} from './dockyard.mjs'
const {milk,china,slate,teal,aqua,gold,deep,coral}=p
const foam=0xb7e6ed,steel=0x73b2c8,water=0x49ced9,honey=0xffc849
const colors=[0xff4779,0xff9034,0x92d91e,0x05cdb0,0x7363ea]
const yellow=[0xffc31c,0xff6a4a,0x09b391,0x07a4e4,0xfa519a]
const zone=a=>Math.floor((((a+.273)/tau)%1+1)%1*5)
const phi=(x,z)=>Math.atan2(x,z)
const pt=(r,y,a)=>V(...polar(r,y,a))
const radial=v=>Math.hypot(v.x,v.z)
const lift=(v,y)=>[v.x,v.y+y,v.z]
export const loop=(a,i=0)=>{
 const r=i?1194+61*C(3*a-.68)+49*S(a*5):671+25*C(5*a+.41)-24*C(2*a)
 const y=i?-189-138*C(a-.28)+98*S(3*a-.19):-72-69*C(a-.46)+21*S(4*a-.12)
 return pt(r,y,a)
}
export const pierAngles=[-.416,1.034,2.307,3.915,5.042]
const mix=(u,v,s,h=0)=>u.clone().lerp(v,s).add(V(0,h,0))
function curve(points,closed=false){
 return new T.CatmullRomCurve3(points,closed,'centripetal')
}
export function waterways(world,far){
 const ways=[]
 const add=(name,pts,w,color,steps,loop=false,major=false)=>{
  const track=curve(pts,loop);track.arcLengthDivisions=Math.max(32,steps*2)
  const route={name,track,w,color,steps,loop,major}
  ways.push(route)
  return route
 }
 for(let i=0;i<2;i++){
  const pts=Array.from({length:100},(_,k)=>loop(k*tau/100,i))
  add(i?'外海線':'風待ち環線',pts,i?10:16,i?0x08bdda:0x11c6af,i?338:270,true,true)
 }
 for(const [i,a] of pierAngles.entries()){
  const route=add('大桟橋 '+i,[pt(278,-19,a),pt(304,-47.6,a-.004),pt(328,-48.2,a),pt(405,-44.2,a+.042),pt(490,-45.5,a+.068),pt(527,-45.5,a+.077),loop(a+.13)],18,colors[i],58,false,true)
  route.dock=i
  add('外海連絡橋 '+i,[loop(a+.249),pt(790,-108+S(a)*33,a+.363),pt(925,-128+S(a)*46,a+.544),loop(a+.617,1)],9,yellow[i],52,false,true)
 }
 // The double promenade fans out towards the foreground then joins
 // the ring on either side of the bay. The middle stays open to the tunnel.
 for(const hand of [-1,1]){
  const a=.302+.33*hand
  add('出迎えの回廊 '+hand,[pt(276,-19,a),pt(307,-46.5,a),pt(326,-48.4,a),pt(393,-44.7,a+hand*.056),pt(438,-44.45,a+hand*.101),pt(492,-45.9,a+hand*.103),pt(539,-49.6,a+hand*.064),pt(573,-66,a+hand*.022),loop(a-.034*hand)],22,hand<0?0x06bdd7:0xfc5d7e,56,false,true)
 }
 // Each island has a physical spur. Distant towns share a local interchange.
 const links=[]
 for(const d of [...world,...far]){
  const place=V(d.x,d.y,d.z),a=phi(d.x,d.z),r=radial(place)
  const near=d.id<50,local=!near&&(d.id-50)%6!==0
  const target=local?far[Math.floor((d.id-50)/6)*6]:null
  const start=local?V(target.x,target.y-target.r*.31,target.z):loop(a+(near?.072:-.049),near?0:1)
  const end=place.clone().add(V(0,-d.r*.31,0))
  const len=start.distanceTo(end),s=Math.sign(S(a*3+1.7))||1
  const mid=mix(start,end,.49,-Math.min(len*.13,near?37:24))
  mid.addScaledVector(V(C(a),0,-S(a)),s*Math.min(len*.13,near?42:27))
  let pts=[start,mid,end]
  // Transfer beyond the edge of a pier is by air. Each landing has
  // a stream of tiny flying residents, leaving the open sky unobstructed.
  if(near)pts=[start,mix(start,mid,.63,41),mix(mid,end,.32,54),V(d.x,d.y+d.r*.69,d.z)]
  const path=add('支線 '+(d.id+1),pts,near?3.95:local?1.47:2.39,colors[zone(a)],near?31:local?6:15)
  path.dest=d.id;links.push(path)
 }
 return {ways,links}
}
function viaduct(b,road){
 const {track,w,steps,major,loop:closed}=road
 const rows=[],n=steps
 for(let i=0;i<=n;i++){
  const v=track.getPointAt(i/n),d=track.getTangentAt(i/n)
  const side=V(d.z,0,-d.x).normalize()
  if(i&&side.dot(rows.at(-1).side)<0)side.negate()
  const up=side.clone().cross(d).negate().normalize()
  if(up.y<0)up.negate()
  const point=(x,y)=>v.clone().addScaledVector(side,x*w).addScaledVector(up,w*y).toArray()
  rows.push({v,point,side,up})
 }
 road.rows=rows
 const lane=(color,x1,y1,x2,y2)=>b.sheet(color,n,1,(s,u)=>rows[Math.round(s*n)].point(x1+u*(x2-x1),y1+u*(y2-y1)))
 if(!major){
  lane(0xb1e0e9,-.59,0,.59,0)
  lane(0x8dcbd8,-.12,-.46,.12,0)
  return
 }
 lane(milk,-.54,.03,.54,.03)
 lane(foam,-.55,-.084,.55,-.084)
 lane(china,-.28,-.31,.28,-.31)
 lane(0xb4f2f1,-.19,.037,.19,.037)
 for(const k of [-1,1]){
  lane(steel,k*.52,.03,k*.52,-.16)
  lane(china,k*.535,-.15,k*.27,-.32)
  lane(road.color,k*.552,.045,k*.552,-.082)
  lane(road.color,k*.325,.045,k*.348,.045)
  lane(0xf5b030,k*.223,-.327,k*.245,-.327)
 }
 for(let j=0;j<n;j++){
  const {v,point}=rows[j],q=rows[j+1]
  const a=phi(v.x,v.z),color=closed?colors[zone(a)]:road.color
  for(const sign of [-1,1]){
   if(j%10!==0)b.sheet(color,1,1,(s,u)=>(s?q.point:point)(sign*.557,-.016-u*.08))
   if(j%3===1&&(radial(v)<310||radial(v)>495||w<17)){
    b.rod(milk,point(sign*.49,.072),point(sign*.49,.21),w*.037,5)
    b.ball(honey,...point(sign*.49,.242),w*.056,w*.068,w*.056,6)
   }
  }
 }
}
// A second city under the arrival platforms. White staves and recessed,
// coloured glass tiers give the undercroft the scale of a whole district.
export function lowerCity(root,mat){
 object(root,mat,'潮の都・下層市街',b=>{
  // Pearl keel. Galleries follow the narrowing shell, with open air above.
  const profile=[[51,-268],[78,-258],[96,-238],[116,-213],[128,-196],[140,-177],[148,-157],[150,-142],[147,-132],[135,-123],[109,-117],[81,-117],[65,-133]]
  b.lathe(milk,profile,160)
  b.ring(teal,85,-252,1.52,144,6)
  b.ring(gold,140,-126,1.55,144)
  b.ring(milk,151,-141,3.37,160)
  b.ring(0x19a5b7,150,-145,1.21,160)
  b.band(china,126,-116,57,1.8,160)
  const rand=rng(3774)
  for(let k=0;k<24;k++){
   const a=k*tau/24
   b.at(109,-115,a,()=>{
    b.cyl(china,0,2,0,8.6,9.7,5,12)
    b.ball(ribbon[(k*7)%12],0,4,0,8.1,5.31,8.1,12)
    b.ball(gold,0,9,0,1.49,1.49,1.49,8)
   })
   b.in(0,0,0,a,()=>{
    b.path(k%2?foam:0xa3d6de,[[0,-258,79],[0,-238,98],[0,-213,118],[0,-196,130],[0,-177,142],[0,-157,150],[0,-145,152]],.91,21,6)
    b.ball(colors[zone(a)],0,-154,149.1,5.1,5.1,2.61,10)
    b.tor(milk,0,-154,150.5,4.72,.97,true,16,5)
   })
  }
  for(const [i,[r,y]]of [[146,-170],[140,-183],[133,-196],[123,-209],[111,-222],[102,-235]].entries()){
   b.band(milk,r+3.4,y-4,12,2.7,170)
   b.ring(i%3===0?gold:steel,r+2.9,y-5.47,.65,168)
   for(let j=0;j<48;j++){
    const a=j*tau/48,l=tau/48,c=ribbon[(Math.floor(j/4)+i+1)%12]
    if((i+j)%19===0)continue
    b.lathe(c,[[r-1,y-2.9],[r+3.4,y+4.9]],5,a+.004,a+l-.004)
    b.band(milk,r+4,y+5.1,9,1.28,5,a+.003,a+l-.003)
    for(let k=0;k<5;k++){
     b.at(r+2.42,y+.53,(j+(k+.5)/5)*l,()=>{
      b.box(rand()>.58?0xffee93:0xc4edfa,0,.31,0,1.61,2.68,.84,0,0,.49)
     })
    }
   }
  }
  for(let k=0;k<8;k++){
   const a=k*tau/8
   b.at(136,-112,a,()=>{
    b.rod(teal,[0,-1,-8],[0,13,-18],.54)
    b.ball(ribbon[k],0,13,-18,2.06,2.06,2.06,7)
   })
  }
 })
 object(root,mat,'雲上都市・環状ホーム',b=>{
  const count=48
  for(let i=0;i<count;i++){
   const a=i*tau/count,l=tau/count,c=ribbon[(Math.floor(i/4)+2)%12]
   b.lathe(milk,[[274,-36],[294,-30],[302,-24],[302,-17],[288,-17],[286,-22],[265,-32]],6,a+.002,a+l-.002)
   b.band(c,303,-22,3.13,6.7,6,a+.003,a+l-.003)
   b.band(0x75cdd9,298,-28,4,1.7,6,a+.002,a+l-.002)
   for(let k=0;k<7;k++){
    b.at(303,-22,(i+(k+.5)/7)*l,()=>{
     b.box(milk,2.1,0,.38,.6,6.36,.61)
     b.box(k%4?0xdfffff:0xffdf81,0,.19,.26,3.31,2.62,.57)
    })
   }
  }
  b.ring(gold,302,-26,1,168,5)
  b.ring(milk,293,-29,1.62,168,5)
 })
}
function junctions(root,mat,stations){
 const rnd=rng(414)
 object(root,mat,'風待ちの花桟橋',b=>{
  for(const [k,a] of pierAngles.entries())for(let side=0;side<2;side++){
   const o=loop(a+(side?.617:.13),side),r=side?88:67
   const color=colors[k],tint=yellow[k]
   const baseY=o.y-1.6
   b.in(o.x,baseY,o.z,a,()=>{
    b.lathe(milk,[[11,-46],[28,-37],[r*.81,-22],[r*.96,-11],[r,-6],[r,0],[.01,0]],56)
    b.band(color,r*.983,-9,5,6.8,56)
    b.ring(honey,r,-4.4,.84,60,5)
    b.ring(foam,r*.73,.023,1.81,60,5)
    b.ring(color,r*.6,.033,.81,60,5)
    b.cyl(0x89e1ed,0,.17,0,r*.51,r*.56,.21,42)
    for(let j=0;j<12;j++){
     const q=j*tau/12
     if(Math.abs(C(q))<.21)continue
     const s=(j%2?.137:.174)*r
     const h=(side?8:4)+rnd()*19
     b.at(.78*r,0,q,()=>{
      b.cyl(milk,0,h*.5,0,s*.88,s,h,12)
      b.cyl(j%3?tint:color,0,h*.65,0,s*.97,s*.97,2.15,12)
      b.ball(j%3?color:tint,0,h,0,s*.9,s*(.46+rnd()*.35),s*.9,12)
      b.rod(milk,[0,h+s*.4,0],[0,h+s*1.74,0],.48)
      b.ball(honey,0,h+s*1.74,0,1.9,1.9,1.9,6)
     })
    }
    for(let j=0;j<6;j++){
     const q=j*tau/6+.1
     if(Math.abs(C(q))<.56)continue
     const w=r*(.22+rnd()*.14)
     const span=1.31*r+w
     b.at(span,0,q,()=>{
      b.box(foam,0,-4,(r*-1+span)*-.5,6,3,span-r+9)
      b.cyl(china,0,-6,0,w,w*.75,11,20)
      b.band(tint,w+.12,-4,3,3.9,20)
      b.ball(j%2?color:tint,0,0,0,w*.75,w*.52,w*.75,11)
     })
    }
   })
   stations.push({x:o.x,y:baseY,z:o.z,r:r+17})
  }
 })
}
// Maintain clearance to both sides of a banked deck. This also reserves
// the small satellites of the five interchanges where the player can fly.
export function skiffGuards(lines){
 const out=[{x:342*S(.302),y:23,z:342*C(.302),r:31},{x:321*S(.302),y:11,z:321*C(.302),r:23}]
 for(const way of lines.major){
  const n=Math.ceil(way.track.getLength()/10)
  for(let k=0;k<=n;k++){
   const q=way.track.getPointAt(k/n),r=way.w*.67+14
   if(radial(q)<1010+r)out.push({x:q.x,y:q.y,z:q.z,r})
  }
 }
 for(const a of pierAngles){
  const q=loop(a+.13)
  out.push({x:q.x,y:q.y+1,z:q.z,r:93})
  for(let j=0;j<6;j++){
   const f=j*tau/6+.1
   if(Math.abs(C(f))<.56)continue
   const pos=q.clone().add(pt(107,0,a+f))
   out.push({x:pos.x,y:pos.y,z:pos.z,r:44})
  }
 }
 out.push(...(lines.gardens?.guards||gardenPlan().guards))
 return out
}
export function estuary(root,material,world,far){
 lowerCity(root,material)
 const gardens=lowerGardens(root,material);cloudTides(root,material)
 const {ways,links}=waterways(world,far)
 const major=ways.filter(w=>w.major)
 for(const w of major)object(root,material,w.name,b=>viaduct(b,w))
 const skyFerries=riverTraffic(root,links)
 const stations=[]
 junctions(root,material,stations)
 // Per-car transforms keep the geometry batched even on long, banked arcs.
 const car=new Yard()
 car.ball(milk,0,0,0,2.4,1.6,6.6,8)
 car.ball(0x1c7ca1,0,.22,0,2.5,1.07,6.29,8)
 car.box(milk,0,1.19,0,3.6,.58,8.24)
 for(const s of [-1,1])car.box(honey,0,.08,6*s,1.59,.44,.63)
 const shell=car.mesh(material)
 const fleet=[]
 for(const route of major){
  const length=route.track.getLength(),count=route.loop?Math.floor(length/143):2
  for(let i=0;i<count;i++)for(let k=0;k<3;k++)fleet.push({route,length,origin:(i+.3)/count,shift:k*13.18,pace:route.loop&&route.w>14?42:36})
 }
 const cars=new T.InstancedMesh(shell.geometry,material,fleet.length)
 cars.name='外環線の白い列車';cars.frustumCulled=false;root.add(cars)
 const aux=new T.Object3D(),forward=V(0,0,1),v=V(),d=V()
 function tick(t){
  skyFerries.step(t)
  for(const [i,u] of fleet.entries()){
   const q=u.origin+(t*u.pace-u.shift)/u.length
   const f=q-Math.floor(q)
   const rows=u.route.rows,n=rows.length-1,k=Math.min(n-1,Math.floor(n*f))
   v.lerpVectors(rows[k].v,rows[k+1].v,f*n-k)
   const scale=u.route.loop?1:Math.min(1,f*8,(1-f)*8)
   aux.position.copy(v).addScaledVector(rows[k].up,2.24)
   d.subVectors(rows[k+1].v,rows[k].v).normalize()
   aux.quaternion.setFromUnitVectors(forward,d)
   aux.scale.setScalar(Math.max(.001,scale));aux.updateMatrix()
   cars.setMatrixAt(i,aux.matrix)
  }
  cars.instanceMatrix.needsUpdate=true
 }
 return {tick,ways,links,major,stations,gardens,carCount:fleet.length,flights:skyFerries.count}
}
