import {english,say,place} from '../language.mjs'
import {createWardrobe} from '../wardrobe/index.mjs'
import {createAlmanac} from '../almanac/visit.mjs'
import {clockAt,eventAt,weatherAt,seedOf} from '../almanac/core.mjs'
import {makeJournal} from './journal.mjs'
import {createRadio} from './radio.mjs'
import {makeFolio} from './folio.mjs'
import {isTown,signals} from './protocol.mjs'
import {airspace} from './air-traffic.mjs'
import {promenade} from './lantern-walk.mjs'
import {relayFor} from './relay.mjs'
import {voyageAt,illumination} from './voyage.mjs'
import {receipt} from './berth.mjs'

export function sharedSky({api,book,postOffice,notes,notice,path,scene,special,land,fire,free}){
 const ctx=api.people.ctx,{state,W,env}=ctx
 const log=makeJournal(book,postOffice),o=log.options
 let routeKey='',route=null,celebrate=false,tipUntil=0,relocating=false
 function relay(ms,t=state.t){
  const d=clock&&Math.abs(clock.epochMs-ms)<200&&ms<clock.nextDayAt?clock.dayKey:clockAt(ms).dayKey,k=d+'-'+t+'-'+log.state.marks.length
  if(k!==routeKey){
   routeKey=k;route=relayFor(W.neighbors,log.state.marks,d,t)
  }
  return route
 }
 const lang=()=>english?'en':'ja'
 let folio,radio,started=false,emote=0,expires=0,flash=0,returnFocus=false,first=true,age=0
 let lastGreeting=-1e6,sparked=-1e6
 let departure=null,shipPixels=0,litFor=-1,incoming=null,whaleAnnounced=false
 let dockFlash=0,finale=-1,ownSend=false
 let lastVisit=null,airTime=0,fly=-1,clock=null,weather=null,active=false,guide=false,sky=false,art=false
 let next=0,carrier=-1,day=-1,lastEvent='',popped=false,wasIn=false,firstSignal=0
 const wardrobe=createWardrobe({language:lang,depart:()=>{
  log.preference('follow',true);returnFocus=false
  if(scene()==='entry')free()
  else env.wake()
 },onChange:()=>{
  if(wardrobe.isOpen)log.preference('follow',true)
  folio?.dirty();radio?.changing()
 },onStatus:()=>folio?.dirty()})
 const walk=promenade(wardrobe,()=>{
  emote=3;expires=performance.now()+4700
  radio.changing();notes.hit('good')
 },id=>radio?.state.tags[id]),observe=airspace()
 function flare(n=1){
  flash=Math.max(flash,n%3===0?3:1)
  if(!env.state().reduced)notes.hit('good')
 }
 radio=createRadio({enabled:o.online,onPeers:walk.peers,onSpark:flare,onUpdate:()=>{}})
 ctx.laneRadio=radio
 const play=createAlmanac({now:radio.now,language:lang,onComplete:async(receipt,event)=>{
  const t=receipt.townId
  const old=relay(radio.now(),t).awarded
  const mark=log.mark(event,t)
  routeKey=''
  const chain=relay(radio.now(),t)
  if(!old&&chain.awarded)celebrate=true
  const sent=await radio.ring(receipt)
  if(!sent&&!mark)return {ok:true,sessionOnly:true}
  if(!sent||!flash)flare()
  folio.dirty()
  return {ok:true,local:!sent,relay:chain.awarded&&!old,progress:chain.completed}
 },onClose(){env.wake()}})
 const covered=()=>!!(folio?.active||play.isOpen||wardrobe.isOpen)
 function setSave(forced=false){
  if(!started||!active||!isTown(state.t)||scene()||special()||path.follow&&first)return
  const a=env.state()
  if(!a?.runner||a.air||a.journey||a.hunt||a.trial||state.guide||state.plan)return
  log.savePlace(state.t,a.runner.p,forced)
 }
 function begin(){
  if(scene()==='entry')land(state.t)
  if(!started){started=true;age=0}
  setSave(true)
 }
 function openGame(){
  if(covered())return
  begin()
  env.wait();notes.enable()
  play.open(state.t,{title:place(W,state.t)})
 }
 function travel(t,p=null){
  if(!isTown(t))return
  relocating=true
  try{land(t,p)}finally{relocating=false}
  first=false;started=true;age=0;tipUntil=0;radio.changing()
  setSave(true);folio.dirty()
 }
 function gesture(signal){
  begin()
  if(!o.follow)log.preference('follow',true)
  emote=signal;lastGreeting=performance.now();expires=lastGreeting+4700
  radio.changing();notes.hit('tap')
  notice.indicate(signal===1?say('手を振ったよ。','You wave hello.'):say('一緒に踊ろう。','Join the dance!'),2100)
 }
 function nearest(){
  if(!active||!o.online||!started)return null
  const a=env.state()
  return a?.runner&&!a.air&&!a.journey?walk.find(a.runner.p):null
 }
 function meet(){
  const b=nearest()
  if(!b){if(env.state()?.air)walk.face();return}
  const p=env.state().runner.p
  if(Math.abs(b.angle)>.37||b.d<=18){
   const side=b.d>18?0:(b.angle>0?1:-1)*(env.state().camera.aspect<.82?.23:.54)
   const target=p.yaw+b.angle-side
   p.yaw=Math.atan2(Math.sin(target),Math.cos(target));p.pitch=.045
  }
  if(b.d<=18)gesture(b.signal===2?2:1)
  else notice.indicate(b.friend?say('金色の星の方へ、あと'+b.distance+'m。','Follow the gold star · '+b.distance+' m.'):say('水色の星の方へ、あと'+b.distance+'m。','Follow the turquoise star · '+b.distance+' m.'),3000)
 }
 function meetFerry(send){
  const ship=voyageAt(radio.now())
  if(!send||state.t!==ship.town||scene()==='entry')travel(ship.town)
  const a=env.state(),q=a.level.q,p=a.runner.p
  const {u,v}=q.uv(p.x,p.z)
  if(Math.abs(u)>.85||v<19||v>27){
   const spot=q.at(.22,23.36),floor=a.level.ground(spot.x,spot.z,spot.floor)
   if(floor!=null&&Math.abs(floor-spot.floor)<.42)a.runner.reset({...spot,floor,yaw:-q.a,pitch:.052})
  }
  a.runner.p.yaw=-q.a;a.runner.p.pitch=log.options.follow?.94:.46
  tipUntil=performance.now()+6300;whaleAnnounced=true
  if(send&&!receipt(radio,ship)){
   incoming={ship,until:performance.now()+7700}
   notice.indicate(say('星鯨号へ、灯りをひとつ。','One light for the Star Whale.'),2700)
  }else{
   const here=receipt(radio,ship)
   notice.indicate(here?say('星鯨号が次の街へ、あなたの灯りを運びます。','The Star Whale will carry your light to the next town.'):say('星鯨号が停泊中。鯨のボタンから灯りを送ろう。','The Star Whale is here. Tap the whale to send a light.'),5100)
  }
 }
 function sendLight(a,n,ship){
  const target=incoming
  if(!target||ownSend)return
  if(target.ship.no!==ship.no||ship.town!==state.t||!active||n>target.until){
   incoming=null
   if(active)notice.indicate(say('船を呼べませんでした。旅券で寄港地を確かめてね。','Check the ship’s current stop on your pass.'),3600)
   return
  }
  if(radio.enabled&&radio.state.town!==state.t&&n<target.until-1600)return
  incoming=null;ownSend=true
  void radio.send(ship).then(stamp=>{
   if(!active||state.t!==ship.town||voyageAt(radio.now()).no!==ship.no)return
   if(!stamp){notice.indicate(say('通信が届きませんでした。もう一度、鯨を押してください。','No reply. Tap the whale to retry.'),4200);return}
   dockFlash=performance.now()+2450
   walk.postLight(a);folio.dirty()
   notes.hit('wind');lastGreeting=-1e6
   emote=1;expires=performance.now()+3300
   radio.changing()
   notice.indicate(stamp.shared?say(stamp.number+' 灯目が届きました！　見上げてみよう。','Your light is on board · No. '+stamp.number+'. Look up!'):say('ひとりの航海。星鯨号に灯りがともりました。','Solo voyage. The Star Whale glows.'),5100)
  }).finally(()=>{ownSend=false})
 }
 function actionFor(cmd){
  if(cmd==='whale'||cmd==='light-ship'){meetFerry(cmd==='light-ship');return}
  if(cmd==='continue'){
   const save=log.state.last
   if(save)travel(save.t,save.p)
  }else if(cmd==='join')openGame()
  else if(cmd==='meet')meet()
  else if(cmd==='wardrobe'){
   env.wait();returnFocus=true;wardrobe.open()
  }else if(cmd.startsWith('go-'))travel(Number(cmd.slice(3)))
  else if(cmd==='signal'||cmd==='dance')gesture(cmd==='signal'?1:2)
  else if(cmd==='retime'){clock=null;next=0}
 }
 folio=makeFolio({ctx,radio,log,wardrobe,actionFor,hasFocus:covered,nearest})
 ctx.tideJournal=log
 ctx.privateTime=()=>{log.preference('shared',false);clock=null;next=0}
 ctx.islandClock=()=>{
  if(!sky||!o.shared||!clock)return null
  return {mode:((clock.cycle%3)+3)%3,seconds:clock.fraction*86400}
 }
 function greeting(e){
  const town=place(W,state.t),name=e.title[lang()]
  notice.indicate(say(town+'で「'+name+'」開催中。旅券で参加できます。',name+' in '+town+'. Open the travel pass to play.'),4700)
 }
 function tick(dt){
  const n=performance.now(),a=env.state(),now=radio.now(),t=state.t
  if(!active||relocating||!isTown(t))return
  const intro=scene()==='entry',run=!scene()&&!special()
  if(returnFocus&&!wardrobe.isOpen){returnFocus=false;if(!intro)env.wake();folio.dirty()}
  if(run&&!started){started=true;age=0}
  const busy=covered()||api.busy()||a.hud.hasAttribute('data-clean')||!!state.talking
  // Preserve the time of the shot while a visitor flies out of a tour.
  // The shared clock and event schedule stay live. Rejoin on landing.
  sky=run&&!a.air?.options.scenic&&!path.follow&&!state.plan&&!state.guide&&!state.talking&&!a.journey&&!a.hunt&&!a.trial
  art=run&&!state.talking&&!state.guide&&!a.hunt&&!a.trial&&!path.follow
  const walking=run&&!a.air&&!a.journey&&!a.hunt&&!a.trial
  if(t!==lastVisit){
   lastVisit=t;lastGreeting=-1e6;tipUntil=0;age=0;popped=false;wasIn=false;lastEvent='';firstSignal=0;next=0
   walk.attach(a,t)
  }
  if(n>=next||clock===null){
   clock=clockAt(now);weather=weatherAt(t,now)
   next=n+210
  }
  folio.tick(now,intro,walking&&!busy&&!notice.standing&&!state.guide&&!path.follow)
  if(started&&!intro){
   if(n>=expires||!a.air&&emote===3)emote=0
   const who=observe(a,t,wardrobe.getProfile(),emote,n)
   walk.zone(who.world,who.pose[0])
   radio.update(who.pose)
  }
  const voyage=voyageAt(now)
  departure=t===voyage.town?voyage:null
  if(incoming&&walking&&!busy)sendLight(a,n,voyage)
  if(departure){
   const seats=radio.state.cargo
   const total=radio.enabled&&seats?.no===voyage.no?seats.n:(receipt(radio,voyage)?1:0)
   if(litFor===voyage.no&&total>shipPixels&&illumination(total).tier>illumination(shipPixels).tier&&
      !ownSend&&!dockFlash&&shipPixels&&walking&&!busy)flare(3)
   litFor=voyage.no;shipPixels=total
   if(dockFlash&&n>=dockFlash){flash=Math.max(flash,3);dockFlash=0;notes.hit('good')}
   if(walking&&voyage.until-now<11500&&finale!==voyage.no&&shipPixels&&!a.reduced){
    finale=voyage.no;flash=6
    notice.indicate(say('星鯨号、次の寄港地は'+place(W,voyage.next)+'です。','Next port for the Star Whale · '+place(W,voyage.next)),4900)
   }
  }else{dockFlash=0;shipPixels=0;litFor=-1}
  if(walking&&!busy&&o.online&&n-lastGreeting<13500&&sparked<lastGreeting){
   const b=nearest()
   if(b&&b.d<=16&&b.signal){
    sparked=n;walk.reply(a.runner.p,b.point,n);flare(3)
    notice.indicate(say('ふたりの合図が、星の橋になりました。','Two greetings made a bridge of stars.'),3800)
   }
  }
  if(flash&&run&&!a.journey&&!busy&&n>=firstSignal){
   fire((clock.phaseIndex+t+flash)%8,(t+flash*2)%10)
   firstSignal=n+775;flash--
  }
  if(!walking||busy||path.follow){fly=-1;return}
  age+=Math.max(0,Math.min(dt,.2))
  if(age>.85){first=false;setSave()}
  // Paper swallows cross the square on the same local tide for everyone.
  const current=relay(now,t)
  if(celebrate){
   celebrate=false;flash=5;tipUntil=n+6700
   notice.indicate(say('三島の渡り便が届きました。今日は足あとに星が灯ります。','Three towns connected. Your steps sparkle until midnight in Japan.'),6100)
  }
  if(o.announcements&&age>.15){
    const step=walk.road.claim(a.runner.p,n,clock.dayKey,current.signed.has(t))
    if(step){
     notes.hit(step===3?'good':'tap')
     const cue=step===3?say('三枚そろった！　足元の手紙から催しへ。','All three! Open the event from the letter at your feet.'):say('通りの手紙　'+step+' / 3　次の封筒まで歩こう。','Street letters　'+step+' / 3　Follow the envelopes.')
     tipUntil=n+(step===3?5000:2400)
     notice.indicate(cue,tipUntil-n)
     if(step===3)flare(1)
    }
  }
  if(!whaleAnnounced&&o.announcements&&age>=37&&!notice.standing&&n>tipUntil&&voyage.until-now>33000){
   whaleAnnounced=true;tipUntil=n+5600
   notice.indicate(say('空の郵便船、星鯨号が'+place(W,voyage.town)+'に寄港中。旅券から会いに行こう。','The Star Whale is in '+place(W,voyage.town)+'. Meet her from your pass.'),5200)
  }
  const offset=seedOf('flight/'+t)%71000
  const wave=Math.floor((now+offset)/94000)
  const normal=((now+offset)%94000)/1000
  fly=age>=8&&age<18?(age-8)/10:(normal<10&&age>24?normal/10:-1)
  if(o.announcements&&!a.reduced&&fly>=0&&carrier!==wave&&age<19){
    carrier=wave;notes.hit('wind')
  }
  const ekey=clock.dayKey+'/'+t+'/'+clock.phase
  const near=walk.near(a.runner.p)
  if(o.announcements&&n>tipUntil&&!notice.standing&&(((age>9&&!popped)||(popped&&lastEvent!==ekey))||(near&&!wasIn&&age>2))){
    const e=eventAt(t,now)
    if(!log.state.marks.some(x=>x[0]===t&&x[1]===e.dayKey)||near)greeting(e)
    lastEvent=ekey;popped=true
  }
  wasIn=near
 }
 function key(e){
  // Let the native dialog and form fields receive input, never the walking controls.
  if(covered())return true
  if(api.busy()||e.metaKey||e.altKey||e.ctrlKey||e.isComposing||special()||scene()&&scene()!=='entry')return false
  if(e.target.closest?.('input,textarea,select,[contenteditable=true]'))return false
  const k=e.code
  if(!['Digit9','Digit0'].includes(k)&&!(e.shiftKey&&k==='KeyG'))return false
  if(env.state().journey||env.state().hunt||env.state().trial)return false
  e.preventDefault();e.stopImmediatePropagation()
  if(!e.repeat){
   if(k==='Digit9')folio.open()
   else if(k==='Digit0')folio.click('view')
   else gesture(1)
  }
  return true
 }
 function arrive(){
  active=true;next=0;lastVisit=null
  if(scene()!=='entry'&&!special())started=true
  folio.dirty()
 }
 function leave(){
  setSave(true)
  active=false;lastVisit=null;clock=null;incoming=null;departure=null;dockFlash=0;started=false;sky=art=false
  if(folio.active)folio.close()
  if(wardrobe.isOpen)wardrobe.close()
  if(play.isOpen)play.close()
  folio.hide();walk.hide()
  // A town-to-town transfer is synchronous; don't destroy the session between its two halves.
  queueMicrotask(()=>{if(!active)radio.leave()})
 }
 addEventListener('pagehide',()=>setSave(true))
 document.addEventListener('visibilitychange',()=>{if(document.hidden)setSave(true)})
 let delta=0
 return {tick,key,arrive,leave,openGame,log,walk,wardrobe,folio,radio,play,
  near:p=>!path.follow&&(walk.near(p)||(o.announcements&&walk.road.aimed(p))),
  get blocked(){return covered()},
  camera(dt){delta=dt;if(active)walk.camera(env.state(),dt,art&&o.follow,true)},
  render(root,time){
   if(!active||!clock)return
   const a=env.state()
   if(!a.journey&&art){
    const status=document.getElementById('footRegion')
    const progress=a.air?.progress
    const over=progress?.style==='land'?say('着地中','Landing'):progress?.cab?say('臨時便','Air taxi'):progress?.style==='launch'?say('コースへ上昇','Climbing'):progress?say('自動飛行','Autopilot'):say('自由飛行','Free flight')
    const region=a.air?over:(state.t===0?say('大環港','Grand Ring'):String(state.t).padStart(3,'0')+say(' 地区',''))
    const view=region+'　·　'+(walk.following?say('追従視点','Follow'):say('一人称','First person'))
    if(status&&status.textContent!==view)status.textContent=view
   }
   walk.render({a,root,t:time,dt:delta,visible:art,weather:o.weather?weather:null,flyOver:fly,lite:!!a.options.lite,emote:signals[emote],night:clock.hour<5||clock.hour>=19,clock,signs:o.announcements,decorated:!!route?.awarded,ship:departure,lights:shipPixels,now:radio.now()})
  }}
}
