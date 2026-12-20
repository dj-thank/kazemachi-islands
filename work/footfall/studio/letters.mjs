import {rehearsal} from './rehearsal.mjs'
import {gate,QUAY,languages,cleanLine} from './post-office.mjs'
import {labels,phrases,phraseText,sourceOf,invitation} from './phrasebook.mjs'
const $=id=>document.getElementById(id)
const make=(tag,text='',cls='')=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
const button=(text,f,cls)=>{const b=make('button',text,cls);b.type='button';b.onclick=f;return b}
const quote=(text,n)=>{const a=Array.from(text);return a.length>n?a.slice(0,n-1).join('')+'…':text}
const choose=(id,prefix,selected)=>{
 const node=$(id)
 if(prefix)node.add(new Option(prefix[1],prefix[0]))
 for(let k of languages)node.add(new Option(labels[k],k))
 node.value=selected;return node
}
const reasons={
 empty:'文字を入力してください',length:'200文字以内で書いてください',
 link:'リンクは送れません。街に招くには「待ち合わせ」を使えます。',
 noise:'同じ文字が続いています。短くまとめてみてください。',
 duplicate:'同じ内容は少し待って送ってください。',
 busy:'送信が続いています。少し間をあけてください。'
}
const defaultLang=v=>languages.includes(v)?v:'ja'
export function letters({read,save,voice=()=>null,myself,bubbles,scope,portrait,notify,jump,status,send,place,available,unread,who,refresh}){
 const input=$('message'),log=$('log'),box=$('postOptions'),outgoing=gate(),incoming=gate()
 const lang=choose('readLang',['off','原文のみ'],read('receiveLanguage')==='off'?'off':defaultLang(read('receiveLanguage')))
 const writing=read('sendLanguage')
 const source=choose('writeLang',['auto','自動判別'],languages.includes(writing)?writing:'auto')
 const from=choose('machineFrom',null,lang.value==='en'?'ja':'en')
 let messages=[],silenced=new Map(),stamp=0,notes=[],statusTimer=0
 const only=$('phrasesOnly'),quiet=$('quietPost')
 only.checked=read('phrasesOnly',false)===true;quiet.checked=read('quietPost',false)===true
 const engine=$('machineEnable'),detail=$('machineInfo')
 const models=new Map(),loading=new Map(),latest=new Map()
 const demo=rehearsal({output:lang,origin:from,models,explain:reasons})
 let pairVersion=0,blockedOut=0,blockedIn=0
 const rejectedCount=()=>{
  const row=$('filterCount')
  row.hidden=!blockedIn&&!blockedOut
  if(!row.hidden)row.textContent='今回止めた投稿　送る時に'+blockedOut+'件、受け取る時に'+blockedIn+'件'
 }
 const target=()=>languages.includes(lang.value)?lang.value:'ja'
 const keyOf=(origin,goal=target())=>origin+'-'+goal
 const offline=m=>phraseText(m.text,target())
 const self=m=>m.owner===true
 const hidden=m=>!self(m)&&(silenced.has(m.id)||only.checked&&!offline(m))
 const display=m=>{
  const rec=lang.value==='off'||self(m)?null:offline(m)
  const nat=keyOf(m.source),native=lang.value!=='off'&&!self(m)&&models.has(nat)&&m.results?.get(nat)
  if(rec&&rec.src!==target()&&m.text!==rec.text)return {value:rec.text,method:'phrase'}
  if(native&&native!==m.text)return {value:native,method:'local'}
  return {value:m.text,method:'original'}
 }
 function note(text,linger=5000){
  const e=$('postStatus');e.textContent=text;e.hidden=false
  clearTimeout(statusTimer)
  statusTimer=setTimeout(()=>{e.hidden=true},linger)
 }
 function rejected(result){
  if(result.reason!=='empty'&&result.reason!=='length'){blockedOut++;rejectedCount()}
  note((reasons[result.reason]||'送信できませんでした。')+(result.wait?' 約'+result.wait+'秒後に送れます。':''))
 }
 function updateBubbles(){
  bubbles.clear()
  const now=Date.now()
  if(!quiet.checked)for(const m of messages.slice(-64)){
   if(m.d!==myself.d||hidden(m)||m.expires<now)continue
   const body=display(m)
   bubbles.set(m.id,{text:quote(body.value,38),expires:m.expires,method:body.method})
  }
  refresh()
 }
 function options(open,origin){
  if(open)$('settings').open=false
  box.hidden=!open
  $('chatOptions').setAttribute('aria-expanded',String(open))
  $('social').classList.toggle('editingPost',open)
  if(open&&languages.includes(origin))from.value=origin
  if(!open){demo.reset(true);$('testPane').open=false}
  if(open)$('sayList').hidden=true
  $('social').scrollTop=0
  statusForPair()
 }
 function statusForPair(){
  const pair=keyOf(from.value),supported=typeof globalThis.Translator?.create==='function'
  const same=from.value===target(),off=lang.value==='off',pending=loading.has(pair),active=models.has(pair)
  $('machineTo').textContent='→ '+(off?'原文':labels[target()])
  engine.textContent=pending?'準備中':active?'停止':'有効にする'
  engine.disabled=off||same||pending||!supported
  detail.textContent=off?'まず読みたい言語を選んでください。':same?'翻訳元に別の言語を選んでください。':!supported?'このブラウザでは定型会話と原文を使えます。':
   pending?'言語データを準備中 '+(loading.get(pair)||''):active?'端末で翻訳中です。メッセージの本文は翻訳サービスへ送りません。':latest.get(pair)||'有効にした言語の文章をこの画面内で翻訳します。'
 }
 function translate(m){
  if(self(m)||hidden(m)||lang.value==='off'||!m.source||m.source===target()||offline(m))return
  const pair=keyOf(m.source),device=models.get(pair)
  if(!device||m.results.has(pair)||m.jobs.has(pair))return
  const seq=stamp
  m.jobs.add(pair)
  // Queue only text that has passed local filters. Rejoining, muting and
  // changing the output language can all happen before an answer arrives.
  device.chain=device.chain.then(async()=>{
   if(seq!==stamp||!messages.includes(m)||hidden(m)||models.get(pair)!==device||pair!==keyOf(m.source)||lang.value==='off')return
   const result=cleanLine(await device.instance.translate(m.text),560)
   if(seq!==stamp||!messages.includes(m)||hidden(m)||models.get(pair)!==device||!result)return
   m.results.set(pair,result)
   if(pair===keyOf(m.source)&&lang.value!=='off'){updateBubbles();history(false)}
  }).catch(()=>{if(seq===stamp&&pair===keyOf(m.source)&&models.get(pair)===device)note('この文は訳せなかったため、原文で表示しました。')}).finally(()=>m.jobs.delete(pair))
 }
 engine.onclick=async()=>{
  if(engine.disabled)return
  demo.reset()
  const origin=from.value,goal=target(),pair=keyOf(origin,goal)
  if(models.has(pair)){
   models.get(pair).instance.destroy();models.delete(pair)
   for(const m of messages)m.results.delete(pair)
   statusForPair();history(false);updateBubbles();return
  }
  if(models.size+loading.size>=3){detail.textContent='使っていない翻訳を一つ停止してから追加できます。';return}
  const version=pairVersion
  delete detail.dataset.error
  loading.set(pair,'');latest.delete(pair);statusForPair()
  try{
   // create() runs within the button activation, never upon message receipt.
   const instance=await globalThis.Translator.create({sourceLanguage:origin,targetLanguage:goal,monitor(m){
    m.addEventListener('downloadprogress',ev=>{
     if(version!==pairVersion||!loading.has(pair))return
     loading.set(pair,Math.round(ev.loaded*100)+'%');statusForPair()
    })
   }})
   if(version!==pairVersion){instance.destroy();return}
   models.set(pair,{instance,chain:Promise.resolve()})
   for(const m of messages.slice(-60))translate(m)
  }catch(e){
   if(version===pairVersion){
    detail.dataset.error=e?.name||'Failed'
    const why=e?.name==='NotAllowedError'?'この画面を手前にして、もう一度押してください。':
     e?.name==='NotSupportedError'?'この環境では、この言語の組み合わせを使えません。':
     '言語データを準備できませんでした。通信環境と空き容量を確認して、もう一度お試しください。'
    latest.set(pair,why+' 定型会話と原文は引き続き使えます。')
   }
  }
  finally{if(version===pairVersion){loading.delete(pair);statusForPair();history(false)}}
 }
 function showMuted(){
  const list=$('silenced');list.replaceChildren()
  for(const [id,name] of silenced){
   const row=make('div',null,'splitLang')
   row.append(make('span',name),button('ミュート解除',()=>mute(id,name,false)))
   list.append(row)
  }
 }
 function mute(id,name,on=true){
  if(on){silenced.set(id,name);bubbles.delete(id)}
  else {silenced.delete(id);for(const m of messages.slice(-60))if(m.id===id)translate(m)}
  showMuted();updateBubbles();history(false)
  for(const peer of who().values())if(peer.id===id)peer.quiet=on
  note(name+(on?' の発言をミュートしました。':' のミュートを解除しました。'))
 }
 function clearPeer(id){
  incoming.forget(id)
  if(!silenced.has(id))return
  messages=messages.filter(m=>m.id!==id)
  silenced.delete(id);showMuted()
 }
 function wordButtons(){
  const shortcuts=$('react'),all=$('sayList')
  shortcuts.replaceChildren();all.replaceChildren()
  const field=source.value==='auto'?target():source.value
  for(const i of [0,1,2]){
   const text=phrases[i][field]
   shortcuts.append(button(text,()=>say(text),'quickSay'))
  }
  shortcuts.append(button('＋',()=>{all.hidden=!all.hidden;if(!all.hidden)all.scrollTop=0},'moreWords'))
  shortcuts.lastChild.title='すべての定型文';shortcuts.lastChild.ariaLabel='すべての定型文'
  all.append(button('♪',()=>{say('♪');all.hidden=true}))
  for(const a of phrases){
   const text=a[field]
   const b=button(text,()=>{if(say(text))all.hidden=true})
   if(field!==target())b.append(make('small',a[target()]))
   all.append(b)
  }
 }
 // Reading is requested for a single, already filtered Japanese line.
 // No incoming message starts the CPU or audio player on its own.
 let reading=null
 function stopReading(silence=true){
  if(!reading)return
  const r=reading;reading=null
  r.off();r.btn.textContent=r.label
  if(silence)r.audio.cancel()
 }
 function readOption(body,m,words){
  const audio=voice()
  if(!audio||words.lang!=='ja')return
  const value=words.textContent.normalize('NFKC').trim()
  const line=value.slice(0,120).replace(/[\uD800-\uDBFF]$/u,'')
  if(!line)return
  const label=value.length>120?'冒頭を聞く':'声で聞く'
  const btn=button(label,()=>{
   const same=reading?.m===m
   stopReading()
   if(same||hidden(m)||!messages.includes(m)||audio!==voice())return
   const r={audio,m,label,btn,started:false,value}
   r.off=audio.onStatus(status=>{
    if(r!==reading)return
    if(!status){if(r.started)stopReading(false);return}
    r.started=true
    if(status.includes('合成しています'))r.btn.textContent='合成を中止'
    else if(status.includes('再生中'))r.btn.textContent='再生を止める'
    else{note(status);stopReading(false)}
   })
   reading=r
   audio.read(line,Math.max(0,Number(m.avatar)||0)%5)
  },'readPost')
  btn.title=value.length>120?'先頭の120文字をこのPCで読み上げます':'Irodori TTS でこの文を読み上げます'
  if(reading?.m===m){
   if(reading.value!==value)stopReading()
   else{btn.textContent=reading.btn.textContent;reading.btn=btn}
  }
  body.append(btn)
 }
 function history(scroll=true){
  const bottom=log.scrollHeight-log.clientHeight-log.scrollTop<35,top=log.scrollTop
  const recent=messages.filter(m=>!hidden(m)&&m.scope===scope()&&(m.scope==='all'||m.d===myself.d)).slice(-60)
  const fragment=document.createDocumentFragment()
  if(reading&&(!recent.includes(reading.m)||!voice()))stopReading()
  for(const m of recent){
   const {value,method}=display(m),isMe=self(m)
   const row=make('div',null,isMe?'me':'them')
   const by=make('header',null,'senderRow')
   const meta=button('',()=>jump(m),'postPerson')
   meta.append(portrait(m.avatar),make('bdi',m.name),make('time',place(m.d,true)+' · '+new Date(m.time).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'})))
   meta.title=place(m.d)+'で合流';by.append(meta)
   if(!isMe&&who().has(m.id)){
    const muteButton=button('ミュート',()=>mute(m.id,m.name),'hush')
    muteButton.ariaLabel=m.name+'をミュート';by.append(muteButton)
   }
   const body=make('div',null,'postBody')
   const words=make('bdi',value,'postText')
   words.lang=method==='original'?m.source||'':target();body.append(words)
   row.dataset.method=method;row.append(by,body)
   if(method!=='original'){
    const raw=make('bdi',m.text,'rawPost');raw.hidden=!m.expanded;raw.lang=m.source
    const label=method==='phrase'?'定型訳':'端末訳'
    const toggle=button(label+' · '+(m.expanded?'原文を隠す':'原文を見る'),()=>{
     m.expanded=!m.expanded;raw.hidden=!m.expanded
     toggle.textContent=label+' · '+(m.expanded?'原文を隠す':'原文を見る')
     toggle.setAttribute('aria-expanded',String(!!m.expanded))
     if(m.expanded)raw.scrollIntoView({block:'nearest'})
    },'seeRaw')
    toggle.setAttribute('aria-expanded',String(!!m.expanded))
    body.append(toggle,raw)
   }else if(!isMe&&lang.value!=='off'&&m.source&&m.source!==target()&&!offline(m)){
    const item=button(models.has(keyOf(m.source))?(m.jobs.has(keyOf(m.source))?'翻訳中…':'原文'):'原文 · '+labels[m.source]+' から訳す',()=>options(true,m.source),'translatePair')
    body.append(item)
   }
   if(m.d!==myself.d&&phraseText(m.text,'ja')?.text===invitation(m.d)){
    body.append(button(place(m.d)+'で合流',()=>jump(m),'joinPlace'))
   }
   readOption(body,m,words)
   fragment.append(row)
  }
  log.replaceChildren(fragment)
  $('empty').hidden=!!recent.length
  $('empty').textContent=only.checked?'定型文を待っています':myself.d===QUAY?'短いあいさつから、話してみよう。':'まだメッセージはありません'
  if(scroll||bottom)log.scrollTop=log.scrollHeight;else log.scrollTop=top
  status()
 }
 function say(raw){
  if(!available()){note('まだ接続していません。参加後に送れます。');return false}
  const result=outgoing.take('me',raw,performance.now())
  if(!result.ok){rejected(result);return false}
  const text=result.text
  $('postStatus').hidden=true
  return send({...myself,type:'message',scope:scope(),text,source:sourceOf(text,source.value),time:Date.now()})
 }
 function receive(p){
  if(p.scope!=='all'&&!(p.scope==='room'&&p.d===myself.d))return
  const owner=p.id===myself.id
  if(!owner&&(!who().has(p.id)||silenced.has(p.id)))return
  const now=Date.now()
  const result=incoming.take(p.id,p.text,performance.now())
  if(!result.ok){if(!owner){blockedIn++;rejectedCount()}return}
  const m={...p,text:result.text,owner,results:new Map(),jobs:new Set(),expanded:false,time:now,expires:now+8500}
  m.source=sourceOf(m.text,p.source)
  if(hidden(m))return
  messages.push(m);if(messages.length>260)messages.shift()
  translate(m)
  if(!owner&&($('social').hidden||scope()!==m.scope)){
   unread(m.scope)
   notes=notes.filter(n=>now-n<5600)
   if(!quiet.checked&&notes.length<3){notify(p.name+'　'+quote(display(m).value,34));notes.push(now)}
  }
  updateBubbles();history(owner)
 }
 $('chatOptions').onclick=()=>options(box.hidden)
 $('optionsDone').onclick=()=>options(false)
 $('settings').addEventListener('toggle',()=>{if($('settings').open)options(false)})
 from.onchange=()=>{demo.reset();statusForPair()}
 source.onchange=()=>{save('sendLanguage',source.value);wordButtons()}
 lang.onchange=()=>{
  demo.reset();save('receiveLanguage',lang.value)
  if(from.value===target())from.value=target()==='ja'?'en':'ja'
  statusForPair();wordButtons()
  for(const m of messages.slice(-60))translate(m)
  history(false);updateBubbles()
 }
 only.onchange=()=>{save('phrasesOnly',only.checked);if(!only.checked)for(const m of messages.slice(-60))translate(m);history(false);updateBubbles()}
 quiet.onchange=()=>{save('quietPost',quiet.checked);updateBubbles()}
 $('compose').onsubmit=e=>{e.preventDefault();if(say(input.value.trim()))input.value=''}
 input.addEventListener('keydown',e=>{if(e.isComposing&&e.key==='Enter')e.stopPropagation()})
 $('meet').onclick=()=>say(invitation(myself.d,source.value==='auto'?target():source.value))
 wordButtons();statusForPair()
 return {history,receive,say,stopReading,rejected,note,muted:id=>silenced.has(id),get quiet(){return quiet.checked},
  language:()=>lang.value,
  opened(){options(false);$('sayList').hidden=true},
  forget:clearPeer,
  disconnect(clear=false){
   stopReading();demo.reset(true);blockedOut=blockedIn=0;rejectedCount()
   stamp++;messages=messages.filter(m=>!silenced.has(m.id));silenced.clear();incoming.clear();bubbles.clear();showMuted()
   $('sayList').hidden=true;$('postStatus').hidden=true
   if(clear){
    messages=[];log.replaceChildren();input.value='';pairVersion++
    for(const x of models.values())x.instance.destroy()
    models.clear();loading.clear();latest.clear();statusForPair()
   }
  }
 }
}
