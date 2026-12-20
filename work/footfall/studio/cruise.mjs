// A single uninterrupted camera move. The track stays outside the train cars,
// climbs to hub height, circles the left bank and dips under the brass arcade.
// Times are intentionally nonuniform. Hermite tangents are in units/second.
import * as T from 'three'
import {fromStop} from './fairway.mjs'
import {polar} from './dockyard.mjs'
const V=(...a)=>new T.Vector3(...a),P=(...p)=>V(...polar(...p))
export const voyageSeconds=44
export const departureTime=2.1
export function lightAt(t){
 const dusk=T.MathUtils.smoothstep(t,10.9,17.9),night=T.MathUtils.smoothstep(t,26.2,31.9)
 return {dusk:dusk-night,night,index:t<14.4?0:t<29.05?1:2}
}
export const legs=[
 [0,'大環港へ'],[5.7,'環状線に沿って'],[12.6,'五層の回廊'],[17.9,'七帆の大風車'],
 [24.8,'空の音楽堂'],[30.7,'風の機関'],[38.5,'帰港']
]
export const legAt=t=>legs.findLastIndex(([seconds])=>seconds<=t)
const knots=[
 [0,null,null,47],
 [2.9,P(505,91,.502),P(99,59,.235),55],
 [5.5,P(335,40,.636),P(208,19,.374),62],
 [7.4,P(282,10,.557),P(251,3.44,.329),65],
 [9.2,P(275.2,1.25,.404),P(256,-.71,.193),67],
 [11.5,P(275,1.85,.192),P(253,2.08,-.033),67],
 [13.8,P(252,14,.014),P(182,24,-.226),66],
 [15.6,P(214,24,-.115),P(121,55,-.319),65],
 [17.6,P(180,48,-.178),P(42,107,.043),65],
 [19.8,P(174,112,-.234),V(0,171,0),64],
 [22.1,P(163,182,-.181),V(0,193,0),63],
 [24.4,P(154,214,.166),V(0,182,0),60],
 [26.4,P(202,171,.621),P(81,131,.767),61],
 [28.7,P(262,94,1.029),P(95,68,1.114),63],
 [30.9,P(356,9,1.234),V(0,-7,0),66],
 [33.1,P(355,-79,1.407),V(-8,-65,0),67],
 [35.6,P(298,-198,1.294),V(0,-88,0),65],
 [37.8,P(345,-274,.895),V(0,-121,0),64],
 [40.6,P(528,-156,.501),V(0,-83,0),60],
 [44,null,null,47]
]
const clamp=T.MathUtils.clamp
export function cruise(age,aspect=16/9){
 return spline(knots,age,fromStop(0,aspect))
}
// Cubic Hermite interpolation with derivatives in world units / second.
// Null endpoints use the supplied viewpoint (including portrait framing).
export function spline(knots,age,home){
function point(i,axis,home){
 const k=knots[i]
 return k[axis]??(axis===1?home.eye:home.aim)
}
const tangent=(i,k,home)=>{
 if(i===0||i===knots.length-1)return V()
 return point(i+1,k,home).clone().sub(point(i-1,k,home)).multiplyScalar(1/(knots[i+1][0]-knots[i-1][0]))
}
 const t=clamp(age,0,knots.at(-1)[0])
 const i=Math.min(knots.length-2,knots.findLastIndex(row=>row[0]<=t))
 const [a,,,f0]=knots[i],[b,,,f1]=knots[i+1],d=b-a,u=(t-a)/d
 const w=u*u*(3-2*u)
 function value(k){
  return point(i,k,home).clone().lerp(point(i+1,k,home),w)
   .addScaledVector(tangent(i,k,home),u*(1-u)**2*d)
   .addScaledVector(tangent(i+1,k,home),-u*u*(1-u)*d)
 }
 return {eye:value(1),aim:value(2),f:f0+(f1-f0)*w}
}
