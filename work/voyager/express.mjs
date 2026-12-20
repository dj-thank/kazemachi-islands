import * as T from 'three'
import {Yard} from '../footfall/studio/dockyard.mjs'
import {stockFrames} from '../footfall/studio/rolling-stock.mjs'
import {service} from '../footfall/studio/railway.mjs'
import {V,group,shell,skin,mesh} from './stationery.mjs'
import {words,rect,texture,asano,hoop,disc,wings,sans,roman,serif} from './press.mjs'
const {PI:pi,abs,sin,cos}=Math
const ivory=0xfff4d9,brass=0xf2ab38,dark=0x123044,ladder=0x2a5860,rose=0xc23b24
function build(scene,key){
 const root=group(scene)
 const green=key===420?0x008879:0xe86b20,cream=key===420?0x09aaa7:0xffb926
 const dest=key===420?'環状駅':'波音の果樹園'
 const sign=texture(640,144,(g,w,h)=>{
 rect(g,0,0,w,h,'#102934')
 words(g,dest,320,70,79,sans,'#ffdea0',750,12)
 })
 const label=texture(896,160,(g,w,h)=>{
 rect(g,0,0,w,h,key===420?'#005457':'#aa3a20')
 rect(g,3,3,w-6,h-6,'#ffe69a',27);rect(g,7,7,w-14,h-14,key===420?'#005457':'#aa3a20',24)
 wings(g,108,80,1.04,'#ffd679')
 words(g,'S O R A I R O',510,84,68,roman,'#fff2c6',600,5)
 })
 const crest=texture(384,384,(g,w,h)=>{
 disc(g,192,192,192,'#e69d29');disc(g,192,192,174,'#fff3cc')
 hoop(g,192,192,154,'#067e78',6)
 asano(g,192,192,119,'#087a73')
 })
 const cars=[]
 for(let j=0;j<2;j++){
 const carriage=group(root),car=group(carriage);car.rotation.y=j*pi;cars.push(carriage)
 carriage.matrixAutoUpdate=false
 const b=new Yard(),shine=new Yard()
 shell(car,green,[2.654,.713,4.102],[0,.805,0],.163)
 shell(car,ivory,[2.642,1.723,4.065],[0,1.895,0],.149)
 shell(car,ladder,[2.692,.193,4.136],[0,2.735,0],.082)
 shell(car,green,[2.738,.234,4.114],[0,2.855,0],.111)
 shell(car,0x63a0a4,[1.788,.164,2.119],[0,3.021,.167],.058)
 shell(car,dark,[2.257,.244,3.777],[0,.477,0],.055)
 shell(car,ivory,[2.678,.123,4.136],[0,1.092,0],.051)
 shell(car,brass,[2.666,.05,4.127],[0,.996,0],.025)
 shell(car,brass,[2.745,.048,4.154],[0,2.781,0],.022)
 shell(car,ladder,[2.685,.094,4.122],[0,1.268,0],.044)
 for(let z=-4;z<=4;z++)b.box(0xd1e6e3,0,3.106,z*.19+.164,1.535,.024,.061)
 for(const s of [-1,1]){
  for(let k of [-1,1]){
   b.cyl(dark,s*.828,.419,k*1.175,.214,.214,.181,20,0,pi*.5)
   b.cyl(0x86a9ad,s*.926,.419,k*1.175,.123,.123,.035,16,0,pi*.5)
   b.box(brass,s*1.304,1.91,k*1.786,.094,1.457,.056)
  }
  for(let k=-1;k<=1;k++){
   const z=k*1.199
   shell(car,ladder,[.064,1.118,1.077],[s*1.308,1.899,z],.072)
   shell(car,0x144659,[.065,.947,.945],[s*1.341,1.928,z],.045)
   b.box(0x658fa2,s*1.377,2.261,z,.014,.26,.923)
   b.box(0xb4d3d6,s*1.382,2.109,z,.017,.024,.946)
   b.box(0x88acbc,s*1.378,1.786,z-.31,.016,.568,.062,.013,0,-.26)
   b.box(0x578a97,s*1.378,1.786,z-.19,.016,.613,.039,.013,0,-.26)
   b.box(brass,s*1.376,1.338,z,.036,.063,1.01)
   if((k+j+(s>0?1:0))%2===0){
    const c=[0xe88637,0x69cca5,0xf3c06b,0xdd7c95,0x298aa9][k+1+j+(s>0?0:1)]
    b.ball(c,s*1.392,1.747,z+.113,.012,.218,.217,18)
    b.ball(0x075769,s*1.396,1.48,z+.115,.014,.066,.184,12)
    for(let t of [-1,1])b.ball(dark,s*1.407,1.741,z+.118+t*.092,.009,.031,.027,10)
    b.ball(0xe76656,s*1.41,1.93,z+.112,.013,.051,.204,14)
   }
  }
  const plate=skin(car,label,1.739,.31,[s*1.331,.779,0],.14)
  plate.rotation.y=pi/2*s
  shell(car,dark,[1.181,1.167,.09],[s*.595,1.876,-2.02],.076)
  shell(car,0x074b63,[1.06,1.041,.126],[s*.595,1.878,-2.026],.061)
  b.box(0x407e92,s*.595,2.23,-2.092,1.03,.305,.015)
  b.box(0x28596e,s*.595,1.506,-2.092,1.039,.264,.016)
  b.rod(0xc6def3,[s*.695-.193,1.448,-2.117],[s*.695+.15,2.31,-2.117],.042)
  b.rod(0x78a6ad,[s*.695-.311,1.448,-2.112],[s*.695+.021,2.31,-2.112],.021)
  b.rod(dark,[s*.678,1.25,-2.145],[s*.318,1.889,-2.145],.023,9)
  b.rod(dark,[s*.251,1.704,-2.147],[s*.487,2.062,-2.147],.03,9)
  b.cyl(dark,.879*s,.828,-2.026,.198,.198,.18,28,0,0,pi*.5)
  b.cyl(brass,.879*s,.828,-2.125,.159,.159,.061,28,0,0,pi*.5)
  shine.ball(j?0xff7234:0xfff69a,.879*s,.828,-2.168,.121,.121,.047,18)
  b.box(brass,s*.484,.793,-2.055,.427,.051,.032)
  b.box(brass,s*.405,.695,-2.055,.261,.024,.032)
  b.cyl(0x405151,s*.784,.498,-2.054,.083,.083,.169,16,0,0,pi*.5)
  b.box(dark,s*.387,1.905,2.038,.611,1.033,.106)
 }
 const plate=skin(car,sign,1.048,.236,[0,2.523,-2.128],.63);plate.rotation.y=pi
 shell(car,dark,[1.191,.308,.145],[0,2.523,-2.05],.059)
 const crestM=skin(car,crest,.584,.584,[0,.846,-2.099],.21,true)
 crestM.rotation.y=pi;crestM.material.alphaTest=.3
 b.box(0x173653,0,1.887,2.067,1.016,1.694,.129)
 b.box(0x36516d,0,.463,2.061,.42,.156,.259)
 b.box(cream,0,.582,-2.043,1.437,.052,.028)
 shell(car,dark,[1.623,.117,.161],[0,.464,-2.086],.036)
 car.add(b.mesh(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:26,specular:0x343631}),'そらいろ線・展望車'))
 car.add(shine.mesh(new T.MeshBasicMaterial({vertexColors:true})))
 }
 return {root,cars}
}
export function train(ctx,r){
 const {field,props:p}=ctx
 const {rail}=r.ex
 if(p.express)for(const t of Object.values(p.express))t.root.visible=false
 if(!rail||rail.kind==='cab'||rail.kind==='walk'&&!r.ex.passing)return
 const key=rail.line,ln=field.rail.lines[key]
 const pool=(p.express??={}),model=pool[key]??=build(r.scene,key)
 model.root.visible=true
 const group=field.viaducts.group
 const m=group.children.find(k=>k.name==='各駅停車 '+(ln.key%4))
 const at=service(ln,r.t),track=field.viaducts.near.get(ln)?.userData.track||ln.samples
 const a=new T.Matrix4(),skip=new T.Matrix4().makeScale(0,0,0)
 stockFrames(ln,track,at.t,at.reverse,(matrix,j,s)=>{
  const car=model.cars[j]
  car.matrix.copy(matrix);car.matrixWorldNeedsUpdate=true
  const pos=V().setFromMatrixPosition(matrix)
  for(let i=0;i<m.count;i++){
   m.getMatrixAt(i,a)
   if(pos.distanceTo(V().setFromMatrixPosition(a))<.025*s){m.setMatrixAt(i,skip);break}
  }
 })
 m.instanceMatrix.needsUpdate=true
}
