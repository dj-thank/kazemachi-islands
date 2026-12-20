import {makeHome} from './bay-house.mjs'
import {openLens} from './bay-light.mjs'
import {keeps} from './districts.mjs'
import {recollect} from './nextdoor.mjs'
import {tableCard,twinCard} from './table-card.mjs'
const views=['全景','好物','思い出','窓の外','仕事の棚','趣味の札','青い糸','赤い糸']
const hint=['部屋の気になる場所を選んでみてください。','皿のすぐそば','前の家から小さな棚へ','窓を開けると','上の段に昔の仕事、下に今の仕事','戸にかけた好きなこと','前の家の窓飾り','今の家の窓飾り']
const clamp=(x,r)=>Math.max(-r,Math.min(r,x))
const sign=(x,y,z)=>'<div class="room-quote"><b>'+x+'</b><span>'+y+'</span><p>「'+z.replaceAll('「','『').replaceAll('」','』')+'」</p></div>'
const wide=(name,data)=>'<div class="'+name+'">'+data+'</div>'
const wrap=(first,title,body,note='')=>wide('home-text',first+'<h3>'+title+'</h3>'+body+note)
const hands=['包みを持って','包みを持って','返事をもらいに','分け合った','話し直す','仲直りした']
function words(d,what,a){
 const {me:z,g,town}=d,{p,small,tag}=a
 if(what===0)return wrap(tag(z.age+'歳　・　'+z.resident),z.name+'の家',p('今の家に'+z.homeTerm+'。'+g.name+'とは'+z.memento+'。'),small(z.temper+'。'+z.fault))
 if(what===1)return wrap(tag('ひと皿目　／　'+z.name),z.food,sign(z.name,'食卓で',d.detail),d.done||d.received?p(g.name+'の好物は'+(z.food===g.food?'、同じ'+z.food:g.food)+'。')+small('「'+d.latter+'」'):'')
 if(what===2)return wrap(tag(z.originText),z.keepsake,sign(z.name,'飾ってある理由',d.memento)+p(z.reason)+p(a.onset(d.n)),small(z.move))
 if(what===3)return wrap(tag(town.zone+'　・　'+town.tradition),town.title,p(town.story)+p(town.festival),small('よく通る場所　／　'+z.pass+'　・　'+z.workplace))
 if(what===4)return wrap(tag('上段　／　'+z.oldJob),z.oldJob+'から、'+z.job+'へ',p(z.prior)+tag('下段　／　'+z.shift)+p('今は'+z.workplace+'で、'+z.prop+'を使って'+z.action+'。'),small(z.past))
 return wrap(tag('休みの日の楽しみ'),z.leisure,sign(z.name,'ひとりの時間',d.pastime)+p('最近、気になっているのは「'+z.subject+'」。'),small(z.wish))
}
export function tablePages(ctx,a){
 const {W,state:S,kitchen:K,env}=ctx
 const {b,p,h,bar,row,tag,opts,rows,small,bubble,head,open,redraw,page,message,saveFile,live}=a
 a.onset=n=>recollect(W,n).onset
 let rig=null
 const link=n=>{
  const d=K.describe(n)
  return b('supper/'+n,'<span><i aria-hidden="true">⌂</i> お隣の食卓　'+(d.both?'お返しも一緒に':d.title||d.me.food)+'</span><span>›</span>','full visit-home')
 }
 const inbox=n=>{
  const m=W.rows[n-1][9],s=K.status(m),r=K.status(n)
  const owner=K.waiting(s)?m:r===4?n:0
  if(!owner)return ''
  const d=K.describe(owner)
  return '<section class="intro">'+tag(d.tense?'まだ、話し直せる':'隣の家から　／　'+d.me.name+'のおすそわけ')+
   p(d.tense?'「'+d.no+'」':d.me.food+'を預かっています。')+
   b('supper/'+owner,d.tense?'もう一度話す　→':d.g.name+'に手渡す　→','lit full')+'</section>'
 }
 function indexLink(){
  let total=0,wait=0
  for(let [,v] of K.list())if(K.stable(v))total++;else wait++
  return b('suppers','<span>お隣の食卓　'+(wait?'途中 '+wait+'件　・　':'')+(total?total+'軒でごちそうさま':'好物をひと皿')+'</span><span>›</span>','full visit-home')
 }
 function index(){
  const db=K.list().reverse(),queue=db.filter(v=>!K.stable(v[1])),done=db.filter(v=>K.stable(v[1]))
  head('お隣の食卓','ご近所の記録　／　'+done.length.toLocaleString('ja-JP')+' 軒で分け合いました')
  const roomrow=([n,s])=>row(n,(s?hands[s]+'　・　':'')+W.profile(n).food+'　→　'+W.name(W.rows[n-1][9]),'supper')
  let text=p('食卓からその人の話を聞いて、隣の家へ、好物をひと皿。休日の夕方には、踊り場で二人に会えます。')
  if(db.length){
   let j=page().offset||0
   const all=[...queue,...done]
   text+=h('途中 '+queue.length.toLocaleString('ja-JP')+' 件　／　'+(j+1)+' – '+Math.min(j+10,db.length)+' 件目')+rows(all.slice(j,j+10),roomrow)+opts(j?b('turnplate/'+(j-10),'‹ 前の10件'):'',j+10<db.length?b('turnplate/'+(j+10),'次の10件 ›'):'')
  }
  const picks=[...new Set([S.focus,...S.visited.slice(-4).reverse(),...W.A.selected.slice(0,5),104,50000].filter(v=>ctx.C.valid(v)))]
  return text+h('知っている人の家')+rows(picks,n=>roomrow([n,K.status(n)]))+b('search','名前や好きなものから探す　→','solid full')
 }
 function meet(n,verb){
  const f=ctx.figures()?.get(n),r=env.state().runner?.p
  if(f?.visible&&f.place&&r&&Math.hypot(f.place.x-r.x,f.place.z-r.z)<5.45)return b('callhome/'+n,verb+'　→','solid full')
  return b('go/'+n+'/1/1065/walk','休日 17:45　'+W.first(n)+'に会いに行く　→','solid full')+opts(b('go/'+n+'/1/1065/place','踊り場から始める'),b('plan/'+n,'いつもの道'))
 }
 function errand(d){
  const {n,me:z,g,offered,done,tense,state}=d
  const target=offered?g.n:n,near=S.talking===target,hurt=ctx.book.status(target)==='hurt'
  let text=''
  if(done){
   text+=tag(d.both?'二つの食卓':state===5?'話し直したふたり':'隣の戸が開いた')+
    (state===5?sign(z.name,'もう一度',d.sorry):'')+sign(g.name,z.food+'を受け取って',d.response)
   if(d.both)text+=p(z.food===g.food?'同じ好物を食べ比べて、ひと口ずつ、交代で。':z.food+'と'+g.food+'。二つの家の味がそろいました。')
   else text+=small('「'+d.latter+'」')
   if(d.other===4||!d.received&&d.other!==0)text+=b('supper/'+g.n,'お返しの続きへ　→','solid full')
   else text+=b('supper/'+g.n,(d.both?'お隣の家を見る':'今度は'+W.first(g.n)+'の食卓へ')+'　→','solid full')
   const pair=ctx.figures().get(n),r=pair?.at&&ctx.figures().slots[pair.at.i^1]
   if(pair?.a.type==='near'&&r?.n===g.n&&r?.a.type==='near')text+=b('pair/'+n,'今、踊り場で話していること','full')
   else text+=b('go/'+n+'/1/1065/place','17:45　踊り場の二人に会う','full')
  }else{
   if(tense)text+=tag('渡すのを一度やめた二人')+sign(g.name,'戸口で',d.no)
   else if(offered)text+=tag('おすそわけを預かりました')+p('<b>'+z.food+'</b>を、'+g.name+'に。')+small('選んだこと　・　'+d.choices[state-1])
   else text+=tag((d.received?'お返しに、':'')+g.name+'へ　／　'+z.food)+sign(z.name,'ひとつ相談',d.ask)
   if(near&&hurt)text+=small('さっきの相談が、まだ気になるみたい。')+b('talkagain/'+target,W.first(target)+'と先に話し直す　→','solid full')
   else if(near){
    if(tense)text+=b('mend/'+n,'「'+d.sorry+'」','solid full')
    else if(offered)text+=b('plate/'+n,'今、'+W.first(g.n)+'に手渡す　→','solid full')
    else text+=d.choices.map((s,i)=>b('offer/'+n+'/'+i,s,'full choose-home')).join('')
   }else{
    text+=small((offered?'受け取る人':tense?'もう一度誘う人':'用意する人')+'と通りで会って、食卓の話を続けます。')
    text+=meet(target,W.first(target)+'に声をかける')
   }
  }
  return wide('home-story',text)
 }
 function voice(d,k){
  if(!live)return ''
  const items=[]
  const read=(n,topic,label)=>items.push(b('voice/'+n+'/'+topic,label,'lit'))
  if(k>=6){read(d.n,k===6?'origins':'today','窓飾りの話');return '<section class="voicebox">'+opts(...items,b('pause','停止'))+'<small id="kz-speaking" role="status">このPCのCPUで合成します。</small></section>'}
  if(!d.offered&&!d.done&&!d.tense)read(d.n,'invite',W.first(d.n)+'の相談')
  if(k===1)read(d.n,'snack','好物の話')
  if(k===2)read(d.n,'token','前の家の話')
  if(k===5)read(d.n,'hobby','休日の話')
  if(d.state===5)read(d.n,'secondtry','もう一度')
  if(d.response)read(d.g.n,d.tense?'later':d.state===5?'finally':'grateful',W.first(d.g.n)+'の返事')
  if(d.done&&(!d.both||k===1))read(d.g.n,'thanks','そのあと')
  if(!items.length)return ''
  return '<section class="voicebox">'+tag('声を聴く　／　Irodori')+opts(...items,b('pause','停止'))+'<small id="kz-speaking" role="status">合成はこのPCで行います。</small></section>'
 }


 function paired(z){
  const v=recollect(W,z.n),other=z.g,side=v.role===1?'最初の話':'もう一つの話',tone=v.role===1?'s':'c'
  let text=tag(v.when+'　・　'+z.me.relation)+'<h3>'+v.title+'</h3>'+sign(z.me.name,side,v.voice)
  text+=b('across/'+other.n,'隣の'+W.first(other.n)+'から聞く　→','solid full')
  if(live)text+='<section class="voicebox">'+opts(b('voice/'+v.n+'/window',W.first(v.n)+'の声で聞く','lit'),b('pause','停止'))+'<small id="kz-speaking" role="status">語りはこのPCで合成します。</small></section>'
  text+=h('隣り合って'+v.term)+p(v.anchor)+small(z.me.name+'　／　'+v.onset)
  text+=bar(W.short(z.me.t)+'　・　'+(tone==='s'?'音の印':'色の印'),p(ctx.tickets.word(z.me.t,tone))+small(z.me.name+'と'+z.g.name+'は、'+z.me.memento+'。'))
  text+=opts(b('supper/'+v.n,'食卓の話に戻る'),b('person/'+v.n,z.me.name+'の一日'),b('close','通りに戻る'))
  return text
 }
 const solo=d=>({...d,offered:false,tense:false,done:false,received:false,both:false})
 function twin(n){
  const v=recollect(W,n)
  const card=twinCard(ctx,(d,i)=>{
   const canvas=document.createElement('canvas')
   canvas.width=1248;canvas.height=832
   const a=solo(d),world=makeHome(W,a),lens=openLens(env.renderer,a,W,world)
   try{lens.photo(canvas,world.shots[0],{t:i?2.45:1.61,yaw:(i?-.021:.021),tilt:0,still:true,reduced:true})}
   finally{lens.dispose()}
   return canvas
  },v)
  card.toBlob(file=>{
   if(!file){message('書き出せませんでした。');return}
   saveFile('ふたつの戸_'+W.id(v.first)+'_'+v.title+'.png',file)
   message('二人の記憶を一枚に並べました。')
  },'image/png')
 }
 function windPair(d,k){
  const where=keeps(W,d.n),t=ctx.tickets
  const z=d.me
  const pick=wide('windlet',where.map((q,i)=>b('sight/'+(i+6),'<i></i><span>'+q.ribbon+'　／　'+q.when+'<b>'+q.label+'</b></span>','wind-'+i,'aria-pressed="'+(k===6+i)+'"')).join(''))
  if(k<6){
   let note=where[0].different?'引っ越した道を、青から赤へ。':where[0].native?'同じ街で家を移ったので、柄はおそろい。':'違う街でも同じ地域。二つの飾りは同じ柄。'
   return pick+small(note)
  }
  const q=where[k-6],other=where[1-(k-6)]
  const mark=t.word(q.t,k===6?'s':'c')
  const intro=k===6?z.originText:z.address+'に住んで'+z.homeTerm+'。'
  return tag(q.title+'　・　'+q.when)+'<h3>'+q.label+'</h3>'+sign(z.name,q.place+'の窓飾り',q.line)+
   voice(d,k)+pick+h(q.topic)+p(q.custom)+small(intro)+
   bar('通りで覚えたこと　／　'+mark,p(q.story)+
    opts(b('sight/3','窓全体を見る'),b('town/'+q.t,'この街の人を探す'),b('railpass/'+z.n,'あの日のきっぷ'),b('sight/0','食卓に戻る')))
 }
 function side(d,k){
  if(k>=6)return windPair(d,k)
  const {me:z,g}=d,home=words(d,k,a),story=errand(d)
  const v=recollect(W,d.n)
  const memory=b('remember/'+d.n,'<span>ふたつの戸　／　'+v.title+'</span><span>›</span>','full visit-home')
  return (k===0?story+memory+home:k===3?windPair(d,k)+home+story+memory:home+story+memory)+voice(d,k)+bar('戸を出て、もう少し',opts(b('person/'+z.n,z.name+'のこと'),b('supper/'+g.n,'隣の'+W.first(g.n)+'の家'),b('suppers','おすそわけの記録'),b('close','通りへ戻る')))
 }
 function room(n){
  const d=K.describe(n),{me:z}=d,k=page().lens||0
  head(z.name+'の食卓',z.place+'　／　'+z.address)
  if(page().arg==='twins'){
   head('ふたつの戸　／　'+z.name,z.place+'　／　'+z.address)
   return '<section class="home-window"><div class="home-model"><canvas id="kz-table" width="900" height="600" tabindex="0" role="img" aria-label="'+z.name+'の部屋"></canvas></div>'+
   '<div class="home-tools twins">'+b('paircard/'+n,'二人を一枚の絵葉書に','lit')+b('centre','角度を戻す','link')+'</div>'+
   small('今の部屋を借りて、二人が覚えている同じ日のことを聞きます。')+'</section><section class="home-page" tabindex="0" aria-label="それぞれの記憶">'+paired(d)+'</section>'
  }
  return '<section class="home-window"><div class="home-model"><canvas id="kz-table" width="900" height="600" tabindex="0" role="img" aria-label="'+z.name+'の家。左右上下の矢印で向きを変えられます。"></canvas></div>'+
    '<div class="home-strip" role="group" aria-label="部屋を見る位置">'+views.slice(0,6).map((s,i)=>b('sight/'+i,s,'','aria-pressed="'+(i===(k>=6?3:k))+'"')).join('')+'</div>'+
    '<div class="home-tools">'+b('housecard/'+n,'この部屋を絵葉書に','lit')+b('centre','角度を戻す','link')+
    '<span id="kz-home-hint">'+hint[k]+'</span></div>'+small('話をもとに再現した、ある休日のひととき。部屋をドラッグすると角度が変わります。')+
    '</section><section class="home-page" tabindex="0" aria-label="食卓での会話">'+side(d,k)+'</section>'
 }
 function clear(){
  if(!rig)return
  cancelAnimationFrame(rig.raf)
  rig.lens.dispose()
  env.sound.cancel()
  rig=null
 }
 function mount(n){
  const canvas=document.getElementById('kz-table'),d=K.describe(n)
  const story=page().arg==='twins',home=story?solo(d):d
  const world=makeHome(W,home),lens=openLens(env.renderer,home,W,world)
  const w=canvas.clientWidth
  canvas.width=w>560?1050:w>410?810:684;canvas.height=canvas.width*2/3
  const o=rig={n,d,canvas,world,lens,yaw:0,tilt:0,when:performance.now(),t:0,prev:0,raf:0,k:page().lens||0,grab:null,needs:true}
  function draw(now){
   if(rig!==o||!canvas.isConnected)return
   const reduced=env.state().reduced,reading=page().reading
   if(!document.hidden&&(o.needs||(!reduced&&now-o.prev>=(o.grab?31:54)))){
    const speaker=reading&&env.sound.residentPlaying?.(reading)?reading:0
    o.t+=o.prev?Math.min(.165,(now-o.prev)*.001):0
    lens.photo(canvas,world.shots[o.k],{t:o.t,yaw:o.yaw,tilt:o.tilt,speaker,mouth:speaker?env.sound.mouth?.(speaker)??-1:-1,reduced})
    o.needs=false;o.prev=now
   }
   o.raf=requestAnimationFrame(draw)
  }
  draw(performance.now())
  const turn=(x,y)=>{
   o.yaw=clamp(x,[.145,.211,.211,.092,.109,.074,.17,.17][o.k])
   o.tilt=clamp(y,[.07,.109,.079,.055,.051,.039,.06,.06][o.k])
   o.needs=true
  }
  canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   o.grab={i:e.pointerId,x:e.clientX,y:e.clientY,tx:o.yaw,ty:o.tilt,moving:false}
   canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
   const g=o.grab;if(!g||g.i!==e.pointerId)return
   const dx=g.x-e.clientX,dy=e.clientY-g.y
   if(Math.abs(dx)+Math.abs(dy)>5)g.moving=true
   if(g.moving)turn(g.tx+dx*.00156,g.ty+dy*.00131)
  }
  canvas.onpointercancel=canvas.onlostpointercapture=()=>{o.grab=null}
  canvas.onpointerup=e=>{
   const g=o.grab;if(!g||g.i!==e.pointerId)return
   o.grab=null
   if(g.moving||Math.abs(g.x-e.clientX)+Math.abs(g.y-e.clientY)>5)return
   const r=canvas.getBoundingClientRect(),w=Math.min(r.width,r.height*1.5),h=w/1.5
   const x=(e.clientX-r.left-(r.width-w)*.5)/w,y=(e.clientY-r.top-(r.height-h)*.5)/h
   if(x<0||x>1||y<0||y>1)return
   const a=world.cfg.s<0?x:1-x
   if(story)return
   if(o.k===3&&y<.51&&x>.14&&x<.87)return change(x<.5?6:7)
   if(o.k>=6)return change(3)
   if(o.k)return change(0)
   if(y>.142&&y<.331&&x>.337&&x<.663&&Math.abs(x-.5)>.046)return change(x<.5?6:7)
   if(y>.47&&y<.84&&a>.335&&a<.69)change(1)
   else if(a>=.69)change(y>.524?2:4)
   else if(a<.283)change(5)
   else if(y>.073&&y<.53)change(3)
  }
  canvas.modelKey=e=>{
   const q={ArrowLeft:[-.025,0],ArrowRight:[.025,0],ArrowUp:[0,.019],ArrowDown:[0,-.019]}[e.key]
   if(q){turn(o.yaw+q[0],o.tilt+q[1]);e.preventDefault()}
   if(e.key==='Home'){turn(0,0);e.preventDefault()}
  }
 }
 function change(k){
  const o=rig
  if(!o||!Number.isInteger(k)||k<0||k>=views.length)return
  page().lens=k;page().reading=0
  a.stop()
  o.k=k;o.yaw=o.tilt=0;o.grab=null;o.needs=true
  for(const btn of document.querySelectorAll('.home-strip button'))btn.setAttribute('aria-pressed',btn.dataset.k==='sight/'+(k>=6?3:k)?'true':'false')
  document.getElementById('kz-home-hint').textContent=hint[k]
  const scroll=document.querySelector('#kz-paper .home-page')
  scroll.innerHTML=side(o.d,k);scroll.scrollTop=0
  if(k===6||k===7)document.getElementById('kz-paper').scrollTop=0
  if(!env.state().reduced)o.canvas.animate([{opacity:.8},{opacity:1}],{duration:185,easing:'ease-out'})
 }
 function trigger(k,n,i){
  if(k==='supper'){open('supper',n);return true}
  if(k==='suppers'){open('suppers');return true}
  if(k==='turnplate'&&page().name==='suppers'){page().offset=n;redraw();return true}
  if(!rig||page().name!=='supper')return false
  if(k==='remember'){open('supper',n,false,'twins');return true}
  if(k==='across'&&page().arg==='twins'&&n===rig.d.g.n){page().n=n;page().reading=0;redraw();return true}
  if(k==='paircard'&&n===rig.n){twin(n);return true}
  if(k==='sight'){change(n);return true}
  if(k==='centre'){rig.yaw=rig.tilt=0;rig.needs=true;return true}
  if(k==='talkagain'||k==='callhome'){
   const owner=rig.n
   ctx.hello(n,true)
   if(k==='callhome'&&S.talking===n)open('supper',owner)
   return true
  }
  if(n!==rig.n)return false
  if(k==='housecard'){
   const canvas=tableCard(W,rig,views)
   canvas.toBlob(file=>{
    if(!file){message('今回は絵葉書を作れませんでした。');return}
    saveFile('お隣の食卓_'+W.id(n)+'_'+W.name(n)+'.png',file)
    message('絵葉書を一枚、書き出しました。')
   },'image/png')
   return true
  }
  if(!['offer','plate','mend'].includes(k))return false
  const actor=S.talking,hurt=!actor||ctx.book.status(actor)==='hurt'
  const d=k==='offer'?K.send(n,actor,i,hurt):k==='plate'?K.accept(n,actor,hurt):K.mend(n,actor,hurt)
  const where=d.g.name+'へ　・　'+d.me.food
  const record=k==='offer'?where+'を預かった。':k==='mend'?d.g.name+'と話し直した。':d.tense?d.me.name+'ともう一度話す。':d.me.name+'と'+d.me.food+'を分け合った。'
  ctx.event(actor,record);env.sound.chime()
  page().lens=0;redraw()
  return true
 }
 return {room,index,indexLink,link,inbox,mount,trigger,clear}
}
