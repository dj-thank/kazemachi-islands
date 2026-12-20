// Car bodies hang one bearing forward of the rim. Fillet, safety bars and
// passengers use their own upright coordinate system, independent of the wheel.
import {T,Yard,grp,V,draw,glow,mat,S,C,PI,tau,pose,repeat} from './primitives.mjs'
import {eveningFlute} from './evening-flute.mjs'
import {localCitizen} from './cast-pool.mjs'
import {brass,ink,cream} from './deck-art.mjs'
const {min,max,hypot}=Math
export function enamelCabins(frames,lanterns){
 frames.box(0xa64932,0,-.348,0,1.433,.007,1.281)
 for(let j=-4;j<=4;j++){
  frames.box(j%2?0x177b81:0x218285,j*.156,-.343,0,.151,.0034,1.18)
  for(let k of [-1,1])frames.box(0xffc675,j*.156,-.341,k*.514,.03,.0024,.03,.7854)
 }
 frames.cyl(0x174757,0,-.34,-.034,.34,.342,.002,28)
 frames.cyl(0x14293a,0,-.338,-.034,.228,.23,.002,26)
 // Ivory window frame, corner pads, filigree and a small envelope badge.
 for(const s of [-1,1]){
   frames.box(ink,0,.625,s*.723,1.699,.092,.117)
   lanterns.box(0xffcc74,0,.655,s*.782,1.662,.022,.008)
   frames.box(brass,0,-.321,s*.765,1.689,.037,.09)
   frames.box(0x0c3444,0,-.891,s*.821,1.78,.062,.06)
   frames.box(0x643f28,0,-.629,s*.846,.52,.283,.046)
   frames.box(brass,0,-.629,s*.873,.478,.249,.022)
   lanterns.box(0xffecb6,0,-.629,s*.89,.434,.218,.023)
   frames.box(ink,s*.806,.632,0,.093,.099,1.36)
   frames.box(brass,s*.882,-.687,0,.072,.034,1.44)
   for(let u of [-1,1]){
    frames.rod(ink,[.217*u,-.528,s*.906],[0,-.661,s*.906],.013,6)
    frames.rod(0xc07b46,[.216*u,-.736,s*.905],[.086*u,-.608,s*.905],.009,5)
    frames.cyl(ink,.775*u,-.269,s*.67,.057,.084,.172,10)
    frames.cyl(brass,.775*u,.483,s*.67,.068,.053,.14,8)
    for(let i=0;i<2;i++)lanterns.ball(0xffcf6b,u*(.473+i*.238),-.639,.842*s,.043,.043,.031,8)
    frames.box(cream,s*.91,-.642,u*.531,.024,.359,.037)
   }
   frames.ball(0xcc3d33,0,-.64,s*.921,.05,.05,.02,9)
   for(let i=-3;i<=3;i++)lanterns.ball(i%2?0xffe598:0xff8350,i*.26,.821,s*.864,.042,.044,.039,6)
 }
 frames.cyl(0x642e22,0,1.023,0,.107,.136,.32,10)
}
// These ward residents are the same models used on the piers. Fit each to the
// clear opening using its full swept radius instead of a hard-coded head size.
function lookAround(p,i) {
 // The weight for the ankles stays zero. A passenger looks first, follows
 // with the shoulders, and nods at a neighbour on a separate cycle.
 const m=p.material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const gaze=new T.Vector3()
 m.onBeforeCompile=shader=>{
   shader.uniforms.cabinTurn={value:gaze}
   shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
    uniform vec3 cabinTurn;
    vec3 poseCabin(vec3 v, float y) {
      vec3 a=cabinTurn * vec3(smoothstep(.17,1.02,y),smoothstep(.21,1.03,y),smoothstep(.09,.78,y));
      vec3 c=cos(a),s=sin(a);
      v.xz=mat2(c.x,-s.x,s.x,c.x)*v.xz;
      v.yz=mat2(c.y,s.y,-s.y,c.y)*v.yz;
      v.xy=mat2(c.z,s.z,-s.z,c.z)*v.xy;
      return v;
    }`).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
      objectNormal=poseCabin(objectNormal,position.y);`).replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 fulcrum=vec3(0.,.71,0.);
      transformed=fulcrum+poseCabin(transformed-fulcrum,position.y);`)
 }
 m.customProgramCacheKey=()=> 'post-wheel-heads-v2'
 return (sec,w)=>{
    const phase=sec*(1.57+(i%4)*.173)+3.97*i
    const greet=Math.pow(.5+.5*C(sec*1.264+i*1.917),6)
    gaze.set(w*(.24*S(phase*.741)+.121*S(i+phase*2.03)+.19*greet),w*(.057*S(phase+.931)+.108*greet*S(5.781*sec+i)),w*.052*C(phase*.957-i))
 }
}
export function passengers(lod,N){
 const people=[2,30,9,16,12,8,1,3,13,17,24,11,15,5]
 const actors=[]
 for(let i=0;i<N;i++){
  if(people[i%people.length]===9){actors.push(eveningFlute(lod));continue}
  const p=localCitizen(people[i%people.length],1),g=p.geometry.attributes.position
  let radius=0,ymin=1e8,ymax=-1e8
  for(let j=0;j<g.count;j++){
   radius=max(radius,hypot(g.getX(j),g.getZ(j)))
   ymin=min(ymin,g.getY(j));ymax=max(ymax,g.getY(j))
  }
  const scale=min(.937/(ymax-ymin),.512/radius)
  p.scale.setScalar(scale);lod.add(p)
  actors.push({p,floor:-.337-ymin*scale,play:lookAround(p,i)})
 }
 return function rider(i,x,y,sec,empty,reduced,recital){
  const a=actors[i]
  a.p.visible=!empty
  if(!empty){
   a.p.position.set(x,y+a.floor,-.034)
   a.p.rotation.y=.067*S(i*1.971)
   a.play(sec,reduced?.277:1,recital)
  }
 }
}
