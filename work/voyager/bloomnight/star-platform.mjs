import {T,V,S,C,grp,free} from './primitives.mjs'
import {cobaltSky} from './night-sphere.mjs'
import {mechanism,climate,village} from './pocket-village.mjs'
import {brassOrbit} from './brass-orbit.mjs'
import {clamp,wave,mix} from './route.mjs'
import {icon} from './symbols.mjs'
import {issued} from './editions.mjs'
import {vocations} from './postmarks.mjs'
import {place,hhmm,say,htmlText as esc} from './language.mjs'
const serial=n=>String(n).padStart(3,'0')
const stations=[23,467,6,24,1,500,3,20,27,2]
const favourites=new Set(stations)
for(let j=0;j<500;j++){
 let town=(j*173+39)%500+1
 if(!favourites.has(town))stations.push(town)
}
if(stations.length!==500||new Set(stations).size!==500)throw Error('missing station')
const sig=(code,glyph,label,text=true,hot='')=>'<button type="button" data-yo="mini-'+code+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+icon(glyph,19)+(text?'<span>'+esc(label)+'</span>':'')+(hot?'<kbd>'+hot+'</kbd>':'')+'</button>'
const arrow=(next)=>'<button data-yo="mini-'+(next?'next':'prev')+'" type="button" aria-label="'+(next?say('次の差出人','Next sender'):say('前の差出人','Previous sender'))+'"><svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8"><path d="'+(next?'M9 4l8 8-8 8':'M15 4l-8 8 8 8')+'"/></svg></button>'
const interval=.329
export function starPlatform({ctx,player,book,notes,read,back,photo}){
 const {env,W}=ctx
 const find=q=>player.querySelector(q)
 let time=0,started=0,cue=-60,focus=0,twist=0,delta=0,turn=0
 let drag=null,active=23,sky=null,guest=null,rail=null,star=null,mechanical=null
 let reduced=false,flags=[],lastNote=-1,music=null,song=[],pat=-50
 let scopeOpen=false,zoomed=false
 // Short conductor's lights and hands are driven by the WebAudio clock,
 // including slow devices. If sound is off the watch still keeps time.
 function play(lead=.09){
   music?.stop();song=book.data.song.slice(0,12)
   music=notes.celesta(song,interval,lead);cue=time+lead;lastNote=-1;pat=cue
 }
 function setDirection(d){
  const j=(stations.indexOf(active)+d+500)%500;choose(stations[j],d)
 }
 function choose(n,d=1,fresh=false){
   if(!Number.isInteger(n)||n<1||n>500)return
   if(n===active&&!fresh){pat=time;return}
   const change=village(star,n,reduced)
   guest?.dispose();guest=change
   active=n;started=time;delta=d;pat=time
   const [id,minute,role]=issued[active]
   mechanical.set(minute,time,fresh||reduced)
   const title=place(W,n),name=W.name(id),job=say(W.profile(id).job,vocations[role])
   find('.tm-place').textContent=title
   find('.tm-place').title=title
   find('.tm-date').innerHTML=icon(minute>=360&&minute<1080?'sun':'moon',15)+'<time class="tm-time">'+hhmm(minute)+'</time>'
   find('.tm-name').textContent=name
   find('.tm-who').textContent=job
   find('.tm-id').value=serial(n)
   find('.tm-date').title=say('手紙の待ち合わせ時刻','The time on this letter')
   find('.tm-already').textContent=book.data.reunions.includes(n)?say('会った人','Met'):book.data.opened.includes(n)?say('既読','Read'):say('未開封','Sealed')
   if(!fresh)notes.bell([0,4,2,7,5,6][n%6],.013,.543,1.5)
 }
 function zoom(){
   zoomed=!zoomed
   const control=find('[data-yo=mini-focus]'),title=zoomed?say('全景','Wide view'):say('近づく','Closer')
   control.title=control.ariaLabel=title
   control.querySelector('span').textContent=title
   control.setAttribute('aria-pressed',String(zoomed))
   notes.hit('tap')
 }
 function enter(at=0){
   const s=env.state()
   scopeOpen=true;reduced=!!s.reduced
   time=started=0;cue=-60;lastNote=-1;twist=turn=0
   drag=null;zoomed=false;focus=0
   player.innerHTML='<section id="miniature" aria-label="'+say('望遠鏡の星の待合室','Star Station through the telescope')+'">'+
     '<div class="tm-field" aria-hidden="true"></div><div class="tm-lens" aria-hidden="true"></div>'+
     '<div class="tm-top"><div class="tm-tower"><small>024 &nbsp; / &nbsp; '+say('星降りの天文台','STARFALL OBSERVATORY')+'</small><h2>'+say('星の待合室','Star Station')+'</h2><span class="tm-count">'+say('500の街、500通の手紙','500 towns · 500 letters')+'</span></div>'+
      '<div class="tm-tools">'+sig('photo','photo',say('写真を保存','Save a photo'),false)+sig('back','return',say('天文台へ戻る','Observatory'))+'</div></div>'+
     '<div class="tm-turn">'+arrow(false)+arrow(true)+'</div>'+
     '<div class="tm-foot"><div class="tm-caption"><div class="tm-select">'+
     '<form class="tm-form" novalidate><label>№ <input class="tm-id" aria-label="'+say('街の番号　1から500','Town number, 1 to 500')+'" autocomplete="off" inputmode="numeric" maxlength="3" pattern="[0-9０-９]{1,3}"></label><button aria-label="'+say('この番号を表示','Find this number')+'" type="submit"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 13h12M13 8l5 5-5 5"/></svg></button></form>'+
     '<strong class="tm-place"></strong><span class="tm-already"></span></div>'+
     '<div aria-live="polite" class="tm-sender"><h3 class="tm-name"></h3><span class="tm-date"></span></div><span class="tm-who"></span></div>'+
     '<div class="tm-buttons"><div class="tm-bar">'+sig('focus','globe',say('近づく','Closer'),true,'K')+
     sig('play','music',say('自分の曲を鳴らす','Play my tune'))+sig('read','post',say('手紙を読む','Read letter'),true,'E')+
     '</div></div></div></section>'
   star=grp(s.sky.root,0,1822,0,3.42)
   star.name='望遠鏡の中の駅'
   sky=cobaltSky(star)
   mechanical=mechanism(star)
   rail=brassOrbit(star)
   // Two local practicals give the porcelain face a soft key and edge.
   for(const [x,y,z,c,k]of [[-.9,3.11,3.46,0xffddb6,53],[2.289,2.312,-2.145,0x95e8ff,59]]){
     const lamp=new T.PointLight(c,k,24,2)
     lamp.position.set(x,y,z);star.add(lamp)
   }
   const musicKey=find('[data-yo=mini-play]')
   const ribbon=document.createElement('i')
   ribbon.setAttribute('aria-hidden','true');ribbon.className='tm-sound'
   ribbon.innerHTML='<b></b>'.repeat(12);musicKey.append(ribbon)
   flags=[...ribbon.children]
   flags.forEach((x,i)=>x.style.setProperty('--h',(book.data.song[i]+3)+'px'))
   song=[];music=null
   const fresh=Number.isInteger(at)&&at>=1&&at<=500
   choose(fresh?at:23,1,true)
   if(!fresh)play(.489)
   const input=find('.tm-id'),dial=find('.tm-form')
   input.addEventListener('focus',()=>input.select())
   function commit(){
     const raw=input.value.trim().normalize('NFKC')
     const n=/^[0-9]{1,3}$/.test(raw)?Number(raw):NaN
     if(Number.isInteger(n)&&n>0&&n<=500)choose(n)
     else{notes.hit('miss');dial.animate?.([{opacity:.4},{opacity:1}],{duration:214})}
     input.value=serial(active);input.blur()
   }
   dial.addEventListener('submit',e=>{e.preventDefault();commit()})
   // A pending destination isn't a selection. Escape, tapping the sky or
   // moving focus out of the dial restores the displayed station number.
   dial.querySelector('button').addEventListener('pointerdown',e=>e.preventDefault())
   dial.addEventListener('focusout',e=>{
     if(!dial.contains(e.relatedTarget))input.value=serial(active)
   })
   const field=find('.tm-field')
   field.addEventListener('pointerdown',e=>{
     if(drag)return
     if(dial.contains(document.activeElement))document.activeElement.blur()
     e.preventDefault();field.setPointerCapture(e.pointerId)
     drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:twist,move:0}
   })
   field.addEventListener('pointermove',e=>{
     if(!drag||drag.id!==e.pointerId)return
     drag.move=Math.max(drag.move,Math.hypot(e.clientX-drag.x,e.clientY-drag.y))
     twist=clamp(drag.from-(e.clientX-drag.x)/Math.max(182,field.clientWidth*.44),-.91,.91)
   })
   field.addEventListener('pointerup',e=>{
     if(drag?.id!==e.pointerId)return
     if(drag.move<7){pat=time;notes.bell([0,2,4,7][Math.floor(time*2)%4],0,.746,2)}
     drag=null
   })
   const cancel=()=>{drag=null}
   field.addEventListener('lostpointercapture',cancel);field.addEventListener('pointercancel',cancel)
   find('[data-yo=mini-read]').focus({preventScroll:true})
 }
 function click(k){
  if(!scopeOpen)return false
  if(k==='mini-back'||k==='close')back()
  else if(k==='mini-next'||k==='mini-prev')setDirection(k==='mini-next'?1:-1)
  else if(k==='mini-read')read(active)
  else if(k==='mini-focus')zoom()
  else if(k==='mini-photo'||k==='camera')photo()
  else if(k==='mini-play')play()
  else return false
  return true
 }
 function key(e){
   if(e.target?.tagName==='INPUT'){
     if(e.code==='Escape'){e.preventDefault();e.target.value=serial(active);e.target.blur()}
     return true
   }
   const code={KeyE:'read',KeyI:'back',Escape:'back',ArrowLeft:'prev',ArrowRight:'next',KeyK:'focus',KeyM:'play',KeyP:'photo'}[e.code]
   if(code){e.preventDefault();if(!e.repeat)click('mini-'+code)}
   return true
 }
 function view(dt,aspect){
   time+=dt
   const t=reduced?1.34:time
   const age=music?.age()??time-cue
   const f=age/interval,i=Math.floor(f),idx=i>=0&&i<song.length?i:-1
   const progress=f-i
   const power=idx>=0&&song[idx]>=0?Math.exp(-progress*3.67):0
   if(idx!==lastNote){
     flags.forEach((v,k)=>v.classList.toggle('tm-now',k===idx))
     lastNote=idx
   }
   if(!drag)twist*=Math.exp(-dt*.519)
   turn+=(twist-turn)*(reduced?1:1-Math.exp(-dt*8.7))
   focus+=(Number(zoomed)-focus)*(reduced?1:1-Math.exp(-dt*5.316))
   const edge=time-started,glide=1-wave(.001,.762,edge)
   const yaw=turn+(reduced?0:.148*S(t*.547)+.047*C(t*1.234)+delta*.172*glide)
   const nudge=reduced?0:1-wave(.03,1.642,t)
   sky.pose(t,power,climate(active)[5]);rail.pose(t,power,reduced)
   mechanical.animate(time,idx,power)
   guest.pose(t,edge,Math.max(0,Math.min(12,f)),power,time-pat,yaw,focus)
   const portrait=aspect<.88
   const scale=Math.max(1,(portrait?1.064:1.173)/aspect)
   const range=(mix(10.938,6.999,focus)+nudge*1.493)*scale
   const height=mix(.285,1.169,focus)+(portrait?.318:0)
   const pitch=mix(.128,.074,focus)+.019*S(t*.52)
   star.updateMatrixWorld(true)
   const at=(x,y,z)=>V(x,y,z).applyMatrix4(star.matrixWorld).toArray()
   return [at(range*S(yaw)*C(pitch),height+range*S(pitch),range*C(yaw)*C(pitch)),at(0,height,0),mix(35.424,30.991,focus)]
 }
 function leave(){
   scopeOpen=false;music?.stop();music=null;drag=null
   guest?.dispose()
   if(star)free(star)
   star=guest=rail=sky=mechanical=null;flags=[]
 }
 return {enter,view,leave,click,key,get selection(){return active},get read(){return {on:scopeOpen,active,metrics:guest?.metrics,focus,time,turn,note:lastNote,started,pat,tune:song.slice()}}}
}
