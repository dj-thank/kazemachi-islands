import * as T from 'three'
import {crowdWardrobe,PRESETS} from '../wardrobe/avatars.mjs'
import {distantTravellers} from './distant.mjs'
import {renderBudget,useRig} from './crowd.mjs'
import {nickname,tagFor} from './nickname.mjs'
import {viewProfile,signals} from './protocol.mjs'
import {garland,placeFriends,signpost} from './gathering.mjs'
import {postRoad} from './post-road.mjs'
import {cameraHeight,cutsView} from './headroom.mjs'
import {skyPost} from './sky-post.mjs'
import {say} from '../language.mjs'
import {skyCompass} from './sky-compass.mjs'
import {airmail,formation} from './air-traffic.mjs'

const {sin,cos,min,max,PI,hypot,abs,exp}=Math
const V=(...a)=>new T.Vector3(...a),up=V(0,1,0)
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k
const spin=PI*2
const colours=[0xffc368,0x58d6bf,0xef8393,0x9abff9,0xffefc3]
function medallion(){
 // A brass compass inlaid in the walkway. Its top follows the same ground test as the walker.
 const disc=new T.Group(),brass=new T.MeshBasicMaterial({color:0xffda85,side:T.DoubleSide})
 const base=new T.Mesh(new T.CircleGeometry(.97,60),new T.MeshBasicMaterial({color:0x114953,side:T.DoubleSide}))
 base.rotation.x=-PI/2;disc.add(base)
 const xy=[],rgb=[]
 const point=(a,r,y=.014)=>[sin(a)*r,y,cos(a)*r]
 const tri=(a,b,c,v)=>{xy.push(...a,...b,...c);const col=new T.Color(v);for(let n=0;n<3;n++)rgb.push(col.r,col.g,col.b)}
 for(let i=0;i<24;i++){
  const a=spin*i/24
  tri(point(a-.015,.85),point(a,.93),point(a+.015,.85),0xffd47a)
  if(i%3)continue
  const hi=i%6===0?.80:.57
  tri(point(a,.07),point(a-.385,.29),point(a,hi),0xffedb5)
  tri(point(a,.07),point(a+.385,.29),point(a,hi),0x62dfd5)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xy,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const rose=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));disc.add(rose)
 for(const r of [.13,.81,.956]){
  const line=new T.Mesh(new T.RingGeometry(r-.018,r+.009,64),brass)
  line.rotation.x=-PI/2;line.position.y=.009;disc.add(line)
 }
 const fireflies=new T.InstancedMesh(new T.OctahedronGeometry(.036),brass,14),tmp=new T.Object3D()
 disc.add(fireflies);fireflies.frustumCulled=false
 return {disc,rose,update(t,reduce){
  fireflies.visible=!reduce
  if(reduce)return
  for(let i=0;i<14;i++){
   const a=i*2.399+.32*t,u=(t*.4+i*.348)%1
   tmp.position.set(sin(a)*(.68+.18*u),.073+.76*u,cos(a)*(.68+.18*u))
   tmp.scale.set(1,1.86,1).multiplyScalar(sin(PI*u))
   tmp.rotation.y=a;tmp.updateMatrix();fireflies.setMatrixAt(i,tmp.matrix)
  }
  fireflies.instanceMatrix.needsUpdate=true
 }}
}
function climate(){
 const n=144,geom=new T.OctahedronGeometry(1)
 const mat=new T.MeshBasicMaterial({transparent:true,opacity:.75,depthWrite:false,side:T.DoubleSide})
 const drops=new T.InstancedMesh(geom,mat,n)
 drops.frustumCulled=false;drops.name='Seasonal wind'
 const tmp=new T.Object3D(),u=(s)=>s-Math.floor(s)
 let last=''
 return {drops,tick(t,p,weather,night,lite){
  const wet=weather.type==='rain',wind=weather.type==='wind',haze=weather.type==='mist'
  const id=weather.type+'/'+weather.seed+'/'+night
  if(last!==id){
   last=id
   for(let i=0;i<n;i++)drops.setColorAt(i,new T.Color(wet?0x99dcef:haze?0xf3f7fc:night?i%2?0xffeb9a:0x7dfafd:colours[(i+weather.seed)%5]))
   drops.instanceColor.needsUpdate=true
   mat.opacity=wet?.44:haze?.15:night?.87:.66
  }
  const a=weather.windAngle*PI/180,b=wind?2.3:.53
  const tt=t%6000,travel=weather.windSpeed*tt*.55*b
  drops.count=Math.floor((lite?.56:1)*(wet?135:wind?78:haze?53:night?45:24))
  for(let i=0;i<drops.count;i++){
   const r=i*79.371+weather.seed%1456
   const x=u((travel*cos(a)+r-p.x)/26+.5)*26-13+p.x
   const z=u((travel*sin(a)+i*117.31-p.z)/26+.5)*26-13+p.z
   const y=u(r*1.512-tt*(wet?.87:.043))
   tmp.position.set(x,p.floor+10.8*y+.02,z)
   if(wet){tmp.scale.set(.006,.123,.006);tmp.rotation.set(0,-a,-.15)}
   else if(haze){tmp.scale.set(.29,.025,.056);tmp.rotation.set(0,-a,.036)}
   else if(night&&!wind){tmp.scale.setScalar(.019+.012*sin(i*21+t*2));tmp.rotation.set(0,t,0)}
   else{tmp.scale.set(.026,.007,.072);tmp.rotation.set(sin(i+t*2),t*.94+r,cos(i+t*1.4))}
   const d=hypot(x-p.x,z-p.z)
   tmp.scale.multiplyScalar(max(0,min(1,(d-.85)*.82,(13-d)*.42,y*12,(1-y)*12)))
   tmp.updateMatrix();drops.setMatrixAt(i,tmp.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }}
}
function shadow(){
 const mesh=new T.Mesh(new T.CircleGeometry(.31,22),new T.MeshBasicMaterial({color:0x082744,transparent:true,opacity:.21,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-3}))
 mesh.rotation.x=-PI/2
 return mesh
}
function kite(){
 const pos=[],colour=[]
 function face(v,a,b,c){pos.push(...a,...b,...c);const t=new T.Color(v);for(let i=0;i<3;i++)colour.push(t.r,t.g,t.b)}
 const nose=[0,0,.61],tail=[0,.07,-.38]
 for(const side of [-1,1]){
  const tip=[side*.67,.21,-.36],ridge=[side*.125,-.075,-.29]
  face(0xfff3cc,nose,ridge,tip);face(0xff9866,nose,ridge,tail)
  face(0x5aebe4,tip,[side*.52,.155,-.35],[side*.33,.104,.09])
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),9)
 m.frustumCulled=false;m.name='Letter migration'
 return m
}
function nameplate(){
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=80
 const ctx=canvas.getContext('2d')
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
 sprite.renderOrder=6
 function set(text){
  ctx.clearRect(0,0,384,80)
  ctx.fillStyle='rgba(10,44,56,.92)';ctx.beginPath();ctx.roundRect(2,2,380,76,28);ctx.fill()
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillStyle='#fff6d7';ctx.font='bold 32px system-ui,sans-serif';ctx.fillText(text||say('旅人','Visitor'),192,25,346)
  ctx.fillStyle='#9cf5e5';ctx.font='bold 22px monospace';ctx.fillText(tagFor(sprite.userData.peer),192,58)
  map.needsUpdate=true
 }
 return {sprite,set,drop(){sprite.removeFromParent();sprite.material.dispose();map.dispose()}}
}
export function promenade(wardrobe,release,readName=()=>null){
 const compass=skyCompass(release,say)
 const group=new T.Group(),medal=medallion(),air=climate(),post=kite(),sun=shadow(),tmp=new T.Object3D()
 group.name='Travellers · local metres'
 const queue=[],wings=airmail(),flock=formation(),company=crowdWardrobe(),distant=distantTravellers()
 group.add(distant.group)
 // The anchor survives LOD changes so the passenger never teleports. Rent
 // an animated rig only on the first frame that actually needs it.
 function traveller(id,look,color){
  const anchor=new T.Group(),phase=(parseInt(id.slice(-3),16)||0)/1011
  let model=null
  function dispose(){model?.dispose();model=null}
  return {group:anchor,dispose,get full(){return !!model},
   update(dt,motion){
    if(!model){
     model=company.take(viewProfile([,,,,,,look,color]),phase)
     anchor.add(model.group)
    }
    model.update(dt,motion)
   }}
 }
 function lowDetail(o,yes){
  o.simple=yes
  if(!yes)return
  o.actor.dispose()
  if(o.wings){o.wings.dispose();o.wings=null}
  if(o.badge){o.badge.drop();o.badge=null;o.displayName=null}
 }
 let warmed=false
 function prepare(prelight,renderer,cam,scene){
  if(warmed||!scene||!cam||!renderer)return
  warmed=true
  // Warm both shader variants before the first group arrives. Idle frames
  // can also dress a few travellers without keeping an entire crowd alive.
  const count=(navigator.deviceMemory??3)<4?1:2
  let i=0
  const schedule=()=>{
   if(document.hidden){document.addEventListener('visibilitychange',schedule,{once:true});return}
   if(globalThis.requestIdleCallback)requestIdleCallback(makeOne,{timeout:240})
   else setTimeout(makeOne,56)
  }
  function makeOne(){
   if(document.hidden){schedule();return}
   const {id}=PRESETS[i%PRESETS.length]
   const form=company.prepare(id,Math.floor(i/PRESETS.length))
   if(!i||i<PRESETS.length&&id==='fumi')prelight(renderer,form,cam,scene)
   // A high-refresh screen can offer only 2-3 ms of idle time every frame.
   // Throttle starts instead of endlessly requesting a longer idle slot.
   if(++i<PRESETS.length*(1+count))setTimeout(schedule,112)
  }
  schedule()
 }
 group.add(wings.group)
 const walkers=new Map(),fitting=placeFriends(),string=garland()
 const road=postRoad()
 let ferry=null
 function crossing(q,ship,lights,now,reduced,lite){
  if(!ship){
   if(ferry)ferry.group.visible=false
   return
  }
  if(!ferry){ferry=skyPost();group.add(ferry.group)}
  ferry.group.visible=true
  ferry.render(q,ship,lights,now,reduced,lite)
 }
 function postLight(a){ferry?.send(a.runner.p,a.level.q,performance.now())}
 group.add(string.group,road.group)
 const self=wardrobe.group
 group.add(self,sun,medal.disc,air.drops,post)
 let entry=null,point=null,distance=0,town=-1,area=-1,follow=false,stage=false
 function drop(o){
  o.badge?.drop()
  o.wings?.dispose()
  o.actor.group.removeFromParent();o.actor.dispose()
  o.shadow.removeFromParent();o.shadow.geometry.dispose();o.shadow.material.dispose()
  o.beacon.removeFromParent();o.beacon.geometry.dispose();o.beacon.material.dispose()
 }
 function peers(rows,fast,traces={},known=null){
  // Release old slots first. Sixteen arrivals in the same pulse can then
  // step straight into the vacated rigs, with a new dye and independent gait.
  for(const [k,o] of walkers)if(!rows.some(r=>r[0]===k&&r[1]===area)){
   drop(o);walkers.delete(k)
  }
  const seen=new Set()
  for(const [id,tid,x,y,z,yaw,mode,look,color,signal] of rows){
   if(tid!==area||seen.has(id))continue
   seen.add(id)
   const code=look*0x1000000+color
   let o=walkers.get(id)
   if(o&&o.code!==code){drop(o);walkers.delete(id);o=null}
   if(!o){
    const actor=traveller(id,look,color)
    o={id,actor,code,color,mode,point:V(),place:V(),spawn:true,turn:0,signal:0,shadow:shadow(),beacon:new T.Mesh(new T.OctahedronGeometry(.089),new T.MeshBasicMaterial({color:0x8dfff0}))}
    actor.group.position.set(x/100,y/100,z/100);actor.group.rotation.y=PI-yaw/100
    group.add(actor.group,o.shadow,o.beacon);walkers.set(id,o)
   }
   if(!o.friend&&known?.has(id))o.slot=null
   o.friend=!!known?.has(id)
   if(signal&&o.signal!==signal)o.since=performance.now()
   if((mode>=3||o.mode>=3)&&mode!==o.mode){o.spawn=true;o.trace=null}
   if(mode===3&&(o.mode!==3||o.point.x!==x/100||o.point.y!==y/100||o.point.z!==z/100))o.fixAt=performance.now()
   o.point.set(x/100,y/100,z/100);o.turn=PI-yaw/100;o.mode=mode;o.signal=signal;o.fast=fast
   const trace=traces[id]
   if(trace&&trace[0]!==o.stamp){
    o.stamp=trace[0]
    const steps=trace[1].concat([[0,x,y,z,yaw,mode]])
    const start=performance.now(),duration=Math.min(5600,-steps[0][0])
    o.trace={start,end:start+duration,span:duration,full:-steps[0][0],steps}
   }else if(!trace||fast)o.trace=null
  }
  // Guests with tickets are placed first, even when they joined after the
  // ordinary arrivals occupied every free patch of pavement.
  queue.length=0
  for(const o of walkers.values())if(o.friend)queue.push(o)
  for(const o of walkers.values())if(!o.friend)queue.push(o)
 }
 function zone(w,t){
  if(t===area)return
  area=t;peers([],false)
  if(w.id>=0){group.position.copy(w.centre);group.rotation.y=w.rot;group.scale.setScalar(w.s)}
  else{group.position.set(0,0,0);group.rotation.y=0;group.scale.setScalar(1)}
 }
 function attach(a,t){
  if(entry===a.level&&t===town)return
  entry=a.level;town=t
  zone(a.world,t)
  const q=a.level.q
  road.attach(a.level,t)
  point=null
  for(const [u,v] of [[-1.91,46.36],[1.75,49.88],[-1.62,51.69]]){
   const at=q.at(u,v,.0255),y=a.level.ground(at.x,at.z,at.floor)
   if(y==null||[0,1,2,3,4,5,6,7].some(i=>{
    const n=a.level.ground(at.x+cos(i*PI/4)*.985,at.z+sin(i*PI/4)*.985,y)
    return n==null||abs(y-n)>.015
   }))continue
   point=V(at.x,y,at.z);break
  }
  if(point)medal.disc.position.copy(point).y+=.018
  medal.disc.visible=!!point
  distance=0
 }
 function near(p){return point&&hypot(p.x-point.x,p.z-point.z)<1.45&&Math.abs(p.floor-point.y)<.4}
 function camera(a,dt,shown,rider){
  follow=false
  if(!shown||a.journey||!a.runner)return
  const cam=a.camera,p=a.runner.p
  if(a.air){
   if(!rider)return
   // The ship's flight simulation drives the true camera. The glider stays just inside its view.
   follow=true;return
  }
  const w=a.world,S=w.s,yaw=p.yaw,dx=-sin(yaw),dz=cos(yaw)
  let maxD=cam.aspect<.86?4.03:3.48
  // Stay in front of walls, stalls, drops and solid façades. Return to first person when there is no room.
  for(let d=.18;d<maxD;d+=.145){
   let hit=false
   for(const shoulder of [-.19,.19]){
    const f=a.level.ground(p.x+dx*d+dz*shoulder,p.z+dz*d-dx*shoulder,p.floor)
    if(f==null||f-p.floor>.62||p.floor-f>.89){hit=true;break}
   }
   if(hit){maxD=Math.max(0,d-.145);break}
  }
  if(maxD<1.04||Math.abs(p.pitch)>1.13){distance=0;return}
  distance=distance?min(maxD,distance+(maxD-distance)*(1-exp(-dt*9))):maxD
  const lift=.77-Math.sin(p.pitch)*1.91
  const at=V(p.x+dx*distance,max(p.floor+.99,p.height+p.jump*.7+lift),p.z+dz*distance)
  at.y=cameraHeight(a.level.q,p,at.x,at.z,at.y)
  const target=V(p.x-dx*.75,p.floor+1.22+p.jump*.76+sin(p.pitch)*1.47,p.z-dz*.75)
  // Leave room for the touch controls when the traveller looks high above the street.
  if(cam.aspect<.84&&p.pitch>.67)target.y+=min(1,(p.pitch-.67)*3.68)*min(1,distance/3.5)
  if(w.id>=0)for(const v of [at,target])v.multiplyScalar(S).applyAxisAngle(up,w.rot).add(w.centre)
  cam.position.copy(at);cam.lookAt(target);cam.updateMatrixWorld()
  follow=true
 }
 function render({a,root,t,dt,visible,weather,flyOver,lite,emote,night,clock,signs,decorated,ship,lights,now}){
  if(group.parent!==root)root.add(group)
  group.visible=stage=visible&&!a.journey
  if(!stage){compass.hide();return}
  const p=a.runner.p
  crossing(a.level.q,a.air?null:ship,lights,now,a.reduced,lite)
  self.visible=follow
  wings.group.visible=false
  sun.visible=follow&&!a.air
  if(follow){
   if(a.air){
    const cam=a.camera
    const loc=V(0,-.59,-1.78).applyQuaternion(cam.quaternion).add(cam.position)
    self.position.copy(loc).sub(group.position).applyAxisAngle(up,-group.rotation.y).divideScalar(group.scale.x)
    self.quaternion.copy(cam.quaternion).premultiply(tmp.quaternion.setFromAxisAngle(up,-group.rotation.y)).multiply(tmp.quaternion.setFromAxisAngle(up,PI))
    self.scale.setScalar(.29/group.scale.x)
    wings.mount(self,t,a.reduced,cam.aspect<.83)
   }else{
    self.position.set(p.x,p.floor+p.jump,p.z)
    self.rotation.set(0,PI-p.yaw,0);self.scale.setScalar(1)
    sun.position.set(p.x,p.floor+.012,p.z)
   }
   wardrobe.update(dt,{mode:a.air?'fly':p.speed>.2?'walk':'idle',speed:min(1,p.speed/3),emote})
  }
  road.light(p,performance.now(),a.reduced,signs&&!a.air,decorated)
  fitting.start(p,(x,z,y)=>a.level.ground(x,z,y))
  string.tick(performance.now(),lite,a.reduced)
  if(a.air)string.group.visible=false
  let labels=0,models=0
  const tier=a.options?.crowdLevel||0,cap=renderBudget(tier,lite)
  distant.begin()
  if(queue.length)flock.begin(a,group,area)
  for(const o of queue){
   const g=o.actor.group
   if(o.badge)o.badge.sprite.visible=false
   let remote=o.point,targetYaw=o.turn,targetMode=o.mode
   if(o.trace){
    const u=performance.now(),r=o.trace
    if(u>=r.end)o.trace=null
    else{
     const at=(u-r.end)*r.full/r.span
     let i=1;while(i+1<r.steps.length&&r.steps[i][0]<at)i++
     const last=r.steps[i-1],next=r.steps[i],f=max(0,min(1,(at-last[0])/(next[0]-last[0])))
     const aloft=last[5]===3&&next[5]===3&&o.mode===3
     if((aloft||last[5]<3&&next[5]<3&&o.mode<3)&&hypot(last[1]-next[1],last[3]-next[3])<(aloft?6600:500)){
      remote=V(...[1,2,3].map(k=>(last[k]+(next[k]-last[k])*f)/100))
      targetYaw=turn(PI-last[4]/100,PI-next[4]/100,f);targetMode=last[5]
     }
    }
   }
   const signal=o.signal&&performance.now()-o.since<4900?o.signal:0
   if(a.air||o.mode>=3){
    const range=flock.separation(remote)
    lowDetail(o,models>=cap||!useRig(range,o.actor.full,lite,tier,true))
    flock.frame(a,group,o,remote,targetYaw,targetMode,t,dt)
    if(g.visible){
     if(o.simple)distant.draw(g,o.color,targetMode,t,o.turn,signal,a.reduced)
     else models++
    }
    continue
   }
   if(o.wings)o.wings.group.visible=false
   if(o.aloft){o.spawn=true;o.aloft=false}
   g.scale.setScalar(1)
   remote=fitting.fit(o,remote,targetMode)
   if(!remote){g.visible=o.beacon.visible=o.shadow.visible=false;continue}
   const d=hypot(p.x-remote.x,p.z-remote.z)
   lowDetail(o,models>=cap||!useRig(d,o.actor.full,lite,tier))
   const h=d<64&&!a.air&&o.mode<3?a.level.ground(remote.x,remote.z,remote.y):null
   g.visible=h!=null&&d>.72&&Math.abs(h-remote.y)<1.65&&!cutsView(p,remote,follow,distance)
   o.shadow.visible=o.beacon.visible=g.visible
   if(!g.visible)continue
   const k=1-exp(-dt*(o.fast?13:o.trace?9:3.9))
   if(o.spawn||g.position.distanceTo(remote)>5.3){g.position.copy(remote);o.spawn=false}
   else g.position.lerp(remote,k)
   let floor=a.level.ground(g.position.x,g.position.z,h)
   if(floor==null||Math.abs(floor-h)>.7){g.position.copy(remote);floor=h}
   if(targetMode!==2)g.position.y=floor
   if(cutsView(p,g.position,follow,distance)){g.visible=o.beacon.visible=o.shadow.visible=false;continue}
   if(signal&&o.slot&&targetMode===0)targetYaw=Math.atan2(p.x-remote.x,p.z-remote.z)
   g.rotation.y=turn(g.rotation.y,targetYaw,k)
   if(o.simple){
    o.shadow.visible=o.beacon.visible=false
    distant.draw(g,o.color,targetMode,t,o.turn,signal,a.reduced)
    continue
   }
   models++
   o.actor.update(dt,{mode:targetMode===1?'walk':'idle',speed:.74,emote:signals[signal]})
   if(d<14&&labels<(lite?3:5)){
    if(!o.badge){
     o.badge=nameplate();o.badge.sprite.userData.peer=o.id;group.add(o.badge.sprite)
    }
    const raw=readName(o.id)||''
    if(o.displayName!==raw){o.displayName=raw;o.badge.set(nickname(raw))}
    const badge=o.badge.sprite,width=min(3.45,1.42+d*.146)
    badge.visible=true;badge.position.copy(g.position);badge.position.y+=2.68
    badge.scale.set(width,width/4.8,1);labels++
   }
   o.shadow.position.set(g.position.x,floor+.012,g.position.z)
   o.beacon.position.copy(g.position).y+=2.05+(a.reduced?0:.054*sin(t*3+o.turn))
   o.beacon.rotation.y=t*1.1;o.beacon.scale.setScalar(signal?1.63:o.friend?1.2:.74)
   o.beacon.material.color.setHex(o.friend?0xffca54:signal?colours[signal]:0x87f8f0)
  }
  distant.end()
  medal.disc.visible=!!point&&!a.air
  if(point&&!a.air)medal.update(t,a.reduced)
  air.drops.visible=!!weather&&!a.air&&!a.reduced
  if(air.drops.visible)air.tick(t,p,weather,night,lite)
  const u=flyOver
  post.visible=!a.air&&!a.reduced&&u>=0&&u<1
  if(post.visible){
   for(let i=0;i<9;i++){
    const a1=(u-.5)*24-i*.77
    tmp.position.set(p.x+cos(p.yaw)*a1+sin(p.yaw)*(7+i*.52),p.floor+3.7+1.06*sin(5*u+i*.82)+i*.29,p.z+sin(p.yaw)*a1-cos(p.yaw)*(7+i*.52))
    tmp.rotation.set(.2*cos(t+i*.5),PI/2-p.yaw,.26*sin(t*2+i))
    tmp.scale.setScalar(min(1,u*9,(1-u)*9)*(.94-i*.047));tmp.updateMatrix();post.setMatrixAt(i,tmp.matrix)
   }
   post.instanceMatrix.needsUpdate=true
  }
  compass.tick(a,group,queue,post,tmp)
 }
 return {attach,prepare,zone,face:compass.press,render,camera,peers,near,road,postLight,find:p=>signpost(p,walkers),reply:(p,q,n)=>string.begin(p,q,n),get following(){return follow},get actors(){return walkers.size},get distant(){return distant.count},hide(){compass.hide();group.visible=false;follow=false;stage=false}}
}
