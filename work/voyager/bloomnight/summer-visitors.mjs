import {grp,T,tint,pool,S,C,PI,tau,V} from './primitives.mjs'
import {person} from '../castbook/islands.mjs'
import {gait} from '../walkin/figures.mjs'
import {say} from './language.mjs'
import {wave,mix,clamp} from './route.mjs'
const {atan2,max,min,abs,hypot}=Math,arc=x=>atan2(S(x),C(x))
// Each side of the street has an inner stream and a counter queue. Parameterise
// their rounded promenade by distance so nobody sprints at the ends of a turn.
const length=10.961,r=1.41,lap=2*length+tau*r
function avenue(at,side){
 let a=((at%lap)+lap)%lap,z=48.429,s=side
 const left=4.4-r,right=4.4+r
 if(a<length)return [s*left,z+a,0]
 a-=length
 if(a<PI*r)return [s*(4.4-r*C(a/r)),z+length+r*S(a/r),s*a/r]
 a-=PI*r
 if(a<length)return [s*right,z+length-a,s*PI]
 a-=length
 return [s*(4.4+r*C(a/r)),z-r*S(a/r),s*(PI+a/r)]
}
const commonShade=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.774,metalness:.045})
export function summerVisitors(parent,town,ctx){
 const {W}=ctx,hub=grp(parent)
 hub.name='今夜、散歩に出た人たち'
 let slots=[],lastRoster='',time=0,clock=0,held=-1,watch=null
 const members=W.allOf[town]
 const data=members.map((n,i)=>members[(i+town*31+23)%members.length])
 const canVisit=n=>{
  const p=ctx.here(n)
  return p.t===town&&p.type==='walk'
 }
 function destroy(a){
  if(a){a.actor.g.removeFromParent();a.actor.dispose();a.mat.removeFromParent();a.mat.material.dispose();a.mat.geometry.dispose()}
 }
 function newGuest(n,i){
   const actor=person(hub,n,{lite:true,expressive:true}),walk=gait(actor)
   const geom=actor.body.geometry.getAttribute('position').array
   let r=0
   for(let j=0;j<geom.length;j+=3)r=max(r,hypot(geom[j],geom[j+2]))
   actor.g.scale.x=actor.g.scale.z=min(.756/r,actor.g.scale.x)
   actor.body.material=actor.acc.material=commonShade
   tint(actor.g,.55)
   const m=pool(hub,0,0,2.1,1.8,0x120e21,.86,.047,T.NormalBlending)
   return {n,i,actor,walk,mat:m,dist:0,yaw:0,first:true,power:0,x:0,z:0,seen:0}
 }
 function cast(maxPerSide){
  const street=ctx.figures()?.all().map(a=>a.n)||[]
  const minute=Math.floor(ctx.minute())
  // Additional visitors never duplicate somebody on the station forecourt.
  const k=[ctx.state.mode,minute,maxPerSide,...street].join('/')
  if(k===lastRoster)return
  lastRoster=k
  const avoid=new Set(street),count=maxPerSide*2,ahead=slots.slice(0,count)
  ahead.length=count
  for(let i=0;i<count;i++){
   const a=ahead[i]
   if(a&&(avoid.has(a.n)||!canVisit(a.n)))ahead[i]=null
   if(ahead[i])avoid.add(a.n)
  }
  for(let i=0;i<count;i++){
   if(ahead[i])continue
   const n=data.find(n=>!avoid.has(n)&&canVisit(n))
   if(!n)break
   ahead[i]=newGuest(n,i);avoid.add(n)
  }
  for(let a of slots)if(a&&!ahead.includes(a))destroy(a)
  slots=ahead
 }
 function aim(p){
   if(!hub.visible)return
   const q=ctx.env.state().level.q,{u,v}=q.uv(p.x,p.z),yaw=p.yaw+q.a
   if(v<42||v>63||abs(q.y-p.floor)>.49)return
   let winner=null
   for(let a of slots){
    if(!a||!a.actor.g.visible)continue
    const x=a.x-u,z=a.z-v,d=hypot(x,z),side=(x*S(yaw)-z*C(yaw))/d
    const delta=abs(p.pitch-atan2(-.493,d))
    if(d>3.54||d<.7||side<(d<1.93?.779:.932)||delta>.624)continue
    const cost=d+(1-side)*6+delta*.88
    if(!winner||cost<winner.cost)winner={n:a.n,label:say(W.name(a.n)+'と話す','Talk to '+W.name(a.n)),night:'greet-'+a.n,cost}
   }
   watch=winner?.n
   return winner
 }
 function update(frame,u,v){
  const {time:t,scene,player,book}=frame,lite=player.options.lite
  const dt=clamp(t-time,0,.1);time=t
  hub.visible=(!scene||scene==='ride'||scene==='wish'||scene==='show')&&Math.abs(v-53)<42&&abs(u)<57
  if(!hub.visible)return
  const count=lite?3:6
  cast(count)
  const shot=book.data.launched,guest=frame.guest
  if(!guest)clock+=dt
  for(let a of slots){
   if(!a)continue
   const i=a.i,s=i%2?-1:1,rate=(s<0?.722:.812)*(player.reduced?.74:1)
   const progress=clock*rate+(i>>1)*lap/count+(s>0?1.02:4.26)
   let [x,z,yaw]=avenue(progress,s)
   // Give the visitor a little space when crossing the lane, keeping the
   // animated shoes on the actual floor and inside the stall boundaries.
   const d0=hypot(x-u,z-v)
   if(d0<1.68&&!player.air&&!player.journey){
    const dx=wave(1.68,.27,d0)*(abs(x)>4.45?-.85:.85)
    x+=s*dx
   }
   const d=hypot(x-u,z-v),dist=a.first?0:min(.21,hypot(x-a.x,z-a.z)),present=d<3.22&&abs(v-52.8)<11&&!player.air
   const greet=guest===a.n||present&&(watch===a.n||d<1.63)
   const look=atan2(u-x,v-z)
   const inLine=abs(x)>5.18&&z>=46.61&&z<60.1
   const check=inLine?arc(s*1.571-yaw)*(.369+.221*C(t*2.14+i)):0
   yaw+=check
   const target=greet?look:yaw
   a.dist+=dist;a.yaw=a.first?target:a.yaw+arc(target-a.yaw)*(1-Math.exp(-8*dt))
   a.power+=((dt>0?min(1,dist/dt/.541):0)-a.power)*(1-Math.exp(-13*dt))
   a.x=x;a.z=z;a.first=false
   const on=d>.685&&d<(lite?23:37)
   a.actor.g.visible=a.mat.visible=on
   if(!on)continue
   a.walk.advance(a.dist,a.power)
   a.actor.act(t+a.i,{x,y:.0255,z,yaw:a.yaw,breathe:player.reduced?0:1,task:{pace:a.power,stride:2*PI*a.dist/a.walk.stride,greet:greet?1:0,look:check},reply:greet?.412:0,feel:greet?.81:0,say:greet?.59*(.5+.5*S(15.7*t)):0})
   a.mat.position.x=a.x;a.mat.position.z=a.z;a.mat.rotation.z=-a.yaw
   a.actor.g.scale.y*=1+.019*a.power*S(4*PI*a.dist/a.walk.stride)
  }
 }
 return {get list(){return slots.filter(Boolean)},update,aim,dispose(){for(const a of slots)destroy(a);slots=[];hub.removeFromParent()}}
}

