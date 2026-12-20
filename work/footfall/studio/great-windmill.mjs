import {Yard,object,swatch as p,ribbon,tau,pi,C,S,polar,rng} from './dockyard.mjs'
// Two spun bell shells joined by an open eight-bay arcade. The centre of the
// passage at y=-59, including a 32m-wide corridor through the lower bell, is clear.
function body(b){
 const {milk,china,shade,slate,deep,marine,teal,aqua,mist,gold,sun,red,blue}=p
 b.lathe(milk,[[48,-36],[74,-34],[90,-31],[111,-23],[125,-14],[134,-5],[139,4],[140,12],[136,20],[128,25],[124,26],[110,28],[89,28],[75,24],[45,11]])
 b.lathe(shade,[[18,-34],[59,-40],[77,-38],[95,-32],[112,-24]])
 b.cyl(teal,0,-37,0,49,45,7,128)
 b.band(marine,141.2,14,7,11)
 b.band(china,145,20,17,3.8)
 b.ring(gold,144,22,1.2)
 b.band(teal,137.5,0,3,4)
 b.band(china,131,30,28,5)
 b.lathe(milk,[[118,32],[118,40],[116,47],[109,59],[101,67],[93,71],[85,74],[73,74],[65,66]])
 b.band(marine,100,68,25,9)
 b.band(milk,103,72.5,30,3.8)
 b.ring(gold,103,74,1)
 b.lathe(china,[[79,73],[80,76],[76,79],[69,83],[61,84],[48,84],[30,76]])
 b.band(teal,68,84,12,3)
 b.cyl(milk,0,84.4,0,53,57,5.4,128)
 for(let i=0;i<36;i++){
 const a=tau*i/36
 b.at(0,0,a,()=>{
 b.path(i%3===0?aqua:china,[[0,-37,59],[0,-30,91],[0,-16,120],[0,-1,136]],2.05,14,6)
 })
 }
 // Crescent trusses carry the axle. These are standing architectural piers
 // with a hollow centre rather than a figure above the city.
 for(let side of [-1,1])for(let sideZ of [-1,1]){
 const line=(t,v)=>{
 const x=side*(59+56*t+13*S(t*pi)+v*(30-25*t))
 const y=57+134*t+v*6,z=sideZ*(43*(1-t)**1.82+6+v*8)
 return [x,y,z]
 }
 const curve=(f,delta)=>Array.from({length:15},(_,i)=>{
 let q=line(i/14,f);q[2]+=delta*sideZ;return q
 })
 for(let j of [-1,1]){
 b.sheet(china,32,4,(u,v)=>{const q=line(u,v-.5);q[2]+=j*5;return q})
 b.sheet(milk,32,2,(u,v)=>{const q=line(u,j*.5);q[2]+=(2*v-1)*5;return q})
 }
 b.path(teal,curve(-.42,5.3),1.42,32,7)
 b.path(gold,curve(.39,5.3),.67,32,6)
 b.path(milk,curve(.52,0),2.7,32,7)
 }
 for(let i of [-1,1]){
 b.cyl(teal,i*115,188,0,8.5,8.5,23,28,0,0,pi/2)
 b.ball(gold,i*115,188,13,5.1,5.1,2.3,14)
 b.ball(gold,i*115,188,-13,5.1,5.1,2.3,14)
 }
 b.tor(china,0,188,0,109,6.6,true,184,14)
 b.tor(marine,0,188,0,106,5.15,true,184,14)
 b.tor(gold,0,188,0,113.5,1.95,true,184,9)
 for(let d of [-1,1]){
 b.tor(teal,0,188,6.09*d,109.7,1.75,true,184)
 b.tor(gold,0,188,5.9*d,106.1,1.16,true,184)
 b.tor(milk,0,188,6.3*d,110.5,.79,true,184)
 }
}
function sails(b){
 const {milk,china,shade,deep,teal,aqua,mist,sun,gold,marine,blue}=p
 const strip=(t,v)=>{
 const a=.98*(1-t)**1.28+.71*(v-.5)*Math.max(.0001,S(pi*(.1+.9*t)))**.59+.08*S(pi*t)
 const r=14+86*t-(1-v)*8*t**6
 return [C(a)*r,S(a)*r,(.5-v)*15+S(pi*t)*8*S(v*pi)-t*1.2]
 }
 for(let k=0;k<7;k++)b.in(0,0,0,0,()=>{
 for(const [a,b2,c]of [[0,.11,teal],[.11,.13,mist],[.13,.82,milk],[.82,.93,aqua],[.93,1,gold]]){
 // Split, rather than overlay, the fabric so the tip has one surface at any depth.
 for(const [l,h,n,col] of [[0,.74,24,c],[.74,.771,2,gold],[.771,1,9,a>=.93?gold:a===0?teal:aqua]]){
  b.sheet(col,n,5,(u,v)=>strip(l+(h-l)*u,a+(b2-a)*v))
 }
 }
 b.path(marine,Array.from({length:31},(_,j)=>strip(j/30,0)),1.25,38,7)
 b.path(sun,Array.from({length:31},(_,j)=>strip(j/30,1)),.8,38,6)
 },tau*k/7)
 b.cyl(milk,0,0,0,20,20,21,56,0,0,pi/2)
 for(let side of [-1,1]){
 b.tor(gold,0,0,side*11,19,2.4,true,72,14)
 b.ball(teal,0,0,side*10.9,16.8,16.8,7.5,28)
 b.tor(mist,0,0,side*16.3,10.9,.81,true,48)
 b.ball(sun,0,0,side*17.9,7.3,7.3,3.6,22)
 }
}
function funnel(b){
 const {milk,china,shade,slate,deep,marine,teal,aqua,mist,gold,sun,red,blue}=p
 for(let i=0;i<8;i++){
 const a=(i+.5)*tau/8
 b.at(0,0,a,()=>{
 b.path(milk,[[0,-30,84],[0,-46,75],[0,-67,70],[0,-91,81],[0,-100,90]],7.8,22,12)
 b.path(teal,[[0,-30,91],[0,-46,82],[0,-67,77],[0,-91,88],[0,-100,96]],1.6,22,7)
 b.cyl(gold,0,-66,70,8.2,8.2,4,16)
 })
 }
 b.band(marine,88,-34,17,5)
 b.ring(gold,89,-35,1)
 b.band(milk,94,-98,70,4)
 b.band(teal,96,-102,9,4.2)
 b.ring(mist,95,-104,1.3)
 b.lathe(china,[[12,-137],[38,-133],[57,-125],[73,-116],[92,-106],[93,-102]])
 b.band(gold,66,-121,19,3)
 b.cyl(marine,0,-138,0,39,37,18,72)
 b.band(china,45,-142,9,5)
 b.tor(aqua,0,-145,0,60,4.5,false,120,14)
 for(let i=0;i<12;i++)b.rod(china,polar(39,-144,i*pi/6),polar(58,-145,i*pi/6),1.48)
 b.lathe(milk,[[22,-206],[28,-197],[30,-188],[42,-170],[43,-164],[38,-160],[31,-158],[25,-147]])
 b.band(teal,44,-165,6,4);b.band(gold,39,-178,7,3)
 b.cyl(deep,0,-216,0,21,19,54,56)
 // A suspended pendulum finishes the airstream generator on the underside.
 b.cyl(teal,0,-551,0,14.13,5.51,30,30)
 b.cyl(milk,0,-546.3,0,17.79,12.95,9.13,24)
 b.ring(gold,14,-551,1.54,50)
 b.ball(0xffc72d,0,-570,0,14.19,17.21,14.19,26)
 b.ball(milk,-6.74,-564.85,11.81,3.8,3.52,1.55,12)
 b.ring(aqua,22.13,-571,1.74,51)
 for(let j=0;j<12;j++){
  const a=tau*j/12
  b.rod(j%2?teal:gold,polar(14,-551,a),polar(22.13,-571,a),.75,6)
  b.rod(j%2?teal:gold,polar(22.13,-571,a),polar(3,-590,a),.75,6)
 }
 b.cyl(teal,0,-595.61,0,5.48,1.6,14,10)
 b.ball(sun,0,-602.28,0,3.41,4.12,3.41,16)
 for(let s of [-1,1]){
  const path=t=>polar(31+7.6*(1-t)+12.3*S(pi*t)**2,-196-343*t,pi*(s===1?0:1)+t*5*pi)
  b.path(s===1?gold:teal,Array.from({length:74},(_,j)=>path(j/73)),.93,145,6)
  for(let j=0;j<30;j++)b.ball(j%2?milk:s===1?p.coral:teal,...path(j/30),2.14,2.14,2.14,7)
 }
 for(let j=0;j<5;j++){
 const h=-215-j*66,r=37-3.25*j
 b.lathe(milk,[[r*.42,h-48],[r*.67,h-41],[r*.89,h-27],[r,h-13],[r*.9,h-6],[r*.72,h-5],[r*.63,h+8]],88)
 b.ring(ribbon[(j*2+8)%12],r,h-14,3.6,82,9);b.ring(gold,r*.66,h-38,2,82)
 b.cyl(marine,0,h-54,0,r*.44,r*.41,40,42)
 b.tor(ribbon[(j*3+4)%12],0,h-3,0,r*1.64,1.65,false,72)
 }
}
export function axis(parent,material,crown=parent){
 object(crown,material,'大風車の機座',body)
 object(parent,material,'風抜けの大門と懸垂機関',funnel)
 const wheel=object(crown,material,'七枚の風帆',sails);wheel.position.y=188
 return t=>{wheel.rotation.z=.19-t*.088}
}