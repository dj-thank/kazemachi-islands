// These are new replies for a player's trip, not dialogue from any film.
export const inks={
 藍:['#294e85','#dae6f4','深い藍'],海:['#006880','#c8edee','波の青'],栗:['#854522','#f7e3c6','栗の茶'],
 桃:['#b93f63','#fbe1e5','花の桃色'],柿:['#a84c14','#ffe6bd','柿色'],金:['#87600a','#fff1b5','麦の金'],
 菫:['#685093','#eee2fa','すみれ色'],草:['#357047','#dcefd2','若葉色'],朱:['#b23d26','#ffe0cc','あざやかな朱']
}
export function readImpressions(source){
 const ls=source.trim().split(/\r?\n/).filter(a=>!!a.trim()).map((raw,t)=>{
  const m=/^(\d{3}) (\S) ([^|<>]+)\|([^|<>]+)$/.exec(raw.trim())
  if(!m||+m[1]!==t||!inks[m[2]])throw Error('駅印 '+t)
  return m.slice(2)
 })
 if(ls.length!==501||new Set(ls.flatMap(z=>z.slice(1))).size!==1002)throw Error('駅印の重複')
 return ls
}
// Indexed by the original 24 dispositions in L.temper. The guide's
// question stays local to the person handling the die at this station.
const host=[
 'どっちがいいか、私も選んどく。当たったら、今度は私の道も歩いてよ。',
 'どっちも昔から知ってたよ。……片方は、今朝聞いたんだけどさ。',
 'あの人の話、どこまで聞いた？　……ううん、それは本人から聞く。',
 '新しい印が来たばかり。ほら、台紙は一枚あげるよ。',
 'もう押していい？　あ、ごめん。選ぶところから見てていい？',
 '切符の角、揃えておくね。この隅なら折っても読めるから。',
 '次の改札がわかる所まで一緒に行こうか。私もそこで迷うんだ。',
 '両方は入らないよ。どっちか一つ。その代わり、濃く押そう。',
 '帰って見せるときは裏からね。向こうが何て言うか、聞きたいな。',
 'ちょっと待った。印の縁が引っかかる。……よし、今ならきれいに出るよ。',
 'ほんとは二つとも取っておきたいんだ。この一枚だけなら、いいよ。',
 '薄いほうが好きだったらどうしよう。力加減、任せてもいい？',
 'どちらも、雨にぬれると泳ぎます。……うそ。ちゃんと乾かそうね。',
 '印は借り物なんだ。きょう中には返すよ。きょうこそね。',
 '二つとも？　いいよ。……ごめん、一枚に一つって書いてあった。',
 '隅にちいさく私の名前も残るよ。気づくかな。',
 '一押ししたら、そっちの街のことを一つ聞かせて。それでおしまい。',
 'こっちから押して、次は……あ、決めるのはそっちだったね。',
 'そこの細い机なら落ち着くよ。私、向こうを向いてるから。',
 '次に乗るときは窓際がいいよ。その先は……もう知ってる？',
 '音と色、裏返すと入れ替わったらいいのに。次の型で試そう。',
 '……この二つ。どっちが好きか、言いにくかったら指で教えて。',
 'あの人のために、ここまで？　いいなあ。……いちばんいい紙、出すよ。',
 '急いでる？　あと一度だけ練習させて。今度こそ、まっすぐ。'
]
const answer=[
 ['耳の勝負なら負けないつもりだった。これ、私ひとりだったら聞き逃してる。','同じところを見たはずなのに。よく見つけたね。次は私の番だ。'],
 ['すぐにわかった、って言いたいけど。二度目でやっと思い出したよ。','そこの色、ずっと覚えてるつもりだった。ちょっと違ってたな。'],
 ['誰かに聞かせたい。……誰に聞かせてもいいか、先に決めよう。','これ、人に見せていい？　名前のところは私の指で隠すから。'],
 ['大事な音が一つふえた。次はこっちの一つを持ってって。','ここに並べると、昔と今が隣同士になるよ。好きな一枚を持って帰って。'],
 ['もう一回。出だしを聞く前に、私がしゃべっちゃった。','早く見せて。……ああ、これ。ちょっと、今だけは急がないで。'],
 ['うん、ちゃんと順番に聞こえる。次に聞く人にもこの順で教えるよ。','これを朝いちばん目に入る所に貼ろう。下の隅、押さえててね。'],
 ['後ろで誰かが一緒に歩いてくれるような音だね。今なら先に歩けそう。','遠くてもわかる目印ができた。次は私が案内するよ。途中までは、ね。'],
 ['この音が残れば、今日は十分。ありがとう、またね。','これ、きれいだね。うまいこと言えないから、そう言っとく。'],
 ['ここで一度、音を止めてみて。ほら、帰ってきた感じがしない？','目を閉じて。……開けた？　私、これを一番に見せたかったんだ。'],
 ['ここ、少しかすれてる。……直さないでおこう。いい響きだ。','ここの線だけ引き直したいな。やっぱりやめた。歩いた人の線だから。'],
 ['みんなを呼ぶのはあとにして。もう一回だけ、私が最初に聞く。','少しだけ私に預けて。窓に当てたときの色は、私が一番に見たいんだ。'],
 ['止まったあと、少し待ってて。返事が遅くても、ちゃんと聞こえたよ。','褪せないうちに見せに来てくれたんだね。……何度も見ていい？'],
 ['懐かしい音には、ちょっとくしゃみが出るよ。……ほんとは今、泣きそう。','これが私の顔色だったら大変だ。……部屋の壁なら、ずっと見ていたい。'],
 ['少し借りていい？　今度は返す日をここに書いておくよ。','しばらく貸して。ちゃんと帰ってくるように、目印に私の名も書いとく。'],
 ['一緒に聞いてって頼んでもいい？　人に頼むの、慣れてなくて。','どう置くのが好き？　……今日は私の好きなほうでいいの？'],
 ['こんな小さな音も拾ったんだ。次は私の分も、少しだけ大きく。','端っこに名前もあった。ほら。……ここ、近くで見て。'],
 ['この一音にいくら付けよう。……困った。手放す気がしない。','この一枚は店に並べないよ。何と引き換えにしても少し足りないから。'],
 ['せーので聞こう。……ああ、私が合図しなくても、もう揃ってた。','こっちを表にしよう。……その向きもいいね。今日は任せてみる。'],
 ['あとで一人でもう一度聞きたい。今だけは、一緒に。','ここ、二人で見ているくらいがいいな。ほかの人は、もう少しあとで。'],
 ['音に道順をつけようよ。最初の角まで一緒に行かない？','こんな色があったら、迷っても帰れるよ。角の人にも教えてくる。'],
 ['今の音を合図に開く窓、作れそう。作りかけのあれが使えるかな。','この色の中から朝を見たら、何時に見えるかな。もう試したくなってきた。'],
 ['聞こえた？　一番小さいの。私が好きだったの、あの隙間なんだ。','……あのね。端っこの、ほとんど見えないところ。あそこが好き。'],
 ['ほかの人にも、こんなふうに聞かせた？　……そっか。この道は私のだね。','そこに誰の名前があるか、先に見ちゃった。ちゃんと私のもある。'],
 ['ちょっと待って。消えたと思ったところが、いちばん長いんだ。','乾くまで待とうよ。最後にもう一度だけ、色が変わるから。']
]
const endings={
 3266:['三つじゃなくて、一つ目で起きてたんだ。あの朝も、私より先に。','その明かり、沖からも見えたかな。今度は温室のここにも、小さくひとつ。'],
 3265:['あの階段、小さい足で上ると、途中で一回休むんだよね。そこに鉢を置こう。','小さいほうから見ると、空じゃなくて窓なんだ。割れた鉢の線も、覗く場所をつくって残そう。'],
 3383:['足音が二人ぶん。次は一緒に上がれる幅に切ってみるよ。','空と窓が両方入る高さ、そこの板に印をつけとこうよ。'],
 3627:['向こうの歌の続き、今度は梨を切った音で返せないかな。','あの窓の暗さなら、刺繍の糸は一本だけ、明るくする。'],
 3039:['落ちたら音がわかるんだ。私は撮れるまでの間、光のほうを見ててみる。','あの丸い跡みたいに、光があったところだけ、写真に残らないかな。'],
 1146:['夜勤の人、帰りは片手にお弁当だったね。リボンの端、こっちに長くしとく。','窓の外でも受け取れるって、いいよね。花を渡す台もちょっと下げたいな。'],
 46755:['読むのが遅くてもいいところなんだよ。私のかごも、ここに置いて待とう。','ここのひさし、もっと長いと思ってた。手紙一枚がぬれない長さなんだね。'],
 7:['向こうで蓋を開けたのがわかる。音は通して、光だけ止める布にしたいな。','青い布の向こうの湯気、まだ先に着くんだ。これ、夜番の人にも見せたい。'],
 1557:['針を引く間があったでしょ。次の一拍、そこは音符を書かないことにした。','あの天幕の継ぎ目なら、楽譜を折っても、次の行が見えるかもしれない。'],
 996:['終点でこの蓋を開けたら、ここで包んだときと同じ音がするかな。','端を少し空けてくれたんだ。終点の絵を描く場所、まだあるね。'],
 49940:['波が引いたときだけ太鼓を鳴らすでしょう。私も一度、揺れが止まるのを待って線を引く。','叩かずにいる間の太鼓を覚えてきたんだね。こっちも、動かなかった時間を残そう。'],
 3372:['その足音の高さからも空が見えるように、夜だけ椅子を一脚、こっちへ。','窓が入るのは小さいほうか。厨房からも見えるように、椅子をもう少し寄せてみる。'],
 50000:['聞こえた。手紙が着いたあとの音。隣に座るの、今日は私からでもいい？','誰も座っていないとき、この席は遠くの街までつながって見えるんだ。']
}
export function ticketOffice(W,poems,saved){
 const valid=n=>Number.isInteger(n)&&n>=1&&n<=W.count
 const index=n=>W.L.people[n-1][11]
 const cache=new Map(),trips=new Map(),want=new Map(),stations=new Map()
 const story=n=>{
  if(!valid(n))throw Error('住民番号を確かめてください。')
  if(cache.has(n))return cache.get(n)
  const z=W.profile(n),local=z.t===z.origin
  const route=local?[[z.t,null],[z.t,null]]:z.paths
  const stops=route.map(([t,e],i)=>{
   const finish=i===route.length-1
   const at=W.allOf[t]
   // Never invent an old friend. Today's guide is a resident who can actually
   // be met. Prefer the established local neighbour or the cross-town friend.
   const who=finish?n:local?z.neighbor:z.vt===t?z.away:at[((Math.imul((z.seed^(i+123))>>>0,2654435761)>>>0) % at.length)]
   return {t,who,finish,edge:e,line:e==null?'':W.A.edges[e][0],role:finish?'本人':local?'ご近所':who===z.away?'ひと駅先の友人':'今日の案内人'}
  })
  const a={n,z,stops,local}
  if(cache.size>=1500)cache.delete(cache.keys().next().value)
  cache.set(n,a);return a
 }
 function travel(n){
  const a=story(n),begun=trips.has(n),track=trips.get(n)||'',i=track.length
  const done=begun&&i===a.stops.length
  return {...a,begun,track,done,i,next:done?null:a.stops[i]}
 }
 function store(n,b){
  const a=story(n),old=trips.get(n)
  if(old!=null){
   const next=a.stops[old.length]
   if(next)want.get(next.who)?.delete(n)
   trips.delete(n)
  }
  trips.set(n,b)
  const next=a.stops[b.length]
  if(next){
   if(!want.has(next.who))want.set(next.who,new Set())
   want.get(next.who).add(n)
  }
  for(let j=old?.length||0;j<b.length;j++){
   const t=a.stops[j].t
   stations.set(t,(stations.get(t)||0)|(b[j]==='s'?1:2))
  }
 }
 function restore(rows){
  if(!Array.isArray(rows))return
  for(let i=0;i<Math.min(rows.length,W.count);i++){
   const v=rows[i]
   if(!Array.isArray(v)||v.length!==2)continue
   const [n,b]=v
   if(!valid(n)||typeof b!=='string'||!/^[sc]{0,9}$/.test(b))continue
   const a=trips.get(n)
   if((a==null||b.length>a.length&&b.startsWith(a))&&b.length<=story(n).stops.length)store(n,b)
  }
 }
 restore(saved)
 const nextFor=n=>Array.from(want.get(n)||[]).reverse()
 function begin(n,speaker){
  if(!valid(n)||n!==speaker||trips.has(n))throw Error('始発のきっぷは、本人に会って受け取ります。')
  store(n,'');return travel(n)
 }
 function punch(n,speaker,t,side){
  const x=travel(n)
  if(!x.begun||x.done||x.next.who!==speaker||x.next.t!==t||!['s','c'].includes(side))throw Error('次の駅と、押してくれる人を確かめてください。')
  store(n,x.track+side);return travel(n)
 }
 const word=(t,k)=>poems[t][k==='s'?1:2]
 function closeLine(n,track){
  const o=story(n),s=track[0]==='s'?0:1
  const clause=(endings[n]||answer[index(n)])[s]
  const ending=word(o.z.t,track.at(-1)),first=word(o.z.origin,track[0])
  return {first,ending,clause,effect:track.at(-1)==='s'?'もう一度聞かせて。':'あと少し、明るいところにかざしていい？'}
 }
 return {poems,story,travel,begin,punch,nextFor,restore,closeLine,word,stations,question:n=>host[index(n)],list:()=>[...trips]}
}
