// The distant harbour is fixed in each island's local 3D space. Same actual
// windmill, cradle and twin suspended roofs with simplified distant galleries.
import * as T from 'three'
import {axis} from './great-windmill.mjs'
import {sailHall} from './sail-hall.mjs'
import {object,swatch as p,pi,S,C,ribbon,tau} from './dockyard.mjs'
import {decks} from './port-terraces.mjs'
import {look} from './navigation.mjs'
const V=(...xyz)=>new T.Vector3(...xyz)
function miniature(g){
 for(const [i,[r,y,w]] of decks.entries()){
  g.band(p.china,r,y-1,w+6,5,72)
  g.ring(p.teal,r,y-3,1.76,64,4)
  if(i===3)continue
  for(let j=0;j<12;j++){
   const a=j*pi/6
   g.band(ribbon[(i*3+j)%12],r-1,y+5,12,9,6,a+.009,a+pi/6-.009)
  }
 }
 for(let j=0;j<12;j++){
  g.in(0,0,0,(j+.5)*pi/6,()=>{
   g.rod(p.teal,[0,-22,111],[0,-16,300],2.25)
   g.rod(p.milk,[0,18,133],[0,-13,295],2.71)
   g.cyl(p.milk,0,43,110,12.8,13.4,30,10)
   g.ball(ribbon[(3*j+7)%12],0,58,110,12,9,12,10)
  })
 }
}
const haze=[0xf2f7fb,0xffd7bc,0x7074be,0xe3f9fd,0xe3f7d7].map(c=>new T.Color(c))
export function landfall(scene){
 const group=new T.Group()
 group.name='群島から見える大環港'
 group.visible=false;scene.add(group)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
 const amount={value:.48},wash={value:new T.Color()}
 mat.onBeforeCompile=shader=>{
  shader.uniforms.washAmount=amount;shader.uniforms.washColor=wash
  shader.fragmentShader='uniform float washAmount;uniform vec3 washColor;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,washColor,washAmount);\n#include <opaque_fragment>')
 }
 mat.customProgramCacheKey=()=> 'harbour-skyline-v1'
 let built=false,move,active=-1
 function build(){
  move=axis(group,mat);sailHall(group,mat)
  object(group,mat,'遠くの五色の回廊',miniature)
  object(group,mat,'雲庭を覆う港の住居',b=>{
   b.lathe(p.milk,[[.1,-282],[71,-225],[102,-180],[117,-147],[111,-118],[0,-118]],48)
   for(let j=0;j<7;j++){
    const y=-149-14*j,r=117-j*6.1
    b.band(j%3?p.gold:p.teal,r,y,5,5,44)
    for(let k=0;k<12;k++)b.band(ribbon[k],r+.6,y+5,6,5,3,k*pi/6+.022,(k+1)*pi/6-.022)
   }
  })
  built=true
 }
 function set(d){
  const [,p,q,f]=look(d,d.id<50?0:12)
  const eye=V(...p),forward=V(...q).sub(eye).normalize()
  const right=forward.clone().cross(V(0,1,0)).normalize(),up=right.clone().cross(forward)
  const half=Math.tan(f*pi/360),z=374+(d.id%4)*18
  const sign=(d.id%2||d.id===6||d.id===30||d.id===48)?1:-1,lateral=sign*(.909+.064*S(d.id*1.75)),horizon=(sign<0?.416:.515)+.025*C(d.id*2.56)
  group.position.copy(eye).addScaledVector(forward,z).addScaledVector(right,z*half*lateral).addScaledVector(up,z*half*horizon)
  group.scale.setScalar(half*z*(.000452+.000033*S(d.id*.83)))
  const to=eye.sub(group.position)
  group.rotation.y=Math.atan2(to.x,to.z)+S(d.id*1.91)*.544
  wash.value.copy(d.id<50?haze[d.zone]:haze[0]);active=d.id
 }
 const test=new T.Sphere(),rayPoint=V()
 function pick(raycaster){
  if(!group.visible)return null
  test.center.copy(group.position);test.radius=group.scale.x*404
  if(!raycaster.ray.intersectSphere(test,rayPoint))return null
  return raycaster.intersectObjects(group.children,false)[0]
 }
 return {
  pick,
  update(d,t,distance,canSee){
   group.visible=canSee&&distance<184
   if(!group.visible)return
   if(!built)build()
   if(active!==d.id)set(d)
   const amountNow=d.zone===2?.20:.172
   amount.value=amountNow+.38*T.MathUtils.smoothstep(distance,113,184)
   move(t)
  }
 }
}
