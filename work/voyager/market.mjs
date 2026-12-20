import {merchant} from './vendors.mjs'
import * as T from 'three'
import {group,mesh,skin,shell,V} from './stationery.mjs'
import {words,texture,disc,hoop,pear,rect,serif,sans,wings,ink,cyan,orange} from './press.mjs'
import {Yard,rng} from '../footfall/studio/dockyard.mjs'
import {ramp} from './set.mjs'
const {sin,cos,abs,PI:pi}=Math
const tea=0x044a51,green=0x108150,cream=0xfff6dd,leaf=0x1e956b,gold=0xffb834
export function ticketHold(root){
 const b=new Yard()
 for(const sign of [-1,1]){
 b.in(.494*sign,-.192,-.044,0,()=>{
 b.ball(0xffefcb,0,-.083,0,.114,.164,.086,28)
 b.ball(cream,.038*sign,.016,-.027,.089,.108,.077,26)
 b.in(-.054*sign,.02,.084,0,()=>b.ball(cream,0,0,0,.057,.119,.067,32),.344*sign)
 b.cyl(tea,.044*sign,-.32,0,.12,.158,.39,24,0,.244*sign)
 b.cyl(gold,.012*sign,-.155,0,.124,.128,.04,28,0,.244*sign)
 },sign*.139)
 }
 root.add(b.mesh(new T.MeshStandardMaterial({vertexColors:true}),'旅人の手袋'))
}
export function secondHand(scene){
 const pivot=group(scene,0,0,0),a=pi/12,s=237.908
 pivot.position.set(s*sin(a)-5.73*cos(a),8.77,s*cos(a)+5.73*sin(a))
 pivot.rotation.y=a
 const b=new Yard()
 b.rod(0xf7432a,[0,-.23,0],[0,.875,0],.0128,9);b.ball(0xf75b21,0,-.188,0,.055,.055,.026,16)
 b.cyl(0xfaa336,0,0,0,.068,.068,.114,19,0,0,pi/2)
 const m=b.mesh(new T.MeshLambertMaterial({vertexColors:true}))
 pivot.add(m);pivot.visible=false
 return {m,pivot}
}
function clearSpace(facade,fruit){
 const geo=facade.geometry,p=geo.attributes.position,removed=geo.index.array
 for(let j=0;j<removed.length;j+=3){
  const k=removed[j],x=p.getX(k),y=p.getY(k),z=p.getZ(k)
  if(abs(abs(x)-5.32)>.59||abs(z-14.22)>1.92||y<1.013||y>1.85)continue
  const a=removed[j+1],b=removed[j+2]
  const avg=(p.getY(a)+p.getY(b)+y)/3
  if(avg>1.0441&&(fruit?(x<0?abs(z-14.22)<.37:abs(z-14.22)<1.011):x>0&&abs(z-14.22)<1.014)){
   removed[j+1]=removed[j+2]=k
  }
 }
 geo.index.needsUpdate=true
}
function makePear(b,x,z,s,y=1.046){
 const r=rng(7342)
 b.in(x,y,z,0,()=>{
  const profile=[[0,0],[.081,0],[.131,.022],[.169,.08],[.179,.134],[.17,.194],[.149,.23],[.103,.292],[.085,.339],[.058,.361],[0,.36]]
  b.lathe(0xf8ba2e,profile,56)
  for(let i=0;i<96;i++){
   const t=pi*r()*2,h=.06+r()*.177,j=profile.findIndex(k=>k[1]>h)
   const [x0,y0]=profile[j-1],[x1,y1]=profile[j],d=x0+(x1-x0)*(h-y0)/(y1-y0)-.0007
   b.ball(0xbd6a21,sin(t)*d,h,cos(t)*d,.0027,.003,.0027,8)
  }
  b.rod(0x824421,[0,.357,0],[.031,.472,.011],.013)
  b.in(.092,.422,-.017,0,()=>b.ball(leaf,0,0,0,.112,.018,.061,18),.345,.086)
  b.rod(0xaacc48,[.029,.405,-.018],[.176,.451,-.013],.0045)
 },0,0,s)
}
function fruitSide(n,i){return n==='welcome'?14.59:i===7?14.783:15.056}
function setupShop(v,fruit){
 const g=v.square.squareGroup,facade=g.getObjectByName('商店街と中央駅')
 clearSpace(facade,fruit)
 const m=new Yard()
 for(const sign of [1,-1]){
  m.box(0x6d4a2f,6.59*sign,.195,14.22,.747,.39,2.42)
  m.box(0xbd8751,6.59*sign,.421,14.22,.759,.068,2.475)
 }
 const a=group(g,5.5,0,14.22);a.rotation.y=-pi/2
 if(fruit){
  const paper=texture(640,340,(g,w,h)=>{
   rect(g,0,0,w,h,'#fffcde');rect(g,9,9,w-18,h-18,cyan);rect(g,17,17,w-34,h-34,'#fff4d7')
   disc(g,137,168,104,'#a9dfcc');pear(g,137,185,.98,-.34)
   words(g,'波音の梨',423,125,73,serif,ink,700,4);words(g,'朝 搾 り',421,233,52,sans,cyan,700,9)
  })
  m.in(.762,1.044,.248,-.145,()=>{
    m.box(0x67351e,0,.131,0,.507,.243,.036)
    m.box(0x53321b,0,.024,0,.529,.048,.167)
  })
  let label=skin(a,paper,.482,.221,[.759,1.179,.268],.17);label.rotation.y=-.145
  pearJuice(a,.054,1.044,.303)
  const b2=new Yard()
  makePear(b2,-.624,.364,.94)
  a.add(b2.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})))
  const tray=group(g,-5.112,0,14.22);tray.rotation.y=pi/2
  const p2=new Yard()
  p2.cyl(0xd86f39,0,1.067,0,.284,.23,.044,32);p2.ring(0xe9ab58,.272,1.094,.021,40)
  makePear(p2,0,-.018,1.29,1.091)
  tray.add(p2.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.437,side:T.DoubleSide}),'梨の実'))
 }else{
  const floral=new Yard()
  floral.in(-.918,1.045,.566,0,()=>{
   floral.box(0xffebc3,0,.194,0,.315,.374,.152)
   floral.box(0xd94977,0,.23,0,.317,.034,.16)
   floral.tor(0x994531,0,.386,0,.089,.019,true,20,6)
  })
  a.add(floral.mesh(new T.MeshLambertMaterial({vertexColors:true})))
 }
 g.add(m.mesh(new T.MeshLambertMaterial({vertexColors:true}),'店主の踏み台'))
 const crew=g.children.find(q=>q.isGroup&&q.children.length>=12&&q.children[0]?.isGroup)
 const people=crew.children.slice(0,12)
 for(let i of [7,8]){
  const actor=people[i]
  if(i===8){merchant(actor,fruit);continue}
  const mouth=new Yard()
  mouth.path(0x104060,[[-.069,.969,.348],[0,.925,.353],[.069,.969,.348]],.014,13)
  actor.children[0].add(mouth.mesh(new T.MeshLambertMaterial({vertexColors:true})))
 }
 return people
}
function breeze(scene,n){
 const count=68,g=new T.SphereGeometry(1,10,6)
 const leaf=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:false,side:T.DoubleSide}),count)
 leaf.frustumCulled=false;scene.add(leaf)
 const r=rng(772+n)
 const config=[]
 for(let i=0;i<count;i++){
  config.push({a:r()*12,b:r()*8,c:r()*4,d:.018+r()*.04})
  leaf.setColorAt(i,new T.Color([0xffd476,0xf8a4bd,0xffced4,0xff6b7d,0xfff4dd][i%5]))
 }
 const dummy=new T.Object3D()
 return {leaf,update(t,position,yaw,s){
  leaf.position.copy(position);leaf.rotation.y=yaw;leaf.scale.setScalar(s);leaf.visible=true
  for(let i=0;i<count;i++){
   const {a,b,c,d}=config[i],f=(a+t*.7)%12
   dummy.scale.set(d,d*.54,d*.146)
   dummy.position.set(f-6,((b+12-t*.454+sin(f*3)*.167)%5+5)%5-1.23,c-1.7)
   dummy.rotation.set(i+t*3.4+c,sin(i+t),i+cos(t*2)+t)
   dummy.updateMatrix();leaf.setMatrixAt(i,dummy.matrix)
  }
  leaf.instanceMatrix.needsUpdate=true
 }}
}
export function market(ctx,r){
 const {props:p}=ctx,{ex,scene,site,t,s,id}=r,c=ex.cur
 if(p.drift)p.drift.leaf.visible=false
 if(p.hand)p.hand.pivot.visible=false
 if(!c)return
 const {name:n,lin:u,at,sec}=c
 if(n==='clock'){
  const {m,pivot}=p.hand??=secondHand(scene)
  pivot.visible=true;m.rotation.z=-2.4-(Math.floor(sec+.21)+ramp(.887,.99,(sec+.21)%1))*pi/30
 }
 if(![2,466].includes(id))return
 const v=ctx.field.get(id),g=v.square.squareGroup
 if(['welcome','shop','juice','pears','avenue'].includes(n)){
  const people=g.userData.stallCast??=setupShop(v,id===466)
  for(let i of [7,8]){
   const actor=people[i]
   actor.position.y=.455;actor.position.x=i===8?6.383:-6.394;actor.position.z=(fruitSide(n,i));actor.scale.setScalar(i===8&&id===466?.941:.914)
   actor.userData.performAt?.(at,u)
   actor.rotation.y=(i===8?-1:1)*pi/2+.076*sin(3*t)
   actor.children[0].rotation.z=.058*sin(t*2.2)
   const arm=actor.children[4]
   arm.rotation.z=.489+1.93*(.64+.36*sin(t*6.66))
   arm.rotation.x=-.27
  }
 }
 if(n==='lantern'){
  const bee=v.local.children[129]
  if(!bee.userData.filmWing){
   const g=bee.geometry=bee.geometry.clone()
   const orig=g.attributes.position.clone(),cl=g.attributes.color,idx=[]
   for(let i=0;i<orig.count;i++)if(cl.getY(i)>.56&&cl.getZ(i)>.52&&orig.getY(i)>-.072&&Math.abs(orig.getX(i))>.116)idx.push(i)
   bee.userData.filmWing={orig,idx}
  }
  const {orig,idx}=bee.userData.filmWing,pos=bee.geometry.attributes.position
  for(const i of idx){
   const side=Math.sign(orig.getX(i)),x=orig.getX(i)-.382*side,y=orig.getY(i)-.242
   const a=side*(.579*sin(51*t)+.184)
   pos.setX(i,.382*side+x*cos(a)-y*sin(a));pos.setY(i,.242+x*sin(a)+y*cos(a))
  }
  pos.needsUpdate=true
  bee.position.set(-3.01+2.24*u,6.882+.277*sin(sec*4.42),-16.534+.355*sin(t*2.3))
  bee.rotation.set(.109*sin(sec*4),.931-u*.65,-.147*sin(sec*5))
 }
 if(n==='fountain'||n==='blossoms'||n==='lantern'||n==='welcome'){
  const pos=n==='welcome'?[3.24,1.421,13.659]:n==='fountain'?[0,1.933,9]:[0,5.25,-15.9]
  const anchor=n==='welcome'?V(g.position.x+pos[0],g.position.y+pos[1],g.position.z+pos[2]):V(...pos)
  const drift=p.drift??=breeze(scene,id)
  drift.update(t,site.place(anchor),site.rot,s)
 }
}

// The physical prop is used again at Windvane Pier the following evening.
export function pearJuice(a,x,y,z){
  const cup=group(a,x,y,z)
  cup.name='朝搾り'
  const b=new Yard()
  b.lathe(0xf6b540,[[0,0],[.156,0],[.177,.043],[.207,.429],[.19,.486],[0,.486]],48)
  b.band(0x096963,.19,.134,.017,.032,52)
  b.band(cream,.168,.028,.079,.045,52)
  b.band(cream,.203,.23,.039,.187,52)
  b.band(0xfff7e4,.214,.488,.028,.054,52)
  for(let k=0;k<8;k++){
   const a=k*2.4
   b.box(k%2?0xffdc8e:0xffe69a,.122*cos(a),.495,.112*sin(a),.083,.078,.083,a,.129)
  }
  const A=[-.051,.458,-.084],B=[-.213,.756,-.078]
  b.rod(cream,A,B,.018,12)
  for(let i=0;i<6;i++){
   b.rod(0xf24836,V(...A).lerp(V(...B),(i+.06)/6).toArray(),V(...A).lerp(V(...B),(i+.47)/6).toArray(),.0189,12)
  }
  b.in(.119,.567,-.056,0,()=>b.ball(green,0,0,0,.115,.023,.048,14),.85,.092)
  b.rod(0xbada77,[.067,.521,-.051],[.169,.625,-.049],.0035)
  cup.add(b.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.375,side:T.DoubleSide}),'果汁と氷'))
  const sticker=texture(384,420,(g,w,h)=>{disc(g,192,210,186,cyan);disc(g,192,210,168,'#fff8db');pear(g,192,224,1.36,-.166)})
  const labelPatch=skin(cup,sticker,.194,.216,[0,.23,0],.189,true)
  const patch=labelPatch.geometry=new T.PlaneGeometry(.194,.216,32,12)
  const xy=patch.attributes.position
  for(let i=0;i<xy.count;i++){
   const a=xy.getX(i)/.2048
   xy.setX(i,.2048*sin(a));xy.setZ(i,.2048*cos(a))
  }
  patch.computeVertexNormals();xy.needsUpdate=true
  return cup
}
