import {conversation} from './quayside.mjs'
import {read,save} from './social.mjs'
import {games,goods,topic,makeGame} from './sky-games.mjs'
import {renderBoard,ticketArt,birdIcon,windCoin,colors} from './playboard.mjs'
import {travelBook,product,birdNames} from './air-log.mjs'
import {describeSite} from './airchart.mjs'
import {distanceLabel,jetIcon} from './sky-hud.mjs'
const $=id=>document.getElementById(id)
const selector=(key,val)=>'['+key+'="'+val+'"]'
const item=(key,n,label,cl='')=>'<button type="button" data-'+key+'="'+n+'" class="'+cl+'">'+label+'</button>'
const meta=(title,sub)=>'<div class="lifeHead"><h3>'+title+'</h3><p>'+sub+'</p></div>'
const count=a=>Object.keys(a).filter(x=>+x>=0).length
const vessel=['郵便機','飛行船','空中列車']
const activeJob=(b,site)=>b.job?goods[topic(b.job.from)]+'　→　'+describeSite(site(b.job.to)):''
const serviceStatus=s=>s.waiting?s.here?'先方で折り返し中':'こちらで停泊中':s.here?'あと'+s.eta+'秒で先方に到着':'あと'+s.eta+'秒で入港'
const credit=q=>'<span class="coinShow">'+windCoin+q+'</span>'
const pp=n=>n.toFixed(2)+' 秒'
const infoOf=id=>games[topic(id)][0]
const miniList=a=>a.map(([v,n])=>'<div><small>'+n+'</small><strong>'+v+'</strong></div>').join('')
const mailIcons=[ticketArt.wind,ticketArt.ballot,ticketArt.basket,ticketArt.beacon,ticketArt.shop,ticketArt.ballot,ticketArt.post,ticketArt.wind,ticketArt.gem,ticketArt.ship]
function stamp(id,site){
 const k=topic(id)
 return '<div class="postSeal" style="--ink:'+colors[k]+'">'+mailIcons[k]+'<b>'+site(id).code+'</b></div>'
}
export function skyLife({sound:score,metro,wait,wake,salute,depart,fly,circuit,stopRace,trail,walking,goMenu,field,current,airborne,touring,message,refresh}){
 const ledger=travelBook(read('airLog.v1',{}),v=>save('airLog.v1',v)),b=ledger.book
 const hud=$('walking')
 hud.insertAdjacentHTML('beforeend',`<dialog id="lifeMenu" aria-labelledby="lifeTitle">
  <div class="lifeMast"><div><small id="lifeLine"></small><h2 id="lifeTitle"></h2></div>
  <div class="lifeWallet" aria-label="コイン"><span></span></div>
  <button id="lifeClose" aria-label="閉じる"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"/></svg></button></div>
  <nav id="lifeSwitch" aria-label="街の案内">
   <button data-tab="play" aria-pressed="true">街の遊び</button>
   <button data-tab="shop">お店</button>
   <button data-tab="jobs">空の便・配達</button>
   <button data-tab="log">旅の記録</button>
  </nav>
  <div id="lifePaper"></div>
  <div id="lifeNote" role="status" hidden></div>
 </dialog>`)
 const main=$('lifeMenu'),body=$('lifePaper'),note=$('lifeNote')
 const site=id=>field().site(id)
 let tab='play',id=-1,page=0,g=null,here=null,busy=false,sound=null,lastClock=-1,counter=0
 const gamesByCity=new Map()
 const persist=()=>{refresh(b);$('lifeMenu').querySelector('.lifeWallet span').innerHTML=credit(b.coins)}
 function say(t){note.textContent=t;note.hidden=!t}
 let stopCaption=null
 function finishLine(){
  if(!stopCaption)return
  stopCaption();stopCaption=null;score.cancel()
 }
 function changeTab(t){
  finishLine()
  main.removeAttribute('data-person');salute(null)
  $('lifeLine').textContent=(id<0?'中央の港':here.code+' 地区')+(airborne()?'　／　飛行中':'　／　街の案内')
  $('lifeTitle').textContent=here.title
  tab=t
  for(const button of $('lifeSwitch').children){
   button.hidden=airborne()&&['play','shop'].includes(button.dataset.tab)
   button.setAttribute('aria-pressed',String(t===button.dataset.tab))
  }
  rebuild()
 }
 const stats=()=>'<div class="lifeStats">'+miniList([[count(b.games)+' / 500','遊んだ街'],[count(b.best)+' / 500','輪をくぐった街'],[b.delivered+' 件','配達完了']])+'</div>'
 function challenge(){
  const k=topic(id),done=b.best[id]
  return '<section class="skyEvent">'+jetIcon('wing')+'<div><small>空で遊ぶ</small><h3>風の輪くぐり</h3></div><p>'+(done?'自己記録　'+pp(done):'一人称で空を飛び、光る輪を順にくぐろう。')+'</p>'+item('life','race','飛んで挑戦　→','act')+'</section>'
 }
 function streetQuest(){
  const busy=walking(),seen=!!b.letters[id]
  return '<section class="groundEvent">'+ticketArt.post+'<div><small>歩いて遊ぶ</small><h3>風の落とし物</h3></div><p>'+(busy?'挑戦中。閉じると再開します。':'金色の道をたどって、手紙を5通拾おう。')+'</p>'+item('life','letters',busy?'挑戦を終了する':'歩いて挑戦　＋'+credit(seen?3:9),'soft')+'</section>'
 }
 function nextDoor(){
  const list=here.services.filter(n=>n>=0).sort((a,c)=>(!!b.games[a])-(!!b.games[c])||Number(topic(a)===topic(id))-Number(topic(c)===topic(id))||a-c)
  const target=site(list[0]??-1)
  return '<section class="nearEvent"><small>隣の街　·　'+distanceLabel(here.centre.distanceTo(target.centre))+'</small><h4>'+describeSite(target)+'</h4><p>'+infoOf(target.id)+'</p>'+
   (b.job?item('tab','jobs','荷物を確認する','soft'):item('send',target.id,'配達しながら飛ぶ','soft'))+'</section>'
 }
 function play(){
  if(!gamesByCity.has(id))gamesByCity.set(id,makeGame(id,b.games[id]||0))
  g=gamesByCity.get(id)
  const {s}=g,[name,details]=games[s.kind]
  const plus=b.games[id]?3:12
  body.innerHTML='<div class="lifePair"><section class="tileGame" data-kind="'+s.kind+'"><div class="gameCaption"><h3>'+name+'</h3><span id="prizeTag">'+(s.won?'達成！':'＋'+credit(plus))+'</span></div><p class="gameRule">'+details+'</p><div id="boardNow"></div><div id="gameTools"></div></section><div class="localExtras">'+challenge()+streetQuest()+nextDoor()+'</div></div>'
  updateBoard()
 }
 function updateBoard(focus=-1){
  const {s}=g,won=s.won
  const [n,total]=g.progress()
  $('boardNow').innerHTML=renderBoard(s)
  $('boardNow').querySelectorAll('button').forEach(e=>{e.disabled=won})
  if(won){
   $('prizeTag').innerHTML='達成！'
   $('gameTools').innerHTML='<strong class="gameSuccess">'+(s.prize?'成功！　＋'+credit(s.prize):'遊びを達成しました')+'</strong>'+item('life','another','もう一度','soft')
  }else{
   $('gameTools').innerHTML='<b>'+n+' / '+total+'</b>'+
    ([3,5].includes(s.kind)?item('life','listen',s.kind===3?'合図を見る':'試聴','soft'):'')+
    item('life','hint','ヒント','soft')+item('life','reset','やり直す','faint')
  }
  if(focus>=0&&!won&&main.matches(':focus-within')===false)$('boardNow').querySelector(selector('data-move',focus))?.focus({preventScroll:true})
  if(won)say('');else say(s.comment)
 }
 function shop(){
  const town=topic(id)
  body.innerHTML=meta('波止場のお店','街の遊びと配達で集めたコインを使えます。')+'<div class="shelf">'+['bird','gift','soda'].map(key=>{
   const {name,what,cost,item:index}=product(id,key),have=key==='bird'?b.birds.includes(town):key==='gift'?b.gifts.includes(id):b.boost>0
   const icon=key==='bird'?birdIcon(index):key==='gift'?stamp(id,site):ticketArt.soda
   const button=have?key==='bird'?b.bird===town?'休ませる':'一緒に行く':key==='gift'?'購入済み':b.boost+' 秒分あり':'買う　'+credit(cost)
   const disable=have?key!=='bird':b.coins<cost
   return '<section class="sale"><div class="productPic">'+icon+'</div><h4>'+name+'</h4><p>'+what+'</p><button type="button" class="act" data-buy="'+key+'" '+(disable?'disabled':'')+'>'+button+'</button></section>'
  }).join('')+'</div><div class="shopFoot"><span>'+(b.bird==null?'旅鳥を連れていません':'旅のお供　'+birdNames[b.bird])+'</span>'+item('tab','log','切手帳を見る　→','faint')+'</div>'
 }
 function consignment(){
  const j=b.job
  if(!j)return ''
  const can=j.at===current(),where=can?j.to:j.at
  return '<section class="parcel">'+ticketArt.post+'<div><small>'+(can?'配達中':'荷物は '+describeSite(site(j.at)))+'</small><h4>'+activeJob(b,site)+'</h4><p>到着で＋10 コイン。途中の街にも立ち寄れます。</p></div><div>'+(!airborne()&&where!==id?item('rail',where,'列車で運ぶ','soft'):'')+item('fly',where,can?'届けに飛ぶ':'荷物の所へ','act')+item('life','cancelJob','依頼を返す','faint')+'</div></section>'
 }
 function jobs(){
  const air=airborne()
  const flows=field().traffic.dashboard(id,field().time)
  const head=air?'飛行中　·　出発地の便':'空の時刻表'
  body.innerHTML=(touring()?'<div class="midair"><strong>風の輪くぐりに挑戦中</strong>'+item('life','stop','終了する','soft')+'</div>':'')+consignment()+meta(head,air?'配達の受付と搭乗は着地後にできます。':'定期便の動きを表示しています。臨時便は無料で、すぐ搭乗できます。')+
   '<div id="airLines">'+flows.map(t=>{
    const target=t.to,n=t.to.id
    const act=air?item('fly',n,'ここへ飛ぶ','act'):item('rail',n,'列車で行く','soft')+(b.job?'':item('job',n,'荷物を受ける','soft'))+item('ride',n,'臨時便に乗る','act')
    return '<section class="airLine" data-flight="'+t.id+'"><div class="airLaneIcon">'+jetIcon('wing')+'</div><div><small>'+vessel[t.mode]+'　'+String(t.id+1).padStart(3,'0')+'便　·　<span data-status>'+serviceStatus(t)+'</span></small><h4>'+describeSite(target)+'</h4><p>'+infoOf(n)+'　·　'+distanceLabel(here.centre.distanceTo(target.centre))+'</p></div><div class="serviceOptions">'+act+'</div></section>'
   }).join('')+'</div><div class="shopFoot"><span>'+(!air&&!b.job?'配達する品物　'+goods[topic(id)]+'　＋10 コイン':'途中で降りるには F か移動キー')+'</span>'+item('life','directions','全500地区から選ぶ　→','faint')+'</div>'
 }
 function log(){
  const start=page*20
  body.innerHTML=stats()+'<div class="logPanel"><h3>街の切手帳　<span>'+count(b.gifts)+' / 500</span></h3><div class="logBar">'+
  item('page',(page+24)%25,'‹ 前','soft')+'<b>'+site(start).code+' – '+site(start+19).code+'</b>'+item('page',(page+1)%25,'次 ›','soft')+'</div></div>'+
  '<div class="stampGrid">'+Array.from({length:20},(_,i)=>{
   const j=start+i,city=site(j),spent=b.gifts.includes(j),playing=b.games[j]
   return '<button data-pagecity="'+j+'" title="'+describeSite(city)+'" aria-label="'+describeSite(city)+(spent?' 切手あり':'')+(playing?' 達成済み':'')+'" class="'+(playing?'played ':'')+(b.visits.includes(j)?'seen':'')+'">'+(spent?stamp(j,site):'<span>'+city.code+'</span>')+'</button>'
  }).join('')+'</div>'+
  '<div id="chooseCity"><span>緑の点は遊びを達成した街。番号を選ぶと行き先を確認できます。</span></div>'+
  '<div class="logTotal">'+[['訪問',count(b.visits)+' 地区'],['手紙集め',count(b.letters)+' 地区'],['飛行距離',distanceLabel(b.metres)],['着陸',b.flights+' 回'],['搭乗',b.tickets+' 回'],['乗車',b.trains+' 回'],['徒歩で渡った橋',b.crossings+' 本']].map(([a,x])=>'<span>'+a+'　<b>'+x+'</b></span>').join('')+'</div>'+
  (b.birds.length?'<div class="birdList"><b>旅のお供</b>'+b.birds.map(n=>item('bird',n,birdIcon(n)+birdNames[n],n===b.bird?'soft':'faint')).join('')+'</div>':'')
 }
 function rebuild(){
  counter++;busy=false;lastClock=-1
  say('');persist()
  if(tab==='play')play()
  if(tab==='shop')shop()
  if(tab==='jobs')jobs()
  if(tab==='log')log()
  main.scrollTop=0
 }
 function open(t='play',person=null){
  if(main.open)return
  wait();id=current();here=site(id);page=Math.max(0,Math.floor(id/20))
  $('lifeLine').textContent=(id<0?'中央の港':here.code+' 地区')+(airborne()?'　／　飛行中':'　／　街の案内')
  $('lifeTitle').textContent=here.title
  if(person){
   tab='chat';counter++;busy=false;say('');persist()
   const line=conversation(person,here,site,b)
   main.setAttribute('data-person','');salute(person)
   $('lifeLine').textContent=here.title+'　／　'+line.job
   $('lifeTitle').textContent=line.name;body.innerHTML=line.body
   const greeting='hi'+((person.id+person.i+5)%5)
   const detail=body.querySelector('.talkBody p').textContent.split('　').slice(1).join(' ')
   const voice=(force=false)=>score.say(greeting,detail,force)
   body.querySelector('.talkActions').insertAdjacentHTML('afterbegin','<button id="sayAgain" class="soft">もう一度聞く</button>')
   const status=document.createElement('div')
   status.setAttribute('aria-live','polite');status.className='talkStatus'
   body.querySelector('.talkActions').before(status)
   const update=t=>{status.textContent=t;status.hidden=!t}
   stopCaption=score.onStatus(update)
   $('sayAgain').onclick=()=>voice(true)
   voice()
  }else changeTab(airborne()?'jobs':t)
  main.showModal();main.scrollTop=0
 }
 function close(again=true){
  if(!main.open)return
  finishLine()
  main.close();salute(null);main.removeAttribute('data-person');counter++;busy=false
  if(again)wake()
 }
 function ping(i){
  if(!window.AudioContext||!score.pref.enabled)return
  try{
   sound??=new AudioContext()
   if(sound.state==='suspended')sound.resume().catch(()=>{})
   const a=sound.currentTime,o=sound.createOscillator(),v=sound.createGain()
   o.type='sine';o.frequency.value=[391.995,440,493.883,587.33,659.26][i]
   v.gain.setValueAtTime(0,a);v.gain.linearRampToValueAtTime(.085,a+.019);v.gain.exponentialRampToValueAtTime(.0001,a+.49)
   o.connect(v);v.connect(sound.destination);o.start(a);o.stop(a+.52)
  }catch{}
 }
 function listen(){
  if(busy)return
  const {s}=g,k=s.kind
  busy=true;const ticket=++counter
  if(k===3){s.cursor=0;s.comment='';updateBoard();say('光る順番を覚えよう。')}
  const btn=body.querySelector('[data-life=listen]');btn.disabled=true
  let i=0
  const next=()=>{
   if(ticket!==counter||!main.open)return
   if(i>=s.pattern.length){busy=false;btn.disabled=false;if(k===3)say('今の順番で押してみよう。');return}
   const a=s.pattern[i],key=body.querySelector(selector('data-move',a)),hint=body.querySelector(selector('data-step',i))
   if(k===5)ping(a)
   key.classList.add('litNow');hint.classList.add('playing')
   if(k===3)hint.textContent=a+1
   i++
   setTimeout(()=>{
    key.classList.remove('litNow');hint.classList.remove('playing')
    if(k===3)hint.textContent='•'
    if(ticket===counter)setTimeout(next,135)
   },k===3?485:249)
  }
  next()
 }
 function pick(n,keyboard){
  if(busy||g.s.won)return
  if(g.s.kind===5)ping(n)
  g.press(n)
  if(g.s.won){
   g.s.prize=ledger.game(id);persist()
  }
  updateBoard(keyboard?n:-1)
 }
 function act(k){
  if(k==='bye'){close()}
  else if(k==='race'){close();circuit(id)}
  else if(k==='letters'){close();trail()}
  else if(k==='stop'){close();stopRace()}
  else if(k==='directions'){close(false);goMenu()}
  else if(k==='cancelJob'){ledger.abandon();rebuild();say('配達依頼を返しました。')}
  else if(k==='another'||k==='reset'){
   gamesByCity.set(id,makeGame(id,k==='reset'?g.s.round:g.s.round+1));rebuild()
  }else if(k==='hint'&&!busy&&!g.s.won){
   const n=g.hint()
   const ele=body.querySelector(selector('data-move',n))
   if(ele){
    ele.dataset.hint='true';say('次は縁が光っている所です。')
    ele.focus({preventScroll:true})
   }
  }else if(k==='listen')listen()
 }
 main.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(e.target===main){
   const v=main.getBoundingClientRect()
   if(e.clientX<v.left||e.clientX>v.right||e.clientY<v.top||e.clientY>v.bottom)close()
   return
  }
  if(!button||button.disabled)return
  if(button.id==='lifeClose')return close()
  const u=button.dataset
  if('rail'in u){close(false);metro(+u.rail);return}
  if('tab'in u){
   finishLine()
   if(tab==='chat'&&u.tab==='play'&&gamesByCity.get(id)?.s.won)gamesByCity.delete(id)
   return changeTab(u.tab)
  }
  if('move'in u)return pick(+u.move,e.detail===0)
  if('life'in u)return act(u.life)
  if('buy'in u){
   if(ledger.trade(id,u.buy)){
    rebuild();say(u.buy==='bird'?b.bird==null?'旅鳥はひと休み中です。':birdNames[b.bird]+' が仲間になりました。':u.buy==='soda'?'空で加速すると追い風が吹きます。':'旅の記録に切手を貼りました。')
   }
   return
  }
  if('bird'in u){b.bird=b.bird===+u.bird?null:+u.bird;ledger.commit();rebuild();return}
  if('job'in u||'send'in u){
   const n=+(u.job??u.send)
   if(airborne()||!ledger.contract(here,n))return
   persist()
   if('send'in u){close();fly(n);return}
   changeTab('jobs');say('荷物を預かりました。飛行、列車、橋のどれでも届けられます。')
   return
  }
  if('page'in u){page=+u.page;rebuild();return}
  if('pagecity'in u){
   const n=+u.pagecity
   $('chooseCity').innerHTML='<div><h4>'+describeSite(site(n))+'</h4><small>'+infoOf(n)+(b.games[n]?'　達成済み':'')+'</small></div>'+(n===id&&!airborne()?item('tab','play','ここで遊ぶ','act'):item('fly',n,'飛んで行く','act'))
   return
  }
  if('fly'in u){close();fly(+u.fly)}
  else if('ride'in u){close();depart(+u.ride)}
 })
 main.addEventListener('cancel',e=>{e.preventDefault();close()})
 function tick(time){
  if(!main.open||tab!=='jobs'||time-lastClock<.25&&time>=lastClock)return
  lastClock=time
  for(const v of field().traffic.dashboard(id,time)){
   const label=body.querySelector(selector('data-flight',v.id)+' [data-status]')
   if(label&&label.textContent!==serviceStatus(v))label.textContent=serviceStatus(v)
  }
 }
 function visit(id,leg=null){
  let value=0
  if(leg)value=ledger.touchdown(leg.from,id,leg.distance,leg.taxi,leg.via)
  else ledger.visit(id)
  persist();return value?'配達完了！　＋'+value+' コイン':''
 }
 function result(id,t){const info=ledger.race(id,t);persist();return info}
 return {open,close,tick,visit,ledger,book:b,result,reply(){if(tab==='chat')$('replyNow')?.click()},get visible(){return main.open}}
}
