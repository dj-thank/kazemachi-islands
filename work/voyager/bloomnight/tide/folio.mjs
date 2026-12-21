import {english,say,place,htmlText,hhmm} from '../language.mjs'
import {icon} from '../symbols.mjs'
import {eventsForTown,clockAt,eventAt,weatherAt,GAME_IDS,seedOf} from '../almanac/core.mjs'
import {isTown,cleanJournal} from './protocol.mjs'
import {weatherName,rose,skyprint} from './skyprint.mjs'
import {companions} from './companions.mjs'
import {wharf,dockBell,timetable} from './berth.mjs'
import {voyageAt} from './voyage.mjs'
import {relayFor,connectedRoutes} from './relay.mjs'
const h=htmlText,two=i=>String(i).padStart(2,'0'),code=t=>String(t).padStart(3,'0')
const text=a=>english?a.en:a.ja
const wname=w=>weatherName[w.type][+english]
const images={garden:'star',weave:'gate',lantern:'lantern',bells:'music',stars:'shell'}
const action=(id,label,css='',ico='',title='')=>'<button class="td-btn '+css+'" type="button" data-tide="'+id+'"'+(title?' aria-label="'+h(title)+'" title="'+h(title)+'"':'')+'>'+(ico?icon(ico,18):'')+label+'</button>'
const years=ms=>new Intl.DateTimeFormat(english?'en-GB':'ja-JP',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(ms)
function create(parent,name,tag='div'){
 const n=document.createElement(tag);n.id='td-'+name;parent.append(n);return n
}
export function makeFolio({ctx,radio,log,wardrobe,actionFor,hasFocus,nearest}){
 const {W,state,env}=ctx
 const entry=create(document.getElementById('yo-entry'),'entry')
 const watch=create(document.getElementById('walking'),'watch')
 const panel=create(document.getElementById('walking'),'atlas','dialog'),d=log.state,o=log.options,s=radio.state
 const choose=(t)=>h(place(W,t))
 const locale=()=>english?'en':'ja'
 const party=companions({radio,choose,action,log,footer,close,here:()=>state.t??23,travel:t=>actionFor('go-'+t)})
 let at=0,tab='today',key='',cache='',query='',filtered='all',page=0,selected=23,areas=null,filterIndex=null,printed='',loading=false
 let sailing=-1,stored=null,cloudNote='',message='',nextMap=0,accountType=''
 panel.setAttribute('aria-labelledby','td-title')
 panel.innerHTML='<div class="td-paper"><header id="td-head"></header><nav class="td-tabs"></nav><main id="td-center"></main><footer id="td-line" role="status" aria-live="polite"></footer></div>'
 const $=sel=>panel.querySelector(sel),main=$('#td-center')
 const readable=()=>s.status==='linked'||s.status==='live'
 const connection=()=>{
  if(!radio.available||!o.online)return say('ひとり旅','Solo')
  if(s.status==='full')return say('満員・ひとり旅中。'+radio.waiting()+'秒後に再接続','Full · solo for '+radio.waiting()+'s, then retry')
  if(s.status==='ready')return say('オンライン','Online')
  if(s.status==='offline')return say('圏外・端末で遊ぶ','Offline')
  if(!readable())return say('空につないでいます','Joining')
  return say('全体 '+s.world+' 人　この街 '+s.here+' 人',s.world+' online · '+s.here+' here')
 }
 function redrawEntry(t,c){
  const mobile=document.getElementById('walking').hasAttribute('data-palm')
  const tag=[english,mobile,d.last?.t,wardrobe.getState().source,o.online,s.status,radio.available].join(',')
  if(cache===tag)return
  cache=tag
  const save=d.last
  const compact=!mobile?connection():!o.online||s.status==='offline'||s.status==='full'?say('ひとり旅','Solo'):readable()||s.status==='ready'?say('オンライン','Online'):say('接続中','Joining')
  entry.innerHTML=(save?action('continue','<span><small>'+say('つづきから','Resume')+' · '+code(save.t)+'</small><b>'+choose(save.t)+'</b></span>','td-home','walk'):'')+
    '<div class="td-board">'+action('wardrobe',say('アバター','Avatar'),'td-avatar','star')+action('today',say('風の旅券','Travel pass'),'','post')+'</div>'+
    (radio.available?action('online','<i class="td-dot" data-on="'+(o.online&&s.status!=='offline')+'"></i>'+h(compact)+'<span>'+say('切替','Switch')+'</span>','td-enable','',connection()+' · '+say('切り替える','Switch')):'')
 }
 function watchFace(t,now){
  const onPhone=document.getElementById('walking').hasAttribute('data-palm')
  const {current,clock,weather}=eventsForTown(t,now)
  const b=o.online?nearest():null
  const tag=[english,onPhone,t,current.id,clock.minute,weather.type,radio.waiting(),s.status,s.here,o.online,o.follow,d.marks.length,!!b,voyageAt(now).no,s.ship?.no,s.ship?.shared].join(',')
  const contact=()=>{
   const btn=watch.querySelector('.td-meet')
   if(!b||!btn)return
   const dist=Math.min(9999,b.distance)
   const tip=b.d>18?say('旅人の方を向く','Face traveller'):b.signal===2?say('一緒に踊る','Dance along'):b.signal===1?say('手を振り返す','Wave back'):say('手を振る','Wave hello')
   btn.dataset.party=b.friend?'1':'0'
   const mark=(b.friend?say('仲間 ','Party '):'')+b.arrow+' '+(b.signal&&dist<=18?tip:dist+' m')
   if(btn.textContent!==mark){btn.textContent=mark;btn.setAttribute('aria-label',tip+' · '+dist+' m');btn.title=tip;btn.dataset.ringing=b.signal?'1':'0'}
  }
  if(key===tag){contact();return}
  key=tag
  const done=d.marks.some(m=>m[1]===clock.dayKey&&m[0]===t)
  const connected=readable()&&o.online
  const status=connected?say(s.here+'人',s.here+' here'):s.status==='full'?say('満員 '+radio.waiting()+'秒','Full '+radio.waiting()+'s'):s.status==='linking'?say('接続中','Joining'):say('ひとり','Solo')
  watch.innerHTML=action('today',rose(clock)+'<span><small>'+hhmm(clock.minute)+' · '+h(wname(weather))+'　'+h(status)+'</small><b>'+h(onPhone?place(W,t,true):text(current.title))+(done?' ✓':'')+'</b></span>','td-face','',say('風の旅券を開く','Open travel pass')+' · '+text(current.title))+
    action('view','<span>'+ (o.follow?'FPS':say('追従','3P'))+'</span>','td-eye','',o.follow?say('一人称に切り替え','First person'):say('アバターを見る','See my avatar'))+dockBell(t,radio,action)+(b?action('meet','','td-meet'):'')
  contact()
 }
 function footer(m=''){message=m;$('#td-line').textContent=m;$('#td-line').hidden=!m}
 function header(){
  const now=radio.now(),town=state.t??23,c=clockAt(now),w=weatherAt(town,now)
  $('#td-head').innerHTML=skyprint(c,town,w)+'<div><small>'+say('風の旅券','TRAVEL PASS')+'　/　KZ '+code(town)+'</small><h2 id="td-title">'+choose(town)+'</h2><span id="td-minute">'+hhmm(c.minute)+'　'+h(text(c.phaseLabel))+'　·　'+h(wname(w))+'</span></div>'+action('close','×','td-close','',say('閉じる','Close'))
  const tabs=[['today',say('いま','Now')],['chart',say('街を探す','Towns')],['book',say('旅の記録','Journal')],['dress',say('旅じたく','Gear')]]
  $('.td-tabs').innerHTML=tabs.map(([id,label])=>'<button type="button" data-tide="'+id+'" aria-pressed="'+(tab===id)+'">'+label+'</button>').join('')
  $('#td-head').dataset.phase=c.phase
 }
 function relayCard(t,day){
  const r=relayFor(W.neighbors,d.marks,day,t)
  const title=say('三島の渡り便','Three-island relay')
  const help=r.awarded?say('配達完了。今夜の午前0時まで、歩いたあとに星が灯ります。','Delivered! Your footsteps sparkle until midnight in Japan.'):
   !r.completed?say('最初の街で催しに参加すると、今日のルートが決まります。','Play a first event to set today’s route.'):
   say('三つの街でしるしを集めると、足あとに星が灯ります。','Collect all three stamps for a trail of stars.')
  const stops=r.towns.map((id,i)=>{
   const ok=r.signed.has(id),here=t===id
   const label='<small>'+ (ok?'✓ ':'')+code(id)+'</small><b>'+choose(id)+'</b>'
   return action(here?'route-play':'route-'+id,label,'td-stop'+(ok?' stamped':'')+(r.next===id?' pending':''),'',here?say('この街の催しに参加','Play here'):say(place(W,id)+'へ行く','Visit '+place(W,id)))
  })
  return '<section class="td-relay"><div class="td-fine">'+icon('post')+' '+title+'　'+r.completed+'/3</div><p>'+h(help)+'</p><div class="td-way">'+stops.join('<i aria-hidden="true">➝</i>')+'</div></section>'
 }
 function detail(t,now){
  const {current:e,next,clock:c}=eventsForTown(t,now)
  const done=d.marks.some(m=>m[1]===c.dayKey&&m[0]===t)
  const info=W.townInfo(t)
  const copy=english?text(e.story):info.festival
  const lights=s.lanterns.get(t)??0
  const nav=W.neighbors[t].slice(0,3)
  const forecast=eventAt(t,e.endsAt+50)
  const simpleTime=clockAt(forecast.startsAt)
  return `<article class="td-page td-today">
    <section class="td-event"><div class="td-fine">${icon(images[e.game])}<span>${say('この街で開催中','Happening here')}</span><strong id="td-count"></strong></div>
    <h3>${h(text(e.title))}</h3><p>${h(text(e.instruction))}</p>
    <div class="td-route">${action('join',done?say('もう一度遊ぶ','Play again'):say('参加する','Join in'),'td-gold','play')}
      ${action('pin-'+t,d.pinned.includes(t)?say('お気に入りを外す','Unpin'):say('お気に入り','Pin town'),'','star')}</div>
    <p class="td-meta">${done?say('今日のしるしを受け取りました。','Today’s stamp is in your journal.'):say('通りの封筒を三つ踏んでも参加できます。','You can also follow three letter seals in the street.')}</p>
    <button type="button" data-tide="manifest" class="td-pier-link">${icon('lantern',16)} ${say('星鯨号の寄港地を見る','Find the Star Whale')} ↓</button>
    <div class="td-next"><b>${say('次の催し','Next')} · ${hhmm(simpleTime.minute)}</b>　${h(text(next.title))}</div></section>
    <section class="td-news"><div class="td-fine">${icon('post')} ${say('島のたより','Island dispatch')}</div><h3>${h(english?text(e.custom):info.tradition)}</h3><p>${h(copy)}</p>
    <div class="td-fold"><b id="td-room">${h(connection())}</b><span id="td-lights">${say('今日の灯り　'+lights+' 灯',lights+' lights shared today')}</span></div>
    <div class="td-route">${action('signal',say('手を振る','Wave'),'','wave')}${action('dance',say('踊る','Dance'),'','music')}${action('copy',say('街のリンク','Copy link'),'','post')}${radio.available?action('pair-open',say('待ち合わせ','Meet up'),'td-pair-open','star'):''}</div>
    <p class="td-meta">${say('水色の星は旅人。近くでお互いに合図を送ると星の橋がかかります。','A turquoise star marks a traveller. Exchange gestures nearby to make a bridge of stars.')}</p></section>
    ${party.widget()}
    ${wharf(W,radio,action,choose,t,now)}
    ${relayCard(t,c.dayKey)}
    <section class="td-near"><b>${say('隣の街へ','Next stops')}</b><div class="td-route">${nav.map(([id])=>action('go-'+id,choose(id),'','gate')).join('')}${action('surprise',say('風まかせ','Surprise me'),'td-mint')}</div></section>
    </article>`
 }
 function getIndex(){
  if(!filterIndex)filterIndex=Array.from({length:501},(_,t)=>{
   const info=W.townInfo(t);return {t,v:[t,code(t),W.short(t),info.zone,info.plaza,info.store,place(W,t),info.title].join(' ').toLowerCase(),coords:info.coords}
  })
  return filterIndex
 }
 const partyStops=()=>new Map(o.online&&radio.ribbon?s.stops:[])
 const countAt=(t,friends)=>Math.max(t===s.town&&s.here?s.here:s.seats.get(t)||0,friends.get(t)||0)
 let lastLocations=''
 function chartPage(){
  const cats=[['all',say('すべて','All')],['near',say('未訪問','Unvisited')],['pinned',say('お気に入り','Pinned')],['crowd',say('旅人がいる','Occupied')],['ink',say('しるし未収集','Unstamped')]]
  if(o.online&&radio.ribbon)cats.splice(1,0,['party',say('仲間','Party')])
  return `<article class="td-chart"><section class="td-navigator"><div class="td-search"><input type="search" id="td-query" maxlength="45" autocomplete="off" placeholder="${say('街の名前や番号で検索','Find a name or number')}" value="${h(query)}" aria-label="${say('街を検索','Find a town')}"/>${action('surprise',say('風まかせ','Surprise me'),'td-mint')}</div><div class="td-filters">${cats.map(([k,v])=>'<button data-tide="filter-'+k+'" aria-pressed="'+(filtered===k)+'">'+v+'</button>').join('')}</div><div id="td-list"></div><div id="td-flip"></div></section><section id="td-mapview"><div id="td-orbits"><canvas id="td-map" width="860" height="490" aria-label="${say('街の配置図。左の一覧からも選択できます。','Island positions. Select towns from the list or map.')}"></canvas></div><div id="td-selected"></div></section></article>`
 }
 function paintMap(){
  const cv=$('#td-map')
  if(!cv)return
  const g=cv.getContext('2d'),w=cv.width,b=cv.height
  const q=getIndex()
  const a=q.map(({coords:[x,y,z]})=>[w*.5+x*.213,b*.538+z*.125-y*.049])
  areas=a
  const grad=g.createRadialGradient(440,230,10,450,235,480)
  grad.addColorStop(0,'#184664');grad.addColorStop(1,'#071e36')
  g.fillStyle=grad;g.fillRect(0,0,w,b)
  for(let i=1;i<=5;i++){g.strokeStyle='#88cdd52b';g.lineWidth=1;g.beginPath();g.ellipse(w*.5,b*.54,i*85,i*49,0,0,Math.PI*2);g.stroke()}
  const path=(t,k)=>{g.beginPath();g.moveTo(...a[t]);g.lineTo(...a[k]);g.stroke()}
  g.lineWidth=1.1;g.strokeStyle='#8bcbd62e'
  for(let t=0;t<a.length;t++)for(const [k] of W.neighbors[t])if(k<t)path(t,k)
  g.lineWidth=2;g.strokeStyle='#ffd079'
  for(const [i] of W.neighbors[selected])path(selected,i)
  const lit=new Set(d.trail),seen=new Set(d.seen)
  const members=new Set(radio.enabled?[...s.lanterns].filter(row=>row[1]>0).map(row=>row[0]):[])
  const chain=relayFor(W.neighbors,d.marks,clockAt(radio.now()).dayKey,state.t??23)
  g.lineWidth=2.1;g.strokeStyle='#92ffcd8f'
  for(const [t,u] of connectedRoutes(W.neighbors,members))path(t,u)
  if(chain.completed){
   g.lineWidth=3;g.setLineDash([6,5]);g.strokeStyle='#ffb86b'
   for(let i=1;i<chain.towns.length;i++)path(chain.towns[i-1],chain.towns[i])
   g.setLineDash([])
  }
  for(let i=0;i<a.length;i++){
   const [x,y]=a[i],pop=radio.enabled&&s.seats.get(i)
   g.fillStyle=lit.has(i)?'#ffd378':pop?'#8ffde0':seen.has(i)?'#e4fff9':'#80b3c3'
   g.beginPath();g.arc(x,y,pop?5.5:lit.has(i)?4.3:seen.has(i)?3.4:2.3,0,Math.PI*2);g.fill()
   if(members.has(i)||chain.completed&&chain.towns.includes(i)){
    g.strokeStyle=chain.completed&&chain.towns.includes(i)?'#ffca6b':'#76efca';g.lineWidth=1.9
    g.beginPath();g.arc(x,y,9.7,0,Math.PI*2);g.stroke()
   }
   if(d.pinned.includes(i)){g.strokeStyle='#e89c72';g.lineWidth=2;g.beginPath();g.arc(x,y,7.5,0,Math.PI*2);g.stroke()}
  }
  const boat=voyageAt(radio.now()),[bx,by]=a[boat.town]
  g.save();g.translate(bx,by)
  g.strokeStyle='#ffcd8d';g.lineWidth=2.4;g.beginPath();g.arc(0,0,14.5,0,Math.PI*2);g.stroke()
  g.fillStyle='#ffce82'
  g.beginPath();g.moveTo(-6,-20);g.lineTo(0,-13);g.lineTo(6,-20);g.closePath();g.fill()
  g.restore()
  for(const id of new Set([state.t,selected])){
   if(!isTown(id))continue
   const [x,y]=a[id]
   g.fillStyle=id===selected?'#ffda85':'#8dffec';g.strokeStyle=g.fillStyle
   g.lineWidth=2;g.beginPath();g.arc(x,y,12,0,Math.PI*2);g.stroke()
   g.beginPath();g.arc(x,y,5.5,0,Math.PI*2);g.fill()
   g.font='bold 24px Georgia';g.fillText(code(id),Math.min(787,x+11),Math.max(28,y-12))
  }
  const friends=partyStops()
  for(const [id] of friends){
   const [x,y]=a[id]
   g.save();g.translate(x,y)
   g.beginPath()
   for(let i=0;i<10;i++){
    const angle=Math.PI*(i*.2-.5),r=i%2===0?12.8:6.05
    g.lineTo(r*Math.cos(angle),r*Math.sin(angle))
   }
   g.closePath()
   g.strokeStyle='#6c391d';g.lineWidth=3.1;g.stroke()
   g.fillStyle='#ffe681';g.fill()
   g.restore()
  }
  cv.onpointerup=e=>{
   const r=cv.getBoundingClientRect(),u=(e.clientX-r.x)*w/r.width,v=(e.clientY-r.y)*b/r.height
   let idx=0,dist=1e9
   a.forEach(([x,y],i)=>{const ds=(u-x)**2+(v-y)**2;if(ds<dist){dist=ds;idx=i}})
   for(const [id] of friends){
    const ds=(u-a[id][0])**2+(v-a[id][1])**2
    if(ds<=12**2&&(!friends.has(idx)||ds<dist)){dist=ds;idx=id}
   }
   if(dist<38**2){selected=idx;selectTown();rows(false)}
  }
 }
 function selectTown(){
  const view=$('#td-selected')
  if(!view)return
  const t=selected,current=eventAt(t,radio.now()),we=weatherAt(t,radio.now())
  const friends=partyStops(),pop=countAt(t,friends),companions=friends.get(t)
  view.innerHTML='<div class="td-fine">KZ '+code(t)+' · '+h(wname(we))+(o.online&&s.mapLoaded?'　'+say(pop+' 人',pop+' here'):'')+(companions?say('　★ 仲間 '+companions+' 人','　★ Party '+companions):'')+'</div><h3>'+choose(t)+'</h3><p>'+h(text(current.title))+'</p><div class="td-route">'+action('go-'+t,t===state.t?say('この街で遊ぶ','Play here'):companions?say('仲間と合流','Join party'):say('この街へ行く','Visit town'),'td-gold','gate')+action('pin-'+t,d.pinned.includes(t)?say('外す','Unpin'):say('お気に入り','Pin'),'','star')+'</div>'
  paintMap()
 }
 function rows(auto=true){
  if(!$('#td-list'))return
  const today=clockAt(radio.now()).dayKey,q=query.trim().toLowerCase().normalize('NFKC')
  const marks=new Set(d.marks.filter(m=>m[1]===today).map(m=>m[0])),top=new Set(d.seen)
  const friends=partyStops()
  lastLocations=JSON.stringify([...friends])
  const list=getIndex().filter(({t,v})=>((!q||(/^\d{1,3}$/.test(q)?+q===t:v.includes(q))))&&(filtered==='all'||filtered==='party'&&friends.has(t)||filtered==='near'&&!top.has(t)||filtered==='pinned'&&d.pinned.includes(t)||filtered==='crowd'&&o.online&&countAt(t,friends)>0||filtered==='ink'&&!marks.has(t)))
  if(filtered==='party')list.sort((a,b)=>friends.get(b.t)-friends.get(a.t))
  if(filtered==='crowd')list.sort((a,b)=>countAt(b.t,friends)-countAt(a.t,friends))
  const maxPage=Math.max(1,Math.ceil(list.length/5))
  page=Math.max(0,Math.min(page,maxPage-1))
  const part=list.slice(page*5,page*5+5)
  if(auto&&part.length&&!part.some(v=>v.t===selected))selected=part[0].t
  $('#td-list').innerHTML=part.map(({t})=>'<button data-tide="choose-'+t+'" aria-pressed="'+(selected===t)+'"><small>'+code(t)+'</small><b>'+choose(t)+'</b><span>'+(friends.has(t)?'<strong class="td-companions">★ '+friends.get(t)+'</strong> ':d.pinned.includes(t)?'★ ':'')+(marks.has(t)?'✓ ':'')+(o.online&&countAt(t,friends)&&!friends.has(t)?' · '+countAt(t,friends):'')+'</span></button>').join('')||'<p>'+say('該当する街はありません。','No towns found.')+'</p>'
  $('#td-flip').innerHTML=action('prev',say('前へ','Prev'))+'<span>'+list.length+say(' 地点',list.length===1?' place':' places')+'　·　'+(page+1)+' / '+maxPage+'</span>'+action('next',say('次へ','Next'))
  $('[data-tide=prev]').disabled=page===0;$('[data-tide=next]').disabled=page+1===maxPage
  selectTown()
 }
 function bookPage(){
  const marks=d.marks.slice(-8).reverse(),today=clockAt(radio.now()).dayKey
  const count=d.marks.filter(m=>m[1]===today).length
  const recent=d.stops.slice(-5).reverse()
  const stars=new Set([...s.lanterns].filter(row=>row[1]).map(row=>row[0]))
  const full=stars.size,links=connectedRoutes(W.neighbors,stars).length
  return `<article class="td-page"><section><div class="td-fine">${icon('star')}${say('わたしの航跡','My voyage')}</div>
    <h3>${d.trail.length} / 501 ${say('街のしるし','town stamps')}</h3>
    <progress max="501" value="${d.trail.length}"></progress>
    <p>${say('訪れた街と港　','Places visited　')}${d.seen.length}　·　${say('今日のしるし　','Today　')}${count}</p>
    <div class="td-stamps">${marks.map(([n,day,g])=>'<button data-tide="go-'+n+'" title="'+choose(n)+' · '+day+'" aria-label="'+choose(n)+' · '+day+'">'+icon(images[GAME_IDS[g]],23)+'<b>'+code(n)+'</b></button>').join('')||'<p>'+say('街の催しを終えると、ここに日付入りのしるしが残ります。','Finish a town event for your first dated stamp.')+'</p>'}</div>
    ${s.mapLoaded&&o.online?'<p>'+say('みんなの灯り　'+full+' 地点 · '+links+' 航路','Together today · '+full+' places lit · '+links+' routes')+'</p>':''}
    <b>${say('最近の立ち寄り先','Recent stops')}</b><div class="td-route">${recent.map(t=>action('go-'+t,choose(t))).join('')||'—'}</div></section>
    <section><div class="td-fine">${icon('post')}${say('旅のつづき','Continue the journey')}</div><h3>${d.last?choose(d.last.t):say('旅立ち前','Before departure')}</h3>
    <p>${d.last?h(years(d.last.at))+'　·　':''}${say(log.saved||!d.last?'この端末に自動保存':'この端末には保存できません。旅券を書き出してください。',log.saved||!d.last?'Autosave on this device':'Storage unavailable. Export your pass.')}</p>
    <div class="td-route">${d.last?action('continue',say('ここから再開','Resume here'),'td-gold','walk'):''}${action('export',say('書き出す','Export'))}${action('import',say('読み込む','Import'))}<input hidden id="td-file" type="file" accept="application/json,.json"/></div>
    <p class="td-meta">${say('移せるのは立ち位置、行き先、お気に入り、手紙と催しの記録です。自作モデルやコイン、会話の内容はこの端末に残ります。','Includes your place, stops, pins, letters and stamps. Models, coins and conversations stay on this device.')}</p>
    <div id="td-cloud"></div></section></article>`
 }
 function account(){
  accountType=[s.hosting,s.signedIn,radio.enabled].join('-')
  const box=$('#td-cloud')
  if(!box)return
  if(!s.hosting||!radio.enabled){box.textContent=say('別の端末では、書き出した旅券を読み込めます。','Take your exported pass to another device.');return}
  if(!s.signedIn){box.innerHTML='<a target="_top" href="/signin-with-chatgpt?return_to='+encodeURIComponent(location.pathname+location.search+location.hash)+'">'+say('ChatGPT にログインして旅券を預ける','Sign in with ChatGPT to back up a pass')+'</a>';return}
  const ready=stored&&stored.rev>=0
  box.innerHTML='<b>'+say('自分専用の預かり所','Personal cloud locker')+'</b><p>'+(loading?say('照会中…','Checking…'):cloudNote||(!ready?'':stored.rev?h(years(stored.saved))+' · '+choose(stored.book.last.t):say('まだ預けていません。','Nothing stored yet.')))+'</p>'+
   (loading?'':'<div class="td-route">'+(ready&&d.last?action('store',stored.rev?say('更新する','Update'):say('預ける','Back up')):'')+(ready&&stored.rev?action('retrieve',say('統合して再開','Merge & resume'))+action('forget',say('預けた分を消す','Delete backup')):'')+action('inspect',say('確認する','Check'))+'</div>')
 }
 async function cloud(cmd){
  if(loading)return
  if(cmd==='forget'&&!confirm(say('サーバーに預けた旅券だけを削除します。端末の記録は残ります。','Delete the cloud pass? Your device keeps its own copy.')))return
  if(cmd==='retrieve'&&stored?.book){
   if(log.merge(stored.book,true)){close();actionFor('continue')}else footer(say('端末に書き込めませんでした。','Could not save on this device.'))
   return
  }
  if(cmd==='store'&&stored?.rev&&!confirm(say('前の預かり分にこの旅の記録を加え、今の街から再開できるようにします。','Merge the two passes and set this town as the new starting point?')))return
  loading=true;account()
  try{
   cloudNote=''
   if(cmd==='store'){
    const here=d.last
    if(stored.rev){log.merge(stored.book);d.last=here;log.commit()}
    const book=log.capture()
    stored={...await radio.journal({rev:stored.rev,book},'PUT'),book}
    cloudNote=say('旅券を預けました。','Backed up.')
   }else if(cmd==='forget'){await radio.journal({rev:stored.rev},'DELETE');stored={rev:0};cloudNote=say('預かり分を削除しました。','Deleted the backup.')}
   else stored=await radio.journal()
  }catch(e){stored=null;cloudNote=e.status===409?say('別の端末で更新されました。確認してから統合してください。','Changed on another device. Check again before merging.'):say('預かり所に接続できません。','Locker unavailable.')}
  finally{loading=false;account()}
 }
 function gear(){
  const toggle=(id,j,e,n)=>action(id,'<span>'+h(say(j,e))+'</span><b>'+h(n)+'</b>','td-toggle')
  const yes=v=>v?say('オン','On'):say('オフ','Off')
  return `<article class="td-page"><section><div class="td-fine">${icon('star')}${say('旅の姿','Appearance')}</div><h3>${wardrobe.getState().source==='local'?say('自分のモデル','My 3D model'):say('旅のアバター','Traveller')}</h3>
   <p>${say('GLB や互換の VRM を試着できます。ファイルはこの端末だけに保存し、ほかの人には選んだ旅人の姿と色を見せます。','Try on a GLB or compatible VRM. The file stays on this device. Others see the traveller and colour you choose.')}</p>
   ${action('wardrobe',say('衣装室を開く','Open wardrobe'),'td-gold','star')}
   ${toggle('view','移動中の視点','Camera',o.follow?say('追従','Follow'):say('一人称','First person'))}
   <p class="td-meta">${say('0 で視点、9 で旅券、Shift＋G で手を振る。狭い場所では一人称に戻ります。','0 switches views, 9 opens the pass, Shift + G waves. Tight spots switch to first person.')}</p></section>
   <section><div class="td-fine">${icon('globe')}${say('世界とつながる','Shared sky')}</div>
   ${radio.available?toggle('online','ほかの旅人と出会う','Meet travellers',yes(o.online)):''}
   <p class="td-meta">${say('オンラインでは街、位置、向き、動き、旅人の姿と合図を共有します。旅人の表示は最大16人。席は通信が途切れると約40秒で消えます。','Online play shares your town, position, heading, motion, preset and gestures. You see up to 16 visitors. Presence fades after about 40 seconds.')}</p>
   ${toggle('clock','群島の時計に合わせる','Follow world time',yes(o.shared))}
   ${toggle('weather','街の天気を描く','Weather effects',yes(o.weather))}
   ${toggle('notices','街からのお誘い','Event hints',yes(o.announcements))}
   <p class="td-meta">${say('現実の24分で群島の一日。しるしは日本時間の午前0時に更新。時計を外しても催しは共通時刻で進みます。','A day lasts 24 minutes. Stamps reset at midnight in Japan. Events always follow the shared clock.')}</p></section></article>`
 }
 function render(){
  header()
  const t=state.t??23,now=radio.now()
  main.innerHTML=tab==='today'?detail(t,now):tab==='chart'?chartPage():tab==='book'?bookPage():gear()
  main.scrollTop=0
  if(tab==='chart'){
   rows(false)
   $('#td-query').oninput=e=>{query=e.currentTarget.value;page=0;rows()}
   $('#td-query').onkeydown=e=>{if(e.key==='Enter'&&$('#td-list button'))click('go-'+selected)}
  }
  if(tab==='book'){
   $('#td-file').onchange=async e=>{
    const file=e.target.files?.[0];e.target.value=''
    if(!file)return
    try{
     if(file.size>65536)throw Error()
     const incoming=cleanJournal(JSON.parse(await file.text()))
     if(!incoming||!incoming.last)throw Error()
     if(!confirm(say('この旅券を今の記録に加え、'+place(W,incoming.last.t)+'から再開しますか？','Merge this pass and resume in '+place(W,incoming.last.t)+'?')))return
     if(!log.merge(incoming,true))throw Error()
     close();actionFor('continue')
    }catch{footer(say('旅券を読み込めませんでした。','Could not read the pass.'))}
   }
   account()
   if(radio.enabled&&s.signedIn&&!stored)void cloud('inspect')
  }
  printed=eventAt(t,now).id;sailing=voyageAt(now).no
  refresh(true)
 }
 function refresh(force=false){
  if(!panel.open)return
  const q=radio.now(),t=state.t??23,c=clockAt(q)
  const ev=eventAt(t,q)
  if(tab==='today'&&printed&&(printed!==ev.id||sailing!==voyageAt(q).no)){
   const y=main.scrollTop;render();main.scrollTop=y;return
  }
  if(tab==='book'&&accountType!==[s.hosting,s.signedIn,radio.enabled].join('-')){
   stored=null;account()
   if(s.signedIn&&radio.enabled&&!loading)void cloud('inspect')
  }
  if(!force&&tab==='today'&&radio.enabled&&q>=nextMap){
   nextMap=q+21000;void radio.chart()
  }
  if(!force&&tab==='chart'){
   if(!radio.ribbon&&$('[data-tide=filter-party]')){
    $('[data-tide=filter-party]').remove()
    if(filtered==='party'){filtered='all';page=0;$('[data-tide=filter-all]').setAttribute('aria-pressed','true');rows()}
   }
   if(lastLocations!==JSON.stringify([...partyStops()]))rows(filtered==='party')
  }
  if(!force&&tab==='chart'&&o.online&&q>=nextMap){
   nextMap=q+19000
   void radio.chart().then(changed=>{if(changed&&panel.open&&tab==='chart')rows(false)})
  }
  if($('#td-head').dataset.phase!==c.phase)header()
  const a=$('#td-minute')
  const v=hhmm(c.minute)+'　'+text(c.phaseLabel)+'　·　'+wname(weatherAt(t,q))
  if(a.textContent!==v)a.textContent=v
  if(tab==='today'){
   party.show($('#td-pair'),q)
   timetable(W,radio,q,$)
   const n=Math.max(0,Math.ceil((ev.endsAt-q)/1000))
   $('#td-count').textContent=say('あと ','')+Math.floor(n/60)+':'+two(n%60)+say('',' left')
   $('#td-room').textContent=connection()
   const lit=s.lanterns.get(t)||0
   $('#td-lights').textContent=say('今日の灯り　'+lit+' 灯',lit+' lights shared today')
  }
 }
 function open(name='today'){
  if(hasFocus()&&!panel.open)return
  footer('')
  if(!panel.open){env.wait();panel.showModal();selected=state.t??23}
  tab=name
  if(tab==='today')nextMap=radio.now()+21000
  if(tab==='chart'){query='';page=Math.floor(selected/5);filtered='all';nextMap=radio.now()+19000}
  render()
  if(tab==='chart'||tab==='book'||tab==='today'){
   const first=tab
   void radio.chart().then(changed=>{if(changed&&panel.open&&tab===first){if(tab==='chart')rows(false);if(tab==='book'&&!loading){const pos=main.scrollTop;render();main.scrollTop=pos}refresh()}})
  }
  if(tab==='chart'&&!document.getElementById('walking').hasAttribute('data-palm'))$('#td-query').focus({preventScroll:true});else $('.td-tabs [aria-pressed=true]').focus({preventScroll:true})
 }
 function close(){if(panel.open)panel.close();env.wake()}
 async function click(cmd){
  if(['today','chart','book','dress'].includes(cmd)){open(cmd);return}
  if(cmd==='close'){close();return}
  if(cmd.startsWith('pair-'))return party.click(cmd,$('#td-pair'))
  if(cmd==='manifest'){
   const b=main.querySelector('.td-ticket button')
   if(b){b.focus({preventScroll:true});main.querySelector('.td-pier').scrollIntoView({block:'center'})}
   return
  }
  if(cmd==='route-play')cmd='join'
  else if(cmd.startsWith('route-'))cmd='go-'+cmd.slice(6)
  if(cmd.startsWith('filter-')){
   filtered=cmd.slice(7);page=0
   for(const b of panel.querySelectorAll('.td-filters button'))b.setAttribute('aria-pressed',String(b.dataset.tide===cmd))
   rows();return
  }
  if(cmd==='next'||cmd==='prev'){page+=cmd==='next'?1:-1;rows();return}
  if(cmd.startsWith('choose-')){selected=+cmd.slice(7);rows(false);return}
  if(cmd.startsWith('pin-')){log.pin(+cmd.slice(4));if(tab==='chart')rows(false);else render();return}
  if(cmd==='surprise'){
   const n=radio.now(),marks=new Set(d.trail)
   let choice=1+seedOf(clockAt(n).dayKey+'/'+d.stops.join('/')+'/'+Math.floor(n/10000))%500
   for(let i=0;i<500&&(marks.has(choice)||choice===state.t);i++)choice=choice%500+1
   cmd='go-'+choice
  }
  if(cmd==='copy'){
   const u=new URL(location.href)
   u.hash='#night/'+code(state.t);u.search='?lang='+locale()
   if(!radio.available){footer(say('オンライン版からリンクを共有できます。','Copy a link from the online version.'));return}
   try{await navigator.clipboard.writeText(u.href);footer(say('同じ街に着くリンクをコピーしました。','Copied a link to this town.'))}
   catch{footer(u.href)}
   return
  }
  if(cmd==='import'){$('#td-file').click();return}
  if(cmd==='export'){
   const file=new Blob([JSON.stringify(log.capture())],{type:'application/json'})
   const link=document.createElement('a');link.download='Kazemachi-pass-'+clockAt(Date.now()).dayKey+'.json'
   link.href=URL.createObjectURL(file);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),8000)
   return
  }
  if(['inspect','store','retrieve','forget'].includes(cmd)){void cloud(cmd);return}
  if(['clock','online','notices','view','weather'].includes(cmd)){
   const id=({clock:'shared',notices:'announcements',view:'follow'})[cmd]||cmd
   log.preference(id,!o[id]);if(cmd==='online')radio.toggle(o.online)
   if(cmd==='clock')actionFor('retime')
   if(panel.open)render()
   cache=key='';return
  }
  if(panel.open)close()
  actionFor(cmd)
 }
 for(const host of [entry,watch,panel]){
  host.addEventListener('click',e=>{
   const b=e.target.closest('[data-tide]')
   if(!b||b.disabled)return
   e.stopPropagation();e.preventDefault();void click(b.dataset.tide)
  })
  for(const name of ['pointerdown','mousedown','touchstart','wheel'])host.addEventListener(name,e=>e.stopPropagation())
 }
 panel.addEventListener('cancel',e=>{e.preventDefault();close()})
 panel.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close()}})
 panel.addEventListener('keyup',e=>e.stopPropagation())
 watch.hidden=true
 function tick(now,entryVisible,hudVisible){
  if(watch.hidden===hudVisible)watch.hidden=!hudVisible
  if(performance.now()<at)return
  at=performance.now()+280
  const t=state.t??23
  if(entryVisible)redrawEntry(t,clockAt(now))
  if(hudVisible&&party.pending&&!panel.open&&!hasFocus()){
   party.seen();open('today')
   $('#td-pair button')?.focus({preventScroll:true})
  }
  if(hudVisible)watchFace(t,now)
  if(panel.open)refresh()
 }
 return {open,close,invite:party.invite,click,tick,dirty(){at=0;cache=key=''},get active(){return panel.open},hide(){watch.hidden=true}}
}
