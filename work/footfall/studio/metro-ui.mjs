import script from './lines.json' with {type:'json'}
import {square,atSquare,boroughs} from './settlements.mjs'
import {estimates} from './travel.mjs'
import {describeSite} from './airchart.mjs'
import {games,goods,topic} from './sky-games.mjs'
const $=id=>document.getElementById(id)
const plane=(path,box='0 0 24 24')=>'<svg viewBox="'+box+'" aria-hidden="true" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85">'+path+'</svg>'
const glyph={
 train:plane('<rect x="4" y="3" width="16" height="16" rx="4"/><path d="M4 12h16M5 7h14M8 19l-3 3m11-3 3 3M9 3h6M8 15h1m6 0h1M12 7v5"/>'),
 steps:plane('<circle cx="14" cy="4" r="2"/><path d="m6 13 2-4 5-2 3 5 4 1M3 21l5-3 3-5 3-5M11 14l4 2 2 6"/>'),
 muted:plane('<path d="M3 9v6h4l5 4V5L7 9ZM16 9l6 6m0-6-6 6"/>'),
 sound:plane('<path d="M3 9v6h4l5 4V5L7 9ZM15 8q4 4 0 8m3.5-11q7 7 0 14"/>'),
 note:plane('<path d="M9 18V6l11-3v12M9 10l11-3"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/>'),
 lens:plane('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>'),
 close:plane('<path d="M5 5l14 14M19 5 5 19"/>'),
 next:plane('<path d="M3 12h18m-6-6 6 6-6 6"/>'),
 fly:plane('<path d="M18 3c2-1 4 1 3 3l-5 5 3 9-2 1-6-7-4 4v3l-2 1-1-4-3-1 1-2h3l4-4-7-5 1-2 10 3Z"/>'),
}
const trainPicture=`<svg class="trainPicture" viewBox="0 0 390 114" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <path fill="#c8efe6" d="M0 0h390v114H0z"/>
 <circle fill="#ffcf54" cx="318" cy="38" r="26"/>
 <path fill="#fafff9" d="M0 48q8-11 25-9c1-12 23-21 37-6 10 0 16 5 17 10q15-4 21 5H0M245 23q6-6 16-5 10-14 26 0l9 5ZM286 67l15-8 20 3q11-14 20-9 4-14 26-11l23 9v16z"/>
 <g fill="#7ecac0"><path d="M0 91V63h19v7h15V48h9v14h16v7h14V51l16-8 16 8v31l24-12v19H0M266 92V49h19v16h20v15h20V51h19V39h18v24h18V52h10v42z"/>
 <path d="M42 55V17h1v38m229 3V31h1v27zm79-7V23h1v28z"/></g>
 <g stroke="#17848a" fill="none" stroke-width="1.4"><path d="M0 30h236m95-2h59M28 26v59m-8-56h37m304-5v57m-6-55h30M0 3q168 61 390-6"/></g>
 <path fill="#fff9df" d="M0 90h390v6H0Z"/><path fill="#1c6671" d="M0 96h390v7H0ZM0 103h24v11H0Zm70 0h12v11H70Zm87 0h12v11h-12Zm87 0h12v11h-12zm87 0h12v11h-12Z"/>
 <g transform="translate(44 36)"><path fill="#19445b" d="M4 20h286v30H4Z"/>
 <path fill="#116769" d="M187 4l13-11h36l14 11h-7l-10-7h-30l-12 7Z"/>
 <g fill="#173c52"><circle r="7" cx="28" cy="47"/><circle r="7" cx="111" cy="47"/><circle r="7" cx="176" cy="47"/><circle r="7" cx="269" cy="47"/></g>
 <path fill="#fffdee" d="M1 8Q1 0 12 0h122q10 0 10 8v37H1ZM149 8q0-8 8-8h111q16 0 25 16l12 20q3 9-10 9H149Z"/>
 <path fill="#087972" d="M1 40v-9h143v9ZM149 40v-9h153q7 8-4 9ZM1 8Q1 0 12 0h122q10 0 10 8ZM149 8q0-8 8-8h111q12 0 19 8Z"/>
 <path fill="#ff963e" d="M1 31v-3h143v3ZM149 31v-3h149l3 3Z"/>
 <g fill="#215872"><rect x="9" y="12" width="22" height="13" rx="3"/><rect x="35" y="12" width="22" height="13" rx="3"/><rect x="61" y="12" width="22" height="13" rx="3"/><rect x="87" y="12" width="22" height="13" rx="3"/><rect x="113" y="12" width="22" height="13" rx="3"/>
 <rect x="157" y="12" width="22" height="13" rx="3"/><rect x="183" y="12" width="22" height="13" rx="3"/><rect x="209" y="12" width="22" height="13" rx="3"/><rect x="235" y="12" width="22" height="13" rx="3"/><path d="M266 12h22l9 13h-31Z"/></g>
 <path stroke="#ffec85" stroke-width="3.7" d="M289 35h10"/></g>
</svg>`
const text=(node,value)=>{if(node&&node.textContent!==String(value))node.textContent=value}
const seconds=n=>n<60?Math.ceil(n)+'秒':Math.floor(n/60)+'分'+(Math.ceil(n)%60?' '+(Math.ceil(n)%60)+'秒':'')
const normalized=v=>v.normalize('NFKC').toLowerCase().replace(/[\s・　]+/g,'')
const numberOf=st=>'<em class="metroNum" style="--ink:#'+st.q.palette.toString(16).padStart(6,'0')+'">'+st.site.code+'</em>'
export function metroPanel({waiting,wake,info,travel,exit,stop,local,light,sound,message}){
 const hud=$('walking'),front=$('footMain')
 $('takeoff').insertAdjacentHTML('afterend','<button class="fpGlass" id="boardTrain" aria-keyshortcuts="N">'+glyph.train+'<span>駅へ</span><kbd>N</kbd></button>')
 $('footLight').insertAdjacentHTML('afterend','<button id="townAudio" aria-label="音楽と声" title="音楽と声（L）" aria-keyshortcuts="L">'+glyph.sound+'</button>')
 front.insertAdjacentHTML('beforeend',`<div id="travelHUD" hidden>
  <section class="ridePlate fpGlass"><div class="rideBadge">`+glyph.train+`</div>
   <div class="rideMeta"><small id="rideKind"></small><b id="rideTo"></b><span id="rideText"></span><div class="rideTrack"><i></i></div></div>
   <button id="tripStatus" title="旅程と途中下車（N）">旅程</button>
  </section>
  <div id="rideKeys"><button class="fpGlass" id="tripFaster">早送り</button><button class="fpGlass" id="tripAuto">自動歩行</button><button class="fpGlass" id="jumpFromTrain" aria-label="ここから飛び立つ">`+glyph.fly+` <span>飛ぶ</span><kbd>F</kbd></button></div></div>
  <div id="speaking" role="status" hidden></div>`)
 hud.insertAdjacentHTML('beforeend',`<dialog id="metro" aria-labelledby="metroHeadline"><div class="metroHead"><div><small id="metroKicker"></small><h2 id="metroHeadline"></h2></div><button id="metroClose" title="閉じる" aria-label="閉じる">`+glyph.close+`</button></div><div id="metroBody"></div></dialog>`)
 const dialog=$('metro'),body=$('metroBody'),nowplaying=$('speaking')
 let current='',chosen=null,hiddenAt=0,prevBadge='',lastLevel=0,prevStage=null
 $('metroClose').onclick=()=>close()
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return
  const b=dialog.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()
 })
 function headline(kicker,title){
  text($('metroKicker'),kicker);text($('metroHeadline'),title)
 }
 function close(back=true){
  if(!dialog.open)return
  if(!['route','journey'].includes(current))sound.cancel()
  dialog.close();body.replaceChildren()
  sound.refresh=null
  if(back)wake()
 }
 function label(mode){
  const a=mode==='walk'?'walk':'train'
  return glyph[a==='walk'?'steps':'train']
 }
 function routes(aim){
  const {field,level,person,delivery}=info(),graph=field.rail,id=level.id,origin=graph.stop(id)
  const stations=graph.stations.filter(s=>s!==origin)
  const own=origin.edges.map(l=>l.to(id)).sort((a,b)=>(a.id<0)-(b.id<0)||a.id-b.id)
  const near=atSquare(level.q,person)
  const gig=st=>st.q.kind===5
  const find=st=>normalized([st.site.title,st.site.d?.name||'',st.site.code,st.q.trades.join(' '),games[st.q.kind][0],gig(st)?'音楽大聖堂 ピアノ コンサート':''].join(' '))
  chosen=aim!=null&&aim!==id?graph.stop(aim):delivery&&delivery.to!==id?graph.stop(delivery.to):own.find(gig)||own[0]
  headline('そらいろ線　　' + describeSite(origin.site)+' 発','どの街に行こう？')
  dialog.dataset.page='route'
  body.innerHTML=`<div id="platformGrid"><div class="stopsPanel">
   <label id="stationFilter">`+glyph.lens+`<input type="search" id="railSearch" autocomplete="off" placeholder="番号・街・お店を検索" aria-label="行き先を検索"></label>
   <div id="stopHeading"><span>直通の街</span><button id="showWholeLine">全駅を見る</button></div>
   <div id="stopList" role="group" aria-label="駅を選択"></div>
   </div><section class="ticket"><div class="ticketCover">`+trainPicture+`</div>
   <div class="ticketBody"><div id="destTitle"></div><div id="stationDetails"></div>
   <p id="journeyDesc"></p><div id="hopStops" tabindex="0"></div>
   <div class="ticketButtons"><button id="startRail" class="metroPrime">`+glyph.train+`<span>列車に乗る</span><small></small></button>
   <button id="startPath" class="metroPale">`+glyph.steps+`<span>橋を歩く</span><small></small></button></div>
   <span class="howToBoard"></span></div></section></div>`
  const query=$('railSearch'),list=$('stopList')
  let all=false,showing=[]
  function paint(){
   if(!chosen||!showing.length){
    text($('destTitle'),'行き先を選んでください')
    for(const id of ['stationDetails','journeyDesc','hopStops'])text($(id),'')
    $('hopStops').removeAttribute('title')
    for(const el of body.querySelectorAll('.ticketButtons small'))text(el,'')
    text(body.querySelector('.howToBoard'),'検索を消すと、近くの駅が表示されます')
    return
   }
   for(const n of list.querySelectorAll('[data-stop]'))n.setAttribute('aria-pressed',String(+n.dataset.stop===chosen.id))
   const hops=graph.trip(id,chosen.id)
   $('destTitle').innerHTML=numberOf(chosen)+'<b>'+chosen.site.title+'</b>'
   text($('stationDetails'),chosen.q.trades[1]+'　·　'+games[chosen.q.kind][0])
   text($('journeyDesc'),hops.length===1?'直通　・　次の駅で降ります':hops.length+' 区間　・　乗り換えは自動です')
   $('hopStops').innerHTML=[origin,...hops.map(h=>h.to)].map((s,k)=>'<span title="'+s.site.title+'">'+(k?'<i></i>':'')+s.site.code+'</span>').join('')
   const panel=$('hopStops')
   panel.title=[origin,...hops.map(h=>h.to)].map(q=>describeSite(q.site)).join(' → ')
   text($('startRail').querySelector('small'),'約'+seconds(estimates(hops)))
   text($('startPath').querySelector('small'),'約'+seconds(estimates(hops,true)))
   text(body.querySelector('.howToBoard'),near?'乗り場から出発　·　どちらも無料': '駅までは自動で歩きます　·　所要時間は乗り場から')
  }
  function draw(reset=true){
   const term=normalized(query.value)
   showing=term?stations.filter(s=>find(s).includes(term)):all?stations:own
   if(/^\d+$/.test(term))showing.sort((a,b)=>(+b.site.code===+term)-(+a.site.code===+term)||a.id-b.id)
   if(reset&&showing[0]&&(!showing.includes(chosen)||(/^\d+$/.test(term)&&+showing[0].site.code===+term)))chosen=showing[0]
   text($('stopHeading').firstElementChild,term?'検索結果　'+showing.length+'駅':all?'行き先　全500駅':'直通の街')
   text($('showWholeLine'),all||term?'直通の街へ':'全駅を見る')
   list.innerHTML=showing.map(s=>'<button class="pickStop" data-stop="'+s.id+'" aria-pressed="'+(s===chosen)+'">'+numberOf(s)+'<span><b>'+s.site.title+'</b><small>'+s.q.trades[3]+'</small></span>'+glyph.next+'</button>').join('')||'<p class="nothing">該当する駅がありません。<br>番号か地名を変えてみてください。</p>'
   list.scrollTop=0
   $('startRail').disabled=$('startPath').disabled=!showing.length
   paint()
  }
  list.onclick=e=>{const el=e.target.closest('[data-stop]');if(!el)return;chosen=graph.stop(+el.dataset.stop);paint()}
  $('showWholeLine').onclick=()=>{all=!all&&!query.value;query.value='';draw()}
  query.oninput=()=>draw()
  const start=walk=>{
   if(!chosen||!showing.includes(chosen))return
   close(false);travel(chosen.id,walk)
  }
  $('startRail').onclick=()=>start(false)
  $('startPath').onclick=()=>start(true)
  query.onkeydown=e=>{
   if(e.isComposing)return
   if(e.key==='Enter'&&showing.length){
    e.preventDefault()
    const term=normalized(query.value),num=/^\d+$/.test(term)
    if(num&&+term===+origin.site.code){message('いま、この駅にいます');return}
    if(num){
     const exact=showing.find(s=>+s.site.code===+term)
     if(!exact)return
     chosen=exact
    }
    start(false)
   }
   if(e.key==='ArrowDown'&&showing.length){e.preventDefault();list.querySelector('button').focus()}
  }
  if(!own.includes(chosen))all=true
  draw(false)
 }


 function onBoard(){
  const {journey:j}=info()
  if(!j)return
  const where=j.destination()
  const stopNow=j.stage==='approach'
  const canChange=j.step+1<j.hops.length&&!['stop','up'].includes(j.stage)
  headline(j.walking?'空の散歩道':'そらいろ線　／　旅程',where.site.title+' まで')
  body.innerHTML='<div class="metroPad"><div class="ticketCover">'+trainPicture+'</div><section id="rideStops">'+
   [j.from,...j.hops.map(h=>h.to)].map((s,i)=>'<div class="viaStation '+(i===j.step+1?'next':'')+'">'+numberOf(s)+'<span>'+s.site.title+'</span><small>'+(i===0?'出発':i<=j.step?'通過':i===j.step+1?'次の駅':i===j.hops.length?'終点':'')+'</small></div>').join('')+
   '</section><div class="ticketButtons"><button class="metroPrime" id="resumeRide">旅を続ける</button>'+
   (stopNow?'<button class="metroPale" id="stopApproach">案内を終える</button>':
    canChange?'<button class="metroPale" id="nextStopOnly">'+(j.stopping?'終点まで行く':'次で降りる')+'</button>':'')+
    '<button class="metroPale" id="flyFromHere">'+glyph.fly+'飛び立つ</button></div>'+
   '<p class="metroHint">ここを閉じると、同じ場所から移動を再開します。</p></div>'
  $('resumeRide').onclick=close
  if($('stopApproach'))$('stopApproach').onclick=()=>{close(false);stop()}
  if($('nextStopOnly'))$('nextStopOnly').onclick=()=>{j.stopping=!j.stopping;close()}
  $('flyFromHere').onclick=()=>{close(false);exit()}
  if(j.step)queueMicrotask(()=>body.querySelector('.viaStation.next')?.scrollIntoView({block:'center'}))
 }
 function shops(kind){
  const {level,phase,field}=info(),{id,q}=level,[work,shop,,event]=q.trades
  const area=field.site(id)
  const name=kind==='work'?work:kind==='store'?shop:kind==='live'?'駅前の演奏会':'広場のご近所さん'
  const greeting=kind==='home'?'home':kind==='live'?'live':kind==='store'?'shop':'zone'+q.kind
  const moment=['昼','夕方','夜'][phase]
  const after=['明日の仕込みに使うから、風車の向きをそろえてくれる？','今夜はどんな星座が見えるかな。星の地図を開いてみよう。','かごの中に同じ果物が二つずつあるよ。見つけられる？','灯台から返ってくる合図を覚えてみて。','お客さんの注文どおりに、花を摘んでくれる？','工房の楽器で、今日の曲を一緒に弾いてみない？','次の列車が来るまでに、本を背の順に並べたいんだ。','乗り換え口のレールをつないで、列車を通してくれる？','この水晶は、隣の水晶と一緒に光るんだよ。','そこの小舟で、浮標の先まで行ってみない？']
  const text=kind==='work'?after[q.kind]:kind==='store'?'今日は'+goods[q.kind]+'の切手が入ったよ。旅のお土産にどう？':kind==='live'?'この広場は、駅に向かう人もつい足を止める小さな演奏会場です。曲を選んで聴いていってね。':
   ['駅前のお店はもう開いてるよ。列車から降りてきたみんなも、お昼の買い物に行くところ。','そろそろ窓に明かりがつくころ。夕方の演奏、ここで一緒に聴いていかない？','次の街に行く前に、ここで朝までひと休みしていく？'][phase]
  headline(describeSite(area)+'　／　'+moment,name)
  body.innerHTML='<div class="metroPad visits"><div class="visitArt" style="--district:#'+q.palette.toString(16).padStart(6,'0')+'">'+
   (kind==='live'?glyph.note:kind==='home'?glyph.train:glyph.steps)+'<b>'+event+'</b></div>'+
   '<p class="speechLine"></p><div class="ticketButtons"><button class="metroPrime" id="visitAction">'+
   (kind==='store'?'お店を見る':kind==='work'?games[q.kind][0]+'を手伝う':kind==='home'?['夕方まで休む','夜まで休む','朝まで休む'][phase]:'曲を選ぶ')+
   '</button><button class="metroPale" id="nearJobs">'+(kind==='live'?'アンコール':kind==='home'?'街を案内して':'配達を手伝う')+'</button></div><p class="metroHint" id="storeVoice"></p></div>'
  $('visitAction').onclick=()=>{
   if(kind==='live'){open('audio');return}
   close()
   if(kind==='home')light()
   else local(kind==='store'?'shop':'play')
  }
  $('nearJobs').onclick=()=>{
   if(kind==='live'){const encore=sound.perform('encore');close();message(!sound.pref.enabled||!sound.pref.music?'消音中です。音楽と声から音量を調整できます':encore?'アンコール　♪　'+sound.tracks.encore.title:'広場の演奏を続けます',3300)}
   else if(kind==='home')open('route')
   else{close();local('jobs')}
  }
  body.querySelector('.speechLine').textContent=script.clips[greeting][1]+'　'+text
  if(kind==='live')sound.perform(phase===1?'encore':'concert')
  sound.say(greeting,text)
  const desc=()=>{const node=$('storeVoice');if(node)node.textContent=sound.status||(sound.live?'話し声はこのPCで合成します':'L で音楽と声を調整できます')}
  sound.refresh=desc;desc()
 }
 function soundDesk(){
  const {phase,field,level}=info()
  headline(describeSite(field.site(level.id))+'　／　'+['昼','夕方','夜'][phase],'音楽と声')
  const songs=sound.tracks
  body.innerHTML=`<div class="tuneDeck"><div class="songs">
   <div class="recordCover"><div class="albumArt"><i></i></div><div><small><a href="https://acemusic.ai" target="_blank" rel="noopener noreferrer">ACE Music</a>　／　風待ち楽団</small><b id="nowTune"></b></div>
   <button id="soundPower" aria-label="消音を切り替える"></button></div>
   <div class="songList"><button data-music="auto" class="song">街におまかせ<span>自動</span></button>`+
    Object.entries(songs).map(([k,v],i)=>'<button data-music="'+k+'" class="song"><small>'+String(i+1).padStart(2,'0')+'</small>'+v.title+'<span>'+v.scene+'</span></button>').join('')+
   `</div></div><div class="townMixer"><h3>音量</h3>`+
   [['music','音楽'],['speech','話し声'],['effect','列車の音・足音']].map(([k,label])=>'<label class="controlRow">'+label+'<output for="volume_'+k+'"></output><input id="volume_'+k+'" data-level="'+k+'" type="range" min="0" max="100" value="'+sound.pref[k]+'"></label>').join('')+
   `<div class="vocalSection"><h3>Irodori TTS</h3><p id="localStatus"></p>
    <label id="liveChoice"><input type="checkbox" id="pcVoice"> 会話の続きをこのPCで合成</label>
    <label for="scriptLine" class="scriptTitle">街でひとこと</label>
    <textarea id="scriptLine" rows="2" maxlength="100">こんにちは！ 次の駅まで、一緒に行こう。</textarea>
    <div class="voiceButtons"><select aria-label="声を選ぶ" id="whichVoice">`+
    ['晴れやか','穏やか','快活','やさしい','元気','車内放送'].map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')+
   `</select><button class="metroPrime" id="tryVoice">話す</button></div><div class="voiceFeedback"><p id="voiceStatus" aria-live="polite"></p><button id="cancelSpeech" type="button" hidden aria-label="音声合成と読み上げを止める">声を停止</button></div></div></div></div>`
  const draw=()=>{
   if(!$('nowTune'))return
   const h=sound.pref
   text($('nowTune'),!h.enabled?'消音中':sound.townMusic||songs[sound.current]?.title||'街の音楽')
   $('soundPower').innerHTML=h.enabled?glyph.sound:glyph.muted
   $('soundPower').title=h.enabled?'消音する（M）':'音を戻す（M）'
   for(const btn of body.querySelectorAll('[data-music]'))btn.setAttribute('aria-pressed',String(btn.dataset.music===sound.override))
   for(const line of body.querySelectorAll('[data-level]')){
    const val=h[line.dataset.level];line.value=val
    text(line.previousElementSibling,val+'%')
   }
   const health=sound.health
   text($('localStatus'),health==='ready'?'CPU で生成できます。入力した文はこのPC内だけで処理します。':health==='checking'?'このPCの音声エンジンを確認中…':'住民の声は収録済みです。町ごとの音楽と手紙は、通りで「音の郵便局」を開いてください。')
   const has=health==='ready'
   $('liveChoice').hidden=!has
   $('pcVoice').checked=h.dynamic;$('scriptLine').disabled=!has
   $('tryVoice').textContent=has?'話す':'声を試聴'
   text($('voiceStatus'),sound.status)
   $('cancelSpeech').hidden=!sound.speaking
  }
  $('soundPower').onclick=()=>sound.mute()
  for(const btn of body.querySelectorAll('[data-music]'))btn.onclick=()=>sound.play(btn.dataset.music)
  for(const s of body.querySelectorAll('[data-level]'))s.oninput=()=>sound.set(s.dataset.level,+s.value)
  $('pcVoice').onchange=e=>sound.set('dynamic',e.target.checked)
  $('cancelSpeech').onclick=()=>{sound.cancel();$('tryVoice').focus({preventScroll:true})}
  $('tryVoice').onclick=()=>{
   const i=+$('whichVoice').value,t=$('scriptLine').value.trim()
   if(sound.health==='ready'){
    if(!t){$('scriptLine').focus();return}
    sound.read(t,i)
   }else sound.sample(i===5?'depart':'hi'+i)
  }
  sound.refresh=draw;draw()
  sound.detect()
 }
 function open(tab='route',aim=null){
  const data=info()
  if(!data?.level)return
  if(tab==='route'&&data.air){message('F で着地すると、駅から列車や歩道を利用できます');return}
  if(tab==='route'&&data.journey)tab='journey'
  if(dialog.open&&!['route','journey'].includes(current))sound.cancel()
  waiting();current=tab;dialog.dataset.page=tab
  sound.refresh=null
  if(tab==='route')routes(aim)
  else if(tab==='journey')onBoard()
  else if(tab==='audio')soundDesk()
  else shops(tab)
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  $('metroClose').focus({preventScroll:true})
 }
 function intercept(e){
  if(!dialog.open)return false
  const key=e.code
  const form=e.target.closest('input,select,textarea')
  if(form&&key!=='Escape')return true
  if(key==='Tab'||key==='Enter'||key==='Space')return true
  e.stopImmediatePropagation()
  if(!e.repeat){
   if(key==='Escape'||key==='KeyN'&&['route','journey'].includes(current)||key==='KeyL'&&current==='audio'){e.preventDefault();close()}
   else if(key==='KeyM')sound.mute()
  }
  return true
 }
 function toggle(){if(!info().journey)open('route');else open('journey')}
 $('boardTrain').onclick=toggle
 $('townAudio').onclick=()=>open('audio')
 $('tripStatus').onclick=toggle
 $('jumpFromTrain').onclick=exit
 $('tripFaster').onclick=()=>{const j=info().journey;if(j)j.boost=!j.boost}
 $('tripAuto').onclick=()=>{const j=info().journey;if(j)j.auto=!j.auto}
 const badge=$('travelHUD').querySelector('.rideBadge'),progress=$('travelHUD').querySelector('.rideTrack i')
 function caption(t,ms){
  nowplaying.hidden=!t||$('lifeMenu')?.open||dialog.open
  nowplaying.textContent=t||''
  hiddenAt=performance.now()+ms
 }
 function set(j){
  hud.toggleAttribute('data-travel',!!j)
  hud.toggleAttribute('data-guided',!!j)
  hud.toggleAttribute('data-onbridge',!!j?.walking)
  $('travelHUD').hidden=!j
  if(!j)return
  badge.innerHTML=j.walking?glyph.steps:glyph.train
  $('footAct').hidden=true;$('footMessage').hidden=true
  $('tripAuto').hidden=!j.walking
  update(j)
 }
 function update(j,air=false){
  const icon=(sound.pref.enabled?'sound':'muted')
  const main=$('townAudio')
  if(main.dataset.kind!==icon){main.dataset.kind=icon;main.innerHTML=glyph[icon]}
  $('boardTrain').hidden=!!air
  if(!nowplaying.hidden&&performance.now()>hiddenAt)nowplaying.hidden=true
  if(!j)return
  const {hop,walking,stage}=j,next=hop.to.site
  const line=walking?'空の散歩道':'そらいろ線',terminal=j.destination().site
  const touch=hud.dataset.input==='touch'
  const part=({approach:'駅までご案内',down:'のりばへ',platform:walking?'歩道入口':'発車待ち',enroute:walking?'散策中':'乗車中',up:'地上へ',stop:'到着'})[stage]
  const have=stage==='enroute'
  const caption=stage==='approach'?'駅まで '+j.remaining()+' m　·　'+(touch?'旅程から案内を終了':'N で旅程を表示'):
   have&&walking?(j.auto?'自動歩行':touch?'左スティックを上に倒して前進':'W で前進　S で引き返す')+'　·　この橋 '+Math.floor(j.travel*100)+'%':
   have?'次は '+describeSite(next)+(j.stopping?' で降ります':j.step+1<j.hops.length?(touch?'　·　旅程から途中下車':'　·　N で途中下車'):'　·　終点'):(stage==='down'?'ホームに降りています':stage==='up'?terminal.title+' の駅前広場へ':stage==='platform'?walking?'同じ橋が隣の街まで続きます':'まもなく発車します':next.title)
  text($('footName'),stage==='approach'?j.from.site.title:line)
  text($('footRegion'),stage==='approach'?j.from.site.code+'　·　一人称':(j.step+1)+' / '+j.hops.length+'　·　'+part)
  text($('rideKind'),line+'　·　'+part)
  text($('rideTo'),describeSite(terminal)+' 行き')
  text($('rideText'),caption)
  progress.style.transform='scaleX('+Math.max(.012,j.progress||0)+')'
  text($('tripFaster'),j.boost?'通常速度':touch?'早送り':'早送り　Shift')
  text($('tripAuto'),j.auto?'手動で歩く':'自動歩行')
 }
 return {open,close,set,update,intercept,caption,get visible(){return dialog.open}}
}
