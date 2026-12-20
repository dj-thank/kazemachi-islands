import {keeps} from './districts.mjs'
import {recollect} from './nextdoor.mjs'
import {kitchenLine,stories} from './kitchen-stories.mjs'
// A paired scene has a stable speaker order no matter which face the player
// noticed first. Each turn is separately addressable for the reading desk.
const lane=[
 ['鉢、半分しか濡れてないよ。','そりゃそうだよ。あとの半分は君の番だもの。'],
 ['あれ、鍵を預けたっけ。','朝まで持っていたい？　今日はもう帰ろうよ。'],
 ['この絵、道が一本足りない。','小さい頃は、あそこまでひとりじゃ行けなかったからね。'],
 ['今日、こっちのほうが広くない？','売り物がはみ出してる。真ん中に線を引いとこうか。'],
 ['しおり、さっきより一枚多かったよ。','一番を決めるの、どうしても無理だった。'],
 ['作文の、あの一行、言ってもいい？','ここで？　じゃ、私も覚えてるとこ、言うよ。'],
 ['そこ、もう半音、高くできる？','つられて歌っちゃうよ。窓、閉めよう。'],
 ['班長、お茶にしましょう。','まだ班長か。ここでその名前を呼ぶの、君だけだよ。'],
 ['雨だよ、向かいの家、窓開いてる！','向かいって……うちだ。あ、シャツ取り込んでくる。'],
 ['今日は近いほうを通ってもいい？','うん。帰りに二回、遠回りしようね。'],
 ['いち、に、さん、右！','それ私の右。向かい合うと逆だって、毎年言ってるのに。'],
 ['この青いボタン、どこかで見たよ。','そりゃね。君の上着、下から二つめがない。'],
 ['あのカップ、また欠けちゃった。','欠けたところを合わせたら、やっとおそろいだね。'],
 ['芽が出てる。呼びに行ったのにいなかったよ。','私も呼びに行ってた。ちゃんと同じ芽を見た？'],
 ['今日は椅子、引かせてよ。','それじゃ、いっせいので座ろうか。せえの。'],
 ['雲に耳、あったよね？','こっちの絵、耳はないけど、しっぽがあるよ。']
]
const rail=[
 ['改札の前で、どんな音がした？','ぱたぱたって。走って迎えに来てくれたでしょう。'],
 ['きのうの夕焼け、何色くれる？','降りる直前の一色。切符の裏に、ちょっと塗ってきた。'],
 ['見て。市場で一番小さい包み。','ちっちゃい！　開ける前に、二人の手にのせてみよう。'],
 ['あの看板、「ただいま」の先が読めない。','帰りは反対の窓だよ。そこからならあと一文字見える。'],
 ['絵日記、そっちで最後の頁だよ。','じゃあ裏表紙、あけとこうね。次の一冊への地図を描く。'],
 ['この街で「お先に」って言うと、どう返すの？','今度の帰りに言ってみてよ。ちゃんと答えるから。'],
 ['一駅ぶん、どこまで読んだ？','二行。何度も読み直したんだ。ちょっといいとこでね。'],
 ['昔の広場、場所わかった？','道が残ってたんだ。低い壁のとこだけ、石の色が違った。'],
 ['あ、雨の音、録ってきた？','ごめん。降りだしたらうれしくて、最初に私の声が入った。'],
 ['見せて、きのうの空。いっせいの、せ。','雲が、ちょうどこっちからそっちへ行ったんだね。'],
 ['その紙袋、ずっと探してたやつだよ。','持ち手を折らずに来たよ。席、ひとつ使いそうだった。'],
 ['きょう窓の向こうに、いくつ見えた？','三つ数えたところで、誰かが手を振ってくれた。そこでおしまい。'],
 ['ひと筆の島、つながった？','最後の橋だけ途中だよ。次の便で続きを描こう。'],
 ['預けた道具、使ってくれる人、いた？','うん。使い方をちょっと変えてね。音を聞かせたいな。'],
 ['さっきの曲がり角、きれいだったね。','帰りは左を見てて。今いるこの通りが、少しだけ見えるよ。'],
 ['もうあと五分。次に会うのはいつにする？','今度は、私のほうから行くよ。おやつの時間がいい。']
]
const respond=[
 'うん。だから今度は、こっちから始めさせてよ。','教えてよ。知ってるふりをして、ずっと気になってた。','聞くだけにしよう。私たちの話だって、そうしてほしいし。',
 '先に手を洗ってくる。どれがいちばんのお気に入り？','あ、そこで止めて。二人で始めたかったんだ。','これは元の場所がいい。前からそこにあったから。',
 'それで早く来てくれたんだ。次は私が先に来る。','ちょうど困ってたんだ。助かったよ。','目を閉じるのは一秒。今日はそれ以上は待てないよ。',
 '半分ずつ試さない？　別の答えが出るかもしれないし。','いちばん大きいの一つ、返してくれたら座れるよ。','もちろん。ほら、ちゃんと会えたね。',
 'うん。でも、もう一回言ってくれたら笑うかも。','今度うちに戻してね。置いてた所に、まだ跡があるんだ。','予定があるなら、先にそっち。私のほうは明日でもいいよ。',
 '見えるよ。少し前に出たら、顔も見える。','じゃ、今日の分は私。次はちゃんと二人で分けようね。','私、まだ。最後まで聞いてくれたら、思いつきそう。',
 'いいよ。この辺で、風向きでも見てる。','わかる。だけど、せっかくだから一緒に歩いてよ。','待って。きのうの続きをどっちが持つか、先に決めようよ。',
 '私のほうは覚えてないかも。もう一度、並べてみる？','うん。ねえ、今度から隣に来て、直接聞いてよ。','三回目。もうそろそろ、今のままで見せて。'
]
const morning=[
 ['おはよう。まだあったかい、ここの土。','おはよう。さっきまで抱えて、ひびを押さえてたんだ。'],
 ['この鉢、ひびのところだけ、朝になってるよ。','そこだけ、夜の間に金を入れたの。内緒ね。'],
 ['あと少しで、影がこの線を越すね。','私の寝る時間だ。こっちの窓は、もうちょっと待ってね。'],
 ['じゃ、いってきます。……あ、そっちは、おやすみか。','ううん。帰るところで、おはようって言われるの、好きだよ。']
]
export function exchange(W,B,a,b,m){
 if(!a||!b||!a.a.who.includes(b.n)||!b.a.who.includes(a.n)||a.a.t!==b.a.t||a.a.spot!==b.a.spot)return null
 const friend=a.a.type==='meet',club=a.a.type==='club'
 const A=W.profile(a.n),D=W.profile(b.n)
 let x=a.n<b.n?A:D,y=x.n===a.n?D:A
 if(friend&&x.t===a.a.t)[x,y]=[y,x]
 if(club&&B.visitCircle(x.n).host===y.n)[x,y]=[y,x]
 const first=W.first(x.n),other=W.first(y.n),mood=W.L.people[x.n-1][11]
 let lines,label=x.relation
 if(club){
  const craft=B.visitCircle(x.n);label=x.crewName
  if(craft.progress>=2)lines=[craft.result,'帰るの、ちょっともったいないね。',x.crewClose,'じゃ、みんなに見せてから帰ろう。']
  else if(craft.progress===1)lines=['「'+craft.choice+'」にしたよ。',craft.comment,'ここ、最後のところ、頼める？','うん。ちゃんと隣で見ててね。']
  else lines=[craft.prompt,'「'+craft.options[0]+'」かな。','「'+craft.options[1]+'」のほうも、ちょっと見てみたいよ。','じゃあ、まだ来てない人にも声をかけよう。']
 }else if(friend){
  label=x.line+' の友人'
  lines=[...rail[W.rows[x.n-1][13]],'今日のおやつは、'+x.food+'を持って来たよ。','あのね、私も'+y.food+'を持ってきたんだ。半分ずつにしよ。']
  if(x.food===y.food)lines[3]='同じもの、持ってきちゃった。ここのと、そっちの、食べ比べようよ。'
  if(a.a.spot==='駅の改札前')lines=[...rail[15],'今度は、'+W.short(x.t)+'でね。','うん。降りたら、いちばんに名前を呼ぶよ。']
  else if(a.a.spot.endsWith('の前'))lines=[lines[2],lines[3],lines[0],lines[1]]
 }else if(x.n===3265&&y.n===3266&&m>=299&&m<315){
  ;[x,y]=[y,x]
  const k=Math.floor((m-299)/4)
  lines=[...morning[k],...morning[(k+1)%4]];label='交代の朝'
 }else{
  const link=W.rows[x.n-1][10]
  label=x.relation
  lines=[...lane[link],x.aside,respond[mood]]
 }
 if(!club){
  const owner=[x,y].find(z=>B.status(z.n)!=='ask')
  if(owner){
   if(owner===y)[x,y]=[y,x]
   const z=x,s=B.status(x.n),q=z.quest
   lines=(s==='hurt'?[q[5],'聞いてたよ。一緒にもう一回、話してみよう。',z.limit,'うん。今日は急がないようにする。']:
    s==='agree'?[B.events[x.n].healed?q[6]:q[4],q[7],W.first(z.away)+'にも知らせたいな。','便りなら、今のうちに。そうだ、一緒に書こう。']:
    s==='passed'?['便り、もう着いたかな。','こっちが何度窓を見ても、早くは着かないよ。','そう言いながら、窓のとこにいる。','うん。そうだね。']:
    ['返事が来たよ。',q[8],'ずっと取っておきたいね。','誰かが通るたび、あの屋根を見上げるよ。'])
   label='あの話の続き'
  }
 }
 return {first:x.n,other:y.n,label,turns:lines.map((line,i)=>({n:i%2?y.n:x.n,line}))}
}
export function scenes(W,n,topic){
 if(topic==='origins'||topic==='today')return keeps(W,n)[topic==='origins'?0:1].line
 if(topic==='window')return recollect(W,n).voice
 if(stories.includes(topic))return kitchenLine(W,n,topic)
 const z=W.profile(n),q=z.quest
 return {work:z.task,news:z.words,like:z.curio,aside:z.aside,open:z.open,ask:q[1],hurt:q[5],agree:q[4],repair:q[6],answer:q[8],neighbor:W.profile(z.neighbor).quest[7],post:W.profile(z.away).quest[8]}[topic]
}
export const parts='work news like aside open ask hurt agree repair answer neighbor post'.split(' ').concat(stories,'window','origins','today')

