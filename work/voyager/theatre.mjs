import * as T from 'three'
import {group,skin,mesh,V} from './stationery.mjs'
import {lily,fox} from './cast.mjs'
import {ramp,cl} from './set.mjs'
import {Yard,rng} from '../footfall/studio/dockyard.mjs'
import {texture,asano,words,disc,hoop,ink,rect,wheat,plot,wings,roman,nameArc} from './press.mjs'
import {skyshow} from './stars.mjs'
const {PI:pi,sin,cos,max,min,exp,hypot,floor}=Math,twopi=pi*2
const cream=0xffead4,gold=0xffbd48,teal=0x00777e,navy=0x19294b
function vinyl(){
 return texture(1600,1600,(g,w,h)=>{
  disc(g,800,800,798,'#1d5868')
  for(let i=0;i<15;i++)hoop(g,800,800,488+i*19,'#236676',2.2)
  hoop(g,800,800,775,'#edb340',7)
  hoop(g,800,800,647,'#f4bc54',3)
  disc(g,800,800,552,'#317985');hoop(g,800,800,541,'#ffba4c',3)
  disc(g,800,800,333,'#ffe4aa');asano(g,800,800,292,'#138695')
  for(let i=0;i<72;i++){
   let a=i*twopi/72
   const x=800+sin(a)*694,y=800-cos(a)*694
   plot(g,x,y,1,a,()=>{
    rect(g,-9,-28,18,56,i%3===0?'#ed8554':'#f8e5a6',5)
   })
   if(!(i%6))disc(g,800+sin(a)*598,800-cos(a)*598,15,'#d7f7ed')
  }
  for(let i=0;i<4;i++)plot(g,800,800,1,i*pi/2,()=>{
   nameArc(g,'KAZEMACHI',0,0,438,-.56,.56,42,roman,wheat)
   disc(g,311,-311,16,'#ffc642')
  })
 })
}
function stageCar(scene){
 const host=group(scene),set=group(host,0,1.554,4),b=new Yard(),c=new Yard()
 host.name='風待ち・灯のアンサンブル'
 // The deck, not the world origin, carries the full weight of the performers.
 b.cyl(navy,0,.103,0,3.012,3.129,.206,96)
 b.cyl(teal,0,.199,0,2.941,3.107,.159,96)
 b.cyl(0xfff1bf,0,.275,0,2.965,2.976,.071,96)
 b.ring(gold,2.927,.308,.039,132)
 c.ring(0xffcb49,3.08,.18,.018,128)
 const top=skin(set,vinyl(),5.817,5.817,[0,.316,0],.273,true)
 top.material.alphaTest=.41;top.rotation.x=-pi*.5
 const lights=[]
 for(let i=0;i<48;i++){
  const a=(i+.5)*pi/24
  const point=[3.078*sin(a),.109,3.078*cos(a)]
  b.at(3.073,.108,a,()=>{
   b.cyl(navy,0,0,0,.087,.087,.118,15,0,0,pi/2)
   b.tor(gold,0,0,.059,.067,.011,true,14,6)
  })
  lights.push({x:3.137*sin(a),y:.109,z:3.137*cos(a)})
 }
 const d=new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.144})
 set.add(b.mesh(d,'音盤の花道'),c.mesh(new T.MeshBasicMaterial({vertexColors:true})))
 const bulbs=new T.InstancedMesh(new T.SphereGeometry(.064,10,7),new T.MeshBasicMaterial(),lights.length)
 const helper=new T.Object3D(),col=new T.Color()
 for(let i=0;i<lights.length;i++){const {x,y,z}=lights[i];helper.position.set(x,y,z);helper.updateMatrix();bulbs.setMatrixAt(i,helper.matrix)}
 set.add(bulbs)
 const cast=group(set,0,.317,0)
 const a=lily(cast),f=fox(cast)
 a.root.scale.setScalar(1.221);f.root.scale.setScalar(1.221)
 a.root.position.set(-.89,0,.18);f.root.position.set(.872,0,.033)
 const lamps=[]
 for(const [c,x,y,z] of [[0xffe5bd,-1.717,4.798,1.93],[0xbef0ff,3.022,3.11,-1.45],[0xff8f53,-1.016,3.82,-2.65]]){
  const lamp=new T.PointLight(c,1,3,1.81)
  lamp.position.set(x,y,z);cast.add(lamp);lamps.push(lamp)
 }
 const fx=skyshow(host)
 const noteMass=group(set)
 const position=[]
 const random=rng(902)
 for(let i=0;i<42;i++){
  const note=new Yard()
  note.ball(0xffffef,0,.031,0,.142,.107,.036,16)
  note.rod(0xffe669,[.102,.046,.0],[.102,.584,0],.023)
  note.path(0xffcb4f,[[.102,.555,0],[.244,.502,0],[.297,.429,0],[.249,.347,0]],.031,8,5)
  const m=note.mesh(new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
  noteMass.add(m)
  position.push({m,a:random()*twopi,h:random(),f:.75+.32*random(),r:4.4+random()*1.8})
 }
 const performerMemo=new WeakMap()
 return {host,update(ctx,r,c,view){
 const {site,s}=r
 host.scale.setScalar(s);host.position.copy(site.centre);host.rotation.y=site.rot
 const {name:n,at:t,bars}=c
 const tt=max(0,bars),beat=tt*pi/.36
 const note=r.opts.performance||{left:.38,right:.24,bass:.26,pitch:.47}
 const play=ramp(115.136,115.371,t)*(1-ramp(149.13,149.84,t))
 const sway=sin(t*1.73)
 for(let i=0;i<lights.length;i++){
  const phase=(i%4)*pi*.5,bright=max(0,cos(beat*.5+i*.265))**5
  col.setHex([0xff8746,0x61fff6,0xffdf58,0xf98774][(i>>2)%4])
  col.multiplyScalar(.52+bright*.46+play*(.419+1.836*bright)*(.8+note.left))
  bulbs.setColorAt(i,col)
 }
 bulbs.instanceColor.needsUpdate=true
 a.root.rotation.y=.192+.153*sway+.056*sin(beat)*play
 f.root.rotation.y=-.302+.119*cos(t*1.553)+.078*sin(beat*.5+.466)*play
 if(n==='hello'||n==='see')a.root.rotation.y=.13+.095*sway
 a.perform(c,note);f.perform(c,note)
 for(const [j,lamp] of lamps.entries()){
  const amp=[8.268+1.066*play*(.6+note.left),6.4+2.45*note.right,7.3+1.68*note.bass][j]
  lamp.distance=s*7.25;lamp.intensity=amp*s**1.81
 }
 fx.tick(c,r,note)
 noteMass.visible=play>.01
 for(const {m,a,h,f,r:rad} of position){
  const v=(h+t*.179*f)%1,ang=a+tt*.318
  const k=sin(v*pi)**.53*play*(.422+.475*note.left)
  m.scale.setScalar(k);m.position.set(rad*cos(ang)*(1-v*.128),.083+v*7.416+.22*sin(t*2+a),rad*sin(ang)-.448)
  m.rotation.set(.066,ang+.064*sin(t*2.44),.262*sin(t*2.113+a)+.148)
 }
 for(const [i,m] of view.local.children.entries()){
  if(!m.name.startsWith('r_'))continue
  if(!performerMemo.has(m)){
   // Two soloists stay on stage. Their seats are taken by other residents.
   if(m.name==='r_09'||m.name==='r_22'){
    const alternate=ctx.lib[['r_16','r_21','r_20','r_11','r_10'][i%5]]
    const before=m.geometry.boundingBox.min.y,after=alternate.geometry.boundingBox.min.y
    m.position.y+=(before-after)*m.scale.y
    m.geometry=alternate.geometry
   }
   performerMemo.set(m,{y:m.position.y,r:m.rotation.y,k:m.scale.y,z:m.rotation.z})
  }
  const base=performerMemo.get(m),d=hypot(m.position.x,m.position.z-4)
  if(d>24.42||d<.12)continue
  const step=sin(beat+i*.349)
  m.rotation.y=base.r+.057*play*sin(t*3.72+i)+.029*sin(t*2.55+i*3.188)
  m.scale.y=base.k*(1+play*.038*step+.008*cos(t*3+i)*max(0,1-play))
  // Keep the soles planted while a note travels from seat to seat.
  m.position.y=base.y
 }
 }}
}
export function musicHall(ctx,r){
 const p=ctx.props,c=r.ex.cur
 if(p.theatre)p.theatre.host.visible=false
 if(!c||r.id!==5)return
 const view=ctx.field.get(5)
 if(c.name==='keys'||c.name==='bass'){
  const crew=view.square.squareGroup.children.find(q=>q.isGroup&&q.children.length>=12&&q.children[0]?.isGroup)
  for(let i=0;i<7;i++)crew.children[i].visible=false
  crew.children[9].visible=true
  const bassist=crew.children[11].children[0]
  if(!bassist.userData.grin){
   const mouth=new Yard()
   mouth.path(0x183453,[[-.061,.959,.344],[0,.924,.35],[.061,.959,.344]],.0129,16)
   bassist.add(mouth.mesh(new T.MeshLambertMaterial({vertexColors:true})))
   bassist.userData.grin=true
  }
  return
 }
 view.street.visible=false
 const m=p.theatre??=stageCar(r.scene)
 m.host.visible=true;m.update(ctx,r,c,view)
}
