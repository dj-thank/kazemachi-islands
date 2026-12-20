import {letters} from './letters.mjs'
import {QUAY,alias} from './post-office.mjs'
import {actionOf,RAIL,HALL,conductor,sameTrip} from './ensemble.mjs'
const $=s=>document.getElementById(s),el=s=>document.createElement(s)
export function read(k,def){try{return JSON.parse(localStorage.getItem('k500.fifty.'+k))??def}catch{return def}}
export function save(k,v){try{localStorage.setItem('k500.fifty.'+k,JSON.stringify(v))}catch{}}
export function social({districts,fmt,thumbs,residents,travel,receiveNote,notify,initial,changed,departed,parked=false,voice=()=>null,meet=()=>false,toPlace=()=>{},refreshVisitor=()=>{}}){
 const online=location.protocol.startsWith('http'),peers=new Map()
 let solo=read('soloMode',false)===true,local=null,heart=0,leaving=false,departure='',generation=0
 const myself={type:'presence',id:crypto.randomUUID?.()||Math.random().toString(36).slice(2),avatar:read('avatar',Math.floor(Math.random()*30)),name:alias(read('name',''))||'旅人'+Math.floor(1000+Math.random()*9000),d:initial,spot:0,part:null}
 if(!Number.isInteger(myself.avatar)||!residents[myself.avatar])myself.avatar=0
 let savedPlace=null
 let key='',scope='all',unread={room:0,all:0},channel,chain=Promise.resolve(),bubbles=new Map(),ready=!online
 let request=null,pending=0,lastPublished=''
 const pendingState=()=>{$('network').dataset.pending=String(pending)}
 function invalidate(){
 generation++;lastPublished='';pending=0;pendingState()
 request?.abort();request=null;chain=Promise.resolve()
 }
 pendingState()
 const status=()=>{
 $('soloTrip').textContent=solo?'みんなと遊ぶ':'ひとりで遊ぶ'
 $('soloTrip').setAttribute('aria-pressed',String(solo))
 $('soloInfo').textContent=solo?'位置や遊びを共有していません':'名前を押すと、その場所へすぐに移ります'
 $('alone').textContent=solo?'ひとりで探索中です。一人称では全500地区、旅券では50地区で遊べます。':'ほかの参加者が入ると、ここから合流できます。'
 $('chatHeading').textContent=myself.d===QUAY?'交流広場':'チャット'
 $('social').classList.toggle('soloPost',solo)
 for(let id of ['compose','meet','react','tabs','empty','log','sayList'])$(id).classList.toggle('offlineOnly',solo)
 $('network').textContent=(solo?'ひとりで探索':online?(ready?'サーバーに接続':'再接続中'):local?'同じブラウザー内':'ひとりで探索')+'　'+(peers.size+1)+'人';$('chat').ariaLabel='チャット';$('chat').querySelector('span').textContent='チャット '+(peers.size+1);$('countChat').hidden=!(unread.all+unread.room);$('countChat').textContent=unread.all+unread.room;$('all').textContent='全域'+(unread.all?' • '+unread.all:'');$('room').textContent=(myself.d===QUAY?'広場':'この地区')+(unread.room?' • '+unread.room:'')}
 function send(p){
 if(leaving)return false
 if(solo){if(p.type==='depart')accept(p);return p.type!=='message'}
 if(online){
 if(!ready){notify('接続中です。接続後に送信してください');return false}
 const k=key,epoch=generation,presence=p.type==='presence'
 const signature=presence?JSON.stringify([p.d,p.spot,p.avatar,p.name,p.part]):''
 if(presence&&signature===lastPublished)return true
 if(presence)lastPublished=signature
 const stale=()=>epoch!==generation||key!==k||!ready||solo
 pending++;pendingState()
 chain=chain.then(async()=>{
 if(stale())return
 request=new AbortController()
 // An old link may disappear while a presence update is in flight. It is
 // never replayed as an action. The next hello publishes the current state.
 const r=await fetch('send',{method:'POST',headers:{'Content-Type':'application/json'},signal:request.signal,body:JSON.stringify({...p,key:k})})
 if(p.type==='message'&&!r.ok&&!stale()&&(r.status===429||r.status===422)){
 const issue=await r.json().catch(()=>({reason:'busy'}));if(!stale())mail.rejected(issue);return
 }
 if(!r.ok)throw Error(r.status)
 }).catch(()=>{
 if(stale())return
 if(presence&&lastPublished===signature)lastPublished=''
 if(p.type==='depart'||presence&&p.part?.trip){departure='';if(sameTrip(myself.part,p.part)){myself.part=null;changed()}}
 notify('送信できませんでした。接続を確認してください')
 }).finally(()=>{
 if(epoch!==generation)return
 request=null;pending--;pendingState()
 })
 }else{local?.postMessage(p);if(p.type==='message'||p.type==='depart')accept(p)}
 return true
 }
 const profile=()=>{if(ready)send({...myself})}
 function portrait(n){let img=el('img');img.src=thumbs[residents[n].id];img.alt='';return img}
 const place=(d,short=false)=>d===QUAY?'交流広場':short?fmt(d):districts[d]?.name||''
 function jump(p){
  if(meet(p))return
  if(p.d===QUAY||myself.d===QUAY){if(myself.d!==p.d)toPlace(p.d,p.spot);return}
  if(districts[p.d])travel(districts[p.d],p.spot>=12&&p.d<50?0:p.spot===13?0:p.spot,0,true)
 }
 function task(p){
 if(p.d===QUAY)return '広場でお話し中'
 if(p.part?.trip)return (p.part.to===2?'花市場':'音楽堂')+(conductor(p)?'行きの募集':'行きに乗車')
 if(Number.isInteger(p.part?.flower))return ['ダリア','ひまわり','ベル'][p.part.flower]+'を飾る'
 if(p.part?.score)return p.spot===4?'桟橋で演奏中':'合奏中'
 if(p.part?.play)return '盤面に参加中'
 return p.spot===13?'全域を見学':p.spot===12?'空の旅':'散策中'
 }
 function list(){
 let box=$('people');box.replaceChildren()
 for(let p of peers.values()){
 let b=el('button'),name=el('span'),activity=el('small')
 name.textContent=p.name+' · '+place(p.d,true)+(myself.d===p.d&&p.d===QUAY?'':' へ');activity.textContent=task(p)
 b.append(portrait(p.avatar),name,activity);b.onclick=()=>jump(peers.get(p.id)||p);b.title=place(p.d)+'で合流　'+task(p);box.append(b)}
 $('alone').hidden=!!peers.size;status()
 }
 const mail=letters({read,save,voice,myself,bubbles,scope:()=>scope,portrait,notify,jump,status,send,place,who:()=>peers,refresh:refreshVisitor,
  available:()=>!leaving&&!solo&&!parked&&ready&&!!(local||channel),
  unread:s=>{unread[s]=Math.min(99,unread[s]+1)}})
 const history=mail.history
 function accept(p){
 if(!p||typeof p.id!=='string'||leaving||(solo&&p.type!=='depart'))return
 if(online&&p.type==='hello'){invalidate();myself.id=p.id;key=p.key;ready=true;profile();status();changed();return}
 if(p.type==='leave'){if(peers.delete(p.id)){mail.forget(p.id);bubbles.delete(p.id);list();changed();history(false)}return}
 if(p.type==='ping'){if(!online)profile();return}
 if(p.id.length>64||!p.id||p.id==='@guide'||!Number.isInteger(p.d)||(!districts[p.d]&&p.d!==QUAY)||!Number.isInteger(p.avatar)||!residents[p.avatar]||typeof p.name!=='string'||!Number.isInteger(p.spot)||p.spot<0||p.spot>13)return
 p={...p,name:alias(p.name),part:actionOf(p.d,p.part)}
 if(!p.name)return
 if(p.type==='depart'&&conductor(p)&&myself.d===RAIL&&sameTrip(myself.part,p.part)){
 const host=p.id===myself.id?myself:peers.get(p.id)
 if(!conductor(host)||!sameTrip(host.part,p.part))return
 const size=online&&!solo?p.size:1+[...peers.values()].filter(u=>sameTrip(u.part,p.part)).length
 myself.part=null;departure='';profile();changed();departed(p.part.to,size);return
 }
 if(p.type==='presence'&&p.id!==myself.id){
 let old=peers.get(p.id);peers.set(p.id,{...p,seen:Date.now()})
 const moved=!old||old.d!==p.d||old.name!==p.name||old.avatar!==p.avatar||old.spot!==p.spot
 if(moved||task(old)!==task(p))list()
 if(moved||JSON.stringify(old?.part)!==JSON.stringify(p.part))changed()
 }
 if(p.type==='message'&&typeof p.text==='string'){
  const author=p.id===myself.id?myself:peers.get(p.id)
  if(author&&author.d===p.d)mail.receive({...author,type:'message',scope:p.scope,text:p.text,source:p.source})
 }
 if(p.type==='note'&&myself.d!==QUAY&&!mail.muted(p.id)&&p.id!==myself.id&&p.d===myself.d&&Number.isInteger(p.note)&&p.note>=0&&p.note<5&&$('listen').checked&&!(myself.d===HALL&&myself.spot===4))receiveNote(p.note)
 }
 function disconnect(){
 invalidate();leaving=true;ready=false;key='';departure=''
 clearInterval(heart)
 if(local){local.postMessage({type:'leave',id:myself.id});local.close();local=null}
 if(channel){channel.close();channel=null}
 peers.clear();bubbles.clear();mail.disconnect()
 }
 function connect(){
 if(parked){leaving=true;ready=false;return}
 leaving=false;ready=solo||!online
 if(solo)return
 if(online){
 const wire=channel=new EventSource('events')
 wire.onmessage=e=>{if(channel===wire)accept(JSON.parse(e.data))}
 wire.onerror=()=>{
 if(channel!==wire)return
 invalidate();ready=false;key='';departure=''
 peers.clear();bubbles.clear();mail.disconnect();if(myself.d===RAIL)myself.part=null
 list();changed()
 }
 }else if(typeof BroadcastChannel!=='undefined'){
 const wire=local=new BroadcastChannel('kazemachi-one-v2')
 wire.onmessage=e=>{if(local===wire)accept(e.data)}
 local.postMessage({type:'ping',id:myself.id});profile()
 heart=setInterval(()=>{
 profile()
 for(let [id,p] of peers)if(Date.now()-p.seen>38000){
 peers.delete(id);bubbles.delete(id);mail.forget(id);list();changed();history(false)
 }
 },8000)
 }}
 function changeMode(){
 disconnect()
 solo=!solo;save('soloMode',solo)
 myself.id=crypto.randomUUID?.()||Math.random().toString(36).slice(2)
 // Leave a seat or performance. Puzzle gains and stamps on this device stay put.
 myself.part=null;mail.disconnect(true);unread={all:0,room:0}
 connect();list();history();changed(true)
 notify(solo?'ひとりの旅に切り替えました':'みんなの旅に戻りました')
 }
 $('soloTrip').onclick=changeMode
 addEventListener('pagehide',()=>{disconnect();if(myself.d===RAIL)myself.part=null})
 addEventListener('pageshow',e=>{if(e.persisted&&!parked){connect();list();changed()}})
 $('nickname').value=myself.name
 residents.forEach((p,i)=>$('avatar').add(new Option(p.name,i)));$('avatar').value=myself.avatar
 function preview(){$('face').replaceChildren(portrait(+$('avatar').value))}
 preview();$('avatar').onchange=preview
 $('profile').onsubmit=e=>{e.preventDefault();let n=alias($('nickname').value);if(!n){notify('名前を確認してください。リンクは使えません。');return}$('nickname').value=n;myself.name=n;myself.avatar=+$('avatar').value;save('name',n);save('avatar',myself.avatar);profile();changed();$('settings').open=false;notify('プロフィールを変更しました')}
 function switchTo(s){scope=s;unread[s]=0;for(let i of ['room','all'])$(i).classList.toggle('on',i===s);history()}
 for(let s of ['room','all'])$(s).onclick=()=>switchTo(s)
 $('listen').addEventListener('change',()=>changed())
 connect();list();history()
 return {myself,peers,bubbles,mail,
 dock(){
  if(savedPlace||!parked)return
  savedPlace={d:myself.d,spot:myself.spot,scope}
  myself.d=QUAY;myself.spot=0;myself.part=null;parked=false;unread.room=0
  connect();list();switchTo('room');changed()
 },
 undock(){
  if(!savedPlace)return
  parked=true;disconnect();myself.part=null
  myself.d=savedPlace.d;myself.spot=savedPlace.spot
  const oldScope=savedPlace.scope;savedPlace=null;unread.room=0
  switchTo(oldScope);list();changed()
 },
 park(){
 if(parked)return
 parked=true;disconnect();myself.part=null;list();changed(true)
 },
 land(){
 if(!parked)return
 parked=false;connect();list();history();changed()
 },
 stopReading:mail.stopReading,opened(){mail.opened();switchTo(scope)},move(d,spot){
 const moved=myself.d!==d.id||myself.spot!==spot
 if(myself.d!==d.id){unread.room=0;myself.part=null;bubbles.clear()}
 myself.d=d.id;myself.spot=spot;if(moved){profile();history()}
 },note(note){if(ready)send({...myself,type:'note',note})},
 get connected(){return ready},get solo(){return solo},task,
 // Relay the last agreed board only for an actual player, not a spectator.
 // The author and logical clock stay intact. Receiving the same revision never
 // generates another broadcast, so a later visitor can recover after a departure.
 hold(part){
 const v=actionOf(myself.d,part)
 if(!v?.run||!myself.part?.run)return
 myself.part=v;profile()
 },
 players(){return [myself,...peers.values()]},
 setPart(part){
 const value=actionOf(myself.d,part)
 if(!sameTrip(myself.part,value))departure=''
 myself.part=value;profile();changed()
 },
 depart(){
 if(!conductor(myself)||departure===myself.part.trip)return false
 departure=myself.part.trip
 const sent=send({...myself,type:'depart'})
 if(!sent)departure=''
 return sent
 }}
}
