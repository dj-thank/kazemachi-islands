import {tablePages} from './table-ui.mjs'
import {travelPages} from './ticket-ui.mjs'
import {scenes} from './exchanges.mjs'
import {schoolPages} from './lessons-ui.mjs'
import {DAYS,kinds,entrance,readTime,join,toTime} from './timetable.mjs'
import {craftNames} from './keepsakes.mjs'
import {paperPhoto} from './souvenir.mjs'
const el=n=>document.getElementById(n)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const b=(key,txt,cl='',rest='')=>'<button data-k="'+esc(key)+'" class="'+cl+'" '+rest+'>'+txt+'</button>'
const opts=(...a)=>'<div class="opts">'+a.join('')+'</div>'
const h=x=>'<h4>'+x+'</h4>'
const p=x=>'<p>'+x+'</p>'
const small=x=>'<p class="hint">'+x+'</p>'
const tag=x=>'<p class="kicker">'+x+'</p>'
const bar=(label,body)=>'<section class="chapter">'+tag(label)+body+'</section>'
const bubble=(main,label='',warm=false,after='')=>'<div class="say'+(warm?' apricot':'')+'">'+(label?tag(label):'')+p(main)+after+'</div>'
const pad=(n,size=3)=>String(n).padStart(size,'0')
const now=(time,mode)=>DAYS[mode]+'　'+toTime(time)
const saveFile=(file,body,type='application/json')=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(body instanceof Blob?body:new Blob([body],{type}));a.download=file
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6000)
}
const tabs=['town','search','clock','diary'],stages={ask:'聞いてほしいこと',hurt:'気まずいふたり',agree:'一緒にやってみる',passed:'ひと駅先へ',complete:'返ってきた便り'}
const normalize=x=>x.normalize('NFKC').toLocaleLowerCase('ja').replace(/[ぁ-ゖ]/g,k=>String.fromCharCode(k.charCodeAt(0)+96)).replace(/[・　\s]+/g,'')
export function directory(ctx){
 const {W,C,env,state:S,minute,here,visit,voices}=ctx
 const {A,L}=W,main=el('kz-panel'),title=el('kz-head'),pre=el('kz-pre'),paper=el('kz-paper'),alert=el('kz-alert'),load=el('kz-load'),hud=el('walking')
 const B=()=>ctx.book,profile=n=>W.profile(n)
 const streetOf=n=>here(n),hereTag=n=>here(n).type==='train'?'移動中':here(n).type==='sleep'?'睡眠中':entrance(here(n))<0?'家で過ごす':here(n).spot
 const display=t=>W.town(t)
 let stack=[],page={},msgID=0,observer=null,ticket=0
 const live=!!document.querySelector('meta[name="kz-street-voice"]')&&location.protocol==='http:'&&location.hostname==='127.0.0.1'
 let currentVoice=null
 function haltVoice(){
  if(currentVoice){currentVoice.abort();currentVoice=null}
  env.sound.cancel()
 }
 async function performLine(n,topic){
  const isSupper=page.name==='supper'&&(page.n===n||profile(page.n).neighbor===n)
  if(!isSupper)step(n)
  if(!live)return
  if(!env.sound.pref.enabled||!env.sound.pref.speech){message('音の設定で声を有効にしてください。');return}
  const phrase=scenes(W,n,topic)
  if(!phrase)return
  haltVoice();const ctl=currentVoice=new AbortController();if(isSupper)page.reading=n
  const say=el('kz-speaking')
  if(say){say.textContent='このPCで合成中　「'+phrase+'」';say.scrollIntoView({block:'nearest'})}
  const timeout=setTimeout(()=>ctl.abort(),154000)
  try{
   const call=await fetch('/say/'+n+'/'+topic,{method:'POST',headers:{'X-Read-Kazemachi':'yes'},signal:ctl.signal})
   if(!call.ok)throw Error(call.status===429?'busy':'voice')
   const wave=await call.arrayBuffer()
   if(currentVoice!==ctl||(!isSupper&&S.talking!==n)||!say?.isConnected)return
   if(!await env.sound.generated(n,wave))throw Error('voice')
   say.textContent='「'+phrase+'」'
   say.dataset.complete='true'
  }catch(e){
   if(currentVoice===ctl&&say?.isConnected)say.textContent=e.name==='AbortError'?'合成を止めました。':e.message==='busy'?'一つ前の合成を片づけています。少し待ってからもう一度。':'合成できませんでした。文章でも同じ台詞を読めます。'
  }finally{clearTimeout(timeout);if(currentVoice===ctl)currentVoice=null}
 }
 function localVoices(n,a){
  const key=a.s==='passed'?null:a.s==='complete'?'answer':a.s==='agree'&&B().events[n]?.healed?'repair':a.s
  const topic=page.topic==null?null:['news','like','aside','work','open'][page.topic]
  const options=new Map([...(topic?[[topic,'この言葉を読む']]:[]),...(key?[[key,'相談の声']]:[]),['work','仕事の話'],['news','近況']])
  for(const f of B().news(n))if(f.action==='share')options.set('neighbor','便りの声');else if(f.action==='deliver')options.set('post','返事の声')
  return '<section class="voicebox">'+tag('このPCの声　／　Irodori')+opts(...Array.from(options,([k,text])=>b('voice/'+n+'/'+k,text,'lit')),b('pause','停止'))+'<small role="status" id="kz-speaking">一人ずつ、このパソコンのCPUで声を作ります。</small></section>'
 }
 function sceneFor(n){
  const r=ctx.figures()?.get(n)
  if(!r?.at)return null
  return ctx.exchange(r,ctx.figures().slots[r.at.i^1])
 }
 function listen(n){
  const v=page.arg
  if(!v){head('ひと休み',W.town(S.t));return p('二人とも、次の用事に向かいました。')}
  head(W.first(v.first)+'と'+W.first(v.other),now(minute(),S.mode)+'　／　'+v.label)
  return tag(here(v.first).spot+'　・　立ち話')+v.turns.map((entry,i)=>'<div class="reply'+(i%2?' alt':'')+'"><strong>'+W.name(entry.n)+'</strong>'+p(entry.line)+'</div>').join('')+
    h('声をかける')+rows([v.first,v.other],f=>row(f,profile(f).job+'　・　話を聞く','greet'))+opts(b('quiet',S.chatter?'立ち話を画面に出さない':'立ち話を画面に出す'),b('close','見送る'))
 }
 function message(txt){
  clearTimeout(msgID)
  alert.textContent=txt;alert.hidden=!txt
  if(txt)msgID=setTimeout(()=>alert.hidden=true,5300)
 }
 function close(wake=true){
  if(!main.open)return
  if(currentVoice)haltVoice()
  tables.clear();main.removeAttribute('data-table')
  env.sound.stopImprints?.();main.close();hud.removeAttribute('data-kz-quiet')
  ctx.release();stack=[];page={};message('')
  observer?.disconnect();ticket++
  if(wake)env.wake()
 }
 function open(name,n,reset=false,arg=null){
  if(!main.open){
   env.wait();hud.setAttribute('data-kz-quiet','')
   main.showModal();stack=[]
  }else if(!reset&&page.name){page.at=paper.scrollTop;stack.push(page);if(stack.length>24)stack.shift()}
  if(reset)stack=[]
  message('')
  page={name,n,arg,at:0};redraw()
 }
 function back(){
  message('')
  if(!stack.length){close();return}
  page=stack.pop();redraw(false)
 }
 main.oncancel=e=>{e.preventDefault();close()}
 main.addEventListener('click',e=>{if(e.target===main)close()})
 function face(n){
  const z=W.look(n)
  return '<img class="shot" data-face="'+n+'" alt="'+W.name(n)+'の顔" style="background:#'+A.dyes[z.skin]+'28">'
 }
 function portraits(root){
  observer?.disconnect();const k=++ticket
  const q=[];let pending=false
  function next(){
   if(k!==ticket||!main.open)return
   const i=q.shift();pending=false
   if(i&&i.isConnected&&!i.src){try{i.src=ctx.photo(+i.dataset.face)}catch{i.alt='人物画を準備できませんでした'}}
   if(q.length&&!pending){pending=true;requestAnimationFrame(next)}
  }
  observer=new IntersectionObserver(entries=>{
   if(k!==ticket)return
   for(const ent of entries)if(ent.isIntersecting){
    const im=ent.target
    observer.unobserve(im)
    if(!im.src)q.push(im)
   }
   if(q.length&&!pending){pending=true;requestAnimationFrame(next)}
  },{root:paper,rootMargin:'85px'})
  for(const i of root.querySelectorAll('[data-face]'))if(!i.src)observer.observe(i)
 }
 function actor(n){
  const z=profile(n)
  return '<div class="actor">'+face(n)+'<div>'+tag(z.id+'　／　'+z.age+'歳')+'<h3>'+z.name+'</h3><p>'+z.job+'　·　'+z.resident+'</p></div></div>'
 }
 function row(n,info='',action='person'){
  const z=W.rows[n-1]
  return b(action+'/'+n,face(n)+'<span><b>'+(B().marks.has(n)?'★ ':'')+z[0]+'</b><small>'+(info||A.jobs[z[2]][0]+'　·　'+W.short(z[1]))+'</small></span><span class="chev">›</span>','item')
 }
 const rows=(list,fn)=>'<div class="rows">'+list.map(fn).join('')+'</div>'
 const trades=schoolPages(ctx,{b,p,h,bar,row,tag,opts,rows,small,bubble,actor,head,transport,open,redraw,page:()=>page,locate,message})
 const tickets=travelPages(ctx,{b,p,h,bar,row,tag,opts,rows,small,bubble,actor,head,transport,open,redraw,page:()=>page,locate,message,saveFile})
 const tables=tablePages(ctx,{b,p,h,bar,row,tag,opts,rows,small,bubble,actor,head,transport,open,redraw,page:()=>page,locate,message,saveFile,live,stop:haltVoice})
 function cityRow(t,label){
  const a=W.townInfo(t)
  return b('town/'+t,'<i class="thumb" style="--accent:'+a.accent+'"></i><span><b>'+a.title+'</b><small>'+label+'</small></span><span class="chev">›</span>','item')
 }
 function head(text,k){pre.textContent=k;title.textContent=text}
 function start(n,r,method='walk',cl='solid full',words=''){
  return b('go/'+n+'/'+r.mode+'/'+r.time+'/'+method,words||((r.skip?'次に会える '+toTime(r.time)+' へ　':'')+(r.t===S.t?'歩いて会いに行く':'そらいろ線で会いに行く'))+'　→',cl)
 }
 function transport(n,short=false){
  const r=visit(n),other=r.t!==S.t,local=ctx.figures()?.get(n)
  const who=env.state().runner?.p
  const near=local&&local.visible&&local.place&&who&&Math.hypot(local.place.x-who.x,local.place.z-who.z)<=5.45
  const main=near?b('greet/'+n,W.first(n)+'に話しかける　→','solid full'):start(n,r)
  if(short)return main
  const next=r.skip?'次は '+toTime(r.time)+' に '+r.spot:toTime(r.m)+'–'+toTime(r.end)+'　'+r.spot
  const group=other?opts(start(n,r,'bridge','','橋を渡る'),start(n,r,'fly','','空を飛ぶ'),start(n,r,'place','sub','入口から始める')):opts(start(n,r,'place','','入口から始める'),b('plan/'+n,'別の時刻を選ぶ'))
  return '<section class="intro">'+tag(display(r.t)+'　／　'+kinds[entrance(r)])+p('<strong>'+next+'</strong>')+small(r.detail)+(other?small(pathText(S.t,r.t)):'')+main+group+'</section>'
 }
 function pathText(t,t2){
  if(t===t2)return 'この街の駅前通りで'
  const hops=env.state().sky.rail.trip(t-1,t2-1)
  const steps=hops.map(a=>{
   const idx=W.neighbors[a.from.id+1].find(([d])=>d===a.to.id+1)?.[1]
   return (idx==null?'そらいろ線':A.edges[idx][0])+' → '+W.short(a.to.id+1)
  })
  return W.short(t)+' → '+steps.join(' → ')
 }
 function about(t){
  const a=W.townInfo(t),mine=t===S.t,area=mine?ctx.cast().local:C.roll(t,minute(),S.mode)
  head(a.title,now(minute(),S.mode)+'　／　'+(mine?'現在地':'訪ねる街'))
  const active=mine?ctx.figures().all():[],nums=active.filter(c=>!c.step).map(c=>c.n),walkers=active.filter(c=>c.step)
  const q=mine?ctx.cast().lead?.n:0,live=hereList(t)
  const people=[...new Set([q,...nums,...walkers.map(w=>w.n),...live,...area.here].filter(Boolean))]
  const quiet=people.length===0
  let text='<section class="intro">'+tag('この街の話　・　'+a.tradition)+p(a.story)+small(a.festival)+'</section>'
  if(mine&&S.focus&&!q)text+=bar('さっきの待ち合わせ',row(S.focus,hereTag(S.focus)+'　·　次に会える時間を調べる'))
  if(t===23&&S.mode===0&&minute()>=299&&minute()<315)text+=b('person/3266','5時15分まで　·　交代の二人に会う　→','lit full')
  text+=h('いま通りにいる人　'+area.here.length+'人')
  text+=small('この街に住む '+a.members.length+'人のほか、休日にはひと駅先から友人も訪ねてきます。')
  if(quiet)text+=p('もう通りは静かです。朝の改札か、休日の夕方をのぞいてみましょう。')+opts(b('set/0/601','朝にする'),b('set/1/1068','休日の夕方にする'))
  text+=rows(people.slice(0,8),n=>row(n,(q===n?'待ち合わせ　·　':'')+here(n).spot+'　'+W.time(here(n).end)+' まで'))
  text+=opts(b('local/'+t,'この街の全員を探す','solid'),b('hereonly/'+t,'外にいる人から選ぶ'))
  if(mine)text+=trades.indexLink()+tickets.counter()+tables.indexLink()+h('この街に残したもの')+gifts(t)
  text+=h('そらいろ線で、もう一つの街へ')+a.near.map(([v,i])=>cityRow(v,A.edges[i][0]+'　／　'+W.townInfo(v).plaza)).join('')
  text+=bar('駅前通りの歩き方',p('店の前や横丁の入口にいる人に顔を向けると、名前が出ます。E か名前のボタンで話しかけてみてください。')+small('街の住所や仕事場は、駅前通りの窓口にまとめています。移動中や就寝中は次に外で会える時刻を案内します。')+opts(b('quiet',S.chatter?'立ち話の表示を休む':'立ち話を表示する'),b('close','通りに戻る　Esc')))
  return text
 }
 function hereList(t){return A.selected.filter(n=>here(n).t===t&&entrance(here(n))>=0)}
 function gifts(t){
  const all=B().townGifts.get(t)||[],done=[...B().circles.values()].filter(a=>a[2]&&W.rows[a[0]-1][1]===t)
  if(!all.length&&!done.length)return small('相談の返事は横丁の屋根に、寄合で作ったものは向かいの窓口に残ります。')
  return rows(all.slice(-3).reverse(),n=>row(n,profile(n).quest[9]))+done.slice(-3).reverse().map(([n])=>row(n,profile(n).crewName+'　'+B().visitCircle(n).result)).join('')
 }
 function portrait(n){
  const z=profile(n),w=here(n)
  head(z.name,z.id+'　／　'+z.place)
  let text=actor(n)+transport(n)+opts(b('plan/'+n,'一日の予定'),b('star/'+n,B().marks.has(n)?'★ しおりを外す':'☆ しおり'),b('log/'+n,'関係をたどる'))
  text+=h('いま　'+W.time(minute())+'　'+hereTag(n))+p(w.detail)
  if(w.who.length)text+=rows(w.who,f=>row(f,'いま一緒にいる人'))
  text+=trades.openClass(n)+tickets.title(n)+tables.link(n)
  text+=bar('この街へ来るまで',p(z.originText)+p(z.reason)+small('以前は'+z.oldJob+'。'+z.prior)+small(z.move))
  text+=bar('いつもの暮らし',p(z.address+'　／　今の家に'+z.homeTerm)+p(z.shift+'　'+z.action+'。')+p('昔の家から持ってきたのは、'+z.keepsake+'。'+z.past))
  text+=bar(z.temper,p(z.fault)+p('「'+z.aside+'」')+small(z.voice+'。'+z.gesture+'。'))
  text+=bar('好きなこと',p(z.leisure+'。好物は'+z.food+'。今、気になっているのは、'+z.subject+'。')+p('「'+z.curio+'」')+small(z.wish))
  text+=h('まわりの人')+bonds(n)+h('見分けかた')+p(z.look.desc.join('　·　'))
  text+=opts(b('plan/'+n,'どこで会える？','solid'),b('town/'+z.t,'暮らす街へ'),b('town/'+z.origin,'故郷の話'))
  return text
 }
 function bonds(n){
  const z=profile(n)
  return row(z.neighbor,z.relation+'　·　'+z.memento)+row(z.away,z.line+'　'+z.awayTown+'　·　'+z.ritual)+b('circle/'+n,z.crewName+'　·　集まる人を見る　›','full')
 }
 function plan(n){
  const z=profile(n),mode=page.arg??S.mode
  head(z.name+'の一日',z.id+'　／　'+DAYS[mode])
  const options=C.choices(n)
  let text=tag('約束する時間を選ぶ')+options.map(r=>start(n,r,'walk','full',toTime(r.time)+'　'+r.tag+'　・　'+W.short(r.t)+'　→')).join('')
  text+=small('選んだ時刻に合わせて、駅前通りへ案内します。ほかの街へは列車で向かいます。')
  text+=h('一日の足どり')+opts(...DAYS.map((s,i)=>b('day/'+n+'/'+i,s,mode===i?'solid':'')))
  const stops=C.day(n,mode),current=C.when(n,minute(),mode)
  text+='<ul>'+stops.map(a=>'<li class="time-row '+(S.mode===mode&&a===current?'current':'')+'"><time>'+a.stamp+'</time><div><b>'+a.spot+'</b><small>'+W.short(a.t)+'　·　'+a.detail+'</small>'+(entrance(a)>=0?b('go/'+n+'/'+mode+'/'+a.m+'/walk','この時間に会う →','link'):'')+'</div></li>').join('')+'</ul>'
  return text
 }


 function news(n){
  const notes=B().news(n)
  return notes.filter(a=>page.event?.owner!==a.owner).map(a=>{
   const home=profile(a.owner)
   return '<section class="intro">'+tag(a.action?'届いている話　・　'+home.name+'から':a.who+'　・　その後')+
   p('「'+a.body+'」')+(a.action?b('news/'+n+'/'+a.owner+'/'+a.action,a.call+'　→','solid full'):'')+'</section>'
  }).join('')
 }
 function conversation(n){
  const z=profile(n),a=B().talk(n),w=here(n),u=B().visitCircle(n)
  head(z.name,z.job+'　／　'+W.time(minute())+' · '+w.spot)
  let text=w.type==='club'?'':news(n)
  if(page.event){
   const owner=profile(page.event.owner)
   if(page.event.action==='share')text='<div class="intro">'+tag('一緒に便りを出した')+p(owner.line+'　'+owner.awayTown+'の'+owner.awayName+'へ。')+small(owner.awayName+'のところに返事を受け取りに行こう。')+start(owner.away,visit(owner.away),'walk','solid full',owner.line+'　'+W.first(owner.away)+'を訪ねる　→')+b('person/'+owner.away,'今の居場所と時間を確かめる','full')+'</div>'
   if(page.event.action==='deliver')text='<div class="intro">'+tag('返ってきた一通　·　'+owner.quest[9])+p('「'+owner.quest[8]+'」')+small(owner.place+'の横丁の屋根に、便りが一通増えました。')+start(owner.n,visit(owner.n),'walk','solid full',W.first(owner.n)+'の街に帰る　→')+b('post/'+n+'/'+owner.n,'今の景色を絵葉書にする','full')+'</div>'
  }
  if(w.type==='club')text=onStage(n)+text
  if(!page.event)text=trades.messageFrom(n)+text
  text=tables.inbox(n)+tickets.ready(n)+text
  const topics=[z.words,z.curio,z.aside,z.task,z.open]
  const labels=['このごろのこと','最近、何が面白い？','言いそびれたこと','仕事の話','顔なじみの挨拶']
  if(page.topic!=null){
   text+=bubble('「'+topics[page.topic]+'」',labels[page.topic],false,page.topic===3?'<p class="en">'+z.en+'</p>':'')
  }else if(voices[n]&&a.s==='ask'&&!page.event&&!B().news(n).length&&w.type!=='club'){
   text+=bubble('「'+voices[n].jp+'」',z.voice,false,'<p class="en">'+voices[n].en+'</p>')
  }
  text+=tag('相談　／　'+a.title)+p('<b>「'+a.line+'」</b>')
  if(a.s==='hurt')text+=small(z.limit)
  if(B().events[n]?.healed&&a.s==='agree')text+=small('もう一度、話し合えました。')
  for(const [k,label,f]of a.options){
   if(k==='friend')text+=b('find/'+f,label+'　→','full solid')
   else if(k==='meet')text+=b('circle/'+n,z.crewName+'の集まりへ　→','solid full')
   else text+=b('answer/'+n+'/'+k,label,k==='rush'?'full sub':'full solid')
  }
  text+=tables.link(n)+trades.pick(n)+tickets.title(n)
  if(live)text+=localVoices(n,a)
  const more=ctx.figures()?.get(n)
  if(more?.at){
   const pair=ctx.figures().slots[more.at.i^1]
   if(pair&&w.who.includes(pair.n)&&pair.a.who.includes(n)&&pair.a.spot===w.spot)text+=opts(b('greet/'+pair.n,'隣の'+W.first(pair.n)+'とも話す','lit'),b('pair/'+n,'二人の立ち話'))
  }
  text+=bar('もう少し、話を聞く',opts(...['このごろは？','好きなこと','気になるひと言','仕事の話'].map((txt,i)=>b('topic/'+i,txt)),voices[n]?b('audio/'+n,'声をもう一度','lit'):'')+small(z.temper+'。'+z.fault))
  if(!live&&!voices[n])text+=small('この人の声も試す場合は「声をつけて散歩.cmd」から起動できます。')
  text+=p(z.gesture+'。')+opts(b('person/'+n,'人となり'),b('plan/'+n,'いつもの道'),b('log/'+n,'友達を訪ねる'),b('star/'+n,B().marks.has(n)?'★ しおりを外す':'☆ しおり'),b('post/'+n,'この風景を絵葉書に'),b('close','通りに戻る'))
  return text
 }
 function onStage(n){
  const v=B().visitCircle(n),z=profile(n)
  const body=v.progress===0?opts(...v.options.map((s,i)=>b('make/'+n+'/'+i,s,'lit'))):
   v.progress===1?(v.host!==n?b('finish/'+n,v.task,'solid full'):b('find/'+v.pick,W.first(v.pick)+'に次を頼む　→','solid full')):
   b('post/'+n,'みんなの仕事を絵葉書に残す','lit full')
  const who=v.progress===0?'':v.progress===1?W.first(v.host)+'が選んだのは「'+v.choice+'」。':W.first(v.host)+'と'+W.first(v.guest)+'の二人で仕上げました。'
  return '<section class="intro">'+tag('18:30　'+z.crewName+'　·　'+craftNames[v.index])+p(who)+(v.progress===0?p(v.prompt):p(v.result||v.comment))+body+'</section>'
 }
 function circle(n){
  const z=profile(n),v=B().visitCircle(n),meet=C.choices(n)[5]
  head(z.crewName,z.place+'　／　休日 18:30')
  return actor(n)+p(z.crewTask)+small(z.crewClose)+h('今度の持ち寄り')+p(v.progress===2?v.result:v.progress===1?v.comment:v.prompt)+(v.progress===2?small('窓口にある品　·　'+craftNames[v.index]):'')+start(v.progress===1?v.pick:n,meet,'walk','solid full','休日の寄合に参加する　→')+h('一緒に作る人たち')+rows(v.members,f=>row(f,W.profile(f).job+(f===v.host?' · 最初の一人':f===v.guest?' · 仕上げた人':'')))
 }
 function log(n){
  const z=profile(n),a=B().talk(n)
  head(z.name+'のまわり',z.id+'　／　'+z.place)
  const who={ask:n,hurt:n,agree:z.neighbor,passed:z.away,complete:n}[a.s]
  return actor(n)+bubble('「'+z.words+'」','帰り道に聞いたこと')+p(z.temper+'。'+z.fault)+h('次の一人　·　'+a.title)+tag(stages[a.s])+transport(who,true)+h('顔を合わせる人')+bonds(n)+h('よく行く駅')+small(z.ritual)+cityRow(z.t,z.street+'から '+z.pass+'へ')+cityRow(z.vt,z.line+'　·　'+z.awayName+'を訪ねる')
 }
 function clock(){
  head('会える時間を探す',display(S.t)+'　／　'+W.time(minute()))
  const [mm,mo]=[minute(),S.mode],s=S.speed
  const select=(name,arr,cur)=>'<select name="'+name+'">'+arr.map(([i,txt])=>'<option value="'+i+'" '+(i===cur?'selected':'')+'>'+txt+'</option>').join('')+'</select>'
  return tag('この街と、遠くの街を同じ時刻へ')+'<form id="kz-hours"><label class="wide">一日の種類'+select('mode',DAYS.map((v,i)=>[i,v]),mo)+'</label><label class="wide">時刻<input type="time" name="time" step="60" required value="'+W.time(mm)+'"></label><label class="wide">時計の速さ'+select('pace',[[0,'この時刻に留まる'],[1,'等速'],[15,'15 倍'],[60,'1 秒で 1 分']],s)+'</label><button class="solid" type="submit">合わせる</button></form>'+small('手帖を開いている間と、待ち合わせの案内中は時計を止めます。仕事の日の後は、交互に友人を訪ねる二つの休日です。')+h('この街の合図')+
   '<div class="grid">'+[[0,305,'交代の朝'],[0,628,'働く手'],[1,737,'遠くの友人'],[1,1072,'夕方の踊り場'],[1,1114,'寄合の時間'],[0,1300,'夜番の窓']].map(([m,u,txt])=>b('set/'+m+'/'+u,toTime(u)+'　'+txt)).join('')+'</div>'+h('花市場まで出かける')+start(3266,{mode:0,time:305,t:23},'place','lit full','05:05　夜勤と早番の間に　→')+small('アサヒとホタルが同じ鉢をのぞく16分間。駅前通りの細雨横丁から始めます。')
 }
 function diary(){
  head('旅の記録','KAZEMACHI　／　帰り道のしおり')
  const unfinished=Object.keys(B().events).map(Number).filter(n=>!['ask','complete'].includes(B().status(n)))
  const completed=Object.keys(B().events).map(Number).filter(n=>B().status(n)==='complete')
  const next=[...new Set([...unfinished.reverse(),...completed.reverse()])]
  const crew=[...B().circles.values()].reverse()
  const count=(value,k)=>'<span><b>'+value+'</b><br>'+k+'</span>'
  let text='<div class="numlist">'+count(S.seen.size,'訪ねた街')+count(B().listen.size,'会った人')+count(completed.length,'届いた返事')+count(crew.filter(f=>f[2]).length,'作った品')+'</div>'
  text+=trades.indexLink()+tickets.counter()+tables.indexLink()+h('続きを聞く')+(next.length?rows(next.slice(0,14),n=>row(n,stages[B().status(n)]+'　·　'+profile(n).quest[0],'log')):small('誰かの相談に答えると、次に会いたい人がここに残ります。'))
  if(crew.length)text+=h('一緒に作ったもの')+rows(crew.slice(0,6),([n,_,g])=>row(n,profile(n).crewName+'　·　'+(g?'完成':'仕上げを待っている'),'circle'))
  text+=h('しおり　'+B().marks.size+'人')+(B().marks.size?rows([...B().marks].reverse().slice(0,8),n=>row(n))+(B().marks.size>8?b('stars','しおりをすべて見る','full'):''):small('好きな人にしおりを付けると、ここから会いに行けます。'))
  if(S.visited.length)text+=h('最近会った人')+rows(S.visited.slice(-5).reverse(),n=>row(n))
  if(S.journal.length)text+=h('覚えておきたいこと')+S.journal.slice(-6).reverse().map(([n,txt,m,mode])=>small(esc(now(m,mode))+'　'+W.name(n))+p(esc(txt))).join('')
  text+=bar('街と人の手帖に持ち帰る',p('しおり、会った人、相談と寄合の記録をJSONで移せます。散歩版どうしなら見習い帳、きっぷ帳、おすそわけも移ります。読み込みでは今の記録も残します。')+
   opts(b('export','記録を書き出す','solid'),b('import','記録を読み込む'))+small(S.stored?'このブラウザーにも保存しています。端末を変える前に書き出してください。':'今は自動保存が使えません。画面を閉じる前に書き出してください。'))
  return text
 }

 const titleFor=['交代の朝','夜勤と鉢','星を見る台','梨の色','灯台の窓','結び目の行方','帰りの籠','帆布の影','一拍の空白','帰りの包み紙','潮位の線','お花の席']
 const searchCache=[]
 function catalog(n){
  if(searchCache[n])return searchCache[n]
  const z=W.rows[n-1],l=L.people[n-1]
  return searchCache[n]=normalize(z[0]+W.town(z[1])+A.jobs[z[2]][0]+A.jobs[z[2]][2]+A.streets[z[3]]+A.hobbies[z[6]]+L.temper[l[11]][0]+L.foods[l[9]]+L.interests[l[10]]+L.circles[L.group[l[13]][1]][0]+W.short(l[3])+L.works[z[2]])
 }
 function search(){
  head('人を探す','50,000 人　／　500 の街と大環港')
  const s=page.filter??={query:'',town:(page.arg==='local'||page.arg==='outside')?page.n:-1,kind:page.arg||'any',skip:0}
  const district=(t,name)=>'<option value="'+t+'" '+(t===s.town?'selected':'')+'>'+name+'</option>'
  return '<form id="kz-query"><label class="wide">名前、番号、仕事、道具、好物や趣味<input type="search" name="q" placeholder="例　ホタル、KZ-50000、窓" value="'+esc(s.query)+'" maxlength="64" autocomplete="off"></label><button class="solid" type="submit">検索</button></form>'+
   '<div class="grid"><label>街<select id="kz-city">'+district(-1,'群島全域')+A.towns.map(([txt],i)=>district(i,txt)).join('')+'</select></label><label>手がかり<select id="kz-kind">'+[['any','すべての人'],['local','暮らしている人'],['outside','いま外で会える人'],['origin','生まれ育った街'],['book','しおりを付けた人'],['met','もう会った人'],['tell','相談の続き'],['voice','収録した声のある人']].map(([k,txt])=>'<option value="'+k+'" '+(s.kind===k?'selected':'')+'>'+txt+'</option>').join('')+'</select></label></div>'+
   '<div id="kz-list"></div>'
 }
 function filter(){
  const s=page.filter,d=el('kz-list'),q=normalize(s.query.trim())
  const mode=s.kind,t=s.town,results=[]
  if(!q&&t<0&&mode==='any'){
   d.innerHTML=h('最初の十二人　／　声を聞ける出会い')+small('声や仕事、交代の時刻も一人ずつ違います。全員を番号順にたどるには「暮らしている人」を選んでください。')+
    rows(A.selected,(n,i)=>row(n,titleFor[i]+'　·　'+W.town(W.rows[n-1][1])))+h('旅に出る前に')+small('この版では毎日の行き先や会える時刻を一人ずつ組み立て、通りにはその一部が現れます。収録した12人以外とも文字で会話できます。')
   portraits(paper);return
  }
  const exact=/^(?:kz-?)?(\d{1,5})$/.exec(q),narrow=t>=0
  let members=exact?[+exact[1]]:mode==='book'?[...B().marks]:mode==='met'?[...B().listen]:mode==='voice'?A.selected:mode==='tell'?Object.keys(B().events).map(Number):narrow?mode==='origin'?W.from[t]:mode==='outside'?C.roll(t,minute(),S.mode).here:W.allOf[t]:null
  for(let i=0;i<(members?.length??W.count);i++){
   const n=members?members[i]:i+1
   if(!C.valid(n))continue
   if(q&&!exact&&!catalog(n).includes(q))continue
   if(narrow&&mode!=='outside'&&(mode==='origin'?L.people[n-1][3]:W.rows[n-1][1])!==t)continue
   if(mode==='outside'&&(entrance(here(n))<0||narrow&&here(n).t!==t))continue
   if(mode==='book'&&!B().marks.has(n)||mode==='met'&&!B().listen.has(n)||mode==='voice'&&!voices[n]||mode==='tell'&&['ask','complete'].includes(B().status(n)))continue
   results.push(n)
  }
  if(q&&results.length>1){
   const bonus=n=>(normalize(W.name(n))===q?900:normalize(W.first(n))===q?360:0)+(S.focus===n?210:0)+(ctx.cast().present.has(n)?130:0)+(W.rows[n-1][1]===S.t?51:0)+(B().marks.has(n)?77:0)+(B().listen.has(n)?63:0)+(voices[n]?29:0)
   const byScore=results.map(n=>({n,score:bonus(n)})).sort((a,b)=>b.score-a.score||a.n-b.n)
   for(let j=0;j<results.length;j++)results[j]=byScore[j].n
  }
  s.skip=Math.max(0,Math.min(s.skip,Math.max(0,Math.ceil(results.length/12)-1)*12))
  const section=results.slice(s.skip,s.skip+12)
  d.innerHTML=(results.length?h(results.length.toLocaleString('ja-JP')+'人　／　'+(s.skip+1)+'–'+(s.skip+section.length)+' 人目')+rows(section,n=>row(n,(n===S.focus?'待ち合わせ　·　':ctx.cast().present.has(n)?'通りにいます　·　':B().listen.has(n)?'顔なじみ　·　':'')+W.id(n)+'　·　'+W.short(W.rows[n-1][1])+'　'+A.jobs[W.rows[n-1][2]][0]))+opts(s.skip?b('page/-12','‹ 前の12人'):'',s.skip+12<results.length?b('page/12','次の12人 ›'):''):h('その条件の人は見つかりませんでした')+small('名前の一部か KZ-03266 のような番号で探せます。')+b('reset','条件をはずす'))
  portraits(paper)
 }
 function redraw(reset=true){
  if(currentVoice)haltVoice()
  tables.clear()
  const {name,n}=page
  main.toggleAttribute('data-table',name==='supper')
  main.toggleAttribute('data-live',name==='talk'||name==='class'&&S.talking===n||name==='railpass'&&!!S.talking)
  for(const item of main.querySelectorAll('nav button'))item.setAttribute('aria-current',item.dataset.k===name?'page':'false')
  const renderers={town:about,search,person:portrait,log,clock,plan,diary,talk:conversation,circle,listen,class:trades.lesson,album:trades.album,railpass:tickets.card,passes:tickets.album,stampbook:tickets.collection,supper:tables.room,suppers:tables.index}
  paper.innerHTML=renderers[name](n)
  if(name==='supper')tables.mount(n)
  if(name==='class')trades.stand(n)
  if(name==='railpass'||name==='passes'||name==='stampbook')tickets.illustrate(paper)
  if(name==='search'){
   const form=el('kz-query')
   const run=()=>{
    page.filter.query=form.elements.q.value;page.filter.town=+el('kz-city').value;page.filter.kind=el('kz-kind').value;page.filter.skip=0;filter()
   }
   form.onsubmit=e=>{e.preventDefault();run()}
   form.elements.q.onsearch=run
   el('kz-city').onchange=el('kz-kind').onchange=run;filter()
  }else portraits(paper)
  if(name==='clock')el('kz-hours').onsubmit=e=>{
   e.preventDefault()
   const values=new FormData(e.currentTarget),mode=Number(values.get('mode')),time=readTime(values.get('time')),pace=Number(values.get('pace'))
   if(time==null){message('時刻を入力してください。');return}
   close();ctx.privateTime?.();ctx.setTime(mode,time,pace);ctx.toast(now(time,mode)+'　·　'+W.short(S.t))
  }
  main.querySelector('[data-k=back]').disabled=!stack.length
  paper.scrollTop=reset?0:page.at||0
  paper.focus({preventScroll:true})
 }
 function step(n){
  if(page.name!=='talk'||S.talking!==n||!ctx.figures().get(n))throw Error('この人のところで話を聞いてください。')
 }
 function locate(n){
  const a=ctx.figures().get(n),p=env.state().runner.p
  if(a?.visible&&a.place&&Math.hypot(a.place.x-p.x,a.place.z-p.z)<5.45){ctx.hello(n);return}
  open('person',n)
 }
 function clicked(key){
  const [k,num,sub,val,way]=key.split('/')
  const n=+num,i=+sub
  if(tables.trigger(k,n,i)||trades.trigger(k,n,i)||tickets.trigger(k,n,sub,val,way))return
  if(k==='close')return close()
  if(k==='back')return back()
  if(tabs.includes(k))return open(k,Number.isInteger(n)?n:S.t,false)
  if(['person','plan','circle','log'].includes(k))return open(k,n)
  if(k==='greet'||k==='find'){if(currentVoice)haltVoice();return locate(n)}
  if(k==='go')return ctx.trip(n,i,+val,way)
  if(k==='day'){page.arg=i;redraw();return}
  if(k==='pair')return open('listen',n,false,sceneFor(n))
  if(k==='quiet'){S.chatter=!S.chatter;ctx.save();redraw();message(S.chatter?'近くの二人の会話が流れます。':'立ち話は、会話を開いたときだけ読めます。');return}
  if(k==='voice'){performLine(n,sub).catch(e=>message(e.message));return}
  if(k==='pause'){haltVoice();if(el('kz-speaking'))el('kz-speaking').textContent='声を止めました。';return}
  if(k==='star'){B().act(n,'star');ctx.save();page.at=paper.scrollTop;redraw(false);message(B().marks.has(n)?'しおりを付けました。':'しおりを外しました。');return}
  if(k==='topic'){page.topic=n;redraw();return}
  if(k==='audio'&&voices[n]){
   if(!env.sound.pref.enabled||!env.sound.pref.speech){message('消音中です。通りに戻り、L の音の設定で声を有効にできます。');return}
   env.sound.clip(voices[n]).catch(()=>message('音の準備ができませんでした。'))
   page.topic=3;redraw();return
  }
  if(k==='answer'){
   step(n);const u=B().talk(n)
   B().act(n,sub);ctx.update(n)
   ctx.event(n,u.title+'　／　'+u.options.find(x=>x[0]===sub)[1])
   page.topic=null;page.event=null;redraw();return
  }
  if(k==='news'){
   step(n)
   const f=B().news(n).find(x=>x.owner===i&&x.action===val)
   if(!f)throw Error('もう届いています。')
   if(val==='return')return locate(i)
   B().act(i,val,n);ctx.update(i)
   page.event=f;ctx.event(n,f.call+'。'+profile(i).quest[9]);env.sound.chime();redraw();return
  }
  if(k==='make'||k==='finish'){
   step(n)
   if(here(n).type!=='club')throw Error('寄合は休日の18時30分からです。')
   const r=B().assemble(n,k==='make'?'start':'finish',i)
   ctx.event(n,profile(n).crewName+'　／　'+(r.result||r.choice));ctx.update(n);env.sound.chime();redraw();return
  }
  if(k==='post'){
   const photo=paperPhoto(ctx,n,i)
   photo.toBlob(blob=>{if(blob){saveFile('風待ちの絵葉書_'+W.id(n)+'_'+pad(S.t)+'.png',blob);message('絵葉書を保存用に書き出しました。')}else message('写真を保存できませんでした。')},'image/png')
   return
  }
  if(k==='local'||k==='hereonly'||k==='stars')return open('search',n,false,k==='local'?'local':k==='hereonly'?'outside':'book')
  if(k==='page'){page.filter.skip=Math.max(0,page.filter.skip+n);filter();paper.scrollTop=0;return}
  if(k==='reset'){page.filter=null;page.arg='any';redraw();return}
  if(k==='set'){
   close();ctx.privateTime?.();ctx.setTime(n,i,S.speed);ctx.toast(now(i,n)+'　·　'+W.short(S.t));return
  }
  if(k==='export')return saveFile('風待ち群島_ご近所の旅の記録.json',JSON.stringify(ctx.snapshot()))
  if(k==='import'){load.value='';load.click();return}
 }
 main.addEventListener('click',e=>{
  const btn=e.target.closest('[data-k]');if(!btn||btn.disabled)return
  try{clicked(btn.dataset.k)}catch(err){console.error(err);message(err.message)}
 })
 load.onchange=async()=>{
  const f=load.files[0];if(!f)return
  try{
   if(f.size>15000000)throw Error('size')
   const data=JSON.parse(await f.text());ctx.merge(data)
   redraw();message('記録を合わせました。続きから歩けます。')
  }catch{message('この通りか、街と人の手帖から書き出した記録を選んでください。')}
 }
 return {open,close,back,message,get page(){return page}}
}