// SPDX-License-Identifier: MIT
// A single metric plan drives the foot mesh, flight volumes, façades, and points of service.
const {cos:C,sin:S,PI,hypot:H}=Math
export function makeMarket(pad,start,id){
 const t=id+1,kind=id*7%10
 const yaw=Math.atan2(start.x-pad.x,start.z-pad.z)
 const c=C(yaw),s=S(yaw)
 const at=(u,w)=>({x:pad.x+u*c+w*s,z:pad.z-u*s+w*c,y:pad.y})
 const local=(x,z)=>({u:c*(x-pad.x)-s*(z-pad.z),w:s*(x-pad.x)+c*(z-pad.z)})
 const base=[.26,.93,.4,.24,.87,.18,.35,.62,.19,1][kind]
 const offset=(.11+.84*base)*S(t*1.331)
 const houses=[],bounds=[],fixtures=[]
 // Curved fronts, flared gates, a broad crossing, a crooked high street, and
 // a narrow centre with wide ends. All use the same addresses as the shops.
 const district=Math.floor(id/10),pattern=(id%10*3+district*7+Math.floor(district/5))%6
 const arc=[.155,-.109,.018,.117,-.07,0][pattern]
 const taper=[.47,-.46,.23,0,-.21,.54][pattern]
 const booth=(j,u,w,a,width,depth,height)=>{
  const q=at(u,w),theta=a+yaw
  const world=(x,y,z)=>({...at(u+C(a)*x+S(a)*z,w-S(a)*x+C(a)*z),y:y+pad.y})
  const solid=(x,y,z,hw,hd,h)=>bounds.push({...world(x,y,z),a:theta,hw,hd,h})
  const service=world(0,0,depth*.5+1.75)
  houses.push({j,u,w,a,width,depth,height,world,service,theta,...q})
  solid(0,0,0,width*.5+.07,depth*.5+.1,height+.4)
  solid(0,0,depth*.5+.32,width*.5-.48,.42,1.23)
  solid(0,2.45,depth*.5+.52,width*.5+.05,.76,.88)
  solid(0,height,0,width*.5+.39,depth*.5+.36,2.67)
  solid(0,3.25,depth*.5+.355,width*.5-.075,.512,Math.max(.9,height-3.15))
  if(j<3)solid(width*.296,height-2.074,depth*.5+1.27,.487,1.017,2.036)
  if(j===4)solid(0,height+2.66,0,1.192,1.194,2.735)
 }
 booth(0,offset,-11.36,0,9.5+.36*C(t*2.1),4.94,5.44+base*1.7)
 for(let j=1;j<=4;j++){
  const far=j>2,side=j%2?1:-1
  const depth=4.36+.27*S(j*2.932+t*1.2)
  const bend=arc*(far?-1:1),sweep=pattern===3?side*.152:pattern===2?.088*S(t+j):side*bend
  const sideways=pattern===3?(far?-.603:.603):pattern===4?.341*S(t*.462):0
  const v=7.591+(far?-1:1)*taper+(.36+base*.317)*C(t*.81+j*2.48)
  const u=-side*Math.min(8.405,Math.max(6.637,v-side*(sideways+(far?offset:-offset)*.58)))
  const floors=1+((id*13+j*5+Math.floor(id/10)+Math.floor(id/30)*(j+1))%4)
  booth(j,u,(far?-3.714:4.989)+.171*S(id+j*1.32),side*PI/2+sweep,7.039+.292*S(j*4.23+id),depth,3.64+floors*1.29+.35*S(id*.23+j))
 }
 // Keep the southern approach and both aisles free. Trees and lamps sit on plinths.
 for(const side of [-1,1]){
  for(const [x,z,r,type] of [[4.58,10.54,.54,0],[9.31,10.877,.93,1],[12.846,3.3,1.09,1],[12.84,-6.71,.95,1],[7.38,-10.63,.74,1]]){
   const p=at(side*x,z)
   fixtures.push({side,type,r,...p})
   bounds.push({...p,a:yaw,hw:r,hd:r,h:type?4.98:5.7})
  }
 }
 const gantries=[9.01,1.729,-5.89].map((z,row)=>{
  const pair=row===2?[houses[3],houses[4]]:[houses[1],houses[2]]
  const anchors=row===0?[-4.58,4.58]:pair.map((h,j)=>{
   const a=h.a,where=z+(j===0?.151:-.151)
   return h.u+(h.depth*.5-(where-h.w)*C(a))/S(a)
  })
  const y=row===0?5.464:5.82+.431*row
  const [left,right]=anchors
  bounds.push({...at((left+right)/2,z),y:pad.y+y-1.85,a:yaw,hw:(right-left)*.5,hd:.489,h:2.492})
  return {pair,z,y,anchors}
 })
 const [lo,hi]=gantries[1].anchors
 bounds.push({...at((lo+hi)*.5,gantries[1].z),y:pad.y+gantries[1].y-.12,a:yaw,hw:1.28,hd:1.28,h:2.37})
 const gate=gantries[2],span=gate.anchors
 bounds.push({...at((span[0]+span[1])/2,gate.z),y:pad.y+gate.y-.834,a:yaw,hw:(span[1]-span[0])/2+.41,hd:1.75,h:3.86})
 for(const u of [-4.58,4.58])bounds.push({...at(u,9.789),y:pad.y+3.46,a:yaw,hw:.38,hd:1.04,h:2.287})
 bounds.push({...at((lo+hi)/2,.432),y:pad.y+3.652,a:yaw,hw:(hi-lo)*.5,hd:.641,h:1.769})
 const spawn=(u,w,angle=0,pitch=.084)=>({...at(u,w),floor:pad.y,yaw:angle-yaw,pitch})
 const facing=j=>{
  const {service:p,theta}=houses[j]
  return {x:p.x,z:p.z,floor:pad.y,yaw:-theta,pitch:.018}
 }
 function active(p){
  if(!p||Math.abs(p.floor-pad.y)>.55||H(p.x-pad.x,p.z-pad.z)>pad.r)return -2
  let choice=-1,best=4.83
  for(const h of houses){
   const dx=h.service.x-p.x,dz=h.service.z-p.z
   const near=H(dx,dz)
   const ahead=(S(p.yaw)*dx-C(p.yaw)*dz)/(near+.3)
   // A short step down the centre aisle should not select a side shop.
   // At the actual counter a visitor may turn freely without losing the action.
   if(h.j&&near>2.36&&(near>3.96||ahead<.624))continue
   const score=near-.49*ahead
   if(score<best){choice=h.j;best=score}
  }
  return choice
 }
 return {t,pad,yaw,kind,gantries,pattern,houses,fixtures,bounds,at,local,active,spawn,facing}
}
