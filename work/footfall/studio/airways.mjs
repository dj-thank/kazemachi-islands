import * as T from 'three'
import {Yard,swatch as c,ribbon} from './dockyard.mjs'
import {V,harbour,clamp,soften,up} from './airchart.mjs'
const {PI:pi,cos,sin,max,min,hypot}=Math
const tau=pi*2
// Short scheduled services together with a minimum spanning tree. Even the
// farthest of the outer settlements has a route back to the main harbour.
export function connections(grid){
 const stops=[...grid.sites,harbour],pairs=[],M=stops.length
 const ground=(u,v)=>{
  const a=u.centre,b=v.centre,dx=b.x-a.x,dz=b.z-a.z
  const t=clamp(-(a.x*dx+a.z*dz)/(dx*dx+dz*dz||1))
  return hypot(a.x+dx*t,a.z+dz*t)
 }
 for(let i=0;i<M;i++)for(let j=i+1;j<M;j++){
  const a=stops[i],b=stops[j],d=a.centre.distanceTo(b.centre)
  if((b!==harbour&&(d>705||ground(a,b)<328))||(b===harbour&&d>510))continue
  pairs.push({i,j,d:d-(b===harbour?285:0)})
 }
 pairs.sort((a,b)=>a.d-b.d)
 const parent=stops.map((_,i)=>i),dest=stops.map(()=>[]),lines=[]
 function root(i){while(i!==parent[i])i=parent[i];return i}
 function add(i,j){
  if(dest[i].includes(j))return
  dest[i].push(j);dest[j].push(i)
  const a=stops[i],b=stops[j],key=lines.length
  const first=a.place(V(0,14+key%6,9)),second=b===harbour?
   V(284*sin(a.azimuth),28+key%8*2,284*cos(a.azimuth)):b.place(V(0,14+(key+3)%6,9))
  const dx=first.x-second.x,dz=first.z-second.z
  const middle=first.clone().lerp(second,.5)
  middle.y+=min(107,first.distanceTo(second)*.29+15)
  middle.x+=dz*(key%2?.131:-.148);middle.z-=dx*(key%2?.131:-.148)
  const curve=new T.QuadraticBezierCurve3(first,middle,second)
  const length=curve.getLength(),duration=8+length/(8+key%6)
  lines.push({a,b,key,curve,length,duration,color:a.d.accent})
 }
 for(const {i,j} of pairs)if(root(i)!==root(j)){parent[root(i)]=root(j);add(i,j)}
 for(const {i,j} of pairs)if((dest[i].length<2||dest[j].length<2)&&dest[i].length<5&&dest[j].length<5)add(i,j)
 if(new Set(stops.map((_,i)=>root(i))).size!==1)throw Error('Unserved district')
 for(let i=0;i<M;i++)stops[i].services=dest[i].map(j=>stops[j].id)
 return lines
}
export function serviceAt(service,time,target=V(),tangent=V()){
 const {curve,duration,key}=service,hold=2.6,cycle=duration+hold
 const u=((time+key*17.683)%(2*cycle)+2*cycle)%(2*cycle)
 const returning=u>=cycle,phase=u%cycle
 const a=clamp(phase/duration),amount=.69*a+.31*soften(a)
 const f=returning?1-amount:amount
 curve.getPoint(f,target)
 tangent.subVectors(curve.v1,curve.v0).multiplyScalar(1-f).addScaledVector(curve.v2,f).addScaledVector(curve.v1,-f).normalize()
 if(returning)tangent.negate()
 const waiting=phase>=duration
 if(waiting)tangent.applyAxisAngle(up,pi*soften((phase-duration)/hold))
 target.y+=sin(time*1.65+key)*.14
 return {f,returning,waiting,eta:max(0,duration-phase),target,tangent}
}
function aircraft(kind,co,detail){
 const b=new Yard(),p=c.milk,n=c.deep
 if(kind===0){
  b.ball(p,0,0,0,.72,.64,2.43,13)
  b.ball(c.marine,0,.34,.59,.585,.48,1.06,9)
  b.ball(co,0,.152,1.97,.48,.43,.71,10)
  for(const s of [-1,1]){
   b.box(co,1.94*s,.027,-.092,3.73,.156,1.02,-s*.125,s*.079)
   b.box(p,s*3.08,.121,-.23,.32,.19,1.028,-s*.125,s*.079)
   b.box(co,s*.82,.29,-1.85,1.63,.128,.64,-s*.23,s*.11)
   b.ball(c.sun,1.52*s,0,.33,.31,.284,.75,8)
   b.box(n,1.52*s,0,.983,.136,.136,.167)
   if(detail)for(let j=0;j<3;j++)b.ball(c.blue,s*.635,.12,-.12-j*.315,.109,.146,.107,7)
  }
  b.box(co,0,.62,-1.82,.17,1.27,.72,0,0,-.28)
  b.box(p,0,.85,-1.88,.21,.209,.78,0,0,-.28)
 }else if(kind===1){
  b.ball(co,0,.71,0,1.54,1.46,3.32,15)
  b.ball(p,0,.52,.085,1.546,1.284,3.33,15)
  b.box(c.gold,0,-.98,0,1.52,.58,2.89)
  b.box(c.teal,0,-.96,.12,1.55,.288,2.74)
  b.box(co,0,-1.3,-.06,1.31,.25,2.64)
  for(const s of [-1,1]){
   b.box(co,1.173*s,1,-2.62,1.87,.16,1.33,s*.3)
   b.rod(c.slate,[s*.64,-.7,1],[s*.82,.55,1.57],.051)
   b.rod(c.slate,[s*.64,-.7,-1],[s*.82,.55,-1.57],.051)
   if(detail)for(let j=-2;j<=2;j++)b.box(p,s*.774,-.946,j*.49,.056,.348,.054)
  }
  b.box(co,0,1.6,-2.65,.185,1.92,1.28,0,0,-.34)
 }else{
  // The air tram is slung beneath two lifting cells. Its rail-bound cousins
  // on the lower streets have wheelsets and a permanent guideway.
  for(const side of [-1,1]){
   b.ball(p,1.1*side,1.54,0,.61,.59,2.9,10)
   b.ball(co,1.1*side,1.67,0,.625,.494,2.94,10)
   for(const z of [-1.31,1.31])b.rod(n,[.62*side,.43,z],[1.1*side,1.37,z],.058)
   b.box(co,1.55*side,1.85,-2.28,1.04,.115,.81,side*.21)
  }
  b.box(c.teal,0,-.392,0,1.79,.42,4.38)
  b.box(p,0,.166,0,1.69,.723,4.27)
  b.box(co,0,.626,0,1.91,.31,4.48)
  for(const s of [-1,1]){
   b.box(c.gold,1.35*s,.129,0,.37,.18,4.73)
   b.ball(co,1.35*s,.169,2.23,.21,.28,.47,8)
   for(let i=0;i<5;i++)b.box(c.marine,.843*s,.179,i*.77-1.54,.12,.43,.54)
  }
  b.box(c.marine,0,.164,2.16,1.41,.474,.055)
  b.box(c.sun,0,-.55,0,1.45,.51,1.39)
  b.box(co,0,-.551,0,.18,.52,1.41)
 }
 if(detail){
  b.ball(0xfff4a4,0,.03,kind===1?2.99:2.24,.152,.157,.19,7)
  b.ball(c.red,0,kind===1?2.12:1.24,-1.75,.12,.12,.12,7)
 }
 return b.mesh(null).geometry
}
export function airways(parent,material,grid){
 const services=connections(grid),root=new T.Group(),models=[],markers=[]
 root.name='定期便と町の航路';parent.add(root)
 const colors=[c.coral,c.gold,c.teal,c.blue,0xd65499,0x655ac5]
 const P=[],tint=[],scratch=V(),tangent=V(),d=new T.Object3D()
 const near=services.map(()=>({p:V(),v:V()}))
 for(let k=0;k<6;k++){
  const geo=aircraft(k%3,colors[k],true)
  const m=new T.InstancedMesh(geo,material,services.length)
  m.name=['翼の郵便機','小さな旅客船','空の路面電車'][k%3]
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;models.push(m);root.add(m)
 }
 // Distant craft are coloured specks. Proper fuselages with wings and
 // cargo pods replace them before they are large enough to resolve.
 for(const s of services){
  const start=s.curve.getPoint(.05)
  const col=new T.Color(s.color).lerp(new T.Color(0x65bedb),.49)
  for(let j=1;j<=17;j++){
   s.curve.getPoint(.05+.9*j/17,scratch)
   P.push(start.x,start.y,start.z,scratch.x,scratch.y,scratch.z)
   tint.push(col.r,col.g,col.b,col.r,col.g,col.b)
   start.copy(scratch)
  }
  markers.push(...new T.Color(colors[s.key%6]).toArray())
 }
 const line=new T.BufferGeometry()
 line.setAttribute('position',new T.Float32BufferAttribute(P,3))
 line.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 const threads=new T.LineSegments(line,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.185}))
 threads.name='街から街へ流れる風';root.add(threads)
 const trail=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(3*services.length),3)
 attr.setUsage(T.DynamicDrawUsage)
 trail.setAttribute('position',attr);trail.setAttribute('color',new T.Float32BufferAttribute(markers,3))
 const dots=new T.Points(trail,new T.PointsMaterial({vertexColors:true,size:3.1,transparent:true,opacity:.9,depthWrite:false}))
 dots.frustumCulled=false;dots.name='遠くを飛ぶ定期便';root.add(dots)
 const size=new T.Vector3(),N=V(0,0,1),axis=new T.Quaternion()
 const decks=[]
 for(const s of services){
  for(const [o,f] of [[s.a,0],[s.b,1]]){
   if(!decks[o.id])decks[o.id]=[]
   decks[o.id].push({s,reverse:f===1,to:f?s.a:s.b})
  }
 }
 const dashboard=(id,t)=>decks[id].map(({s,reverse,to})=>{
  const {returning,waiting,eta}=serviceAt(s,t,scratch,tangent)
  return {id:s.key,to,here:returning===reverse,waiting,eta:Math.ceil(eta),mode:s.key%3}
 })
 function tick(t,cam,lite){
  const pos=cam.position
  for(const m of models)m.count=0
  for(const s of services){
   const i=s.key,{p,v}=near[i],info=serviceAt(s,t,p,v)
   const dis=pos.distanceToSquared(p),plane=models[i%6]
   if(dis<(lite?290**2:485**2)){
    const q=info.f
    const z=clamp(.38+min(q,1-q)*1.42,.34,.93)
    const scale=(.55+.53*min(1,min(s.a.s,s.b.s)*2.5))*z
    if(dis<(.87*scale)**2){attr.setXYZ(i,0,-9000,0);continue}
    d.position.copy(p);d.quaternion.setFromUnitVectors(N,v)
    d.quaternion.multiply(axis.setFromAxisAngle(N,.092*sin(t*1.78+i)))
    size.setScalar(scale);d.scale.copy(size);d.updateMatrix()
    plane.setMatrixAt(plane.count++,d.matrix)
    attr.setXYZ(i,0,-9000,0)
   }else attr.setXYZ(i,p.x,p.y,p.z)
  }
  attr.needsUpdate=true
  for(const m of models){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true}
  threads.visible=!lite&&pos.y>14
 }
 return {tick,services,dashboard,near}
}

