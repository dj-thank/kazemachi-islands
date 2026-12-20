// This panel only ships in the opt-in PC build. Its sole endpoint is the
// game process on loopback. The browser never asks for a microphone.
import {say,htmlText as esc} from './language.mjs'
import {icon} from './symbols.mjs'
export function localReading(player,sound,deck){
 let current=null
 const button=()=>player.querySelector('[data-yo=air-say]')
 const possible=()=>sound.health==='ready'&&sound.residents===true&&location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname)
 function refresh(){
  const b=button()
  if(b)b.hidden=!possible()
 }
 function cancel(){
  const c=current
  if(!c)return
  c.task?.abort()
  if(c.timer)clearInterval(c.timer)
  c.task=null
  if(c.voice){
   const {node,gain,bus}=c.voice,now=bus.ctx.currentTime
   gain.gain.cancelScheduledValues(now);gain.gain.setTargetAtTime(0,now,.013)
   try{node.stop(now+.08)}catch{}
   c.voice=null
  }
 }
 function close(stay=false){
  const c=current
  if(!c)return
  cancel();current=null;c.dialog.close();c.dialog.remove()
  if(!stay){deck.pause(c.wasPaused);button()?.focus({preventScroll:true})}
 }
 function sync(){
  if(!current?.voice)return 0
  const {node,bus,start}=current.voice
  const n=(bus.ctx.currentTime-start)*node.buffer.sampleRate
  if(n<0)return 0
  const a=node.buffer.getChannelData(0),half=node.buffer.sampleRate*.027
  let count=0,amp=0
  for(let p=Math.max(0,Math.trunc(n-half));p<Math.min(a.length,n+half);p+=8){amp+=Math.abs(a[p]);count++}
  return Math.min(1,Math.pow(5*amp/Math.max(1,count),.58))
 }
 async function generate(){
  const c=current,source=c.text.value.trim()
  if(!source){c.text.focus();return}
  if(c.voice||c.task)return
  if(!sound.pref.enabled||!sound.pref.speech){
   c.result.textContent=say('消音を解除し、声の音量を上げてください。','Enable sound and raise the voice volume.');return
  }
  if(!possible())return
  sound.unlock()
  const bus=sound.festivalMixer?.()
  if(!bus){c.result.textContent=say('音声が使えません。','Audio is unavailable.');return}
  const controller=c.task=new AbortController()
  const timer=setTimeout(()=>controller.abort(),173000),since=performance.now()
  c.submit.disabled=true;c.text.readOnly=true
  const update=()=>{c.result.textContent=say('このPCで声を作っています　','Speaking on this PC　')+Math.floor((performance.now()-since)/1000)+' s'}
  update();c.timer=setInterval(update,1000)
  try{
   const res=await fetch('/voice',{method:'POST',credentials:'omit',mode:'same-origin',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:source,voice:100+c.n}),signal:controller.signal})
   if(!res.ok)throw Error('local-voice-'+res.status)
   const track=await bus.ctx.decodeAudioData(await res.arrayBuffer())
   if(current!==c||controller.signal.aborted)return
   if(c.timer)clearInterval(c.timer)
   const node=bus.ctx.createBufferSource(),gain=bus.ctx.createGain(),start=bus.ctx.currentTime+.04
   node.buffer=track;node.connect(gain);gain.connect(bus.talk)
   gain.gain.value=.87
   c.voice={node,gain,bus,start};c.result.textContent=say('読み上げ中','Playing')
   node.onended=()=>{
    node.disconnect();gain.disconnect()
    if(current===c&&c.voice?.node===node){
     c.voice=null
     c.result.textContent=say('もう一度聴けます。','Ready to play again.')
     c.submit.disabled=false;c.text.readOnly=false
    }
   }
   node.start(start)
  }catch{
   if(current===c)c.result.textContent=say('読み上げられませんでした。短い一文でお試しください。','Could not read this line. Try a shorter sentence.')
  }finally{
   if(c.timer)clearInterval(c.timer)
   clearTimeout(timer)
   if(current===c){
    c.task=null
    if(!c.voice){c.submit.disabled=false;c.text.readOnly=false}
   }
  }
 }
 function open(n,name){
  if(!possible()||current)return
  const dialog=document.createElement('dialog')
  dialog.className='ap-reading'
  dialog.setAttribute('aria-label',say('ひとこと読んでもらう','Ask for a line'))
  dialog.innerHTML=`<header><b>${esc(name)}</b><button type="button" data-yo="air-reading-close" aria-label="${say('閉じる','Close')}">${icon('close',17)}</button></header>
  <label>${say('読んでほしいひとこと','Write a line in Japanese')}<textarea lang="ja" rows="3" maxlength="84" spellcheck="false" autocomplete="off">また、この街で会おうね。</textarea></label>
  <small>${say('架空の住民の声で合成します。入力文はこのPC内だけで処理し、保存しません。','Irodori reads the line in this fictional voice. The text stays on this PC and is never saved to disk.')}</small>
  <footer><span role="status">Irodori TTS　·　CPU</span><button type="button" data-yo="air-reading-play">${icon('sound',17)}${say('読んでもらう','Read aloud')}</button></footer>`
  player.querySelector('.ap-live').append(dialog)
  current={n,dialog,text:dialog.querySelector('textarea'),result:dialog.querySelector('footer span'),submit:dialog.querySelector('footer button'),wasPaused:deck.paused}
  dialog.oncancel=e=>{e.preventDefault();close()}
  dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}})
  deck.pause(true);dialog.showModal();current.text.focus();current.text.select()
 }
 function key(e){
  if(!current)return false
  if(e.key==='Escape'&&!e.isComposing){e.preventDefault();close()}
  if(e.key==='Enter'&&!e.isComposing&&(e.metaKey||e.ctrlKey)){e.preventDefault();generate()}
  return true
 }
 return {sync,close,key,refresh,open,generate,get active(){return !!current}}
}
