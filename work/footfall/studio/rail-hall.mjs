// Twelve footbridges, each with a clear span across both moving tracks.
// Top of the tallest cab is about +1.44 m. The crossing deck is at +5.7 m.
import {object,swatch as p,pi,C,S,ribbon} from './dockyard.mjs'
const {milk,china,shade,deep,marine,teal,mist,gold}=p
const platform=5.71
function stairs(b,from,to,start,end,steps){
 const dh=(end-start)/steps,dz=(to-from)/steps
 for(let i=0;i<steps;i++){
  const y=start+dh*(i+.5),z=from+dz*(i+.5)
  b.box(china,0,y-.26,z,10.88,.52,dz+.023)
  b.box(i%5?0xc5dfea:gold,0,y+.014,z-dz*.38,10.64,.036,dz*.18)
 }
 for(const side of [-1,1]){
  const x=side*5.44
  b.rod(0x5b8cad,[x,start-.46,from],[x,end-.46,to],.36)
  b.rod(gold,[x,start+1.19,from],[x,end+1.19,to],.113)
  for(let j=0;j<=steps;j+=4){
   b.cyl(teal,x,start+j*dh+.39,from+j*dz,.072,.081,1.66,6)
  }
 }
}
export function railHall(root,mat){
 object(root,mat,'湾をつなぐ空中歩廊',b=>{
  for(let i=0;i<12;i++){
   const a=(i+.5)*pi/6,col=ribbon[(i+4)%12]
   b.in(0,0,0,a,()=>{
    b.box(china,0,1.7,244.9,11,1.157,10)
    stairs(b,249.44,256,2.27,platform,20)
    b.box(milk,0,platform-.571,268.5,11,1.14,25.02)
    b.box(teal,0,platform-1.211,268.5,11.32,.246,25.26)
    b.box(0xfff6d5,0,platform-1.422,268.5,4.18,.217,24.95)
    stairs(b,281,297.5,platform,-12,70)
    for(const side of [-1,1]){
     const x=side*5.442
     b.box(col,x,platform-.26,268.5,.459,.643,25.4)
     b.box(gold,x,platform+1.23,268.5,.18,.13,25.42)
     b.box(china,x,platform+.51,268.5,.16,.09,25.33)
     for(let j=0;j<=16;j++) b.box(teal,x,platform+.564,256+25*j/16,.089,1.293,.104)
     for(const z of [256,281]){
      b.cyl(china,x,-4.872,z,.56,1.05,19.23,12)
      b.cyl(marine,x,3.024,z,1.02,.84,2.662,12)
      b.cyl(gold,x,1.671,z,.96,.96,.221,12)
      b.cyl(teal,x,8.092,z,.14,.192,4.87,10)
      b.cyl(gold,x,10.244,z,.16,.553,.531,8)
      b.ball(0xffe1af,x,10.844,z,.41,.61,.41,11)
     }
     // The open arch ends above the train roof rather than through the cab.
     b.path(marine,[[x,-.67,256],[x,2.73,257.6],[x,3.818,262.1],[x,4.13,268.5],[x,3.818,275],[x,2.73,279.4],[x,-.67,281]],.389,42,7)
     b.path(gold,[[x+.31*side,1.18,256],[x+.31*side,3.01,258],[x+.31*side,3.89,262],[x+.31*side,4.07,268.5],[x+.31*side,3.89,275],[x+.31*side,3.01,279],[x+.31*side,1.18,281]],.16,38,6)
     for(let j=1;j<=9;j++)b.ball(j%2?mist:0xffe5a6,x+.235*side,platform-1.31,256+2.5*j,.168,.208,.184,7)
    }
    // Floating shade over the central bay.
    for(const z of [259,268.5,278]){
     b.path(teal,[[-5.42,5.79,z],[-5.42,8.69,z],[-4.3,10.3,z],[0,11.42,z],[4.3,10.3,z],[5.42,8.69,z],[5.42,5.79,z]],.181,24,7)
    }
    for(let k=0;k<9;k++){
     b.sheet(k%2?milk:col,12,3,(u,v)=>[5.25*(2*u-1),9.16+2.176*S(pi*u)-.287*S(pi*v),258.92+(k+v)*2.13])
    }
   })
  }
 })
}
