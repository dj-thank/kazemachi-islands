import {makeMarket} from './market-plan.mjs'
import {landing} from './landing.mjs'
const {hypot,abs,PI:pi,sin,cos,atan2,max,min,ceil}=Math
const clamp=(x,l,h)=>min(h,max(l,x))
// The residential quarter rises gently behind the town. There is a way
// through it in either direction, even when the station faces the back.
const businesses=['m_airpost','m_leafbook','m_citruscafe','m_ribbonwear','m_tunestudio']
export function outerWalk(city,lib,d){
 const custom=d.id!==0&&d.id<50
 const v=custom?d.id:d.kind+70
 const baseAngle=landing(d.id)?.a||0
 const ox=0,oz=custom?-8:-11
 const main=city.children.filter(m=>m.name==='atoll'&&!m.userData.outlying).map(m=>({x:m.position.x,y:m.position.y,z:m.position.z,r:m.scale.x})).filter(p=>p.r>=4.7)
 const blocks=[]
 const add=(id,x,y,z,s=1,a=0)=>{
  const m=lib[id].clone()
  m.position.set(x,y,z);m.rotation.set(0,a,0,'YXZ')
  if(Array.isArray(s))m.scale.set(...s);else m.scale.setScalar(s)
  m.userData.outer=true;city.add(m)
  return m
 }
 // Keep the two railings of neighbouring approaches apart. An outer road
 // can otherwise end inside the handrail of the existing promenade.
 const arrivals=[]
 for(const m of city.children.filter(m=>m.name==='slip'&&!m.userData.outer)){
  m.updateMatrix()
  for(const side of [-5,5]){
   const u=m.matrix.elements
   arrivals.push({x:m.position.x+side*u[8],z:m.position.z+side*u[10],y:m.position.y+side*u[9]})
  }
 }
 const link=(a,b)=>{
  const radius=b.r-.81,theta=atan2(a.x-b.x,a.z-b.z)
  let dx=b.x-a.x,dz=b.z-a.z,end=radius
  if(main.includes(b)){
   const clear=yaw=>arrivals.every(p=>abs(b.y-p.y)>.99||hypot(b.x+radius*sin(yaw)-p.x,b.z+radius*cos(yaw)-p.z)>=3.47)
   if(!clear(theta)){
    const shift=[-.2,.2,-.4,.4,-.6,.6].find(t=>clear(theta+t))
    if(shift==null)throw Error('No unoccupied landing '+d.id)
    dx+=radius*sin(theta+shift);dz+=radius*cos(theta+shift);end=0
   }
  }
  const dist=hypot(dx,dz),l=dist-(a.r-.81)-end
  if(l<1.64)throw Error('Neighbouring blocks intersect '+d.id)
  const delta=b.y-a.y,slope=atan2(delta,l),len=hypot(l,delta)
  const n=ceil(len/13.35),yaw=atan2(dx,dz)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,u=(a.r-.81+l*t)/dist
   const m=add('slip',a.x+dx*u,a.y+.016+delta*t,a.z+dz*u,[.832,1,len/n/10],yaw)
   m.rotation.x=-slope;m.userData.walkway=true
  }
 }
 const n=5+(v%3)
 const branch=Math.floor(n/2)
 const arch=1.216+.152*cos(v*.486)
 for(let i=0;i<n;i++){
  const mix=i/(n-1)
  const a=(mix*2-1)*arch+.039*sin(v*1.131+i*2.12)-baseAngle
  const edge=70.8+3.11*cos(3.947*i+v*.512)+1.49*sin(v)
  const x=ox+sin(a)*edge,z=oz-cos(a)*edge,r=6.49+1.412*(.5+.5*cos(i*3.7+v*.77))
  const gap=hypot(x-(blocks.at(-1)?.x||0),z-(blocks.at(-1)?.z||0))
  const rise=max(0,gap-r-(blocks.at(-1)?.r||0))*.237
  const y0=2.78+4.61*sin(i*1.58+v*.593)
  const y=i?clamp(y0,blocks[i-1].y-rise,blocks[i-1].y+rise):y0
  const p={x,y,z,r,a};blocks.push(p)
  const mat=add('atoll',x,y,z,[r,.76*r,r])
  const build=(id,u,w,k=1,theta=0)=>{
   const def=lib[id].geometry.boundingBox
   return add(id,x+u*cos(a)-w*sin(a),y-.001-def.min.y*k,z+u*sin(a)+w*cos(a),k,-a+theta)
  }
  const j=(i+v)%5
  const type=j===0?'office':j===1?'terrazzo':j===2||j===4?'house':businesses[(d.kind+i)%5]
  mat.userData.street=type==='office'?'仕事場の丘':type==='house'?'風見住宅地':type==='terrazzo'?'丘の展望台':'丘の商店'
  if(i!==branch)build(type,0,-1.953,type==='office'?.601:type==='terrazzo'?1.01:type==='house'?1.021:.862)
  else mat.userData.street='工芸通り'
  const other=i%2===1?1:-1
  build(j===1?'palm':'p_bed'+((v+i)%3),other*4.02,-2.26,.767,.64*other)
  build(i%2?'m_bench':'fanlight',-other*4.16,-1.95,i%2?.81:.872,-.47*other)
  const person=build('r_'+String((d.id*7+11*i+20)%30+1).padStart(2,'0'),-1.74*other,2.166,.94,.523*other)
  person.userData.motion='hello';person.userData.address=mat.userData.street
  if(i)link(blocks[i-1],p)
 }
 // Choose unblocked spokes to the existing pavements. Score the entire
 // approach so a third island cannot cut across the middle of the bridge.
 for(const side of [0,1]){
  const ends=side?blocks.slice(-2).reverse():blocks.slice(0,2)
  let cheapest=Infinity,choice
  for(const [j,a] of ends.entries())for(const b of main){
   const dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz),span=len-a.r-b.r
   if(span<3)continue
   const rise=abs(a.y-b.y)
   let score=span+rise*1.35+max(0,rise-.31*span)*31+j*7
   for(const c of [...main,...blocks]){
    if(c===a||c===b)continue
    const t=clamp(((c.x-a.x)*dx+(c.z-a.z)*dz)/(len*len),0,1)
    const clear=hypot(a.x+t*dx-c.x,a.z+t*dz-c.z)-c.r
    if(clear<1.98)score+=(2.12-clear)*35
   }
   if(score<cheapest){cheapest=score;choice=[a,b]}
  }
  if(choice)link(...choice)
 }
 if(branch>=0){
  // The craft court starts at the row's landward crossroads. Its atolls
  // and rails participate in the same walk mesh as all other landings.
  const start=blocks[branch],k=d.kind
  // Give each harbour its own angle of departure and asymmetry.
  const wind=sin(d.id*2.39996322973),tide=cos(d.id*1.337)
  const a=start.a,cs=cos(a),sn=sin(a)
  const pier=(from,u,v,h,r,name)=>{
   const p={x:start.x+u*cs+v*sn,z:start.z+u*sn-v*cs,y:start.y+h,r}
   const m=add('atoll',p.x,p.y,p.z,[r,.76*r,r])
   m.userData.street=name
   link(from,p)
   p.mesh=m;return p
  }
  const h=[2,1.2,-1,-1.7,1,2.6,2.2,.1,-.5,.4][k]+.42*tide
  const length=[30,28,27,31,29,32,31,29,27,32][k]+2.18*cos(d.id*1.914)
  const court=pier(start,3.24*wind,length,h,10.2+.38*wind,'旅の工芸広場')
  const market=pier(court,2.64*wind,length+33.68,h+.49*tide,16.61,'五軒通り')
  const {mesh,...lot}=market
  mesh.userData.bazaar=makeMarket(lot,court,d.id)
  const nSide=[2,1,2,1,2,2,1,2,1,2][k]
  // Keep return paths only if both sides have a clear landing. The historic
  // quarters have denser building footprints and slightly different edge angles.
  const loop=[-1,1].every(sign=>blocks.every(b=>
   hypot(b.x-start.x-sign*23*cs-6*sn,b.z-start.z-sign*23*sn+6*cs)>b.r+5.91))
  for(let i=0;i<nSide;i++){
   const sign=nSide===1?(k%3?1:-1):(i?1:-1)
   const z=length+[0,8,7,-5,8,-6,4,0,10,-7][k]+sign*3.24*wind
   const p=pier(court,sign*(23+(k%3)+1.25*tide),z,h+[1,1,-1,0,1,1,1,0,2,1][k],6.6,'風見の端')
   const prop=['fanlight','palm','p_bed1','p_bed2','p_bed0','m_harp','m_bench','fanlight','p_bed1','m_bench'][k]
   const model=lib[prop],size=.92
   add(prop,p.x+sign*cs*2.95,p.y-model.geometry.boundingBox.min.y*size,p.z+sign*sn*2.95,size,-a)
   if(k===7||k===2||k===4||k===9){
    if(!loop)continue
    const q=pier(p,sign*23,6,.32,5.3,'工房の小径')
    link(start,q)
   }
  }
 }
 return city
}
