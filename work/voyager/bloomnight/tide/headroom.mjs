// Viewpoint clearance, in the same station coordinates as the painted sets.
// A third-person eye can be higher than the walking surface's collision probe.
// Lower the boom before it crosses a fascia, with a soft exit either side.
const {abs,min,max}=Math
const roofs=[
 // arch at the entrance to the glasshouse, then the night market lintel
 [3.34,41.5,.17,1.58,2.283],
 [0,43.42,2.97,.39,3.24],
 // station canopy and its twin departure boards
 [0,34.68,4.96,3.97,3.12],
 [0,1.51,2.65,.51,3.03],
 // projecting awnings on either side of the old square and market
 [4.4,14.23,.4,2.29,1.743],[-4.4,14.23,.4,2.29,1.743],
 [7.58,53.25,.62,8.9,2.57],[-7.58,53.25,.62,8.9,2.57],
 [20.5,50,6.97,7.1,3.47]
]
export function cameraHeight(q,p,x,z,height){
 if(!q?.uv||abs(p.floor-q.y)>.72)return height
 const a=q.uv(p.x,p.z),b=q.uv(x,z)
 const du=b.u-a.u,dv=b.v-a.v
 let cap=height
 // Closest clearance along the entire boom. A thin sign can be between the
 // player and the camera, even when both endpoints are on clear ground.
 for(const [u,v,w,d,y] of roofs){
  if(height<q.y+y-.31||min(a.u,b.u)>u+w+1.28||max(a.u,b.u)<u-w-1.28||min(a.v,b.v)>v+d+1.28||max(a.v,b.v)<v-d-1.28)continue
  for(let i=0;i<=20;i++){
   const r=i/20
   const edge=max(abs(a.u+r*du-u)-w,abs(a.v+r*dv-v)-d)
   if(edge>=1.28)continue
   const delta=max(0,edge-.28)
   cap=min(cap,q.y+y-.31+delta*delta*(3-2*delta)*3.65)
  }
 }
 return max(p.floor+1.08,cap)
}
export function cutsView(p,at,follow,distance){
 const dx=at.x-p.x,dz=at.z-p.z
 if(dx*dx+dz*dz<.69*.69)return true
 if(!follow)return false
 const sx=Math.sin(p.yaw),cx=Math.cos(p.yaw)
 const along=-sx*dx+cx*dz,lateral=abs(dx*cx+dz*sx)
 return along>.02&&along<distance+.63&&lateral<.59+along*.081
}
