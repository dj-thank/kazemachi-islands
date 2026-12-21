// The film ticket is a route through the same streets, dialogues and save.
// An actual rail receipt is required for punch 1. Simply setting the clock
// or warping to the destination cannot earn it.
import {radioDrama} from './ticket-voice.mjs'
import {say,english,$} from './language.mjs'
import {icon,crest} from './symbols.mjs'
import {fromFilm,reelStops} from './from-the-film.mjs'
import {photos} from './scene-views.mjs'
import {ticketPicture} from './ticket-art.mjs'
const when=[
 ['000','train','そらいろ線に乗る','Ride the Sky Blue Line','夕焼けの音楽堂へ。K で視点を選び、Z で映画の視点に。','To Music Hall at sunset. K changes views. Z toggles film cameras.'],
 ['006','walk','夜市の十五景を歩く','Walk through the fair','屋台から、海の中の橋、リリベル、金魚の桟橋まで。','Cross the aquarium bridge, meet Lily and follow the letters.'],
 ['006','post','金魚から一通もらう','Catch one letter','金魚のうろこは五百通の返事。桟橋で一通ひらこう。','Every scale is a letter. Open one at the end of the pier.'],
 ['023','card','差出人に会いに行く','Meet the writer','朝五時五分。花市場でホタルに声をかけよう。','5:05 am. Talk to Hotaru at the flower market.'],
 ['023','star','温室に夜を残す','Save a little night','机で三つの品を組み立て、五百の街に灯を送ろう。','Assemble three pieces. Send the light to all 500 towns.']
]
export function filmTicket({api,path,book,notice,notes,guide,dismiss,port,stage,reply,studio,goToScene}){
 const {ctx}=api.people,{state,env}=ctx,actual=env.state,{data}=book
 const sheet=$('yo-ticket'),desk=$('ticket-paper'),client=$('walking')
 const voices=radioDrama(env.sound,path)
 let leg='',clock=0,caption='',room=false,angle=-1,prior='',warm=false
 const read=(letter,mode='walk',d=.114)=>voices.say(letter,mode,d)
 let playing=0,openingRoom=false,forecast=0
 function select(next){
   if(leg!==next)voices.stop()
   leg=next;clock=0;caption='';angle=-1;room=false
 }
 function seal(i){
  if(data.ticket&(1<<i))return false
  data.ticket|=1<<i;book.save();notes.hit('good')
  return true
 }
 function close(returning=true){
   if(!sheet.open)return
   sheet.close()
   sheet.removeAttribute('data-reel');sheet.setAttribute('aria-labelledby','ticket-title')
   if(returning){
    if(prior)guide.open(prior)
    else if(!$('yo-entry').hidden||!$('yo-player').hidden)env.wait()
    else env.wake()
   }
   prior=''
 }
 function open(){
   prior=guide.current
   if(prior)guide.close(false)
   env.wait();voices.stop()
   const complete=data.ticket===31,at=when.findIndex((_,i)=>!(data.ticket&(1<<i)))
   forecast=[0,6,6,6,23][at]??0
   const button=(id,txt,ic)=>'<button data-yo="ft-'+id+'" type="button" title="'+txt+'">'+icon(ic,17)+txt+'</button>'
   desk.innerHTML='<header><div>'+crest()+'<span>KAZEMACHI <em>/</em> FILM PASS</span></div><button data-yo="ft-exit" aria-label="'+say('閉じる','Close')+'">'+icon('close',20)+'</button></header>'+
     '<section><h2 id="ticket-title">'+say(complete?'五百の灯を見た旅人へ':'映画の切符',complete?'A traveller of 500 lights':'A ticket into the film')+'</h2>'+
     '<p>'+say('映画に登場する場所で遊べます。好きな場面か、下の駅を選んでください。','Play in the places from the film. Pick a scene or a stop below.')+'</p></section>'+
     '<button type="button" id="ft-theatre" aria-expanded="false" aria-controls="ft-stills" data-yo="ft-scenes">'+icon('photo',16)+say('映画の24場面から遊ぶ','Play a scene from the film')+'<span>24　›</span></button><div id="ft-stills" hidden></div>'+
     '<div id="ticket-legs">'+when.map(([num,ic,ja,en,msg,s],i)=>{
       if(!i&&$('walking').hasAttribute('data-palm')){
         msg='夕焼けの音楽堂へ。乗車中はカメラを切り替えて、車窓を眺めよう。'
         s='Ride to Music Hall at sunset. Switch views on board and watch the islands drift past.'
       }
       let seen=(data.ticket&(1<<i))!==0
       return '<button type="button" data-yo="ft-'+i+'" class="'+(seen?'punched':'')+(i===at?' selected':'')+'">'+
         '<span class="ft-index">'+icon(ic,21)+'<small>'+num+'</small></span>'+
         '<span><b>'+say(ja,en)+'</b><small>'+say(msg,s)+'</small></span><i title="'+say(seen?'押印済み':'次へ',seen?'Stamped':'Play')+'">'+icon(seen?'check':'play',17)+'</i></button>'
     }).join('')+'</div><footer><button data-yo="ft-audio" type="button" aria-pressed="'+voices.enabled+'">'+icon(voices.enabled?'sound':'mute',18)+'<span id="ft-audio-word">'+soundLabel()+'</span></button>'+
     '<small>'+String(when.filter((_,i)=>data.ticket&(1<<i)).length)+' / 5</small>'+
     button('save',say('切符を保存','Save ticket'),'photo')+'</footer>'
   sheet.showModal()
   desk.querySelector(complete?'[data-yo="ft-save"]':'.selected').focus({preventScroll:true})
   sheet.scrollTop=0
 }
 function flip(opened){
   const area=$('ft-stills'),toggle=$('ft-theatre')
   sheet.toggleAttribute('data-reel',opened)
   sheet.setAttribute('aria-labelledby',opened?'ft-reel-heading':'ticket-title')
   area.hidden=!opened;toggle.setAttribute('aria-expanded',String(opened))
   if(opened&&!area.childElementCount){
      area.innerHTML='<div class="ft-lede"><button type="button" data-yo="ft-back">‹　'+say('切符に戻る','My ticket')+'</button><h2 id="ft-reel-heading">'+say('映画の場面から遊ぶ','Step into a scene')+'</h2></div>'+
       '<p>'+say('気になる一枚を選ぶと、その場所から始まります。','Choose a still to start playing in that part of the islands.')+'</p>'+
       '<div class="ft-sequences">'+reelStops.map(v=>'<button type="button" data-yo="ft-scene-'+v.id+'" title="'+say(v.hint,v.help)+'"><span><img alt="" decoding="async" width="352" height="198" src="'+photos[v.id]+'"><time>'+v.timestamp+'</time></span><b>'+say(v.ja,v.en)+'</b></button>').join('')+'</div>'
   }
   const target=opened?area.querySelector('button'):toggle
   target.focus({preventScroll:true});sheet.scrollTop=0
 }
 function soundLabel(){return say('散歩の声　','Voices  ')+(voices.enabled?'ON':'OFF')}
 function action(k){
   if(k==='film'){open();return true}
   if(!sheet.open)return false
   if(k==='ft-exit'){close();return true}
   if(k==='ft-scenes'||k==='ft-back'){flip(k==='ft-scenes');return true}
   if(k.startsWith('ft-scene-')){
     const item=fromFilm(k.slice(9))
     if(item&&sheet.hasAttribute('data-reel')){
       close(false);select('');goToScene(item)
     }
     return true
   }
   if(k==='ft-audio'){
    voices.toggle()
    const el=desk.querySelector('[data-yo=ft-audio]')
    el.setAttribute('aria-pressed',String(voices.enabled))
    el.innerHTML=icon(voices.enabled?'sound':'mute',18)+'<span>'+soundLabel()+'</span>'
    return true
   }
   if(k==='ft-save'){
    ticketPicture(data.ticket,english,desk.querySelector('[data-yo=ft-save]'))
    return true
   }
   if(!/^ft-[0-4]$/.test(k))return true
   return depart(+k.slice(-1))
 }
 function depart(target){
   close(false);dismiss()
   notes.bell(4,0,.68)
   if(target===0){
     select('setup')
     port(0,'gate');ctx.setTime(1,1107,1)
     select('train');env.train(5,false)
     if(!actual().journey){
       select('');notice.indicate(say('停車中です。案内からもう一度乗れます。','The train is waiting. Try again from the guide.'))
     }
   }else if(target===1||target===2){
     select('setup')
     port(6);ctx.setTime(1,1204,1)
     if(target===1){select('walk');path.start(true)}
     else{
       const {level,runner}=actual(),q=level.q
       runner.reset({...q.at(0,235.84,.0255),yaw:Math.PI-q.a,pitch:.389})
       path.settle();select('pier');path.coda()
     }
   }else if(target===3){
     select('letter')
     // Find the real sender and hour via the stamped letter, including when
     // someone starts the ticket from the market rather than the terminus.
     if(state.t!==6)port(6)
     select('letter')
     stage('envelope')
   }else{
     select('room');port(23,'glass')
     ctx.setTime(0,305,1);stage('glass')
     select('room')
   }
   return true
 }
 function arrive(t,receipt){
   if(t===6&&receipt?.from===-1&&receipt.via==='rail'){
     seal(0)
     if(leg==='train'){select('arrival');return}
   }
   if(t===23&&leg==='seek')return
   if(leg==='train'||leg==='arrival'||leg==='walk'&&t!==6||leg==='pier'&&t!==6||leg==='seek'&&t!==23)select('')
 }
 function enter(a,r){
   if(a.id==='toast'&&state.t===6&&leg==='walk')select('pier')
   if(r.follow)read(a.id==='gate'&&leg==='walk'?'counter':a.id,'walk',a.id==='gate'?.56:.317)
 }
 function finish(){
   if(state.t===6&&data.encore.includes(6))seal(1)
   if(leg==='walk'&&state.t===6)select('pier')
   if(leg==='pier'&&state.t===6){
    const b=$('yo-end').querySelector('[data-yo=letters]')
    if(b){b.classList.add('yo-gold');b.innerHTML=icon('post',18)+say('023の手紙','Letter 023')+'<kbd>O</kbd>'}
   }
 }
 function handle(scene,dt){
   clock+=dt
   const pos=actual()
   const here=state.t
   if(sheet.open){voices.stop();return}
   if(leg==='train'){
    if(pos.journey){
     if(angle<0&&clock>.34){angle=0;read('boarding','rail',0)}
     if(angle===0&&clock>4.15){angle=1;read('cloud','rail',0)}
     if(angle===1&&clock>7.79){angle=2;read('opening','rail',0)}
     if(angle===2&&clock>11.02){angle=3;read('where','rail',0)}
     if(angle===3&&clock>14.41){angle=4;read('find','rail',0)}
    }else if(clock>.68)select('')
   }
   if(leg==='arrival'&&!pos.journey&&clock>.593){
    if(pos.air||here!==6||api.busy()||scene||guide.current){select('');return}
    select('walk');ctx.setTime(1,1204,1)
    path.start(true)
   }
   if(leg==='seek'&&here===23&&state.talking===3266)select('room')
   if(leg==='seek'&&pos.air&&angle<0&&clock>5.4){angle=1;read('morning','fly',0)}
   if(here===23&&state.talking===3266&&data.reunions.includes(23))seal(3)
   if(scene==='letter'){
     const {opened,shown}=reply.info
     if(shown&&opened?.t===23){
       seal(2)
       if(caption!=='wish'){caption='wish';read('wish','letter',.286)}
     }else caption=''
   }else caption=''
   // Keep the voice already on the air when a fast visitor completes the
   // miniature or enters the dawn scene. Never make a button wait on audio.
   const greeting=here===23&&(scene==='glass'||scene==='choir')&&env.sound.residentPlaying?.(3266)
   if(scene==='glass'&&here===23){
     const complete=studio.session?.order.length===3
     if(!greeting&&!openingRoom&&!complete&&leg==='room'&&data.reunions.includes(23)){openingRoom=true;read('reason','room',.309)}
     if(complete&&!warm&&!greeting&&voices.line!=='reason'){warm=true;playing=0;read('welcome','room',.154)}
     else if(complete&&warm&&playing>=0){playing+=dt;if(playing>1.73&&!voices.line){playing=-1;read('kept','room',0)}}
     if(!complete)warm=false
   }else{warm=false;openingRoom=false}
   if(scene==='choir'&&here===23){
     if(!room){room=true;clock=0;angle=0;seal(4)}
     if(angle===0&&clock>.85&&!greeting&&!voices.line){angle=1;read('night','sky',.134)}
     if(clock>9.45&&data.ticket===31&&$('sk-hint')&&!$('ticket-done')){
       $('sk-hint').innerHTML='<button id="ticket-done" type="button" data-yo="film">'+icon('train',16)+say('5つの印がそろった切符を見る','Your five stamps · Collect your ticket')+icon('check',15)+'</button>'
     }
     if(clock>6.132&&angle===1&&!voices.line){angle=5;read('turn','sky',.147)}
   }else if(room){room=false;angle=-1}
   voices.update(dt,(mode,k)=>{
     if(guide.current||api.busy()||client.hasAttribute('data-clean'))return false
     if(mode==='walk')return !scene&&path.follow
     if(mode==='rail')return !scene&&leg==='train'&&!!pos.journey
     if(mode==='letter')return scene==='letter'&&reply.info.opened?.t===23
     if(mode==='room')return scene==='glass'&&(k==='reason'?!warm:warm)||scene==='choir'&&here===23
     if(mode==='sky')return scene==='choir'
     if(mode==='fly')return !scene&&leg==='seek'&&(!!pos.air||!!pos.journey||here===23)
     return false
   })
 }
 function accept(t,n){
   if(t===23&&n===3266){select('seek');read('sender','fly',.184)}
   else if(leg)select('')
 }
 function stop(){
   voices.stop()
   if(sheet.open)close(false)
 }
 sheet.addEventListener('cancel',e=>{e.preventDefault();if(sheet.hasAttribute('data-reel'))flip(false);else close()})
 sheet.addEventListener('click',e=>{if(e.target===sheet){let b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}})
 return {action,depart,arrive,enter,finish,update:handle,accept,stop,
  revoke:()=>select(''),get forecast(){return forecast},get visible(){return sheet.open},get isTrain(){return leg==='train'},get homeLetter(){return leg==='pier'&&state.t===6?23:null},
  get state(){return {leg,voice:voices.line,talking:voices.speaking,enabled:voices.enabled,punched:data.ticket}}}
}
