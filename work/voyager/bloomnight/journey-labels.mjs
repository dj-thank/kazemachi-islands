import {enTown} from './postmarks.mjs'
import {english,say,$} from './language.mjs'
const byName={
 'そらいろ線に乗る':'Board the sky train','そらいろ線　駅前広場':'Station Square','駅前広場':'Station Square','そらいろ線':'Sky Blue Line','音楽堂':'Music Hall','市場通り':'Market Street','大環港':'Grand Ring Harbor',
 'クリックで見回す':'Look around','ドラッグで見回す':'Drag to look','Esc でマウスを解放':'Esc • Release mouse',
 '来た道を戻る':'Turn back','見習い帳を開く':'Apprentice log','風に乗る':'Catch the wind','空の便':'Airmail','港で遊ぶ':'Harbour','街で遊ぶ':'Activities',
 'そらいろ線、まもなく発車します。':'The sky train is about to leave.','ご乗車、ありがとうございました。':'Thank you for travelling with us.',
 '自動飛行':'Autopilot','臨時便に搭乗中':'Special flight','着地中':'Landing','コースへ上昇':'Climbing to the start','自由飛行':'Free flight','飛ぶ':'Fly','着地':'Land','手動に戻る':'Take control','挑戦を終了':'End challenge',
 '動かす':'Start','街へ進む':'Go to town','通りを歩く':'Walk the street','ご近所':'Locals','駅へ':'Train','大環港へ':'Harbour','行き先':'Travel','戻る':'Exit','旅程':'Route',
 'ジャンプ':'Jump','上昇':'Up','移動':'Move','走る':'Run','メニュー':'Menu','飛行':'Fly','加速':'Boost','下降':'Down','右側をなぞって見回す':'Drag the right side to look around','指で向きを変える':'Swipe to steer',
 '自動前進で飛ぶ　なぞって方向転換　長押しで上下':'Tap Glide · Swipe to steer · Hold Up or Down','自分で操縦できます':'You are in control',
 '左で移動　右で見回す　↑↓ で昇降':'Move with the stick · Swipe to look · ↑↓ Altitude','「着地」で近くの街へ':'Tap Land to visit the nearest town','自由飛行　·　F で近くの街に着地':'Free flight · F to land in the nearest town','W で前進　Space で上昇　Q で下降':'W to fly · Space to climb · Q to descend',
 'ひとりで歩く':'Walk alone','案内を止める':'Stop guiding','風の境界':'Edge of the wind','大環港上空':'Above Grand Ring Harbor',
 'クリックで視点を操作':'Click to look around','風の輪くぐり':'Wind rings','もうすぐ着地':'Landing soon','スタート地点へ':'To the start','砂浜':'Beach','駅前通り':'Station Street','風待ち広場':'Wind Plaza',
 '着地しました':'Landed','上まで飛ぶ':'Fly up','着地する':'Land','地上へ':'To the surface','橋を渡る':'Cross the bridge','橋を歩く':'Walk across','灯台へ':'Lighthouse'
}
export function describe(t){
 if(!english||typeof t!=='string')return t
 if(byName[t])return byName[t]
 if(t.includes('がいます。'))return t.split('がいます。')[0]+' is here. '+(t.endsWith('タップ。')?'Tap their name to talk.':'Press E to talk.')
 if(t==='次に会える時刻を、ご近所で確認できます。')return 'Open Locals to find their next free hour.'
 if(t==='自分で歩きます。U から案内を再開できます。')return 'Walk freely. Press U to resume your route.'
 if(t==='細雨横丁　朝のすれ違いは、16分だけ。')return 'Drizzle Alley · Only 16 minutes before the morning shifts change.'
 if(t==='いったん立ち止まりました。U で待ち合わせを選び直せます。')return 'Stopped here. Press U to choose another meeting.'
 if(t.endsWith(' に到着しました'))return 'Arrived · '+describe(t.split(' に到着')[0])
 if(t.endsWith(' に着地しました'))return 'Landed · '+describe(t.split(' に着地')[0])
 if(t.endsWith('　·　一人称')){
  let x=t.split('　·　')[0]
  return (byName[x]||x.replace(' 地区',''))+'  ·  First person'
 }
 if(t.endsWith('と話す'))return 'Talk to '+t.slice(0,-3)
 if(t.endsWith('のところへ'))return 'Visit '+t.slice(0,-5)
 if(t.endsWith(' 上空'))return 'Over '+t.split(' 上空')[0]
 if(t.startsWith('高度 '))return t.slice(3)+' altitude'
 if(t.startsWith('目的地まで　'))return t.slice(6)+' to go'
 if(t.startsWith('臨時便　'))return 'Express · '+t.slice(4)
 if(t.endsWith(' 秒'))return t.slice(0,-2)+' s'
 return t
}
function text(id,value){
 const e=$(id)
 if(e&&e.textContent!==value)e.textContent=value
}
function name(a){return a.id<0?'Grand Ring Harbor':(a.code||'')+'  '+enTown(a.id+1)}
export function travelEn(j,touch){
 const {stage,walking,hop}=j,line=walking?'Skywalk':'Sky Blue Line'
 const label=({approach:'To the station',down:'To the platform',platform:walking?'On the bridge':'Boarding',enroute:walking?'Walking':'In transit',up:'To the surface',stop:'Arriving'})[stage]||''
 const note=stage==='approach'?j.remaining()+' m to the station · '+(touch?'Tap Route for stops':'N for route'):
   stage==='enroute'?(walking?(j.auto?'Auto walk':touch?'Push the stick up to walk':'W forward · S back')+'  ·  '+Math.floor(j.travel*100)+'%':
      (j.stopping?'Getting off at ':'Next · ')+name(hop.to.site)+(j.stopping?'':j.step+1<j.hops.length?(touch?' · Route to get off':' · N to get off'):' · Terminus')):
   stage==='down'?'Going down to the platform':stage==='up'?'To Station Square':stage==='platform'?(walking?'Follow the bridge to the next town':'All aboard'):name(hop.to.site)
 text('footName',stage==='approach'?name(j.from.site):line)
 text('footRegion',(j.step+1)+' / '+j.hops.length+' · '+label)
 text('rideKind',line+' · '+label);text('rideTo','To '+name(j.destination().site));text('rideText',note)
 text('tripFaster',j.boost?'Normal speed':touch?'Fast':'Fast  Shift')
 text('tripAuto',j.auto?'Walk manually':'Auto walk')
}
const original=new WeakMap()
export function onLanguage(){
 document.documentElement.lang=english?'en':'ja'
 for(const node of document.querySelectorAll('#footActions button span,#tripStatus,#boardTrain span,#jumpFromTrain span,#footHelp>span,#footBack,#localLife span,#takeoff span,#footSwipe,#footLook')){
  for(const piece of node.childNodes){
   if(piece.nodeType!==Node.TEXT_NODE||!piece.nodeValue.trim())continue
   const t=piece.nodeValue
   if(!original.has(piece))original.set(piece,t)
   const jp=original.get(piece)
   piece.nodeValue=english?jp.replace(jp.trim(),describe(jp.trim())):jp
  }
 }
 for(const [id,jp,en] of [['localLife','街で遊ぶ（J）','Activities (J)'],['boardTrain','駅へ（N）','Station (N)'],['footOpen','行き先と操作（P）','Travel & controls (P)'],['footOut','通常の視点へ（V）','Overhead view (V)'],['footLight','時間帯を切り替える（T）','Change the time (T)'],['townAudio','音楽と声（L）','Music and voices (L)'],['footBack','大環港へ（G）','Grand Ring Harbor (G)'],['kz-watch','日と時刻を合わせる','Set the day and time'],['tripStatus','旅程と途中下車（N）','Route and stops (N)'],['footMapBox','航路図（B）','Navigator (B)']]){
  const b=$(id)
  if(b){b.title=say(jp,en);b.setAttribute('aria-label',b.title)}
 }
}
