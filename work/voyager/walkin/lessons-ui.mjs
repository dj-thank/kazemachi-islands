import {lessons} from './craft-talk.mjs'
export function schoolPages(ctx,k){
 const {W,state:S,lessons:D}=ctx
 const {b,p,h,bar,row,tag,opts,rows,small,bubble,actor,head,transport,open,redraw,page,locate,message}=k
 const {A}=W
 function paperSlip(n,r){
  const z=W.profile(n),v=r.complete
  return '<section class="kz-stamp '+(v?'done':'')+'"><div><b>'+z.workplace+'</b><small>'+z.name+'　／　'+r.action+'</small></div><i>'+(v?'返事あり':'見習い')+'</i></section>'
 }
 function slipText(n,v,atDoor=false){
  if(!v)return ''
  const sender=W.profile(n)
  let text=paperSlip(n,v)
  text+=p('「'+v.body+'」')
  if(v.complete)text+=bubble('「'+v.answer+'」',W.name(v.who)+'の返事',true)
  else if(atDoor)text+=b('hand/'+n+'/'+v.who,W.first(v.who)+'にしるしを見せる　→','full solid')
  else text+=small(v.target+' で、'+W.name(v.who)+'に今日の仕事を見せてみよう。')+transport(v.who,true)+b('person/'+v.who,'会える場所と道順を見る','link full')
  return text
 }
 function messageFrom(n){
  const current=page().handed
  return D.inbox(n).filter(v=>!v.complete||v.n===current).map(v=>'<section class="intro">'+tag(W.name(v.n)+'と作った、仕事のしるし')+slipText(v.n,v,true)+'</section>').join('')
 }
 const pick=n=>b('class/'+n,(D.slip(n)?'あの日の手仕事を振り返る':'仕事を教わる')+'　·　'+W.profile(n).prop+'　›','full lit')
 const openClass=n=>b('class/'+n,W.profile(n).prop+'を手に取る　›','full')
 const indexLink=()=>b('album/0','見習い帳　·　'+new Set(D.list().map(r=>W.rows[r[0]-1][2])).size+' / '+A.jobs.length+' の仕事　→','full lit')
 function lesson(n){
  const z=W.profile(n),id=W.rows[n-1][2],f=lessons[id],v=D.slip(n)
  head(z.prop,z.name+'　／　'+z.job)
  const template='<div class="kz-bench"><canvas width="480" height="286" id="kz-craft" tabindex="0" role="img" aria-label="'+z.prop+'の立体模型。左右キーで回転、上下キーで傾けます。"></canvas><div><button data-k="turn/-1" aria-label="左から見る">‹</button><span>指で回す</span><button data-k="turn/1" aria-label="右から見る">›</button></div><em>NO. '+String(id+1).padStart(2,'0')+'</em></div>'
  let text=template
  if(v)text+=slipText(n,v)
  else if(S.talking===n){
   text+=tag(z.workplace+'　・　'+W.first(n)+'に教わる')+p('<b>「'+f[0]+'」</b>')
   if(ctx.book.status(n)==='hurt')text+=p('「'+z.limit+'」')+b('greet/'+n,'まず、さっきの話をする','full solid')
   else text+=b('try/'+n+'/0',f[1]+'　·　'+W.first(z.neighbor)+'に見せる','full solid')+b('try/'+n+'/1',f[2]+'　·　'+W.first(z.away)+'に見せる','full')
   text+=small('一緒に選んだ仕事のしるしが、見習い帳に一枚残ります。')
  }else text+=tag('持ち主　／　'+z.name)+p(z.workplace+'で'+z.action+'。')+small('本人に会うと、この道具を使う仕事を教えてくれます。')+transport(n,true)
  text+=bar('この人の仕事の始まり',p(z.past)+small(z.shift+'　　'+z.workplace))+opts(b('person/'+n,'人となり'),b('album/0','見習い帳へ'),b('back','戻る'))
  return text
 }
 function stand(n){
  const canvas=document.getElementById('kz-craft')
  const state=page()
  state.angle??=.386;state.tilt??=.261
  const draw=()=>ctx.inspect(canvas,n,state.angle,state.tilt)
  let busy=false,held=null
  function adjust(x,y){
   state.angle+=x
   state.tilt=Math.max(-.35,Math.min(1.15,state.tilt+y))
   if(!busy){busy=true;requestAnimationFrame(()=>{busy=false;if(canvas.isConnected)draw()})}
  }
  canvas.onpointerdown=e=>{if(e.button)return;canvas.setPointerCapture(e.pointerId);held=[e.pointerId,e.clientX,e.clientY]}
  canvas.onpointermove=e=>{
   if(held?.[0]!==e.pointerId)return
   const unit=4.8/canvas.clientWidth
   adjust((e.clientX-held[1])*unit,(e.clientY-held[2])*unit)
   held=[e.pointerId,e.clientX,e.clientY]
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>held=null
  canvas.modelKey=e=>{if(!e.code.startsWith('Arrow'))return;e.preventDefault();adjust(e.code==='ArrowRight'?.25:e.code==='ArrowLeft'?-.25:0,e.code==='ArrowUp'?.12:e.code==='ArrowDown'?-.12:0)}
  canvas.ondblclick=()=>{state.angle=.386;state.tilt=.261;draw()}
  state.adjust=adjust;draw()
 }
 function album(j){
  const items=D.list().reverse(),byJob=new Map()
  for(const [n]of items){
   const job=W.rows[n-1][2]
   if(!byJob.has(job))byJob.set(job,n)
  }
  const done=items.filter(a=>a[1]>=3),pending=items.filter(a=>a[1]<3)
  head('まちの見習い帳',byJob.size+' / '+A.jobs.length+' の仕事　　'+items.length+'人に教わった')
  const slot=Math.max(0,Math.min(j,Math.max(0,Math.ceil(items.length/8)-1)))
  let text=''
  if(items.length){
   text+=tag('見せにいく　'+pending.length+'　・　返事をもらった　'+done.length)+rows([...pending,...done].slice(slot*8,slot*8+8),([n,v])=>{
    const r=D.slip(n)
    return row(n,W.profile(n).prop+'　／　'+W.first(r.who)+(v>2?'からの返事':'に見せにいく'),'class')
   })+opts(slot>0?b('album/'+(slot-1),'‹ 前へ'):'',(slot+1)*8<items.length?b('album/'+(slot+1),'次へ ›'):'')
  }else text+=p('通りで話しかけて「仕事を教わる」を選ぼう。二人の手仕事を隣の人や遠くの友人に見せると、返事がこの帳面に残ります。')
  text+=h('気になる道具から、会いにいく')+small('教わった仕事には印が付きます。同じ仕事でも、持ち主を変えると別の人に見せにいけます。')
  // Favour the present town, then a speaking resident, then the nearest name in the directory.
  const sample=new Map(),put=n=>{const key=W.rows[n-1][2];if(!sample.has(key))sample.set(key,n)}
  for(const n of ctx.cast().present)put(n)
  W.allOf[S.t].forEach(put)
  for(const n of A.selected)put(n)
  for(let n=1;n<=W.count&&sample.size<A.jobs.length;n++)put(n)
  const list=A.jobs.map(([job,verb,prop],i)=>'<button data-k="class/'+(byJob.get(i)||sample.get(i))+'" class="trade-row"><span>'+(byJob.has(i)?'✓':String(i+1).padStart(2,'0'))+'</span><span><b>'+prop+'</b><small>'+job+'</small></span><span>›</span></button>')
  return text+'<div class="kz-trades">'+list.join('')+'</div>'
 }
 function trigger(k,n,c){
  if(k==='album'){open('album',n);return true}
  if(k==='turn'){page().adjust?.(.64*n,0);return true}
  if(k==='class'){open('class',n);return true}
  if(k==='try'){
   if(S.talking!==n||page().name!=='class'||page().n!==n||ctx.book.status(n)==='hurt')throw Error('仕事の持ち主と、先に話してください。')
   const r=D.learn(n,c)
   ctx.event(n,r.action+'。'+W.name(r.who)+'にしるしを見せに行こう。');ctx.env.sound.chime();redraw()
   return true
  }
  if(k==='hand'){
   if(page().name!=='talk'||S.talking!==c||page().n!==c)throw Error('しるしを受け取る人に、直接会いに行きましょう。')
   const v=D.show(n,c);page().handed=n
   ctx.event(c,W.first(n)+'からのしるし　／　'+v.answer);ctx.env.sound.chime();redraw()
   return true
  }
  return false
 }
 return {lesson,stand,album,trigger,pick,indexLink,messageFrom,openClass}
}

