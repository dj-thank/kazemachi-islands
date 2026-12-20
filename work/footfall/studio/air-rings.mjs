import * as T from 'three'
import {V,airPose,clamp,arc,mix,soften} from './airchart.mjs'
import {Yard,swatch as c} from './dockyard.mjs'
const {cos,sin,hypot,atan2,min,max,PI:pi,exp,abs}=Math
// A short arcing run on the open side of each town, pitched above the
// quay. Gates are 3D planes. A near miss outside the hoop never scores.
export function airCourse(site,from){
 const s=site.s,hub=site.id<0,id=site.id+1
 const local=site.local(from),angle=atan2(local.x,local.z+(hub?0:9))
 const step=(id%2===0?1:-1)*(hub?.19:.56+.015*(id%6))
 const positions=[]
 for(let k=-1;k<=7;k++){
  const i=k+1,a=angle+i*step
  const r=hub?348+7*sin(1.38*i):59+4*cos(1.19*i+id*.59)
  const y=hub?79+8*cos(.85*i):33+(id%4)+4.5*sin(i*.95+id*.133)
  positions.push(site.place(V(sin(a)*r,y,cos(a)*r-(hub?0:9))))
 }
 const start=positions[0],marks=positions.slice(1,8).map((centre,i)=>{
  const dir=positions[i+2].clone().sub(positions[i]).normalize()
  return {centre,dir,radius:(hub?10:6.8)*s,zone:site.id,index:i}
 })
 const pose=airPose(marks[0].centre.clone().sub(start))
 const to={site,eye:start,...pose,key:'course'}
 const reach=local.clone();reach.y+=hub?28:16
 if(hub&&hypot(local.x,local.z)>256&&hypot(local.x,local.z)<282&&local.y<12){
  reach.x=249*sin(angle);reach.z=249*cos(angle);reach.y=9
 }
 const a=site.place(reach),b=a.clone().lerp(start,.5)
 b.y=max(a.y,start.y)+6*s
 const curve=new T.CatmullRomCurve3([from.clone(),a,b,start],false,'centripetal')
 const path={to,duration:clamp(1.5+Math.sqrt(curve.getLength()/s)*.173,2.66,4.52),sample:t=>curve.getPointAt(soften(t))}
 return {site,start,marks,pose,path}
}
const q=V(),u=V()
export function crossRing(g,p,v){
 const a=q.subVectors(p,g.centre).dot(g.dir),b=u.subVectors(v,g.centre).dot(g.dir)
 if(a*b>0||abs(a-b)<1e-8)return false
 const t=a/(a-b)
 return q.lerp(u,t).lengthSq()<g.radius*g.radius
}
export function ringRun(plan){
 const r={...plan,index:0,seconds:0,assisted:true,ready:false,finished:false,held:0}
 function aim(nav,dt,override=false){
  if(!r.ready||r.finished||!r.assisted)return
  if(override)r.held=.6
  if(r.held>0){r.held-=dt;return}
  const goal=r.marks[r.index],v=nav.options
  const target=q.copy(goal.centre).sub(v.position)
  // Predict momentum so that a fast bank enters the centre of the hoop.
  const dist=target.length()
  if(dist<goal.radius*1.12)target.addScaledVector(goal.dir,goal.radius*.68)
  else if(dist<4*goal.radius)target.addScaledVector(v.velocity,-min(.079,dist/(nav.speed||1)*.14))
  const a=airPose(target),ease=1-exp(-7.5*dt)
  v.yaw=arc(v.yaw+arc(a.yaw-v.yaw)*ease);v.pitch=mix(v.pitch,clamp(a.pitch,-1.4,1.4),ease)
 }
 function step(dt,a,b){
  if(!r.ready||r.finished)return false
  if(r.index>0)r.seconds+=dt
  if(!crossRing(r.marks[r.index],a,b))return false
  r.index++
  if(r.index===r.marks.length)r.finished=true
  return true
 }
 return {r,aim,step}
}
const gateCache=new Map()
function hoop(style,mat){
 if(!gateCache.has(style)){
  const b=new Yard(),a=style===0?0xff8b18:style===1?0x00bdaf:0x05818f
  b.tor(c.milk,0,0,-.019,1,.086,true,56,7)
  b.tor(a,0,0,.035,1,.072,true,56,7)
  b.tor(a,0,0,-.044,1,.066,true,56,7)
  b.tor(c.sun,0,0,0,.903,.017,true,48,5)
  for(let i=0;i<16;i++){
   const t=pi*i/8
   b.in(sin(t),cos(t),0,0,u=>{
    u.box(i%2?c.milk:c.sun,0,.03,0,.078,.172,.206)
    if(i%4===0){
     for(const side of [-1,1])u.rod(a,[0,.13,0],[.18*side,.3,0],.046)
     u.ball(c.milk,0,.31,0,.076,.074,.08,8)
    }
   },-t)
  }
  gateCache.set(style,b.mesh(mat).geometry)
 }
 return new T.Mesh(gateCache.get(style),mat)
}
export function ringTrack(root,mat,plan){
 const N=V(0,0,1),track=new T.Group()
 root.add(track)
 const list=plan.marks.map((g,i)=>{
  const helper=new T.Group();helper.position.copy(g.centre);helper.quaternion.setFromUnitVectors(N,g.dir);helper.scale.setScalar(g.radius)
  const outer=hoop(1,mat),target=hoop(0,mat)
  helper.add(outer,target);track.add(helper)
  return {helper,outer,target}
 })
 const sparks=new T.Object3D(),dots=[]
 const geom=new T.IcosahedronGeometry(1,0)
 const ink=new T.MeshBasicMaterial({color:0xffc233})
 for(let i=0;i<18;i++){
  const star=new T.Mesh(geom,ink)
  dots.push(star);sparks.add(star)
 }
 track.add(sparks);sparks.visible=false
 let prev=0,burst=-1
 function update(t,cam,options){
  const st=options.ring
  track.visible=!!st
  if(!st)return
  const {index}=st
  for(const [i,v] of list.entries()){
   v.helper.visible=i>=index&&i<=index+2
   v.outer.visible=i!==index;v.target.visible=i===index
   v.target.rotation.z=t*.64
   v.outer.rotation.z=t*.25
  }
  if(index>prev){burst=t;prev=index}
  const age=t-burst
  sparks.visible=burst>=0&&age<.69
  if(!sparks.visible)return
  const g=plan.marks[index-1]
  sparks.position.copy(g.centre);sparks.quaternion.copy(list[index-1].helper.quaternion)
  for(let i=0;i<dots.length;i++){
   const a=i*2.39996+age*.34,r=g.radius*(.92+age*(.7+i%4*.33))
   dots[i].position.set(sin(a)*r,cos(a)*r,(i%3-1)*age*g.radius*.8)
   dots[i].scale.setScalar(g.radius*.112*(1-age/.69))
  }
 }
 return {update,dispose(){root.remove(track);geom.dispose();ink.dispose()}}
}
