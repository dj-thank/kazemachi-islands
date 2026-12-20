import {topic,goods,games} from './sky-games.mjs'
import {ribbon} from './dockyard.mjs'
import {describeSite} from './airchart.mjs'
const {sin,cos,abs,hypot,atan2,max}=Math
const callNames='ニコ ユラ ライ ヒヨ ルカ チロ ミナ リン カイ マメ シオ テト ポポ トワ クウ ラム ナギ ソヨ モコ ハル オト スイ フウ セナ チカ キキ ミツ アサ ルル サチ'.split(' ')
const titles=['配達員','広場の案内人','空の先生','店番','旅行家']
const hello=['おかえり。風はどうだった？','こんにちは。ひと休みしていく？','いい風が吹いてるよ。','遠くから来たの？','ねえ、ちょっといい？']
const color=x=>'#'+x.toString(16).padStart(6,'0')
const localName=a=>a.localTitle||callNames[((a.id+1)*11+a.i*7)%callNames.length]
const chosen={
 name(a){return localName(a)+'と話す'}
}
export function neighbor(actors,p){
 let score=Infinity,choice=null
 for(const a of actors){
  if(!a.visible)continue
  const {x,y,z}=a.point,u=x-p.x,v=z-p.z,d=hypot(u,v)
  if(d>5.8||d<.57||abs(y-p.floor)>1.52)continue
  const facing=(u*sin(p.yaw)-v*cos(p.yaw))/d
  if(facing<(d<2.4?.67:.865))continue
  if(abs(p.pitch-atan2(y+1.16-(p.height+p.jump),d))>.62)continue
  const w=d+8*(1-facing)
  if(w<score){score=w;choice={person:a,label:chosen.name(a)}}
 }
 return choice
}
const cues=[
 '四つの風見は、左から順に揃えるのがコツだよ。',
 '一番星から順につなぐと、この街の星座になるよ。',
 'かごの中を二つずつ見て、同じ果物を探してくれる？',
 '灯台が光る順番を覚えて、船に合図を返してほしいんだ。',
 'もうすぐ出港だよ。注文に合わせて花束を作ってくれる？',
 '街のテーマを一緒に弾いてみよう。最初はドの音からだよ。',
 '本が風でばらばらに！　低い順に並べ直すのを手伝って。',
 'この先は列車の乗り換え口。曲がったレールを直してくれる？',
 '水晶に触れると隣の光も切り替わるよ。全部点けてみて。',
 '小舟を出そう。赤い浮標を二つ回ったら、旗のところが港だよ。'
]
export function conversation(actor,here,site,book){
 const {id,i,kind}=actor,role=i%5,n=topic(id),person=localName(actor)
 const places=here.services.filter(id=>id>=0),key=places[i%places.length]??here.services[0]
 const target=site(key),where=describeSite(target),fun=games[topic(key)][0]
 let action='',label='',text=''
 if(role===0){
  const job=book.job
  if(job){
   const goal=job.at===id?job.to:job.at
   text=job.at===id?'お届け先は '+describeSite(site(job.to))+' だよ。寄り道しても大丈夫。':'荷物は '+describeSite(site(job.at))+' の桟橋で待ってるよ。迎えに行く？'
   action='fly="'+goal+'"';label=job.at===id?'届けに飛ぶ':'荷物を迎えに行く'
  }else{
   text=where+' に届ける'+goods[n]+'があるんだ。運んでくれたら、10コイン渡すよ。'
   action='job="'+key+'"';label='荷物を受け取る'
  }
 }else if(role===1){
  text=book.games[id]?games[n][0]+'、もう達成したんだね。次の問題にも挑戦してみる？':cues[n]
  action='tab="play"';label=book.games[id]?'また遊ぶ':'遊んでみる'
 }else if(role===2){
  text=book.best[id]?'ここの輪くぐり、前は '+book.best[id].toFixed(2)+' 秒だったね。記録を更新してみる？':'あの雲のそばを飛んでみよう。最初は前に進むだけで、次の輪に向けて旋回するよ。'
  action='life="race"';label='輪くぐりに挑戦'
 }else if(role===3){
  text=book.gifts.includes(id)?'この街の切手、手に入れたんだね。切手帳を見てみよう。':'お店に'+goods[n]+'の切手が届いたよ。うちでしか手に入らない柄なんだ。'
  action=book.gifts.includes(id)?'tab="log"':'tab="shop"';label=book.gifts.includes(id)?'切手帳を見る':'お店を見る'
 }else{
  text=where+' へ行くところなの。「'+fun+'」が面白いんだって。いっしょに飛ぶ？'
  action='ride="'+key+'"';label='臨時便に乗る'
 }
 const jacket=color(ribbon[kind]),tone=color([0xffdb98,0x89e0d1,0xffad9d,0x9bcaf6,0xeffcff,0xfcca64][kind%6])
 const portrait=actor.localAsset&&typeof THUMBNAILS!=='undefined'?THUMBNAILS[actor.localAsset]:null
 const head=portrait?'<img src="'+portrait+'" alt="">':'<svg aria-hidden="true" viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="'+jacket+'" opacity=".13"/><path d="M19 76Q19 54 40 54Q61 54 61 76Z" fill="'+jacket+'"/><path d="M28 56L40 67 52 56Z" fill="#fff"/><circle cx="40" cy="37" r="26" fill="'+tone+'"/><path d="M18 26Q15 8 32 8L41 12Q63 5 64 24Q40 32 18 26" fill="'+jacket+'"/><circle cx="45" cy="9" r="5" fill="#ffd15b"/><g fill="#15374a"><ellipse cx="29" cy="41" rx="3" ry="4"/><ellipse cx="51" cy="41" rx="3" ry="4"/><path d="M36 49Q40 54 44 49Z"/></g><g fill="#f9807a"><ellipse cx="23" cy="48" rx="4" ry="2"/><ellipse cx="57" cy="48" rx="4" ry="2"/></g></svg>'
 return {name:person,job:titles[role],body:'<div class="talkBody">'+head+'<p>'+hello[(id+i+5)%hello.length]+'　'+text+'</p></div><div class="talkActions"><button data-life="bye" class="faint">またね</button><button data-'+action+' class="act" id="replyNow">'+label+'　→</button></div>'}
}
