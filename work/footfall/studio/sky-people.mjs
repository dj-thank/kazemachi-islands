import * as T from 'three'
import {addItem} from './port-neighbours.mjs'
import {object,ribbon,swatch as p,S,C,V,pi,tau,rng,polar} from './dockyard.mjs'
// Travellers fly in world coordinates. A large character near the lens and
// much smaller ones behind it make the approach to the city legible.
const home=Math.atan2(281,878)
const visitors=[
 // radius, angle, height, m/s, resident, tint, size
 [732,home-.0174,118.09,2.96,11,2,1.94],
 [716,home+.0336,115.37,-3.56,10,8,1.83],
 [692,home+.0631,111.7,-3.68,24,1,1.57],
 [663,home-.086,117.8,5.41,20,6,2.14],
 [655,home-.103,120.3,5.54,19,0,1.79],
 [625,home+.149,138.41,-4.61,27,8,2.21],
 [609,home+.156,141.3,-4.25,18,11,1.73],
 [996,.309-.0221,198.03,3.32,6,2,2.1],
 [983,.309+.035,191.04,-3.58,7,10,1.99],
 [932,.294-.054,201.9,3.48,2,6,1.88],
 [945,.318+.073,184,-4.67,23,7,1.72],
 [921,.325+.083,180,-4.51,13,1,1.78],
 // Two local pilots wait on either side of the departure approach.
 [889,home-.0187,145.6,1,2,2,3.17],
 [886,home+.021,141.48,-1,24,9,3.57],
 [858,home-.037,141.5,3.23,10,0,1.91],
 [850,home+.046,149.2,-4.18,11,8,1.85],
 [965,.30875-.0097,166.6,1,7,5,2.73],
 [960,.30875+.0118,165.54,-1,14,3,2.87]
]
function carrier(group,mat,pigment,k){
 return object(group,mat,'風渡りの浮き輪',b=>{
  b.lathe(p.milk,[[.06,-.27],[.4,-.225],[.664,-.163],[.827,-.075],[.83,-.037],[.68,0],[.04,0]],20)
  b.ring(pigment,.795,-.081,.056,24,5)
  b.ring(p.gold,.64,-.155,.033,24,5)
  b.cyl(0x88c8d6,0,.001,0,.51,.6,.011,20)
  for(const sign of [-1,1]){
   b.in(.58*sign,-.073,-.14,-sign*.57,()=>{
    const wing=(u,v)=>[sign*.682*u,.19*u*u+.049*S(u*pi)+.022*S(v*pi),-.41*u+.42*(1-2*v)*(1-u*u)-.2]
    b.sheet(k%2?pigment:p.milk,5,2,wing)
    b.path(k%2?p.gold:pigment,[wing(0,0),wing(.54,0),wing(1,0)],.036,7,5)
   })
  }
 })
}
export function skyPeople(root,mat,lib){
 const random=rng(411)
 const people=[...visitors]
 for(let i=0;i<24;i++){
  const base=.85+(tau-1.7)*i/24
  people.push([566+226*random(),base,25+206*random(),(i%2?-1:1)*(6+5*random()),(i*7+13)%30,i%12,1.6+random()*.61])
 }
 const actors=people.map(([r,a,h,speed,id,k,span],i)=>{
  const group=new T.Group();group.name='渡り人 '+(i+1);root.add(group)
  const model='r_'+String(id+1).padStart(2,'0')
  const rider=addItem(group,mat,lib,model,0,.0045,0,span,-Math.sign(speed)*.49)
  const board=carrier(group,mat,ribbon[k],i)
  // Keep all contact points inside the central footplate, even for wide
  // costumes or a model with several feet. Both bank around the same pivot.
  const feet=rider.geometry.getAttribute('position'),tip=V()
  rider.updateMatrix()
  let reach=0
  for(let j=0;j<feet.count;j++){
   tip.fromBufferAttribute(feet,j).applyMatrix4(rider.matrix)
   if(tip.y<=.018)reach=Math.max(reach,Math.hypot(tip.x,tip.z))
  }
  const wide=Math.max(1,reach/.475)
  board.scale.set(wide,1,wide)
  return {r,a,h,speed,group,rider,k,id,i,phase:random()*tau}
 })
 const v=V()
 return (t,cam)=>{
  const clock=t-2.1
  for(const {r,a,h,speed,group,k,i,phase} of actors){
   const waiting=Math.abs(speed)===1
   const b=a+(waiting?1.31*S(clock*.241+phase):speed*clock)/r
   const y=h+.26*S(clock*1.73+phase)+(waiting?.59*S(clock*.336+phase):5*S(clock*.093+i)*S(clock*.064))
   v.set(r*S(b),y,r*C(b))
   const distance=v.distanceTo(cam.position)
   group.visible=distance>1.7&&distance<290
   if(!group.visible)continue
   group.position.copy(v)
   group.rotation.set(.071*S(clock*1.4+phase),b+Math.sign(speed)*(waiting?1.027:pi/2)+.12*S(clock*.56+phase),.077*C(.98*clock+phase),'YXZ')
   const s=T.MathUtils.smoothstep(distance,1.68,4.3)*(1-T.MathUtils.smoothstep(distance,214,290))
   group.scale.setScalar(Math.max(.001,s))
  }
 }
}
