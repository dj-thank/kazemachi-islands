// A trolley built in street metres, with three independent brass jacks.
// A plate is the same piece of crockery as the one in the neighbour's home.
import {dish} from '../walkin/pantry.mjs'
import {T,S,C,PI,tau,V,grp,Yard,draw,mat,glow,tint,pool,free,rng} from './primitives.mjs'
import {topicFor} from './route.mjs'
const brass=0xe69a31,lemon=0xffd768,milk=0xfff4d4,dusk=0x12233b,walnut=0x713b2f,oak=0xea9844,dark=0x172d3f
const splashes=[0x088c8b,0x374897,0x147159,0x126594,0xb04c54,0x773a75,0x327289,0xb8422d,0x157684,0x85543c]
const gem=[0xc63a1e,0x168076,0x2864ae]
const deck=.478,pad=.007,pitch=.583
export const serveAt=slot=>slot.k===4?{u:1.776,h:.093}:{u:2.44*slot.side,h:.0255}
export const aisle=(u,v,mark)=>{
 if(!mark)return u
 // Both traffic lanes pass behind the lens. Ease back before each end
 // of the shop, leaving the stair landing and the station unchanged.
 const x=Math.max(0,Math.min(1,(7.91-Math.abs(v-mark.v))/4.86))
 const lane=.976*Math.max(-1,Math.min(1,u/.505))-mark.side*1.052
 return u+(lane-u)*x*x*(3-2*x)
}
export function milkCart(parent,slot,ids,town,fill=0){
 const {u,h}=serveAt(slot),s=slot.side
 const root=grp(parent,u,h,slot.v)
 root.rotation.y=-s*PI/2;root.name='おすそわけの屋台'
 const col=splashes[topicFor(town)%10],car=new Yard(),trim=new Yard(),light=new Yard(),paint=mat(),lit=glow()
 // Double rim, turned legs, iron axles and flush wheel contact at h.
 const box=(c,y,x,d,z=0,w=.59)=>car.box(c,0,y,z,x,d,w)
 for(let x of [-.709,.709]){
   trim.rod(dark,[x,.114,-.257],[x,.114,.257],.021,10)
   for(let sign of [-1,1]){
    car.cyl(brass,x,.238,.17*sign,.032,.042,.217,12)
    const z=sign*.235
    trim.tor(dark,x,.114,z,.098,.016,true,32,8)
    trim.tor(brass,x,.114,z+sign*.013,.085,.009,true,24,6)
    car.cyl(brass,x,.114,z,.043,.043,.045,16,0,0,PI/2)
    trim.ball(lemon,x,.114,z+sign*.025,.028,.028,.012,10)
    for(let i=0;i<6;i++){
      const a=i*PI/3
      trim.rod(oak,[x,.114,z],[x+.093*S(a),.114+.093*C(a),z],.008,6)
    }
   }
 }
 box(walnut,.263,1.525,.042,0,.491)
 box(col,.355,1.792,.173,0,.527)
 box(brass,.295,1.83,.017,0,.551)
 box(milk,.324,1.798,.026,0,.538)
 box(dark,.432,1.915,.034,0,.614)
 box(brass,.452,1.921,.013,0,.621)
 box(oak,.468,1.898,.020,0,.595)
 for(let i=0;i<7;i++)car.box(i%2?0xedb85e:0xf5c96d,0,.4781,(i-3)*.084,1.867,.0022,.082)
 for(let j=0;j<13;j++){
   const x=(j-6)*.135
   trim.box(j%2?lemon:milk,x,.374,.265,.035,.035,.009,0,PI/4)
   if(j%2===0)light.ball(lemon,x,.375,.276,.008,.008,.006,7)
 }
 for(const side of [-1,1]){
   for(const sign of [-1,1]){
     const x=side*.919,z=.254*sign
     car.cyl(brass,x,.537,z,.014,.021,.121,10)
     trim.ball(lemon,x,.613,z,.027,.03,.027,10)
   }
   trim.rod(brass,[side*.919,.575,-.254],[side*.919,.575,.254],.013,10)
   trim.rod(walnut,[side*.919,.575,-.165],[side*.919,.575,.165],.021,10)
 }
 // Each switch is in line with its tray. The three colours are redundant
 // with the one-, two- and three-dot markings along the front edge.
 const parts=ids.map((food,j)=>{
   const x=(j-1)*pitch
   const jack=grp(root,x,deck+pad,0)
   car.cyl(dark,x,.482,0,.26,.254,.006,32)
   trim.tor(brass,x,.489,0,.25,.011,false,38)
   car.cyl(brass,x,.381,.279,.059,.06,.031,20,0,0,PI/2)
   car.cyl(gem[j],x,.381,.301,.042,.043,.016,20,0,0,PI/2)
   for(let i=0;i<=j;i++)light.ball(milk,x+(i-.5*j)*.019,.381,.31,.006,.006,.004,6)
   const base=new Yard(),shaft=new Yard()
   shaft.cyl(brass,0,.5,0,.088,.094,1,20)
   shaft.cyl(col,0,.16,0,.114,.114,.312,20)
   const bar=draw(root,shaft,paint,'せり上がり')
   bar.position.set(x,deck+pad,0)
   base.cyl(gem[j],0,.019,0,.238,.194,.038,36)
   base.cyl(milk,0,.042,0,.236,.23,.008,36)
   base.tor(lemon,0,.031,0,.235,.008,false,34)
   for(let i=0;i<24;i++)base.ball(milk,.222*S(i*tau/24),.022,.222*C(i*tau/24),.007,.007,.007,6)
   draw(jack,base,paint,'配膳台')
   const meal=dish(food,gem[j])
   // The crockery material is shared by the residents' interiors.
   meal.material=paint
   const b=meal.geometry.boundingBox
   const points=meal.geometry.attributes.position
   let radius=0
   for(let i=0;i<points.count;i++)radius=Math.max(radius,Math.hypot(points.getX(i),points.getZ(i)))
   const size=Math.min(.64,.214/radius,.322/b.max.y)
   meal.scale.setScalar(size);meal.position.y=.046
   jack.add(meal)
   const anchor=V()
   return {x,food,jack,meal,bar,anchor,high:b.max.y*size+.046}
 })
 draw(root,car,paint,'風待ち堂');draw(root,trim,paint,'真鍮の縁取り');draw(root,light,lit,'七つの灯')
 if(fill>.05)tint(root,.773*fill)
 if(typeof document!=='undefined'){
   // Soft tyre contact, attached to the ground plane, never to the jack.
   for(const x of [-.709,.709]){
     for(let s of [-1,1])pool(root,x,s*.235,.265,.176,0x162339,.415,.0045,T.NormalBlending)
   }
   pool(root,0,0,2.29,.964,0x132640,.468,.004,T.NormalBlending)
 }
 // Brief seeded paper petals originate at the edges of the correct dish.
 const seeds=rng(town*938+ids[0]),sprite=new Yard()
 sprite.box(milk,0,0,0,1,.42,.16)
 const petalMat=glow(),sparks=new T.InstancedMesh(sprite.mesh(petalMat,'花びら').geometry,petalMat,28)
 const pose=new T.Object3D(),vec=new T.Color()
 const petals=Array.from({length:28},(_,i)=>{
   sparks.setColorAt(i,vec.setHex([0xff7b46,0xffdf5e,0x50f2d6,0xff84b7,0xfff2b9][i%5]))
   return [tau*seeds(),5.2+seeds()*10,.47+seeds()*.57,seeds()*.23]
 })
 sparks.frustumCulled=false;root.add(sparks);sparks.visible=false
 tint(root,.176)
 function animate(t,answer,elapsed,hover,wrong,even,reduced){
   for(let j=0;j<3;j++){
     let {jack,bar,meal}=parts[j]
     const hit=answer===j,r=hit?(reduced?1:Math.max(0,Math.min(1,elapsed/.551))):0
     const h=.173*r*r*(3-2*r)+(hover===j&&!reduced&&answer<0?.024:0)
     jack.position.y=deck+pad+h
     bar.scale.y=Math.max(.0001,h)
     jack.rotation.y=reduced?0:hit?.63*S(Math.min(PI,elapsed*1.934)):(wrong===j&&even<.502?.156*S(25*even)*Math.max(0,1-even*1.994):.041*S(1.841*t+j))
   }
   sparks.visible=answer>=0&&elapsed<1.25&&!reduced
   if(sparks.visible){
     let idx=0
     for(let [a,f,g,lag] of petals){
       const v=Math.max(0,Math.min(1,(elapsed-lag)/.965)),r=.219+.494*v
       pose.position.set(parts[answer].x+r*C(a),.581+v*(.41+g*2.13)-v*v*1.97,.031+r*S(a))
       pose.rotation.set(v*11.7+f,4*a+v*f,f-v*8.34)
       pose.scale.setScalar(Math.max(.00001,.048*S(PI*v)))
       pose.updateMatrix();sparks.setMatrixAt(idx++,pose.matrix)
     }
     sparks.instanceMatrix.needsUpdate=true
   }
 }
 root.updateMatrixWorld(true)
 return {root,parts,animate,dispose(){free(root)}}
}
