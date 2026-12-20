import {localReading} from './air-voice.mjs'
import {approach} from '../walkin/timetable.mjs'
import {clerk} from './opening-bell.mjs'
import {V,PI} from './primitives.mjs'
import {english,say,setLanguage,place} from './language.mjs'
import {letters,number} from './air-tracks.mjs'
import {listeningTable} from './air-stand.mjs'
import {receiver} from './air-sound.mjs'
import {controlDesk,heroName} from './air-panel.mjs'

const stampKey='kazemachi.pocket-post.1'
const valid=n=>Number.isInteger(n)&&n>=0&&n<=500
function read(){
 const delivered=new Set()
 try{for(const n of JSON.parse(localStorage.getItem(stampKey)||'[]'))if(valid(n))delivered.add(n)}catch{}
 return {delivered,stamp(t){
  delivered.add(t)
  try{localStorage.setItem(stampKey,JSON.stringify([...delivered]))}catch{}
 }}
}
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const mix=(a,b,x)=>a+(b-a)*x
const arrival=t=>t===0?0:(t-1)%10+1
const featured=[23,20,6,24,467,0,500,38,131,90,376,317,127,184]

export function postOffice({api,player,open,exit,refresh,home,train,station}){
 const {ctx}=api.people,{W,state,env}=ctx,{sound}=env,current=env.state
 const book=read()
 let info=null,box=null,shop=null,slot=null,actor=null,clock=0,zoom=0,gyro=0,visits=0,previous=false,called=false
 const desk=controlDesk({player,W,sound,book,closeList})
 const deck=receiver(sound,{line:k=>desk.speaking(k),done:finished,warning:()=>desk.warn(true)})
 const live=KZ_LOCAL_READING?localReading(player,sound,deck):null
 function header(){
  const {n,row,mode}=info
  info.role=clerk(ctx,n,english).title
  info.who=heroName(W,n,mode==='reply'?row.to:row.by)
 }
 function finished(part){
  if(!info)return
  info.ended=true
  if(part==='c')info.heard=true
  if(part==='q'){
   info.heard=true
   if(!book.delivered.has(info.origin)){
    book.stamp(info.origin)
    desk.notice(say('返事に消印がつきました　','Postmarked　')+number(info.origin)+' → '+number(info.t)+'　✦')
    info.bright=clock
   }
  }
  desk.action(info.mode,info.ended,info.heard)
 }
 function program(parts){
  const {t,origin,mode,host}=info
  info.ended=false;info.bright=clock
  desk.warn(false);desk.paused(false);desk.action(mode,false,info.heard)
  deck.tune(t,origin,parts||(mode==='intro'?['d','a','b']:mode==='letter'?['c']:['q']),host)
 }
 function begin(t,origin,reply,auto=false){
  const row=letters[origin],n=reply?row.friend:row.n,then=reply?row.then:row.at
  const {runner,options,level,reduced}=current(),q=level.q
  state.focus=0;state.face=0;state.morning={t,ids:[n]}
  ctx.setTime(0,then,1)
  actor=ctx.figures().get(n)
  if(!actor?.at){
   // If a visit starts during the change of shift, meet the same person
   // at their next confirmed work stop. Never use a substitute actor.
   ctx.setTime(0,W.rows[n-1][14],1)
   actor=ctx.figures().get(n)
  }
  if(!actor?.at){delete state.morning;exit();return}
  slot=actor.at
  shop={id:n,still:!!reduced,fill:[.031,.22,.548][env.light(false)]||0,other:0,side:slot.side,v:slot.v,center:slot.v,wide:false,cue:0,reply:0,talk:0}
  options.morningShop=shop
  runner.reset({...q.at(.69*slot.side,slot.v,slot.k===4?.093:.0255),yaw:slot.side*PI/2-q.a,pitch:-.114})
  box=listeningTable(ctx.figures().root,slot,t,shop.fill)
  const host=auto&&++visits%12===0||!auto&&t===500&&book.delivered.size>=500?11:arrival(t)
  const mode=reply?'reply':'intro'
  info={t,n,origin,row,then:ctx.minute(),host,mode,heard:false,ended:false,auto,closeup:false,bright:-8}
  clock=zoom=gyro=0;called=false
  header();desk.show(info);program()
  // Opening the office is an explicit visit, not an automatic delivery.
  // Keep the underlying town URL valid even when the player walks away.
 }
 function leave(){
  if(!info)return
  live?.close(true);deck.reset();desk.end()
  const options=current().options
  if(options?.morningShop===shop)delete options.morningShop
  delete state.morning
  box?.dispose();info=actor=slot=shop=box=null
 }
 function onFoot(){
  const {n}=info,{runner,level}=current(),dest=approach(level.q,slot,.38)
  exit();state.focus=n
  runner.reset(dest)
 }
 function changeTown(t,auto=false){
  if(!valid(t))return
  open(t,false,auto)
 }
 function dispatch(){
  if(called||!info||desk.open)return
  if(info.mode==='intro'){
   info.auto=false;info.heard=false;info.mode='letter';info.closeup=false
   desk.flags(false,false);program();return
  }
  if(!info.heard&&!info.ended)return
  if(info.mode==='reply'){changeTown(info.t);return}
  const from=info.origin
  called=true
  const flight=()=>{if(info?.origin===from&&called)open(from,true)}
  if(current().reduced)flight()
  else{
   const card=player.querySelector('.ap-letter')
   card?.classList.add('ap-away')
   setTimeout(flight,354)
  }
 }
 function closeList(){
  if(!desk.open)return
  desk.hide();deck.pause(previous);desk.paused(deck.paused)
 }
 function findAnother(t){
  const p=featured.indexOf(t)
  if(p>=0&&p<featured.length-1&&!book.delivered.has(featured[p+1]))return featured[p+1]
  for(let j=1;j<=501;j++){const x=(t+137*j)%501;if(!book.delivered.has(x)&&x!==t)return x}
  return (t+137)%501
 }
 function click(k){
  if(!info)return false
  if(live?.active){if(k==='air-reading-close')live.close();else if(k==='air-reading-play')live.generate();return true}
  if(k==='air-say'){live?.open(info.n,info.who);return true}
  if(k==='air-station'){station();return true}
  if(k==='air-xlist'){closeList();return true}
  if(k==='air-up'||k==='air-down'){desk.turn(k==='air-up'?-1:1);return true}
  if(/^air-go-\d{1,3}$/.test(k)){changeTown(+k.slice(7));return true}
  if(k==='air-close'&&desk.open){closeList();return true}
  if(desk.open||called)return true
  const {t,row,origin}=info
  switch(k){
  case 'air-mute':
   sound.mute();refresh()
   if(sound.pref.enabled){
    desk.status();program()
   }else{desk.status()}
   break
  case 'air-lang':
   setLanguage(english?'ja':'en');refresh();header()
   desk.show(info);desk.paused(deck.paused);desk.warn(deck.missing)
   break
  case 'air-pause':
   deck.pause(!deck.paused);desk.paused(deck.paused);break
  case 'air-auto':
   info.auto=!info.auto;desk.flags(info.closeup,info.auto)
   if(info.auto&&info.mode!=='intro'){changeTown(t,true);break}
   desk.notice(info.auto?say('曲が終わると、次の町へ。','A new town after each record.'):say('ここでひと休み。','Staying in this town.'))
   break
  case 'air-list':
   previous=deck.paused;deck.pause(true);desk.paused(true);desk.directory();break
  case 'air-replay':program();break
  case 'air-zoom':info.closeup=!info.closeup;desk.flags(info.closeup,info.auto);break
  case 'air-action':dispatch();break
  case 'air-train':
   if(info.mode==='letter'&&info.heard){onFoot();train(origin,row)}
   break
  case 'air-prev':case 'air-next':changeTown((t+(k==='air-prev'?500:1))%501,info.auto);break
  case 'air-walk':onFoot();break
  case 'air-close':home();break
  default:return false
  }
  return true
 }
 function key(e){
  if(!info)return false
  if(live?.key(e)||desk.listKey(e))return true
  if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return true
  if(['Space','Enter'].includes(e.code)&&e.target.closest?.('button'))return true
  const id={Escape:'walk',KeyX:'walk',Digit8:'walk',KeyM:'mute',KeyE:'action',KeyI:'zoom',KeyA:'prev',KeyD:'next',ArrowLeft:'prev',ArrowRight:'next',Space:'pause',Slash:'list',Enter:'action'}[e.code]
  if(id){e.preventDefault();if(!e.repeat)click('air-'+id)}
  return true
 }
 function view(dt,aspect){
  if(!info)return null
  const {level,world,reduced}=current(),q=level.q
  const bar=deck.tick()
  if(!deck.paused)clock+=dt
  desk.update(bar.ratio)
  live?.refresh()
  const energy=live?.active?live.sync():bar.jaw,bright=clock-info.bright
  shop.talk=reduced?0:energy
  shop.cue=reduced?0:clamp(.38+energy*.75,.14,1)
  shop.reply=reduced?0:bright<1.36?Math.max(0,Math.sin(PI*bright/1.36))*.8:0
  box.advance(clock,!!reduced,energy)
  if(info.auto&&info.ended&&!deck.paused&&!called&&bar.head>=letters[info.t].seconds.s){
   called=true;const here=info
   queueMicrotask(()=>{if(info===here&&info.auto&&!desk.open)changeTown(findAnother(info.t),true);else if(info===here)called=false})
  }
  zoom=mix(zoom,info.closeup?1:0,reduced?1:1-Math.exp(-5.38*dt))
  const z=zoom*zoom*(3-2*zoom)
  if(!reduced&&!deck.paused)gyro+=dt
  const s=slot.side,portrait=clamp((1.21-aspect)/.47,0,1)
  const small=clamp((.78-aspect)/.42,0,1)
  const edge=clamp((aspect-1.21)/.55,0,1)
  const drift=reduced?0:Math.sin(gyro*.349)*.055
  // Frame both the actual shopkeeper and the winding mechanism. Narrow
  // screens trade some sky for the two rows of captions at the foot.
  const eye=clamp(actor.eye,.82,1.42)
  const lensU=mix(s*(slot.k===4?-.63:.22)-s*(portrait*.46+small*.2),box.u-s*(1.466+.297*portrait),z)
  const lensV=mix(slot.v+s*(.12+drift),box.v+s*(.14+drift*2.55),z)
  const py=mix(1.26+eye*.13+drift*.18,1.298+drift*.21,z)
  const lookU=mix(slot.u*.54+box.u*.46,box.u,z)
  const lookV=mix(slot.v+s*(-.807-.283*edge+.381*portrait),box.v-s*(.329+.057*edge-.316*portrait),z)
  const lookY=mix( .836+.225*(eye-1)-.1*portrait-.094*small,.915-.063*portrait,z)
  const point=(u,v,h)=>{const a=q.at(u,v,h);return world.place(V(a.x,a.floor,a.z)).toArray()}
  // Preserve a horizontal margin around the widest fan as the aspect
  // ratio changes. In portrait the viewpoint has already moved back.
  const hMargin=.739-.113*(1-edge)-.216*portrait-.065*small
  const fitted=Math.max(45.52+portrait*9+small*18+(slot.k===4?2:0),360/PI*Math.atan(hMargin/Math.max(.29,aspect)))
  const field=mix(fitted,Math.max(48.5+portrait*13+small*17,360/PI*Math.atan((.617-.205*portrait)/Math.max(.29,aspect))),z)
  return [point(lensU,lensV,py),point(lookU,lookV,lookY),field]
 }
 return {begin,leave,click,key,view,restoreMarks(ids){for(const t of ids)if(valid(t))book.delivered.add(t);try{localStorage.setItem(stampKey,JSON.stringify([...book.delivered]))}catch{}},get info(){return info},get target(){return slot},get table(){return box}}
}
