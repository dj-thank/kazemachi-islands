import * as T from 'three'
import {Yard,rng} from '../footfall/studio/dockyard.mjs'
import {swallow} from './tmp/swallow.mjs'
import {V,mesh,group,paper,skin,shell} from './stationery.mjs'
import {words,texture,asano,disc,rect,wings,ink,cyan,orange,serif,sans,roman} from './press.mjs'
import {ramp,mix} from './set.mjs'
const {sin,cos,PI:pi,max,min}=Math
export function mount(cam,obj,px,py,depth,size,rz=0,rx=0,ry=0){
 const a=2*depth*Math.tan(cam.fov*pi/360)
 obj.position.copy(V(a*cam.aspect*px,a*py,-depth).applyQuaternion(cam.quaternion).add(cam.position))
 obj.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')))
 obj.scale.setScalar(size)
}
function mailRight(scene){
 const post=group(scene)
 const red=0xd3281b,brown=0x9d351e,brass=0xffb33f,cream=0xfff5db,blue=0x123c54
 const b=new Yard()
 post.name='灯台の郵便受け'
 b.lathe(blue,[[.02,.007],[.379,.008],[.41,.03],[.408,.071],[.327,.13],[.27,.13],[.225,.186],[.183,.279],[.172,.739],[.364,.858],[.392,.91],[0,.92]],48)
 b.band(brass,.33,.131,.064,.046,56)
 b.band(brass,.202,.639,.04,.074,40)
 b.cyl(brown,0,.797,0,.47,.237,.14,32)
 shell(post,red,[1.056,1.111,.793],[0,1.29,0],.128)
 shell(post,0xa92517,[1.112,.109,.838],[0,.84,0],.054)
 shell(post,brass,[1.134,.048,.846],[0,.902,0],.021)
 shell(post,brown,[1.171,.081,.88],[0,1.787,0],.037)
 shell(post,0xf1432e,[1.236,.128,.907],[0,1.861,0],.069)
 b.cyl(brass,0,1.967,0,.114,.134,.095,20);b.ball(brass,0,2.026,0,.092,.096,.092,17)
 shell(post,brass,[.914,.216,.085],[0,1.425,.389],.037)
 shell(post,0x182938,[.863,.156,.052],[0,1.433,.428],.027)
 shell(post,0xf36d26,[.97,.039,.157],[0,1.536,.428],.021)
 for(let s of [-1,1]){
  b.cyl(brass,s*.447,1.046,.388,.038,.038,.053,12,0,0,pi*.5)
  b.cyl(brass,.563*s,1.603,0,.073,.073,.128,18,0,pi/2)
 }
 const destination=texture(928,292,(g,w,h)=>{
  rect(g,0,0,w,h,'#d28525',35);rect(g,11,11,w-22,h-22,'#fff9e0',26)
  words(g,'彼方の水灯台',w/2,111,105,serif,ink,700,11)
  words(g,'5 0 0     •     L I G H T H O U S E',w/2,222,38,roman,cyan,700,3)
 })
 skin(post,destination,.818,.253,[0,1.119,.399],.32,true)
 const emblem=texture(850,159,(g,w,h)=>{
  wings(g,425,81,3.394,'#fff5d2')
  for(const i of [-1,1])disc(g,425+308*i,80,16,'#ffd983')
 })
 skin(post,emblem,.756,.151,[0,1.657,.408],.36,true)
 const flag=group(post,.58,1.609,0)
 shell(flag,brass,[.068,.63,.06],[0,.307,0],.029)
 shell(flag,0x9e3c19,[.399,.34,.053],[.151,.612,0],.029)
 shell(flag,0x006978,[.389,.33,.063],[.151,.612,0],.027)
 const check=texture(300,236,(g,w,h)=>{
  g.beginPath();g.moveTo(78,122);g.lineTo(133,167);g.lineTo(223,62);g.strokeStyle='#fff9e0';g.lineWidth=31;g.stroke()
 })
 skin(flag,check,.377,.315,[.148,.612,.037],.34,true)
 post.add(b.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.178,side:T.DoubleSide})))
 const letter=paper(post,'beacon',.725,0,1.436,1.041,0,true,.22).body
 const hand=group(post)
 const mitt=new Yard()
 mitt.in(.327,-.187,.138,0,()=>{
  mitt.ball(0xfff1ca,-.269,.092,-.039,.135,.133,.091,27)
  mitt.ball(0xfff5d8,-.342,.165,-.021,.077,.13,.081,22)
  mitt.cyl(0x0e6c6a,0,-.29,.21,.116,.174,1.119,24,0,.646,-.526)
  mitt.cyl(0xf6b527,-.179,-.017,.002,.139,.152,.074,24,0,.646,-.526)
  mitt.ball(0xf2ddbe,-.329,.149,-.158,.152,.079,.066,22)
 },-.42)
 hand.add(mitt.mesh(new T.MeshLambertMaterial({vertexColors:true})))
 const conf=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffcd47}),36)
 conf.frustumCulled=false;post.add(conf);const dummy=new T.Object3D()
 return {post,letter,flag,animate(t){
 const x=ramp(.14,1.054,t),raise=ramp(.82,1.242,t)
 letter.position.z=1.668-1.522*x
 letter.position.y=1.439-.131*(1-x)
 letter.position.x=.216*(1-ramp(.02,.62,t))
 letter.rotation.x=.772*(1-ramp(.224,.792,t));letter.rotation.y=-.27*(1-ramp(.07,.645,t))
 hand.position.copy(letter.position).add(V(.203,-.025,.217).applyQuaternion(letter.quaternion))
 const away=ramp(.62,1.16,t)
 hand.position.add(V(.87,-.754,.896).multiplyScalar(away));hand.visible=away<.999
 letter.visible=x<.997
 flag.rotation.z=-pi*.526*(1-raise)+.183*sin((t-1.244)*18)*Math.exp(-6*max(0,t-1.244))*raise
 for(let j=0;j<36;j++){
  const a=j*2.398,r=max(0,t-1.044-(j%4)*.032),l=.43+r*(.97+(j%7)*.15)
  const s=max(0,1-r*1.6)*min(1,r*9)*(.021+.0034*(j%8))
  dummy.position.set(.328+sin(a)*l,1.873+(.6+cos(a))*l-r*r*3.421,.198+.436*(1+sin(a*7)))
  dummy.scale.set(.52*s,1.3*s,.66*s)
  dummy.rotation.set(j,r*6,j+r*3.71);dummy.updateMatrix()
  conf.setMatrixAt(j,dummy.matrix)
 }
 conf.instanceMatrix.needsUpdate=true
 }}
}
function birds(scene){
 const group=new T.Group(),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.473,side:T.DoubleSide})
 const bird=swallow(3,mat)
 scene.add(group);group.add(bird.birds)
 const note=paper(bird.birds,'beacon',.347,0,.166,-.174,0,true,.195).body
 note.rotation.x=.338
 const tubes=[],b=new Yard()
 for(let side of [-1,1])b.rod(0xbf6824,[side*.127,.186,-.235],[side*.181,.022,-.025],.017)
 group.add(b.mesh(mat,'つばめの鞄'))
 const spark=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffbb2a}),33)
 const dummy=new T.Object3D()
 spark.frustumCulled=false;scene.add(spark)
 for(let side of [-1,1]){
  const count=50,geo=new T.PlaneGeometry(1,1,1,count-1)
  const material=new T.MeshBasicMaterial({color:side===1?0xfbb845:0xfffcec,side:T.DoubleSide,transparent:true,opacity:.62,depthWrite:false})
  const object=mesh(scene,geo,material);object.frustumCulled=false
  tubes.push({side,count,geo,object})
 }
 return {group,spark,tubes,bird,update(r,c){
 const {name:n,sec:t,lin:u,at}=c,cam=r.cam
 const chase=n==='wing',time=n==='high'?at-78.5666:n==='gust'?at-78.5666:t
 const track=(tt)=>{
  const age=chase?tt/2.4:tt/8.1
  let x,y,z,sc,rz,ry
  if(chase){
   x=-.234+.443*age-.058*sin(tt*2.82);y=-.027+.088*sin(tt*3.27)
   z=12.4+7.58*(age-.394)**2+4.5*age
   sc=7.28;rz=.284*sin(tt*2.52);ry=1.21-.358*sin(tt*2.4)+1.436*ramp(1,2.4,tt)
  }else{
   x=.642-.848*ramp(-.733,1.817,tt)+.354*ramp(2.33,6.96,tt)+.519*ramp(6.722,8.3,tt)
   y=.188-.246*ramp(-.633,2.316,tt)+.092*sin(tt*2.61)+.124*ramp(5.1,8.1,tt)
   z=2.3+9.226*ramp(.46,4.11,tt)+7.482*ramp(5.1,8.1,tt)
   sc=.91+.91*ramp(1,4.1,tt)
   rz=.227*sin(tt*2.18+.413);ry=-1.776-1.753*ramp(.26,2.89,tt)-.689*ramp(3,7.2,tt)
  }
  return {x,y,z,sc,rz,ry}
 }
 const {x,y,z,sc,rz,ry}=track(time)
 mount(cam,group,x,y,z,sc,rz,.091*cos(3.533*time),ry)
 for(const {s,m} of bird.wings)m.rotation.z=s*(.219+.69*sin(at*16.43))
 const lift=chase?.017:.009
 for(let j=0;j<33;j++){
  const q=(.113*j+ttNoise(j)+at*1.318)%1
  const a=track(time-q*.812)
  const s=lift*(1-q)*(.347+.634*Math.abs(sin(j*7)))
  const dx=(.044+q*.076)*cos(j*371)*q,dy=(.064+.089*q)*sin(j*47.5)*q
  mount(cam,dummy,a.x+dx,a.y+dy-.032*q,z*(1+q*.2),s*z*(.72+.79*sin(at*4+j)**2),q*4,j*.2)
  dummy.scale.x*=.48;dummy.updateMatrix();spark.setMatrixAt(j,dummy.matrix)
 }
 spark.instanceMatrix.needsUpdate=true
 for(const o of tubes){
  const attr=o.geo.attributes.position
  for(let k=0;k<o.count;k++){
   const q=k/(o.count-1),a=track(time-q*.644)
   const edge=V(.43*o.side,.12+q*.044,-.006).multiplyScalar(sc).applyQuaternion(group.quaternion).add(group.position)
   for(let j=0;j<2;j++){
    const p=V((a.x-x)*cam.aspect*2,(a.y-y)*2+(j-.5)*.0042*(1-q),-q*.026).multiplyScalar(z).applyQuaternion(cam.quaternion).add(edge)
    attr.setXYZ(2*k+j,p.x,p.y,p.z)
   }
  }
  attr.needsUpdate=true
 }
 }}
}
function ttNoise(j){return Math.abs(.249*sin(j*144.917))}
export function airWorks(ctx,r){
 const {props:p}=ctx,{ex,site,scene}=r,c=ex.cur
 if(p.fly){
  p.fly.group.visible=p.fly.spark.visible=false
  for(const t of p.fly.tubes)t.object.visible=false
 }
 if(p.post)p.post.post.visible=false
 if(!c)return
 const n=c.name
 if(['gust','leap','high','wing'].includes(n)){
  const f=p.fly??=birds(scene)
  f.group.visible=f.spark.visible=true
  for(const t of f.tubes)t.object.visible=n==='wing'||n==='leap'
  f.update(r,c)
 }
 if(n==='post'){
  const m=p.post??=mailRight(scene)
  const x=-.64,z=28.58,floor=ctx.field.level(site.id).ground(x,z,-3)??-3
  m.post.visible=true;m.post.position.copy(site.place(V(x,floor,z)));m.post.scale.setScalar(site.s)
  m.post.rotation.y=site.rot
  m.animate(c.sec)
 }
}
