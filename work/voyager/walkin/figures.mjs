import * as T from 'three'
import {person,pieces} from '../castbook/islands.mjs'
import {kinds,stops,entrance} from './timetable.mjs'
import {dawnFlower} from './azalea.mjs'
import {facades,craftNames} from './keepsakes.mjs'
const {abs,atan2,hypot,min,max,cos,sin,PI,floor}=Math
const tau=2*PI
const arc=a=>atan2(sin(a),cos(a)),step=(v,k)=>1-Math.exp(-v*k)
const clamp=v=>min(1,max(0,v)),smooth=v=>clamp(v)**2*(3-2*clamp(v))
// Feet/shells follow the travelled arc, not animation time. Hold a contact
// in the stance half of each cycle. Limit the displacement near the hip.
const skins=new Map()
function feetInfo(base,k){
 if(skins.has(k))return skins.get(k)
 const p=base.geom.attributes.position.array
 let low=Infinity,high=-Infinity
 for(let i=0;i<p.length;i+=3)if(p[i+1]<.005){low=min(low,p[i]);high=max(high,p[i])}
 const mid=(low+high)*.5,left=[],right=[],soft=[],contacts=[Infinity,Infinity]
 for(let i=0;i<p.length;i+=3){
  let y=p[i+1]
  if(y>.321)continue
  const c=p[i]<mid?0:1
  contacts[c]=min(contacts[c],y)
  const strength=1-smooth((y-.074)/.247)
  if(y<.006)soft.push(i)
  ;(c?right:left).push(i,strength)
 }
 const weights=[new Float32Array(left),new Float32Array(right)]
 const g={weights,soft,p,separate:high-low>.081&&contacts.every(y=>y<.0002)}
 skins.set(k,g);return g
}
export function gait(rig){
 const base=pieces(rig.data.n,{lite:true}).base
 const {weights,soft,p,separate}=feetInfo(base,rig.data.shape)
 const v=rig.body.geometry.attributes.position,target=v.array
 const width=rig.data.width,height=rig.data.stature
 const stride=(separate?.593:.455)*width
 const advance=(dist,power=1)=>{
  const cycle=dist/stride
  for(let j=0;j<2;j++){
   let phase=cycle+j*.5
   phase-=floor(phase)
   const swing=max(0,phase*2-1),gain=(separate?1:.413)*power
   const z=(phase<.5?.25-phase:-.25+.5*smooth(swing))*stride*gain/width
   const lift=.087*(separate?1:.55)*power*sin(PI*swing)**2/height
   const run=weights[j]
   for(let i=0;i<run.length;i+=2){
    const o=run[i],w=run[i+1]
    target[o+1]=p[o+1]+w*lift
    target[o+2]=p[o+2]+w*z
   }
  }
  let lower=Infinity
  for(const i of soft)lower=min(lower,target[i+1])
  if(lower>.000001)for(const run of weights)for(let i=0;i<run.length;i+=2){
   const o=run[i],w=run[i+1];target[o+1]=max(0,target[o+1]-lower*w)
  }
  v.needsUpdate=true
 }
 return {advance,soft,stride,separate}
}
let labelCanvas,shadowMat,shadowGeometry
function shadow(node){
 if(!shadowMat){
  const c=document.createElement('canvas');c.width=c.height=96
  const g=c.getContext('2d'),bg=g.createRadialGradient(48,48,4,48,48,47)
  bg.addColorStop(0,'rgba(57,35,42,.52)');bg.addColorStop(.55,'rgba(46,39,45,.33)');bg.addColorStop(1,'rgba(42,29,42,0)')
  g.fillStyle=bg;g.fillRect(0,0,96,96)
  shadowMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,map:new T.CanvasTexture(c),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
  shadowGeometry=new T.PlaneGeometry(1.426,1.08);shadowGeometry.rotateX(-PI/2)
 }
 const s=new T.Mesh(shadowGeometry,shadowMat);s.renderOrder=2;node.add(s);s.position.y=.006
 return s
}
function outfit(root,row,moving){
 const r=person(root,row.n,{lite:true,expressive:true})
 const shade=shadow(r.g),move=moving?gait(r):null
 const base=pieces(row.n,{lite:true}).base
 const h=base.y*r.data.stature
 // Keep the widest fans and long instruments inside the frontage, even turning to greet.
 const raw=r.body.geometry.attributes.position.array;let radius=.001
 for(let i=0;i<raw.length;i+=3)radius=max(radius,hypot(raw[i],raw[i+2]))
 r.g.scale.x=r.g.scale.z=min(r.g.scale.x,.886/radius)
 const box=new T.Box3().setFromObject(r.g)
 return {...row,rig:r,step:move,shade,eye:h,top:box.max.y,yaw:null,dist:0,alpha:0,first:true,u:row.at?.u,v:row.at?.v,visible:false}
}
export function streetFigures(parent,W,day,q,B,sound){
 const root=new T.Group();root.name='ご近所・'+W.town(day.t);parent.add(root)
 let book=B,layout=day,stationary=[],moving=[],frame=null,chat=0,view=null,display=0,clock=0,oldReply=0
 const front=facades(root,W.townInfo(day.t)),flower=day.t===23?dawnFlower(root):null
 function release(a){if(a){a.rig.g.removeFromParent();a.rig.dispose()}}
 function refresh(pack){
  layout=pack
  function sync(old,incoming,walk){
   const held=new Map(old.filter(Boolean).map(a=>[a.n,a]))
   const result=incoming.map(row=>{
    if(!row)return null
    const reuse=held.get(row.n)
    if(!reuse)return outfit(root,row,walk)
    held.delete(row.n);return Object.assign(reuse,row)
   })
   for(const a of held.values())release(a)
   return result
  }
  stationary=sync(stationary,pack.actors,false)
  moving=sync(moving,pack.moving,true)
  for(const a of stationary)if(a){a.u=a.at.u;a.v=a.at.v}
  sign()
 }
 function sign(){
  const t=day.t,h=stationary[0],job=[layout.lead,stationary[2],stationary[3]].find(a=>a?.a.type==='work')||stationary[2],z=stationary.find(a=>a&&a.a.type==='club')
  const focus=display&&W.profile(display).t===t?display:null
  const here=packLead()||h?.n||job?.n||z?.n||W.allOf[t][0]
  const stage=book.status(focus||here),hotaru=book.status(3266)
  const made=[...book.circles.values()].reverse().find(a=>a[2]&&W.rows[a[0]-1][1]===t)
  const p=book.visitCircle(z?.n||made?.[0]||focus||here)
  const signal=t===23&&hotaru!=='ask'?hotaru:stage
  const active=!!job&&job.a.type==='work',priority=active&&layout.lead===job
  const group=!priority&&(p.progress>0||z)
  const left=t===23&&(h?.n===3266||stationary[1]?.n===3266||hotaru!=='ask')?'細雨横丁　・　朝の窓':h?.a.spot?.replace(/の踊り場$/,'')||W.townInfo(t).plaza
  const right=group?W.profile(z?.n||p.host).crewName:(job?.a.spot||W.townInfo(t).store)
  const exhibit=!group&&active?W.rows[job.n-1][2]:-1
  const coloring=exhibit<0?undefined:parseInt(W.A.clothes[W.look(job.n).cloth],16)
  front.update({exhibit,coloring,stage:signal,left,right,theme:p.index,tint:p.tint===1?1:0,complete:p.progress===2,count:book.townGifts.get(t)?.length||0})
 }
 function packLead(){return layout.lead?.n}
 const all=()=>stationary.concat(moving).filter(Boolean)
 const get=n=>stationary.find(a=>a?.n===n)||moving.find(a=>a?.n===n)||null
 function place(a,u,v,h,yaw,t,crouch,smile,say,power=1){
  const r=a.rig
  a.u=u;a.v=v;a.place=q.at(u,v,h)
  let d=a.distToViewer=frame?hypot(frame.u-u,frame.v-v):100
  a.visible=frame&&frame.visible&&d<53&&d>.88
  r.g.visible=!!a.visible
  if(!a.visible)return
  if(a.yaw==null||frame.reduced)a.yaw=yaw
  else a.yaw+=arc(yaw-a.yaw)*step(frame.dt,9)
  const reply=frame.reduced?0:crouch
  if(a.step)a.step.advance(a.dist,power)
  const far=d>22
  r.act(t,{x:u,y:h,z:v,yaw:a.yaw,breathe:frame.reduced||far?0:1,reply,feel:smile,say:frame.reduced||far?0:say,blink:frame.reduced||far?0:undefined})
  if(!frame.reduced&&a.step)r.g.scale.y*=1+.019*power*sin(4*PI*a.dist/a.step.stride)
  a.first=false
 }
 function tick(F){
  frame=F;root.visible=F.visible;clock+=F.reduced?0:F.dt
  if(!F.visible){for(const a of all())a.visible=false;return}
  const t=clock
  const bell=F.talking||0
  if(chat!==bell){chat=bell;oldReply=t}
  const nudge=Math.max(0,(1-(t-oldReply)*1.55))
  for(const a of stationary){
   if(!a)continue
   const i=a.at.i,b=stationary[i^1]
   const x=F.u-a.u,z=F.v-a.v,d=hypot(x,z),atMe=atan2(x,z),inward=-a.at.side*PI/2
   const beat=(t+floor(i/2)*2.713+day.t*.47)%10
   const related=b&&(a.a.who.includes(b.n)||b.a.who.includes(a.n))
   const partner=b?atan2(b.u-a.u,b.v-a.v):inward
   const justMet=day.t===23&&i<=1&&[3266,3265].includes(a.n)&&layout.mode===0&&layout.m>=299&&layout.m<315
   const engaged=bell===a.n||!F.speaking&&F.look===a.n&&!justMet
   const taking=related&&!bell&&(F.speaking?F.speaking===a.n:i%2?beat>=5&&beat<7.86:beat<=3.94)
   const attention=engaged?1:smooth((5.1-d)/2.86)*(related?(F.speaking?.082:.645):.914)
   const turn=related?(F.speaking?.711+.056*cos(t*2+a.at.k):.499+.255*cos(1.257*t+a.at.k)):b?.187:.025
   const neutral=inward+arc(partner-inward)*(justMet?.437+.063*cos(t*.91):turn)
   const yaw=neutral+arc(atMe-neutral)*(justMet&&!bell?.135:attention)
   const recorded=sound.mouth?.(a.n)??0
   const speak=sound.speaking?recorded:engaged&&bell&&t-oldReply<2.87||taking?.294+.279*sin(t*17.03):0
   const react=bell===a.n?sin(PI*nudge)*.7:0
   const mood=book.status(a.n)
   const lag=F.reduced?1:step(F.dt,5.7)
   a.down=(a.down||0)+((mood==='hurt'?1:0)-(a.down||0))*lag
   place(a,a.u,a.v,a.at.h,yaw,t,react,mood==='hurt'?-.57:mood==='complete'?.86:.093,speak)
   if(a.visible&&a.down>.00001){
    a.rig.g.rotation.y+=.28*a.at.side*a.down
    a.rig.g.scale.y*=1-.037*a.down
    const g=a.rig.body.geometry.attributes.position,base=pieces(a.n,{lite:true}).base,p=base.geom.attributes.position.array
    for(const [s,e,h,axis]of base.featureRanges){
     if(h!==2&&h!==4)continue
     const spread=h===2?.046:.006
     for(let i=s;i<e;i++){
      const j=i*3,dy=p[j+1]-axis
      const amt=h===2?Math.min(.92,Math.max(-.37,(dy+spread)*13)):.58
      g.array[j+1]-=a.down*(h===2?.038*amt:.006)
      if(h===2)g.array[j+2]+=.0032*a.down
     }
    }
    g.needsUpdate=true
   }
  }
  front.tick(t,F.dt,F.reduced)
  flower?.tick(t,layout.m*60,layout.mode,book.status(3266),F.reduced)
 }
 function walker(i,t,u,v,h,yaw,seen,legacy,go){
  const a=moving[i];if(!a||!frame||!frame.visible)return false
  // Conversation freezes the slot in the original walking queue while the rest
  // of the street continues to circulate. No time-based sliding of the shoes.
  a.legacy=legacy
  const d=a.u==null?0:hypot(u-a.u,v-a.v)
  a.dist+=min(.36,d)
  const talking=frame.talking===a.n,orient=talking?atan2(frame.u-u,frame.v-v):yaw
  const vel=frame.dt>0?min(1,d/frame.dt/.664):go
  a.alpha+=(vel-a.alpha)*step(frame.dt,15)
  place(a,u,v,h,orient,clock,0,talking?.356:0,sound.mouth?.(a.n)||0,a.alpha)
  if(!seen&&!talking)a.rig.g.visible=a.visible=false
  return true
 }
 function aim(p){
  const {u,v}=q.uv(p.x,p.z),yaw=p.yaw+q.a
  let best=null
  for(const a of all()){
   if(!a.visible||Math.abs(p.floor-q.y)>.6)continue
   const x=a.u-u,z=a.v-v,d=hypot(x,z)
   if(d<.57||d>5.45)continue
   const side=(x*sin(yaw)-z*cos(yaw))/d
   const pitch=Math.abs(p.pitch-atan2(q.y+.0255+a.eye-(p.height+p.jump),d))
   if(side<(d<2.4?.744:.91)||pitch>.545)continue
   const score=d*.107+(1-side)*6+pitch*.272+(a.step?.083:0)-(a.n===packLead()?.089:0)
   if(!best||best.score>score)best={citizen:a.n,label:W.name(a.n)+'と話す',score}
  }
  return best
 }
 refresh(day)
 return {root,front,flower,id:q.id,tick,refresh,all,walker,aim,get,mark(m,n=0){book=m;display=n;sign()},get slots(){return stationary},get walkers(){return moving},
  dispose(){for(const a of all())release(a);flower?.dispose();front.dispose();root.removeFromParent()}}
}

// A single cached offscreen render target shares the same context and actual
// character meshes with the street. No 50,000-file fetch and no extra GPU context.
export function portraitStudio(renderer){
 const memo=new Map(),scene=new T.Scene()
 const lens=new T.OrthographicCamera(-.978,.978,.978,-.978,.03,20)
 const size=208,read=new Uint8Array(size*size*4)
 const target=new T.WebGLRenderTarget(size,size,{samples:2})
 target.texture.colorSpace=T.SRGBColorSpace
 const cv=document.createElement('canvas');cv.width=cv.height=size
 const g=cv.getContext('2d'),data=g.createImageData(size,size)
 scene.add(new T.HemisphereLight(0xfffee8,0xddcfed,1.35))
 for(const [x,y,z,intensity,color]of [[-3.5,5,3.78,2.22,0xffedd0],[2,4,-3,2.56,0xffca80],[4,1.32,2,1.32,0xb8dcff]]){
  const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)
 }
 lens.position.set(0,1.01,5);lens.lookAt(0,.815,0)
 function capture(n){
  if(memo.has(n))return memo.get(n)
  const r=person(scene,n,{lite:true}),old=renderer.getRenderTarget(),bg=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
  r.act(.12,{breathe:0,blink:0,yaw:r.data.yaw*.47})
  try{
   renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear()
   renderer.render(scene,lens);renderer.readRenderTargetPixels(target,0,0,size,size,read)
   for(let y=0;y<size;y++)data.data.set(read.subarray((size-1-y)*size*4,(size-y)*size*4),y*size*4)
   g.putImageData(data,0,0)
   const img=cv.toDataURL('image/webp',.913)
   if(memo.size>=180)memo.delete(memo.keys().next().value)
   memo.set(n,img);return img
  }finally{
   renderer.setClearColor(bg,alpha);renderer.setRenderTarget(old)
   r.g.removeFromParent();r.dispose()
  }
 }
 return {capture,memo}
}

