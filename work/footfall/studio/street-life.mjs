import * as T from 'three'
import {Yard,swatch as c,ribbon,rng} from './dockyard.mjs'
import {walkingDeck,followSoles} from './footing.mjs'
import {landing,quayPoint} from './landing.mjs'
import {clamp,soften,arc} from './airchart.mjs'
const {sin,cos,PI:pi,abs,min,max,hypot,atan2}=Math
const tau=pi*2
// Each walker uses a tested stretch of actual pavement. The same slope
// limits and obstructions apply to the visitor and to the shop staff.
export function streetsFor(level,paving){
 const routes=[],random=rng(900+level.id)
 function tryLine(x,z,heading,length,scale=1){
  const k=sin(heading),m=cos(heading),pts=[]
  let last=level.ground(x,z)
  if(last==null)return
  for(let j=0;j<=Math.ceil(length/.22);j++){
   const a=x+k*j*.22,b=z+m*j*.22,guide=level.ground(a,b,last)
   if(guide==null||abs(last-guide)>.37)break
   const h=paving?paving(a,b,guide):guide
   if(h==null||abs(h-guide)>.21)break
   if(paving){
    // Test the whole stance, not just the centre line at segment ends.
    const left=paving(a-.159*m,b+.159*k,h),right=paving(a+.159*m,b-.159*k,h)
    if(left==null||right==null||max(abs(left-h),abs(right-h))>.085)break
    if(j){
     const prev=pts.at(-1)[1]
     if(abs(prev-h)>.092)break
     const mid=paving(a-.11*k,b-.11*m,(prev+h)*.5)
     if(mid==null||abs(mid-(prev+h)*.5)>.027)break
    }
   }
   pts.push([a,h,b]);last=guide
  }
  if(pts.length<17)return
  // Turn one stride inside the rim, never on the zero-width joint itself.
  pts.shift();pts.pop()
  routes.push({pts,heading,phase:random()*40,rate:(1+random()*.58)*scale})
 }
 const pad=landing(level.id)
 if(pad){
  for(const side of [-1,1]){
   const [x,z]=quayPoint(pad,side*.98,1.94)
   tryLine(x,z,pi+pad.a,14.7)
  }
 }else if(level.id===0||level.id>=50){
  tryLine(-.82,25.16,pi,22);tryLine(.82,2.1,0,21.7)
 }
 for(const p of [...level.paths].sort((a,b)=>b.l-a.l)){
  if(routes.length>=7)break
  const u=min(.77,p.w*.47)*(routes.length%2?1:-1)
  tryLine(p.x-p.s*p.l+p.c*u,p.z-p.c*p.l-p.s*u,atan2(p.s,p.c),2*p.l+1.45)
 }
 for(let i=0;i<260&&routes.length<10;i++){
  const {x,z,r}=level.pads[i%min(5,level.pads.length)],a=random()*tau,
   k=(.53+random()*.39)*r
  tryLine(x+sin(a)*k,z+cos(a)*k,a+pi+random()*1.9-.95,7+random()*8)
 }
 return routes
}
const geometries=new Map()
// The active sole point moves from toe to heel. Keep only the vertices
// on the lower envelope of the shoe, then evaluate the actual angle on
// each frame. Mesh geometry is shared by the town and station rigs.
let soleProfile
function shoes(geo){
 if(soleProfile)return soleProfile
 const p=geo.getAttribute('position'),indices=new Set()
 for(let i=-128;i<=128;i++){
  const angle=.612*i/128,c=cos(angle),s=sin(angle)
  let bottom=Infinity,index=0
  for(let j=0;j<p.count;j++){
   const y=p.getY(j)*c-p.getZ(j)*s
   if(y<bottom){index=j;bottom=y}
  }
  indices.add(index)
 }
 return soleProfile=Array.from(indices,i=>({x:p.getX(i),y:p.getY(i),z:p.getZ(i)}))
}
function sculpt(key,fn){
 if(!geometries.has(key)){
  const b=new Yard();fn(b);geometries.set(key,b.mesh(null).geometry)
 }
 return geometries.get(key)
}
export function runner(group,kind,mat){
 const root=new T.Group(),shade=new T.Mesh(sculpt('shade',b=>b.cyl(0xabced7,0,.016,0,.33,.33,.01,12)),mat)
 const col=ribbon[kind%12],tone=[0xffdb98,0x89e0d1,0xffad9d,0x9bcaf6,0xeffcff,0xfcca64][kind%6]
 const body=new T.Mesh(sculpt('walker'+kind,b=>{
  b.cyl(col,0,.553,0,.24,.317,.46,12)
  b.ball(tone,0,1.055,0,.416,.398,.361,13)
  b.cyl(c.sun,0,.806,0,.265,.248,.089,12)
  for(const s of [-1,1]){
   b.ball(c.deep,s*.144,1.08,.339,.046,.061,.033,8)
   b.ball(c.milk,s*.135,1.1,.371,.014,.015,.012,6)
   b.ball(0xff8075,.237*s,.983,.29,.058,.034,.019,7)
   b.ball(col,.28*s,kind%3===0?1.503:1.286,0,.103,kind%3===0?.308:.151,.114,8)
  }
  if(kind%3===1){
   b.cyl(c.milk,0,1.348,0,.325,.422,.182,12)
   b.cyl(col,0,1.3,0,.421,.44,.061,13)
   b.ball(c.sun,0,1.462,0,.071,.071,.071,7)
  }else if(kind%3===2){
   b.ball(col,0,1.369,0,.362,.194,.342,10)
   b.ball(c.sun,0,1.539,0,.076,.1,.076,8)
  }
  b.box(c.china,0,.67,-.27,.451,.35,.236)
  b.box(c.teal,0,.742,-.397,.438,.111,.036)
  b.box(c.sun,0,.67,-.407,.076,.124,.043)
  b.rod(c.deep,[-.039,.952,.358],[.039,.952,.358],.014)
  b.box(c.milk,0,.574,.258,.209,.143,.042)
  b.box(c.coral,0,.574,.281,.094,.045,.01)
 }),mat)
 root.add(body,shade)
 const limbs=[]
 for(const s of [-1,1]){
  const leg=new T.Mesh(sculpt('shoes',b=>{
   b.cyl(c.marine,0,.014,0,.067,.068,.435,7)
   b.ball(c.deep,0,-.239,.042,.092,.077,.136,8)
  }),mat)
  const arm=new T.Mesh(sculpt('sleeve'+kind,b=>{
   b.cyl(col,0,-.093,0,.087,.071,.191,8)
   b.ball(tone,0,-.232,0,.079,.093,.082,8)
  }),mat)
  arm.position.set(.283*s,.697,0);leg.position.set(s*.138,.31,0)
  root.add(arm,leg);limbs.push({s,arm,leg})
 }
 group.add(root)
 const soles=shoes(limbs[0].leg.geometry)
 return {root,body,limbs,shade,step(t,amount,greeting,paving){
  const swing=sin(t*6.9)*amount,raise=cos(t*6.9)*amount
  const yaw=root.rotation.y,cy=cos(yaw),sy=sin(yaw),k=root.scale.y,pos=root.position
  let base=0,supported=true
  body.position.y=.009+abs(swing)*.038+greeting*.026
  body.rotation.z=.029*swing+.035*sin(t*2)
  for(const {arm,leg,s} of limbs){
   arm.rotation.x=.51*swing*s;arm.rotation.z=s*(.206+(s===1?greeting*(2.15+.332*sin(t*10)):0))
   leg.rotation.x=-.612*swing*s
   const co=cos(leg.rotation.x),si=sin(leg.rotation.x)
   let y=Infinity,p
   for(const v of soles){
    const h=v.y*co-v.z*si
    if(h<y){p=v;y=h}
   }
   let dy=0
   if(paving){
    const dx=(leg.position.x+p.x)*k,dz=(p.y*si+p.z*co)*k
    const h=paving(pos.x+dx*cy+dz*sy,pos.z+dz*cy-dx*sy,pos.y)
    if(h!=null&&abs(h-pos.y)<.188)dy=(h-pos.y)/k
    else supported=false
   }
   base+=dy*.5
   leg.position.y=dy-y-.002+.088*max(0,raise*s)
  }
  body.position.y+=base
  for(const {arm} of limbs)arm.position.y=.697+base
  return supported
 }}
}
export function fruitCart(site,lib,material){
 const id=site.id,pad=landing(id)
 if(!pad)return null
 const cart=new T.Group();cart.name='果物の屋台'
 const [x,z]=quayPoint(pad,-3.48,-.16)
 cart.position.set(x,0,z);cart.rotation.y=pad.a+pi/2
 cart.add(new T.Mesh(sculpt('cart'+site.d.kind,b=>{
  b.box(c.milk,0,.52,0,1.85,.855,.86)
  b.box(site.d.accent,0,.62,.44,1.65,.415,.025)
  b.box(c.gold,0,.974,0,1.99,.11,.987)
  for(const s of [-1,1]){
   b.cyl(c.deep,s*.85,1.51,-.25,.04,.05,1.99,7)
   b.ball(c.marine,s*.7,.181,.29,.17,.183,.14,8)
   b.cyl(c.deep,s*.7,.055,-.285,.048,.075,.114,8)
  }
  for(let i=-3;i<=3;i++)b.box(i%2?site.d.accent:c.milk,i*.311,2.48,0,.309,.116,1.47,0,0,.15)
  for(let i=-2;i<=2;i++)b.ball(i%2?c.coral:c.lemon,i*.23,1.146,.22,.112,.12,.104,8)
 }),material))
 const keep=lib['r_'+String((id*11)%30+1).padStart(2,'0')].clone()
 keep.material=material;keep.position.set(0,-keep.geometry.boundingBox.min.y-.002,-.62);cart.add(keep)
 cart.children[0].name='屋台の車輪と脚'
 return cart
}
export function streetLife(record,lib,material){
 const {level,site,street:group,local}=record,id=site.id
 group.name='通りの暮らし '+site.code
 const paving=walkingDeck(local,record.deck)
 const moving=streetsFor(level,paving).map((route,i)=>{
  const kind=(id*5+3*i+i%3)%12,avatar=runner(group,kind,material)
  avatar.root.scale.setScalar(.86+((i*3+id)%5)*.071)
  const actor={id,i,kind,wait:0,pause:0,stopped:false,point:avatar.root.position,person:true}
  return {route,avatar,actor}
 })
 const staff=local.children.filter(m=>/^r_/.test(m.name)&&m.userData.motion!=='commuter').map((m,i)=>({m,angle:m.rotation.y,tilt:m.rotation.z,i,base:m.position.clone()}))
 for(const entry of staff){
  const {m,i}=entry
  entry.actor={id,i:i+30,kind:(Number(m.name.slice(2))-1)%12,point:m.position,visible:false,person:true,localTitle:m.userData.title,localAsset:m.name}
 }
 const hangars=local.children.filter(m=>/^(glider|kite|aerostat|liner)$/.test(m.name)).map((m,i)=>({m,i,origin:m.position.clone(),rot:m.rotation.y}))
 const cart=fruitCart(site,lib,material)
 if(cart)group.add(cart)
 const bubble=new T.Mesh(sculpt('hello',b=>{
  b.ball(c.milk,0,0,0,.328,.234,.088,13)
  b.ball(c.milk,-.127,-.176,0,.079,.102,.043,7)
  for(const x of [-.123,0,.123])b.ball(c.teal,x,.004,.086,.038,.04,.036,7)
 }),material)
 bubble.visible=false;group.add(bubble)
 function update(t,viewer,options){
  const lite=options.lite
  bubble.visible=false
  for(const [i,{route,avatar,actor}] of moving.entries()){
   const chatting=options.salute===actor
   if(chatting&&!actor.stopped){actor.pause=t;actor.stopped=true}
   if(!chatting&&actor.stopped){actor.wait+=t-actor.pause;actor.stopped=false}
   const moment=(chatting?actor.pause:t)-actor.wait
   const {pts,rate,phase,heading}=route
   const length=(pts.length-1)*.22,leg=length/rate+1.36,age=(moment+phase)%(leg*2),f=age%leg
   const turn=soften((f-leg+.91)/.91),back=age>=leg
   const amount=min(1,rate*f/length),j=(back?1-amount:amount)*(pts.length-1)
   const d=min(pts.length-2,Math.floor(j)),u=j-d,a=pts[d],b=pts[d+1]
   const x=a[0]+(b[0]-a[0])*u,z=a[2]+(b[2]-a[2])*u,y=a[1]+(b[1]-a[1])*u
   const distance=hypot(x-viewer.x,z-viewer.z)
   const close=abs(viewer.y-y)<2.64?1-soften((distance-.7)/1.6):0
   const sign=cos(heading)*(x-viewer.x)-sin(heading)*(z-viewer.z)<0?-1:1
   const step=sign*.861*close,X=x+step*cos(heading),Z=z-step*sin(heading)
   const guide=close?level.ground(X,Z,y):y
   const floor=guide==null?null:paving(X,Z,guide)
   if(floor!=null&&abs(floor-y)<.22&&(!close||[-.157,.157].every(s=>{
    const next=paving(X+cos(heading)*s,Z-sin(heading)*s,floor)
    return next!=null&&abs(next-floor)<.083
   })))avatar.root.position.set(X,floor,Z)
   else avatar.root.position.set(x,paving(x,z,y)??y,z)
   const p=avatar.root.position
   avatar.root.visible=(!lite||i<5)&&(abs(viewer.y-y)>2.49||hypot(p.x-viewer.x,p.z-viewer.z)>1.087)
   const facing=atan2(viewer.x-p.x,viewer.z-p.z),normal=heading+(back?pi:0)+pi*turn
   if(chatting)actor.look=1
   else actor.look=(actor.look||0)*.85
   avatar.root.rotation.y=normal+arc(facing-normal)*actor.look
   const gait=t*rate+phase,stride=(1-soften((amount-.94)/.06))*(1-actor.look),wave=max(close,actor.look,amount===1?.55:0)
   if(!avatar.step(gait,stride,wave,paving)){
    // Tiny cracks can remain between cobbles near the outer shoulder. Keep
    // the walking line and shorten the yield when a real toe crosses one.
    const dx=p.x-x,dz=p.z-z
    for(const f of [.69,.38,0]){
     const u=x+f*dx,v=z+f*dz,h=paving(u,v,y)
     if(h==null||abs(h-y)>.2)continue
     p.set(u,h,v)
     if(avatar.step(gait,stride,wave,paving))break
    }
    avatar.root.visible=(!lite||i<5)&&(abs(viewer.y-p.y)>2.49||hypot(p.x-viewer.x,p.z-viewer.z)>1.087)
   }
   actor.visible=avatar.root.visible
   if(options.attention===actor&&!chatting&&!options.flight&&avatar.root.visible){
    bubble.visible=true;bubble.position.copy(p);bubble.position.y+=1.98*avatar.root.scale.y+.061*sin(2.9*t)
    bubble.rotation.y=facing
   }
  }
  for(const {m,i,angle,tilt,base,actor} of staff){
   const q=hypot(base.x-viewer.x,base.z-viewer.z),around=abs(base.y-viewer.y)<3
   const f=around?1-soften((q-1.61)/4.13):0
   const target=atan2(viewer.x-base.x,viewer.z-base.z)
   m.rotation.y=angle+arc(target-angle)*f+.18*sin(i+t*.82)
   m.rotation.z=tilt
   m.visible=!around||q>.74
   actor.visible=m.visible
   if(options.salute===actor)m.rotation.y=target
   followSoles(m)
   if(options.attention===actor&&!options.salute&&actor.visible){
    bubble.visible=true;bubble.position.copy(m.position)
    bubble.position.y+=m.geometry.boundingBox.max.y*m.scale.y+.38+.036*sin(t*4)
    bubble.rotation.y=target
   }
  }
  for(const {m,i,origin,rot} of hangars){
   const a=t*(.166+(i%3)*.026)+i
   const threshold=m.name==='liner'?7.4:4.01
   m.visible=m.position.distanceToSquared(viewer)>threshold**2
   if(m.name==='glider'||m.name==='liner'&&m.userData.motion==='float'){
    const r=m.name==='liner'?10:4.5
    m.position.x=origin.x+sin(a)*r;m.position.z=origin.z+cos(a)*r
    m.position.y=origin.y+sin(a*2)*1.55;m.rotation.y=pi/2+a
   }else{
    m.position.x=origin.x+2.58*sin(a);m.position.y=origin.y+.92*sin(a*2)
    m.rotation.y=rot+.35*sin(a);m.rotation.z=.104*sin(2.27*a)
   }
  }
 }
 return {update,dispose(){group.clear()},moving,actors:[...moving,...staff].map(x=>x.actor)}
}

