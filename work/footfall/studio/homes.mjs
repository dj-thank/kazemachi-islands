// All ten districts keep the same clear promenade. Their roofs, cornices
// and window displays are built in local metres from the house footprint.
import {swatch as c} from './dockyard.mjs'
const {PI:pi,cos,sin}=Math
const ink=0x163f58,milk=0xfff8eb,brass=0xf2af36,brick=0xb85736,teal=0x158d90
const tile=[0xcb6238,0x374576,0x25865e,0x2381ad,0x4eac90,0x9b4c39,0x624343,0x395974,0x6f64ae,0x256e9a]
export function roof(b,w,h,paint,i,kind){
 const accent=i%2?tile[kind]:paint
 b.box(accent,0,h+.24,0,w+.45,.23,5.07)
 const cap=(x,z,y,r,col=brass)=>{
  b.cyl(milk,x,h+y,z,r*.93,r,.143,8)
  b.cyl(col,x,h+y+.14,z,r*1.06,r*1.06,.157,8)
 }
 if(kind===1||kind===8){
  // A small observatory. Crystal workrooms have a faceted lantern roof.
  const star=kind===1,n=star?16:8
  b.cyl(milk,0,h+.59,0,1.91,1.99,.483,n)
  b.cyl(accent,0,h+.84,0,2.035,2.035,.16,n)
  if(star){
   b.ball(0x2e5a8d,0,h+.827,0,1.815,1.399,1.815,14)
   b.box(ink,0,h+1.39,1.367,.616,1.203,.377,0,0,-.41)
   b.cyl(brass,0,h+1.681,1.685,.342,.349,1.222,11,0,0,1.113)
   b.cyl(0x83e0ed,0,h+1.949,2.217,.267,.267,.051,11,0,0,1.113)
  }else{
   b.cyl(i%2?0x6fd4df:0x8f8ae0,0,h+1.443,0,.361,1.95,1.144,n)
   for(let j=0;j<n;j++){
    const a=j*pi/4
    b.rod(milk,[1.939*sin(a),h+.894,1.939*cos(a)],[.353*sin(a),h+2.017,.353*cos(a)],.041,5)
   }
   cap(0,0,2.029,.38)
  }
 }else if(kind===2||kind===4){
  // A sunny roof garden sits above a vegetable stand or flower shop.
  for(const u of [-1,1]){
   b.box(milk,u*(w/2-.09),h+.627,0,.177,.59,4.88)
   b.box(accent,0,h+.625,u*2.319,w-.07,.55,.163)
   b.box(brick,1.016*u,h+.595,.119,1.53,.53,3.176)
   for(let j=0;j<3;j++){
    const z=-.88+j*1.064,t=kind===2?1.26:1.128
    b.ball([0x32986e,0x68ba53,0x85c848][(i+j)%3],1.013*u,h+t,z,.711,kind===2?.794:.48,.666,7)
    b.ball(kind===2?0xffa628:j%2?0xf98589:0xffefac,1.08*u,h+t+(kind===2?.558:.386),z+.275,.232,.218,.212,6)
   }
  }
 }else if(kind===5||kind===7){
  // Organ pipes and railway ventilation stacks share their solid plinth.
  b.box(milk,0,h+.51,0,w-.23,.346,4.158)
  for(const u of [-1,1])b.box(accent,0,h+.811,1.941*u,w-.34,.312,.203)
  if(kind===5){
   for(let j=-3;j<=3;j++){
    const y=.789+.21*(3-Math.abs(j))
    b.cyl(j%2?0xf3b43d:0xd89532,j*.578,h+.675+y/2,0,.206,.211,y,8)
    cap(j*.578,0,.685+y,.229)
    b.box(ink,j*.578,h+.427+y,.214,.256,.151,.063)
   }
  }else{
   for(const u of [-1,1]){
    const x=1.194*u
    b.cyl(ink,x,h+1.191,0,.676,.68,1.071,10)
    cap(x,0,1.764,.779,accent)
    b.cyl(brass,x,h+1.28,0,.684,.684,.158,10)
   }
  }
 }else{
  for(const u of [-1,1])b.box(accent,0,h+.876,1.175*u,w+.48,.14,2.86,0,0,.426*u)
  b.box(ink,0,h+1.443,0,w+.557,.173,.199)
  if(kind===3||kind===9){
   b.cyl(milk,0,h+1.467,0,.516,.756,1.31,8)
   b.cyl(kind===3?0xf74f3f:teal,0,h+1.564,0,.632,.689,.291,8)
   cap(0,0,2.068,.61,kind===3?0xb53726:teal)
   b.cyl(0xffdc81,0,h+2.417,0,.279,.28,.32,10)
   b.cyl(ink,0,h+2.637,0,.048,.439,.173,8)
  }else{
   b.box(kind===6?brick:0xf0d098,-1.248,h+1.095,-.728,.661,1.825,.672)
   b.box(accent,-1.248,h+2.087,-.728,.81,.211,.822)
   if(kind===0){
    b.rod(ink,[1.37,h+.38,.67],[1.37,h+2.175,.67],.046)
    b.box(accent,1.822,h+1.871,.67,.871,.487,.054)
    b.ball(brass,1.37,h+2.167,.67,.096,.096,.096,6)
   }
  }
 }
}
export function display(b,u,paint,kind,i){
 // Timber sill, a shaded interior and objects on a shelf under the awning.
 b.box(ink,u,.482,2.433,1.366,.227,.092)
 b.box(0x235370,u,1.166,2.419,1.28,1.19,.031)
 b.box(milk,u,.674,2.472,1.387,.079,.136)
 const books=kind===6||kind===5,bottles=kind===3||kind===8||kind===4
 const colors=[milk,0xffc151,0x89d7cb,0xf58654,paint]
 if(books){
  for(let j=-3;j<=3;j++){
   const v=u+j*.148,h=.39+.133*((i+3+j)%3)
   b.box(colors[(i+j+3)%5],v,.709+h/2,2.466,.134,h,.063)
   b.box(ink,v,.845,2.504,.129,.038,.027)
  }
 }else{
  for(let j=-1;j<=1;j++){
   const v=u+j*.32,h=.25+.123*((i+1+j)%3)
   b.box(colors[(i+j+1)%5],v,.709+h/2,2.458,.245,h,.063)
   if(bottles)b.box(j%2?milk:brass,v,.707+h+.059,2.459,.118,.13,.059)
  }
 }
 b.box(0xbbeae6,u,1.995,2.434,.049,.313,.037,0,-.572)
}

