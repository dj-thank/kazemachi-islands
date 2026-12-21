import * as T from 'three'
import {cityLevel} from './settlements.mjs'
import {flight} from './soar.mjs'
import {trainTrip} from './travel.mjs'
import {metroPanel} from './metro-ui.mjs'
import {townSound} from './soundscape.mjs'
import {letterCourse,collectLetters,letterArt,trailInfo} from './lost-letters.mjs'
import {flightHud} from './sky-hud.mjs'
import {describeSite,airPose} from './airchart.mjs'
import {neighbor} from './quayside.mjs'
import {skyLife} from './sky-life.mjs'
import {airCourse,ringRun,ringTrack} from './air-rings.mjs'
import {fmt,districts} from './atlas.mjs'
import {portPaths,townPaths,walker,stopsOnFoot} from './footpaths.mjs'
import {radar} from './walk-map.mjs'
import {footMenu} from './fps-menu.mjs'
const $=id=>document.getElementById(id)
const {sin,hypot,abs,max,min,PI:pi}=Math
const movement=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','ShiftLeft','ShiftRight'])
const actions=new Set(['KeyL','KeyN','KeyV','KeyB','KeyJ','KeyQ','KeyP','KeyC','KeyR','KeyT','KeyH','KeyM','KeyG','KeyE','KeyF','Space','Escape','Slash','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7'])
export const walkRoute=hash=>{
 if(!hash||hash==='#fps')return [-1,'market']
 const at=/^#fps\/(\d{3})\/(lookout|station|street|band)$/.exec(hash)
 if(at&&districts[+at[1]-1]){
  const id=+at[1]-1
  if(at[2]!=='lookout'||id===0||id>=50)return [id,at[2]]
 }
 const k=/^#fps\/([a-z]+|\d{3})$/.exec(hash)?.[1]
 if(k&&districts[+k-1])return [+k-1]
 if(stopsOnFoot.some(p=>p.key===k)||['station','street','band'].includes(k))return [-1,k]
 return null
}

export function firstPerson({canvas,renderer,field,available,prepare,restore,action,stepSound,chat,photo,light,audio,route}){
 const camera=new T.PerspectiveCamera(72,1,.046,7400),hud=$('walking'),pad=$('footPad')
 const map=radar($('footMap')),held=new Set(),poses=new Map()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let active=false,runner=null,level=null,world=null,current='',context=null,look=null,at=0
 let journey=null,sky=null,air=null,touchRise=0,pulse=0,leg=null,trial=null,track=null,hunt=null,papers=null
 const lastEye=new T.Vector3()
 const options={flight:null,lite:false,destination:null,delivery:null,pin:null}
 let input=matchMedia('(pointer:coarse)').matches?'touch':'mouse'
 let locked=false,requesting=0,explicitRelease=false
 let clock=0,frames=0,quietAt=0,messageAt=0,priorStep=0,lensScale=1
 const stick={id:null,x:0,y:0}
 const clean=()=>hud.removeAttribute('data-clean')
 const msg=(t,ms=2370)=>{
  if(!active||!t)return
  $('footMessage').textContent=t;$('footMessage').hidden=false;messageAt=performance.now()+ms
 }
 function hint(ms=6400){
  quietAt=performance.now()+ms;hud.removeAttribute('data-quiet')
  $('footLook').textContent=locked?'Esc でマウスを解放':'クリックで見回す'
 }
 function setInput(k){if(k===input)return;input=k;hud.dataset.input=k;hint()}
 function releaseStick(){
  stick.id=null;stick.x=stick.y=0;$('footKnob').style.transform='none'
 }
 function clear(){
  held.clear();look=null;touchRise=0;flightView.resetInput();releaseStick();runner?.stop();air?.stop()
 }
 function unlock(){
  requesting++
  if(document.pointerLockElement===canvas){explicitRelease=true;document.exitPointerLock()}
 }
 function wait(){clear();unlock();clean()}
 function wake(){canvas.focus({preventScroll:true});hint()}
 const flightView=flightHud({takeoff,activities:localActivities,route:fly,assist,vertical:(n,tap=0)=>{touchRise=n;pulse=tap*.22}})
 const sound=townSound({active:()=>active,caption:(text,t)=>metro.caption(text,t),externalMute:audio,footstep:stepSound})
 const menu=footMenu({wake,wait,change:go,fly,pin:steerTo,quit,info:()=>({field:sky,at:camera.position,id:level.id,air,book:life.book,delivery:options.delivery,pin:options.pin}),chat:toChat,photo:()=>photo(level.name(runner.p.x,runner.p.z)),reset,resize})
 const metro=metroPanel({waiting:wait,wake,info:()=>({field:sky,level,air,journey,person:runner?.p,delivery:options.delivery,phase:light(false)}),travel:fromStation,exit:leaveTrain,stop:halt,local:localActivities,light:()=>menu.light(light(true)),sound,message:msg})
 const life=skyLife({sound,metro:target=>metro.open('route',target),wait,wake,salute:a=>{options.salute=a},depart,fly,circuit,stopRace,trail:streetWalk,walking:()=>!!hunt,goMenu:()=>menu.open(),field:()=>sky,current:()=>level.id,
  airborne:()=>!!air,touring:()=>!!trial,message:msg,refresh:refreshLife})
 const chatBox=$('social')
 let radio=false
 function closeRadio(again=true){
  if(!radio)return
  radio=false;chat('close');document.body.classList.remove('inChat')
  chatBox.removeAttribute('role');chatBox.removeAttribute('aria-modal')
  hud.inert=false
  if(again&&active)wake()
 }
 function toChat(){
  if(!active||radio)return
  wait();radio=true;hud.inert=true
  document.body.classList.add('inChat')
  chatBox.setAttribute('role','dialog');chatBox.setAttribute('aria-modal','true')
  $('radioFrom').textContent=(journey?'移動を一時停止中':air?'飛行を一時停止中':'一人称')+'　·　'+(level.id<0?'交流広場':world.title)
  $('radioQuay').hidden=level.id>=0||!!air||!!journey
  chat('open')
  $('closeChat').focus({preventScroll:true});chatBox.scrollTop=0
 }
 function meet(id){
  if(!radio)return false
  closeRadio()
  if(air||id!==level.id)fly(id)
  return true
 }
 $('radioQuay').onclick=()=>{if(radio&&!air&&level.id<0){closeRadio(false);quit();chat('plaza')}}
 $('radioBack').onclick=()=>closeRadio()
 function refreshLife(b){
  options.book=b
  options.delivery=b.job?{...b.job,to:b.job.at===level.id?b.job.to:b.job.at}:null
  if(sky)flightView.cargo(b,sky,level.id)
 }
 const overlay=()=>menu.visible||life.visible||metro.visible||radio
 canvas.tabIndex=-1
 function fallback(){
  if(active&&!overlay()&&!locked){
   hint(9000)
   $('footLook').textContent='ドラッグで見回す'
   msg('この画面では、ドラッグか矢印キーで見回せます。',3100)
  }
 }
 async function lock(){
  if(!active||overlay()||locked||input==='touch')return
  if(!canvas.requestPointerLock)return fallback()
  const request=++requesting
  try{await canvas.requestPointerLock()}catch{if(request===requesting)fallback()}
 }
 document.addEventListener('pointerlockchange',()=>{
  const own=document.pointerLockElement===canvas
  if(!own&&!locked)return
  locked=own
  if(own&&(!active||overlay())){unlock();return}
  look=null;hud.dataset.locked=String(own)
  if(!own){
   held.clear();runner?.stop()
   if(active&&!explicitRelease){clean();hint(12000);msg('マウスを解放しました。クリックで再開できます。')}
   explicitRelease=false
  }else{explicitRelease=false;hint(3800)}
 })
 document.addEventListener('pointerlockerror',fallback)
 const lookBy=(x,y,sensitivity)=>{
  if(!Number.isFinite(x+y)||!active||overlay())return
  if(trial&&Math.abs(x)+Math.abs(y)>2)trial.r.held=.76
  const aim=journey||air||runner
  aim.turn(x*sensitivity,-y*sensitivity)
 }
 window.addEventListener('mousemove',e=>{
  if(!active||!locked||overlay())return
  lookBy(e.movementX,e.movementY,.00215*menu.prefs.sense)
 },true)
 function gamePointer(e){
  if(radio){e.stopImmediatePropagation();if(e.type==='pointerdown')closeRadio();return}
  if(!active||overlay())return
  e.stopImmediatePropagation()
  if(e.cancelable)e.preventDefault()
  if(locked)return
  const touch=e.pointerType==='touch'
  if(e.type==='pointerdown'){
   if(e.button!==0||look)return
   setInput(touch?'touch':'mouse')
   canvas.focus({preventScroll:true})
   look={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0}
   try{canvas.setPointerCapture(e.pointerId)}catch{}
  }else if(look?.id===e.pointerId){
   if(e.type==='pointermove'){
    const x=e.clientX-look.x,y=e.clientY-look.y
    look.x=e.clientX;look.y=e.clientY;look.distance+=hypot(x,y)
    lookBy(x,y,menu.prefs.sense*(touch?2.65/max(330,min(innerWidth,innerHeight)):2.49/max(436,innerHeight)))
    if(look.distance>16)quietAt=min(quietAt,performance.now()+2600)
   }else{
    const tap=look.distance<5&&e.type==='pointerup';look=null
    if(tap&&!touch)lock()
   }
  }
 }
 for(const event of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,gamePointer,true)
 for(const ev of ['contextmenu','wheel','dblclick'])canvas.addEventListener(ev,e=>{if(active){e.stopImmediatePropagation();e.preventDefault()}},{passive:false,capture:true})
 function steer(e){
  const r=pad.getBoundingClientRect(),radius=r.width*.31
  let x=(e.clientX-r.left-r.width/2)/radius,y=(e.clientY-r.top-r.height/2)/radius
  const size=hypot(x,y)
  if(size<.1)x=y=0
  const m=max(1,size)
  stick.x=x/m;stick.y=y/m
  $('footKnob').style.transform='translate('+stick.x*radius+'px,'+stick.y*radius+'px)'
 }
 pad.onpointerdown=e=>{
  if(stick.id!=null||e.button!==0)return
  e.preventDefault();stick.id=e.pointerId;pad.setPointerCapture(e.pointerId);steer(e)
 }
 pad.onpointermove=e=>{if(stick.id===e.pointerId)steer(e)}
 pad.onpointercancel=pad.onpointerup=pad.onlostpointercapture=e=>{if(e.pointerId===stick.id)releaseStick()}
 pad.oncontextmenu=e=>e.preventDefault()
 $('footJump').onpointerdown=e=>{if(!e.button&&active){e.preventDefault();runner.jump()}}
 $('footJump').onclick=e=>{if(!air&&!e.detail)runner?.jump()}
 const snap=()=>{
  const {x,z,yaw,pitch,floor}=runner.p
  return {x,z,yaw,pitch,floor,key:current}
 }
 function resize(){
  if(!active)return
  const w=innerWidth||1,h=innerHeight||1,p=menu.prefs
  camera.aspect=w/h
  camera.fov=min(99,2*Math.atan(Math.tan(p.fov*pi/360)*max(1,.715/camera.aspect))*180/pi)
  camera.updateProjectionMatrix()
  lensScale=p.lite?min(.84,1080/max(w,h)):min(devicePixelRatio||1,1.38,2048/max(w,h))
  renderer.setPixelRatio(lensScale)
  renderer.setSize(w,h,false)
 }
 function releaseTrain(){
  if(!journey)return
  journey=options.journey=null
  sound.hushBell()
  options.destination=null;metro.set(null)
  $('footRegion').textContent=(level.id<0?'大環港':fmt(level.id)+' 地区')+'　·　一人称'
  clear();context=null
 }
 function halt(){
  if(!journey)return
  const cursor=journey.cursor
  if(!cursor)return
  runner.reset(cursor);releaseTrain();priorStep=0
  wake();msg('案内を終了しました')
 }
 function leaveTrain(){
  if(!journey)return
  const p=journey.pose
  camera.position.copy(p.pos);releaseTrain();sound.cancel()
  board(p.pos);air.options.yaw=p.yaw;air.options.pitch=Math.max(-1,Math.min(p.tilt,1))
  mode();wake();msg('自由飛行　·　F で近くの街に着地')
 }
 function fromStation(to,walking=false){
  if(air||journey||!active)return
  const ride=trainTrip(sky.rail,level,runner.p,to,walking,(event,j)=>{
   if(event==='step')sound.stamp(true)
   else if(event==='station'&&j.walking)life.ledger.crossBridge()
   else if(event==='bell')sound.chime()
   else if(['depart','walk','arrive'].includes(event))sound.sample(event,false)
  })
  if(!ride){wake();msg('ここからは道をたどれません。R で出発地点に戻ると駅へ行けます。',4800);return}
  endWalk();endTrial();clear();clean();wake();context=null
  journey=options.journey=ride;options.destination=to;options.pin=null;options.attention=null
  metro.set(journey);$('footMessage').hidden=true
 }
 function groundMode(){
  releaseTrain()
  endWalk();endTrial();leg=null;air=null;options.flight=null;options.destination=null;options.pin=null
  flightView.state('',level.id)
  camera.near=.042*world.s;camera.updateProjectionMatrix()
 }
 function reset(key=current){
  groundMode()
  current=key;runner.reset(level.spawn(key));clear();priorStep=0;context=null
  hint();menu.set(level.id,key);msg('出発地点に戻りました')
  route(level.id,current)
 }
 function detach(){
  clear()
  if(!active)return
  poses.set(level.id,snap());active=false
  hud.hidden=true;document.body.classList.remove('onFoot')
  restore(level.id)
 }
 function quit(){
  if(!active)return
  closeRadio(false);metro.close(false);releaseTrain();sound.turnOff();menu.close();life.close(false);wait();endWalk();endTrial();air=null;leg=null;options.flight=null;sky?.leave();detach();context=null
 }
 function go(id,key,remember=false,landing=null,travelled=null){
  if(id!==-1&&!districts[id])return
  closeRadio(false);metro.close(false);releaseTrain();life.close(false);menu.close();if(active)detach()
  sound.sync()
  const {city,d}=prepare(id)
  sky=field();sky.bind(id,city)
  world=sky.site(id);level=cityLevel(id===-1?portPaths():townPaths(d,city))
  const prev=remember&&poses.get(id)
  current=prev?.key||key||(id===-1?'market':'start')
  runner=walker(level,current)
  if(prev&&level.ground(prev.x,prev.z,prev.floor)!=null)runner.reset(prev)
  if(landing)runner.reset(landing)
  camera.userData.onFoot=true
  camera.near=.042*world.s;camera.far=7400
  active=true;at=performance.now();context=null;frames=clock=priorStep=0
  hud.hidden=false;hud.dataset.input=input;hud.dataset.locked=String(locked)
  hud.dataset.district=id<0?'port':fmt(id)
  document.body.classList.add('onFoot')
  $('footRegion').textContent=(id<0?'大環港':fmt(id)+' 地区')+'　·　一人称'
  $('footMessage').hidden=true;$('footAct').hidden=true;$('footHz').textContent='—'
  menu.set(id,current);menu.light(light(false));groundMode()
  const receipt=life.visit(id,travelled)
  clean();wake();resize();route(id,current);tick(0)
  return receipt
 }
 function toggle(){
  if(active){quit();return}
  const info=available()
  if(info)go(info.id,info.key,!info.key)
 }
 function localActivities(tab='play'){
  if(journey)return metro.open('journey')
  if(active&&!overlay())life.open(tab)
 }
 function endWalk(){
  if(!hunt)return
  papers.dispose();hunt=papers=null;context=null
  hud.removeAttribute('data-trail')
  $('ringPanel').hidden=$('gateCue').hidden=true
 }
 function streetWalk(){
  if(!active||air||overlay())return
  if(hunt){endWalk();msg('手紙集めを終了しました');return}
  const plan=letterCourse(level,runner.p,life.book.letters[world.id]||0)
  if(!plan){msg('道が狭いようです。広場に出てから始めよう。');return}
  hunt=collectLetters(plan)
  papers=letterArt(sky,world,hunt)
  hud.setAttribute('data-trail','')
  $('ringPanel').hidden=false;$('footAct').hidden=true
  $('autoBank').textContent=input==='touch'?'終了':'終了　E'
  msg('光る道を歩いて、空から落ちた手紙を5通集めよう',2700)
  walkQuest(runner.p,0)
 }
 function walkQuest(p,dt){
  const hit=hunt.step(p,dt),s=hunt.s
  papers.update(sky.time,p,hit)
  if(s.complete){
   const prize=life.ledger.trail(world.id)
   endWalk();refreshLife(life.book)
   msg('手紙を5通見つけました！　＋'+prize+' コイン',4250)
   return
  }
  const {delta,distance}=trailInfo(s,p)
  if(hit||!dt)$('ringPanel').querySelector('small').textContent='手紙　'+s.index+' / 5'
  const count=$('ringPanel').querySelector('b'),txt='次まで '+distance+' m'
  if(count.textContent!==txt)count.textContent=txt
  const cue=$('gateCue')
  cue.hidden=Math.abs(delta)<.34
  if(!cue.hidden)cue.style.transform='translate(-50%,-50%) rotate('+(delta<0?-90:90)+'deg) translateY(-65px)'
 }
 function endTrial(){
  if(!trial&&!track)return
  if(track){track.dispose();sky.setTour(null);track=null}
  trial=null;options.ring=null;flightView.ringState(null)
 }
 function stopRace(){
  if(!trial)return
  endTrial();air?.cancel();mode()
  msg('輪くぐりを終了しました。F で着地できます。')
 }
 function assist(){
  if(hunt)return streetWalk()
  if(!trial?.r.ready)return
  trial.r.assisted=!trial.r.assisted;trial.r.held=0
  msg(trial.r.assisted?'旋回補助 ON　前に進むと輪に向かいます':'旋回補助 OFF　自分で輪を目指そう',1800)
 }
 function circuit(id){
  if(!active||air||id!==level.id)return
  board()
  const plan=airCourse(world,camera.position)
  trial=ringRun(plan);track=ringTrack(sky.root,sky.material,plan)
  sky.setTour(track);air.climb(plan.path)
  options.ring=trial.r;mode()
 }
 function depart(id){
  if(!active||air||!world.services.includes(id))return
  const service=sky.traffic.services.find(s=>s.a===world&&s.b.id===id||s.b===world&&s.a.id===id)
  if(!service)return
  board();leg.taxi=true;air.route(id,null,true,service);mode()
 }
 function board(origin){
  if(air)return
  endWalk()
  const p=runner.p
  leg={from:level.id,distance:0,taxi:false}
  // A title shot, a follow camera or a recent teleport can leave the render
  // camera far from the player. Start from the live eye, or the train seat.
  const eye=origin||world.place(new T.Vector3(p.x,p.height+p.jump,p.z))
  air=flight(sky,eye,world,p.yaw-world.rot,p.pitch)
  options.flight=air;options.attention=null;context=null;clear();clean();hint(5000)
  $('footAct').hidden=true;$('footMessage').hidden=true
 }
 function mode(){
  const t=air?.progress
  if(t)$('footMessage').hidden=true
  flightView.state(air?t?.cab?'cab':t?.style||'free':'',level.id)
  flightView.ringState(options.ring)
  options.destination=t?.to.site.id??options.pin?.site.id??options.delivery?.to??null
 }
 function manual(){
  const route=air.progress
  if(route?.style==='route')options.pin=route.to
  leg.taxi=false;air.cancel();mode()
 }
 function steerTo(pin){
  if(!active||overlay())return
  endTrial()
  if(air)manual()
  else if(pin){board();air.launch()}
  options.pin=pin
  mode()
  msg(pin?describeSite(pin.site)+'　·　矢印を追って飛ぼう':'目印を消しました')
 }
 // The harbour overlook is a live camera. When a pilot takes over, keep
 // that same world position and bearing instead of returning to the pier.
 function flyFromView(origin,look){
  if(!active||air||journey||overlay())return
  board(origin)
  Object.assign(air.options,airPose(look))
  mode()
  msg(input==='touch'?'自動前進で飛ぶ　なぞって方向転換　長押しで上下':'W で前進　Space で上昇　Q で下降',4800)
 }
 function takeoff(){
  if(!active||overlay())return
  if(journey)return leaveTrain()
  if(!air){
   const easy=hud.hasAttribute('data-palm')
   board();air.launch(easy)
   msg(easy?'自動前進で飛ぶ　なぞって方向転換　長押しで上下':input==='touch'?'左で移動　右で見回す　↑↓ で昇降':'W で前進　Space で上昇　Q で下降',easy?5600:3000)
  }else if(trial){stopRace();return}
  else if(air.progress){manual();msg('自分で操縦できます')}
  else{clear();air.land()}
  mode()
 }
 function fly(id,key){
  if(!active||!Number.isInteger(id)||id< -1||id>=districts.length)return
  const ground=!air&&!journey
  if(journey)leaveTrain()
  endTrial();board();clear()
  leg.taxi=false;options.pin=null
  air.route(id,key,ground);mode()
 }
 function actionInReach(p){
  if(hunt)return null
  const zone=level.interact(p)
  if(zone&&!Number.isInteger(zone.district))return zone
  const friend=neighbor(sky.actors(),p)
  return friend&&(!zone||Math.hypot(friend.person.point.x-p.x,friend.person.point.z-p.z)<3.3)?friend:zone
 }
 function perform(){
  if(!active||overlay())return
  if(journey){if(journey.stage==='enroute'&&journey.walking){journey.toggle();return}return metro.open('journey')}
  if(hunt)return streetWalk()
  if(air){
   if(trial){if(trial.r.ready)assist();return}
   if(air.progress){manual();return}
   if(flightView.selected)return fly(flightView.selected.id)
   return takeoff()
  }
  const act=actionInReach(runner.p)
  if(!act){msg('行き先は P のメニューから選べます');return}
  if(act.metro)return metro.open(act.metro==='train'?'route':act.metro)
  if(act.person)return life.open('chat',act.person)
  if(act.panel)return localActivities(act.panel)
  if(Number.isInteger(act.district))return fly(act.district)
  if(act.obj?.name==='p_lift'){
   const upper=runner.p.floor<3.5
   reset(upper?'upper':'lower')
   msg(upper?'上のホームに着きました':'下のホームに着きました')
   return
  }
  const note=action(act,quit)
  sky.changed()
  if(note)msg(note)
 }
 function back(){if(air||level.id>=0)fly(-1,'market');else quit()}
 $('footStart').onclick=$('footStartTown').onclick=toggle
 $('footOut').onclick=quit;$('footBack').onclick=back
 $('footAct').onclick=perform
 $('footLight').onclick=()=>menu.light(light(true))
 $('footLock').onclick=()=>{canvas.focus({preventScroll:true});lock()}
 function keydown(e){
  if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return
  const k=e.code||e.key
  if(metro.intercept(e))return
  if(radio){
   if(k==='Escape'||k==='KeyC'&&!e.target.closest?.('input,select,textarea,[contenteditable=true]')){
    e.stopImmediatePropagation();e.preventDefault()
    if(e.repeat)return
    if(k==='Escape'&&!$('postOptions').hidden)$('optionsDone').click()
    else closeRadio()
   }
   return
  }
  if(life.visible){
   if(k==='KeyJ'||k==='Escape'){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)life.close()}
   else if(k==='KeyE'){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)life.reply()}
   else if(k!=='Enter'&&k!=='Space'&&k!=='Tab')e.stopImmediatePropagation()
   return
  }
  if(menu.visible){
   if(e.target.id==='airMap'&&menu.chart.key(e)){e.stopImmediatePropagation();e.preventDefault();return}
   if(k==='KeyB'&&!e.repeat&&!e.target.closest?.('input,textarea,select')){e.stopImmediatePropagation();e.preventDefault();if($('footMenu').hasAttribute('data-chart'))menu.close(true);else $('footChart').click();return}
   if(k==='Escape'){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)menu.close(true);return}
   if(e.target.closest?.('input,textarea,select'))return
   e.stopPropagation()
   if(k==='KeyP'&&!e.repeat&&!e.target.closest?.('input,textarea,select')){e.preventDefault();menu.close(true)}
   return
  }
  if(e.target.closest?.('input,textarea,select,[contenteditable=true]'))return
  if(!active){
   if(k==='KeyV'&&!e.repeat&&available()){e.preventDefault();e.stopImmediatePropagation();toggle()}
   return
  }
  if(e.target.id==='footMapBox'&&(k==='Enter'||k==='Space')){e.preventDefault();e.stopImmediatePropagation();menu.open('chart');return}
  if(!actions.has(k)&&!movement.has(k))return
  e.preventDefault();e.stopImmediatePropagation()
  if(movement.has(k)||air&&(k==='Space'||k==='KeyQ')){
   if(!e.repeat){held.add(k);setInput('mouse')}
   return
  }
  if(e.repeat)return
  if(journey&&['KeyB','KeyP','KeyJ','Slash','Escape'].includes(k)){
   if(k==='Escape'&&locked){unlock();return}
   return metro.open('journey')
  }
  if(journey&&k==='Space'){journey.boost=!journey.boost;return}
  switch(k){
   case 'KeyV':quit();break
   case 'Space':runner.jump();break
   case 'KeyE':perform();break
   case 'KeyF':takeoff();break
   case 'KeyQ':break
   case 'KeyJ':localActivities();break
   case 'KeyN':metro.open();break
   case 'KeyL':metro.open('audio');break
   case 'KeyM':sound.mute();msg(sound.pref.enabled?'音を戻しました':'消音中');break
   case 'KeyH':hud.toggleAttribute('data-clean');break
   case 'KeyC':toChat();break
   case 'KeyG':back();break
   case 'KeyR':reset();break
   case 'KeyP':menu.open();break
   case 'KeyB':menu.open('chart');break
   case 'Slash':menu.open(true);break
   case 'KeyT':menu.light(light(true));break
   case 'Escape':if(locked){explicitRelease=false;document.exitPointerLock()}else if(hud.hasAttribute('data-clean'))clean();else menu.open(true);break
   default:{
    const n=Number(k.slice(5))
    if(n<5)go(-1,stopsOnFoot[n-1].key);else go([2,1,5][n-5])
   }
  }
 }
 addEventListener('keydown',keydown,true)
 addEventListener('keyup',e=>{held.delete(e.code)},true)
 addEventListener('blur',()=>{if(active)clear()})
 document.addEventListener('visibilitychange',()=>{if(active){clear();clock=frames=0}})
 const down=k=>Number(held.has(k))
 const pos=new T.Vector3()
 function tick(raw){
  if(!active)return
  const p=runner.p,prefs=menu.prefs,now=performance.now()
  const dt=now-at<5?0:min(.132,max(0,raw))
  options.lite=prefs.lite;options.phase=light(false)
  life.tick(sky.time);menu.tick(sky.time)
  if(!overlay()){
   const gimbal=journey||air||runner
   gimbal.turn((down('ArrowRight')-down('ArrowLeft'))*dt*1.81,(down('ArrowUp')-down('ArrowDown'))*dt*1.32)
   const walk=down('KeyW')-down('KeyS')-stick.y,side=down('KeyD')-down('KeyA')+stick.x
   const rush=held.has('ShiftLeft')||held.has('ShiftRight')||hypot(stick.x,stick.y)>.93
   if(journey){
    const arrived=journey.update(dt,{forward:walk,side,rush})
    if(arrived){
     const receipt=journey.receipt(),atHome=arrived.id===journey.from.id
     const result=go(arrived.id,arrived.id<0?'terrace':'start',false,arrived.q.station,atHome?null:receipt)
     msg(result||arrived.site.title+' に到着しました',3350);return
    }
   }else if(air){
    const rise=down('Space')-down('KeyQ')+(touchRise||Math.sign(pulse))
    if(pulse)pulse=Math.sign(pulse)*max(0,abs(pulse)-dt)
    const moving=Math.abs(walk)+Math.abs(side)+Math.abs(rise)>.036
    if(!trial&&air.progress&&moving)manual()
    lastEye.copy(air.options.position)
    const boost=!trial&&!air.progress&&rush&&moving&&life.ledger.boost(dt)
    if(trial)trial.aim(air,dt,!!(down('ArrowLeft')||down('ArrowRight')||down('ArrowUp')||down('ArrowDown')))
    const levelFlight=!trial&&hud.hasAttribute('data-palm')
    if(flightView.gliding&&(!levelFlight||air.limit||Math.abs(walk)+Math.abs(side)>.036))flightView.glide(false)
    const forward=flightView.gliding?1:walk
    const landing=air.advance(dt,{forward,side,rise,fast:rush,boost,levelFlight,ring:trial?.r.ready?world:null})
    leg.distance+=lastEye.distanceTo(air.options.position)
    if(landing?.key==='course'&&trial){
     trial.r.ready=true;mode()
     msg(input==='touch'?'スティックを前に倒して輪をくぐろう':'W を押し続けて輪をくぐろう。E で旋回補助を切替',2800)
    }else if(landing){
     const {site,key,point}=landing
     const note=go(site.id,key,false,point,leg)
     msg(note||(site.id<0?level.name(point.x,point.z):site.title)+' に着地しました',note?3900:2200)
     return
    }else if(trial?.r.ready&&trial.step(dt,lastEye,air.options.position)){
     if(trial.r.finished){
      const result=life.result(world.id,trial.r.seconds)
      endTrial();clear();mode()
      msg((result.better?'自己ベスト！　':'ゴール！　')+result.t.toFixed(2)+' 秒　＋'+result.value+' コイン',5100)
     }
    }
    if(air.limit&&now>messageAt)msg('風が強い空域です。街の方へ戻ろう')
    if(now>quietAt)hud.setAttribute('data-quiet','')
   }else{
   runner.step(dt,walk,side,rush)
   if(hunt)walkQuest(p,dt)
   if((p.speed>.15||locked)&&now>quietAt)hud.setAttribute('data-quiet','')
   if(p.jump===0&&p.distance-priorStep>(rush?1.88:1.43)){priorStep=p.distance;sound.stamp(rush)}
   const next=actionInReach(p)
   options.attention=next?.person??null
   if(context?.label!==next?.label||context?.number!==next?.number){
    $('footAct').hidden=!next
    if(next){
     $('footDest').textContent=next.label
     $('footNum').textContent=next.number?String(next.number).padStart(3,'0'):''
    }
   }
   context=next
   if(prefs.map&&!hud.hasAttribute('data-clean'))map(level,p,hunt?.s)
   const label=level.name(p.x,p.z)
   if($('footName').textContent!==label)$('footName').textContent=label
   }
   if(raw>0){clock+=raw;frames++}
   if(clock>=.65){$('footHz').textContent=String(max(1,Math.round(frames/clock)));clock=0;frames=0}
   if(now>messageAt&&!$('footMessage').hidden)$('footMessage').hidden=true
  }
  metro.update(journey,air)
  const street=level.q.uv(p.x,p.z)
  options.performance=sound.update(level.id,options.phase,journey,air,overlay()?0:dt,street.v>6&&street.v<40&&abs(street.u)<13,hypot(street.u-5.74,street.v-23.52))
  if(journey){
   const a=journey.pose
   camera.position.copy(a.pos)
   camera.rotation.set(a.tilt,-a.yaw,0,'YXZ')
   const near=.034*a.s
   if(Math.abs(camera.near-near)>.0006){camera.near=near;camera.updateProjectionMatrix()}
   camera.updateMatrixWorld()
   return
  }
  if(air){
   const a=air.options
   camera.position.copy(a.position)
   camera.rotation.set(a.pitch,-a.yaw,0,'YXZ')
   const f=air.proximity
   const near=min(.51,max(.006,min(f.dPort+.1,(f.score+1.3)*f.near.s)*.015))
   if(Math.abs(camera.near-near)>.0006){camera.near=near;camera.updateProjectionMatrix()}
   camera.updateMatrixWorld()
   if(!hud.hasAttribute('data-clean')&&!overlay())flightView.draw(sky,air,camera,prefs,options.delivery,options.ring,options.book,options.pin)
   return
  }
  const bob=prefs.bob&&!reduced.matches&&p.jump===0?.026*min(1,p.speed/3)*sin(p.distance*4.4):0
  pos.set(p.x,p.height+p.jump+bob,p.z)
  if(world.id>=0)pos.multiplyScalar(world.s).applyAxisAngle(up,world.rot).add(world.centre)
  camera.position.copy(pos)
  camera.rotation.set(p.pitch,world.rot-p.yaw,0,'YXZ')
  camera.updateMatrixWorld()
 }
 const up=new T.Vector3(0,1,0)
 return {get active(){return active},get lite(){return menu.prefs.lite},get paused(){return overlay()},
  camera,go,quit,toggle,tick,resize,options,closeRadio,meet,radioSound:()=>active&&radio&&sound.health==='ready'?sound:null,get talking(){return radio}}
}
