// SPDX-License-Identifier: MIT
import {cleanNote,cooldown,echoWindow} from './tide/note.mjs'
import {nameEditor,visitorLabel} from './traveller-list.mjs'
import {say as tr} from './language.mjs'
const muted=new Set()
export function chitChat({t,content,radio,el,call,browse}){
 const offline=location.protocol==='file:',local=offline&&typeof BroadcastChannel!=='undefined'
 const ch=local?new BroadcastChannel('kazemachi.notes.'+t):null
 const mine=crypto.randomUUID().replaceAll('-','').slice(0,12)
 const header=el('div','lane-title'),summary=el('b'),count=el('small')
 header.append(summary,count)
 const log=el('section','town-chat'),status=el('div','lane-memo'),form=el('form','talk-line')
 log.setAttribute('role','log');status.setAttribute('aria-live','polite')
 const field=el('input','lane-search')
 field.maxLength=72;field.placeholder=tr('ここにひとこと','Say hello');field.ariaLabel=field.placeholder
 field.autocomplete='off'
 const button=call('post-note',tr('送信','Send'),()=>{},'lane-main');button.type='submit'
 form.append(field,button)
 const expl=el('small','',tr('同じ街の人に公開。1人1件、2分間表示。個人情報や連絡先は書かないでね。','Visible in town for 2 minutes. One per person. Keep personal details private.'))
 const syncName=nameEditor({content,radio,el,call,local,mine,browse})
 content.append(header,log,form,status,expl)
 let closed=false,own=mine,until=0,pending=false,echo='',lastSent=0,limited=false
 field.addEventListener('input',()=>{if(!pending)status.dataset.busy='0'})
 const lines=new Map()
 function draw(){
  if(closed)return
  const now=local?Date.now():radio.now()
  for(const [k,m] of lines)if(m.at<=now-120000||muted.has(k))lines.delete(k)
  const data=[...lines.values()].sort((a,b)=>b.at-a.at).slice(0,12)
  const key=JSON.stringify([data,own,radio.state.nick])
  if(key===last)return
  last=key;log.replaceChildren()
  if(!data.length)log.append(el('p','',tr('まだ静かです。最初のひとことをどうぞ。','No notes yet. Be the first!')))
  for(const a of data){
   const box=el('div','talk-box')
   box.append(el('strong','',own===a.sender?(radio.state.nick||tr('あなた','You')):visitorLabel(a.nick,a.sender)),el('span','',a.text))
   if(a.sender!==own)box.append(call('mute-'+a.sender,tr('隠す','Mute'),()=>{muted.add(a.sender);if(muted.size>500)muted.delete(muted.values().next().value);draw()}))
   log.append(box)
  }
 }
 let last=''
 function receive(a){
  if(a&&/^[a-f0-9]{12}$/.test(a.sender)&&typeof a.text==='string'&&a.text.length<=144&&Number.isSafeInteger(a.at)){
   if((lines.get(a.sender)?.at||0)<a.at)lines.set(a.sender,a)
   if(lines.size>48)lines.delete(lines.keys().next().value)
  }
 }
 if(ch)ch.onmessage=e=>{receive(e.data);draw()}
 function tick(){
  if(closed)return
  syncName()
  const s=radio.state,ready=local||radio.enabled&&s.town===t&&s.hasNotes&&['linked','live'].includes(s.status)
  summary.textContent=local?tr('このブラウザの別タブ限定','Other tabs here only'):tr('この街のチャット','Town chat')
  count.textContent=local?'':tr('この街 ','Here ')+s.here+tr('人　全体 ',' · Online ')+s.world
  button.disabled=pending||!ready||Date.now()<until
  if(!ready)status.textContent=radio.enabled?tr('この街に接続中…','Connecting…'):tr('オンラインを有効にしてください。','Go online to chat.')
  else if(status.dataset.busy!=='1')status.textContent=Date.now()<until?(limited?tr('連投を防ぐため、あと ','Please wait '):tr('送信しました。次の送信まで ','Sent. Wait '))+Math.ceil((until-Date.now())/1000)+'s':tr('72文字まで。最後の12人分が見えます。','Up to 72 characters. Latest 12 visitors.')
  draw()
 }
 const stop=offline?null:radio.subscribe(t,(list,sender)=>{
  if(closed)return
  own=sender
  lines.clear()
  for(const item of list)receive(item)
  tick()
 })
 form.addEventListener('submit',async e=>{
  e.preventDefault()
  if(button.disabled||pending||closed)return
  const clean=cleanNote(field.value)
  status.dataset.busy='1'
  if(!clean){
   status.textContent=tr('リンク・連絡先や文字の繰り返しを避けてね。','Avoid links, contact details and repeated characters.');return
  }
  if(clean.key===echo&&Date.now()-lastSent<echoWindow){
   status.textContent=tr('同じ文は45秒あけてね。別の文は送れます。','Wait 45 seconds before repeating a note. You can send a different one.');return
  }
  const body=clean.text
  pending=true;button.disabled=true
  try{
   const item=local?{sender:mine,at:Date.now(),text:body,nick:radio.state.nick}:await radio.sendNote(t,body)
   if(closed)return
   ch?.postMessage(item);own=item.sender;receive(item)
   echo=clean.key;lastSent=Date.now();limited=false
   field.value='';status.dataset.busy='0';until=lastSent+cooldown
  }catch(error){
   if(error.status===429){
    limited=true;until=Date.now()+Math.min(echoWindow,Math.max(1000,error.delay||cooldown));status.dataset.busy='0'
   }else status.textContent=tr('届いたか確認できません。送信前に会話を確認してね。','Delivery unconfirmed. Check the chat before resending.')
  }
  finally{pending=false;tick()}
 })
 tick()
 const timer=setInterval(tick,900)
 return ()=>{closed=true;clearInterval(timer);ch?.close();stop?.()}
}
