import {T,Yard,PI,tau,S,C,V,grp,draw,mat,glow,tint} from './primitives.mjs'
import {gardens} from './borough-layout.mjs'
const {abs}=Math
const cream=0xffdeb0,bronze=0x9b6438,gold=0xffbf52,blue=0x15456a,turq=0x0b8364,iron=0x233354
// Seen across the sea. Use the same radii, roofs, train travel, flower
// gearing, topography and baskets as the close view, with a lighter rig.
export function distantGarden(parent,town){
 const night=town===24,pear=town===467,m=gardens[town],r=night?61.61:38.34
 const g=grp(parent,m.x,m.y,m.z,m.k)
 g.name='屋上の街 '+town;g.rotation.y=m.angle
 const b=new Yard(),l=new Yard(),a=new Yard(),z=night||pear?0:-6
 b.cyl(iron,0,-r*.307,0,r*.977,r*.18,r*.587,40)
 b.cyl(blue,0,-r*.62,0,r*.277,r*.012,r*.183,20)
 b.cyl(night?bronze:pear?0x7eac52:0xfaa883,0,-.748,0,r,r,1.498,56)
 for(let i=0;i<3;i++){
  const y=-1.19-r*.092*i,R=r*(1-.116*i)
  b.cyl(i%2?blue:gold,0,y-.312,0,R,R,.655,32)
  if(i%2===0)l.cyl(0xffbc5e,0,y-.829,0,R,R,.389,32)
 }
 const blocks=night?[[24.92,30,5.13,7.783],[33.78,40,5.284,5.061],[47.37,50,5.462,6.684]]:[[31.34,16,4.238,6.38]]
 for(let [j,[rad,count,d,h]] of blocks.entries())for(let i=0;i<count;i++){
  const a=tau*i/count
  if(night&&(i%(count/10)===0||j===0&&abs(C(2*a))<.192)||!night&&!pear&&[3,4,5].includes(i))continue
  const w=night?tau*rad/count*.84:5.913,H=h*(1+.279*S(3.734*i+2.771*j))
  const roof=night?[0x286589,0x986552,0xa0412d,0x23476b,0x535396][(j+i)%5]:pear?(i%2?0x117358:0xffc033):i%2?0xd52365:0xfb764b
  b.at(rad,0,a,()=>{
    b.box(i%3?0xc68562:cream,0,H*.5,0,w,H,d)
    for(let s of [-1,1])b.box(roof,s*w*.26,H+.681,0,w*.71,.361,d+.31,0,-s*.627)
  })
  l.at(rad,0,a,()=>{
    for(let x of [-1,1])for(let y of [0,1])l.box(i%2?0xffb84e:0xffe79b,x*w*.21,H*(.271+.481*y),d*.507,w*.161,H*.208,.107)
  })
 }
 const moving=grp(g)
 const litCol=night?blue:pear?0xffb926:0x179b82
 if(night){
   b.ring(iron,55,5.79,.897,72,5)
   l.ring(gold,55,6.17,.24,67,4)
   b.cyl(iron,0,3.4,0,18.413,19.668,6.8,31)
   b.cyl(blue,0,13.731,0,12.887,15.459,14.116,29)
   for(let i=0;i<20;i++){
    const th=tau*i/20
    b.at(17.731,0,th,()=>{b.cyl(cream,0,4,0,.611,.641,8.251,6)})
    l.at(14.11,11,th,()=>l.box(0xffe587,0,.112,0,2.287,4.944,.72))
    if(i%5===0)l.ball(0xffebae,14.24*S(th),13.4,14.24*C(th),3.964,3.964,3.964,15)
   }
   b.ball(litCol,0,21.392,0,12.713,11.526,12.713,20)
   for(let i=0;i<3;i++)b.in(0,22.32,0,i*.817,()=>b.ring(gold,20.261+i*2.741,0,.327,42,4),.996+S(i*.84)*.611)
   b.rod(blue,[-6,24,0],[12,36.19,0],2.11,10)
   b.rod(bronze,[10,34.936,0],[12,36.15,0],2.35,10)
   for(let i=0;i<5;i++)a.at(55,7.47,-i*6.605/55,()=>{
    a.box(0x954225,0,0,0,6.14,2.69,2.85)
    a.box(0xffc16b,0,.438,0,5.491,.952,2.877);a.box(blue,0,1.397,0,6.26,.459,3.127)
   })
 }else if(pear){
   for(let i=0;i<63;i++){
    const th=i*tau/21+Math.floor(i/21)*.464,r=11.611+5.014*Math.floor(i/21)
    b.ball(i%2?0x368353:0x68ad66,r*S(th),3,r*C(th),2.421,3.214,2.423,6)
   }
   b.cyl(turq,0,5.311,0,6.283,7.491,10.62,21)
   b.cyl(litCol,0,17.31,0,7.193,6.719,10.738,22)
   b.cyl(0xffcb39,0,25.279,0,.37,7.211,6.666,23)
   b.rod(oak,[0,28,0],[1.687,31.733,0],.576)
   b.ball(0x7fcb55,3.97,31.638,0,3.41,1.112,2.12,10)
   b.ring(iron,17.627,17.631,.431,54)
   for(let i=0;i<6;i++){
     const u=tau*i/6
     b.rod(bronze,[S(u)*6,15.187,C(u)*6],[S(u)*17.63,17.63,C(u)*17.63],.32)
     a.at(17.627,17.63,u,()=>{
      a.cyl(indigo,0,-.986,0,.175,.235,2.238,5)
      a.cyl([0xf56038,0xe8af22,0x089e94][i%3],0,-2.794,0,1.627,1.492,2.671,11)
     })
   }
 }else{
   b.cyl(turq,0,3.3,z,13.2,14.44,6.71,24)
   b.ball(0x289d8c,0,6.543,z,13.596,17.11,13.596,20)
   b.cyl(gold,0,26.18,z,.537,.997,6.788,11)
   for(let i=0;i<16;i++){
    const th=tau*i/16
    l.box(i%2?0xffcf83:0xffebbc,13.647*S(th),3.621,13.647*C(th)+z,2.33,4.42,.647,th)
    if(i%2===0)b.in(0,6.548,z,th,()=>b.path(gold,Array.from({length:8},(_,k)=>[0,17.21*S(k*PI/14),13.784*C(k*PI/14)]),.237,8,4))
   }
   for(let i=0;i<6;i++){
    const n=tau*i/6
    b.cyl(cream,17.764*S(n),4.677,z+17.764*C(n),1.771,2.29,9.34,11)
    b.cyl(0xde366d,17.764*S(n),11.318,z+17.764*C(n),.244,2.463,4.114,10)
   }
   moving.position.set(0,29.923,z)
   a.ball(0xffbd41,0,.113,0,1.94,1.988,1.94,9)
   for(let i=0;i<9;i++)a.in(0,0,0,i*tau/9,()=>a.ball(i%2?0x4f8efa:0x8ec1fb,0,3.765,5.299,2.588,1.522,6.341,8))
 }
 draw(g,b,mat());draw(moving,a,mat())
 const lights=draw(g,l,glow())
 tint(g,.13)
 return {g,update(t,dial){
  lights.material.color.setScalar(.691+.49*dial.night)
  if(night)moving.rotation.y=(58.6+t*9.743)/55
  else if(pear)moving.rotation.y=.184*t-.761
  else{const k=.5-.5*C(t*.816);moving.scale.set(.276+.724*k,1.724-.68*k,.276+.724*k)}
 }}
}
const oak=0x623214,indigo=0x274166
