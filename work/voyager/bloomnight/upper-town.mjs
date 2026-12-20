import {T,Yard,PI,S,C,tau,grp,draw,mat,tint,glow,V} from './primitives.mjs'
import {distantGarden} from './offshore-gardens.mjs'
import {flightOfLetters} from './lantern-moths.mjs'
import {mayFair} from './may-fair.mjs'
import {blueWorkshop} from './the-return-bloom.mjs'
import {starfall} from '../night/town.mjs'
import {courier} from '../night/airmail.mjs'
import {island} from '../night/satellites.mjs'
import {gardens} from './borough-layout.mjs'
const memory=new Map(),profiles=new Map()
const clamp=x=>Math.min(1,Math.max(0,x))
const flag=x=>{x=clamp(x);return x*x*(3-2*x)}
const turn=(t,a,b)=>flag((t-a)/(b-a))
function* mounting(town){
 const q=gardens[town],g=new T.Group()
 g.position.set(q.x,q.y,q.z);g.scale.setScalar(q.k);g.rotation.y=q.angle
 const night=town===24,ornament=night?starfall(g,{atlas:true,small:false,passengers:false}):island(g,town===467,false)
 yield
 const workshop=town===23?(yield* blueWorkshop(g)):null
 yield
 const fair=night?null:mayFair(g,town);yield
 const moths=workshop?flightOfLetters(g):null
 const plane=night?courier(g,true):null
 const bulb=new Yard(),light=new Yard()
 const r=night?61.41:37.71
 for(let i=0;i<(night?36:21);i++){
  let a=tau*i/(night?36:21),x=r*S(a),z=r*C(a)
  bulb.cyl(0x173e52,x,1.018,z,.081,.169,1.918,7)
  bulb.cyl(0xe49538,x,1.917,z,.397,.197,.219,9)
  light.ball(i%4?0xffd26a:0x81eae4,x,2.266,z,.218,.312,.218,10)
  bulb.cyl(0x234970,x,2.591,z,.053,.311,.189,9)
  const b=a+tau/(night?36:21)
  bulb.rod(0x945039,[x,1.111,z],[r*S(b),1.111,r*C(b)],.081,6)
 }
 draw(g,bulb,mat());draw(g,light,glow())
 if(plane)plane.g.scale.setScalar(1.399)
 g.name=night?'024 ｜ 星降りの天文台・屋根の上の島':town===23?'023 ｜ 星降りの花市場・水晶温室':'467 ｜ 波音の果樹園・朝の収穫場'
 // Use the actual city light and minute. A short performance at sunset can
 // be repeated from the public lift, or seen from outside in free flight.
 function update(t,dial){
  const n=dial.night,show=dial.feature,dialTime=dial.minute*60+t%60
  const strike=show===null?0:Math.sin(PI*clamp((show-1.1)/6.45))**2
  if(night){
   const range=(S(t*.238-1.04)+1)*.5
   const age=show===null?72.99+12.09*flag(range):72+9.872*turn(show,.64,6.36)+2.91*turn(show,6.58,13.11)
   ornament.town.userData.observer=age
   ornament.town.userData.localSecond=dialTime
   const a=.208*t+.228
   plane.g.position.set(39.624*S(a),24.315+4.235*S(a*2),39.624*C(a))
   plane.g.rotation.set(-Math.atan2(8.47*C(a*2),39.624),a+PI*.5,-.223+.076*S(a*3),'YXZ')
   plane.animate(t,{shine:.241+.327*strike,hi:.5+.5*C(2.127*t),gaze:.71*S(a*2),smile:.72})
  }
  ornament.tick(t,Math.max(.18,n),strike*.273)
  if(workshop){
    const eye=show===null?(1-C(t*.816))*.5:turn(show,.076,3.463)
    const step=dial.frame??(11*eye)
    const garden=dial.reel==null?step/11:flag((dial.reel-4.392)/3.472)
    fair(t,n,show,garden)
    workshop.wind(t,step)
    moths(dial.reel)
    g.userData.exhibit=workshop.state
  }else if(fair)fair(t,n,show,strike)
 }
 const fast=[],near=[]
 g.traverse(o=>{
  if(o.material)for(let m of [].concat(o.material)){
   if(m.isMeshStandardMaterial&&m.roughness>.34)m.roughness=Math.min(.833,m.roughness+.049)
  }
  if(o.isMesh){
   let b=o.geometry
   if(!b.boundingSphere)b.computeBoundingSphere()
   if(b.boundingSphere.radius<.75&&!o.isInstancedMesh&&o.parent!==plane?.g)near.push(o)
  }
 })
 tint(g,.173)
 return {g,plane,ornament,update,workshop,near}
}
// The three rooftop islands already have a permanent cache. Start the
// individual mechanisms while approaching by rail or reading a letter.
// If a player opens the lift first, finish the same job synchronously.
const fitting=new Map()
function advance(t){
 let job=fitting.get(t)
 if(!job){job=mounting(t);fitting.set(t,job)}
 const {value,done}=job.next()
 if(done){memory.set(t,value);fitting.delete(t)}
 return done
}
export function prepareRoof(t,prelight,renderer,cam,scene){
 if(!gardens[t]||memory.has(t))return
 if(advance(t))prelight(renderer,memory.get(t).g,cam,scene)
}
export function highGarden(root,site){
 const t=site.id+1,desc=gardens[t]
 if(!desc)return null
 let found=null,tight=null
 const origin=site.place(V(desc.x,desc.y+desc.k*12,desc.z))
 const span=new T.Sphere(origin,76*desc.k*site.s)
 const matrix=new T.Matrix4(),area=new T.Frustum()
 function update(now,view,options){
  const range=origin.distanceTo(view.position)/site.s
  view.updateWorldMatrix(true,false)
  area.setFromProjectionMatrix(matrix.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse))
  const visible=range<(options.lite?358:578)&&area.intersectsSphere(span)
  const dial=options.night?.observation??{minute:1154,night:.68,feature:null}
  const cutoff=(options.lite?106:157)*(t===24?1.227:1)*Math.max(.942,Math.min(1.511,view.projectionMatrix.elements[5]/1.923))
  const detailed=visible&&(range<cutoff+(found?.g.visible?11:0)||dial.t===t&&dial.feature!=null)
  if(!detailed){
   if(found)found.g.visible=false
   if(!visible){if(tight)tight.g.visible=false;return}
   if(!tight){
    if(!profiles.has(t))profiles.set(t,distantGarden(root,t))
    tight=profiles.get(t);root.add(tight.g)
   }
   tight.g.visible=true;tight.update(dial.time??now,dial);return
  }
  if(tight)tight.g.visible=false
  if(!found){
   while(!memory.has(t))advance(t)
   found=memory.get(t);root.add(found.g)
  }
  found.g.visible=true
  found.update(dial.time??now,dial.t===t?dial:{...dial,frame:null,feature:null,reel:null})
 }
 return {update,dispose(){if(found&&found.g.parent===root)found.g.removeFromParent();if(tight&&tight.g.parent===root)tight.g.removeFromParent()}}
}
