import * as T from 'three'
import {skyField} from './sky-field.mjs'
import {sharedSky} from './shared-sky.mjs'
import {skyLane} from './sky-lane.mjs'
import {cityWindow,rooftop,settle} from './sky-arrival.mjs'
import {ocean,ports,oceanTime,marketId} from './ocean-line.mjs'
import {rendezvous} from './rendezvous.mjs'
import {cruise,voyageSeconds,legAt,legs,lightAt,departureTime} from './cruise.mjs'
import {shopHere} from './market-day.mjs'
import {airScore} from './air-score.mjs'
import {windrider} from './windrider.mjs'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {createPort,stops} from './skyport.mjs'
import {pier,ink} from './pier.mjs'
import {read} from './social.mjs'
import {stories} from './chapters.mjs'
import {districts,fmt} from './atlas.mjs'
import {selector,fromStop,fromWalk,flyThrough,approach,adapt} from './fairway.mjs'
const $=s=>document.getElementById(s),clamp=T.MathUtils.clamp
const {cos:C,sin:S,PI:pi,min,max,hypot}=Math
const V=(...v)=>new T.Vector3(...v)
export function harbormaster({canvas,renderer,lib,base,clock,download,arrive,instant,hasStamp,avatar,social,drawer}){
 const port=createPort(lib),cam=new T.PerspectiveCamera(47,1,.22,7400)
 const lookout=cityWindow(port,lib,base)
 const sky=sharedSky(port,lookout,renderer)
 let realm=null
 const field=()=>realm??=skyField(port,lib,base,lookout)
 const orbit=new OrbitControls(cam,canvas)
 orbit.enabled=false;orbit.enableDamping=true;orbit.dampingFactor=.138;orbit.zoomToCursor=true
 orbit.minDistance=.36;orbit.maxDistance=2420;orbit.screenSpacePanning=true;orbit.zoomSpeed=1.19
 let active=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,time=2.1
 let id=0,lens=47,street=null,trip=null,restore=null,shown=false,started=false,untouched=true
 let pointer=null,hover=null,nextPick=0,dirty=true,touchCount=0
 let sunIndex=0,twilight=0,midnight=0,transit=null,sign=null,seekReturn=false
 const sound=airScore(),signs=[],pickSign=new T.Raycaster(),pickXY=new T.Vector2()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 port.scene.traverse(o=>{if(Number.isInteger(o.userData.streetShop))signs.push(o)})
 const root=$('skyPort'),tip=$('portTip'),keys=new Set()
 const stamps=()=>new Set(stories.filter(s=>hasStamp(s.id)||read('seal.'+s.id,false)===true).map(s=>s.id))
 let lit=null
 function refreshLights(){
  const state=stamps()
  port.showStamps(state);dirty=true
  const node=$('lightMessage')
  root.dataset.lamps=String(state.size)
  if(lit!=null&&state.size>lit.size){
   const latest=[...state].filter(n=>!lit.has(n)).at(-1)
   node.textContent=state.size===50?'50の街、すべての灯がともりました':fmt(latest)+' の灯がともりました　'+state.size+' / 50'
   node.hidden=false;sound.call(3)
   clearTimeout(refreshLights.hide)
   refreshLights.hide=setTimeout(()=>node.hidden=true,4400)
  }
  lit=state
 }
 addEventListener('storage',e=>{if(active&&(!e.key||e.key.startsWith('k500.fifty.seal.')))refreshLights()})
 let board=null,dragX=0,dragY=0,thruster=0,scroll=0
 const boarding=()=>!!board?.state
 const quay=rendezvous({port,lib,cam,social,invalidate:()=>{dirty=true}})
 let moored=null
 function refreshPost(){
  if(!quay.active)return
  $('showPost').setAttribute('aria-pressed',String(!$('social').hidden))
  quay.resize();dirty=true
 }
 function plaza(){
  if(!active||quay.active)return
  if(trip)free()
  if(street)street.auto=false
  if(boarding())board.state.auto=false
  clear();panels.close();clean(false);resetDrag();moored=shot();lookout.hide()
  street=null;untouched=false;id=-1
  root.dataset.mode='square';root.dataset.stop='-1'
  document.body.classList.add('square')
  $('quayBar').hidden=false
  social.dock()
  if($('social').hidden)drawer('social')
  quay.enter();refreshPost();controls();dirty=true;draw()
 }
 function disembark(){
  if(!quay.active)return
  quay.exit();drawer();social.undock();document.body.classList.remove('square')
  $('quayBar').hidden=true;$('notice').hidden=true
  if(/^#port[/-]talk$/.test(location.hash))try{history.replaceState(null,'','#port')}catch{}
  restore=moored;moored=null;recover()
 }
 $('showPlaza').onclick=plaza
 $('showSea').onclick=()=>visit(20)
 $('showPost').onclick=()=>drawer('social')
 $('leaveQuay').onclick=disembark
 const preferSky=()=>id===20||lookout.id>=0
 const panels=pier({go:n=>go(n,false),visit,stamps,atlas:()=>leave(null,true),preview:n=>reach(n),preferSky})
 $('oceanRide').onclick=()=>tour(false,true)
 $('firstTown').onclick=()=>reach(marketId)
 $('oceanBack').onclick=()=>visit(0)
 $('skyWide').onclick=()=>reach(lookout.id,true)
 $('skyPrev').onclick=()=>survey((lookout.id+districts.length-1)%districts.length)
 $('skyNext').onclick=()=>survey((lookout.id+1)%districts.length)
 $('skyNumber').onclick=()=>$('chooseTown').click()
 $('goDown').onclick=()=>{if(lookout.id>=0)go(lookout.id,true)}
 function reach(n,back=false){
  if(!active||!districts[n])return
  // When users have steered away from the starting viewpoint, keep their
  // own frame of reference. The route starts only at a matching viewpoint.
  const origin=back&&lookout.current?rooftop(lookout.current,cam.aspect):fromStop(20)
  const aligned=(back?lookout.id===n:id===20)&&cam.position.distanceToSquared(origin.eye)<.09&&orbit.target.distanceToSquared(origin.aim)<.09
  if(!aligned||instant()||paused||reduced.matches||street||trip||boarding()){
   if(back)visit(20);else survey(n)
   return
  }
  disembark();releaseClock();panels.close();resetDrag();clear()
  const site=lookout.show(n),lane=skyLane(site,cam.aspect)
  trip={type:'lane',age:0,duration:lane.duration,lane,back,d:site.d,hold:false}
  id=-1;restore=null;untouched=false
  $('pilotFill').style.transform='scaleX(0)'
  aim(lane.pose(back?1:0));resize();ui()
 }
 function finishLane(){
  if(trip?.type!=='lane')return
  if(trip.back)visit(20);else survey(trip.d.id)
 }
 function survey(n){
  if(!active||!districts[n])return
  disembark();releaseClock();panels.close();board?.hide();resetDrag()
  trip=null;restore=null;street=null;id=-1;untouched=true
  const site=lookout.show(n)
  clear();aim(rooftop(site,cam.aspect));resize();ui()
 }
 function overviewUI(){
  const freeLook=!street&&!trip&&!boarding(),city=lookout.current
  const area=freeLook&&id===20,preview=freeLook&&!!city
  root.dataset.find=area?'area':preview?'city':'none'
  $('showSea').setAttribute('aria-current',String(area))
  $('oceanTools').hidden=!area;$('skyPreview').hidden=!preview
  if(!area&&!preview)return
  $('portGlide').hidden=true;root.querySelector('.sky-views').hidden=true
  $('portHint').textContent=area?'島を選んで街の上空へ':'ドラッグで街を一周　·　降りて散策'
  if(preview){
   const d=city.d,button=$('skyNumber')
   button.querySelector('small').textContent=fmt(d.id)+' / 500'
   button.querySelector('b').textContent=d.name
   button.ariaLabel=fmt(d.id)+' '+d.name+'の上空。別の街を選ぶ'
   $('sectorName').textContent='街の上空'
  }
 }
 const select=selector(port,cam)
 const dialNormal=V(S(.248),0,C(.248)),dialCentre=V(0,188,0)
 const disk=new T.Plane().setFromNormalAndCoplanarPoint(dialNormal,dialCentre),where=V()
 function onWheel(x,y){
  if(cam.position.y< -13||cam.position.distanceTo(dialCentre)<165)return false
  pickXY.set(x/innerWidth*2-1,1-y/innerHeight*2);pickSign.setFromCamera(pickXY,cam)
  return !!pickSign.ray.intersectPlane(disk,where)&&where.distanceToSquared(dialCentre)<116*116
 }
 function skyIndication(n){
  sunIndex=n;root.dataset.sky=String(n);panels.album(n)
  for(const b of root.querySelectorAll('[data-light]'))b.setAttribute('aria-pressed',String(+b.dataset.light===n))
  sound.setLight(n)
 }
 function weather(n,now=false){
  if(trip)trip.cycle=false
  skyIndication(n)
  if(now||paused||reduced.matches){
   transit=null;twilight=+(n===1);midnight=+(n===2);port.mixLight(twilight,midnight)
  }else transit={at:0,start:[twilight,midnight],end:[+(n===1),+(n===2)]}
  dirty=true;cancelTip()
 }
 for(const b of root.querySelectorAll('[data-light]'))b.onclick=()=>weather(+b.dataset.light)
 const audioButton=$('portAudio')
 audioButton.onclick=async()=>{
  if(audioButton.disabled)return
  audioButton.disabled=true
  try{
   const on=await sound.set(!sound.active)
   audioButton.setAttribute('aria-pressed',String(on))
   audioButton.innerHTML=ink(on?'soundOn':'quiet')
   audioButton.ariaLabel=audioButton.title=on?'港の音を消す（M）':'港の音を鳴らす（M）'
  }catch{
   audioButton.ariaLabel=audioButton.title='音を再生できません。もう一度お試しください'
   $('portHint').textContent=audioButton.title
  }finally{audioButton.disabled=false}
 }
 function scanShop(){
  const next=street?shopHere(street.a):null,b=$('shopGate')
  if(sign?.id===next?.id)return
  sign=next;b.hidden=!sign
  if(!sign)return
  b.querySelector('b').textContent=fmt(sign.id)
  b.querySelector('span').textContent=sign.name+'へ'
  b.style.setProperty('--stand',sign.color)
  b.title=fmt(sign.id)+' '+districts[sign.id].name+'へ降りる（F）'
 }
 $('shopGate').onclick=()=>{if(active&&street&&sign)go(sign.id,false)}
 function cruiseUI(){
  const stops=trip.outer?ports:legs
  const index=trip.outer?ports.findLastIndex(([start])=>start<=trip.age):legAt(trip.age),t=Math.floor(trip.age)
  if(trip.leg!==index){
   trip.leg=index
   $('pilotName').textContent=stops[index][1]
   $('sectorName').textContent=trip.outer?'雲海大航路':'遊覧飛行'
  }
  const seek=$('rideSeek')
  if(!trip.scrub)seek.value=trip.age
  const ts=t+' / '+trip.duration+' 秒'
  if($('rideTime').textContent!==ts){$('rideTime').textContent=ts;seek.setAttribute('aria-valuetext',stops[index][1]+'、'+ts)}
 }
 const controls=()=>{orbit.enabled=active&&!quay.active&&!street&&!trip&&!boarding()&&!panels.opened()}
 const clear=()=>{pointer=null;touchCount=0;dragX=dragY=thruster=scroll=0;keys.clear();cancelTip()}
 function cancelTip(){hover=null;tip.hidden=true;canvas.style.cursor=''}
 function resize(){
  if(!active)return
  if(quay.active){refreshPost();return}
  cam.aspect=innerWidth/Math.max(1,innerHeight)
  if(boarding())boardFrame(0)
  if(id===0&&untouched&&!trip)aim(fromStop(0,cam.aspect))
  if(lookout.current&&untouched&&!trip)aim(rooftop(lookout.current,cam.aspect))
  if(trip?.type==='tour')filmFrame()
  if(trip?.type==='lane'){
   trip.lane=skyLane(lookout.current,cam.aspect)
   const f=trip.age/trip.duration
   aim(trip.lane.pose(trip.back?1-f:f))
  }
  cam.fov=adapt(lens,cam.aspect,!!street)
  cam.updateProjectionMatrix();cancelTip();dirty=true
 }
 function ui(){
  if(quay.active)return
  root.dataset.stop=String(id);root.dataset.mode=trip?.type|| (street?'walk':boarding()?'board':'orbit')
  $('portGlide').hidden=!!(trip||street||boarding())
  $('boardTools').hidden=!boarding()
  root.querySelector('.sky-views').hidden=boarding()
  $('pilotPanel').hidden=!trip;$('deckTools').hidden=!street||!!trip
  $('walkAhead').textContent=street?.auto?'立ち止まる':'通りを歩く'
  const a=$('portPause')
  a.innerHTML=ink(paused?'play':'pause')
  a.title=a.ariaLabel=paused?'空を動かす（Space）':'空の動きを止める（Space）'
  a.setAttribute('aria-pressed',String(paused))
  const touring=trip?.type==='tour'
  $('portRide').setAttribute('aria-current',String(touring))
  $('seekBox').hidden=!touring
  if(trip){
   if(!touring)$('pilotName').textContent=trip.type==='tunnel'?'風門を通過':trip.back?'空の全域へ':fmt(trip.d.id)+'　'+districts[trip.d.id].name+' へ'
   $('stopPilot').textContent=['city','lane'].includes(trip.type)?'すぐ着く':'ここで降りる'
   $('holdPilot').textContent=trip.hold?'再開':'一時停止'
   $('holdPilot').hidden=trip.type==='city'
  }
  panels.view(id,trip?.type==='tunnel');scanShop()
  if(boarding())boardUI()
  overviewUI()
  if(touring){trip.leg=-1;cruiseUI();$('portHint').textContent='つまみで移動　·　好きな場所で降りられます'}
  controls();dirty=true
 }
 function clean(yes){
  if(panels.opened())panels.close()
  shown=yes;root.classList.toggle('hiddenUi',yes);$('restorePort').hidden=!yes
  cancelTip()
 }
 function resetDrag(){
  orbit.enableDamping=false;orbit.update();orbit.enableDamping=true
 }
 function aim({eye,aim,f}){
  cam.position.copy(eye);orbit.target.copy(aim)
  cam.up.set(0,1,0);cam.lookAt(aim)
  if(f!==lens){lens=f;cam.fov=adapt(lens,cam.aspect,!!street);cam.updateProjectionMatrix()}
  dirty=true
 }
 function shot(){
  return {eye:cam.position.clone(),aim:orbit.target.clone(),f:lens,id,preview:lookout.id,untouched,street:street?{...street,auto:false}:null}
 }
 function walkFrame(){aim(fromWalk(street.a,street.yaw,street.pitch,street.r));scanShop()}
 function releaseClock(){
  if(!trip?.cycle)return
  // Settle on the indicated time of day when leaving a moving transition.
  trip.cycle=false
  if(twilight!==+(sunIndex===1)||midnight!==+(sunIndex===2))weather(sunIndex)
 }
 function visit(n){
  if(!active||!stops[n])return
  disembark()
  releaseClock();board?.hide();panels.close();resetDrag();trip=null;restore=null;id=n;untouched=true;lookout.hide()
  street=id===8?{a:.37033,r:204.49,yaw:-.126,pitch:.067,auto:false}:null
  if(street)walkFrame();else aim(fromStop(id))
  clear();resize();ui()
 }
 function free(){
  if(!trip&&!street&&!boarding())return
  if(boarding())board.hide()
  releaseClock()
  if(trip?.type==='city'&&restore){recover();return}
  if(trip?.outer&&trip.age<31||trip?.type==='lane'&&cam.position.distanceTo(lookout.current.centre)>lookout.current.anchor.r*6)lookout.hide()
  untouched=false;trip=null;restore=null;street=null;id=-1;clear();resize();ui()
 }
 function recover(){
  const save=restore
  trip=null;restore=null;clear()
  if(save){
   if(save.preview>=0)lookout.show(save.preview);else lookout.hide()
   street=save.street;id=save.id;untouched=save.untouched;aim(save)
  }
  resize();ui()
 }
 function leave(n,atlas=false){
  if(!active)return
  disembark()
  if(trip?.type==='city')recover()
  else if(trip)free()
  if(street)street.auto=false
  clear();panels.close();clean(false);active=false;controls();root.hidden=true;sound.enter(false);$('lightMessage').hidden=true
  sky.start(clock(),time,n);arrive(n,atlas)
 }
 function go(n,fromWorld){
  if(!active||!districts[n])return
  if(trip)free()
  if(boarding()){board.state.auto=false;boardUI();leave(n);return}
  if(fromWorld&&preferSky()&&lookout.id!==n){reach(n);return}
  if(!fromWorld||instant()||paused){leave(n);return}
  clear();restore=shot()
  const d=n<50?port.world[n]:port.far[n-50]
  const down=lookout.id===n&&cam.position.distanceTo(lookout.current.centre)<d.r*5.82
  trip={type:'city',d,age:0,duration:down?1.81:1.42,hold:false,down}
  street=null;id=-1
  $('pilotFill').style.transform='scaleX(0)'
  resize();ui()
 }
 function boardUI(){
  const s=board.state
  $('autoBoard').innerHTML=ink(s.auto?'pause':'play')+(s.auto?'旋回を止める':'自動旋回')
  $('autoBoard').setAttribute('aria-pressed',String(s.auto))
  $('sectorName').textContent='飛行艇'
  $('portHint').textContent=innerWidth<=570?'ドラッグして\n旋回・昇降':'ドラッグで旋回・昇降　·　近づく／離れるは長押し'
 }
 function launch(){
  if(!active)return
  releaseClock();panels.close();clear();resetDrag();trip=null;street=null;restore=null;id=-1;untouched=false
  lookout.hide()
  board??=windrider(port,lib)
  board.launch(avatar(),!paused)
  boardFrame(0,true);sound.call(2);ui()
 }
 function boardFrame(dt,reset=false){
  const s=board.state
  const key=k=>Number(keys.has(k))
  const turn=clamp(dragX+key('d')-key('a')+key('arrowright')-key('arrowleft'),-1,1)
  const lift=clamp(dragY+key('e')-key('q')+key('arrowup')-key('arrowdown'),-1,1)
  const approach=clamp(thruster+key('w')-key('s')+scroll,-1,1)
  if(s.auto&&turn){s.auto=false;boardUI()}
  scroll*=Math.exp(-dt*4.3);if(Math.abs(scroll)<.014)scroll=0
  if(paused&&dt&&!s.auto&&!turn&&!lift&&!approach&&s.speed<.001&&Math.abs(s.yaw)+Math.abs(s.bank)+Math.abs(s.tilt)<.003)return
  aim(board.frame(dt,{turn,lift,approach,rush:keys.has('shift')},cam.aspect,time,reset))
 }
 $('portGlide').onclick=launch
 $('autoBoard').onclick=()=>{if(boarding()){board.state.auto=!board.state.auto;boardUI()}}
 $('exitBoard').onclick=()=>visit(0)
 for(const [id,dir] of [['bowBoard',1],['aftBoard',-1]]){
  const key=$(id)
  key.addEventListener('pointerdown',e=>{if(e.button!==0||!boarding())return;key.setPointerCapture(e.pointerId);thruster=dir})
  key.addEventListener('lostpointercapture',()=>{if(thruster===dir)thruster=0})
  key.addEventListener('pointerup',()=>{if(thruster===dir)thruster=0})
  key.addEventListener('contextmenu',e=>e.preventDefault())
  key.addEventListener('click',e=>{if(boarding()&&e.detail===0)scroll=dir*1.6})
 }
 function filmFrame(){
  const t=trip.age
  time=departureTime+t
  if(trip.cycle){
   const next=lightAt(t)
   if(next.index!==sunIndex)skyIndication(next.index)
   if(next.dusk!==twilight||next.night!==midnight){
    twilight=next.dusk;midnight=next.night;port.mixLight(twilight,midnight)
   }
  }
  aim(trip.outer?ocean(t,cam.aspect):cruise(t,cam.aspect))
 }
 function tour(cycle=sunIndex===0,outer=false){
  if(!active)return
  releaseClock();board?.hide();clear();resetDrag();street=null;restore=null;id=-1
  if(cycle)transit=null
  if(outer)lookout.show(marketId);else lookout.hide()
  untouched=false
  trip={type:'tour',age:0,duration:outer?oceanTime:voyageSeconds,hold:false,leg:-1,scrub:false,cycle,outer}
  $('rideSeek').max=trip.duration;$('rideSeek').ariaLabel=outer?'雲海大航路の再生位置':'遊覧の再生位置'
  $('pilotFill').style.transform='scaleX(0)'
  sound.call(0);resize();ui()
 }
 const seek=$('rideSeek')
 seek.onpointerdown=()=>{
  if(trip?.type!=='tour')return
  seekReturn=!trip.hold;trip.scrub=true
 }
 function letGo(){
  if(!trip?.scrub)return
  trip.scrub=false;trip.hold=!seekReturn;ui()
 }
 seek.onchange=letGo;seek.onpointercancel=letGo;seek.onlostpointercapture=letGo
 addEventListener('pointerup',letGo)
 seek.oninput=()=>{
  if(trip?.type!=='tour')return
  trip.age=+seek.value
  filmFrame();cruiseUI()
  $('pilotFill').style.transform='scaleX('+(trip.age/trip.duration)+')'
  dirty=true
 }
 $('portRide').onclick=()=>tour()
 function tunnel(){
  if(!active)return
  releaseClock();board?.hide();clear();resetDrag();street=null;restore=null;id=-1
  lookout.hide()
  trip={type:'tunnel',age:0,duration:13.5,hold:false}
  $('pilotFill').style.transform='scaleX(0)'
  aim(flyThrough(0));resize();ui()
 }
 function pause(){
  paused=!paused
  if(trip)trip.hold=paused
  if(street&&paused)street.auto=false
  if(boarding()&&paused){const s=board.state;s.auto=false;s.across=s.forward=s.vertical=0;boardFrame(0)}
  ui()
 }
 function moving(){
  if(trip){trip.hold=!trip.hold;ui()}
 }
 $('stopPilot').onclick=()=>{if(trip?.type==='city')leave(trip.d.id);else if(trip?.type==='lane')finishLane();else free()}
 $('holdPilot').onclick=moving;$('portPause').onclick=pause
 $('portTunnel').onclick=tunnel
 $('portClean').onclick=()=>clean(true)
 $('restorePort').onclick=()=>clean(false)
 $('walkAhead').onclick=()=>{if(street){street.auto=!street.auto;ui()}}
 $('exitStreet').onclick=free
 const stroll=d=>{if(street){street.a=clamp(street.a-d*3.36/street.r,-.171,.932);walkFrame()}}
 $('stepBack').onclick=()=>stroll(-1);$('stepNext').onclick=()=>stroll(1)
 $('portPhoto').onclick=()=>{
  draw()
  canvas.toBlob(b=>{if(b)download(b,'image/png','風の大環港_'+(stops[id]?.[0]||'空の旅')+'.png')},'image/png')
 }
 $('pierDialog').addEventListener('close',()=>{clear();controls()})
 for(const b of [$('portOther'),$('portHelp'),$('chooseTown')])b.addEventListener('click',()=>{clear();controls()})
 canvas.addEventListener('pointerdown',e=>{
  if(!active||quay.active||panels.opened())return
  cancelTip();if(e.pointerType==='touch')touchCount++
  if(touchCount>1){pointer=null;return}
  if(e.button!==0)return
  if(trip){free();return}
  pointer={x:e.clientX,y:e.clientY,travel:0,yaw:street?.yaw,pitch:street?.pitch,id:e.pointerId}
  if(street||boarding())canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener('pointermove',e=>{
  if(!active||quay.active||trip||panels.opened())return
  if(pointer){
   const x=e.clientX-pointer.x,y=e.clientY-pointer.y
   pointer.travel=Math.max(pointer.travel,hypot(x,y))
   if(boarding()&&pointer.id===e.pointerId&&pointer.travel>=5){
    const l=clamp(min(innerHeight,innerWidth)*.196,56,133)
    dragX=clamp(x/l,-1,1);dragY=clamp(-y/l,-1,1)
    if(board.state.auto){board.state.auto=false;boardUI()}
   }
   if(street&&pointer.id===e.pointerId){
    street.yaw=pointer.yaw-x*3.45/max(340,innerHeight)
    street.pitch=clamp(pointer.pitch+y*2.68/max(340,innerHeight),-1.36,1.44);walkFrame()
   }
  }else if(!e.buttons&&e.pointerType!=='touch'&&!street)hover={x:e.clientX,y:e.clientY}
 })
 canvas.addEventListener('pointerup',e=>{
  if(!active)return
  if(e.pointerType==='touch')touchCount=max(0,touchCount-1)
  const tap=pointer;pointer=null;dragX=dragY=0
  if(!tap||tap.id!==e.pointerId||trip||e.button||tap.travel>6||hypot(e.clientX-tap.x,e.clientY-tap.y)>6)return
  if(street){
   pickXY.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);pickSign.setFromCamera(pickXY,cam)
   pickSign.far=31
   const hit=pickSign.intersectObjects(signs,false)[0]
   if(hit)go(hit.object.userData.streetShop,false)
   return
  }
  const hit=select(e.clientX,e.clientY,e.pointerType==='touch')
  if(hit)go(hit.d.id,true)
  else if(!boarding()&&onWheel(e.clientX,e.clientY))tour()
 })
 canvas.addEventListener('mouseleave',cancelTip)
 canvas.addEventListener('pointercancel',clear)
 canvas.addEventListener('wheel',e=>{if(active&&!quay.active&&!panels.opened()){cancelTip();if(boarding()){e.preventDefault();scroll=clamp(scroll-e.deltaY*.013,-2.3,2.3);return}if(trip||street){e.preventDefault();free()}}},{passive:false})
 orbit.addEventListener('change',()=>{dirty=true;cancelTip()})
 orbit.addEventListener('start',()=>{untouched=false;cancelTip()})
 addEventListener('blur',clear)
 addEventListener('resize',()=>{if(active){resize();ui()}})
 const moves=['a','w','d','s','q','e','shift','arrowup','arrowdown','arrowleft','arrowright']
 addEventListener('keydown',e=>{
  if(document.body.classList.contains('onFoot')||!active||panels.opened()||e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return
  const k=e.key.toLowerCase()
  if(quay.active){
   if(k==='escape'){if(!$('postOptions').hidden)$('optionsDone').click();else if(!$('social').hidden)drawer();else disembark()}
   else if(!e.repeat&&!e.target.matches('input,select,textarea')&&k==='c')drawer('social')
   return
  }
  if(e.target.matches('input:not([type=range]),select,textarea'))return
  if(e.target===seek&&['arrowup','arrowdown','arrowleft','arrowright','home','end','pageup','pagedown'].includes(k))return
  if(moves.includes(k)){
   e.preventDefault()
   if(trip||street&&(k==='q'||k==='e'))free()
   keys.add(k);return
  }
  if(e.repeat)return
  if(k===' '&&e.target.matches('button:focus-visible'))return
  if(k==='escape'){if(shown)clean(false);else if(boarding())visit(0);else if(trip||street)free();else visit(0)}
  if(k==='r')visit(0)
  if(k==='h')clean(!shown)
  if(k===' '){e.preventDefault();if(trip?.type==='tour')moving();else pause()}
  if(k==='p'){cleanUiOnly();$('chooseTown').click()}
  if(k==='?'){cleanUiOnly();$('portHelp').click()}
  if(/^[1-4]$/.test(k))visit([0,0,2,8,10][+k])
  if(k==='5')tunnel()
  if(k==='6')tour()
  if(k==='7')launch()
  if(k==='c')plaza()
  if(k==='8')visit(20)
  if(k==='9')tour(false,true)
  if(k==='f'&&street&&sign)$('shopGate').click()
  if(k==='m')audioButton.click()
  if(k==='t')weather((sunIndex+1)%3)
 })
 function cleanUiOnly(){shown=false;root.classList.remove('hiddenUi');$('restorePort').hidden=true}
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 function keyboard(dt){
  const down=k=>Number(keys.has(k)),dx=down('d')-down('a'),dz=down('w')-down('s')
  const rx=down('arrowright')-down('arrowleft'),ry=down('arrowup')-down('arrowdown')
  if(street){
   if(!street.auto&&!keys.size)return
   const old=street.a
   street.a=clamp(street.a-(dz||Number(street.auto))*dt*(down('shift')?7.3:2.94)/street.r,-.171,.932)
   street.r=clamp(street.r+dx*dt*1.47,202.45,206.5)
   street.yaw-=rx*1.54*dt;street.pitch=clamp(street.pitch+ry*dt*1.06,-1.36,1.44)
   if(street.a===old&&street.auto){street.auto=false;ui()}
   walkFrame();return
  }
  if(!keys.size)return
  untouched=false
  const distance=cam.position.distanceTo(orbit.target)
  if(rx||ry){
   const q=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ')
   q.y-=rx*dt*1.24;q.x=clamp(q.x+ry*dt*1.06,-1.552,1.552)
   cam.quaternion.setFromEuler(q);orbit.target.copy(cam.position).addScaledVector(cam.getWorldDirection(V()),distance)
  }
  const vec=V(dx,0,-dz).applyQuaternion(cam.quaternion);vec.y+=down('e')-down('q')
  vec.normalize().multiplyScalar(dt*clamp(distance*.46,4.52,163)*(down('shift')?3.34:1))
  cam.position.add(vec);orbit.target.add(vec);dirty=true
 }
 function showTip(){
  if(!hover||shown||panels.opened()||performance.now()<nextPick)return
  nextPick=performance.now()+72
  const pick=select(hover.x,hover.y)
  if(!pick&&!boarding()&&onWheel(hover.x,hover.y)){
   tip.textContent='大風車を巡る　·　44秒の遊覧'
   tip.hidden=false
   tip.style.left=clamp(hover.x,tip.offsetWidth/2+7,innerWidth-tip.offsetWidth/2-7)+'px'
   tip.style.top=clamp(hover.y-18,52,innerHeight-44)+'px'
   canvas.style.cursor='pointer';hover=null;return
  }
  hover=null
  if(!pick){cancelTip();return}
  const n=pick.d.id
  tip.textContent=fmt(n)+'　'+districts[n].name+'  →'
  if(stories[n]){
   const detail=document.createElement('small')
   detail.textContent=(lit?.has(n)?'灯がともっています　·　':'')+stories[n].goal;tip.append(detail)
  }
  tip.hidden=false
  const w=tip.offsetWidth/2+9
  tip.style.left=clamp(pick.x,w,innerWidth-w)+'px';tip.style.top=clamp(pick.y-pick.r-12,52,innerHeight-60)+'px'
  canvas.style.cursor='pointer'
 }
 function draw(){
  cam.updateMatrixWorld();port.update(time,cam)
  if(lookout.current)lookout.depth(cam,trip?.outer?T.MathUtils.smoothstep(trip.age,31,34.8):1)
  if(quay.active)quay.update(time);renderer.render(port.scene,cam);dirty=false
 }
 function frame(delta,walker=null,options=null){
  if((!active&&!walker)||document.hidden)return
  const dt=min(.163,delta),inPanel=panels.opened()
  if(walker||!inPanel&&!paused&&trip?.type!=='tour'){time+=dt;dirty=true}
  if(transit){
   const tr=transit
   tr.at+=dt
   const x=min(1,tr.at/.82),u=x*x*(3-2*x)
   twilight=T.MathUtils.lerp(tr.start[0],tr.end[0],u)
   midnight=T.MathUtils.lerp(tr.start[1],tr.end[1],u)
   port.mixLight(twilight,midnight);dirty=true
   if(x>=1)transit=null
  }
  if(walker){
   if(active)sound.tick(walker,options?.flight?.66:.26,'walk')
   walker.updateMatrixWorld();port.update(time,walker)
   if(options)field().render(renderer,walker,time,options)
   else renderer.render(port.scene,walker)
   dirty=true;return
  }
  sound.tick(cam,boarding()?board.state.speed:trip&&!trip.hold?.92:keys.size?.55:street?.24:.1,root.dataset.mode)
  if(quay.active){if(dirty||social.bubbles.size)draw();return}
  if(!inPanel&&trip){
   if(!trip.hold&&!trip.scrub){
    trip.age+=min(.3,delta)
    const f=min(1,trip.age/trip.duration)
    $('pilotFill').style.transform='scaleX('+f+')'
    if(trip.type==='tour'){filmFrame();cruiseUI()}
    else if(trip.type==='lane')aim(trip.lane.pose(trip.back?1-f:f))
    else aim(trip.type==='tunnel'?flyThrough(f):trip.down?settle(lookout.current,restore,f,cam.aspect):approach(restore,trip.d,f))
    if(f>=1){if(trip.type==='lane'){finishLane();return}if(trip.type==='tour'){if(trip.outer)survey(marketId);else visit(0);return}if(trip.type==='city'){leave(trip.d.id);return}free()}
   }
  }else if(!inPanel&&boarding()){
   boardFrame(dt)
  }else if(!inPanel){
   keyboard(dt)
   if(!street){
    orbit.update()
    const length=cam.position.length()
    if(length>2670){
     const a=cam.position.clone().multiplyScalar(2670/length-1)
     cam.position.add(a);orbit.target.add(a);dirty=true
    }
   }
  }
  if(dirty){
   const near=boarding()?1.43:street?.043:clamp(orbit.getDistance()/2070,.052,.425)
   if(Math.abs(near-cam.near)>.002){cam.near=near;cam.updateProjectionMatrix()}
   draw()
  }
  showTip()
 }
 function enter(last){
  active=true;root.hidden=false;clean(false);clear();panels.reset(last);sound.enter(true);refreshLights()
  const currentTime=sky.end(clock())
  if(currentTime!=null&&!paused)time=currentTime
  if(boarding())board.choose(avatar())
  if(!started){weather(0,true);visit(0);started=true}
  else {resize();ui()}
  draw()
 }
 function locate(key){
  const destinations={wide:0,wheel:1,arcade:2,below:3,gate:4,engine:5,above:6,reverse:7,street:8,bridge:10,atrium:11,train:13,pendulum:15,spire:16,lights:17,roof:18}
  if(!active)return
  disembark();panels.close();clean(false)
  const days={day:0,sunset:1,night:2}
  const match=/^(day|sunset|night)([a-z0-9]+)?$/.exec(key)
  if(match){weather(days[match[1]],true);key=match[2]||'wide'}
  if(key==='talk')plaza()
  else if(key==='world')visit(20)
  else if(key==='ocean')tour(false,true)
  else if(/^sky\d{3}$/.test(key))survey(+key.slice(3)-1)
  else if(key==='glide')launch()
  else if(key==='tour')tour(sunIndex===0&&!match)
  else if(key==='film')tour(true)
  else if(key==='flight')tunnel()
  else if(Object.hasOwn(destinations,key))visit(destinations[key])
  draw()
 }
 function walking(on){
  sound.enter(active&&!on)
  if(on){
   disembark()
   if(trip)free()
   if(boarding()||lookout.current)visit(0)
   if(street)street.auto=false
   panels.close();clean(false);resetDrag();clear();orbit.enabled=false
  }else{clear();resize();ui();draw()}
 }
 function timeOfDay(change){if(change)weather((sunIndex+1)%3);return sunIndex}
 function walkEntry(){
  if(!active||quay.active||panels.opened())return null
  return {id:lookout.id,key:id===10?'bridge':undefined}
 }
 return {enter,frame,field,walking,walkEntry,timeOfDay,resize,exit:leave,locate,plaza,refreshPost,sky,survey,silence(){if(sound.active)audioButton.click()}}
}