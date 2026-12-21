import {routeFor,lastDeck,along,clamp,wave,hump,mix,code} from './route.mjs'
import {english,say,hints,verbs} from './language.mjs'
import {point} from './pier.mjs'
const {sin,cos,atan2,PI,abs,exp,min,max}=Math,arc=a=>atan2(sin(a),cos(a))
const $=s=>document.getElementById(s)
// Eye-level glances. Shoulder room is reserved for the visitor to steer.
// Values are multipliers of one stretch, in metres for lateral close-ups.
// At a stall, attention stays wherever the player put it. Out on the pier,
 // an explicit interaction can point to a spectacle that is behind a shoulder.
 // Targets are in the same station coordinates as the stage models.
const sight={folio:[8.24,10.36,2.17],garden:[-9.7,11.62,4.41],rail:[-.61,15.78,8.4],whale:[.16,20.54,7.85],bird:[-.46,19.45,6.18],mail:[0,22,7.8],toast:[0,22.3,8.82]}
const gaze={
 gate:[[0,0,.195],[.2,.03,.127],[.42,.374,.113],[.79,-.425,.191],[1,0,.153]],
 wind:[[0,0,.153],[.63,-.071,.123],[1,.023,.214]],
 rally:[[0,.023,.214],[.32,.235,.255],[.83,-.224,.323],[1,-.165,.216]],
 crowd:[[0,-.165,.216],[.46,.174,.183],[.73,.266,.193],[1,0,.483]],
 rail:[[0,0,.483],[.32,0,.655],[.58,-.052,.625],[.79,-.074,.441],[1,-.151,.289]],
 whale:[[0,-.151,.289],[.35,-.031,.328],[.59,.083,.437],[1,0,.172]],
 reef:[[0,0,.172],[.33,.172,.145],[.69,-.227,.207],[1,.088,.106]],
 folio:[[0,.088,.106],[.32,.831,.085],[.65,1.17,.011],[1,-.106,-.094]],
 keys:[[0,-.106,-.094],[.251,-.679,.023],[.388,-.83,.035],[.68,-.162,-.218],[1,-.247,.06]],
 garden:[[0,-.247,.06],[.384,-.877,.261],[.656,-1.172,.298],[1,-.064,.244]],
 bird:[[0,-.064,.244],[.578,-.013,.396],[1,.031,.331]],
 pen:[[0,.031,.331],[.648,-.037,.343],[1,.398,.06]],
 lily:[[0,.398,.06],[.29,.932,-.044],[.532,1.23,-.081],[1,.061,.247]],
 mail:[[0,.061,.247],[.336,.173,.302],[.683,-.067,.353],[1,-.018,.363]],
 toast:[[0,-.018,.363],[.418,.048,.318],[1,0,.413]]
}
export function glance(id,k){
 const p=gaze[id],r=p.findIndex(a=>a[0]>k)
 if(r<1)return p.at(-1).slice(1)
 const [t0,x0,y0]=p[r-1],[t1,x1,y1]=p[r]
 const f=wave(t0,t1,k)
 return [mix(x0,x1,f),mix(y0,y1,f)]
}
export function runWalk({api,onChange,onPlay,onFinish}){
 const {ctx}=api.people,{env,state,W}=ctx,world=env.state
 const hud=$('walking'),bar=$('yo-path')
 let refocus=null
 let follow=false,here=null,last=null,age=0,journey=0,degree=0,quiet=0,arrived=false
 let t=null,map=[],times={},pushed={},sounds=new Set(),seen=new Set(),index=-1
 const log=[],active={auto:false,phase:0,x:0,v:0,d:0,beat:0,off:-1,lean:0}
 function interest(){
  const {level,runner}=world()
  return level.q.uv(runner.p.x,runner.p.z)
 }
 const effect=(id,span=4)=>wave(span,span-.261,age-(pushed[id]??-1e5))
 const elapse=id=>age-(pushed[id]??-1e5)
 const walker={at:()=>here,get map(){return map},active,effect,elapse,get age(){return age},get follow(){return follow},entered:id=>age-(times[id]??-1e5),coda:()=>{pushed.constellation=age},
  get visits(){return [...seen]},dx:id=>active.v-(map.find(a=>a.id===id)?.v??1e4),get log(){return log}}
 function settle(){
  refocus=null;t=state.t;map=routeFor(t);age=0;journey=0;index=-1;here=null;last=null;sounds.clear();seen.clear();pushed={};times={};log.length=0
  active.x=0;active.v=0;active.beat=0;arrived=false;active.off=-1;active.phase=0
  active.v=interest().v
 }
 function labels(){
  if(here){$('yo-act').textContent=say(here.name,here.en);$('yo-line').textContent=say(here.hint,hints[here.i])}
 }
 function stop(note=false){
  refocus=null
  if(follow)world().runner?.stop()
  follow=false;active.auto=false;hud.removeAttribute('data-yo-walk')
  document.getElementById('yo-stride').ariaPressed='false'
  if(note&&!hud.hasAttribute('data-palm'))env.msg(hud.dataset.input==='touch'?say('左のスティックで歩き、右側をなぞって見回せます。','Move with the left stick. Swipe on the right to look around.'):say('自由に歩けます。Z で散歩を再開します。','You can walk freely. Press Z to resume.'),2550)
 }
 function start(reset=false){
  const {level,runner,air,journey,hunt,trial}=world()
  if(air||journey||hunt||trial)return false
  const q=level.q,p=runner.p,{u,v}=interest()
  if(reset||v<40.2||v>lastDeck(t)-3.58||abs(p.floor-q.y)>.5||abs(u)>6.8){
   env.clear();runner.reset(point(q,'light'));api.stepAside()
   index=-1;seen.clear();here=null;arrived=false;sounds.clear();active.off=-1;delete pushed.constellation
  }
  api.people.cancel();env.wait()
  follow=active.auto=true;quiet=0;hud.setAttribute('data-yo-walk','')
  document.getElementById('yo-stride').ariaPressed='true'
  degree=p.yaw;env.wake();return true
 }
 function update(dt,hidden){
  if(t==null)return
  const {level,runner,air,journey:train,hunt,trial}=world()
  const out=air||train||hunt||trial
  if(out)stop()
  if(dt>0)age+=dt
  const {u,v}=interest();active.x=u;active.v=v
  const isHere=!out&&u<8.3&&v>=39.99&&abs(runner.p.floor-level.q.y)<.5
  if(!isHere){bar.hidden=true;here=null;if(v<40)index=-1;return}
  if(v<lastDeck(t)-7.62)arrived=false
  const a=along(t,v)
  if(!a){bar.hidden=true;return}
  if(hidden){bar.hidden=true;return}
  const arrival=a.ix!==index||here==null
  here=a
  if(arrival){
   last=index;index=a.ix;times[a.id]=age
   if(!hidden){
    seen.add(a.id)
    log.push([t,a.id,Math.round(age*100)/100])
    if(log.length>128)log.shift()
    onChange(a,walker)
   }
   $('yo-idx').textContent=String(index+1).padStart(2,'0')+' / '+String(map.length).padStart(2,'0')
   $('yo-act').textContent=say(a.name,a.en);$('yo-line').textContent=say(a.hint,hints[a.i])
  }
  active.d=age-(times[a.id]??age);active.phase=clamp((v-a.v)/(a.end-a.v))
  active.lean=arc(runner.p.yaw+level.q.a-PI)
  const key=a.id==='keys'&&v>=a.v&&v<a.v+12?Math.floor(v-a.v):-1
  if(key>=0&&active.off!==key&&!hidden){onPlay('key',walker,key);active.beat=age}
  active.off=key
  if(!arrived&&!follow&&v>=lastDeck(t)-3.36&&a.id==='toast'){
   arrived=true;onFinish(a,walker)
  }
  bar.hidden=!!(hidden||hud.hasAttribute('data-clean'))
  if(!bar.hidden){
   bar.style.setProperty('--yo-progress',100*(a.ix+active.phase)/map.length+'%')
   bar.dataset.short=follow||active.d<4?'no':'yes'
  }
 }
 function lookAtShow(dt,managing){
  if(!refocus)return
  const {runner,reduced}=world(),p=runner.p,r=refocus
  if(managing||reduced||here!==r.mark||abs(arc(p.yaw-r.last))>.003||abs(p.pitch-r.lastY)>.003){refocus=null;return}
  const f=clamp((r.age+=dt)/r.duration),u=f*f*f*(10+f*(6*f-15))
  r.last=p.yaw=arc(r.yaw+u*r.delta)
  r.lastY=p.pitch=mix(r.pitch,r.aim,u)
  if(f>=1)refocus=null
 }
 function move(dt,w,s,held){
  if(!follow){
   if(refocus)lookAtShow(dt,w||s||held.has('ArrowUp')||held.has('ArrowDown')||held.has('ArrowLeft')||held.has('ArrowRight'))
   return false
  }
  if(w||s||held.has('ArrowUp')||held.has('ArrowDown')||held.has('ArrowLeft')||held.has('ArrowRight')){
   stop();return false
  }
  const {runner,level,reduced}=world(),p=runner.p,q=level.q,{u,v}=interest(),end=lastDeck(t),a=along(t,v)
  if(!a||abs(p.floor-q.y)>.51){stop();return false}
  if(v>=end-3.32){
   runner.stop();stop();arrived=true;onFinish(a,walker);return true
  }
  const k=a.ix,d=clamp((v-a.v)/(a.end-a.v)),next=map[k+1]||a,fade=wave(.673,1,d)
  const [x1,y1]=glance(a.id,d),[x2,y2]=glance(next.id,0)
  const shift=map.length>4||a===next?0:wave(.791,1,d)
  const bias=clamp(u*.19,-.45,.45),nudge=reduced?0:.054*sin(v*.425)
  const aim=PI-q.a-mix(x1,x2,shift)+bias+nudge*.31
  const pitch=mix(y1,y2,shift)
  let target=a.id==='toast'?1.14:a.id==='lily'?1.72:a.id==='gate'?2.81:a.id==='keys'?2.56:2.91
  if(held.has('ShiftLeft')||held.has('ShiftRight'))target=5.9
  const walkDir=PI-q.a,z0=p.yaw
  if(abs(arc(p.yaw-degree))>.022)quiet=1.65
  quiet=max(0,quiet-dt)
  p.yaw=walkDir
  runner.step(dt,target/(target>3.27?6.94:3.29),clamp(u*.8,-.74,.74),target>3.27)
  p.yaw=z0;const f=quiet?0:1-exp(-dt*(reduced?2.64:3.61))
  p.yaw+=arc(aim-p.yaw)*f;p.pitch+=(pitch-p.pitch)*f
  degree=p.yaw;journey+=dt
  return true
 }
 function play(s,focus=true){
  if(!focus)refocus=null
  if(!here||s!==here.id)return
  if(age-(pushed[s]??-1e5)<.342)return
  pushed[s]=age;onPlay(s,walker)
  if(focus&&!follow&&sight[s]&&!world().reduced){
   const {runner,level}=world(),p=runner.p,{u,v}=interest(),[x,z,h]=sight[s]
   const dx=x-u,dz=here.v+z-v,angle=PI-level.q.a-atan2(dx,dz)
   const delta=arc(angle-p.yaw),aim=atan2(h-1.64,Math.hypot(dx,dz)),diff=Math.hypot(delta,aim-p.pitch)
   if(diff>.148)refocus={mark:here,yaw:p.yaw,pitch:p.pitch,aim,delta,last:p.yaw,lastY:p.pitch,age:0,duration:.423+.269*diff}
  }
 }
 return Object.assign(walker,{start,stop,move,play,update,settle,labels})
}

