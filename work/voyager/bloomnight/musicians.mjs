// Two rigid segments in the puppet's rest coordinate system. The spare
// degree of freedom keeps the elbow out of the drum shell. Each tip meets
// a specified sounding surface (not a percentage of the character height).
import * as T from 'three'
const {sin:S,cos:C,sqrt,max,min}=Math
const V=(...v)=>new T.Vector3(...v)
// shoulder / hand / end of mallet / strike point / stroke / groups / end radius
export const scores={
 7:[[.29,.78,.06],[.42,.89,.31],[.17,.67,.44],[.137,.7177,.484],.18,[[48],[49]],.032],
 10:[[.24,.7,.03],[.38,.63,.24],[.46,.95,.30],[.20,.5225,.343],.28,[[43,45],[44,46]],.08],
 18:[[.2,.85,.08],[.39,.73,.22],[.28,.59,.42],[.094,.5605,.373],.143,[[35,36],[41,42]],.04],
 23:[[.27,.74,.02],[.39,.68,.24],[.21,.57,.41],[.162,.5355,.374],.163,[[53,54],[56,57]],.048]
}
const transform=(A,B,C,D,M,q,v1,v2)=>{
 q.setFromUnitVectors(v1.subVectors(B,A).normalize(),v2.subVectors(D,C).normalize())
 M.makeRotationFromQuaternion(q)
 M.setPosition(v2.subVectors(C,v1.copy(A).applyQuaternion(q)))
}
export function percussion(id,pivot,bones){
 const setup=scores[id]
 if(!setup)return
 const [cx,cy,cz,k]=pivot,arm=[]
 const origin=V(cx,cy,cz)
 const w=(s,p)=>V(p[0]*s,p[1],p[2]).multiplyScalar(k).add(origin)
 const q=new T.Quaternion(),v1=V(),v2=V(),to=V(),u=V(),elbow=V(),across=V()
 for(let l=0;l<2;l++){
  const s=l*2-1,A=w(s,setup[0]),B=w(s,setup[1]),D=w(s,setup[3])
  let T0=setup[2]
  if(id===7&&l)T0=[.20,.69,.44]
  if(id===10&&l)T0=[.48,.96,.30]
  const E=w(s,T0)
  const f=B.distanceTo(A),g=E.distanceTo(B)
  arm.push({A,B,E,D,s,l,f,g,outer:V(s,.265,-.065)})
 }
 function beat(clock,accent,energy){
  for(const {A,B,E,D,s,l,f,g,outer} of arm){
   const stick=clock*(id===18?3.615:4.317)+l*Math.PI
   const r=.5+.5*C(stick)
   const swing=r*r*(1.658-.658*r)
   const h=swing*(.68+.24*accent+.11*energy)
   to.copy(D)
   to.y+=setup[4]*k*h
   to.x+=s*(id===23?.053:.029)*k*swing*S(stick*.538)
   to.z+=k*swing*(.021+.016*C(stick*.5))
   u.subVectors(to,A)
   const d=u.length()
   u.multiplyScalar(1/d)
   const x=(f*f-g*g+d*d)/(2*d)
   const y=sqrt(max(0,f*f-x*x))
   across.copy(outer).addScaledVector(u,-u.dot(outer)).normalize()
   elbow.copy(A).addScaledVector(u,x).addScaledVector(across,y)
   transform(A,B,A,elbow,bones[l+2],q,v1,v2)
   transform(B,E,elbow,to,bones[l+8],q,v1,v2)
   bones[l+2].premultiply(bones[0])
   bones[l+8].premultiply(bones[0])
  }
 }
 return {arm,beat}
}

