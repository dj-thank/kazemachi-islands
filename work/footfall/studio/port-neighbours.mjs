import * as T from 'three'
import {loop} from './estuary.mjs'
import {pack,catalog} from './world.mjs'
import {craftBook} from './craft.mjs'
import {sculptures,towerId} from './monuments.mjs'
import {object,swatch as p,ribbon,tau,pi,C,S,polar,rng} from './dockyard.mjs'
const {milk,china,shade,slate,deep,marine,teal,aqua,mist,gold,sun,coral,red,blue}=p
const map=new Map([...catalog,...craftBook,...sculptures].map(q=>[q.id,q]))
export function previewSet(){
 const cache={}
 return new Proxy(cache,{get:(target,id)=>target[id]??(target[id]=pack(map.get(id)))})
}
export function addItem(root,material,lib,key,x,y,z,span,yaw=0,ground=true){
 const mesh=lib[key].clone(),box=mesh.geometry.boundingBox,d=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3())
 const s=span/Math.max(d.x,d.y,d.z)
 c.y=ground?box.min.y:c.y
 c.multiplyScalar(s).applyAxisAngle(new T.Vector3(0,1,0),yaw)
 mesh.position.set(x-c.x,y-c.y,z-c.z)
 mesh.rotation.y=yaw;mesh.scale.setScalar(s);mesh.material=material;root.add(mesh)
 return mesh
}
export function settlements(root,material,world,lib){
 const rnd=rng(23232),marks=[]
 const ranges=new Map()
 const batch=object(root,material,'空港に面した五十の街',b=>{
 for(const city of world){
 const {x,y,z,r,id}=city
 const c=ribbon[(id*7+8)%12],d=ribbon[(id*7+10)%12],style=id%5
 const local=b=>{ 
 b.lathe(milk,[[.5,-.58],[.65,-.52],[.84,-.36],[.96,-.22],[1,-.1],[1,-.018],[.96,0],[.47,0]],40)
 b.cyl(china,0,-.17,0,.95,.9,.26,36)
 b.band(c,1.012,-.135,.092,.086,44)
 b.band(gold,.865,-.342,.081,.051,44)
 b.cyl(teal,0,-.534,0,.667,.42,.13,30)
 b.cyl(milk,0,-.644,0,.48,.19,.12,22)
 b.cyl(d,0,-.724,0,.201,.13,.06,18)
 b.cyl(milk,0,.066,0,.515,.606,.146,32)
 b.band(c,.537,.145,.068,.044,32)
 for(let k=0;k<14;k++){
 const a=k*tau/14,v=.704+.067*rnd(),s=.088+rnd()*.056
 if(C(a)>.48)continue
 b.at(v,0,a,()=>{
 const h=.07+.32*rnd()
 if(style===1||style===2){
 b.cyl(china,0,h/2,0,s*.9,s,h,10)
 b.ball(k%3===1?d:c,0,h,0,s*1.06,.42*s,s*1.06,8)
 }else{
 b.box(k%3?milk:shade,0,h/2,0,s*1.54,h,s*1.36)
 b.cyl(k%2?c:d,0,h+.057,0,.02,s*1.39,.133,4,pi/4)
 }
 b.box(teal,0,h*.64,s*.94,s*.66,h*.42,.024)
 })
 }
 for(let side of [-1,1]){
 b.rod(c,[.5*side,0,.42],[.5*side,.438,.42],.016)
 b.ball(gold,.5*side,.445,.42,.04,.052,.04,8)
 }
 if(style===0||style===3){
 b.ring(c,1.21,-.018,.032,44,5)
 for(let j=0;j<6;j++)b.rod(china,polar(.81,-.14,j*pi/3),polar(1.23,-.018,j*pi/3),.025)
 }
 for(let k=0;k<2+id%4;k++){
 const a=k*2.41+id*1.89,R=1.42+rnd()*.61,t=-.38+rnd()*.63
 b.at(R,t,a,()=>{
 b.cyl(china,0,0,0,.235,.112,.13,12)
 b.cyl(k%2?c:d,0,.093,0,.13,.21,.081,12)
 b.ball(milk,0,.137,0,.145,.098,.145,8)
 b.box(shade,0,0,-(R-1)/2,.049,.041,R-.82)
 })
 }
 }
 const rot=Math.atan2(-x,-z),start=b.idx.length
 b.in(x,y,z,rot,local,0,0,r)
 ranges.set(id,[start,b.idx.length])
 const hero=({0:'rose',1:'p_hall',2:'p_bloom0',5:'p_pavilion'})[id]||towerId(id)
 const yaw=Math.atan2(218-x,695-z)*.5+rot*.5
 let h=addItem(root,material,lib,hero,x,y+r*.189,z,r*(id===1?1.67:1.21),id<10?Math.atan2(218-x,695-z):rot)
 h.userData.skyCity=id;marks.push(h)
 if(id===0||id===2){
 const ring=addItem(root,material,lib,id===0?'spire':'p_bed0',x,y+.124*r,z,.79*r,yaw)
 h.position.y+=.391*r;ring.userData.skyCity=id
 }
 }
 })
 batch.userData.districtRanges=ranges
 return marks
}
// The 450 distant districts are deliberately small. Their centres remain
// addressable and navigation uses the original district number everywhere.
export function distant(){
 const world=[],rand=rng(493)
 const groups=75
 for(let k=0;k<groups;k++){
 const a=k*2.3999632
 let r=820+rand()*830
 // Leave the departure viewpoint clear, including a narrow portrait screen.
 if(C(a-.304)>.944)r=Math.max(r,1260)
 const x=S(a)*r,z=C(a)*r,y=(rand()-.47)*r*.586
 for(let j=0;j<6;j++){
 const d=j===0?0:81+rand()*31
 const q=tau*j/5+rand()*.266
 const a0={id:world.length+50,x:x+d*S(q),y:y+(rand()-.5)*d*.46,z:z+d*C(q),r:j===0?22+rand()*9:6+rand()*8}
 const rail=loop(Math.atan2(a0.x,a0.z),1)
 if(Math.hypot(a0.x-rail.x,a0.z-rail.z)<2.35*a0.r+12&&Math.abs(a0.y-rail.y)<1.75*a0.r+13)
  a0.y=rail.y+(a0.y<rail.y?-1:1)*(a0.r*2.27+24)
 // Keep six addresses per cluster, separated enough for a close approach.
 for(let step=0;step<16;step++){
  const cut=Math.hypot(a0.x-rail.x,a0.z-rail.z)<2.35*a0.r+12&&Math.abs(a0.y-rail.y)<1.75*a0.r+13
  if(!cut&&!world.some(o=>Math.hypot(a0.x-o.x,a0.y-o.y,a0.z-o.z)<2.4*(o.r+a0.r)+9))break
  a0.y=y+(step%2?-1:1)*(62+Math.floor(step/2)*57)
 }
 world.push(a0)
 }
 }
 return world
}
export function suburbs(root,mat,far){
 const rand=rng(2721)
 const ranges=new Map()
 const batch=object(root,mat,'雲の集落・四百五十地区',b=>{
 for(let {id,x,y,z,r}of far){
 const start=b.idx.length
 const c=ribbon[(id/6|0)%12]
 b.cyl(china,x,y-r*.24,z,r,r*.44,.5*r,9)
 b.cyl(c,x,y,z,r*.84,r*.98,.184*r,9)
 b.cyl(milk,x,y+r*.15,z,r*.4,r*.83,r*.33,9)
 if(id%6===2){
 b.cyl(milk,x,y+.51*r,z,r*.254,r*.342,.81*r,9)
 b.cyl(c,x,y+.99*r,z,r*.054,r*.43,r*.56,9)
 for(let j=0;j<5;j++){
 const a=j*2.41,h=rand()*.51*r
 b.cyl(j%2?c:china,x+S(a)*r*.54,y+r*.2+h*.54,z+C(a)*r*.54,.14*r,.195*r,h+.04*r,6)
 }
 }
 ranges.set(id,[start,b.idx.length])
 }
 })
 batch.userData.districtRanges=ranges
}