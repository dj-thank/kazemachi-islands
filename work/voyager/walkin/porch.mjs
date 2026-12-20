import {kitchen} from './kitchen-stories.mjs'
import {readStreet,writeStreet} from './save-book.mjs'
import {ticketOffice} from './ticket-world.mjs'
import {exchange} from './exchanges.mjs'
import World from '../castbook/world.js'
import {routeOnFoot} from '../../footfall/studio/settlements.mjs'
import {residentClock,arrivalTime} from './timetable.mjs'
import {DAYS,kinds,stops,stamp,readTime,toTime,meters,faceAngle,approach,entrance,join} from './timetable.mjs'
import {streetFigures,portraitStudio} from './figures.mjs'
import {directory} from './directory.mjs'
import {loupe} from './toolshed.mjs'
import {apprenticeship} from './craft-talk.mjs'
const {min,max,sin,cos,atan2,hypot,abs,PI}=Math
const delta=a=>atan2(sin(a),cos(a)),lerp=(a,b,t)=>a+delta(b-a)*Math.min(1,t)
const $=n=>document.getElementById(n)
const storage='kazemachi-neighbors-1',validSpeed=x=>[0,1,15,60].includes(x)
const townKey=t=>String(t).padStart(3,'0')
const read=()=>{try{return readStreet(localStorage.getItem(storage))}catch{return null}}
export function neighborhood(env){
 const [A,P,L,voices,poems]=globalThis.KZ_NEIGHBORS
 delete globalThis.KZ_NEIGHBORS
 $('kzRoster').textContent=''
 const W=World(A,P,L),C=residentClock(W)
 const main=$('kz-root'),panel=$('kz-panel'),door=$('kz-door'),note=$('kz-note'),nav=$('kz-track'),compass=$('kz-compass')
 $('walking').append(main);main.hidden=false
 const old=read()
 let B=W.notebook(old?.book),inspection=null
 const lessons=apprenticeship(W,old?.book?.trades)
 const tickets=ticketOffice(W,poems,old?.book?.tickets)
 const plates=kitchen(W,old?.book?.plates)
 const snapshot=()=>({...B.snapshot(),trades:lessons.list(),tickets:tickets.list(),plates:plates.list()})
 const state={mode:0,seconds:305*60,speed:1,t:null,last:0,focus:0,clock:0,old:null,face:0,talking:0,plan:null,guide:null,route:null,where:'',visited:[],journal:[],stored:false,first:false,seen:new Set(),help:'',steer:null}
 if(validSpeed(old?.speed))state.speed=old.speed
 if([0,1,2].includes(old?.mode))state.mode=old.mode
 if(Number.isFinite(old?.seconds)&&old.seconds>=0&&old.seconds<86400)state.seconds=old.seconds
 if(Array.isArray(old?.visited))state.visited=old.visited.filter(C.valid).slice(-64)
 if(Array.isArray(old?.journal))state.journal=old.journal.filter(row=>Array.isArray(row)&&C.valid(row[0])&&typeof row[1]==='string'&&Number.isInteger(row[2])&&Number.isInteger(row[3])).slice(-48)
 if(Array.isArray(old?.seen))for(let t of old.seen)if(Number.isInteger(t)&&t>=0&&t<=500)state.seen.add(t)
 let spawn=null,cast=null,figures=null,enabled=false,minuteLast=-1,toast=0,portrait=null,beforeDark=null
 const ear=$('kz-ear')
 let excerpt=null,heard='',cue=0,part=-1
 state.chatter=old?.chatter!==false
 const minute=()=>Math.floor(state.seconds/60)
 const phase=()=>arrivalTime(minute())
 const here=(n)=>C.when(n,minute(),state.mode)
 const visit=(n)=>C.publicStop(n,minute(),state.mode)
 const actual=()=>env.state()
 const address=()=>({t:state.t,m:minute(),mode:state.mode})
 function save(){
  try{
   localStorage.setItem(storage,writeStreet({book:snapshot(),chatter:state.chatter,mode:state.mode,seconds:state.seconds,speed:state.speed,focus:state.focus,t:state.t,seen:[...state.seen],visited:state.visited,journal:state.journal}));state.stored=true
  }catch{state.stored=false}
 }
 function event(n,s){
  state.journal.push([n,s,minute(),state.mode])
  if(state.journal.length>48)state.journal.shift()
  save()
 }
 function htmlToast(s,ms=3200){
  note.textContent=s;toast=performance.now()+ms;note.hidden=!s||panel.open
 }
 function synchronize(immediate=false){
  const p=phase()
  if(env.light(false)!==p||immediate){env.light(p,immediate);env.setSky(p)}
 }
 function desired(){
  const t=state.t,selected=A.selected.filter(n=>here(n).t===t)
  return [...new Set([...state.visited.slice(-4).reverse(),...selected,...W.allOf[t].filter(n=>B.marks.has(n)).slice(-8)])].filter(n=>C.valid(n)&&here(n).t===t).slice(0,8)
 }
 function displayTime(){
  const day=state.mode?'休日 '+(state.mode===1?'Ⅰ':'Ⅱ'):DAYS[0]
  const txt=ctx.islandClock?.()?day:day+(state.speed===0?'・停止中':state.speed>1?' ×'+state.speed:'')
  if($('kz-day').textContent!==txt)$('kz-day').textContent=txt
  if($('kz-hhmm').textContent!==toTime(minute()))$('kz-hhmm').textContent=toTime(minute())
 }
 function reassign(fresh=false,instant=false){
  if(!enabled)return
  const oldPack=cast;heard=''
  cast=C.cast(state.t,minute(),state.mode,state.focus,desired(),fresh?null:cast)
  const {level,options,sky}=actual()
  if(!figures){
   const display=state.t?sky.get(state.t-1).square:sky.pier
   figures=streetFigures(display.squareGroup,W,cast,level.q,B,env.sound)
   options.kazFeet=figures
  }else figures.refresh(cast)
  options.kazSeconds=state.seconds
  minuteLast=minute()
  synchronize(instant);displayTime()
  if(!fresh&&oldPack?.lead&&!cast.lead&&!panel.open&&state.focus===oldPack.lead.n){
   cancel(false)
   const n=state.focus,w=here(n)
   htmlToast(W.first(n)+'は'+(w.type==='train'?'列車に乗りました。':entrance(w)<0?'家に帰りました。':'次の場所へ移りました。')+'　U で予定を見る',4100)
  }
 }
 function setTime(mode,time,speed,soft=false){
  if(!Number.isInteger(mode)||mode<0||mode>2||!Number.isInteger(time)||time<0||time>=1440||!validSpeed(speed))return false
  cancel(false);state.plan=null;state.mode=mode;state.seconds=time*60;state.speed=speed
  reassign(true,!soft);save();return true
 }
 function nextLight(){
  if(!enabled)return
  ctx.privateTime?.()
  const time=[608,1053,1277][(env.light(false)+1)%3]
  setTime(state.mode,time,state.speed,true)
  htmlToast(DAYS[state.mode]+'　'+toTime(time)+'　'+W.short(state.t),2040)
 }
 function intro(hash){
  let q=C.parse(hash)
  if(!q&&!hash){
   // The first door opens during the brief shift change, while the neighbours meet.
   const keep=old&&C.valid(old.focus)&&visit(old.focus).t===old.t&&!visit(old.focus).skip
   q=keep?{n:old.focus,t:old.t,mode:state.mode,minute:minute()}:{n:3266,t:23,mode:0,minute:305}
   state.first=!keep
  }else if(!q&&/^#fps\/(\d{3})\/street$/.test(hash)&&C.valid(old?.focus)&&old?.t===+hash.split('/')[1]&&visit(old.focus).t===old.t&&!visit(old.focus).skip)q={n:old.focus,t:old.t,mode:state.mode,minute:minute()}
  if(!q)return null
  state.mode=q.mode;state.seconds=q.minute*60;state.focus=q.n
  spawn={n:q.n,home:true,table:q.table};return [q.t-1,'street']
 }
 function arrive(id,key,travelled){
  enabled=true;note.textContent='';toast=0;ear.hidden=true;state.t=id+1;state.seen.add(id+1)
  const target=state.plan
  if(target&&target.t===state.t){
   state.focus=target.n;state.mode=target.mode;state.seconds=target.time*60
  }else if(!spawn)state.focus=0
  reassign(true,true)
  const a=cast.lead,{level,runner}=actual()
  if(spawn&&a){
   const pt=approach(level.q,a.at,.36)
   if(a.n===3266&&state.mode===0&&minute()>=299&&minute()<315){
    const q=level.q,site=q.at(-1.321,19.721,.0255)
    Object.assign(pt,site,{yaw:-PI/2-q.a-.072,pitch:-.153})
   }
   runner.reset(pt)
   if(spawn.table){
    const n=a.n
    let remaining=16
    requestAnimationFrame(function openTable(){
     if(!enabled||state.focus!==n||panel.open||env.occupied())return
     const r=figures?.get(n)
     if((!r?.visible||!r.place)&&--remaining){requestAnimationFrame(openTable);return}
     hello(n,true)
     ui.open('supper',n)
    })
   }
   if(state.first){
    htmlToast('細雨横丁　朝のすれ違いは、16分だけ。',5200)
    state.first=false
   }
  }
  spawn=null
  if(target&&target.t===state.t){
   state.plan=null
   if(target.follow&&a)walkTo(a.n)
   else if(!a)htmlToast('次に会える時刻を、ご近所で確認できます。')
  }else if(target&&!travelled)state.plan=null
  save()
 }
 function leave(){
  const {options,hud}=actual()
  if(panel.open)ui.close(false)
  if(options){options.kazFeet=null;options.kazSeconds=null}
  if(state.talking)release()
  figures?.dispose();figures=null;cast=null;enabled=false;state.guide=null
  for(const a of [compass,nav,note,ear])a.hidden=true
  hud.removeAttribute('data-kz-quiet')
  if(!state.plan)save()
 }
 function keepInView(a,dt){
  const {runner,level,camera}=actual(),q=level.q,p=runner.p,{u,v}=q.uv(p.x,p.z)
  const x=a.u-u,z=a.v-v,d=hypot(x,z),side=(innerWidth>810||innerHeight<496)?document.querySelector('#kz-panel .cover').getBoundingClientRect().width+16:0
  const fovy=Math.tan(camera.fov*PI/360)
  const shift=side?Math.atan((side/innerWidth)*fovy*camera.aspect):0
  const aim=atan2(x,-z)-q.a+shift
  const pitch=atan2(a.eye+q.y+.022-(p.height+p.jump),d)-.048-(innerWidth<=810&&innerHeight>=496?atan2(.52*fovy,1):0)
  const t=actual().reduced?1:1-Math.exp(-dt*7.9)
  p.yaw=lerp(p.yaw,aim,t);p.pitch=lerp(p.pitch,pitch,t)
 }
 function cancel(say=false){
  if(!state.guide)return
  state.guide=null;env.state().runner?.stop();nav.hidden=true
  if(say)htmlToast('自分で歩きます。U から案内を再開できます。',1820)
 }
 function walkTo(n){
  const {runner,level,hunt,trial,journey,air}=actual()
  if(!enabled||hunt||trial||journey||air)return false
  const p=runner.p,a=cast.actors.find(r=>r?.n===n)
  if(!a)return false
  const end=approach(level.q,a.at)
  const nodes=routeOnFoot(level,p,end)
  if(!nodes){htmlToast('この足場から道をたどれません。U の「入口から始める」で同じ人を訪ねられます。',4200);return false}
  env.clear()
  state.guide={n,idx:1,nodes,end,lost:0,steps:0,prev:null,align:false}
  state.focus=n;return true
 }
 function walk(dt,x,z,held){
  const g=state.guide;if(!g)return false
  if(x||z||['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].some(k=>held.has(k))){cancel();return false}
  const {runner,level,reduced}=actual(),p=runner.p
  let next=g.nodes[g.idx]
  if(!next){cancel();return false}
  while(g.idx<g.nodes.length-1&&meters(next,p)<.091)next=g.nodes[++g.idx]
  const r=meters(next,p)
  if(g.idx===g.nodes.length-1&&(r<.085||g.align)){
   if(!g.align){runner.stop();g.align=true}
   const t=reduced?1:1-Math.exp(-dt*7)
   p.yaw=lerp(p.yaw,g.end.yaw,t);p.pitch=lerp(p.pitch,g.end.pitch,t)
   runner.step(dt,0,0,false)
   if(abs(delta(g.end.yaw-p.yaw))<.018&&abs(delta(g.end.pitch-p.pitch))<.018){
    cancel()
    htmlToast(W.name(g.n)+'がいます。'+(actual().input==='touch'?'名前をタップ。':'E で話せます。'),2850)
   }
   return true
  }
  const dir=atan2(next.x-p.x,p.z-next.z),speed=min(1,r/max(.192,dt*4.2))
  const face=delta(dir-p.yaw)
  if(dt>0){
   p.yaw=lerp(p.yaw,dir,reduced?1:min(.45,dt*6.43))
   p.pitch+=(Math.max(-.188,Math.min(.19,atan2(next.floor-p.floor,r)))-p.pitch)*min(1,dt*6)
  }
  const a=delta(dir-p.yaw),k=abs(a)>1.189?0:speed
  const before=p.distance
  runner.step(dt,k*cos(a),k*sin(a),false)
  g.steps+=dt
  if(dt>.001&&p.distance-before<.09*dt&&k>.12)g.lost+=dt
  else g.lost=max(0,g.lost-2*dt)
  if(g.lost>.6){
   // After hitting a very tight inside corner, step to the next checked point
   // along the same walkable chord. No wall or elevation is skipped.
   const trial=routeOnFoot(level,p,g.end)
   if(trial&&g.steps<45){g.nodes=trial;g.idx=1;g.lost=0;runner.stop()}
   else{cancel();htmlToast('いったん立ち止まりました。U で待ち合わせを選び直せます。')}
  }
  return true
 }
 function trip(n,mode,time,method){
  if(!C.valid(n)||![0,1,2].includes(mode)||!Number.isInteger(time)||time<0||time>=1440)return
  const target=C.publicStop(n,time,mode)
  const {level,air,journey,hunt,trial}=actual()
  if(journey||air||hunt||trial){ui.message('いまの移動や遊びを終えてから、待ち合わせできます。');return}
  ui.close()
  state.focus=n;setTime(mode,target.time,state.speed)
  state.plan={...target,n,follow:method!=='place'}
  if(method==='place'){
   spawn={n};env.go(target.t-1,'street')
   return
  }
  if(target.t===state.t){state.plan=null;walkTo(n);return}
  if(method==='fly')env.fly(target.t-1,'street')
  else env.train(target.t-1,method==='bridge')
  if(!actual().journey&&!actual().air){state.plan=null;htmlToast('いまは駅への道が見つかりません。U から「入口から始める」も使えます。')}
 }
 function release(){
  const {runner,options}=actual()
  if(state.talking&&beforeDark&&runner){runner.p.yaw=beforeDark.yaw;runner.p.pitch=beforeDark.pitch}
  beforeDark=null
  if(state.talking){options.salute=null;env.sound.cancel()}
  state.talking=0
 }
 function hello(n,quiet=false){
  const a=figures?.get(n),{runner,options}=actual()
  if(!a?.visible||!a?.place||!runner||meters(a.place,runner.p)>5.51)return
  if(state.talking){options.salute=null;env.sound.cancel()}
  cancel(false);state.talking=n;beforeDark??={yaw:runner.p.yaw,pitch:runner.p.pitch}
  if(a.legacy)options.salute=a.legacy
  state.visited=state.visited.filter(i=>i!==n).slice(-63).concat(n)
  if(!B.listen.has(n))B.act(n,'listen')
  if(!a.step)state.focus=n
  figures.mark(B,n);save()
  ui.open('talk',n,true)
  if(!quiet&&voices[n]&&env.sound.pref.enabled&&env.sound.pref.speech)env.sound.clip(voices[n]).catch(()=>{})
 }
 function two(a,b){
  return a?.a.type==='near'&&b?.a.type==='near'&&plates.passage(a.n,b.n)||exchange(W,B,a,b,minute())
 }
 function heardOnStreet(dt,hidden,u,v,runner,q){
  if(hidden||!state.chatter||state.guide||!note.hidden||runner.p.speed>.48||Math.abs(runner.p.floor-q.y)>.64){
   ear.hidden=true;heard='';return 0
  }
  let row=null,dist=8
  for(let i=0;i<stops.length;i+=2){
   const a=figures.slots[i],b=figures.slots[i+1]
   if(!a||!b||!a.a.who.includes(b.n)||!b.a.who.includes(a.n))continue
   const x=a.u-u,z=(a.v+b.v)*.5-v,d=hypot(x,z)
   const yaw=q.a+runner.p.yaw
   if(d<1.14||d>5.55||(x*sin(yaw)-z*cos(yaw))/d<.63||d>=dist)continue
   row=[a,b];dist=d
  }
  if(!row){ear.hidden=true;heard='';return 0}
  const sig=row[0].n+'-'+row[1].n+'-'+Math.floor(minute()/4)
  if(sig!==heard){
   excerpt=two(row[0],row[1]);heard=sig;cue=0;part=-1
  }
  if(!excerpt){ear.hidden=true;return 0}
  cue+=dt
  if(cue<.24){ear.hidden=true;return 0}
  const index=Math.floor((cue-.24)/5.65)%6
  if(index>=4){ear.hidden=true;return 0}
  const line=excerpt.turns[index]
  if(index!==part){
   ear.querySelector('b').textContent=W.first(line.n)
   ear.querySelector('span').textContent=line.line
   part=index
  }
  ear.hidden=false
  return (cue-.24)%5.65<Math.min(5.1,line.line.length*.14+.45)?line.n:0
 }
 function tick(dt,block){
  if(!enabled)return
  const {options,level,runner,air,journey,hunt,trial,reduced,hud}=actual()
  if(air||journey||hunt||trial)cancel()
  const shared=ctx.islandClock?.()
  if(shared&&!block&&!state.plan&&!state.guide){
   const modeChanged=state.mode!==shared.mode
   state.seconds=shared.seconds;state.mode=shared.mode
   if(modeChanged||minute()!==minuteLast){reassign(false);if(minute()%15===0)save()}
  }else if(!block&&!state.plan&&!state.guide&&dt>0&&state.speed>0){
   state.seconds+=dt*state.speed
   if(state.seconds>=86400){state.seconds%=86400;state.mode=(state.mode+1)%3}
   if(minute()!==minuteLast){reassign(false);if(minute()%5===0)save()}
  }
  options.kazSeconds=state.seconds
  const p=runner.p,q=level.q,{u,v}=q.uv(p.x,p.z)
  const hidden=!!(block||air||journey||hunt||trial||hud.hasAttribute('data-clean'))
  note.hidden=hidden||performance.now()>toast||!note.textContent
  compass.hidden=hidden
  door.disabled=!!(air||journey||hunt||trial)
  const talking=state.talking
  const visible=!air&&!journey&&Math.abs(u)<64&&Math.abs(v-20)<82
  const speaking=heardOnStreet(dt,hidden,u,v,runner,level.q)
  figures.tick({dt,u,v,visible,reduced,look:state.face,talking,speaking})
  if(talking&&block&&!panel.hasAttribute('data-table')){
   const a=figures.get(talking)
   if(a)keepInView(a,dt)
  }
  if(hidden)nav.hidden=true
 }
 function aim(p){return figures?.aim(p)||null}
 function look(){
  if(!enabled||panel.open||compass.hidden)return
  const p=actual().runner.p,z=aim(p),g=state.guide
  state.face=z?.citizen||0
  const n=state.face||state.focus,here=figures.get(n)
  const txt=g?'案内を止める':state.face?W.first(state.face)+'と話す':n&&here?W.first(n)+'のところへ':'通りを歩く'
  if(txt!==$('kz-name').textContent)$('kz-name').textContent=txt
  if(!g){nav.hidden=true;return}
  let remain=meters(g.nodes[g.idx],p)
  for(let j=g.idx+1;j<g.nodes.length;j++)remain+=meters(g.nodes[j-1],g.nodes[j])
  const next=W.first(g.n)+'のところへ　'+Math.round(remain)+' m　×'
  if(nav.textContent!==next)nav.textContent=next
  nav.hidden=false
 }
 function key(e){
  if(!enabled)return false
  if(panel.open){
   if(['kz-table','kz-craft'].includes(e.target?.id)&&e.target.modelKey&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))e.target.modelKey(e)
   e.stopImmediatePropagation()
   if(e.isComposing)return true
   if(e.code==='Escape'||e.code==='KeyU'&&!e.target.closest('input,select,textarea')&&!e.ctrlKey&&!e.metaKey){
    e.preventDefault();if(!e.repeat)ui.close()
   }
   return true
  }
  if(env.occupied()||e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return false
  if(e.code==='KeyI'&&!ear.hidden&&excerpt){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)ui.open('listen',excerpt.first,false,excerpt);return true}
  if(e.code==='KeyU'){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat){
    if(!door.disabled)ui.open('town',state.t)
    else env.msg('着地するか、今の移動や遊びを終えると待ち合わせできます。')
   }
   return true
  }
  if(state.guide&&['Escape','KeyE'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();cancel(true);return true}
  return false
 }
 const ctx={W,C,exchange:two,kitchen:plates,state,voices,env,minute,here,visit,address,event,save,hello,release,trip,walkTo,setTime,cancel,toast:htmlToast,
  cast:()=>cast,figures:()=>figures,snapshot,lessons,tickets,inspect:(canvas,n,angle,tilt)=>{
   if(!inspection)inspection=loupe(env.renderer)
   const row=W.rows[n-1],tint=parseInt(A.clothes[W.look(n).cloth],16)
   inspection.draw(canvas,row[2],Number.isFinite(tint)?tint:0x157770,angle,tilt)
  },get book(){return B},
  update(n){figures?.mark(B,n);save()},
  merge(data){B=join(W,B,data);lessons.importRows(data.trades);tickets.restore(data.tickets);plates.restore(data.plates);figures?.mark(B);save()},
  photo(n){if(!portrait)portrait=portraitStudio(env.renderer);return portrait.capture(n)}
 }
 const ui=directory(ctx)
 door.addEventListener('click',()=>{if(enabled&&!env.occupied())ui.open('town',state.t)})
 $('kz-watch').onclick=()=>ui.open('clock',state.t)
 $('kz-visit').onclick=()=>{
  if(state.guide)cancel(true)
  else if(state.face)hello(state.face)
  else if(state.focus&&cast.lead)walkTo(state.focus)
  else ui.open('town',state.t)
 }
 nav.onclick=()=>cancel(true)
 ear.onclick=()=>{if(excerpt)ui.open('listen',excerpt.first,false,excerpt)}
 addEventListener('hashchange',()=>{
  const q=C.parse(location.hash)
  if(!q)return
  if(panel.open)ui.close(false)
  state.plan=null;state.mode=q.mode;state.seconds=q.minute*60;state.focus=q.n
  spawn={n:q.n,table:q.table};env.go(q.t-1,'street')
 })
 addEventListener('pagehide',()=>{if(enabled)save()})
 return {intro,arrive,leave,tick,key,look,aim,hello,cancel,walk,nextLight,get open(){return panel.open},ctx,ui}
}

