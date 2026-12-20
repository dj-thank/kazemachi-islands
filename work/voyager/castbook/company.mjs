/* Shared film library. Canonical IDs match KazemachiPlan. */
import {T,group,velvet,built,brass,cream,ink,navy,red,teal,gold,milk,wood,lock,pi,tau,S,C,disk,wheel} from '../night/art.mjs'
import {passenger,owl} from '../night/cast.mjs'
import {handcart,nightBloom} from '../night/garden.mjs'
import {fox} from '../cast.mjs'
import {swift} from '../encore/swift.mjs'
import {maestro} from '../encore/maestro.mjs'
import {createWhale} from '../../cetacean/whale.mjs'
import {runner} from '../../footfall/studio/street-life.mjs'
import {residents} from '../../footfall/studio/residents.mjs'
import {merchant} from '../vendors.mjs'
import {towa} from './towa.mjs'
const {sin,cos,max,min}=Math
// Keep the old take intact. Sum adjacent pulse tails across the period boundary instead
// of dropping straight from the end of the previous period to the apex of the next.
export function rollOff(q){
 const r=(q%1+1)%1,gauss=(x,w)=>Math.exp(-(x*x)/w)
 const a=x=>gauss(x,.183**2)+.137*gauss(x-.36,.047)
 return a(r-1)+a(r+1)
}
export {residents,towa,passenger,owl,nightBloom,handcart,swift,createWhale}
export const keys=['florist','towa','mina','traveler','lily','mom','dad','fox','guide','flowers','juice','postal','announcement','swift','whale','penguin']
export const objects=['cart','bloom','wheel']
function staff(p,fruit){
 const q=runner(p,((fruit?467:3)*3+64+40)%12,new T.MeshStandardMaterial({vertexColors:true,roughness:.636})),g=q.root
 g.scale.setScalar(.93);q.shade.visible=false
 merchant(g,fruit)
 const head=q.body.children.at(-1),eyes=head.children.slice(1,3),mouth=head.children.at(-1),grin=head.children.at(-2)
 return {g,head,limbs:q.limbs,act(t,o={}){
  const {say=0,hello=0,step=0,pan=0,tilt=0,pitch=0,smile=0,point=0}=o
  q.step(t,step,hello)
  g.position.y=.002
  const blink=max(smile,Math.exp(-(((t+.31)%3.178-1.723)**2)/.005))
  head.rotation.set(.024+.052*S(t*3.186)+pitch+say*.07,pan+.057*sin(t*3.289),tilt+.062*sin(t*2.816)+say*.034)
  for(const h of eyes)h.scale.y=1-.91*blink
  mouth.visible=say>.102;grin.visible=!mouth.visible;mouth.scale.set(.966-.16*say,.327+.707*say,1)
  q.limbs[0].arm.rotation.x-=1.459*point
  return lock(head,[0,.268,.132])
 }}
}
function unseen(p,post){
 // These are practicals, not invented faces for the two off-screen voices.
 const g=group(p),flap=group(g,0,.823,.237),dial=group(g,0,.57,0)
 if(post){
  built(g,b=>{
   b.box(0xba2825,0,.531,0,.871,1.033,.452)
   b.box(navy,0,.061,0,.959,.122,.536)
   b.box(0xdb2928,0,1.056,0,.963,.061,.54)
   b.cyl(0xe6402e,0,1.18,0,.047,.553,.228,4,pi/4)
   b.rod(wood,[0,1.249,0],[0,1.566,0],.012)
   b.ball(gold,0,1.558,0,.022,.022,.023,14)
   b.sheet(gold,1,1,(a,v)=>[.19*a,1.54-.112*v*(1-a)-.045*a,0])
   b.box(ink,0,.891,.227,.577,.082,.024)
   disk(b,navy,0,.207,.239,.16,.05,42)
   disk(b,cream,0,.207,.269,.134,.029,42)
   wheel(12,a=>b.ball(gold,.111*S(a),.207+.111*C(a),.287,.007,.007,.006,9))
   b.rod(ink,[0,.207,.289],[-.093,.21,.289],.008)
   b.rod(ink,[0,.207,.29],[.013,.149,.29],.008)
  },{},'Postal window • performance proxy')
  built(flap,b=>{
   b.box(milk,0,-.196,0,.666,.365,.032)
   for(let s of [-1,1])b.rod(red,[s*.323,-.021,.023],[0,-.252,.023],.015,9)
  },velvet(),'Envelope')
 }else{
  built(g,b=>{
   b.cyl(navy,0,.071,0,.349,.388,.135,36)
   b.cyl(gold,0,.14,0,.331,.337,.041,41)
   b.cyl(teal,0,.234,0,.213,.315,.176,48)
   b.cyl(navy,0,.509,0,.069,.085,.592,21)
   b.rod(gold,[-.374,.475,0],[.374,.475,0],.023,15)
   for(let s of [-1,1])b.rod(gold,[.368*s,.482,0],[.368*s,.93,0],.03,15)
  },brass,'Public address • performance proxy')
  dial.position.y=.931
  built(dial,b=>{
   disk(b,teal,0,0,0,.357,.364,45)
   b.tor(gold,0,0,.183,.336,.024,true,48)
   disk(b,ink,0,0,.18,.313,.022,48)
   for(let j=-4;j<=4;j++){
    let y=j*.056,r=Math.sqrt(.301**2-y*y)
    b.rod(cream,[-r,y,.208],[r,y,.208],.011,9)
   }
   disk(b,red,0,0,.225,.084,.042,34)
   disk(b,gold,0,0,.254,.043,.012,24)
   for(let s of [-1,1])b.ball(gold,s*.385,0,0,.036,.059,.059,17)
  },brass,'Grille')
 }
 return {g,flap,dial,act(t,o={}){flap.rotation.x=-.23*(o.say||0);dial.rotation.x=-.108-.09*(o.say||0)+S(t*2.69)*.011}}
}
function chorus(p,i){
 const g=group(p),d=residents[i-1].make()
 g.add(d)
 let mouth=null
 if(i===1){
  const baton=group(d,.22,.72,0),face=group(d,0,.87,0),left=group(d,-.22,.72,0)
  for(const m of d.children.slice()){
   if(!m.isMesh)continue
   const {x,y,z}=m.position
   let a=(y>.74&&x>.309&&z<.23)?baton:(y>.74&&x<-.321&&z<.195)?left:y>.831?face:null
   if(a){m.position.sub(a.position);a.add(m)}
  }
  mouth=new T.Mesh(new T.SphereGeometry(1,16,12),new T.MeshStandardMaterial({color:0x69222a}))
  face.add(mouth);mouth.position.set(0,.037,.249);mouth.name='Wind Gate Speaker';mouth.scale.set(.051,.014,.013)
  return {g,d,mouth,face,baton,act(t,o={}){
   const cond=o.hello||o.point||0
   face.rotation.set(-.08+.051*S(t*3.89)+(o.pitch||0),(o.pan||0)+.068*S(t*4.25),.052*S(t*5.61)+(o.tilt||0))
   baton.rotation.z=-.223+.353*S(t*10.18)*cond
   left.rotation.z=.621-.71*cond-.179*S(t*9.65)
   mouth.scale.y=.014+.039*(o.say||0)
  }}
 }
 return {g,d,act(t,o={}){
  g.rotation.set(0,.14*(o.pan||0),0)
 }}
}
// Twelve phases of a night flower. Holes, support frame, handle & printing plates are separate.
export function flipwheel(p){
 const g=group(p),rotor=group(g,0,.648,0)
 built(g,b=>{
  b.box(wood,0,.046,0,.883,.088,.401)
  b.box(gold,0,.096,0,.823,.017,.351)
  for(const s of [-1,1]){
   b.rod(0x744626,[.332*s,.107,-.085],[0,.654,-.088],.034,14)
   b.cyl(teal,.322*s,.125,-.085,.056,.074,.055,24)
  }
  disk(b,bronze,0,.648,-.074,.062,.113,24)
 },{},'Foot')
 built(rotor,b=>{
  b.tor(0xe8ba53,0,0,0,.512,.025,true,97)
  b.tor(0x805021,0,0,-.01,.287,.021,true,64)
  b.tor(0x2b6574,0,0,-.008,.493,.038,true,98)
  wheel(12,(a,i)=>{
   b.in(0,0,0,0,()=>{
    b.rod(gold,[0,.02,0],[0,.316,0],.011,9)
    b.box(ink,0,.391,0,.187,.197,.027)
    b.box(0x274060,0,.391,.016,.169,.178,.008)
    b.rod(0x7cd2c5,[0,.319,.024],[0,.392,.024],.005)
    const k=(1-C(i*pi/11))*.5
    wheel(6,v=>b.in(0,.399,.025,0,()=>b.ball(0x8cdffd,0,.028,0,.012+.008*k,.041,.007,14),pi+(v-pi)*(.097+.898*k)))
    b.ball(gold,0,.399,.039,.011+.008*k,.011+.008*k,.008,16)
    b.ball(gold,0,.499,.013,.009,.009,.01,10)
   },-a)
  })
  disk(b,gold,0,0,0,.078,.118,29);disk(b,red,0,0,.061,.043,.039,27)
  b.rod(gold,[0,0,.086],[.154,.081,.086],.017,9)
  disk(b,wood,.154,.081,.153,.034,.14,21)
 },{roughness:.44,metalness:.141},'Twelve shutters')
 return {g,rotor,act(t,o={}){rotor.rotation.z=-(o.phase??t*.825)*tau}}
}
const bronze=0xa46832
export function company(parent,key,options={}){
 key=key.replace(/^actor\./,'')
 const g=group(parent)
 let a
 if(key==='towa')a=towa(g,options)
 else if(['mina','florist','mom','dad'].includes(key))a=owl(g,({florist:'hare',mom:'pilot'})[key]||key)
 else if(['lily','traveler'].includes(key))a=passenger(g,key==='lily'?'L':'T')
 else if(key==='flowers'||key==='juice')a=staff(g,key==='juice')
 else if(key==='postal'||key==='announcement')a=unseen(g,key==='postal')
 else if(key==='fox'){
  const f=fox(g);a={g:f.root,act(t,o){f.perform({at:118+t,bars:t*1.12},{pitch:.42+.32*S(t*7.31),left:.46+.45*C(t*11),right:.42+.41*S(t*9.93)})}}
 }else if(key==='swift'){
  let f=swift(g);a={...f,g:f.root,act(t,o){f.beat(t,.38+.61*(o.feel||0),1,.4)}}
 }else if(key==='whale'){
  let f=createWhale(g);a={...f,g:f.root,act(t,o){f.tick(t,.46,.3)}}
 }else if(key==='penguin'){
   const f=maestro(g)
   a={...f,act(t,o){f.dance(t*.84,o.pan||0,o.hello||0,S(5*t),0);const y=g.getWorldPosition(new T.Vector3()).y;f.pin(()=>y,0)}}
 }else if(key==='cart'){
  let f=handcart(g);a={...f,act(t,o){f.tick(53+(o.bloom??.617)*1.59,0,0,0,1);for(const e of f.wheels)e.rotation.z=-t*1.34}}
 }else if(key==='bloom'){
  let f=nightBloom(g,0x7cc7ff,2.682);a={...f,g:f.flower,act(t,o){f.tick(t,o.bloom??.8)}}
 }else if(key==='wheel')a=flipwheel(g)
 else if(key==='guide'||/^r_\d\d$/.test(key))a=chorus(g,key==='guide'?1:Number(key.slice(2)))
 else throw Error('No asset '+key)
 if(a.g)a.g.name=a.g.name||key+'.rig'
 if(a.shadow&&options.studio)a.shadow.visible=false
 if(options.studio)g.traverse(m=>{if(m.isMesh&&m.material?.transparent&&m.material?.map&&m.rotation.x< -1.4)m.visible=false})
 g.name=key
 const act=(t,o={})=>{
  g.position.set(o.x??0,o.y??0,o.z??0);g.rotation.y=o.yaw??0
  const point=a.act(t,{...o,say:o.say??0,x:0,y:0,z:0,yaw:0,wave:o.hello??o.wave??0,walk:o.step??o.walk??0})
  if(key==='lily'&&!options.legacy&&(o.play??0)>0){
   for(const {h,bell,j,s}of a.actor.hands){
    const rise=rollOff((t*1.031+.012)/.72+j*.5)*o.play*s
    h.rotation.z+=rise*.868;bell.rotation.z+=rise*.252
   }
  }
  return point
 }
 act(.283)
 return {g,a,act,key}
}
