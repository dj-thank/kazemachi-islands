import * as T from 'three'
import {square} from '../../footfall/studio/settlements.mjs'
import {display} from './hanabi.mjs'
import {lastDeck,clamp,wave,topicFor} from './route.mjs'
const {PI,sin:S,cos:C,floor,min,max}=Math
const tau=PI*2
const births=[
 [-401,341,-85,146,0,0,.79,4.85],[-305,279,48,75,1,8,1.34,4.74],
 [-232,381,-152,91,0,1,.43,4.53],[269,312,-110,144,0,4,1,4.95],
 [387,190,-106,126,1,2,.07,5.07],[22,433,-327,115,3,7,-1.44,5.25],
 [-486,185,-12,76,5,1,-1.5,4.76],[276,193,66,65,2,1,-1.6,4.38],
 [-205,220,79,57,2,4,2.86,4.13],[148,327,-39,88,6,0,-2.22,4.73],
 [-85,347,-171,113,1,5,-1.96,5.46],[-334,363,82,99,4,3,-2.04,5.4]
]
function relative(s,u,v,h){
 const q=square(s.id),p=q.at(u,v,h)
 return s.place(new T.Vector3(p.x,p.floor,p.z))
}
export function skylights(root,sound){
 const stage=new T.Group(),show=display(stage)
 stage.name='空に咲く夜';root.add(stage)
 let frames=[],now=0,sky,sites,position=null,frame=null,serial=0,queued=[],next=0,began=0
 const midnight=births.map(([x,y,z,r,k,c,offset,step])=>({p:new T.Vector3(x,y,z).applyAxisAngle(new T.Vector3(0,1,0),.348),r,k,c,offset,step}))
 function init(field){
  sky=field
  sites=Array.from({length:501},(_,i)=>{
   const s=sky.site(i-1),q=square(i-1),a=s.rot+q.a,d=i%5
   return {s,a,r:s.s,p:relative(s,(i%2?1:-1)*(24+d),62+d*6,24+d*3),step:6.2+i%9*.43,offset:i*13.682,i}
  })
 }
 function add(p,r,a,at,k,c,volume=1){
   queued.push({p,r,a,at,k,c,volume,fire:false,boom:false})
   if(queued.length>65)queued.splice(0,queued.length-65)
 }
 function shoot(instant=now,form=null,dye=null){
  if(!frame||instant<next)return false
  next=instant+.32
  const cam=frame.cam,site=frame.player.world,slot=serial++
  const vec=cam.getWorldDirection(new T.Vector3()),yaw=Math.atan2(vec.x,vec.z)
  const y=cam.position.clone(),length=site.s*(29+slot%4*4.1),x=(slot%3-1)*.13
  const a=frame.player.air?min(5,Math.max(.41,cam.position.length()*.004)):1
  y.x+=length*S(yaw+x)*a;y.z+=length*C(yaw+x)*a
  y.y+=length*clamp(.354+vec.y*.74,.243,1.12)*a
  add(y,length*.337*a,yaw+PI,instant+.89,form??slot%8,dye??(frame.town+3*slot)%10,1.35)
  return true
 }
 function concert(home,where,program,delay=.97,gap=.51,large=true,terrace=false){
  if(!frame||!sky)return false
  const {s,a,r}=sites[home]
  const n=program.length
  for(let j=0;j<n;j++){
    let [kind,hue]=program[j]
    if(terrace){
      const vertical=frame.player.canvas.width/frame.player.canvas.height<.88
      const x=[0,-14.5,14.5,-26,26,0,-11.4,11.4,-21,19.4,-4,23][j]*(vertical?.544:1)
      const z=92+C(j*1.742)*2.376
      const h=35+(j===0?1.5:x===0?7:[-2,3,6,3.5,0][j%5])+(vertical&&j%2?5:0)
      const span=(!j?14.9:x===0?16:10.7+S(j*1.78)*2.41)*(vertical?.813:1)
      const stamp=now+delay+j*gap
      add(relative(s,x,z,h),span*r,a,stamp,kind,hue,1.67)
      if(!frame.player.reduced&&(!j||j%4===3||j===n-1)){
        // Two smaller echoes below the shell. The player's colours and
        // firing order are preserved, even with only one slot in the score.
        for(let d of [-1,1])add(relative(s,x+d*span*.944,z-6,h-span*.731),span*r*.252,a,stamp+.513,3,hue,.894)
      }
      continue
    }
    const x=[0,-15,16,-28,26,0,-12,11,-20,20,0,-33,32][j%13]
    const z=where+(large?39:32)+C(j*3.41)*3.2
    const h=(large?17:14)+(x===0?6:j%3*2.9)
    const span=(x===0?13.57:8.7+S(j*2.41)*2.45)*(large?1:.76)
    add(relative(s,x,z,h),span*r,a+PI,now+delay+j*gap,kind,hue,1.27)
  }
  began=now;return true
 }
 function update(f){
  frame=f
  const {time,cam,town,scene,phase,player}=frame
  if(!sites)init(player.sky)
  now=time
  const eye=cam.position,H=player.canvas.height
  show.begin(cam,H,player.options.lite,player.reduced)
  let isNight=phase===2
  queued=queued.filter(o=>now-o.at<3.56)
  for(const o of queued){
    const {p,r,a,at,k,c,volume}=o,age=now-at
    show.bloom(p,r,a,age,k,c,volume)
    if(scene==='entry')continue
    const v=clamp(volume/(.88+eye.distanceTo(p)/(r*6)),.03,.917)
    if(age>=-.89&&!o.fire){o.fire=true;if(age<-.21)sound.foley('launch',v*.534)}
    if(age>=.065&&!o.boom){o.boom=true;if(age<=.488)sound.foley('boom',v*.84)}
  }
  if(isNight||scene==='entry'){
   const duration=player.reduced?.013:1
   const t=(scene==='entry'&&player.reduced?0:time)*duration
   for(let i=0;i<midnight.length;i++){
    const o=midnight[i],stamp=t+o.offset,loop=floor((stamp+1)/o.step),age=stamp-o.step*loop
    const k=loop<=0||!(loop%3)?o.k:(o.k+loop*2+i)%8
    const c=loop<=0?o.c:(o.c+loop*2)%10
    show.bloom(o.p,o.r,.348,age,k,c,scene==='entry'?1.14:.98)
   }
   if(scene!=='entry'&&scene!=='show'){
    const {s,r,a}=sites[town]
    for(let j=0;j<4;j++){
      const tick=time*(player.reduced?.4:1)+[.85,-.39,2.941,-2.35][j],gap=6.16+j*.21
      const k=floor((tick+1)/gap),age=tick-k*gap
      const pos=relative(s,[15,-18,25,-31][j],76+j+3*S(3*k+j),[17,20,23,16][j])
      show.bloom(pos,(j%2?10.63:9.46)*r,a+PI,age,(k+2*j+8)%8,(topicFor(town)+j*3+k+10)%10,.99)
    }
    for(const e of sites){
     if(e.i===town||eye.distanceToSquared(e.p)>(e.r*824)**2)continue
     const age=(time+e.offset)%e.step-1
     show.bloom(e.p,(8.42+e.i%4)*e.r,e.a,age,e.i%8,(e.i+floor((time+e.offset)/e.step))%10,.63)
    }
   }
  }
  show.finish()
 }
 return {update,shoot,concert,get time(){return now},get sparks(){return show.sparks},get count(){return show.visible},get queued(){return queued.length}}
}
