import {clockAt} from '../work/voyager/bloomnight/almanac/core.mjs'
import {voyageAt} from '../work/voyager/bloomnight/tide/voyage.mjs'
const get=s=>document.querySelector(s)
let en=new URL(location.href).searchParams.get('lang')==='en',view=1
const txt=(ja,eng)=>en?eng:ja
const write=(selector,value)=>{const e=get(selector);if(e.textContent!==value)e.textContent=value}
const pad=(n,s=2)=>String(n).padStart(s,'0')
const path=(search='',hash='')=>KZ_GAME+'Kazemachi-Islands.html?lang='+(en?'en':'ja')+search+hash
const tour=[
 {code:'023',slug:['夜市で会う','Meet'],title:['夜市の入口で、\nきみを待つ。','Meet me at\nthe market.'],
  caption:['星降りの花市場','Starfall Flower Market'],desc:['金の星がついたら、仲間が着いた合図。手を振り返すと、ふたりの間に小さな星の橋が架かります。','Find your companion by their gold star. Wave to each other and a little bridge of stars will light up between you.'],
  alt:['コハクとフミが夜市の門に着く','Kohaku and Fumi arrive at the market gate.']},
 {code:'023 → 469',slug:['空を飛ぶ','Fly'],title:['空の向こうで、\n待ち合わせ。','See you on\nthe other side.'],
  caption:['星降りの花市場 上空','High over the market'],desc:['500の街と、大きな港がひとつ。金魚の飛行船を追い越して、まだ知らない誰かの住む街へ。','Five hundred towns and one great harbour. Catch up with the goldfish airship and follow the sky rails into someone else’s hometown.'],
  alt:['金色の翼をひらいたコハクとフミが金魚の飛行船とすれ違う','Kohaku and Fumi glide past a goldfish airship.']},
 {code:'469',slug:['街に降りる','Land'],title:['次の街には、\nどんな声？','Listen to a\nnew town.'],
  caption:['波音の図書の塔','Surfside Library Tower'],desc:['水色の橋を渡ったら、音の郵便局へ。住人の声に耳を澄ませて、次の誰かに手紙を届けよう。','Cross the blue bridge and listen in at the Sound Post. Pick up a letter from someone who lives here and take it to the next town.'],
  alt:['水色の橋が時計塔のある街に延びている','A pale blue footbridge leads to the clock tower.']}
]
const steps=[
 [['サーバーを起動','同じ場所にある Kazemachi-Islands-Server-v8 フォルダーで Start-Windows.cmd を開きます。Windows 以外では node server.mjs を実行します。'],['Start the server','Open Start-Windows.cmd in the Kazemachi-Islands-Server-v8 folder, or run node server.mjs from that folder.']],
 [['花市場で切符をつくる','下のボタンで023へ。9 キーか画面の時計から「いま」→「待ち合わせ」→「発券してリンクをコピー」を選びます。'],['Issue a ticket at the market','Use the button below to visit 023. Press 9 or select the clock, then Now → Meet up → Create & copy link.']],
 [['もうひとつの窓で合流','別のブラウザのアドレス欄にリンクを貼り、「切符を使う」を選びます。F でふたりとも飛んだら「折り鳥を放つ」を試してみてください。'],['Meet in the other window','Paste the link into a separate browser profile. Select Join this trip, then press F in each window. Look for Send birds when you are close.']]
]
function tick(){
 const t=Date.now(),c=clockAt(t),v=voyageAt(t)
 write('#clock',pad(Math.floor(c.minute/60))+':'+pad(c.minute%60))
 write('#phase',txt('群島時刻　','Island time · ')+c.phaseLabel[en?'en':'ja'])
 const dial=get('.clock i').style
 dial.setProperty('--minute',c.minute%60*6+'deg')
 dial.setProperty('--hour',c.minute*.5+'deg')
 write('#whaleText',txt('寄港中　','At port ')+pad(v.town,3)+'　'+KZ_STOPS[v.town])
}
function show(id){
 view=id
 tour.forEach((scene,i)=>{
  const img=get('#scene'+i),btn=get('[data-step="'+i+'"]')
  img.hidden=i!==id;img.alt=txt(...scene.alt)
  btn.setAttribute('aria-current',String(i===id))
  btn.querySelector('strong').textContent=txt(...scene.slug)
  btn.querySelector('span').textContent=txt(...scene.caption)
 })
 const s=tour[id]
 write('#headline',txt(...s.title))
 write('#description',txt(...s.desc))
 write('#label',txt('ふたりの旅　／　','TWO TRAVELLERS　/　')+pad(id+1))
 write('#number',s.code+'　'+txt(...s.caption))
 write('#walk span',id===2?txt('469を歩く','Visit 469'):txt('ひとりで歩く','Play solo'))
 get('#walk').href=path('','#night/'+(id===2?'469':'023'))
}
function render(){
 document.documentElement.lang=en?'en':'ja'
 document.title=txt('風待ち群島　旅の入口','Kazemachi Islands · Start here')
 write('#language',txt('EN','日本語'))
 get('#language').lang=en?'ja':'en'
 get('#language').setAttribute('aria-label',txt('Switch to English','日本語に切り替える'))
 get('#close').setAttribute('aria-label',txt('閉じる','Close'))
 get('#slides').setAttribute('aria-label',txt('旅の場面','Travel scenes'))
 get('.feature').setAttribute('aria-label',txt('群島の風景','Island scenes'))
 write('#group span',txt('ふたりで遊ぶ','Play together'))
 write('#choices',txt('今日は、何をしよう。','Where shall we go?'))
 write('#all span',txt('501か所の出発案内','Browse 501 stops · JP'))
 get('#all').href=KZ_GAME+'Departures.html'
 get('#wardrobe').href=path('&visit=wardrobe')
 write('#wardrobe strong',txt('自分の姿で旅に出る','Choose your avatar'))
 write('#wardrobe span',txt('着替え・自分の GLB / VRM','Try on a GLB or VRM'))
 get('#whale').href=path('&visit=whale')
 write('#whale strong',txt('星鯨号に灯りを送る','Light the Star Whale'))
 get('#post').href=path('&visit=radio&town=023')
 write('#post strong',txt('ホタルの手紙を届ける','Carry Hotaru’s letter'))
 write('#post span',txt('そらいろ線で水灯台へ','Ride the sky train to the lighthouse'))
 write('#info',txt('PC版　　WASD で歩く　／　F で飛ぶ　／　0 で視点を変える　／　9 で旅券を開く','Desktop　·　WASD to move　·　F to fly　·　0 for camera　·　9 for your pass'))
 get('#tips').href=KZ_GAME+'START-HERE.txt'
 write('#tips span',txt('遊び方と保存','Controls and saves'))
 write('#meetLabel',txt('このPCで、ふたり旅。','Two travellers, one PC.'))
 write('#intro',txt('Node.js 22.13 以降と、ふたつのブラウザを使います。片方をプライベートウィンドウにしても遊べます。','Use Node.js 22.13 or later and two browser profiles. One can be a private window.'))
 get('#how').replaceChildren(...steps.map(pair=>{
  const [title,copy]=pair[Number(en)]
  const item=document.createElement('li'),block=document.createElement('div'),b=document.createElement('b')
  b.textContent=title
  const description=KZ_SERVER==='portable/'?copy.replace('Kazemachi-Islands-Server-v8','portable'):copy
  block.append(b,document.createTextNode(description));item.append(block);return item
 }))
 get('#port').href='http://127.0.0.1:4173/?lang='+txt('ja','en')+'#night/023'
 write('#port span',txt('起動後に花市場へ','Open the market after starting'))
 write('#scope',txt('切符は30分間有効。参加者どうしで今いる街を共有します。この設定でつながるのは同じPCだけです。','Tickets last 30 minutes. Participants share their current town. This setup is local to this computer.'))
 get('#manual').href=KZ_SERVER+'START-HERE.txt'
 write('#manual span',txt('起動と接続について','Server instructions'))
 tick();show(view)
}
for(const btn of document.querySelectorAll('#slides button'))btn.addEventListener('click',()=>show(Number(btn.dataset.step)))
get('#slides').addEventListener('keydown',e=>{
 if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
 e.preventDefault()
 const n=e.key==='Home'?0:e.key==='End'?2:(view+(e.key==='ArrowRight'?1:2))%3
 show(n);get('[data-step="'+n+'"]').focus()
})
get('#language').addEventListener('click',()=>{en=!en;render()})
get('#group').addEventListener('click',()=>get('#meet').showModal())
get('#close').addEventListener('click',()=>get('#meet').close())
get('#meet').addEventListener('click',e=>{
 const r=get('#meet').getBoundingClientRect()
 if(e.target===get('#meet')&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))get('#meet').close()
})
render();setInterval(tick,1000)
