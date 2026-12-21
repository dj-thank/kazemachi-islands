// Thumb controls are a view of the existing walk, travel and passport actions.
// A button on a phone has exactly the same consequences as the corresponding
// ticket, stall or station button. No separate progression or save format.
import {icon} from './symbols.mjs'
import {photos} from './scene-views.mjs'
import {$,english,say,htmlText as h,place} from './language.mjs'
import {isMain} from './route.mjs'

export const palm=()=>$('walking').hasAttribute('data-palm')
const key=(id,glyph,label,extra='')=>'<button type="button" data-yo="'+id+'" '+extra+'>'+icon(glyph,22)+'<span>'+label+'</span></button>'
const label=(ja,en)=>'<h3 class="hm-label">'+say(ja,en)+'</h3>'
const group=(...items)=>'<div class="hm-list">'+items.join('')+'</div>'
const row=(id,glyph,title,detail='')=>'<button type="button" data-yo="'+id+'" class="hm-row">'+icon(glyph,21)+'<span><b>'+title+'</b>'+(detail?'<small>'+detail+'</small>':'')+'</span></button>'
const plate=(id,art,title,caption,glyph='')=>'<button class="hm-plate" data-yo="'+id+'" type="button"><img alt="" width="352" height="198" decoding="async" src="'+photos[art]+'"><span>'+(glyph?icon(glyph,23):'')+'<span><b>'+title+'</b><small>'+caption+'</small></span></span></button>'
export const mainTabs=['light','places','controls']
export function handheldTabs(active){
 return [['light','lantern',say('遊ぶ','Play')],['places','train',say('移動','Travel')],['controls','menu',say('メニュー','Menu')]].map(([k,ic,name])=>key(k,ic,name,'class="yo-tab" aria-current="'+(active===k)+'"')).join('')
}
// Always visible when entering without an invitation. These are playable
// activities on the existing map, not a separate preview or a new save.
export function startMenu(){
 const tiles=[
  ['shell','fireworks','花火工房','Fireworks'],
  ['fish','fish','星魚すくい','Star fishing'],
  ['train','train','列車に乗る','Ride a train'],
  ['scenery-24','observatory','天文台へ','Observatory']
 ]
 const nav=$('hm-quick')
 nav.setAttribute('aria-label',say('すぐ遊べるメニュー','Quick start menu'))
 if(nav.dataset.language!==(english?'en':'ja')){
   nav.dataset.language=english?'en':'ja'
   nav.innerHTML=tiles.map(([id,art,ja,en])=>
     '<button type="button" data-yo="quick-'+id+'"><img alt="" draggable="false" src="'+photos[art]+'" width="352" height="198"><span>'+say(ja,en)+'</span></button>').join('')
 }
 $('hm-find').innerHTML=icon('globe',18)+'<span>'+say('街を探す','Travel')+'</span>'
}
export function playPage(t){
 return '<div class="hm-gallery">'+
  plate('shell','fireworks',say('花火工房','Fireworks'),say('色と形を選んで打ち上げる','Design your own show'))+
  plate('fish','fish',say('星魚すくい','Star fishing'),say('水面の星をすくう','Scoop up a star'))+
  plate('cruise','post',say('金魚の飛行船','Flying koi'),say('空の郵便局に乗る','Board the sky post'))+
  plate('scenery-24','observatory',say('星降りの天文台','Observatory'),say('ドームを開いて星を探す','Slide the dome open'))+'</div>'+
  group(row('avenue','globe',say('五軒通りへ','Five Shops Lane'),say('この街の仕事・食堂・染物・楽器・郵便局','Local trades, food, dyes, music and letters')))+
  group(row('hand-join','sun',say('今の催しに参加','Play the live event'),say('街と時間で変わる遊び','A new game as the day turns')),
        row('tracks','walk',say('散歩の場面を選ぶ','Choose a scene'),isMain(t)?say('夜市の入口から見晴らし桟橋まで、全15景','All 15 stops along the pier'):say('好きな場面から歩き始める','Join the walk anywhere')))+
  (isMain(t)?'':group(row('grand','star',say('全15景を歩く','Take the full walk'),say('星降りの花市場から出発','Start at Starfall Flower Market'))))+
  group(row('scenery-53','globe',say('空の十景','Ten sky towns'),say('左右で街を巡って、好きな場所に降りよう','Browse the skyline and walk into a town')))+
  label('もっと寄り道','More to do')+
  '<div class="hm-gallery">'+
  plate('ride','flute',say('宵の観覧車','Sky wheel'),say('ゴンドラで笛を聴く','Listen to the flautist'))+
  plate('morning','neighbors',say('好きな一皿','Local flavours'),say('働く人に一皿届ける','Bring a local a treat'))+
  plate('glass','window',say('星の温室','Glasshouse'),say('小さな街を組み立てる','Build a miniature town'))+
  plate('hand-whale','whale',say('星鯨号に会う','Star Whale'),say('今の寄港地へ移動','Visit its current port'))+'</div>'+
  group(row('hand-today','post',say('風の旅券','Travel pass'),say('催しの予定・旅人と合流','Schedule and meetups')),
        row('radio','radio',say('音の郵便局','Sound post'),say('街の音楽と手紙を聴く','Hear music and letters')),
        row('film','reelrail',say('映画の舞台へ','Film scenes'),say('24の場面から選んで遊ぶ','Play any of 24 scenes')))+
  label('夜市の屋台','Market stalls')+
  '<div class="hm-tiles">'+[
   ['music','music','風鈴楽団','Chimes'],['ice','ice','かき氷','Shaved ice'],['lantern','lantern','灯籠屋','Lanterns'],['post','post','渡り便','Delivery'],['crowd','card','人に会う','Meet locals'],['show','shell','花火席','Fireworks'],['shops','star','店と仕事','Shops & jobs'],['vista','globe','名所巡り','Landmarks'],['tour','wing','群島を一望','Island tour'],['streets','walk','駅前を散歩','Town square']
  ].map(([k,ic,ja,en])=>key(k,ic,say(ja,en))).join('')+'</div>'
}
export function departures(W,t){
 const next=W.neighbors[t].find(([n])=>n!==t)?.[0]
 return '<div class="hm-crossing">'+
  plate(next!=null?'train-'+next:'atstation','train',say('列車に乗る','Board a train'),next!=null?say(h(place(W,next))+' 行き','To '+h(place(W,next))):say('駅で行き先を選ぶ','Choose a stop'),'train')+
  '<div class="hm-transit">'+key('local-fly','wing',say('自由に飛ぶ','Free flight'))+key('atlas','globe',say('星の航路図','Star chart'))+'</div></div>'
}
export function stationLink(){
 return group(row('atstation','train',say('駅の乗り場へ','Go to the station'),say('列車の行き先や、歩いて渡れる橋を見る','Browse train routes and footbridges')))
}
export function traveller(notice){
 return '<div class="hm-switches">'+notice.audio()+notice.quality()+notice.lang()+'</div>'+
  group(row('hand-today','post',say('風の旅券','Travel pass'),say('今日の催し・待ち合わせ・旅の記録','Events, friends and saves')),
    row('hand-wardrobe','card',say('アバターを変える','Change avatar'),say('旅人を選ぶ・自分の3Dモデルを使う','Pick a traveller or use a 3D model')),
    row('hand-view','show',say('視点を切り替える','Switch view'),say('一人称とアバター視点','First person or follow your avatar')))+
  '<div class="hm-tiles">'+key('log','book',say('旅の手帖','Journal'))+key('postcard','post',say('絵はがき','Postcard'))+key('locals','card',say('住民名簿','Residents'))+key('camera','photo',say('写真を撮る','Take a photo'))+'</div>'+
  label('遊び方','How to play')+
  '<div class="hm-how">'+[
   ['walk','歩く','左のスティックを倒す。大きく倒すと走ります。','Move','Drag the left stick. Push it to the edge to run.'],
   ['show','見回す','景色を指でなぞって、見たい方へ。','Look','Swipe on the scenery to turn.'],
   ['shell','遊ぶ','人や屋台に近づき、金色のボタンをタップ。','Play','Get close to a person or stall and tap the gold button.'],
   ['wing','飛ぶ','「自動前進」で進み、なぞって方向転換。右下をタップで少しずつ、長押しで連続して上下。「着地」で近くの街へ。','Fly','Tap Glide to fly forward, swipe to steer. Tap or hold Up and Down. Land takes you to the nearest town.'],
   ['train','移動','「移動」で街を探して、列車か自動飛行で出発。「ワープ」ならひとっ飛び。','Travel','Choose a town, ride the train or fly there on autopilot. Warp takes you there instantly.']
  ].map(([ic,ja,tip,en,help])=>'<div>'+icon(ic)+'<b>'+say(ja,en)+'</b><span>'+say(tip,help)+'</span></div>').join('')+'</div>'+
  label('時間帯を変える','Time of day')+
  '<div class="hm-times">'+key('sun-0','sun',say('昼','Day'))+key('sun-1','light',say('夕','Dusk'))+key('sun-2','moon',say('夜','Night'))+'</div>'+
  group(row('front','return',say('タイトルに戻る','Back to title')))
}

// Flight signs are projected every frame. Measure the rectangular controls
// only after a layout change, then reject projected signs that cover a control.
// The main action remains available even when there is no room for a sign.
let allowFlightSign=null
export const clearFlightTag=(x,y)=>!allowFlightSign||allowFlightSign(x,y)
function watchFlightControls(){
 const keys=['footPlace','footActions','footMessage','footMapBox','footPad','footBottom','footJump','flyDown','yo-breeze','skyQuick','flightReadout','cargoBadge','pilotStatus','skyBoost']
 const nodes=keys.map($).filter(Boolean)
 let dirty=true,areas=[]
 const invalidate=()=>{dirty=true}
 if(typeof ResizeObserver!=='undefined'){
   const observer=new ResizeObserver(invalidate)
   for(const el of nodes)observer.observe(el)
 }
 addEventListener('resize',invalidate)
 const refresh=()=>{
  if(!palm()){allowFlightSign=null;return}
  dirty=true
  allowFlightSign=(x,y)=>{
    if(dirty){
      dirty=false
      areas=nodes.filter(e=>!e.hidden).map(e=>e.getBoundingClientRect()).filter(b=>b.width&&b.height)
    }
    const left=x-92,right=x+92,top=y-44
    return left>=3&&right<=innerWidth-3&&top>=3&&!areas.some(b=>left<b.right+5&&right>b.left-5&&top<b.bottom+5&&y>b.top-5)
  }
 }
 return refresh
}
export function mountHandheld({api,path,notice}){
 const hud=$('walking'),dock=$('hm-dock'),choice=$('hm-pick'),tip=$('hm-coach')
 const touch=matchMedia('(pointer:coarse)'),small=matchMedia('(max-width: 1100px), (max-height: 540px)')
 const {ctx}=api.people,flightLayout=watchFlightControls()
 let enabled=false,language=null,touring=false,mode='',timer=0,coached=false,looked=false,moved=false
 const clearCoach=()=>{clearTimeout(timer);tip.hidden=true}
 function refresh(){
   enabled=touch.matches||small.matches&&navigator.maxTouchPoints>0
   hud.toggleAttribute('data-palm',enabled);flightLayout()
   if(!enabled){delete hud.dataset.hand;dock.hidden=true;clearCoach()}
   if(enabled)words()
   notice.refresh()
 }
 function words(){
   language=english
   choice.innerHTML=icon('lantern',19)+'<span>'+say('遊び一覧','All games')+'</span>'
   dock.setAttribute('aria-label',say('旅の操作','Journey controls'))
   renderDock()
   $('footJump').setAttribute('aria-label',hud.hasAttribute('data-flying')?say('上昇','Up'):say('ジャンプ','Jump'))
   $('footPad').setAttribute('aria-label',say('移動スティック','Move stick'))
   tip.innerHTML=icon('walk',18)+'<span>'+say('左の円で移動','Left stick to move')+'</span><i></i>'+icon('show',18)+'<span>'+say('スワイプで見回す','Swipe to look')+'</span>'
 }
 function renderDock(){
   touring=path.follow
   dock.innerHTML=key('light','lantern',say('遊ぶ','Play'))+key('places','train',say('移動','Travel'))+
     (path.follow?key('local-fly','wing',say('飛ぶ','Fly')):key('launch','shell',say('花火','Fireworks')))+key('controls','menu',say('メニュー','Menu'))
   for(const node of dock.querySelectorAll('button:not([data-yo=launch]):not([data-yo=local-fly])'))node.setAttribute('aria-haspopup','dialog')
 }
 function coachedGesture(kind){
   if(tip.hidden)return
   if(kind==='move')moved=true
   else looked=true
   if(moved&&looked)clearCoach()
 }
 $('footPad').addEventListener('pointermove',e=>{if(e.buttons)coachedGesture('move')})
 $('view').addEventListener('pointermove',e=>{if(e.buttons)coachedGesture('look')},true)
 function update(){
  if(!enabled)return
  if(language!==english)words()
  const off=$('yo-hud').hidden
  const next=off?'':hud.hasAttribute('data-yo-front')?'detail':notice.standing?'finish':path.follow?'auto':'walk'
  if(mode!==next||hud.dataset.hand!==next){
    if(touring!==path.follow)renderDock()
    mode=next;hud.dataset.hand=next
    dock.hidden=next!=='walk'&&next!=='auto'
    if(next!=='walk')clearCoach()
    else if(!coached&&!ctx.state.guide){
      coached=true;tip.hidden=false;timer=setTimeout(clearCoach,6900)
    }
  }
 }
 function leave(){
  dock.hidden=true;clearCoach();mode='';delete hud.dataset.hand
 }
 for(const mq of [small,touch])mq.addEventListener('change',refresh)
 refresh()
 return {update,leave,refresh}
}
