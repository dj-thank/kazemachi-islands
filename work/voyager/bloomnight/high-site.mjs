import {gardens} from './borough-layout.mjs'
import {roofs} from './rooftop-map.mjs'
const {sin,cos,max,hypot,PI}=Math
const levels=new Map()
// CSS controls and local games never replace the collision scene. The same
// low-flight integrator owns the terrace landing and the fast swept approach.
export function observatoryBounds(sites,V){
 return Object.entries(gardens).map(([id,m])=>{
  const site=sites[+id-1]
  return {site,c:site.place(V(m.x,m.y,m.z)),s:site.s,r:m.radius,h:m.top-m.y,b:m.low-m.y}
 })
}
export function gardenBlocks(solid,key){
 const roof=gardens[key]
 if(!roof)return
 const k=roof.k,ca=cos(roof.angle),sa=sin(roof.angle)
 function at(x,y,z,w,d,h,heading=0,n=4,bottom=1){
  solid(roof.x+k*(ca*x+sa*z),roof.y+k*y,roof.z+k*(ca*z-sa*x),k*w,k*d,h*k,heading+roof.angle,n,bottom)
 }
 const big=key===24
 const layers=big?[
  [-44.61,-39.57,.87,5.235],[-39.63,-29.642,5.163,13.312],
  [-29.72,-20.147,14.595,37.777],[-20.33,-14.111,35.829,45.67],
  [-14.183,-2.579,45.68,60.645],[-2.66,.13,62.711,62.722]
 ]:[
  [-25.47,-19.33,.56,8.41],[-19.583,-14.678,7.44,21.78],
  [-14.732,-6.476,21.733,34.191],[-6.61,-1.141,34.14,38.74],[-1.29,.066,38.75,38.46]
 ]
 for(const [start,end,base,r] of layers)at(0,start,0,r,r,end-start,0,32,base/r)
 if(!levels.has(key)){
  const [u,dim,text]=roofs[key],binary=atob(text),list=[]
  for(let i=0;i<binary.length;i+=5){
   const w=binary.charCodeAt(i+2)/2,z=binary.charCodeAt(i+3)/2
   list.push([(binary.charCodeAt(i)+w-dim*.5)*u,(binary.charCodeAt(i+1)+z-dim*.5)*u,w*u,z*u,binary.charCodeAt(i+4)*.25])
  }
  levels.set(key,list)
 }
 for(let [x,z,w,d,h]of levels.get(key))at(x,0,z,w,d,h)
 // Motion envelopes of the two transport loops. The plane remains free
 // to fly over the people and the roofs of the outer ring.
 if(big||key===467){
   const n=big?84:36,r=big?55:17.627,depth=big?1.785:1.82,low=big?4.512:12.545,high=big?10.442:18.55
   for(let i=0;i<n;i++){
    const a=PI*2*i/n
    at(r*sin(a),low,r*cos(a),(r+depth)*Math.tan(PI/n),depth,high-low,a)
   }
 }
}

