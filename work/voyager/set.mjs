import * as T from 'three'
import {service,cabPose,platformTime} from '../footfall/studio/railway.mjs'
import timeline from './timeline.json'
import {art,decorate} from './stage.mjs'
import {shoot} from './cameras.mjs'
const {sin,cos,PI:pi,max,min,floor}=Math
export const V=(...a)=>new T.Vector3(...a),up=V(0,1,0),cl=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>cl(t)*cl(t)*(3-2*cl(t))
export const ramp=(x,y,t)=>smooth((t-x)/(y-x))
const I=a=>typeof a==='number'?a:a?.isVector3?a.toArray():a
const key=(a,u)=>Array.isArray(a)?mix(a[0],a[1],u):a
export function bez(points,t){
 if(points.length===1)return V(...points[0])
 const q=points.map(p=>V(...I(p)))
 for(let l=q.length-1;l>0;--l)for(let i=0;i<l;i++)q[i].lerp(q[i+1],t)
 return q[0]
}
export function setup(ctx){
 ctx.time=timeline;ctx.frames=Object.fromEntries(timeline.cuts.map(s=>[s.name,s]));ctx.props=art(ctx)
}
export function build(ctx,task,spec){
 const keys=Object.keys(ctx.frames)
 let labels=spec?spec.split(','):keys
 const use=labels.flatMap(n=>n.includes('-')?keys.slice(keys.indexOf(n.split('-')[0]),keys.indexOf(n.split('-')[1])+1):n)
 const out=[]
 for(const name of use){
  const sh=ctx.frames[name]
  if(!sh)throw Error('unknown shot '+name)
  if(task.startsWith('film'))out.push({name,n:sh.n})
  else{
   const a=ctx.opt.samples?ctx.opt.samples.split(':').map(Number):task==='mid'?[.49]:task==='five'?[0,.25,.5,.75,1]:[0,.5,1]
   for(const u of a)out.push({name,i:Math.round((sh.n-1)*u)})
  }
 }
 return out
}
export function railway(ctx,arg){
 const {line:k,elapsed,u=0,flip=false,kind='track',tick=0}=arg.rail,ln=ctx.field.rail.lines[k]
 const {a,b,length,duration}=ln
 const travel=duration*1.42,cycle=travel+5
 let t=2.5+u*travel+(flip?cycle:0)-ln.key*23.691+tick
 if(arg.rail.match){
  const endA=cl(7.4*ln.a.s/ln.length),endB=cl(7.4*ln.b.s/ln.length)
  t=2.5+(.1075+.785*(.5215-endA)/(1-endA-endB))*travel-ln.key*23.691+tick
 }
 t=(t%(cycle*2)+cycle*2)%(cycle*2)+cycle*2
 const train=service(ln,t)
 const station=kind==='track'?train.t:flip?1-u:u
 const basis=ln.frame(station),{s,pt,tangent}=basis
 let options={flight:{proximity:{score:196},options:{},speed:0}},to,pitch
 const sign=flip?-1:1
 if(kind==='cab'){
  const hop={line:ln,from:flip?b:a,to:flip?a:b,reverse:flip}
  const pose=cabPose(hop,u)
  pose.cab=true;pose.heading=pose.yaw
  options={journey:{pose,stage:'enroute',hop,age:u*ln.duration,travel:u}}
  const q=new T.Quaternion().setFromEuler(new T.Euler(pose.pitch,-pose.yaw,0,'YXZ'))
  to=([x,y,z])=>V(x,y,-z).multiplyScalar(s).applyQuaternion(q).add(pose.foot)
 }else{
  to=([x,y,z])=>pt(x,y).addScaledVector(tangent,z*s*sign)
 }
 const toWorld=p=>to(I(p)).toArray()
 return {...arg,t:kind==='track'||arg.rail.match?t:arg.t,near:(kind==='cab'?.035:.086)*s,e:toWorld(arg.e),a:toWorld(arg.a),num:0,unitS:s,options}
}
export function place(ctx,input){
 const shot=ctx.frames[input.name]
 if(!shot||input.num!=null||input.e)return input.rail?railway(ctx,input):input
 const i=input.i||0,sec=i/timeline.fps,at=(shot.inF+i)/timeline.fps,dur=shot.n/timeline.fps
 const lin=cl((i+.5)/shot.n)
 const cur={...shot,i,sec,at,dur,lin,bars:at-timeline.markers.concert}
 const a=shoot(ctx,cur)
 const m=mix(lin,smooth(lin),a.ease??.19)
 const path=p=>Array.isArray(p[0])?bez(p,m).toArray():I(p)
 const o={...a,e:path(a.e),a:path(a.a),f:key(a.f??45,m),roll:key(a.roll||0,m),light:(a.light||[0,0]).map(c=>key(c,m)),t:(a.base??23)+sec*(a.speed??1),cur}
 for(const nm of ['focus','blur','exposure','vignette','shadow','glow','occl','stop'])if(a[nm]!=null)o[nm]=key(a[nm],m)
 return o.rail?railway(ctx,o):o
}
export function stage(ctx,r){
 decorate(ctx,r)
}
