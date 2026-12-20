import * as T from 'three'
import {object,swatch as p,ribbon,tau,pi,C,S,polar,rng} from './dockyard.mjs'
const {milk,china,shade,slate,deep,marine,teal,aqua,mist,gold,sun,red,coral,blue}=p
function dial(b,r,a){
 b.in(r*C(a),188+r*S(a),0,0,()=>{
 b.cyl(milk,0,0,0,3,3,14,9,0,0,pi/2)
 b.cyl(gold,0,0,0,2.3,2.3,16,9,0,0,pi/2)
 },a)
}
function windrose(b){
 for(let i=0;i<120;i++){
 const a=tau*i/120
 if(i%10===0)dial(b,106.5,a)
 b.in(C(a)*107,188+S(a)*107,0,0,()=>{
 for(let j of [-1,1]){
 b.box(i%5?milk:gold,0,0,6.77*j,i%5?3.04:7.91,i%5?.56:1.63,.97)
 if(i%10===0){
 b.cyl(gold,10,0,0,1.3,1.3,14.3,7,0,0,pi/2)
 b.ball(mist,14,0,0,3.14,3.14,3.14,10)
 }
 }
 },a)
 }
 // A pair of elliptical celestial paths threaded through the broad halo.
 for(const sign of [-1,1]){
 const orbit=t=>[151*C(t),188+39*C(t)*sign+11*S(t),78*S(t)]
 b.path(sign===1?gold:teal,Array.from({length:40},(_,j)=>orbit(j*tau/40)),1.1,148,6,true)
 for(let k=0;k<20;k++)b.ball(k%5===0?gold:milk,...orbit(k*tau/20),k%5===0?2.18:1.07)
 }
 for(let j=0;j<2;j++){
 const a=j?pi:0
 b.in(0,188,0,a,()=>{
 for(let h=0;h<8;h++)b.in(0,0,0,0,()=>{
 const L=h%2?8.01:12.9
 b.sheet(sun,2,2,(u,v)=>[23+L*u,(v-.5)*(6-6*u),16-6*u+2*S(v*pi)])
 b.sheet(gold,2,2,(u,v)=>[23+L*u,(v-.5)*(6-6*u),15-7*u])
 },h*tau/8)
 })
 }
}
function tower(b,w,spire,accent){
 const h=spire
 b.cyl(milk,0,h*.39,0,w*.70,w,.78*h,16)
 b.cyl(teal,0,h*.74,0,w*.94,w*.86,.16*h,16)
 b.cyl(accent,0,h*.833,0,w*.90,w*1.22,.046*h,16)
 b.cyl(milk,0,h*.936,0,w*.08,w*.92,.18*h,16)
 b.cyl(gold,0,h*1.071,0,.24,.62,h*.135,9)
 b.ball(accent,0,h*1.146,0,1.24,1.94,1.24)
 for(let i=0;i<8;i++)b.at(.88*w,h*.52,pi*.25*i,()=>b.box(i%2?gold:marine,0,0,0,.64,.33*h,.38))
}
function portico(b){
 const count=24
 for(let j=0;j<count;j++){
 const a=tau*j/count,c=ribbon[(j*3+7)%12]
 b.at(106,31,a,()=>{
 // A projecting oval dormer with an inner rim and real mullions.
 b.cyl(china,0,11,6,12,13.83,25,16)
 b.cyl(teal,0,11.9,10.68,10.1,11.1,21,16)
 b.cyl(milk,0,11.71,10.77,11.5,11.34,5.3,20)
 b.cyl(gold,0,15,11,11.41,11.41,1.05,22)
 b.cyl(milk,0,23.36,7.8,12.56,13.22,3.4,22)
 // A scalloped enamel roof with a brass eave, eight flutes and a finial.
 b.in(0,24.94,7.8,0,()=>{
  const roof=(u,v)=>{
   const a=tau*u,l=v*pi/2,r=(12.42+.38*C(8*a)*S(2*l))*C(l)
   return [r*S(a),8.6*S(l),r*C(a)]
  }
  b.sheet(c,40,10,roof)
  b.ring(gold,12.57,.135,.28,38,5)
  b.band(c,12.43,.56,.66,.85,40)
  for(let i=0;i<8;i++){
   const a=(i+.5)/8
   b.path(i%2?gold:milk,Array.from({length:11},(_,j)=>roof(a,j/10)),.112,10,4)
  }
  b.cyl(gold,0,8.5,0,1.1,1.99,1.1,12)
  b.cyl(teal,0,9.59,0,.62,.99,1.76,10)
  b.ball(c,0,11.03,0,1.22,1.59,1.22,12)
  b.ball(gold,0,12.61,0,.51,.73,.51,9)
 })
 for(let k=-3;k<=3;k++)b.in(0,0,11,k*.37,()=>{
 b.cyl(milk,0,9,10.94,.53,.77,17.8,7)
 b.box(mist,0,18,10.42,2.73,3.39,.49)
 b.box(marine,0,6.04,10.92,2.74,8.19,.61)
 })
 b.box(milk,0,2.85,20,11.8,1.16,10)
 b.box(c,0,9.56,22,13.93,1.1,8.8,0,0,.25)
 for(let k=-2;k<=2;k++)b.box(milk,k*2.61,9.81,22,1.26,1.09,8.9,0,0,.25)
 })
 }
 for(let i=0;i<84;i++){
 const a=i*tau/84
 b.at(96,66,a,()=>{
 b.box(i%3===0?gold:milk,0,1,4,1.6,8.3,2.09)
 b.box(i%7?mist:gold,0,1,3.69,5.23,6.31,1.92)
 })
 }
 for(let i=0;i<162;i++){
 b.at(140,13.81,i*tau/162,()=>{
 b.box(i%9===0?gold:milk,0,0,1.3,i%9===0?1.65:.511,8.78,1)
 b.box(i%3===0?mist:aqua,0,1,1.79,3.82,5.31,.42)
 })
 }
 for(let side of [-1,1])for(let sign of [-1,1]){
 const a=pi*.409*side+(sign===1?0:pi)
 b.at(108,46,a,()=>{
 tower(b,6,67,side>0?red:blue)
 b.in(7,0,10,0,()=>tower(b,4.84,42,gold))
 b.in(-6,0,-7,0,()=>tower(b,5.32,46,teal))
 })
 }
}
function ribs(b){
 for(let i=0;i<16;i++){
 const a=tau*(i+.5)/16
 b.at(0,0,a,()=>{
 const col=ribbon[(i+6)%12]
 b.cyl(milk,0,-12,103,11.4,8.84,23,22)
 b.cyl(marine,0,-24,103,9.84,9.48,5,22)
 b.cyl(col,0,-30,103,9.1,6.76,7.8,22)
 b.cyl(gold,0,-35,103,7.19,7.74,2.3,22)
 b.cyl(milk,0,-38,103,7.98,6.18,3.3,22)
 b.cyl(teal,0,-39.7,103,4.98,5.08,.73,19)
 b.ball(mist,0,-40,103,3.44,1.05,3.44)
 for(let s of [-1,1])b.path(gold,[[0,-4,118],[s*8,-18,102],[s*11,-31,82],[s*10,-37,68]],.83,15)
 })
 }
 for(let r of [28,46,61,76])b.ring(r<46?mist:gold,r,-41,1.04,84)
 b.cyl(teal,0,-40.68,0,24,24,4,64)
 b.cyl(milk,0,-43.18,0,17,17,3.54,64)
 b.ring(gold,15,-45,.79,80)
 b.ball(aqua,0,-44,0,12,2.74,12,18)
 for(let k=0;k<14;k++){
  const a=tau*k/14
  b.at(0,0,a,()=>{
   b.path(k%2?china:gold,[[0,-43.5,18],[3,-42.88,26],[5,-42.37,34],[6,-42.12,47],[0,-41.24,63]],.69,18,6)
   b.cyl(k%2?china:teal,0,-41.78,54,3.35,3.07,1.43,12)
   b.ball(k%2?gold:mist,0,-42.73,54,1.99,1.34,1.99,10)
  })
 }
 b.cyl(china,0,-97.4,0,89,89,3.33,72)
 for(let i=0;i<8;i++){
 const a=i*pi/4
 b.at(0,0,a,()=>{
 for(let s of [-1,1]){
 b.path(milk,[[27*s,-96,64],[24*s,-82,61],[29*s,-61,63],[23*s,-50,65],[14*s,-43,63],[0,-39,60]],2.56,24)
 b.path(gold,[[27*s,-96,66],[24*s,-82,64],[29*s,-61,65],[23*s,-50,67],[14*s,-43,66],[0,-39,62]],.78,24)
 }
 b.box(teal,0,-95.34,44,12.74,.54,84)
 b.box(milk,0,-94.98,44,8.41,.37,84)
 })
 }
 for(let r of [22,49,76])b.ring(teal,r,-95.28,1.01,84)
 for(let i=0;i<12;i++){
 let a=(i+.25)*pi/6
 b.at(0,0,a,()=>{
 b.path(i%2?teal:gold,[[0,-103,87],[0,-119,64],[0,-135,36],[0,-148,32],[0,-168,43],[0,-189,32],[0,-204,23]],1.57,32)
 b.box(mist,0,-137.4,38,3.86,9.26,2.11)
 })
 }
 for(let i=0;i<5;i++){
 const r=37-i*3.25,h=-215-i*66
 for(let j=0;j<8;j++){
 const a=tau*(j+i*.1)/8
 b.rod(china,polar(r*.91,h-15,a),polar(r*1.65,h-3,a),1.08)
 b.ball(j%2?mist:gold,...polar(r*1.65,h-3,a),2.27,2.27,2.27,9)
 }
 }
}
export function finishings(root,mat,crown=root){
 object(crown,mat,'七帆の天球儀',windrose)
 object(root,mat,'鏡の街と露台',portico)
 object(root,mat,'風門のアーチと空気弁',ribs)
}