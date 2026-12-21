import {palm,startMenu} from './handheld.mjs'
import {invitation} from './from-the-film.mjs'
import {onLanguage} from './journey-labels.mjs'
import {districtVessels} from './air-mail.mjs'
import {topicFor} from './route.mjs'
import {icon,crest} from './symbols.mjs'
import {$,say,place,english,setLanguage,htmlText,hhmm} from './language.mjs'
import {code,isMain,routeFor} from './route.mjs'
export function marquee(api,path,book){
 const {ctx}=api.people,{env,W,state}=ctx
 const el=$('walking'),tools=$('yo-hud'),player=$('yo-player')
 let until=0,cache='',standing=false,line='',cameraStyle=''
 const pill=(k,img,text,hint='',key='',id='')=>'<button type="button" data-yo="'+k+'" aria-label="'+htmlText(hint||text)+'" title="'+htmlText(hint||text)+'" '+(id?'id="'+id+'"':'')+'>'+icon(img,18)+(text?'<span>'+text+'</span>':'')+(key?'<kbd>'+key+'</kbd>':'')+'</button>'
 let invited=invitation()
 function acceptInvitation(){
   if(!invited)return null
   const stop=invited;invited=null
   try{const u=new URL(location.href);u.searchParams.delete('visit');if(stop.who)u.searchParams.delete('who');history.replaceState(null,'',u.href)}catch{}
   title()
   return stop
 }
 const silenced=()=>!env.sound.pref.enabled
 const audio=()=>pill('sound',silenced()?'mute':'sound','',silenced()?say('音を出す','Turn on sound'):say('消音','Mute'))
 const quality=()=>pill('quality',api.menu.prefs.lite?'wing':'star',api.menu.prefs.lite?say('軽量','Lite'):say('高画質','High'),say('高画質と軽量表示を切り替える','Switch between high and light graphics'))
 const lang=()=>pill('language','globe',say('English','日本語'))
 function title(){
  $('yo-entry').classList.toggle('english',english)
  $('yo-name').innerHTML=say('風待ち群島','Kazemachi <br>Islands')
  $('yo-epithet').textContent=say('空に咲く夜','A sky in bloom')
  $('yo-lead').textContent=say('夜市を抜けたら、空の中に海があった。','Beyond the night market, an ocean hangs in the sky.')
  $('yo-islands').innerHTML=crest()+'<span>'+say('KAZEMACHI ISLANDS','風待ち群島')+'</span><i></i>'+say('夏の夜市','SUMMER FESTIVAL')
  $('yo-settings').innerHTML=quality()+lang()+audio()+pill('controls','menu',say('メニュー','Menu'),'','','hm-menu')
  $('hm-menu').setAttribute('aria-haspopup','dialog')
  startMenu()
  $('yo-onair').innerHTML='<i aria-hidden="true"></i><b>'+say('音の郵便局','Sound post')+'</b><small>'+say('501町の音楽と手紙','501 towns in sound')+'</small><span aria-hidden="true">→</span>'
  $('yo-film').innerHTML=icon('reelrail',20)+'<b>'+say('映画の舞台へ','Film scenes')+'</b><small>000 → 006 → 023</small>'
  document.querySelector('#yo-entry [data-yo=start]').innerHTML=icon('walk',17)+say('自動散歩','Auto walk')
  document.querySelector('#yo-entry [data-yo=free]').innerHTML=icon('walk',20)+say('自分で歩く','Explore freely')
  $('yo-guidehint').textContent=say('おまかせ散歩は約75秒。いつでも立ち止まって遊べます。','The guided walk takes 75 seconds. Stop and play anywhere.')
 const walk=document.querySelector('#yo-entry [data-yo=free]'),start=document.querySelector('#yo-entry [data-yo=start]')
 $('hm-fly').innerHTML=icon('wing',22)+'<span>'+say('空を飛ぶ','Fly')+'</span>'
 // Keep touch reading order and focus order in step with the visible rows.
 if(!invited)$('hm-pick').before(start)
 else walk.before(start)
 if(palm()){
   walk.innerHTML=icon('walk',22)+'<span>'+say('街を歩く','Walk')+'</span>'
   if(!invited){
    $('yo-lead').textContent=say('歩いて、飛んで、500の街を探検しよう。','Explore 500 towns on foot or in the air.')
    start.innerHTML=icon('walk',18)+'<span>'+say('自動散歩','Auto walk')+'</span><small>'+say('約75秒','75s')+'</small>'
   }
 }
   $('yo-entry').toggleAttribute('data-invited',!!invited)
   if(invited){
     const v=invited,b=document.querySelector('#yo-entry [data-yo=start]')
     $('yo-lead').textContent=v.timestamp+'　'+say(v.ja,v.en)
     b.innerHTML=icon('play',16)+say('この場面で遊ぶ','Play this scene')
     $('yo-guidehint').textContent=say(v.hint,v.help)
     if(v.entry==='tour'){
       b.innerHTML=icon('globe',20)+say('空から見渡す','See the islands from above')
       $('yo-guidehint').textContent=say('上空で「ここから飛ぶ」を押すと自分で飛べます。','Tap “Fly from here” to take control above the islands.')
     }
     if(v.entry==='whale')b.innerHTML=icon('lantern',16)+say('船に会いに行く','Meet the ship')
     if(v.entry==='wardrobe')b.innerHTML=icon('star',16)+say('衣装室へ','Enter wardrobe')
     if(v.who){
       const n=String(v.who).padStart(5,'0')
       $('yo-lead').textContent=say('住民番号 '+n+' のもとへ。','A visit to resident no. '+n+'.')
       $('yo-guidehint').textContent=say('働いている街で話を聞いて、好きな一皿を届けよう。','Listen for a clue at work and deliver a favourite dish.')
       b.innerHTML=icon('play',16)+say('会いに行く','Visit')
     }
   }
 }
 function refresh(){
   el.dataset.yoLang=english?'en':'ja';onLanguage()
   title();cache='';buttons()
 }
 function buttons(){
   const t=[english,palm(),silenced(),path.follow,!!book.data.post,standing].join('/')
   if(t===cache)return
   cache=t
   const walk=palm()?(path.follow?say('自分で歩く','Take over'):say('自動散歩','Auto walk')):path.follow?say('自由に歩く','Walk freely'):say('おまかせ','Auto walk')
   tools.innerHTML=pill('stride',path.follow?'pause':'walk',walk,walk+'  Z','Z','yo-stride')+
    pill('light','light',say('夜市','Festival'),say('案内と屋台','Festival guide')+'  Y','Y','yo-book')+
    pill('launch','shell',say('花火','Fireworks'),say('花火を打ち上げる','Set off a firework')+'  X','X','yo-x')+
    pill('radio','radio','',say('音の郵便局 · 8','Sound post · 8'),'','yo-radio')+
    pill('atlas','globe','',say('星の航路図を開く','Open star chart'),'','yo-atlas')+
    pill('camera','photo','',say('写真を撮る','Take a photo'),'','yo-photo')
   $('yo-stride').setAttribute('aria-pressed',String(path.follow))
   if(book.data.post){
     const b=book.data.post
     tools.insertAdjacentHTML('beforeend',pill('post','post',code(b.to),place(W,b.to),'','yo-mail'))
   }
 }
 function indicate(text,duration=3300){
   const box=$('yo-note')
   until=performance.now()+duration
   box.textContent=text;box.hidden=!text
 }
 function ending(a,first){
   standing=true
   const t=state.t,done=path.visits.length,end=$('yo-end')
   el.setAttribute('data-yo-ending','')
   const all=routeFor(t).every(step=>book.checked(t,step))
   end.innerHTML='<div><small>'+htmlText(place(W,t))+'　·　'+done+' / '+path.map.length+'</small><b>'+say(all?'空いっぱいの返事':'見晴らし桟橋',all?'A sky full of replies':'Sky terrace')+'</b></div>'+
   pill('letters','post',say('一通ひらく','Open a reply'),'','O')+
   pill('constellation','shell',say('金魚を呼ぶ','Call the koi'),'','E')+
   pill(palm()?'light':'to-market','lantern',say('屋台で遊ぶ','Visit stalls'))+
   pill('places','train',say('次の街へ','Next town'))+
   pill('onward','close','',say('歩き続ける','Keep walking'))
   end.hidden=false;buttons()
   if(first)indicate(say('この街の記念印を押したよ。＋8 コイン','Walk complete. A town stamp and 8 coins!'),3270)
 }
 function dismiss(){
   $('yo-end').hidden=true;standing=false;el.removeAttribute('data-yo-ending')
 }
 function changeScene(s,outside=false,crew=false){
  if(!s||s==='radio'||s==='service'||s==='bells'||s==='atlas'||s==='letter'||s==='glass'||s==='choir'){player.innerHTML='';return}
  const name=s==='cruise'?say(...districtVessels[topicFor(state.t)])+say('号　空中郵便局',' · Sky Post'):s==='ride'?(crew?say('ゴンドラの笛吹き','The cabin flautist'):say('宵の観覧車','The sky wheel')):s==='tour'?say('自動で空を周遊中','Auto panorama'):s==='wish'?say('灯りの行方','Lanterns in flight'):say('空の花火席','The fireworks terrace')
  player.innerHTML='<div id="yo-screen-txt"><small>'+htmlText(place(W,state.t))+'</small><b>'+name+'</b>'+(s==='ride'&&crew?'<div id="yo-reed" aria-hidden="true"></div>':'')+'</div><div id="yo-floatkeys">'+
   (s==='tour'?pill('take-wing','wing',say('ここから飛ぶ','Fly from here'),'','','hm-wing'):'')+
   (s==='ride'?pill('flute','music',crew?say('もう一度','Encore'):say('笛を聴く','Flute'),crew?say('もう一度演奏する','Play your tune again'):say('自分の曲を笛で聴く','Hear your tune on the flute'),'E','yo-flute'):'')+
   (s==='cruise'?pill('respond','music',say('鈴を鳴らす','Ring a bell'),'','E','yo-signal'):'')+
   (s==='show'?pill('window','globe',outside?say('空から見る','Aerial view'):say('桟橋から見る','From the pier'),'','K'):'')+
   (s==='ride'||s==='cruise'?pill('window', s==='ride'?'ride':'wing',outside?say(s==='ride'?'ゴンドラに乗る':'船に乗る','Ride inside'):say('全景を見る','Full view')):'')+
   ((s==='ride'&&!crew||s==='tour'||s==='cruise')?pill('reverse','globe',s==='cruise'&&!outside?(crew?say('船首を見る','Bow view'):say('ペリコに会う','Meet Periko')):say('反対側を見る','Look back')):'')+
   pill('launch','shell',say('花火','Fireworks'),'','X')+
   pill('camera','photo','',say('この景色を保存','Save a photo'))+
   pill('close','return',say('降りる','Back to town'))+'</div>'+(s==='cruise'?'<div id="yo-carol" aria-live="polite"></div>':'')
  if(palm()){
    const keys=$('yo-floatkeys'),heading=$('yo-screen-txt'),back=keys.querySelector('[data-yo=close]')
    const group=document.createElement('div')
    group.id='hm-scene';heading.before(group)
    group.append(heading,keys.querySelector('[data-yo=launch]'),keys.querySelector('[data-yo=camera]'),back)
    const label=s==='tour'?say('街を歩く','Walk in town'):say('街に戻る','Back to town')
    back.querySelector('span').textContent=label;back.title=label;back.setAttribute('aria-label',label)
    keys.hidden=!keys.children.length
  }
 }
 let addr='',shown=false
 function update(open,hide,clean){
  const {runner,journey,air,hunt,trial,level}=env.state()
  if(standing&&((runner.p.speed>.08&&path.active.v<(path.map.at(-1)?.end||0)-4.9)||air||journey||path.follow))dismiss()
  const porch=!air&&!journey&&!hunt&&!trial&&path.active.v>39.21&&Math.abs(path.active.x)<15&&Math.abs(level.q.y-runner.p.floor)<.5
  if(el.hasAttribute('data-yo-pier')!==porch)el.toggleAttribute('data-yo-pier',porch)
  const address=$('yo-address'),sky=$('yo-breeze')
  address.hidden=!!(!porch||open||hide||clean||standing)
  sky.hidden=!((air||journey)&&!open&&!hide&&!clean&&!trial)
  const train=journey&&!journey.walking,reel=env.state().options.night?.carriage,mode=reel?.mode||0
  const showFilm=!!(train&&reel?.ticketRide),automatic=!!(showFilm&&reel.directed)
  const id=[english,palm(),state.t,ctx.minute(),path.follow,book.data.post?.to,!!train,mode,showFilm,automatic].join('/')
  if(id!==addr){
   addr=id
   address.innerHTML='<span>'+(palm()&&path.follow?say('自動散歩中','Auto walk on'):htmlText(place(W,state.t,true)))+'</span><i></i><time>'+hhmm(ctx.minute())+'</time>'
   const prior=sky.contains(document.activeElement)?document.activeElement.id:''
   const onTour=showFilm?pill('reelrail','reelrail','',automatic?say('映画の視点を止める','Hold this camera'):say('映画の視点を使う','Use film cameras'),'','yo-reelrail'):''
   sky.innerHTML=onTour+(train?pill('railcam','train',[say('運転席','Cab'),say('車外','Outside'),say('客室','Seats'),say('車窓','Window')][mode],say('視点を切り替える　駅では車内に戻ります','Switch view · inside at stations'),'K','yo-railcam'):'')+pill('launch','shell','',say('花火を上げる','Fireworks'),'','yo-airshell')+pill('camera','photo','',say('写真を撮る','Take a photo'),'','yo-airphoto')
   if(showFilm){
     const b=$('yo-reelrail');b.setAttribute('aria-pressed',String(automatic));b.setAttribute('aria-keyshortcuts','Z')
     b.title+='  ·  Z'
   }
   if(prior&&$(prior)?.closest('#yo-breeze'))$(prior).focus({preventScroll:true})
  }
  if(standing){
   const end=$('yo-end'),a=end.querySelector('[data-yo=constellation]')
   end.hidden=!!(hide||clean)
   const duet=path.elapse('constellation')<=17.45
   if(a&&a.dataset.duet!==String(duet)){
    const name=duet?say('花火で返す','Send fireworks'):say('金魚を呼ぶ','Call the koi')
    a.dataset.duet=String(duet);a.setAttribute('aria-label',name);a.title=name;a.querySelector('span').textContent=name
   }
  }
  tools.hidden=!!(open||hide||clean||journey||air||hunt||trial)
  if(!tools.hidden)buttons()
  $('yo-note').hidden=!!(performance.now()>until||clean||open)
 }
 refresh()
 return {get invited(){return invited},acceptInvitation,refresh,buttons,dismiss,update,changeScene,indicate,ending,lang,audio,quality,pill,get standing(){return standing}}
}
