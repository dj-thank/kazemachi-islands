import {frameSize,cameraImage} from './display-area.mjs'
import {palm,mountHandheld} from './handheld.mjs'
import {crowdPace} from './tide/crowd.mjs'
import {sharedSky} from './tide/index.mjs'
import {platformCabinet} from './air-kiosk.mjs'
import {postOffice} from './air-post.mjs'
import {letters as postalRoutes} from './air-tracks.mjs'
import {counterService} from './milk-run.mjs'
import {boroughHours} from './new-neighbours.mjs'
import {projection} from './opal.mjs'
import {read as preference} from '../../footfall/studio/social.mjs'
import {filmTicket} from './ticket.mjs'
import {lanternMail} from './sky-mail.mjs'
import {atelier} from './tabletop.mjs'
import {suite} from './little-wishes.mjs'
import {readRibbon} from './tide/ribbon.mjs'
import {skyCourier} from './return-flight.mjs'
import {replyBox} from './one-reply.mjs'
import {album,nextPort} from './island-album.mjs'
import {streetClock} from './street-life.mjs'
import {startDuet,startTrail,stopTrail,trail,remaining,stepTrail} from './footlights.mjs'
import {openStreet,shopLabel,inStreet} from './street-visit.mjs'
import {meet,makerOpen} from './craft-visit.mjs'
import {courtSite} from './town-toy.mjs'
import {starPlatform} from './star-platform.mjs'
import {nightTrain} from './night-express.mjs'
import {starChart} from './star-chart.mjs'
import {littleBand} from './little-band.mjs'
import {fairGuide} from './festival-guide.mjs'
import {marquee} from './marquee.mjs'
import {passport,score} from './passport.mjs'
import {orchestraBus,notes as enPitches,jpNotes} from './score.mjs'
import {noteAt} from './reed.mjs'
import {english,place,say,setLanguage,verbs,prompts} from './language.mjs'
import {lastDeck,routeFor,clamp,wave} from './route.mjs'
import * as T from 'three'
import {runWalk} from './walker.mjs'
import {specialSeat} from './front-row.mjs'
import {procession} from './procession.mjs'
import {localAim,point,seats} from './pier.mjs'
import {trainMarket} from './fair-art.mjs'
import {prepareRoof} from './upper-town.mjs'
import {skylights} from './lights.mjs'
const $=id=>document.getElementById(id)
const {min,max,sin,cos,PI}=Math
const environmentRehearsal=()=>false
export function celebration(api){
 const optics=projection()
 const {people,life,menu,metro}=api,{ctx}=people,{env,W,state}=ctx,actual=env.state
 const entry=$('yo-entry'),panel=$('yo-panel'),tools=$('yo-hud'),player=$('yo-player'),hud=$('walking'),page=$('yo-page')
 let ui='',scene='',at=0,time=0,active=false,initial=null,draw=null,light=null,editCam=null,restore=null
 const book=passport(api),notes=orchestraBus(env.sound),data=book.data
 ctx.festival=book
 let sampleCount=0,warmup=0,slow=0,autoLite=preference('walk.lite',null)===null
 $('footLite').addEventListener('change',()=>{autoLite=false})
 const crowd=crowdPace(matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4)
 let previousFrame=0
 function improvePace(dt){
   if(active&&!document.hidden&&!scene&&!panel.open){
    const current=performance.now(),here=tide.radio.state.here
    const tier=crowd.tune(here,(current-previousFrame)/1000)
    previousFrame=current
    const opts=actual().options
    if((opts.crowdLevel||0)!==tier){
     opts.crowdLevel=tier
     hud.dataset.crowd=String(tier)
     api.resize()
    }
    if(tier||here>=4){sampleCount=slow=0;return}
   }else previousFrame=0
   if(!autoLite||menu.prefs.lite||!active||document.hidden||!(dt>0))return
   // Long background/restore events and the first few shader links do not
   // change anyone’s settings. A user selection always has precedence.
   if(++warmup<9||dt>1.4||panel.open||scene&&scene!=='entry')return
   if(environmentRehearsal())return
   if(dt>.063)slow++
   if(++sampleCount<26)return
   if(slow>=20){
     autoLite=false
     menu.prefs.lite=true;$('footLite').checked=true
     api.resize();notice.refresh()
     if(!scene)notice.indicate(say('軽量表示に切り替えました。夜市の設定で戻せます。','Using lighter graphics. Change this in Festival settings.'),3960)
   }
   sampleCount=slow=0
 }
 let lastFire=-999,turn=0,drift=0,launchPos=null,late=false,nextStamp=''
 const path=runWalk({api,
  onChange(a,r){
   book.change(a);ticket.enter(a,r)
   if(a.id==='toast')outro(a)
   if(a.id!=='gate'&&a.id!=='toast')notes.hit(a.id)
  },
  onPlay(id,r,i){
    if(id==='key'){notes.hit('key',data.song[i%12]);return}
    if(id==='lily'){stage('bells');return}
    book.action(id)
    if(id==='toast')outro(r.at())
    else if(id==='keys')notes.phrase(data.song,.275,.94)
    else notes.hit(id)
  },
  onFinish(a,r){notice.ending(a,book.finish());ticket.finish()}
 })
 const notice=marquee(api,path,book)
 const carriage=nightTrain(api,notice)
 const service=counterService({api,book,notes,player,exit:()=>{stage();path.settle()},snap:()=>{snapshot=true;notes.hit('tap')},reopen:deliver})
 const showcase=platformCabinet(ctx)
 let inTransit=null,streetDelivery=0,lastLane=53,fromPoster=false
 const radio=postOffice({api,player,open:listen,
   refresh(){path.labels();notice.refresh()},
   home(){dismiss();if(fromPoster){port(23);ctx.setTime(1,1204,1);stage('entry');routeLink(22,'street')}else path.settle()},
   exit(){stage();path.settle()},
   station(){stage();showcase.pose();path.settle()},
   train(i,r){
    pose('gate')
    ctx.trip(r.friend,0,r.then,'train')
    if(actual().journey){inTransit={from:i,to:r.dest};return}
    listen(i,true)
   }
 })
 function listen(i,answer=false,auto=false){
   const r=postalRoutes[i]
   if(!r||!Number.isInteger(i))return
   const t=answer?r.dest:i
   if(scene!=='radio')fromPoster=scene==='entry'
   if(people.open)people.ui.close(false)
   if(scene==='entry'&&notice.invited?.entry==='radio')notice.acceptInvitation()
   inTransit=null;ticket.revoke();dismiss()
   port(t,'gate');stage('radio')
   radio.begin(t,i,answer,auto)
   routeLink(t-1,'street')
 }
 function deliver(t,n=0){
   if(n&&!ctx.C.valid(n))return
   if(n)t=W.rows[n-1][1]
   if(!Number.isInteger(t)||t<0||t>500)return
   if(people.open)people.ui.close(false)
   dismiss();port(t,'gate')
   stage('service')
   service.start(t,n)
 }
 const viewer=album(ctx,player,notes,t=>{dismiss();port(t,'gate');stage('vista')},()=>light?.shoot(time,4,data.fish||3),()=>stage('scope'))
 let returnAddress=0,fromTelescope=false
 const telescope=starPlatform({ctx,player,book,notes,
   read:t=>{letterId=t;journal=false;stage('letter')},
   back:()=>{stage('vista');viewer.resume()},
   photo:()=>{snapshot=true;notes.hit('tap')}})
 const atlas=starChart({api,book,player,notes,go:(how,to)=>{
    stage();touch(how+'-'+to)
 }})
 const worktable=atelier({ctx,book,player,notes})
 const chorus=lanternMail({ctx,book,notes,player,toLetter:t=>{letterId=t;journal=false;stage('letter')},returnDesk:()=>stage('glass')})
 const band=littleBand({path,notes,book,player,env,cheer:()=>light?.shoot(time,4,data.fish||3)})
 function outro(a){
  if(!light||time-lastFire<1.237)return
  lastFire=time
  if(path.elapse('constellation')>17.45){
   path.coda();notes.phrase(data.song,.263,.82)
   notes.bell(0,3.11,.71,1.997,-.31);notes.bell(4,3.68,.88,2,.21);notes.bell(7,4.22,.72,2)
  }
  else{notes.hit('wind');notes.bell(7,.71,.97,2)}
  const end=book.earned('shell')?data.forms:[[3,1],[2,7],[0,0],[1,8],[4,3],[5,4],[0,6],[2,1]]
  light.concert(state.t,a.end,end.concat([[3,9],[6,3],[7,0],[1,3],[1,1],[5,2],[0,1],[0,3]]),.73,.49)
 }
 const markets=trainMarket(W,ctx,optics.prelight)
 const pieces=procession(path,optics.prelight),letterWings=skyCourier()
 const stalls=specialSeat({api,path,pieces,hud,touch})
 const reply=replyBox({api,book,notes,player,pieces,stop:(k,t,n,m,here)=>{
   dismiss()
   if(here||k==='letter-train')pose('gate')
   if(k==='letter-fly'&&!here)letterWings.follow(t)
   ctx.trip(n,0,m,k==='letter-train'?'train':'fly');ticket.accept(t,n)
 }})
 let letterId=null,journal=false,atTalk=0
 let lastShot='',fov=0
 const parse=(s,start=false)=>{
  const invitation=readRibbon(s)
  if(invitation){
   s=invitation.route
   try{history.replaceState(null,'',location.href.split('#')[0]+s)}catch{}
   tide.folio.invite(invitation)
  }
  const route=/^#(?:night|fair|festival|show)(?:\/(\d{1,3})(?:\/([a-z]+))?)?$/.exec(s)
  if(s&&!route)return null
  const t=route&&route[1]&&+route[1]<=500?+route[1]:23
  const where=route&&seats.find(x=>x.id===route[2])?.id||'light'
  initial={t,where,title:!s,screen:s.startsWith('#show')}
  return [t-1,'street']
 }
 function routeLink(id,key){
  if(!active||!scene&&(!path.at()&&!initial&&path.active.v<39||key!=='street'))return false
  const next=scene==='entry'?'':('#night/'+String(id+1).padStart(3,'0'))
  try{if(location.hash!==next)history.replaceState(null,'',location.href.split('#')[0]+next)}catch{}
  return true
 }
 function pose(k='light'){
  const {level,runner}=actual()
  const pt=point(level.q,k)
  if(!pt)return
  people.cancel();api.stepAside()
  runner.reset(pt)
 }
 function stage(next=''){
  stalls.close()
  const was=scene
  if(was==='atlas')atlas.end()
  if(was==='radio')radio.leave()
  hud.toggleAttribute('data-yo-radio',next==='radio')
  if(was==='service')service.leave()
  hud.toggleAttribute('data-yo-service',next==='service')
  if(was==='scope')telescope.leave()
  if(was==='vista')viewer.stop()
  if(next==='letter')fromTelescope=was==='scope'
  hud.toggleAttribute('data-yo-ocular',next==='scope')
  if(was==='glass')worktable.leave()
  if(was==='glass'&&next!=='choir'||was==='choir')leaveCompanion()
  if(was==='choir')chorus.leave()
  hud.toggleAttribute('data-yo-choir',next==='choir')
  hud.toggleAttribute('data-yo-glass',next==='glass')
  if(was==='letter')reply.leave()
  hud.toggleAttribute('data-yo-postmark',next==='letter')
  stopFlute()
  scene=next;at=0;turn=0;drift=0;outside=next==='ride'||next==='cruise';notice.changeScene(next,outside)
  hud.toggleAttribute('data-yo-vista',next==='vista')
  if(next==='vista')viewer.enter(state.t)
  if(next==='scope'){telescope.enter(returnAddress);returnAddress=0}
  if(next==='cruise'){line=0;lastCall=-100;bellTimes.length=0;latest=false;scoreLine()}
  if(next==='bells')band.enter()
  hud.toggleAttribute('data-yo-atlas',next==='atlas')
  hud.toggleAttribute('data-yo-duet',next==='bells')
  entry.hidden=next!=='entry'
  player.hidden=!scene||!entry.hidden
  if(next==='atlas')atlas.enter()
  if(next==='choir')chorus.enter()
  if(next==='glass')worktable.enter()
  if(next==='letter')reply.pick(letterId,journal)
  hud.toggleAttribute('data-yo-stage',!!scene)
  if(scene)env.wait()
  else if(was){editCam=null;const a=actual();a.camera.near=.042*a.world.s;api.resize();env.wake()}
 }
 function arrive(id,key,travelled){
  active=true
  if(initial){
   const code=initial;initial=null
   ctx.setTime(1,1204,1);pose(code.where)
   if(code.title)stage('entry')
   else if(code.screen)stage('tour')
  }
  path.settle();notice.dismiss();ticket.arrive(state.t,travelled);tide.arrive();const drop=book.visit(state.t,travelled);if(drop)notice.indicate(say(W.name(drop.n)+'に灯りが届きました。＋9 コイン','Light delivered to '+W.name(drop.n)+'. +9 coins!'),4770)
 }
 function leave(){
  hand.leave();tide.leave();stalls.close()
  ticket.stop();showcase.remove();active=false;env.sound.neighbourhood=false;path.stop();notice.dismiss();$('yo-path').hidden=true;pieces.leave()
  if(panel.open)guide.close(false)
  if(scene)stage()
  tools.hidden=true;$('yo-address').hidden=true;$('yo-breeze').hidden=true
  draw?.dispose();draw=null
 }
 const aim=p=>{
  if(state.t&&!scene&&!path.follow){
    const m=actual().level.market
    const j=m?.active(p)??-2
    const started=trail(state.t)
    if(j>=-1&&started?.n)return {label:started.index===4?say('二人の曲を聴く','Hear your duet'):'♫ '+remaining(m,p),night:'market-stop'}
    if(j>=-1&&started)return {label:started.index===3?say('三つの灯がともった！','All three lit!'):say('灯を踏む ','Follow ')+remaining(m,p),night:'market-stop'}
    if(j>=-1)return {label:shopLabel(state.t,j),night:'market-stop'}
    const c=courtSite(actual().level.pads)
    if(c&&Math.abs(c.y-p.floor)<1&&Math.hypot(c.x-p.x,c.z-p.z)<9.3)
     return {label:say('街の手しごと','Meet a maker'),night:'court-story'}
  }
  if(path.follow&&path.at())return {label:say(path.at().verb,verbs[path.at().i]),night:'act-'+path.at().id}
  if(tide.near(p))return {label:say('街の催しに参加する','Join the town event'),night:'tide-event'}
  const station=showcase.aim(actual().level.q,p)
  if(station)return station
  if(draw?.counter.aim(actual().level.q,p))return {label:say('旅人から切符をもらう','Get a ticket from the traveller'),night:'counter'}
  const friend=draw?.friends.aim(p)
  if(friend)return friend
  const a=localAim(actual().level.q,p)
  if(a?.night==='light'&&palm())return {...a,label:say('夜市の案内','Market guide')}
  if(!a||!english)return a
  return {...a,label:prompts[a.night]||verbs[path.at()?.i]||'Interact'}
 }
 const guide=fairGuide({api,path,book,notes,notice,show:showAt,call:touch,guests:()=>draw?.friends.list.map(a=>a.n)||[]})
 const ticket=filmTicket({api,path,book,notice,notes,guide,dismiss,port,stage:k=>{if(k==='envelope'){letterId=23;journal=false;stage('letter')}else stage(k)},reply,studio:worktable,goToScene})
 let companion=0
 function greetOnTheWay(){
  companion=state.talking&&env.sound.residentPlaying?.(state.talking)?state.talking:0
  ctx.walkingInWith=companion
  try{people.ui.close(false)}finally{ctx.walkingInWith=0}
 }
 function leaveCompanion(){
  if(companion&&env.sound.residentPlaying?.(companion))env.sound.cancel()
  companion=0
 }
 let snapshot=false,repeatShow=0,showStart=0,outside=false,line=0,lastCall=-100,latest=false
 function still(){
  if(panel.open&&guide.current==='postcard')guide.capture(actual().canvas)
  if(!snapshot)return
  snapshot=false
  const {canvas}=actual(),town=String(state.t).padStart(3,'0')
  const downloaded=blob=>{
   if(!blob){notice.indicate(say('撮影できませんでした。','Photo unavailable.'));return}
   const a=document.createElement('a'),url=URL.createObjectURL(blob)
   a.href=url;a.download='Kazemachi-'+town+'-'+new Date().toISOString().replace(/\D/g,'').slice(0,15)+'.jpg'
   document.body.appendChild(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
   notice.indicate(say('景色を写真に残しました。','Photo saved.'))
  }
  try{cameraImage(canvas).toBlob(downloaded,'image/jpeg',.973)}catch{downloaded(null)}
 }
 // One traveller can take their saved Music Hall score to any wheel.
 let recital=null
 function stopFlute(){
   if(!recital)return
   recital.sound?.stop();recital=null;hud.removeAttribute('data-yo-solo')
 }
 function performFlute(){
   if(recital?.age<4.02)return
   stopFlute()
   const song=[...(data.song.some(k=>k>=0)?data.song:score)]
   recital={song,sound:notes.flute(song),start:time,age:0,note:noteAt(0,song),step:-10}
   outside=false;turn=drift=0;hud.setAttribute('data-yo-solo','')
   notice.changeScene('ride',false,true)
   playBar()
 }
 function playBar(){
   if(!recital)return
   const a=recital
   a.age=a.sound?.age()??(time-a.start)
   a.note=noteAt(a.age,a.song)
   const q=$('yo-reed')
   if(!q)return
   if(!q.childElementCount){
     const names=english?enPitches:jpNotes
     q.innerHTML=a.song.map((v,i)=>'<i title="'+(i+1)+'">'+(names[v]||'·')+'</i>').join('')
     a.step=-10
   }
   if(a.step!==a.note.i){
     a.step=a.note.i
     for(let [i,c] of [...q.children].entries())c.dataset.beat=i===a.step?'now':i<a.step?'past':'next'
     const btn=$('yo-flute')
     if(btn){btn.disabled=a.step<12;btn.setAttribute('aria-disabled',String(btn.disabled))}
   }
 }
 function scoreLine(){
  const out=$('yo-carol')
  if(!out)return
  const marks=say(['レ','ラ','高いレ'],['D','A','High D'])
  out.innerHTML='<span>'+marks.map((s,i)=>'<i data-lit="'+(i<line)+'">'+s+'</i>').join('')+'</span><b>'+(line===3?(latest?say('空からの返事。＋5 コイン','The sky replies. +5 coins'):say('また会えたね！','Good to see you again!')):say('鈴を三度鳴らして、街に合図を。','Ring the bell three times to greet the town.'))+'</b>'
 }
 // Three calls can overlap. Build a bounded envelope in scene time so that a
 // new call never resets the preceding tail, even between shutter samples.
 const bellTimes=[]
 function bellMotion(at){
  let rest=1
  for(const strike of bellTimes){
   const age=at-strike
   if(age<=0||age>=1.49)continue
   const p=age<.377?age/.377:(1.49-age)/1.113
   rest*=1-p*p*p*(10+p*(-15+6*p))
  }
  return 1-rest
 }
 function respond(){
  if(time-lastCall<(line===3?2.6:.396))return
  if(line===3)line=0
  lastCall=time
  bellTimes.push(time)
  if(bellTimes.length>3)bellTimes.shift()
  notes.bell([0,4,7][line],0,1.36)
  const c=(state.t+line*3)%10
  light?.shoot(time,[2,3,1][line],c)
  if(++line===3){
   latest=book.signal()
   notes.phrase([7,4,0,1,4,7],.216,.86)
   light?.concert(state.t,12,[[5,c],[4,c],[3,9],[1,0],[2,c],[0,6],[1,3],[5,c]],.85,.43)
  }
  scoreLine()
 }
 function dismiss(){
  guide.close(false);notice.dismiss();path.stop()
  if(scene)stage()
  env.wake()
 }
 function port(t,k='light'){
  if(t!==state.t||actual().air||actual().hunt||actual().trial||actual().journey)env.go(t-1,'street')
  pose(k);path.settle();routeLink(t-1,'street')
 }
 function startConcert(program){
  if(!light)return
  showStart=at
  light.concert(state.t,54,program||data.forms,.97,.66,true,true)
  repeatShow=at+(program||data.forms).length*.66+3.92
 }
 function showAt(k,arg){
  dismiss()
  if(k==='show'){
   port(state.t,'show');stage('show')
   book.stamp('show')
   startConcert(arg)
   return
  }
  if(k==='wish'){
   port(state.t,'lantern');stage('wish')
   return
  }
  if(k==='grand')port(23)
  const r=path.map
  let mark=k==='step'?r[arg]:r.find(x=>x.id===k)
  if(k!=='grand'&&!mark){port(23);mark=path.map.find(x=>x.id===k)}
  if(!mark||mark.id==='gate'){path.start(true);return}
  const {level,runner}=actual(),q=level.q
  people.cancel();api.stepAside()
  runner.reset({...q.at(0,Math.max(mark.v+.02,40.4),.0255),yaw:Math.PI-q.a,pitch:.12})
  path.settle();routeLink(state.t-1,'street')
  path.start()
 }
 // Take a normal public game action. A visit too short to earn a stamp
 // still leaves the same ticket in the book. No story flags are injected.
 function shipLetter(t,via,arrival=4){
   if(!Number.isInteger(t)||t<1||t>500||t===state.t||actual().journey||actual().air)return
   dismiss();people.cancel();stopTrail();api.stepAside()
   // Join the existing railway and the real flight controller. A cancelled
   // journey keeps the letter and never counts as delivering it.
   if(via==='rail'){
     pose('gate')
     env.train(t-1,false)
   }else env.fly(t-1,'street')
   if(actual().journey||actual().air)streetDelivery={t,arrival}
   else if(arrival===-1)notice.indicate(say('出発できませんでした。通りの地図からもう一度どうぞ。','Try departing again from the lane map.'),4100)
   else notice.indicate(say('手紙は預かったままです。通りの地図から再出発できます。','You still have the letter. Try again from the lane map.'),4800)
 }
 function enterLane(t=state.t||lastLane,j=-1,companion=0){
   streetDelivery=0
   stopTrail()
   dismiss()
   if(t!==state.t||actual().air||actual().journey||actual().hunt||actual().trial)port(t,'gate')
   const {runner,level}=actual(),m=level.market
   if(!m)return
   lastLane=t
   const pt=j<0||j===5||j===6?m.spawn(.16,10.27,.012,.113):m.facing(j)
   if(j===5)startTrail(t)
   if(j===6&&companion)startDuet(t,companion)
   if(level.ground(pt.x,pt.z,pt.floor)==null)return
   people.cancel();api.stepAside();runner.reset(pt)
   path.settle();routeLink(t-1,'street');env.wake()
 }
 function goToScene(stop){
   const {entry:action,town}=stop
   notice.acceptInvitation()
   ticket.revoke()
   if(action==='whale'||action==='wardrobe'){tide.folio.click(action);return}
   if(action==='avenue'){
     enterLane(town)
     ctx.setTime(1,868+(town%5)*18,1);return
   }
   if(action==='radio'){listen(town);return}
   if(action==='locals'){deliver(town,stop.who||0);return}
   if(action.startsWith('ft-')){ticket.depart(+action.slice(-1));return}
   dismiss()
   port(town,action==='vista'?'gate':'light')
   ctx.setTime(1,action==='vista'?town===467?558:town>50?1012:308:action==='atlas'?1107:1204,1)
   if(action.startsWith('walk-')){
     const k=action.slice(5)
     showAt(k)
     path.update(0,false)
     stalls.refresh(false)
     if(path.at()?.id===k)stalls.enter()
     return
   }
   if(action==='flute'){touch('ride');touch('flute');return}
   if(action==='fish'||action==='shell'){pose(action);path.settle();guide.open(action);return}
   touch(action)
 }
 function touch(k){
  if(!active)return
  if(scene==='entry'&&k.startsWith('quick-')){
    const action=k.slice(6)
    if(!['shell','fish','train','scenery-24'].includes(action))return
    touch('free')
    if(action==='train'){
      const next=W.neighbors[state.t].find(([n])=>n!==state.t)?.[0]
      touch(next==null?'atstation':'train-'+next)
    }else touch(action)
    return
  }
  if(palm()||scene==='entry'){
   // The same sheet can be opened from the title and the street. Browsing
   // tabs never starts a game or replaces a saved position.
   if(k==='hm-back'){guide.back();return}
   if(k==='local-fly'&&(!scene||scene==='entry')){
     const scenic=scene==='entry'||path.follow
     if(scene==='entry')touch('free')
     else dismiss()
     api.takeoff()
     if(scenic&&actual().air)actual().air.options.scenic=true
     return
   }
   if(['light','places','controls'].includes(k)&&(!scene||scene==='entry')){notes.enable();guide.open(k);return}
   if(k.startsWith('hand-')){
    const action=k.slice(5)
    guide.close(false)
    if(action==='join'||action==='whale')path.stop()
    if(action==='view'&&scene==='entry')touch('free')
    if(['join','today','whale','view','wardrobe'].includes(action))tide.folio.click(action)
    if(action==='view')env.wake()
    return
   }
   if(scene==='entry'&&panel.open){
    if(['earlier','later'].includes(k)){guide.click(k);return}
    if(!['close','language','quality','sound','film','radio'].includes(k)){
      if(k==='front'){guide.close();return}
      guide.close(false)
      touch('free')
    }
   }
  }
  if(k==='avenue'||k==='view-avenue'){notes.enable();enterLane();return}
  if(k==='market-stop'){
    const t=state.t,{runner,level}=actual()
    const j=level.market?.active(runner.p)??-2
    if(j< -1||!t)return
    notes.enable();people.cancel()
    if(document.pointerLockElement)document.exitPointerLock()
    streetClock(ctx,t,runner.p)
    openStreet({W,ctx,people,notes,t,j:trail(t)?5:j,minute:ctx.minute(),wake:()=>env.wake(),travel:enterLane,shipLetter,
     harbor:()=>{lastLane=t;dismiss();stopTrail();people.cancel();api.stepAside();port(0,'gate')},
     skyline:()=>{dismiss();stage('vista')},
     story:()=>meet(W,t,notes,q=>{dismiss();port(q,'gate');stage('vista')},nextPort(t)),
     celebrate:()=>{notes.chromatic([0,4,7,11,12,16,19],.096,.72);light?.shoot(time,5,data.fish||3)}
    })
    return
  }
  if(k==='court-story'){
    meet(ctx.W,state.t,notes,t=>{dismiss();port(t,'gate');stage('vista')},nextPort(state.t))
    return
  }
  if(k==='tide-event'){tide.openGame();return}
  if(scene==='radio'&&radio.click(k))return
  if(k==='radio'){
   if(actual().journey||actual().air||actual().trial||actual().hunt)return
   const t=scene==='entry'&&notice.invited?.entry==='radio'?notice.invited.town:state.t
   listen(t);return
  }
  if(k==='nearby'){notes.enable();stalls.enter();return}
  if(k==='sound'||k==='language'||k==='quality'){
   if(k==='quality'){
     autoLite=false
     const box=$('footLite');box.checked=!api.menu.prefs.lite
     box.dispatchEvent(new Event('change'))
   }
   else if(k==='sound')env.sound.mute()
   else{setLanguage(english?'ja':'en');path.labels()}
   notice.refresh()
   if(panel.open)guide.open(guide.current)
   if(scene){notice.changeScene(scene,outside,!!recital);if(scene==='vista')viewer.chrome();if(scene==='cruise')scoreLine()}
   return
  }
  notes.enable()
  if(k==='counter'){draw?.counter.punch(time);notes.hit('good');k='film'}
  if(scene==='entry'&&(k==='start'||k==='free')){
    const ready=notice.acceptInvitation()
    if(k==='start'&&ready){goToScene(ready);return}
  }
  if(scene==='service'&&service.click(k))return
  if(ticket.action(k))return
  if(k==='morning'||/^snack-for-[1-9]\d{0,4}$/.test(k)){
   const id=k==='morning'?0:+k.slice(10)
   if(id>50000||actual().journey||actual().air||actual().trial||actual().hunt)return
   deliver(state.t,id);return
  }
  if(k==='vista'||/^scenery-\d{1,3}$/.test(k)){
   const t=k==='vista'?state.t:+k.slice(8)
   if(t<=500){dismiss();if(t!==state.t||actual().journey||actual().air||actual().hunt||actual().trial)port(t,'gate');stage('vista')}
   return
  }
  if(scene==='scope'&&telescope.click(k))return
  if(scene==='vista'){
   if(viewer.click(k))return
   if(k==='view-walk'){
     stage()
     const {runner,level}=actual(),court=state.t>50?courtSite(level.pads):null
     if(court&&level.ground(court.entry.x,court.entry.z,court.entry.floor)!=null){
       people.cancel();api.stepAside();runner.reset(court.entry)
     }else pose('gate')
     path.settle();env.wake();return
   }
  }
  if(scene==='choir'){
   if(k==='sky-snap'||k==='sky-save'){snapshot=true;notes.hit('tap');return}
   if(chorus.click(k))return
  }
  if(scene==='glass'){
   if(k==='sky-lights'&&worktable.session?.order.length===3){stage('choir');return}
   if(worktable.touch(k))return
   if(k==='desk-mail'&&state.t){letterId=state.t;journal=false;stage('letter');return}
   if(k==='unfold'||k==='close'){stage();return}
   if(k==='camera'){snapshot=true;return}
  }
  if(scene==='letter'){
   if(k==='close'&&fromTelescope){returnAddress=reply.info.opened?.t||23;stage('scope');return}
   if(k==='close'){stage();if(journal)guide.open('log');else $('yo-end').querySelector('[data-yo=letters]')?.focus({preventScroll:true});return}
   if(k==='camera'){snapshot=true;return}
   reply.action(k);return
  }
  if((k==='letters'&&(notice.standing||path.at()?.id==='toast'))||/^reread-\d+$/.test(k)&&data.opened.includes(+k.slice(7))){
   journal=k!=='letters';letterId=journal?+k.slice(7):ticket.homeLetter
   if(panel.open)guide.close(false)
   stage('letter');return
  }
  if(scene==='bells'&&band.strike(k))return
  if(scene==='atlas'&&atlas.click(k))return
  if(k==='glass'||k==='glass-way'||k==='my-glass'||/^glass-at-\d+$/.test(k)){
   if(k==='my-glass'&&$('kz-panel').open)greetOnTheWay()
   let target=state.t
   if(k.startsWith('glass-at-')){
    const to=Number(k.slice(9));if(!Number.isInteger(data.glass[to]))return
    target=to
   }
   if(target===state.t&&(actual().hunt||actual().trial))return
   dismiss();port(target,'glass')
   if(k!=='glass-way')stage('glass')
   else notice.indicate(say('テーブルに近づいて、小さな街を作ろう。','Approach the workbench to make a miniature.'),3700)
   return
  }
  if(k==='atlas'){dismiss();stage('atlas');return}
  if(k==='flute'&&scene==='ride'){performFlute();return}
  if(k==='railcam'){carriage.advance();return}
  if(k==='reelrail'){carriage.direct();return}
  if(k==='reverse'){turn=turn?0:PI;if(scene==='cruise'&&!outside){notice.changeScene(scene,outside,!!turn);scoreLine()}return}
  if(k==='window'){stopFlute();outside=!outside;turn=drift=0;notice.changeScene(scene,outside,!!recital);if(scene==='vista')viewer.chrome();if(scene==='cruise')scoreLine();return}
  if(k==='constellation'){if(path.at()?.id==='toast')path.play('toast');return}
  if(k==='onward'){notice.dismiss();env.wake();return}
  if(k==='close'){if(panel.open)guide.close();else stage();return}
  if(k==='camera'){if(panel.open)guide.close();snapshot=true;notes.hit('tap');return}
  if(k==='start'||k==='free'||k==='restart'){
   ticket.revoke();dismiss();port(state.t);if(k!=='free')path.start(true);return
  }
  if(k==='stride'){notice.dismiss();if(path.follow)path.stop(true);else path.start();return}
  if(k.startsWith('act-')){path.play(k.slice(4));return}
  if(k==='cruise'){dismiss();stage('cruise');return}
  if(k==='respond'&&scene==='cruise'){respond();return}
  if(k==='ride'){
   dismiss();port(state.t,'ride');draw?.wheel.board();stage('ride');book.stamp('ride');return
  }
  if(k==='show'){showAt('show');return}
  if(k==='tour'){dismiss();stage('tour');return}
  if(k==='take-wing'&&scene==='tour'){
    const {camera}=actual(),origin=camera.position.clone(),look=camera.getWorldDirection(origin.clone())
    dismiss();api.flyFromView(origin,look)
    if(actual().air)actual().air.options.scenic=true
    return
  }
  if(k==='launch'){
   const [f,c]=data.forms[data.launched%data.forms.length]
   if(light?.shoot(time,f,c)){data.launched++;book.save()}
   return
  }
  if(scene||api.busy())return
  if(k.startsWith('to-')){dismiss();port(state.t,k==='to-market'?'light':k.slice(3));return}
  if(guide.click(k))return
  dismiss()
  if(k==='local-fly')api.takeoff()
  if(k==='atstation'){pose('gate');metro.open()}
  if(k==='locals'||k==='diary')people.ui.open(k==='diary'?'diary':'town',state.t,true)
  if(k==='shops')life.open('play')
  if(k==='streets')api.reset(state.t?'street':'market')
  if(k==='front'){ticket.revoke();port(23);stage('entry');routeLink(state.t-1,'street')}
  if(k.startsWith('person-'))people.ui.open('person',+k.slice(7),true)
  if(/^(warp|sky|train|bridge)-\d+$/.test(k)){
    const [type,target]=k.split('-'),to=+target
    if(to<0||to>500)return
    if(type==='warp')port(to)
    else if(type==='sky')env.fly(to-1)
    else if(to!==state.t&&(type==='train'||W.neighbors[state.t].some(a=>a[0]===to))){
     if(path.active.v>=39.2)pose('gate')
     env.train(to-1,type==='bridge')
     if(type==='bridge'&&actual().journey)env.msg(say('橋に着いたら W で前へ。E で自動歩行に切り替えられます。','Use W on the bridge, or press E to auto-walk.'),7200)
    }
  }
 }
 function key(e){
  if(!active)return false
  if(makerOpen()||inStreet())return true
  if(tide.key(e))return true
  const k=e.code
  if(ticket.visible){e.stopImmediatePropagation();return true}
  if(panel.open){e.stopImmediatePropagation();return guide.key(e)}
  if(scene){
   e.stopImmediatePropagation()
   if(scene==='vista'){
    if(viewer.key(e))return true
    if(k==='KeyI'){e.preventDefault();if(!e.repeat)touch('close');return true}
   }
   if(scene==='radio'&&radio.key(e))return true
   if(scene==='service'&&service.key(e))return true
   if(scene==='scope'&&telescope.key(e))return true
   if(scene==='choir'&&chorus.key(e))return true
   if(scene==='glass'&&worktable.key(e))return true
   if(scene==='letter'&&reply.key(e))return true
   if(scene==='bells'&&band.key(e))return true
   if(scene==='atlas'&&atlas.key(e))return true
   if(k==='KeyK'&&['show','ride','cruise'].includes(scene)){e.preventDefault();if(!e.repeat)touch('window');return true}
   if(k==='KeyE'&&scene==='ride'){e.preventDefault();if(!e.repeat)touch('flute');return true}
   if(k==='KeyE'&&scene==='cruise'){e.preventDefault();if(!e.repeat)touch('respond');return true}
   if(k==='Escape'&&scene!=='entry'||scene==='entry'&&k==='Enter'&&!e.target.closest?.('button,a')||k==='KeyX'&&scene!=='entry'){
    e.preventDefault();if(!e.repeat)touch(scene==='entry'?(!notice.invited?'free':'start'):k==='KeyX'?'launch':'close')
   }
   return true
  }
  if(api.busy()||e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return false
  if(((k==='KeyK'&&stalls.available())||(k==='Escape'&&stalls.busy()))&&!actual().journey&&!actual().air){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)touch('nearby');return true
  }
  if(k==='Digit8'&&!actual().journey&&!actual().air&&!actual().hunt&&!actual().trial){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)touch('radio');return true
  }
  if(k==='KeyI'&&!actual().journey&&!actual().air&&!actual().hunt&&!actual().trial){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)touch('vista');return true
  }
  if(k==='KeyZ'&&actual().journey&&carriage.ticketRide){
   e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)touch('reelrail');return true
  }
  if(k==='KeyK'&&actual().journey&&!actual().journey.walking){
   e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)touch('railcam');return true
  }
  if(k==='KeyO'&&notice.standing){
   e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)touch('letters');return true
  }
  if(k==='KeyE'&&notice.standing&&path.at()?.id==='toast'){
   e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)touch('constellation');return true
  }
  if(!['KeyY','KeyX','KeyZ'].includes(k))return false
  if(k!=='KeyX'&&(actual().journey||actual().air||actual().trial||actual().hunt))return false
  e.stopImmediatePropagation();e.preventDefault()
  if(!e.repeat)touch(k==='KeyY'?'light':k==='KeyZ'?'stride':'launch')
  return true
 }
 $('kz-root').addEventListener('click',e=>{let b=e.target.closest('[data-yo]');if(b){e.stopPropagation();touch(b.dataset.yo)}})
 panel.addEventListener('cancel',e=>{e.preventDefault();guide.retreat()})
 function before(dt){
  if(!active)return
  tide.tick(dt)
  if(tide.blocked)return
  showcase.refresh(actual(),!!scene||ticket.visible||stalls.busy(),time)
  env.sound.neighbourhood=!scene&&!path.follow&&!ticket.visible&&!stalls.busy()
  if(ticket.visible){hand.leave();ticket.update(scene,dt);return}
  if(streetDelivery&&!actual().journey&&!actual().air&&!scene&&!panel.open&&!inStreet()){
   const {t:town,arrival}=streetDelivery;streetDelivery=0
   if(town===state.t){enterLane(town,arrival);return}
  }
  if(inTransit&&!actual().journey&&!actual().air&&!panel.open&&!scene){
   const q=inTransit;inTransit=null
   if(state.t===q.to){listen(q.from,true);return}
  }
  if(panel.open)guide.tick(performance.now())
  if(atTalk!==state.talking){
    atTalk=state.talking
    if(atTalk&&book.reunion(atTalk)){
     notes.phrase([0,4,7,5,4,7],.165,.7)
     api.people.ui.message(say('手紙の差出人に会えました。＋12 コイン','You met your pen pal! +12 coins.'))
    }
  }
  if(atTalk&&data.reunions.includes(state.t)&&$('kz-panel').open&&!$('glass-together')&&people.ui.page.name==='talk'){
    const hero=suite(state.t,W)
    if(atTalk===hero.n){
      const b=document.createElement('button')
      b.id='glass-together';b.dataset.yo='my-glass';b.type='button'
      b.innerHTML='<span><small>'+say('手紙のつづき　／　星の温室','After the letter · Star Glasshouse')+'</small><b>'+hero.title+'</b>'+say('一緒に小さな街を作ろう','Build a miniature together')+'</span><b>→</b>'
      $('kz-paper').prepend(b)
    }
  }
  const {air,journey,hunt,trial}=actual()
  if(state.t&&!scene&&!air&&!journey&&actual().level?.market){
    const {runner,level}=actual(),pad=level.market.pad
    if(Math.hypot(pad.x-runner.p.x,pad.z-runner.p.z)<24)streetClock(ctx,state.t,runner.p)
  }
  if(!scene&&!panel.open&&!inStreet()&&!air&&!journey&&!hunt&&!trial&&trail(state.t)){
   const {runner,level}=actual(),hit=stepTrail(state.t,level.market,runner.p)
   const walking=trail(state.t)
   if(hit&&walking?.n)notes.chromatic(walking.music.slice(-2).map(v=>v-60),.194,.797)
   else if(hit)notes.chromatic(hit===3?[7,12,16,19,24]:[0,4,7].map(n=>n+hit*3),.106,.65)
   if(hit&&hit===walking.route.length)light?.shoot(time,4,data.fish||3)
  }
  path.update(scene||panel.open||api.busy()?0:dt,!!(scene||panel.open||api.busy()))
  ticket.update(scene,dt)
  stalls.refresh(!!(scene||panel.open||ticket.visible||api.busy()||air||journey||hunt||trial||hud.hasAttribute('data-clean')))
  notice.update(!!scene,panel.open||api.busy(),hud.hasAttribute('data-clean'))
  hand.update()
 }
 function move(...args){return inStreet()||makerOpen()||ticket.visible||stalls.move(...args)||path.move(...args)}
 function lens(delta){
  improvePace(delta)
  const {camera,reduced}=actual()
  let dt=min(.105,delta)
  time+=dt;at+=dt
  if(!scene&&!editCam&&!stalls.busy()){carriage.pose(actual());tide.camera(dt);return}
  let shift=reduced?0:Math.sin(at*.136)*.093
  const vertical=camera.aspect<.88,portraitTitle=scene==='entry'&&vertical
  const a=portraitTitle?.321+shift*.128:.33+shift,r=820
  drift+=(turn-drift)*(1-Math.exp(-dt*3.51))
  let hero=vertical?[[sin(a)*1571,portraitTitle?497:396,cos(a)*1571],[-14,portraitTitle?-2:10,4],portraitTitle?45:42]:[[sin(a)*r,165+Math.cos(shift*9)*14,cos(a)*r],[-184,151,25],46]
  // Frame the harbour above the open menu, keeping the skyline live.
  if(portraitTitle&&palm()&&!notice.invited)hero[1][1]=innerHeight<745?-298:-232
  if(!scene&&stalls.busy())hero=stalls.lens(time,vertical,reduced)||hero
  if(scene==='vista')hero=viewer.view(actual(),time,at,dt,vertical,reduced)
  if(scene==='scope')hero=telescope.view(dt,camera.aspect)
  if(scene==='service')hero=service.view(dt,camera.aspect)
  if(scene==='radio')hero=radio.view(dt,camera.aspect)||hero
  if(scene==='choir')hero=chorus.lens(at,vertical)
  if(scene==='atlas')hero=atlas.lens(at,vertical,reduced)
  if(scene==='letter')hero=reply.animate(dt)
  if(scene==='tour'){
   const theta=1.37+(reduced?0:at*.093)+drift
   const h=.5-.5*cos(at*.18)
   const radius=vertical?1210:720+h*230
   hero=[[sin(theta)*radius,385+107*h,cos(theta)*radius],[-96,141-57*h,-24],vertical?55:49]
  }
  if(scene==='show'||scene==='wish'||scene==='bells'||scene==='glass'){
   const {level:q0,world}=actual(),q=q0.q
   const point=(u,v,y)=>{const p=q.at(u,v,y);return world.place(new T.Vector3(p.x,p.floor,p.z)).toArray()}
   if(scene==='glass')hero=worktable.lens(point,at,vertical,reduced)
   else if(scene==='bells'){
    band.advance(at);hero=band.lens(point,vertical,reduced)
   }else if(scene==='show'){
    if(at>=repeatShow)startConcert(data.forms)
    const d=at-showStart,duration=repeatShow-showStart
    const reveal=reduced?1:wave(1.27,4.87,d)*wave(duration,duration-2.31,d)
    const slip=reduced?0:sin(d*.438)*reveal
    const h=vertical?3.5:0
    if(outside)hero=[point(3.18+slip*2.73,61.92,2.84+slip*.32),point(0,92,33),vertical?83:56]
    else hero=[point(slip*4.15-1.41,59.32-(vertical?17.4:8.25)*reveal,26.23+10.47*reveal+(state.t===6?4.295*(1-reveal):0)),
     point(-1.561*slip,94.11,36.4+h-4.41*reveal),vertical?73:45+12*reveal]
   }else{
    const f=wave(0,8,at)
    hero=[point(-2.79-.95*f,60.22-f*.24,2.17+4.68*f),point(-3.68+.393*f,63.71+1.51*f,2.41+6.01*f),vertical?65:49]
   }
  }
  if(scene==='ride'&&draw){draw.wheel.advance(time,scene,reduced);playBar()}
  let shot=editCam||(scene==='cruise'&&draw?draw.ship.view(time,outside?drift:turn,bellMotion(time),!outside,vertical):null)||(scene==='ride'&&draw?(recital?draw.wheel.solo(at,camera.aspect,reduced):draw.wheel.view(at,outside?drift:turn,0,outside,vertical)):null)||hero
  const [pos,to,f,up]=shot
  camera.position.fromArray(pos)
  if(up)camera.up.fromArray(up)
  camera.lookAt(...to)
  if(up)camera.up.set(0,1,0)
  camera.fov=f
  // Distances below are local metres. Keep this invariant in the tiny outer
  // towns as well: 0.42 world units there cuts through a face 3.8 m away.
  const closeView=['radio','service','scope','ride','vista','wish','show','cruise','bells','letter','glass'].includes(scene)
  camera.near=editCam ? .029*actual().world.s : (up||closeView||stalls.busy()) ? .04*actual().world.s : .42
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  if(scene==='service')service.project(camera)
  if(scene==='atlas')atlas.paint(at)
 }
 function paint({root,port,cam,now,showing,pier,home}){
  const frame={time,cam,scene,recital,studio:worktable.session,duet:scene==='bells'?band.echo():null,call:bellMotion(time),book,data,notes,at,guest:guide.guest,player:actual(),town:state.t,phase:env.light(false),W}
  if(!light)light=skylights(root,notes)
  tide.render(root,time)
  if(tide.radio.enabled)tide.walk.prepare(optics.prelight,env.renderer,cam,port.scene)
  frame.viewport=frameSize(frame.player.canvas)
  carriage.install(frame.player)
  letterWings.animate(root,frame)
  const busy=pieces.prepare(state.t,time,!!scene||path.active.v<72,env.renderer,cam,port.scene)
  boroughHours(frame.phase===2?1:frame.phase===1?.643:.061)
  light.update(frame)
  if(scene==='choir')chorus.paint(cam,frame.viewport.height)
  const near=home<0?pier:showing.get(home)?.square
  const arriving=near&&scene!=='entry'&&!draw
  if(arriving)draw=markets.arrive(near.squareGroup,state.t)
  if(!arriving&&!busy&&!document.hidden&&!editCam){
    const {options,journey,air}=frame.player,invitation=notice.invited
    // Stop 023 on the ticket first opens the envelope at Music Hall.
    const upcoming=ticket.visible?ticket.forecast:
      scene==='entry'?(invitation?.entry==='ft-3'?6:invitation?.town??state.t):
      scene==='letter'?reply.info.opened?.t:
      (journey||air)&&options.destination!=null?options.destination+1:null
    if(draw&&upcoming===state.t)markets.clear()
    else if(!markets.preview(upcoming,env.renderer,cam,port.scene)&&upcoming!=null)prepareRoof(upcoming,optics.prelight,env.renderer,cam,port.scene)
  }
  draw?.update(frame)
  if(near&&(!scene||scene==='bells'||scene==='letter'||scene==='ride'||scene==='cruise'))pieces.update(near.squareGroup,frame);else pieces.hide()
  if(scene==='letter')reply.paint(cam)
 }
 const tide=sharedSky({api,book,postOffice:radio,notes,notice,path,scene:()=>scene,free:()=>{notes.enable();touch('free')},
   special:()=>panel.open||ticket.visible||stalls.busy(),
   land(t,p){
    notes.enable();ticket.revoke();notice.acceptInvitation()
    dismiss();port(t)
    if(!p){
     const {level,runner}=actual(),q=level.q
     for(const [u,v] of [[.22,23.36],[-.4,19.75],[0,31.05],[0,9]]){
      const pos=q.at(u,v,0),floor=level.ground(pos.x,pos.z,pos.floor)
      if(floor!=null&&Math.abs(floor-pos.floor)<.42){runner.reset({...pos,floor,yaw:-q.a,pitch:.052});path.settle();break}
     }
    }
    if(p){
     const [x,z,floor,yaw,pitch]=p,{level,runner}=actual()
     const y=level.ground(x,z,floor)
     if(y!=null&&Math.abs(y-floor)<.67){
      runner.reset({x,z,floor:y,yaw,pitch});path.settle()
     }else notice.indicate(say('道が変わったため、夜市の入口から再開します。','The path changed. Resuming by the market.'),4100)
    }
   },
   fire:(kind,hue)=>light?.shoot(time,kind,hue)})
 const hand=mountHandheld({api,path,notice})
 const signage={get english(){return english},label:n=>place(W,n)}
 return {tide,optics,viewer,telescope,service,radio,ticket,path,pieces,band,worktable,atlas,chorus,carriage,reply,signage,get observation(){return {minute:ctx.minute(),night:env.light(false)===2?1:env.light(false)===1?.55:.13,time,t:state.t,signal:scene==='vista'?viewer.signal:null,feature:scene==='vista'?(editCam?viewer.cinemaFeature:viewer.feature):null,frame:scene==='vista'?viewer.frame:null,reel:scene==='vista'?viewer.reel:null}},get draw(){return draw},notice,book,notes,guide,still,get fireworks(){return light},routeLink,parse,arrive,leave,key,aim,touch,before,move,lens,paint,get block(){return inStreet()||makerOpen()||tide.blocked||ticket.visible||panel.open||!!scene},get wide(){return !!(scene||editCam)},get stage(){return scene},get time(){return time},get data(){return {active,scene,at,time,ui:guide.current,t:state.t}},set lensPose(v){editCam=v;if(!v)api.resize()}}
}
