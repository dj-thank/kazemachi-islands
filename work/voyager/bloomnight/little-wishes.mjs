// Wish numbers are the stable IDs in the resident calendar, not random dialogue.
// Each item is also a physical movement available in a three-part clockwork model.
import {issued,realWishes} from './editions.mjs'
import {dreams} from './postmarks.mjs'
import {say} from './language.mjs'
const wishes=[
 ['朝と夜の相席','A table between shifts','bench tea moon','「コーヒーが冷める前に、おはようとおやすみが言えた。」','“Good morning and good night, before the coffee got cold.”'],
 ['乗り換え駅の外','Beyond the ticket gate','train alley bread','「乗り換えに二十分。パン屋まで、往復で十五分。」','“Twenty minutes to change trains. Fifteen to the bakery and back.”'],
 ['光を数える丘','The hill of windows','houses glass star','「右から七つ目。あれ、うちの台所だよ。」','“Seventh from the right. That’s our kitchen.”'],
 ['はじめての近道','My secret shortcut','path bridge tree','「明日は、きみの知ってる道を教えてね。」','“Tomorrow you can show me a shortcut of your own.”'],
 ['同じ場所でもう一枚','Same spot, twelve hours later','shop camera sun','「ほら、窓に映った雲だけが違う。」','“Look. Only the cloud in the window has changed.”'],
 ['発車のワルツ','The departure waltz','train clock notes','「終点までに、もう一番つくれそう。」','“We’ve got time for another verse before the last stop.”'],
 ['見送りの手品','A trick for the platform','ship flag star','「ほどけない結び方、やっと見せられた！」','“I finally showed them the knot that won’t come undone!”'],
 ['誰かの手の跡','Little acts of care','book tools ink','「この小さな絵が好き。開店前に、椅子を拭くところ。」','“My favorite picture is the one of her wiping the chairs before opening.”'],
 ['路地に名前を','A name for the lane','alley sign bird','「『小鳥横丁』。これで、手紙が届くね。」','“Sparrow Lane. Now the post can find us.”'],
 ['次のひとに一曲','Pass the tune along','piano notes bird','「知らない人が、二番を歌ってくれたよ。」','“A stranger sang me the second verse.”'],
 ['道草をする日','A day to get lost','path tree sea','「あの角を間違えたら、海が見えた。」','“That wrong turn gave us a view of the sea.”'],
 ['最後の見開き','The last two pages','book ink ship','「ページを閉じても、船は走り続けるんだ。」','“Even when the book is shut, that ship keeps sailing.”'],
 ['ふたりで返す本','The borrowed book','alley book flag','「返した本の間から、ふたり分の古い切符。」','“We found two old tickets tucked between the pages.”'],
 ['落とし物の場所','Where we found it','path sign umbrella','「やっぱり、この傘の色だった。よかった。」','“That was the color of the umbrella. What a relief.”'],
 ['雨の待合室','The rain shelter','shelter bench rain','「水たまりに屋根が映ってるよ。」','“You can see the roof in the puddles.”'],
 ['いちばん静かな客席','A concert for one','piano bench moon','「拍手はひとりぶん。ちゃんと聞こえた。」','“One pair of hands. I could hear every clap.”'],
 ['道具の里帰り','A tool comes home','shop tools heart','「作った人が持つと、道具まで嬉しそう。」','“In its maker’s hands, even the tool looks happy.”'],
 ['古い取っ手の風車','A windmill of old handles','tools mill wind','「あの取っ手、風をつかむのが上手だったんだ。」','“I never knew those handles were so good at catching wind.”'],
 ['五分のベンチ','Five spare minutes','bench tree tea','「五分でも、並んで座るにはじゅうぶんだね。」','“Five minutes is enough to sit together.”'],
 ['音のしないお祭り','The quiet festival','gate lantern bloom','「花火の代わりに、花がひらいたよ。」','“The flowers opened right when the fireworks would have started.”'],
 ['街の一日','From opening to closing','shop clock moon','「朝の店で借りた袋、夜のお店で返せたよ。」','“I returned the morning shop’s bag at the last shop open.”'],
 ['反対側の一日','On the other side','houses bridge clock','「向こうの窓から見ると、私の机ってちっちゃい。」','“My desk looks tiny from across the street.”'],
 ['指でたどる地図','A map for my fingertips','path tree bell','「角を曲がるところ、指先でもわかる。」','“My fingers know just where to turn.”'],
 ['窓に似合う色','A color for the window','shop bloom glass','「この色、夕暮れにもよく似合う。」','“That color suits the sunset, too.”'],
 ['まだ見ぬ終点','The end of the line','train book sea','「窓の外の続き、描き足してくれてありがとう。」','“Thanks for drawing what lies beyond the train window.”'],
 ['片手の花束','A one-handed bouquet','bloom ribbon heart','「もう片方の手で、さよならを言えるね。」','“Now I’ve got a hand free to wave goodbye.”'],
 ['ひとひらの楽譜','A song on a single sheet','book piano notes','「最後の音まで、両手で弾けたよ。」','“I could play with both hands, right down to the last note.”'],
 ['消えない灯台','A light at daybreak','tower camera sun','「朝の一枚に、ちゃんと灯りが残ってる。」','“Our light is still there in the morning photograph.”'],
 ['ひびの星座','Fine lines','bloom ink star','「鉢はあの子に、星座はこの紙に。」','“The pot goes home. Its constellation stays on paper.”'],
 ['朝に残す夜','A little night for morning','glass moon bloom','「おかえり。東の窓に、夜を少し残しておいたよ。」','“Welcome home. I saved you a little night in the east window.”'],
 ['窓を向く椅子','Chairs by the window','bench tea star','「厨房の人も、星を見ながらごはんにできる。」','“Now the cooks can have supper under the stars, too.”'],
 ['同じ高さの星','Stars at eye level','step glass star','「小さい子の、一番星を見つけた声がした！」','“A little voice called out when the first star appeared!”'],
 ['梨の最初の音','The first slice','tree pear notes','「あの音、果樹園まで持って帰りたいな。」','“I want to take that sound all the way back to the orchard.”'],
 ['空のかご','The scent of the journey','basket pear wind','「かごはもう空っぽ。でも、梨の匂いがする。」','“The basket’s empty. It still smells of pears.”'],
 ['二本の潮の線','Two lines on the tide','sea ship ink','「下の線が潮。上で笑ってるのが、ぼくだよ。」','“The lower line is the tide. That wobbly one is me laughing.”'],
 ['港の初便','First post from the harbor','mill ship heart','「乗せた手紙は、次の街で朝を迎えるよ。」','“Your letter will wake up in another town.”']
]
export const things={
 bench:['ベンチ','Bench'],tea:['お茶','Tea'],moon:['三日月','Crescent'],train:['列車','Train'],alley:['路地','Alley'],bread:['パン','Bread'],houses:['窓','Windows'],glass:['色ガラス','Stained glass'],star:['一番星','First star'],path:['小道','Path'],bridge:['橋','Bridge'],tree:['木陰','Tree'],shop:['小さな店','Shop'],camera:['カメラ','Camera'],sun:['朝日','Sunrise'],clock:['時計','Clock'],notes:['旋律','Melody'],ship:['空飛ぶ船','Airship'],flag:['旗','Flag'],book:['絵本','Book'],tools:['道具','Tools'],ink:['ペン','Pen'],sign:['道しるべ','Signpost'],bird:['小鳥','Bird'],piano:['ピアノ','Piano'],sea:['波','Waves'],umbrella:['傘','Umbrella'],shelter:['屋根','Roof'],rain:['雨粒','Raindrops'],heart:['手紙','Letter'],mill:['風車','Windmill'],wind:['そよ風','Breeze'],gate:['お祭りの門','Gate'],lantern:['提灯','Lanterns'],bloom:['夜咲きの花','Moonflowers'],ribbon:['リボン','Ribbon'],bell:['鈴','Bell'],tower:['灯台','Lighthouse'],step:['踏み台','Steps'],pear:['梨','Pear'],basket:['かご','Basket']
}
export function suite(t,W){
 const [n,m,role,w]=t?issued[t]:[W.allOf[0][0],0,-1,35]
 const [jp,en,keys,a,b]=wishes[w]
 const resident=W.name(n)
 const request=t?say(realWishes[w],dreams[w]):say('次の街に、港の灯りをひとつ届けたい。','I want to send one of our harbor lights to the next town.')
 return {w,t,n,role,m,resident,jp,en,title:say(jp,en),items:keys.split(' '),line:say(a,b),request}
}
export const palette=[
 [0xffb476,0xef6268,0xffe7a2,0x10576b],
 [0x64e9d7,0x2785bd,0xfff2bc,0x12586a],
 [0xd9a7ff,0x8067c4,0xfdd09a,0x293674]
]
export const schemes=['012','021','102','120','201','210']

