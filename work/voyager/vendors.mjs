import * as T from 'three'
import {Yard} from '../footfall/studio/dockyard.mjs'
import {V,group,mesh} from './stationery.mjs'
import {ramp,mix} from './set.mjs'
import sounds from './lip.json'
const {sin,cos,PI:pi,abs,max,min,floor,sqrt}=Math
const tea=0x047470,green=0x218951,cream=0xfff7da,leaf=0x289955,honey=0xffb52f
const pink=0xdb4274,ink=0x232740,hair=0x714036
function energy(id,t){
 const spec=sounds[id],f=(t-spec.start)*spec.hz
 return f<0||f>=spec.levels.length-1?0:mix(spec.levels[floor(f)],spec.levels[floor(f)+1],f%1)
}
function flower(b,x,y,z,col,rad){
 b.in(x,y,z,.28,()=>{
  for(let i=0;i<5;i++){
   let a=i*1.25664
   b.in(.069*sin(a),.069*cos(a),0,0,()=>b.ball(col,0,0,0,.037,.064,.026,17),-a)
  }
  b.ball(honey,0,0,.022,.043,.043,.029,16)
 },-.34,-.25,rad)
}
export function merchant(actor,fruit){
 const body=actor.children[0],tone=fruit?0xffda93:0xffbc9e
 const cloth=fruit?tea:pink
 const mat=new T.MeshStandardMaterial({roughness:.545,emissive:0x221b21,vertexColors:true})
 const jacket=new Yard()
 jacket.cyl(cloth,0,.554,0,.25,.316,.46,32)
 jacket.band(cream,.254,.778,.041,.054,32)
 for(let side of [-1,1]){
  jacket.rod(cream,[side*.142,.761,.196],[side*.101,.563,.257],.022,10)
  jacket.ball(honey,side*.103,.643,.247,.022,.022,.022,12)
  const sleeve=new Yard()
  sleeve.cyl(cloth,0,-.098,0,.089,.073,.193,22)
  sleeve.band(cream,.08,-.173,.015,.043,20)
  sleeve.ball(tone,0,-.235,0,.084,.099,.088,22)
  const arm=actor.children[side===1?4:2]
  arm.geometry=sleeve.mesh(mat).geometry;arm.material=mat
 }
 jacket.box(cream,0,.511,.27,.298,.301,.055)
 jacket.ball(cloth,0,.544,.293,.081,.069,.012,21)
 body.geometry=jacket.mesh(mat).geometry;body.material=mat
 const head=group(body,0,.808,0),c=new Yard(),w=.401,h=.387,depth=.368,H=.273
 const surf=(x,y)=>depth*sqrt(max(0,1-(x/w)**2-((y-H)/h)**2))
 c.ball(tone,0,H,0,w,h,depth,51)
 for(const s of [-1,1]){
  c.ball(tone,s*.391,.201,-.019,.065,.082,.067,22)
  c.in(s*.227,.208,surf(.227,.208)+.002,s*.524,()=>c.ball(0xff8d85,0,0,0,.063,.032,.009,20),0,.163)
 }
 if(fruit){
  // A linen cap, a real sprig and two wire rims over the cheeks.
  c.ball(0xfff1b2,0,.516,-.027,.419,.218,.389,35)
  c.band(leaf,.409,.454,.045,.059,42)
  c.band(tea,.41,.433,.05,.022,42)
  c.ball(leaf,.041,.435,.268,.354,.025,.207,37)
  c.ball(honey,.063,.721,-.044,.061,.052,.057,24)
  c.rod(0x753716,[.063,.739,-.044],[.106,.824,-.027],.015)
  c.in(.193,.817,-.023,.12,()=>c.ball(green,0,0,0,.136,.036,.079,23),.219,.013)
  c.rod(0xa5ca3e,[.096,.816,.008],[.273,.846,.022],.0051)
  for(const s of [-1,1]){
   c.in(.154*s,.284,.369,s*.209,()=>{
    c.tor(0x72462b,0,0,0,.119,.0093,true,43,8)
    c.tor(0xffce75,0,0,.004,.12,.0042,true,43,7)
   })
   c.rod(0x774228,[s*.274,.287,.343],[s*.401,.248,-.03],.0088)
  }
  c.path(0x6a452c,[[-.036,.30,.389],[0,.318,.391],[.036,.30,.389]],.009,13,7)
  c.ball(0xffaa70,0,.216,.366,.049,.034,.031,22)
 }else{
  c.ball(hair,0,.388,-.13,.444,.358,.367,38)
  for(let i=-3;i<=3;i++){
   const x=.116*i
   c.ball(hair,x,.531-abs(i)*.019,.221-i*i*.012,.117,.125,.115,23)
  }
  for(const s of [-1,1]){
   c.ball(hair,s*.369,.3,.032,.11,.214,.179,24)
   c.ball(hair,s*.396,.118,-.024,.106,.141,.129,24)
   c.ball(honey,s*.422,.14,.112,.043,.043,.035,23)
  }
  c.ball(hair,-.127,.699,-.114,.159,.161,.17,28)
  flower(c,.296,.515,.216,pink,.903)
  flower(c,.196,.588,.325,cream,.596)
 }
 head.add(c.mesh(mat))
 const blinks=[]
 for(const s of [-1,1]){
  const eyes=new Yard(),g=group(head,.145*s,.29,surf(.145,.29))
  g.rotation.y=s*.309
  eyes.ball(ink,0,0,0,.046,.066,.027,24)
  eyes.ball(0xfff6dc,-.006,.021,.026,.013,.014,.009,16)
  eyes.ball(0x63dbe7,.016,-.028,.021,.006,.007,.004,11)
  g.add(eyes.mesh(mat));blinks.push(g)
 }
 const lip=new Yard()
 lip.path(ink,Array.from({length:17},(_,j)=>{let a=j*pi/16,x=.067*cos(a),y=.159-.041*sin(a);return [x,y,surf(x,y)+.005]}),.009,30,8)
 const smile=lip.mesh(mat);head.add(smile)
 const mouth=group(head,0,.142,surf(0,.142)+.003)
 mouth.rotation.x=.325
 const lips=new Yard()
 lips.ball(0x501d33,0,0,0,.066,.046,.014,26)
 lips.ball(0xff7a81,0,-.022,.008,.045,.017,.009,17)
 mouth.add(lips.mesh(mat))
 actor.userData.performAt=(at,u)=>{
  const speak=energy(fruit?'zone2':'shop',at),a=abs((at+(fruit?.977:2.06))%3.144-1.572)
  head.rotation.set(.016+.06*sin(at*3.184)+speak*.062,fruit?.073*sin(at*3.289)-.186:-.053+.062*cos(at*2.95),.062*sin(at*2.816)+speak*.054)
  for(const h of blinks)h.scale.y=.119+.881*ramp(.019,.085,a)
  mouth.visible=speak>.172;smile.visible=!mouth.visible
  mouth.scale.set(.923-.167*speak,.316+.763*speak,1)
 }
}
