import {V,up,arc,mix,soften,heading,clamp} from './airchart.mjs'
import {eye} from './footpaths.mjs'
import {routeOnFoot,drop} from './settlements.mjs'
import {cabPose,platformTime} from './railway.mjs'
const {sin,cos,max,min,PI:pi,hypot,abs}=Math
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export function roadToStation(level,p){
 const nodes=routeOnFoot(level,p)
 if(!nodes)return
 let total=0
 const path=[]
 for(let i=1;i<nodes.length;i++){
  const a=nodes[i-1],b=nodes[i],length=dist(a,b)
  if(length<.001)continue
  const samples=Math.ceil(length/.17),profile=[a.floor]
  for(let k=1;k<=samples;k++){
   const h=level.ground(mix(a.x,b.x,k/samples),mix(a.z,b.z,k/samples),profile[k-1])
   if(h==null||abs(h-profile[k-1])>.572)return null
   profile.push(h)
  }
  path.push({a,b,length,yaw:heading(b.x-a.x,b.z-a.z),at:total,profile,samples})
  total+=length
 }
 return {total,path}
}
export const walkingSpeed=line=>max(3.62,min(9.6,line.length/42))
export const estimates=(hops,walk=false)=>hops.reduce((t,h)=>t+(walk?h.line.length/walkingSpeed(h.line):h.line.duration)+1.29,3.7)
const rotate=(a,b,t)=>arc(a+arc(b-a)*soften(t))
export function trainTrip(graph,level,start,destination,walking=false,callback=()=>{}){
 const hops=graph.trip(level.id,destination)
 if(!hops.length)return null
 const way=roadToStation(level,start)
 if(!way)return null
 const from=hops[0].from,to=hops.at(-1).to
 const duration=estimates(hops,walking)
 // Use ordinary local walking positions until the traveller actually boards.
 const j={walking,from,to,hops,duration,path:way,step:0,hop:hops[0],stage:'approach',age:0,dist:0,travel:0,
  dir:0,tilt:0,across:0,boost:false,stopping:false,auto:false,pose:null,liftId:null,depth:0,moved:0,goingBack:false,paused:false}
 const cursor={...start}
 const length=hops.reduce((n,h)=>n+h.line.length,0)
 let turnIn=start.yaw-from.site.rot,turnOut=turnIn
 let nextStamp=0,clock=0,aimStep=0
 j.turn=(x,y)=>{j.dir=arc(j.dir+x);j.tilt=clamp(j.tilt+y,-1.14,1.14)}
 j.toggle=()=>{
  if(j.stage==='approach'){j.boost=!j.boost;return}
  if(walking){j.auto=!j.auto;return}
  if(j.hops.length>j.step+1)j.stopping=!j.stopping
 }
 const point=(foot,s,yaw,pitch,cab=false)=>{
  const pos=foot.clone().addScaledVector(up,s*eye)
  j.pose={pos,foot,s,yaw:arc(yaw+j.dir),tilt:clamp(pitch*(cab?.81:.776)+j.tilt,-1.28,1.28),heading:yaw,pitch,cab}
 }
 const step=(next,note=false)=>{
  j.stage=next;j.age=0
  if(note)callback(note,j)
 }
 const boardPose=()=>{
  const q=cabPose(j.hop,j.travel,walking,j.across)
  const {foot,s,yaw,pitch}=q
  point(foot,s,yaw,pitch,!walking)
 }
 const liftStage=(upwards,dt)=>{
  const stop=upwards?(j.goingBack?j.hop.from:j.hop.to):from
  const target=upwards?stop.q.station.yaw-stop.site.rot:cabPose(j.hop,0).yaw
  const f=clamp(j.age/2.16)
  j.depth=upwards?1-soften(f):soften(f);j.liftId=stop.id
  const foot=stop.gate.clone().addScaledVector(up,stop.s*(.093-(drop+.028)*j.depth))
  const heading=rotate(turnIn,target,f)
  point(foot,stop.s,heading,-.053*sin(f*pi)+(upwards?.035*f:0))
  if(f>=1){
   j.liftId=null;j.depth=0;j.dir=j.tilt=0
   if(!upwards){step('platform');boardPose()}
   else{step('arrived');j.final=stop}
  }
 }
 const follow=(dt)=>{
  const total=way.total
  const t=clamp(j.age/.835)
  const release=dist(cursor,level.q.station)<.44
  const speed=(total>80?9.8:6.63)*soften((t-.31)/.56)
  j.dist=min(total,j.dist+speed*dt)
  if(!j.bell&&!walking&&total-j.dist<=14.2){j.bell=true;callback('bell',j)}
  const prev=way.path[aimStep]
  if(prev){
   while(aimStep<way.path.length-1&&way.path[aimStep+1].at<=j.dist)aimStep++
   const {a,b,length,yaw,at,profile,samples}=way.path[aimStep]
   const progress=clamp((j.dist-at)/length)
   cursor.x=mix(a.x,b.x,progress);cursor.z=mix(a.z,b.z,progress)
   const expected=profile[Math.round(progress*samples)]
   cursor.floor=level.ground(cursor.x,cursor.z,expected)??expected
   const target=t<1?rotate(start.yaw,yaw,t):arc(cursor.yaw+arc(yaw-cursor.yaw)*(1-Math.exp(-dt*10)))
   cursor.yaw=target
   if(j.dist>nextStamp+.25){nextStamp=j.dist+1.42;callback('step',j)}
  }
  const foot=from.site.place(V(cursor.x,cursor.floor,cursor.z))
  turnIn=cursor.yaw-from.site.rot
  point(foot,from.s,turnIn,mix(start.pitch,.016,soften(t))/.776)
  j.cursor=cursor
  if(j.dist>=total&&(j.age>.49||total<.28)){
   turnIn=j.pose.yaw;j.dir=0;j.tilt=0
   step('down',walking?'walk':'depart')
  }
 }
 function update(raw=0,{forward=0,side=0,rush=false}={}){
  const dt=j.paused?0:raw*(rush||j.boost?(walking&&j.stage==='enroute'?2.69:3.52):1)
  if(j.stage==='arrived')return j.final
  clock+=dt
  j.age+=dt
  if(j.stage==='approach')follow(dt)
  else if(j.stage==='down'||j.stage==='up')liftStage(j.stage==='up',dt)
  else if(j.stage==='platform'){
   boardPose()
   if(j.age>(walking?.18:.725))step('enroute','rolling')
  }else if(j.stage==='enroute'){
   const {line}=j.hop
   if(walking){
    j.across=clamp(j.across+side*dt*2.17,-.984,.984)
    if(forward<-.06)j.auto=false
    const move=clamp(j.auto?1:forward,-1,1)
    const amount=dt*move*walkingSpeed(line)/line.length
    j.travel=clamp(j.travel+amount)
    if(move<-.1&&j.travel===0){
     j.goingBack=true;turnIn=cabPose(j.hop,0).yaw
     j.dir=j.tilt=0;step('up')
    }
    j.walkPace=abs(move)
    if(abs(move)>.1&&(clock-nextStamp>.35||nextStamp>clock)){nextStamp=clock;callback('step',j)}
   }else j.travel=platformTime(clamp(j.age/line.duration))
   boardPose()
   if(j.travel>=1&&j.stage==='enroute'){
    j.travel=1
    turnIn=j.pose.heading
    const next=hops[j.step+1]
    turnOut=next?cabPose(next,0).yaw:turnIn
    const end=!next||j.stopping
    j.stopHere=end
    step('stop',end&&!walking?'arrive':'station')
   }
  }else if(j.stage==='stop'){
   boardPose()
   if(!j.stopHere){
    const angle=rotate(turnIn,turnOut,j.age/1.29)
    j.pose.heading=angle;j.pose.yaw=arc(angle+j.dir)
   }
   if(j.age>=(j.stopHere?.53:1.29)){
    if(j.stopHere){
     turnIn=j.pose.yaw;j.dir=0;j.tilt=0
     step('up')
    }else{
     j.moved+=j.hop.line.length;j.hop=hops[++j.step];j.across=0;j.travel=0
     step('enroute','rolling');boardPose()
    }
   }
  }
  j.progress=clamp((j.moved+j.travel*j.hop.line.length)/length)
  return j.final
 }
 j.update=update
 j.remaining=()=>max(0,Math.round(way.total-j.dist))
 j.receipt=()=>({via:walking?'walk':'rail',from:from.id,distance:j.moved+j.travel*j.hop.line.length,taxi:false})
 j.destination=()=>j.goingBack?j.hop.from:(j.stopping?j.hop.to:to)
 update(0)
 return j
}

