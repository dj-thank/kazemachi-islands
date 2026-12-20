import * as T from 'three'
import {colors} from './playboard.mjs'
import {V,soften,clamp,arc,airDirection} from './airchart.mjs'
import {Yard,swatch as c} from './dockyard.mjs'
const {cos,sin,PI:pi,min,max,abs}=Math
// A little mail swallow and a local charter. These sit in world space,
// bank in a turn, and can be seen moving relative to the islands below.
const archive=new Map()
function piece(key,mat,paint){
 if(!archive.has(key)){
  const b=new Yard();paint(b);archive.set(key,b.mesh(mat).geometry)
 }
 return new T.Mesh(archive.get(key),mat)
}
function swallow(index,material){
 const birds=new T.Group(),wings=[]
 const tone=parseInt(colors[index].slice(1),16)
 const body=piece('bird'+index,material,b=>{
  b.ball(tone,0,0,.011,.213,.222,.314,17)
  b.ball(c.milk,0,-.058,.107,.202,.182,.226,17)
  b.ball(tone,0,.134,.192,.238,.239,.236,17)
  b.ball(c.milk,0,.091,.246,.226,.18,.206,17)
  b.ball(c.gold,0,.096,.455,.091,.049,.112,9)
  b.ball(c.sun,0,.113,.457,.088,.031,.115,9)
  b.cyl(c.red,0,.003,.125,.228,.204,.079,15)
  b.ball(c.sun,0,-.038,.345,.038,.04,.031,8)
  for(const side of [-1,1]){
   b.ball(c.deep,side*.137,.132,.401,.037,.049,.031,9)
   b.ball(c.milk,side*.128,.153,.427,.011,.013,.012,6)
   b.ball(c.coral,.161*side,.057,.373,.036,.014,.023,7)
   b.ball(tone,side*.063,.328,.152,.044,.108,.057,8)
   b.in(.086*side,.054,-.326,-side*.29,k=>k.ball(tone,0,0,0,.082,.045,.245,10))
   b.ball(c.gold,side*.081,-.206,.031,.06,.039,.078,7)
  }
  b.box(c.milk,0,.118,-.217,.233,.14,.132)
  b.box(c.red,0,.118,-.29,.044,.143,.017)
  b.box(c.red,0,.131,-.289,.218,.028,.019)
 })
 birds.add(body)
 for(const s of [-1,1]){
  const m=piece('wing'+index+':'+s,material,b=>{
   b.ball(tone,s*.165,.03,0,.228,.062,.154,13)
   for(let j=0;j<3;j++){
    b.in(s*(.295-.04*j),.049,-.098*j,-s*.35,q=>q.ball(j===0?c.milk:tone,0,0,0,.198,.044,.062,10))
   }
  })
  m.position.set(s*.142,.06,0);wings.push({s,m});birds.add(m)
 }
 return {index,birds,wings}
}
function taxiModel(material){
 const craft=new T.Group(),rotors=[]
 craft.name='風待ち航空・臨時便'
 craft.add(piece('fjord',material,b=>{
  b.ball(c.milk,0,-1.34,-2.09,1.08,.689,1.91,28)
  b.ball(c.coral,0,-1.19,-2.78,.748,.492,1.4,20)
  b.ball(c.sun,0,-1.17,-3.85,.42,.37,.54,15)
  b.tor(c.teal,0,-1.14,-1.61,.875,.092,true,38,8)
  b.tor(c.deep,0,-1.14,-1.55,.88,.063,true,38,8)
  b.box(c.teal,0,-.88,-1.55,1.47,.22,.134)
  for(const s of [-1,1]){
   b.in(s*2.4,-.987,-2.11,s*.108,h=>{
    h.box(c.milk,0,0,0,3.32,.163,1.111)
    h.box(c.teal,0,.016,-.4,3.32,.165,.222)
    h.box(c.coral,s*1.33,.02,0,.44,.211,1.141)
    h.box(c.sun,s*1.04,.034,0,.091,.195,1.151)
    h.box(c.coral,s*1.625,.26,0,.106,.686,1.13,0,s*.17)
    h.ball(c.sun,s*1.695,.618,-.29,.089,.068,.083,8)
   },s*.109)
   b.ball(c.red,s*1.691,-.907,-2.57,.288,.303,.836,13)
   b.ball(c.sun,s*1.691,-.907,-3.314,.185,.189,.327,11)
   b.rod(c.teal,[s*.82,-.937,-1.108],[s*1.996,-.894,-2.367],.051)
  }
 }))
 for(const s of [-1,1]){
  const fan=piece('turbine',material,b=>{
   for(let i=0;i<3;i++){
    b.in(0,0,0,0,h=>{h.ball(c.deep,0,.39,0,.065,.354,.032,9);h.ball(c.sun,0,.708,0,.064,.087,.036,6)},i*pi*2/3)
   }
  })
  fan.position.set(s*1.691,-.907,-3.249);rotors.push(fan);craft.add(fan)
 }
 return {craft,rotors}
}
export function companions(root,mat){
 const carrier=new T.Group(),taxi=taxiModel(mat)
 carrier.add(taxi.craft);root.add(carrier)
 const right=V(),ahead=V(),v=V(),pos=V(),unit=V(),offset=V()
 let pet=null,yaw=0,previous=null,last=-1,visit=0
 function update(t,cam,options,s,closest){
  const n=options.book?.bird,flight=options.flight,o=flight?.options
  const booked=flight?.progress?.cab,dt=last<0?0:clamp(t-last,0,.1)
  last=t
  taxi.craft.visible=!!booked
  const a=o?.yaw??-cam.rotation.y,tilt=o?.pitch??cam.rotation.x
  const unitSize=flight?Math.max(.18,min(1,flight.proximity.score<163?closest.near.s:1)):s
  const angle=Math.tan(cam.fov*pi/360)
  if(booked){
   const vel=flight.speed>2?o.velocity:null
   const heading=vel?Math.atan2(vel.x,-vel.z):a
   if(!previous)yaw=a
   const delta=arc(heading-yaw)
   yaw+=delta*(1-Math.exp(-dt*3.5))
   taxi.craft.position.copy(cam.position)
   taxi.craft.rotation.set(tilt,-a,clamp(-delta*.076,-.225,.225),'YXZ')
   const scale=Math.max(unitSize,.26,cam.near*2.9)
   taxi.craft.scale.setScalar(scale)
   taxi.craft.position.add(offset.set(0,-.35,-.08).applyQuaternion(taxi.craft.quaternion).multiplyScalar(scale))
   for(const [i,r] of taxi.rotors.entries())r.rotation.z=(i?1:-1)*(t*19.4)
  }
  previous=booked
  if(!Number.isInteger(n)){
   if(pet)pet.birds.visible=false
   return
  }
  if(pet?.index!==n){
   if(pet)carrier.remove(pet.birds)
   pet=swallow(n,mat);carrier.add(pet.birds);visit=0
  }
  const {birds,wings}=pet
  birds.visible=!options.ring
  if(!birds.visible)return
  const speed=flight?min(1,flight.speed/26):0
  const size=max(unitSize,cam.near*2.1)
  const x=(.47+.056*sin(t*1.5))*min(.98,cam.aspect)*angle
  const y=booked?.072:-.21+.083*sin(t*2.73)
  const d=2.65+.15*sin(t*1.33)+.66*speed
  unit.set(x,y*angle,-1).applyQuaternion(cam.quaternion)
  pos.copy(cam.position).addScaledVector(unit,d*size)
  if(!visit||!dt||v.distanceTo(pos)>size*1.5)v.copy(pos)
  else v.lerp(pos,1-Math.exp(-dt*(6+Math.min(65,(flight?.speed||0)/size))))
  visit++
  birds.position.copy(v)
  const look=atanView(v,cam.position),peek=soften((cos(.76*t)-.23)/.6)
  birds.rotation.set(-.097+.089*sin(t*2.48),-a+pi+arc(look+a-pi)*peek+.169*sin(t*1.67),sin(t*2.13)*.128,'YXZ')
  birds.scale.setScalar(size*(cam.aspect<.88?.485:.623)*min(1,angle*1.52))
  for(const {s,m} of wings)m.rotation.z=s*(.206+.67*sin(t*(flight?15:18)))
 }
 return {update}
}
const atanView=(v,camera)=>Math.atan2(camera.x-v.x,camera.z-v.z)
