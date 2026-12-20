// Suspended music hall. Each canopy is a cambered, hollow tensile shell. The
// suspended stations follow the exact same curve as the end of the trusses.
import * as T from 'three'
import {object,swatch as p,ribbon,tau,pi,C,S,polar} from './dockyard.mjs'
const {milk,china,deep,teal,aqua,mist,gold,sun,coral,marine}=p
const enamel=0x168999,iron=0x205074,ice=0xafcde6,ivory=0xfffdf6
const sample=(n,fn)=>Array.from({length:n+1},(_,k)=>fn(k/n))
const curve=(b,c,f,r,seg=60,n=6)=>b.path(c,sample(Math.ceil(seg/2),f),r,seg,n)
function shell(s,u,v,side=1){
 const bow=S(pi*u),rim=Math.max(0,S(pi*v)),rise=u*u*(3-2*u)
 const x=87+291*u+7*bow*v+5*bow
 const y=99+113*rise+11*u+bow*(87*v-27+8*rim)+8*v*(1-u)**2
 const z=9-25*rise+12*bow+(1-u)**.76*(43-82*v)
 const thickness=(1.45+6*bow*rim)*(1-.66*u)
 return [s*x,y+side*.55*thickness,z+side*thickness]
}
function roof(b,s){
 const q=(u,v,f=1)=>shell(s,u,v,f)
 // Each band is curved across and along the span. The sewn hems join its
 // inner and outer surfaces, including both edges where it meets the hub.
 for(const face of [-1,1]){
  for(const [a,z,col] of [[0,.05,teal],[.05,.066,0xffc445],[.066,.14,0xd4e6f2],[.14,.81,ivory],[.81,.87,0xe4f3fc],[.87,.886,gold],[.886,.979,teal],[.979,1,milk]]){
   b.sheet(face<0&&col===ivory?0xdeeaf7:col,64,Math.max(2,Math.round(20*(z-a))),(u,v)=>q(u,a+v*(z-a),face))
  }
 }
 for(let edge of [0,1]){
  b.sheet(china,64,3,(u,v)=>q(u,edge,2*v-1))
  curve(b,edge?gold:teal,u=>q(u,edge,1),edge?1.12:2.25)
  curve(b,edge?teal:milk,u=>q(u,edge,-1),1.87)
  for(let v of [.143,.805])curve(b,ice,u=>q(u,v,edge?1:-1),.54)
 }
 // A copper seam between panels; 7 tensioned bays per side.
 for(let j=1;j<7;j++){
  const t=j/7
  for(const side of [1,-1])curve(b,side===1?0x98bdd5:0xa6c5e0,v=>q(t-.077*S(v*pi),v,side),.62,21,5)
  const [x,y,z]=q(t,.016)
  b.ball(0xffcc57,x,y,z,1.87,1.42,2.04,8)
 }
 // Fore edge is supported by a second structural arch with an open weave.
 const chord=t=>{
  const [x,y,z]=q(t,0)
  return [x,y-13.3-18*S(t*pi)+10*t,z-1-9*S(t*pi)]
 }
 curve(b,iron,chord,2.42)
 curve(b,gold,t=>{const [x,y,z]=chord(t);return [x,y+1.23,z+1.52]},.93)
 for(let k=0;k<16;k++){
  const a=k/16,t=(k+.5)/16
  for(const e of [a,a+1/16])b.rod(ice,chord(e),q(t,0),1.12,6)
  b.ball(milk,...chord(a),2.68,2.74,2.68,8)
 }
 // Fan-shaped suspension for the outer terminal.
 const [xx,yy,zz]=chord(.618)
 for(let k of [-3,-2,0,2,3]){
  const u=.618+.037*k
  b.rod(k?ice:gold,chord(u),[xx+s*3.8*k,yy-42,zz+2.2],k?.68:1.44,6)
 }
 b.in(xx,yy-44,zz+2,0,()=>lantern(b,s))
 b.in(...chord(.994),0,()=>{
  b.ball(milk,0,0,0,5,5,5)
  b.ring(gold,5.4,0,.81,26)
  b.cyl(teal,0,-6.2,0,4.3,2.3,7,12)
  b.ball(coral,0,-10.7,0,2.75,4.56,2.75,10)
  b.rod(gold,[0,-13,0],[0,-29,0],.69)
  b.ball(gold,0,-29.23,0,2.54,2.54,2.54,10)
 })
 // Stay cables converge on the tower behind the clock.
 for(const u of [.19,.43,.705]){
  const [x,y,z]=q(u,.96,-1)
  curve(b,u<.2?gold:0x6d95b4,t=>[s*92*(1-t)+x*t,254*(1-t)+y*t-11*S(pi*t),-3*(1-t)+z*t],.91,27)
 }
 const medallion=(v,r,d)=>{
  const pos=q(.38+C(v)*r*.046,.49+S(v)*r*.15)
  pos[2]+=d
  return pos
 }
 b.sheet(s===1?0x00b9bf:0xfa6384,32,8,(u,v)=>medallion(u*tau,v,1+2.9*(1-v*v)))
 curve(b,gold,t=>medallion(t*tau,1,1),1.1,46)
 curve(b,milk,t=>medallion(t*tau,.61,3),.64,40)
 b.ball(milk,...medallion(2.2,.32,4),1.64,1.69,.89,9)
}
function lantern(b,s){
 const hue=s<0?coral:0x00b9bf
 b.cyl(china,0,-1.8,0,19.3,13,5.7,30)
 b.cyl(hue,0,1.6,0,17.51,19.6,2.2,30)
 b.ring(gold,19,.56,.85,42)
 b.cyl(deep,0,5.66,0,13.1,14.5,7.6,28)
 for(let i=0;i<18;i++)b.at(14.1,5.37,tau*i/18,()=>{
  b.box(i%3?0xa8ede6:0xffe291,0,0,0,3.37,4.1,1.09)
  b.box(milk,2.25,.11,.49,.79,6.81,1.24)
 })
 b.lathe(milk,[[17.81,8.36],[17.21,10.3],[12,13.3],[7,14.3],[1,16]],40)
 b.ring(hue,14.56,11.8,.83,34)
 b.cyl(milk,0,-7.8,0,11.7,5.1,7.35,21)
 b.ring(hue,9,-6.94,.94,26)
 b.cyl(teal,0,-12.86,0,5,2.5,4.9,16)
 b.ball(gold,0,-16.23,0,2.44,3.61,2.44,9)
}
function crown(b){
 for(const side of [-1,1]){
  roof(b,side)
  const support=u=>[side*(77+36*u+47*S(pi*u)),66+59*u,17+20*C(pi*u)]
  curve(b,teal,support,5.4,45,11)
  curve(b,gold,t=>{const [x,y,z]=support(t);return [x,y,z+5.16]},1.12,42)
  b.in(side*109,93,31,0,()=>{
   b.ball(ivory,0,0,0,17.9,16.5,17.9,21)
   b.ring(gold,17.85,-2.75,1.04,42)
   b.cyl(marine,0,-11.62,0,16,12,6.83,20)
   b.cyl(gold,0,18.15,0,2.1,8.7,10.5,19)
  })
 }
}
function crownBeads(b){
 for(let r of [1,-1]){
  for(let j=0;j<28;j++){
   const u=(j+.5)/28,[x,y,z]=shell(r,u,.02)
   b.ball(j%4?0xffdf80:0xff9980,x,y-3.5,z,1.02,1.31,1.14,6)
  }
 }
}
export function sailHall(root,material){
 const sails=object(root,material,'風見帆・弦の音楽堂',crown)
 const loom=object(root,material,'風見帆・浮き灯',crownBeads)
 return {sails,loom}
}
