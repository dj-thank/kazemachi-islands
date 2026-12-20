import * as T from 'three'
import {object,swatch as p,polar,C,S,tau,V,ribbon} from './dockyard.mjs'
import {addItem} from './port-neighbours.mjs'
import {QUAY} from './post-office.mjs'
import {phrases} from './phrasebook.mjs'
const $=id=>document.getElementById(id),a=.302,r=342,h=23.84
export const quayFoot=polar(r,h,a)
const world=(x,y,z)=>V(...quayFoot).add(V(C(a)*x+S(a)*z,y,-S(a)*x+C(a)*z))
export function plazaDeck(root,mat){
 const deck=new T.Group()
 deck.position.set(...quayFoot);deck.rotation.y=a
 deck.name='交流広場';root.add(deck)
 object(deck,mat,'交流広場の水庭',b=>{
  b.lathe(p.milk,[[1,-6.4],[4,-5.7],[9.4,-3.8],[13.2,-1.9],[14,-.46],[13.88,-.1],[0,-.1]],84)
  b.cyl(0xd3fffa,0,-.12,0,13.8,13.7,.2,82)
  b.cyl(0x43dfdb,0,-.048,0,8.97,9,.094,76)
  b.ring(0x83f1dc,8.13,.015,.045,84,5)
  for(const [radius,color] of [[8.86,p.milk],[9.27,p.gold],[11,p.milk],[13.9,p.gold],[13.74,p.teal]])b.ring(color,radius,-.033,.095,96)
  b.band(p.teal,13.91,-.699,.33,.59,88)
  for(let i=0;i<18;i++){
   const u=i*tau/18
   b.band(ribbon[(i+4)%12],13.98,-.617,.21,.231,5,u+.025,u+.311)
   b.at(10.09,0,u,()=>{
    b.cyl(p.milk,0,-.012,0,.475,.45,.02,24)
    b.cyl(ribbon[(i+4)%12],0,.004,0,.27,.26,.022,16)
   })
  }
  for(let side of [-1,1]){
   b.in(side*9.85,0,-5.14,0,()=>{
    b.cyl(p.teal,0,.29,0,.34,.54,.59,16)
    b.rod(p.gold,[0,.29,0],[0,6.81,0],.082)
    b.ball(p.sun,0,6.88,0,.217)
    const primary=side===1?0xef5363:0x088399
    b.sheet(primary,12,3,(u,v)=>[u*3.14*side,6.43-v*2.14-.59*u+.183*S(u*6.25),S(u*6.3)*.55])
    b.sheet(0xffd05e,12,1,(u,v)=>[u*3.14*side,4.15-v*.21-.59*u+.183*S(u*6.25),S(u*6.3)*.55])
   })
   for(let j=0;j<4;j++)b.at(12.28,0,side*(1.39+j*.222),()=>{
    b.cyl(p.milk,0,.27,0,.65,.54,.59,16)
    b.band(p.gold,.631,.445,.08,.125,16)
    b.ball(ribbon[(j+5+(side>0?4:0))%12],0,.625,0,.6,.4,.6,12)
   })
  }
  for(let i=0;i<5;i++){
   const v=3+2.5*i
   b.ring(0xa3fcf0,3.8+i*.067,-.024,.033,64,4)
   b.at(11.95,0,v,()=>b.cyl(0x95e6e4,0,.001,0,.194,.187,.02,12))
  }
 })
 // The small station cantilevers out of the upper passenger gallery.
 object(deck,mat,'交流広場の連絡橋',b=>{
  for(const side of [-1,1]){
   b.path(p.teal,[[0,-3,-4],[side*3,-5,-15],[side*4,-16,-28],[side*6,-34,-45]],.65,24)
   b.path(p.milk,[[0,-3,-4],[side*3,-4,-15],[side*4,-15,-28],[side*6,-33,-45]],.82,24)
  }
  for(let i=0;i<35;i++){
   const f=i/35
   b.box(i%4?p.milk:p.mist,0,-.25-f*f*34,-13.44-f*33,5.24,.24+f*1.97,1)
  }
 })
 return deck
}
// A private, labelled guide is only shown when nobody else is at the plaza.
// Camera composition is based on the usable part of the screen next to chat.
export function rendezvous({port,lib,cam,social,invalidate}){
 const frame=$('speakerLayer'),deck=port.deck,actors=new Map(),guide={id:'@guide',name:'港の案内係',avatar:24,guide:true}
 const sample=[42,30,31,32,34,1,28,17]
 const practice=$('tryLanguage')
 let phase=0,active=false,layout=null
 function actor(p){
  const group=new T.Group()
  group.name='広場の訪問者';deck.add(group)
  const shadow=new T.Mesh(new T.CircleGeometry(.75,26),new T.MeshBasicMaterial({transparent:true,color:0x145c91,opacity:.204,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
  shadow.rotation.x=-Math.PI*.5;shadow.position.y=.016;shadow.scale.set(1.03,.59,.7)
  group.add(shadow)
  const label=document.createElement('div'),name=document.createElement('bdi'),arrow=document.createElement('bdi'),raw=document.createElement('bdi')
  label.className='speaker';name.className='speakerName';arrow.className='words';raw.className='dialect'
  label.append(arrow,raw,name);frame.append(label)
  const it={group,shadow,actor:null,id:p.id,index:-1,label,name,arrow,raw}
  actors.set(p.id,it);return it
 }
 function remove(v){
  deck.remove(v.group);v.shadow.geometry.dispose();v.shadow.material.dispose();v.label.remove();actors.delete(v.id)
 }
 const here=()=>[social.myself,...[...social.peers.values()].filter(p=>p.d===QUAY)].sort((a,b)=>a.id.localeCompare(b.id))
 function faceRow(locals,visible){
  if(locals.length<=visible)return locals
  const latest=p=>p.id===social.myself.id?Infinity:social.bubbles.get(p.id)?.expires||0
  const queue=locals.slice().sort((a,b)=>latest(b)-latest(a))
  return [...queue.slice(0,visible).sort((a,b)=>a.id.localeCompare(b.id)),...queue.slice(visible)]
 }
 const pin=V()
 function update(t){
  if(!active)return
  const now=Date.now()
  for(const [id,b] of social.bubbles)if(b.expires<=now)social.bubbles.delete(id)
  const locals=here(),myId=social.myself.id
  const width=layout.w,H=layout.h,use2=width<530
  const visible=Math.min(Math.max(2,locals.length),use2?4:6)
  const list=locals.length===1?[social.myself,guide]:faceRow(locals,visible)
  for(const v of actors.values())if(!list.some(p=>v.id===p.id))remove(v)
  const n=list.length
  frame.dataset.crowd=visible>2?'yes':'no'
  frame.dataset.tight=H<330?'yes':'no'
  const mood=social.mail.language()
  const key=sample[phase%sample.length]
  const showGuide=locals.length===1
  practice.hidden=!showGuide
  for(let i=0;i<n;i++){
   const p=list[i],it=actors.get(p.id)||actor(p),me=p.id===myId
   if(it.index!==p.avatar){
    if(it.actor)it.group.remove(it.actor)
    it.actor=addItem(it.group,port.material,lib,'r_'+String(p.avatar+1).padStart(2,'0'),0,.03,0,1.875)
    it.index=p.avatar;it.offset=0
    const box=new T.Box3().setFromObject(it.actor,true)
    it.h=box.max.y-box.min.y
   }
   const pos=i<visible?(i-(visible-1)*.5)/Math.max(1,visible-1):0
   const back=i-visible,row=Math.floor(back/12)
   const angle=(back%12-5.5)*.23
   const x=i<visible?pos*(visible===2?4.28:visible===3?6.8:visible===4?8.69:10.81):S(angle)*(8.1+row*1.28)
   const z=i<visible?.5-1.8*Math.abs(pos):-3.86-row*1.54+.3*S(i*3.4)
   const latest=social.bubbles.get(p.id),talking=latest?.expires>now
   const jump=talking?.155:.034
   it.group.position.set(x,0,z)
   it.actor.position.y+=- (it.offset||0)
   it.offset=(1+S(2.7*t+i*4.12))*jump
   it.actor.position.y+=it.offset
   const yaw=-Math.sign(x)*Math.min(.62,Math.abs(x)*.146)+.048*S(1.37*t+i)
   it.group.rotation.y=yaw
   it.actor.rotation.z=(talking?.055:.017)*S(t*2.91+i)
   const speaking=p.guide&&!social.mail.quiet||talking
   const text=p.guide?phrases[key][mood==='off'?'en':mood]:talking?latest.text:''
   it.label.hidden=i>=visible
   if(it.label.hidden)continue
   const extra=p.guide&&mood!=='off'&&!social.mail.quiet?phrases[key][mood==='en'?'ja':'en']:''
   const label=p.guide?'案内係 · NPC':me?'自分 · '+p.name:p.name
   if(it.name.textContent!==label)it.name.textContent=label
   if(it.arrow.textContent!==text)it.arrow.textContent=text
   if(it.raw.textContent!==extra)it.raw.textContent=extra
   it.arrow.hidden=!speaking;it.raw.hidden=!extra
   it.label.dataset.who=p.guide?'guide':me?'own':'visitor'
   it.label.dataset.speech=speaking?'yes':'no'
   it.label.dataset.method=p.guide?(mood==='off'?'original':'phrase'):talking?latest.method:''
   pin.copy(world(x,it.h+.16+it.offset,z)).project(cam)
   const cell=(width-6)/visible,boxW=Math.min(speaking?(visible===2&&width>650?290:226):169,cell-4)
   it.label.style.width=boxW.toFixed(1)+'px'
   const sx=T.MathUtils.clamp(layout.x+(pin.x+1)*innerWidth*.5,cell*i+3+boxW*.5+1,cell*(i+1)+3-boxW*.5-1)
   const base=H<330?visible>=3?130:158:use2?147:175
   const sy=Math.min(H*.66,Math.max(speaking?base:92,(1-pin.y)*innerHeight*.5-2))
   it.label.style.transform='translate3d('+sx.toFixed(1)+'px,'+sy.toFixed(1)+'px,0) translate(-50%,-100%)'
  }
 }
 function resize(){
  if(!active)return
  const rect=$('social').getBoundingClientRect()
  const panel=!$('social').hidden
  const bottom=panel&&rect.width>=innerWidth*.78
  const w=panel&&!bottom?Math.max(164,rect.left):innerWidth
  const hh=bottom?rect.top:innerHeight
  const count=Math.min(w<530?4:6,here().length),dist=Math.max(7.1,Math.min(10.9,(count>2?10.22:7.79)))
  const factor=count<=2?1:count===3?1.12:1.33
  const ratio=w/hh,half=Math.max(.397*factor,.475*factor/ratio)
  const f=2*Math.atan(half*innerHeight/hh)*180/Math.PI
  cam.clearViewOffset()
  cam.position.copy(world(0,2.96,dist))
  cam.lookAt(world(0,1.56+(bottom?hh<330?.92:.52:hh<405?.6:.09),0))
  cam.fov=f;cam.near=.05
  cam.setViewOffset(innerWidth,innerHeight,(innerWidth-w)/2,(innerHeight-hh)/2,innerWidth,innerHeight)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  layout={x:0,w,h:hh}
  invalidate()
 }
 practice.onclick=()=>{phase++;invalidate()}
 const observer=new ResizeObserver(()=>{if(active)resize()})
 observer.observe($('social'))
 return {get active(){return active},resize,update,
  enter(){active=true;frame.hidden=false;resize()},
  exit(){active=false;for(const v of actors.values())remove(v);frame.hidden=true;practice.hidden=true;cam.clearViewOffset()}
 }
}
