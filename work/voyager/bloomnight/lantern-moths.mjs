// A pair of folded vellum wings hinged around one thorax. The envelopes
// do not scale as flat cards. Sails curve around the spar on the downstroke.
import {T,V,PI,S,C,grp,draw,Yard,glow,mat,repeat,rng,tau,tint} from './primitives.mjs'
const tick=new T.Object3D(),face=new T.Matrix4(),wing=new T.Matrix4(),axis=new T.Matrix4()
const pos=V(),tip=V(),rot=new T.Euler(),ink=new T.Color()
const clamp=k=>Math.min(1,Math.max(0,k)),smooth=k=>clamp(k)**2*(3-2*clamp(k))
function oneWing(side){
 const shape=new Yard()
 const sail=(u,v,lobe,lift=0)=>{
   const angle=lobe?-.36:.28,bend=S(PI*u)
   const x=.102+(.833-.194*lobe)*u
   const w=(lobe?.305:.389)*(S(PI*u)**.78+.063)
   const z=(lobe?-.235:.163)+u*angle+w*(v*2-1)
   return [side*x,.114*bend+.074*C(v*PI)+lift,z]
 }
 for(let k=0;k<2;k++){
   shape.sheet(k?0xffbc5c:0xffecab,9,3,(u,v)=>sail(u,v,k))
   for(const j of [0,1])shape.path(0xfffcdf,Array.from({length:10},(_,i)=>sail(i/9,j,k,.012)),.018,9,3)
   shape.path(0xff8c3f,Array.from({length:7},(_,i)=>sail(i/6,.39,k,.01)),.022,6,3)
   const [x,y,z]=sail(.659,.623,k)
   shape.ball(0x2490bf,x,y,z,.09,.116,.09,6)
   shape.ball(0xa1fff9,x,y+.049,z,.046,.101,.043,5)
 }
 shape.rod(0xffac4a,[0,0,-.348],[0,.023,.39],.064,5)
 shape.rod(0xffdf82,[0,.021,.312],[side*.102,.123,.452],.012,4)
 return shape.mesh(glow())
}
export function flightOfLetters(parent){
 let flutter=null
 const n=54,r=rng(87654)
 const dancers=Array.from({length:n},(_,j)=>({
   j,a:j/n*tau*2+1.133*r(),stagger:1.534*r(),speed:.819+.328*r(),rise:7.412+6*r(),rad:8.89+6.41*r(),
   phase:r()*tau,turn:j%3===0?-1:1,k:.438+r()*.374+(j%10===0?.451:0)
 }))
 function open(){
   const u=grp(parent)
   u.name='花から届いた便り'
   const pair=[-1,1].map(d=>repeat(u,oneWing(d),n))
   const colors=[0xfbe0ff,0x8beff7,0xffcea6,0xfffcee,0xffb2e6,0xb2e4ff]
   for(let {j} of dancers){
      ink.set(colors[j%6]).multiplyScalar(1.728)
      pair[0].setColorAt(j,ink);pair[1].setColorAt(j,ink)
   }
   return {u,pair}
 }
 function position(o,f,t,out){
   const a=o.a+f*o.turn*1.818+.291*S(o.phase+f*tau)
   const d=2.047+o.rad*smooth((f-.079)*1.076)
   out.set(S(a)*d,33.645+o.rise*f+.665*S(o.phase+f*17.2+t),-6+C(a)*d*.942)
   return out
 }
 function show(t){
   if(t==null||t<4.736||t>13.452){
     if(flutter)flutter.u.visible=false
     return
   }
   flutter??=open()
   const {u,pair}=flutter
   u.visible=true
   for(const o of dancers){
     const j=o.j,f=clamp((t-4.736-o.stagger)*o.speed*.201)
     position(o,f,t,pos)
     const d=position(o,f+.0005,t,tip).sub(pos)
     const pitch=-Math.atan2(d.y,Math.hypot(d.x,d.z))
     rot.set(pitch,Math.atan2(d.x,d.z),o.turn*(.382*S(o.phase+f*11)),'YXZ')
     const scale=o.k*smooth(f/.129)*smooth((1-f)/.302)
     face.makeRotationFromEuler(rot).scale(tick.scale.setScalar(Math.max(.00001,scale))).setPosition(pos)
     const flap=.142+.881*S(t*19.238*o.speed+o.phase)
     for(let s=0;s<2;s++){
      axis.makeRotationZ((s*2-1)*flap)
      wing.multiplyMatrices(face,axis);pair[s].setMatrixAt(j,wing)
     }
   }
   for(const m of pair)m.instanceMatrix.needsUpdate=true
 }
 return show
}
