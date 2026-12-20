import {stamp,tripPrint} from './stamp-desk.mjs'
export function travelPages(ctx,k){
 const {tickets:T,W,state:S,env,C}=ctx
 const {b,p,h,bar,row,tag,opts,rows,small,bubble,actor,head,transport,open,redraw,page,locate,message,saveFile}=k
 const pad=(n,l=3)=>String(n).padStart(l,'0')
 const near=(n,t)=>S.talking===n&&S.t===t&&ctx.here(n).t===t&&ctx.figures().get(n)
 const seats=()=>T.list().reverse()
 const half=(x)=>x.i+' / '+x.stops.length
 const go=(v,w)=>{
  const z=W.profile(v.who),r=C.publicStop(v.who,z.start,0)
  const atGate=S.t===r.t,situation=ctx.figures().get(v.who)
  const byHand=situation&&near(v.who,v.t)&&ctx.book.status(v.who)!=='hurt'
  const method=atGate?'歩いて':'列車で'
  if(byHand)return b('railpass/'+w,'ここで駅印を選ぶ　›','full solid')
  const phrase=method+W.first(v.who)+'に会う　→'
  const to='go/'+v.who+'/0/'+r.time+'/'
  const now=atGate&&situation?.visible&&situation?.place
  const current=now&&Math.hypot(situation.place.x-env.state().runner.p.x,situation.place.z-env.state().runner.p.z)<5.37
  const call=current?b('greet/'+v.who,'すぐそばの'+W.first(v.who)+'に声をかける　›','solid full'):b(to+'walk',phrase,'solid full')
  return call+(current?'':small('勤務日の '+W.time(z.start)+' に合わせます。着いたら名前を押すか E で話しかけてください。'))+
   opts(b(to+'place','入口から会う'),b('person/'+v.who,'別の時間を選ぶ'))
 }
 const mark=(t,side,v=true,tap=false)=>{
  const tone=side==='c'?'色':'音'
  return '<canvas role="img" width="224" height="224" class="kz-press'+(tap?' punch':'')+'" data-ward="'+t+'" data-kind="'+side+'" data-ink="'+(v?'on':'off')+'" aria-label="'+W.short(t)+'の'+tone+'の駅印"></canvas>'
 }
 const routeLabel=x=>x.local?x.z.oldAddress+'から今の家まで':W.short(x.z.origin)+'から'+W.short(x.z.t)+'まで'
 function title(n){
  const x=T.travel(n)
  return b('railpass/'+n,'あの日のきっぷ　·　'+(x.done?'旅の一枚を見る':x.begun?'続きから　'+half(x):x.local?'前の家の話':'引っ越しの道をたどる')+'　›','full rail')
 }
 function counter(){
  const list=seats(),counts=list.filter(([n,track])=>track.length===T.story(n).stops.length)
  return b('passes/0','きっぷ帳　·　'+(list.length?'旅の途中 '+(list.length-counts.length)+'　届いた '+counts.length:'あの日のきっぷ')+'　›','full rail')
 }
 function ready(n){
  const seen=T.nextFor(n)
  if(!seen.length)return ''
  const top=seen.slice(0,2)
  let out=''
  for(let m of top){
   const q=T.travel(m),at=q.next?.t
   if(at!==S.t){
    out+=b('railpass/'+m,W.first(m)+'のきっぷ　·　'+W.short(at)+'で押せます　→','full rail')
   }else if(ctx.book.status(n)!=='hurt')out+=b('railpass/'+m,(n===m?'最後の駅印を一緒に押す':W.first(m)+'のきっぷに駅印をもらう')+'　›','solid full')
  }
  if(seen.length>top.length)out+=b('passes/0/for/'+n,'ほかのきっぷ　'+(seen.length-top.length)+' 枚　→','full')
  return out
 }
 function artwork(x){
  const z=x.z
  return '<section class="kz-stub"><div><span>そらいろ線　・　'+z.id+'</span><b>'+z.name+'</b><small>'+(x.local?'同じ街の、二つの住所':W.short(z.origin)+'　→　'+W.short(z.t))+'</small></div><div class="kz-window">'+(x.i?mark(x.stops[x.i-1].t,x.track.at(-1),true,page().fresh):mark(z.origin,'s',false))+'<small>'+half(x)+'</small></div></section>'
 }
 function card(n){
  const x=T.travel(n),{z,stops,i,track,done,next}=x
  const talk=x.begun&&next&&near(next.who,next.t),self=S.talking===n
  const here=page(),who=next?.who
  const side=t=>t==='s'?'音':'色'
  head(done?'おかえり、'+W.first(n):'あの日のきっぷ',z.name+'　／　'+(x.local?'街の中の旅':(stops.length-1)+'区間の旅'))
  let text=artwork(x)
  if(!x.begun){
   text+=tag('一緒にたどる道　／　'+z.resident)+p(z.originText)+p(z.reason)
   text+=bubble('「'+(x.local?'引っ越す前も、この街にいたよ。':'前は'+W.short(z.origin)+'にいたよ。')+z.keepsake+'、今も取ってあるんだ。'+(x.local?'ここのこと、もう一度教えてくれない？':'今のあの街、どんなだろう。')+'」',W.first(n)+'の話')
   if(self){
    if(ctx.book.status(n)==='hurt')text+=p('「'+z.limit+'」')+b('greet/'+n,'先に、さっきの話をしよう','solid full')
    else text+=b('issue/'+n,'きっぷを受け取る　→','solid full')
   }else text+=h('最初に本人からきっぷを受け取ろう')+transport(n,true)
   text+=small('ひと駅ごとに、今そこで暮らす人に会います。音か色、どちらか一つの印を選んで、最後は本人のところへ。')
  }else if(done){
   const y=T.closeLine(n,track)
   text+=tag('始発から持ってきたもの')+p('「'+y.first+'」')
   text+=bubble('「'+y.clause+'」',z.name+'の返事',true)
   text+=small('最後にもらった'+side(track.at(-1))+'の印　·　'+y.ending)+p('「'+y.effect+'」')
   text+=b('printpass/'+n,'きっぷを一枚の絵にする　↓','full solid')
   text+=small('顔、駅印、道順と返事が入ったPNGを保存します。')+b('bells/'+n,'駅印を順に鳴らす　♪','full')
   text+=opts(b('passes/0','きっぷ帳'),b('person/'+n,'人となり'),b('close','通りへ戻る'))
  }else{
   const town=W.townInfo(next.t)
   if(page().fresh&&i>0){
    const s=stops[i-1],letter=track[i-1]
    text+=tag(W.name(s.who)+'からもらった'+side(letter)+'の印')+p('<strong>'+T.word(s.t,letter)+'</strong>')
   }
   if(talk){
    text+=tag(next.finish?'終点　・　'+W.short(next.t):'第'+(i+1)+'の印　・　'+town.title)
    text+=p(town.story)
    text+=bubble('「'+T.question(who)+'」',W.name(who)+'　／　'+W.profile(who).job)
    if(ctx.book.status(who)==='hurt')text+=p('「'+W.profile(who).limit+'」')+b('greet/'+who,'さっきの話に戻る','full solid')
    else{
     text+='<div class="kz-picks">'+['s','c'].map(letter=>{
      return b('imprint/'+n+'/'+i+'/'+letter,mark(next.t,letter)+'<span><b>'+(letter==='s'?'音の印':'色の印')+'　›</b><small>'+T.word(next.t,letter)+'</small></span>','impress')
     }).join('')+'</div>'+small('一枚のきっぷには、この場所でどちらか一つ。押した印と旅の順番を覚えます。')
    }
   }else{
    text+=h((next.finish?'終点　／　':'次の印　／　')+town.title)
    text+=row(who,next.role+'　·　'+W.profile(who).job)
    text+=go(next,n)
    text+=bar('この街の小さな出来事',p(town.story))
   }
   if(i)text+=b('bells/'+n,'ここまでの駅印を鳴らす　♪','full')
   text+=small('途中で別の街を歩いても大丈夫。旅の記録の「きっぷ帳」から続きを開けます。')
  }
  text+=h(x.local?'昔の家から、今の家へ':'引っ越したときの道順')
  text+='<ol class="kz-journey">'+stops.map((s,j)=>{
   const label=x.local?(j?z.address:z.oldAddress):W.short(s.t)
   return '<li'+(j===i?' aria-current="step"':'')+'>'+mark(s.t,track[j]||'s',!!track[j])+'<div>'+
    (s.line?tag(s.line+' で'):'')+'<strong>'+label+'</strong>'+small(W.name(s.who)+'　／　'+(track[j]?T.word(s.t,track[j]):s.role))+'</div></li>'
  }).join('')+'</ol>'
  text+=bar('昔の仕事　／　'+z.oldJob,p(z.prior)+small('いまの暮らし　·　'+z.job+'　／　'+z.resident))
  text+=opts(b('person/'+n,'好きなものと仲間'),b('passes/0','きっぷ帳'),b('back','戻る'))
  return text
 }
 function album(arg=0){
  const opt=page().arg||{},who=opt.for||0
  const full=seats(),all=who?T.nextFor(who):full.map(a=>a[0])
  const size=9,off=Math.max(0,Math.min(Math.floor((all.length-1)/size)*size,arg||0))
  head('きっぷ帳',who?W.name(who)+'に頼める印':'そらいろ線　／　旅の記録')
  let text=tag('音と色の駅印　　'+T.stations.size+' / 501 の街')
  text+=b('stampbook/'+S.t,'駅印を開く　／　次の街を探す　›','full solid')
  if(T.stations.size){
   text+='<div class="kz-drawer">'+Array.from(T.stations).reverse().slice(0,10).map(([t,f])=>b('stampbook/'+t,mark(t,(f&1)?'s':'c'),'','aria-label="'+W.town(t)+'の話'+(f===3?'（音と色）':'')+'"')).join('')+'</div>'
  }
  const section=all.slice(off,off+size)
  if(section.length)text+=h('きっぷ　'+(off+1)+'–'+(off+section.length)+' ／ '+all.length)+rows(section,n=>{
   const x=T.travel(n)
   return row(n,x.done?'届いた　·　'+routeLabel(x):half(x)+'　次は'+W.short(x.next.t)+'で'+W.first(x.next.who)+'と','railpass')
  })
  const more=n=>'passes/'+n+(who?'/for/'+who:'')
  text+=opts(off>0?b(more(off-size),'‹ 前の9人'):'',off+size<all.length?b(more(off+size),'次の9人 ›'):'',who?b('passes/0','全員のきっぷ'):'')
  text+=h('あの人が今の街へ来た道を、たどってみる')
  text+=p('まずは本人に会い、話の中で「あの日のきっぷ」を選びましょう。途中の駅では、今ここに暮らす人から駅印をもらえます。')
  const pick=[...new Set([W.townInfo(S.t).first,3266,50000,104])]
  text+=rows(pick,n=>row(n,routeLabel(T.story(n)),'railpass'))
  text+=small('道順は住民の来歴に基づきます。今の案内人は、この旅で出会う人です。過去に一緒に旅をしたとは限りません。')
  return text+opts(b('search','ほかの人の名前で探す','solid'),b('diary','旅の記録へ'))
 }
 function collection(t){
  if(!Number.isInteger(t)||t<0||t>500)t=S.t
  const reg=Math.ceil(t/10),first=reg?reg*10-9:0,all=reg?10:1
  const town=W.townInfo(t),group=Array.from({length:all},(_,i)=>first+i)
  const have=T.stations.get(t)||0
  const total=Array.from(T.stations.values()).reduce((k,z)=>k+(z===3?2:1),0)
  head('駅印を集める',T.stations.size+' / 501 の街　・　'+total+' / 1002 の印')
  const name=i=>!i?'000　大環港':pad(i*10-9)+'–'+pad(i*10)+'　'+W.townInfo(i*10).zone
  let html='<div class="kz-where">'+b('stampbook/'+(reg===0?491:Math.max(0,first-10)),'‹','','aria-label="前の地域"')+
  '<select aria-label="地域を選ぶ" id="kz-sector">'+Array.from({length:51},(_,i)=>'<option value="'+(i?i*10-9:0)+'" '+(i===reg?'selected':'')+'>'+name(i)+'</option>').join('')+'</select>'+
   b('stampbook/'+(reg===50?0:reg===0?1:first+10),'›','','aria-label="次の地域"')+'</div>'
  html+='<div class="kz-drawer select">'+group.map(j=>{
   const f=T.stations.get(j)||0
   return b('stampbook/'+j,mark(j,(f&1)?'s':'c',!!f)+'<small>'+pad(j)+(f===3?' ✓':'')+'</small>','','aria-label="'+W.town(j)+'　'+(['印なし','音','色','両方'][f])+'" aria-pressed="'+(j===t)+'"')
  }).join('')+'</div>'
  html+=h(town.title)+p(town.story)
  html+='<div class="kz-picks">'+['s','c'].map((side,i)=>{
   const on=!!(have&(1<<i))
   return '<div class="impress">'+mark(t,side,on)+'<b>'+(i?'色の印':'音の印')+'</b><small>'+(on?T.word(t,side):'これから')+'</small></div>'
  }).join('')+'</div>'
  if(have===3)html+=tag('二つ揃いました　／　'+town.tradition)+p(town.festival)
  const n=[town.first,...W.allOf[t]].find(n=>!T.travel(n).done)??town.first
  html+=h('この街で駅印をもらえる旅')+row(n,routeLabel(T.story(n)),'railpass')+small('最初に本人のきっぷを受け取り、道順に沿って出会った人から印をもらおう。同じ街を違う人と訪ねると、もう一つの印も集められます。')
  html+=opts(b('person/'+n,'この人に会う','solid'),b('town/'+t,'街の人を探す'),b('passes/0','きっぷ帳'))
  return html
 }
 function illustrate(paper){
  const zone=paper.querySelector('#kz-sector')
  if(zone)zone.onchange=()=>{page().n=+zone.value;redraw();document.getElementById('kz-sector').focus({preventScroll:true})}
  for(const cv of paper.querySelectorAll('canvas.kz-press')){
   const t=+cv.dataset.ward,side=cv.dataset.kind
   stamp(cv.getContext('2d'),112,112,224,t,W.townInfo(t).kind,side,T.poems[t][0],cv.dataset.ink==='on')
  }
 }
 function play(x,single=false){
  const seq=Array.from(x.track,(q,i)=>({t:x.stops[i].t,tone:q==='c'}))
  if(!seq.length)return
  if(!env.sound.pref.effect||!env.sound.pref.enabled){
   if(!single)message('音の設定で効果音を有効にすると駅印が鳴ります。')
   return
  }
  env.sound.imprints(single?[seq.at(-1)]:seq).catch(()=>message('駅の合図を鳴らせませんでした。'))
 }
 function trigger(key,n,i,s,f){
  if(key==='stampbook'){
   if(page().name==='stampbook'){page().n=n;redraw()}else open('stampbook',n)
   return true
  }
  if(key==='railpass'){open('railpass',n);return true}
  if(key==='passes'){open('passes',n,false,i==='for'?{for:+s}:{});return true}
  if(key==='issue'||key==='imprint'){
   const x=T.travel(n),person=key==='issue'?n:x.next?.who
   if(page().name!=='railpass'||page().n!==n||!person||S.talking!==person||!ctx.figures().get(person)||ctx.book.status(person)==='hurt')throw Error('会いに行って、まず話を聞いてみましょう。')
   if(key==='issue'){T.begin(n,S.talking);ctx.event(n,'あの日のきっぷを受け取った。');page().fresh=false;redraw();return true}
   if(+i!==x.i||!near(person,x.next.t))throw Error('次の印を頼む相手が変わりました。')
   const got=T.punch(n,person,S.t,s)
   ctx.event(person,got.done?x.z.name+'にきっぷを届けた。':W.short(S.t)+'　·　'+T.word(S.t,s))
   page().fresh=true;redraw();play(got,true);return true
  }
  if(key==='printpass'){
   tripPrint(ctx,n).then(c=>c.toBlob(file=>{
    if(file){saveFile('あの日のきっぷ_'+W.id(n)+'_'+W.name(n)+'.png',file);message('旅の一枚を書き出しました。')}
    else message('画像にできませんでした。もう一度お試しください。')
   },'image/png')).catch(()=>message('きっぷの絵を作れませんでした。'))
   return true
  }
  if(key==='bells'){play(T.travel(n));return true}
  return false
 }
 return {card,album,collection,title,counter,ready,illustrate,trigger}
}
