import {icon} from './symbols.mjs'
import {english,say,place,hhmm,htmlText as esc} from './language.mjs'
import {letters,radio,number,rituals} from './air-tracks.mjs'
import {enTown} from './postmarks.mjs'

const glyphs={
 prev:'M15.5 5 8 12l7.5 7',next:'M8.5 5 16 12l-7.5 7',
 replay:'M3 10a9 9 0 1 1 2 8M3 3v7h7',lens:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6M7 10h6m-3-3v6',
 dial:'M3 17V7h18v12H3v-2ZM4 7l14-5M7 11h4m-4 4h4m7-2a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 list:'M4 5h3v3H4zM11 6.5h9M4 11h3v3H4zM11 12.5h9M4 17h3v3H4zM11 18.5h9',
 route:'M4 8a3 3 0 1 1 0 .01M10 8h7a4 4 0 1 1 0 8h-6m4-4-4 4 4 4',
 vinyl:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M6 12a6 6 0 0 1 6-6m6 6a6 6 0 0 1-6 6',
 select:'M2 8h20M2 16h20M6 5v6M17 13v6',shuffle:'M3 6h2c7 0 6 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-8q1-1 3-1h3m-3-3 3 3-3 3'
}
const svg=(k,d=18)=>glyphs[k]?'<svg class="yicon" width="'+d+'" height="'+d+'" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyphs[k]+'"/></svg>':icon(k,d)
const label=(glyph,txt,short)=>svg(glyph,19)+(short?'':'<span>'+esc(txt)+'</span>')
const btn=(id,glyph,txt,short=false,cls='')=>'<button type="button" data-yo="air-'+id+'" class="'+cls+'" title="'+esc(txt)+'" aria-label="'+esc(txt)+'">'+label(glyph,txt,short)+'</button>'
const position=t=>t===0?'000':number(t)
const stamp=(v)=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')
const listSize=14
export const heroName=(w,n,en)=>english?en:w.name(n)
export function controlDesk({player,W,sound,closeList,book}){
 const find=q=>player.querySelector(q)
 const get=k=>find('[data-yo="air-'+k+'"]')
 let data=null,needle=0,prevFocus=null,sheet=false,stopped=false,lastLine='load',warn=false
 let ids=[],page=0,filter='all',format=[],last=-1
 const normalize=v=>v.normalize('NFKC').toLowerCase().replace(/\s+/g,'')
 function index(){
  if(!format.length)format=letters.map((r,i)=>normalize([number(i),W.short(i),enTown(i),r.music,W.name(r.n),r.by,r.line,r.to,W.name(r.friend),rituals[r.ritual].join(' ')].join(' ')))
 }
 function change(id,glyph,txt,short=false){
  const el=get(id);if(!el)return
  el.innerHTML=label(glyph,txt,short)
  el.setAttribute('aria-label',txt);el.title=txt
 }
 function action(mode,ended,heard){
  if(!data)return
  const {row}=data
  const first=mode==='intro',letter=mode==='letter',done=mode==='reply'
  change('action',first?'post':letter?'wing':'dial',first?say('手紙を預かる','Take the letter'):letter?say('届けに行く','Deliver it'):say('この町を聴く','Tune in here'))
  const here=book.delivered.has(data.origin)
  const tag=first?say('宛先','TO'):letter?say('配達先','DELIVER TO'):say('返事','REPLY')
  get('action').disabled=!first&&!ended&&!heard
  find('.ap-dest').innerHTML='<span>'+esc(tag)+'</span> '+(done?'<em>'+number(data.origin)+'</em> → ':'')+
   '<em>'+number(row.dest)+'</em>　'+esc(done?say(W.name(row.friend)+'より','from '+row.to):heroName(W,row.friend,row.to)+say('へ',''))+
   (here?svg('check',15):'')
  const tip=find('.ap-rail')
  tip.hidden=mode!=='letter'||!ended&&!heard
  find('.ap-total').innerHTML=svg('post',15)+'<b>'+book.delivered.size+'</b> / 501'
 }
 function speaking(part){
  if(!data)return
  lastLine=part
  const {row,mode,t,host,who,role,then}=data
  const ann=part==='d',loading=part==='load'
  const r=ann?radio[host].line:part&&row[part]||row[mode==='reply'?'q':mode==='letter'?'c':'a']
  const cap=find('.ap-caption')
  cap.dataset.line=loading?'load':part||'text'
  find('.ap-name').textContent=ann?say('夜の郵便局','Night post office'):who
  find('.ap-role').textContent=ann?say('町内放送','On the air'):role
  find('.ap-copy').textContent=loading?say('針をおろしています…','Lowering the needle…'):say(...r)
  find('.ap-copy').lang=english?'en':'ja'
  find('.ap-nameplate').dataset.live=String(!!part&&!loading)
 }
 function status(){
  const q=find('.ap-status')
  if(!q)return
  const muted=!sound.pref.enabled
  const m=warn?say('音声を開けません。再生し直してください。','Audio unavailable. Replay to retry.'):muted?say('消音中・字幕のみ','Muted · captions on'):!sound.pref.speech?say('声の音量が 0 です','Voice volume is zero'):!sound.pref.music?say('音楽の音量が 0 です','Music volume is zero'):''
  q.textContent=m;q.hidden=!m
  change('mute',muted?'mute':'sound',muted?say('音を出す','Unmute'):say('消音','Mute'),true)
 }
 function paused(v){
  stopped=v
  const card=find('.ap-disc')
  card?.classList.toggle('ap-hold',v)
  change('pause',stopped?'play':'pause',stopped?say('再生','Play'):say('一時停止','Pause'),true)
 }
 function show(x){
  data=x;last=-1;warn=false
  const {row,origin,t,who,then,mode}=x
  const record=letters[t]
  const air=say('音の郵便局','Sound post')
  const freq=position(t)
  const bars=Array.from({length:45},(_,i)=>{const v=parseInt(record.wave[Math.trunc(i*119/44)],16);return 'M'+(2+i*4)+' '+(18-v)+'v'+(v*2+1)}).join('')
  player.innerHTML=`<div class="ap-live" data-edition="${english?'en':'ja'}">
   <header class="ap-top">
     <div class="ap-mast">${svg('dial',23)}<strong>${air}</strong><small>KZ · ${freq}</small></div>
     <div class="ap-tools">
      ${KZ_LOCAL_READING?btn('say','card',say('ひとこと','Read a line')):''}
      ${btn('list','list',say('町を探す','All towns'))}
      ${btn('lang','globe',say('English','日本語'),true)}
      ${btn('mute','sound',say('消音','Mute'),true)}
      ${btn('walk','walk',say('歩く','Walk'))}
      ${btn('close','close',say('閉じる','Close'),true)}
     </div>
   </header>
   <div class="ap-tune">
    <div class="ap-index"><i></i>KZ ${freq}<b>·</b>${hhmm(then)}<b>·</b>${esc(row.line)}</div>
    <h2>${esc(place(W,t))}</h2>
    <div class="ap-score">
     <div class="ap-disc"><i></i></div>
     <div class="ap-track"><b>${esc(record.music)}</b><small><a href="https://acemusic.ai" rel="noopener noreferrer" target="_blank">ACE Music</a>　·　${record.bpm} BPM　·　${esc(record.meter)}</small>
      <div class="ap-progress"><svg width="182" height="38" viewBox="0 0 182 38" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="ap-stack"><rect class="ap-fill" x="0" y="0" width="0" height="38"/></clipPath></defs><path d="${bars}" stroke="#eff9ff55" stroke-width="2.4"/><path d="${bars}" stroke-width="2.4" clip-path="url(#ap-stack)" stroke="#ffdc91"/></svg><time>0:00</time></div>
     </div>
    </div>
    <div class="ap-buttons">${btn('prev','prev',say('前の町','Previous town'),true)}${btn('pause','pause',say('一時停止','Pause'),true,'ap-start')}${btn('next','next',say('次の町','Next town'),true)}${btn('auto','shuffle',say('町めぐり','On tour'),false,'ap-auto')}${btn('zoom','lens',say('からくり','Look closer'),false,'ap-focus')}</div>
    <div class="ap-status" role="status" hidden></div>
   </div>
   <section class="ap-foot">
    <div class="ap-caption">
     <div class="ap-ident">
      <div class="ap-nameplate"><i></i><strong class="ap-name"></strong><span class="ap-role"></span></div>
      ${btn('replay','replay',say('もう一度聴く','Listen again'),true)}
     </div>
     <div class="ap-copy" role="status" aria-live="polite"></div>
    </div>
    <div class="ap-letter">
     <div class="ap-cut"><span class="ap-dest"></span><span class="ap-total"></span></div>
     ${btn('action','post',say('手紙を預かる','Take the letter'),false,'ap-send')}
     <div class="ap-rail" hidden>${btn('train','train',say('列車で届ける','Take the train'))}</div>
    </div>
   </section>
   <div class="ap-flash" hidden role="status"></div>
   <div class="ap-catalog" hidden></div>
   </div>`
  if(document.getElementById('air-e000')){
   const credit=document.createElement('span');credit.className='ap-credits';credit.textContent='ElevenLabs';find('.ap-mast').append(credit)
  }
  needle=find('.ap-fill')
  status();speaking(lastLine);action(mode,data.ended,data.heard);paused(stopped);flags(x.closeup,x.auto)
 }
 function flags(zoom,auto){
  get('zoom')?.setAttribute('aria-pressed',String(zoom))
  change('zoom',zoom?'return':'lens',zoom?say('住民へ','Go back'):say('からくり','Look closer'))
  get('auto')?.setAttribute('aria-pressed',String(auto))
 }
 function update(r){
  if(!data||!needle)return
  const q=(r*182)|0;if(q===last)return
  last=q;needle.setAttribute('width',String(q))
  find('.ap-progress time').textContent=stamp(r*letters[data.t].seconds.s)
 }
 function catalogResults(){
  const query=normalize(find('.ap-search').value)
  const matches=(s,i)=>(!query||(/^\d{1,3}$/.test(query)?i===Number(query):s.includes(query)))&&(filter==='all'||filter==='sent'&&book.delivered.has(i)||filter==='left'&&!book.delivered.has(i))
  ids=[];format.forEach((v,i)=>{if(matches(v,i))ids.push(i)})
  if(!query&&!filter.startsWith('sent')){
   const featured=[23,20,0,6,24,467,500,38,131,90,376,317,127,184]
   ids=[...new Set([...featured.filter(i=>ids.includes(i)),...ids])]
  }
  const n=Math.max(1,Math.ceil(ids.length/listSize))
  page=Math.max(0,Math.min(n-1,page))
  const here=ids.slice(page*listSize,(page+1)*listSize)
  find('.ap-total-found').textContent=ids.length+say(' 町',' towns')+'　·　'+(page+1)+' / '+n
  get('down').disabled=page>=n-1;get('up').disabled=page<=0
  find('.ap-cards').innerHTML=here.map(i=>{
   const r=letters[i],name=place(W,i),sent=book.delivered.has(i)
   return `<button type="button" data-yo="air-go-${i}"${i===data.t?' aria-current="true"':''}><em>${position(i)}</em><span><b>${esc(name)}</b><small>${esc(heroName(W,r.n,r.by))}　·　${esc(r.music)}</small></span>${svg(sent?'check':'next',15)}</button>`
  }).join('')||'<p>'+say('別の言葉で探してみてください。','Try another name or number.')+'</p>'
  find('.ap-cards').scrollTop=0
 }
 function directory(){
  if(sheet||!data)return
  sheet=true;index();page=0;filter='all'
  const el=find('.ap-catalog')
  prevFocus=document.activeElement
  el.hidden=false
  el.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="ap-shelf"><header><h2 id="ap-shelf">${say('町を探す','Find a town')}</h2><span class="ap-stamps">${svg('post',18)} ${book.delivered.size} / 501</span>${btn('xlist','close',say('戻る','Close'),true)}</header><div class="ap-field"><input class="ap-search" type="search" maxlength="64" aria-label="${say('町名、番号、曲名、人の名前','Town, number, song or name')}" placeholder="${say('町名、番号、曲名、人の名前','Town, number, song or name')}"><select aria-label="${say('配達状況','Delivery status')}"><option value="all">${say('すべて','All')}</option><option value="sent">${say('配達済み','Delivered')}</option><option value="left">${say('これから','Undelivered')}</option></select></div><div class="ap-cards"></div><footer>${btn('station','train',say('この町の駅へ','Walk to station'))}${btn('up','prev',say('前のページ','Previous page'),true)}<span class="ap-total-found"></span>${btn('down','next',say('次のページ','Next page'),true)}</footer></section>`
  find('.ap-search').oninput=()=>{page=0;catalogResults()}
  el.querySelector('select').onchange=e=>{page=0;filter=e.target.value;catalogResults()}
  el.onclick=e=>{if(e.target===el)closeList()}
  for(const child of find('.ap-live').children)if(child!==el)child.inert=true
  catalogResults()
  find('.ap-search').focus({preventScroll:true})
 }
 function hide(){
  if(!sheet)return
  sheet=false
  const d=find('.ap-catalog')
  if(d){d.hidden=true;d.innerHTML='';for(const el of find('.ap-live').children)el.inert=false}
  if(prevFocus?.isConnected)prevFocus.focus({preventScroll:true})
 }
 function notice(text){
  const flash=find('.ap-flash');if(!flash)return
  flash.hidden=false;flash.textContent=text
  clearTimeout(flash.timer);flash.timer=setTimeout(()=>{flash.hidden=true},3000)
 }
 function listKey(e){
  if(!sheet)return false
  if(e.key==='Escape'){e.preventDefault();closeList();return true}
  if(e.key==='Enter'&&e.target.matches('.ap-search')&&!e.isComposing){e.preventDefault();find('.ap-cards button')?.click()}
  if(e.key==='Tab'){
   const els=[...find('.ap-catalog').querySelectorAll('input,select,button:not([disabled])')]
   if(e.shiftKey&&e.target===els[0]){e.preventDefault();els.at(-1).focus()}
   else if(!e.shiftKey&&e.target===els.at(-1)){e.preventDefault();els[0].focus()}
  }
  return true
 }
 return {show,action,speaking,paused,flags,status,hide,notice,update,directory,listKey,change,
  get open(){return sheet},get part(){return lastLine},
  warn(v){warn=v;status()},turn(delta){page+=delta;catalogResults()},
  end(){hide();data=null;needle=null;prevFocus=null;lastLine='load';stopped=false}
 }
}
