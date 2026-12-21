import {palm,playPage,handheldTabs,mainTabs,departures,stationLink,traveller} from './handheld.mjs'
import {cardDesk} from './postcard.mjs'
import {districtVessels,livery} from './air-mail.mjs'
import {stalls,seats,standFor} from './pier.mjs'
import {routeFor,acts,isMain,theatres,code,topicFor} from './route.mjs'
import {icon,crest} from './symbols.mjs'
import {english as en,say,place,htmlText as esc,two,$,hhmm,spots,label,hints,verbs} from './language.mjs'
import {stallsDone} from './passport.mjs'
import {species,pigment} from './pond.mjs'
import {shapeName,colorName,flavorName} from './studio-art.mjs'
import {shell,fishGame,chimeShop,lanternShop,iceShop,button as btn,actionRow as row,heading as h,tip,small} from './stand-games.mjs'
import {notes as pitch,jpNotes} from './score.mjs'
const types={shell,fish:fishGame,ice:iceShop,music:chimeShop,lantern:lanternShop}
const select=k=>document.querySelector('#yo-panel [data-yo="'+k+'"]')
const inRow=s=>'<div class="yo-shelf">'+s+'</div>'
const towns=[['工房','Workshops'],['天文台','Observatory'],['市場','Market'],['港町','Harbour'],['花園','Gardens'],['音楽街','Music'],['古書街','Library'],['鉄道街','Railway'],['工芸街','Crafts'],['風の港','Sailmakers']]
const legendTitles=[['仕立てて、打ち上げる','Design a show'],['空を泳ぐ魚を集める','Scoop the stars'],['12音を並べる','Compose a melody'],['誰かのために作る','Serve a customer'],['隣の街まで運ぶ','Carry a letter'],['願いを浮かべる','Make a wish'],['ゴンドラから見渡す','Ride above town'],['特等席から眺める','Watch fireworks']]
const stallInfo=(k,i,book,alt)=>'<button class="yo-stall" type="button" data-yo="'+k.id+'" style="--store:'+['#ff9a61','#53dcde','#a7b8ff','#ffabbe','#c4a9ff','#ffda78','#80e7ce','#ffac8a'][i]+'"><span class="yo-emblem">'+icon(k.id,28)+'</span><span><b>'+label(k)+'</b><small>'+say(...legendTitles[i])+'</small></span>'+(book.earned(k.id)?icon('check',16):'')+'</button>'
export function fairGuide({api,path,book,notes,notice,show,call,guests}){
 const {people,life}=api,{ctx}=people,{W,env,state}=ctx
 const panel=$('yo-panel'),page=$('yo-page'),tabs=$('yo-tabs'),data=book.data
 let current='',game=null,currentPage=0,q='',matches=[],portrait=0,lastFocus=''
 function town(n){return esc(place(W,n,true))}
 function city(n){return esc(place(W,n))}
 function lift(k,v,ic,desc){
   return '<button type="button" data-yo="'+k+'" class="yo-feature"><span>'+icon(ic,25)+'</span><span><b>'+v+'</b><small>'+desc+'</small></span></button>'
 }
 function location(n){return '<b>'+town(n)+'</b><small>'+say(...towns[topicFor(n)])+(isMain(n)?'　·　'+say('15の場面','15 scenes'):'')+'</small>'}
 function menu(){
  if(palm()){page.innerHTML=playPage(state.t);return}
  const t=state.t,a=path.at(),V=routeFor(t),stall=stallsDone.map(id=>standFor(id))
  const main=isMain(t)
  const landing=main?
     lift('restart',say('夜市から歩く','Walk from the market'),'walk',say('15場面を約75秒で','15 scenes · 75 seconds')) :
     lift('restart',say('この街の散歩道','Walk this island'),'walk',say('4場面の小さな散歩','Four local scenes'))
  const other=main?lift('tour',say('大環港をひとめぐり','Orbit Grand Ring Harbor'),'globe',say('空へ上がって全体を見る','A view of the islands')):
    lift('grand',say('15場面の大散歩へ','The full walk'),'star',say('星降りの花市場に移動','Visit Starfall Market'))
  page.innerHTML='<div class="yo-features">'+landing+other+'</div>'+
    '<button type="button" data-yo="avenue" class="yo-regatta yo-vista-cta">'+icon('globe',25)+'<b>'+say('五軒通り','Five Shops Lane')+'</b><span>'+say('街の仕事を体験する','Try the town trade')+'</span>'+icon('wing',20)+'</button>'+
    '<button type="button" data-yo="scenery-53" class="yo-regatta yo-vista-cta">'+icon('globe',25)+'<b>'+say('空の十景','Ten sky towns')+'</b><span>'+say('広場に降りて工芸家に会う','Meet local makers')+'</span>'+icon('wing',20)+'</button>'+
    '<button type="button" data-yo="vista" class="yo-regatta yo-vista-cta">'+icon('globe',25)+'<b>'+say('空の名所めぐり','Island viewpoints')+'</b><span>'+say('天文台、花の映写機、果樹園','Observatory, flower reel & orchard')+'</span>'+icon('wing',20)+'</button>'+
    '<button type="button" data-yo="glass" class="yo-regatta yo-glass-cta">'+icon('star',23)+'<b>'+say('星の温室','Star Glasshouse')+'</b><span>'+say('小さな街を作る','Build a miniature')+'</span>'+icon(Number.isInteger(data.glass[t])?'check':'play',16)+'</button>'+
    '<button type="button" data-yo="morning" class="yo-regatta mi-counter">'+icon('heart',23)+'<b>'+say('好きな一皿','A favourite dish')+'</b><span>'+say('この街で働く人に届ける','Bring a treat to a local')+'</span>'+icon('wing',19)+'</button>'+
    h(say('今夜の寄り道','At the night market'))+
    '<div class="yo-stalls">'+stall.map((s,i)=>stallInfo(s,i,book)).join('')+'</div>'+
    small(say('通りを歩いて、屋台の前で E。ここから直接参加することもできます。','Walk up to a stall and press E, or choose one here.'))+
    '<button class="yo-regatta" data-yo="cruise" type="button">'+icon('wing',25)+'<b>'+say('金魚の飛行船に乗る','Fly a clockwork koi')+'</b><span>'+say(...districtVessels[topicFor(t)])+say('号','')+'</span>'+icon(data.flight.includes(t)?'star':'play',14)+'</button>'+
    row(btn('film',say('映画の切符','Film pass'),'train'),btn('atlas',say('星の航路図','Star chart'),'globe'),btn('local-fly',say('空を飛ぶ','Fly'),'wing'),btn('atstation',say('列車に乗る','Trains'),'train'),
    btn('crowd',say('夜市の人々','Meet people'),'card'),btn('locals',say('住人名簿','Directory · JP'),'book'),btn('shops',say('店と遊び','Shops & games'),'star'),
    btn('streets',say('駅前を散歩','Main street'),'walk'),btn('postcard',say('いまの景色で絵はがき','Make a postcard'),'photo'))+
    '<div class="yo-foot">'+small(say('時間を変える','Time of day')+'　'+hhmm(ctx.minute()))+row(
    btn('sun-0',say('昼','Day'),'sun'),btn('sun-1',say('夕','Dusk'),'sun'),btn('sun-2',say('夜','Night'),'moon'),notice.lang(),notice.audio())+'</div>'
 }
 function tracks(){
   const t=state.t,acts=routeFor(t)
   page.innerHTML=tip(palm()?say('場面を選んで散歩へ。金色のボタンで街が応えます。','Choose a scene. Tap the gold button to make it come alive.'):say('気になる場面から歩き始められます。途中で E を押すと、街から返事が届きます。','Start anywhere along the route. Press E in a scene to see what happens.'))+
   '<div class="yo-chapters">'+acts.map((a,i)=>{
    const hit=book.checked(t,a),done=book.unlocked(a.id)
    return '<button class="yo-step" type="button" data-yo="walk-'+i+'" aria-current="'+(path.at()?.id===a.id)+'"><small>'+two(i+1)+'</small><span><b>'+say(a.name,a.en)+'</b><small>'+say(a.verb,verbs[a.i])+'</small></span>'+(done?icon('star'):hit?icon('check'):icon('walk'))+'</button>'
   }).join('')+'</div>'+
   '<div class="yo-foot">'+small(say('チェックは訪れた場所。星は、自分で動かした場面。','A check marks a visit. A star means you made the scene react.'))+
    row(btn('restart',say('最初から歩く','Walk from start'),'walk','yo-gold'),!isMain(t)?btn('grand',say('全15場面へ','Full walk'),'star'):'')+'</div>'
 }
 function places(){
  const n=state.t,nearby=W.neighbors[n].map(a=>a[0]),list=[n,...(palm()?[...nearby,...theatres]:[...theatres,...nearby]),...Array.from({length:501},(_,i)=>i)]
  const towns=[...new Set(list)]
  const hint=palm()?say('街名・番号で検索','Name or number'):say('街の名前か番号で探す','Search by number or name')
  page.innerHTML=(palm()?departures(W,n):'')+'<button type="button" data-yo="atlas" class="yo-chart-link">'+icon('globe',21)+'<b>'+say('星の航路図を開く','Open star chart')+'</b><small>'+say('星を選んで列車や飛行で出発','Choose an island and take off')+'</small></button>'+
   (palm()?'<div class="hm-towns">':'')+'<div class="yo-search"><label for="yo-query">'+say('大環港と500の街','One port, 500 islands')+'</label><input type="search" id="yo-query" autocomplete="off" enterkeyhint="search" aria-label="'+say('街の名前か番号で探す','Search by number or name')+'" placeholder="'+hint+'" value="'+esc(q)+'"></div>'+
     '<div class="yo-places" id="yo-results"></div><div class="yo-foot" id="yo-paginate"></div>'+(palm()?stationLink():'')+small(palm()?say('「自動飛行」は到着までおまかせ。「ワープ」ですぐ夜市へ。灯りの配達は列車や飛行で。','Auto fly takes you all the way. Warp skips the trip. Deliver letters by rail or air.') : say('「移動」で夜市へ。隣の駅には徒歩や列車でも行けます。灯りを運ぶときはワープを使えません。','“Visit” takes you to the market. Use a train or walk a bridge to a neighbouring island. Warps cannot deliver letters.'))+(palm()?'</div>':'')
  function lookup(){
    const term=q.normalize('NFKC').trim().toLowerCase()
    matches=towns.filter(k=>term===''||(/^\d{1,3}$/.test(term)?+term===k:[place(W,k,true),W.short(k),W.townInfo(k).plaza].join(' ').normalize('NFKC').toLowerCase().includes(term)))
    drawResults()
  }
  const query=$('yo-query')
  if(palm()){
    query.onfocus=()=>query.closest('.hm-towns').scrollIntoView({block:'start'})
  }
  query.oninput=e=>{q=e.target.value;currentPage=0;lookup()};lookup()
 }
 function drawResults(){
  const n=state.t,low=currentPage*6,here=matches.slice(low,low+6)
  $('yo-results').innerHTML=here.map(t=>{
   const near=W.neighbors[n].some(a=>a[0]===t)
   return '<section class="yo-island"><div>'+location(t)+'</div>'+row(
     t!==n&&near?btn('train-'+t,say('列車','Rail'),'train','yo-mini'):t!==n?btn('sky-'+t,palm()?say('自動飛行','Auto fly'):say('飛行','Fly'),'wing','yo-mini'):'',
     btn('warp-'+t,t===n?say('夜市へ','Market'):palm()?say('ワープ','Warp'):say('移動','Visit'),'','yo-mini yo-warm'))+'</section>'
  }).join('')||tip(say('見つかりません。0〜500の番号でも探せます。','No match. Try a number from 0 to 500.'))
  $('yo-paginate').innerHTML=small(matches.length?say((low+1)+'〜'+(low+here.length)+' / '+matches.length+' 駅',(low+1)+'–'+(low+here.length)+' of '+matches.length):'')+
    row(btn('earlier',say('前の駅','Previous'),'','yo-mini',low<=0?'disabled':''),btn('later',say('次の駅','Next'),'','yo-mini',low+6>=matches.length?'disabled':''))
 }
 function post(){
   const from=state.t,old=data.post,arrived=book.received,last=arrived||data.parcels.at(-1)
   const desc=s=>'<div class="yo-recipient"><img data-yo-face="'+s.n+'" alt=""><div><small>'+town(s.to)+'</small><b>'+esc(W.name(s.n))+'</b><span>'+esc(W.profile(s.n).job)+'</span></div></div>'
   const who=(to,n)=>'<div class="yo-island"><div>'+location(to)+'</div>'+btn('carry-'+to,say('預かる','Pick up'),'post','yo-mini yo-warm')+'</div>'
   if(!old){
     page.innerHTML=(last?
      '<article class="yo-letter">'+desc(last)+tip(say('「'+(last.sender?esc(W.first(last.sender))+'の灯り、受け取ったよ。':'灯り、受け取ったよ。')+esc(W.profile(last.n).aside)+'」','“I got your light! Thank you for bringing it across.”'))+btn('person-'+last.n,say('この人のこと','Meet the recipient'),'card','yo-mini')+'</article>':'')+
     tip(say('隣の街に届ける、封筒に入れた灯りです。列車、徒歩、飛行のどれかで到着すると、相手から返事が来ます。','Carry a light to a neighbour. Walk, take the train, or fly directly there to receive a reply.'))+
     h(say('届け先を選ぶ','Choose a destination'))+
     '<div class="yo-places">'+W.neighbors[from].map(([to])=>who(to)).join('')+'</div>'+
     small(say('配達ごとに9コイン。受け渡しはゲーム内だけです。','Each delivery earns 9 coins. Letters stay inside this game.'))
   }else{
     const at=old.from===from
     page.innerHTML='<article class="yo-letter">'+desc(old)+tip(old.sender?say(esc(W.name(old.sender))+'からの便り。「'+esc(W.profile(old.sender).words)+'」','A letter from '+esc(W.name(old.sender))+'.'):esc(W.profile(old.n).wish))+
      '<small>'+say('差出地　','From ')+town(old.from)+'</small></article>'+
      h(say('この灯りの届け方','How to deliver'))+
      (at?row(btn('train-'+old.to,say('列車で運ぶ','By train'),'train','yo-gold'),
      btn('bridge-'+old.to,say('橋を歩く','Walk the bridge'),'walk'),
      btn('sky-'+old.to,say('空から運ぶ','Fly there'),'wing')):
       tip(say('一度、差出地へ戻って届けよう。','Return to the sending town to begin the delivery.'))+
       btn('warp-'+old.from,say('出発地に戻る','Return to sender'),'return','yo-gold'))+
       '<div class="yo-foot">'+small(say('ワープでは配達できません。','Teleporting does not count.'))+btn('giveback',say('預け直す','Put back'),'return','yo-mini')+'</div>'
   }
   for(const x of page.querySelectorAll('[data-yo-face]')){try{x.src=ctx.photo(+x.dataset.yoFace)}catch{x.hidden=true}}
 }
 function log(){
   const t=state.t,list=routeFor(t),n=list.filter(a=>book.checked(t,a)).length
   const meter=(a,b,c)=>'<div><small>'+a+'</small><b>'+b+'</b><small>'+c+'</small></div>'
   const medals=stallsDone.map(k=>'<div class="yo-medal" data-ink="'+book.earned(k)+'" style="--dye:'+pigment(stallsDone.indexOf(k))+'">'+icon(k,26)+'<small>'+label(standFor(k))+'</small></div>').join('')
   page.innerHTML='<div class="yo-services">'+meter(say('景色','Scenes'),n,' / '+list.length)+meter(say('完歩した街','Walks'),data.encore.length,' / 501')+meter(say('渡り便','Delivered'),data.delivered,'')+meter(say('コイン','Coins'),life.book.coins,'')+'</div>'+
     (Object.keys(data.glass).length?h(say('星の温室　','Glasshouse collection　')+Object.keys(data.glass).length+' / 501')+
      small(say('番号を選んで、作った小さな街に会いに行こう。','Pick a town to revisit a miniature you made.'))+
      '<div class="yo-collection">'+Object.keys(data.glass).map(t=>btn('glass-at-'+t,code(+t),'star','yo-mini')).join('')+'</div>':'')+
     (data.opened.length?h(say('返事の束　','Your letters　')+data.opened.length+' / 500')+
     small(say('差出人に会えた街　'+data.reunions.length+'。切手を選んでもう一度読めます。','Pen pals met · '+data.reunions.length+'. Choose a postmark to read the letter again.'))+
      '<div id="yo-stacks">'+data.opened.slice().reverse().map(t=>btn('reread-'+t,code(t),data.reunions.includes(t)?'star':'post','yo-mini')).join('')+'</div>':'')+
     h(say('夜市の八つの記念印','Eight festival stamps'))+
     '<div id="yo-medals">'+medals+'</div>'+small(say('初めての屋台で3コイン。街を歩き切ると8コイン。集めた灯りはフィナーレに加わります。','Earn 3 coins per new stall, 8 when you complete a walk. Your lights join the finale.'))+
     h(say('空中郵便局　全10種の船印','Sky post · ten ship stamps'))+
     '<div id="yo-boats">'+districtVessels.map((n,i)=>'<button class="yo-mark" type="button" style="--crest:#'+livery(i)[0].toString(16).padStart(6,'0')+'" data-found="'+data.flight.some(t=>topicFor(t)===i)+'" data-yo="ship-'+i+'">'+icon('wing',19)+'<small>'+say(...n)+'</small></button>').join('')+'</div>'+small(say('乗船中に三度、鈴を鳴らすと船印と5コイン。上の船を選ぶと、就航している街へ。','Ring three bells on board for a stamp and 5 coins per island. Choose a ship to visit its town.'))+
     h(say('三つの鈴の約束','The promise of three bells'))+
     small(say('合奏の印　'+data.duet.length+'か所。リリベルに3音を返すと街ごとに6コイン。2曲目は風鈴楽団で作った曲から。',data.duet.length+' duet stamps. Echo Lily’s bells to earn 6 coins per stop. Your wind chimes inspire the second song.'))+
     row(btn('lily',say('リリベルに会いに行く','Visit Lily'),'music'))+
     h(say('星魚図鑑','Your catch'))+
     '<div class="yo-species">'+data.caught.map((v,i)=>'<div style="--pick:'+pigment(i)+'" data-ink="'+(!!v)+'">'+icon('fish',18)+'<span>'+(v?species(i):'···')+'</span><small>'+v+'</small></div>').join('')+'</div>'+
     (book.earned('music')?h(say('鍵盤の湖で鳴る曲','Your melody'))+tip(data.song.map(n=>n<0?'·':(en?pitch:jpNotes)[n]).join('　')):'')+
     (data.wishes.length?h(say('灯籠の言葉','Lantern journal'))+data.wishes.slice().reverse().map(([n,c,s])=>'<p class="yo-rem"><i style="--pick:'+pigment(c)+'"></i>'+esc(s)+'<small>'+city(n)+'</small></p>').join(''):'')+
     h(say('この端末の記録','On this device'))+
     small(book.stored?say('このブラウザーに保存しました。端末を変える前に記録を書き出せます。曲・花火・金魚は読み込んだ記録のものに切り替わります。コインと街の所持品は移りません。','Saved here. Importing selects the journal’s tune, fireworks and koi. Coins and town inventory stay on this device.'):say('保存領域が使えない時は、閉じる前に書き出してください。','Export a copy if your browser cannot save locally.'))+
     row(btn('export',say('記録を書き出す','Export journal'),'download'),btn('import',say('読み込む','Import'),'book'),btn('diary',say('住人との記録','People journal'),'card'))+
     '<input id="yo-file" hidden type="file" accept=".json,application/json"><p id="yo-import-status" aria-live="polite"></p>'
   $('yo-file').onchange=async e=>{
    const f=e.target.files?.[0];if(!f)return
    try{
     if(f.size>15000000)throw Error()
     const o=JSON.parse(await f.text())
     ctx.merge(o);book.mix(o.festival)
     if(current==='log'){open('log');$('yo-import-status').textContent=say('記録を合わせました。','Imported journal.')}
     notes.hit('good')
    }catch{if($('yo-import-status'))$('yo-import-status').textContent=say('風待ち群島の記録ファイルを選んでください。','Choose a Kazemachi journal file.')}
   }
 }
 let guest=0,story=0,newFace=false
 function crowd(){
   const list=guests()
   function thumb(n,key){
    const p=W.profile(n)
    return '<button class="yo-island yo-handshake" data-yo="'+key+'-'+n+'"><img alt="" data-reunion="'+n+'"><span><b>'+esc(p.name)+'</b><small>'+esc(p.job)+'</small></span>'+icon(data.friends.includes(n)?'star':'card',17)+'</button>'
   }
   page.innerHTML=(list.length?tip(say('屋台通りですれ違う人たち。そばに寄って E でも話せます。','Meet people walking the market tonight. You can also approach them and press E.'))+
     '<div class="yo-places">'+list.map(n=>thumb(n,'greet')).join('')+'</div>'
    :tip(say('今はみんな、それぞれの用事へ。夜の8時に屋台通りで会おう。','Everyone has plans right now. Try the market at 8 pm.'))+row(btn('at-eight',say('夜の8時に行く','Visit at 8 pm'),'moon','yo-gold'),btn('to-market',say('屋台通りへ','Market'),'walk')))+
    (data.friends.length?h(say('一緒に過ごした夜','People you’ve met'))+inRow(data.friends.slice(-13).reverse().map(n=>btn('person-'+n,esc(W.name(n)),'','yo-mini')).join('')):'')
   for(const x of page.querySelectorAll('[data-reunion]'))x.src=ctx.photo(+x.dataset.reunion)
 }
 function greet(){
   if(!guest)return
   const n=guest,p=W.profile(n),to=p.vt,near=W.neighbors[state.t].some(x=>x[0]===to)
   const hello=[p.aside,p.words,p.curio,p.wish,p.limit]
   const caption=[say('今夜のひとこと','Tonight'),say('友だちの話','A friend'),say('好きなこと','A favourite thing'),say('かなえたいこと','A wish'),say('苦手なこと','A boundary')]
   page.innerHTML='<div class="yo-encounter"><div class="yo-amity"><img alt="" id="yo-passenger"><small>'+esc(p.job)+'</small><b>'+esc(p.name)+'</b><small>'+city(p.t)+'</small></div>'+
    '<div>'+small((newFace?say('はじめまして','A first meeting'):say('また会えたね','Welcome back'))+'　 /　'+esc(p.temper))+
    '<blockquote>'+esc(hello[story])+'</blockquote>'+inRow(caption.map((name,i)=>btn('topic-'+i,name,'','yo-mini','aria-pressed="'+(story===i)+'"')).join(''))+
    h(say('ふたりで過ごす','Spend time together'))+row(btn('tandem',say('ふたりの花火を上げる','Launch a duet'),'shell','yo-gold'),btn('person-'+n,say('暮らしを知る','Their story'),'card'))+'</div></div>'+
    (near?'<div class="yo-foot">'+tip(say(esc(p.awayTown)+'の'+esc(p.awayName)+'に、灯りを届けてくれる？','Could you bring a light to '+esc(p.awayName)+' at '+city(to)+'?'))+
    (data.post?btn('post',say('預かり中の渡り便','Your delivery'),'post'):btn('forfriend',say('この手紙を預かる','Carry the letter'),'post','yo-warm'))+'</div>':'')
   $('yo-passenger').src=ctx.photo(n)
 }
 function controls(){
   if(palm()){page.innerHTML=traveller(notice);return}
   const keys=[
    ['W A S D',say('移動。おまかせ散歩の途中でも交代できます。','Walk. Take over from the guide at any time.')],
    ['Shift',say('走る','Run')],['Space',say('ジャンプ、飛行中は上昇。Q で下降。','Jump, or rise in flight. Q to descend.')],
    ['E',say('話す・遊ぶ・返事をする','Meet people, play and respond')],
    ['Z',say('おまかせ散歩を始める・止める','Start or pause the guided walk')],
    ['X',say('自分の花火を上げる','Launch a firework')],['Y',say('夜市の案内を開く','Open the festival guide')],
    ['F',say('飛ぶ・着地する','Take off or land')],['N',say('そらいろ線・徒歩連絡橋','Trains and footbridges')],['B',say('航路図','Air routes')],
    ['I',say('街の名所へ。E で仕掛けを動かし、T で時刻を変える','Visit the viewpoints. E to interact, T to change the light')],['K',say('散歩中は特等席と元の道を切り替える。列車では運転台・車外・客室・車窓へ','Take a closer look along the promenade. On trains, switch between cab, exterior, saloon and window')],['O',say('散歩の終点で一通の手紙をひらく','Open a reply at the end of the walk')],['U',say('住人の名簿と一日','Resident directory and schedules')],['J',say('各地の遊び・買い物・仕事','Local games, shops and work')],['L',say('音楽と声','Music and voices')],['T',say('昼・夕・夜','Day, dusk, night')],['P',say('行き先と画質設定','Travel and graphics settings')],['Esc',say('マウスを解放、または画面を閉じる','Release the mouse or close a panel')]
   ]
   page.innerHTML=tip(say('ドラッグか矢印で見回せます。タッチ操作では、左のスティックで歩いて右側をなぞります。','Drag or use arrow keys to look around. On touch screens, move with the left pad and drag on the right.'))+
    '<div class="yo-grip">'+keys.map(([k,v])=>'<div><kbd>'+k+'</kbd><span>'+v+'</span></div>').join('')+'</div>'+
    small(say('画面が重いときは、下の「高画質」を押して軽量表示に切り替えられます。','The festival is bilingual. The residents’ original stories, artwork and some town menus are in Japanese. Switch between High and Lite below.'))+
    row(btn('postcard',say('旅の絵はがき','Postcard'),'post'),btn('camera',say('風景を撮る','Save a photo'),'photo'),btn('front',say('タイトルに戻る','Title screen'),'return'),notice.quality(),notice.lang(),notice.audio())
 }
 let lastTab='light',returnScroll=0,returnTo=''
 const pages={
  light:[()=>say('夜市の案内','Night market'),'light',menu],
  tracks:[()=>say('星渡り遊歩道','Story walk'),'walk',tracks],
  places:[()=>say('街へ出かける','Explore the islands'),'globe',places],
  log:[()=>say('旅の手帖','Journal'),'book',log],
  controls:[()=>say('操作と設定','Controls'),'globe',controls],
  postcard:[()=>say('旅の絵はがき','Postcard'),'post',()=>{game=cardDesk({page,ctx,book,notes})}]
 }
 function open(name='light'){
   if(!pages[name]&&!types[name]&&!['post','greet','crowd'].includes(name))return
   if(!panel.open&&api.busy())return
   game?.close?.();game=null
   $('hm-ignite')?.remove()
   const first=!panel.open
   if(palm()){
     if(first||mainTabs.includes(name)){lastTab=mainTabs.includes(name)?name:'light';returnScroll=0;returnTo=''}
     else if(mainTabs.includes(current)){
       returnScroll=page.scrollTop;returnTo=document.activeElement?.dataset.yo||name
     }
   }
   if(first){env.wait();notice.dismiss();currentPage=0;q=''}
   if(name==='places'&&current!==name){q='';currentPage=0}
   current=name;panel.dataset.spread=name
   if(name!=='greet')guest=0
   $('yo-topic').textContent=place(W,state.t,true)+'　·　'+hhmm(ctx.minute())
   $('yo-title').textContent=name==='greet'||name==='crowd'?say('夜市の人々','At the night market'):pages[name]?.[0]()||label(standFor(name))
   $('yo-hide').innerHTML=icon('close',20);$('yo-hide').ariaLabel=say('閉じる','Close')
   tabs.innerHTML=Object.entries(pages).map(([k,[f,g]])=>btn(k,f(),g,'yo-tab','aria-current="'+(k===current)+'"')).join('')
   if(name==='greet')tabs.insertAdjacentHTML('beforeend',btn('crowd',say('みんなのところへ','Meet others'),'card','yo-tab yo-navigate'))
   else if(!pages[name]&&name!=='crowd')tabs.insertAdjacentHTML('beforeend',btn('to-'+name,say('店の前へ','See stall'),'walk','yo-tab yo-navigate'))
   const back=$('hm-back')
   back.hidden=!palm()||mainTabs.includes(name)
   if(palm()){
     if(name==='light')$('yo-title').textContent=say('遊びを選ぶ','Pick a game')
     if(name==='controls')$('yo-title').textContent=say('旅のメニュー','My journey')
     if(name==='places')$('yo-title').textContent=say('街へ出かける','Visit a town')
     tabs.innerHTML=handheldTabs(lastTab)
     back.innerHTML=icon('return');back.setAttribute('aria-label',say('ひとつ前に戻る','Back'))
   }
   page.innerHTML=''
   if(first)panel.showModal()
   if(types[name])game=types[name]({page,host:panel,ctx,book,notes,show,redraw:open,flash:notice.indicate})
   else if(name==='post')post()
   else if(name==='greet')greet()
   else if(name==='crowd')crowd()
   else pages[name][2]()
   if(palm()&&name==='shell'){
     const bar=page.querySelector('.yo-foot')
     bar.id='hm-ignite';$('yo-inner').append(bar)
   }
   panel.scrollTop=0;page.scrollTop=0
   if(first||document.activeElement===document.body)$('yo-hide').focus({preventScroll:true})
   return true
 }
 function back(){
   const y=returnScroll,k=returnTo
   open(lastTab)
   page.scrollTop=y
   if(k)Array.from(page.querySelectorAll('[data-yo]')).find(b=>b.dataset.yo===k)?.focus({preventScroll:true})
 }
 function close(wake=true){
   game?.close?.();game=null;current='';guest=0
   $('hm-ignite')?.remove()
   if(panel.open){panel.close();page.innerHTML='';if(wake)env.wake()}
 }
 function click(k){
   if(game?.action?.(k))return true
   if(k.startsWith('ship-')){
    const d=+k.slice(5),t=topicFor(state.t)===d?state.t:theatres.find(n=>topicFor(n)===d)??Array.from({length:500},(_,i)=>i+1).find(n=>topicFor(n)===d)
    close();call('warp-'+t);call('cruise');return true
   }
   if(k==='crowd'){open('crowd');return true}
   if(k.startsWith('greet-')){
    const n=+k.slice(6)
    if(!guests().includes(n))return true
    guest=n;story=0;newFace=book.meet(n)
    const B=ctx.book
    if(!B.listen.has(n))B.act(n,'listen')
    state.visited=state.visited.filter(i=>i!==n).slice(-63).concat(n)
    ctx.update(n);notes.hit('tap');open('greet');return true
   }
   if(k==='at-eight'){ctx.setTime(1,1204,1,true);close();call('to-market');return true}
   if(guest&&k.startsWith('topic-')){
    story=+k.slice(6);notes.bell((story+guest)%8,0,.422);greet();return true
   }
   if(guest&&k==='tandem'){
    const hue=(guest*3+state.t)%10,f=guest%8,other=data.accent
    const shows=[[f,hue],data.forms[0],[f,other],[4,hue],[3,other],[5,hue],[1,other],[0,hue]]
    show('show',shows);return true
   }
   if(guest&&k==='forfriend'){
    const p=W.profile(guest)
    if(book.startPost(p.vt,guest%3,guest)){notes.hit('good');open('post')}
    return true
   }
   if(k==='export'){
     const body=JSON.stringify({...ctx.snapshot(),festival:data}),f=new Blob([body],{type:'application/json'}),a=document.createElement('a')
     a.href=URL.createObjectURL(f);a.download=say('風待ち群島_夜市とご近所の記録','Kazemachi_Journal')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),63000);return true
   }
   if(k==='import'){$('yo-file')?.click();return true}
   if(k==='earlier'||k==='later'){currentPage=Math.max(0,currentPage+(k==='earlier'?-1:1));drawResults();if(palm())$('yo-results').scrollIntoView({block:'start'});return true}
   if(k.startsWith('carry-')){if(book.startPost(+k.slice(6),topicFor(state.t)%3))notes.hit('good');open('post');return true}
   if(k==='giveback'){book.close('post');open('post');return true}
   if(k.startsWith('sun-')){
    ctx.setTime(state.mode,[698,1068,1214][+k.slice(4)],state.speed,true)
    close();return true
   }
   if(k==='reef'||k==='garden'||k==='lily'){show(k);return true}
   if(k==='grand'){show('grand');return true}
   if(k.startsWith('walk-')){show('step',+k.slice(5));return true}
   if(pages[k]||types[k]||k==='post'){open(k);return true}
   return false
 }
 function retreat(){
   if(palm()&&!mainTabs.includes(current))back()
   else close()
 }
 function key(e){
   if(!panel.open)return false
   if(e.code==='Escape'&&!e.isComposing){e.preventDefault();if(!e.repeat)retreat();return true}
   if(e.target?.id==='yo-query'&&palm()){
     if((e.key==='Enter'||e.code==='Enter')&&!e.isComposing&&e.keyCode!==229){
       e.preventDefault();e.target.blur()
       e.target.closest('.hm-towns').scrollIntoView({block:'start'})
     }
     return true
   }
   if(e.target?.matches?.('input,textarea')&&e.code!=='Enter')return true
   if(game?.key?.(e))return true
   if(e.code==='KeyY'&&!e.repeat){e.preventDefault();close();return true}
   return true
 }
 // Never issue navigation based on typed text; only explicit controls supply actions.
 panel.addEventListener('click',e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}})
 return {open,back,retreat,close,key,click,capture:canvas=>game?.capture?.(canvas),get guest(){return guest},tick(now){if(panel.open)game?.tick?.(now)},get current(){return current}}
}
