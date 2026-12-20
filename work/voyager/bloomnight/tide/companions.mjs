// A two-part ticket. The invitation is only held by this tab, never by the journal.
import {newRibbon,remaining,shareLink} from './ribbon.mjs'
import {say,english} from '../language.mjs'
const pad=n=>String(n).padStart(2,'0')
const wing=`<svg viewBox="0 0 136 67" fill="none" aria-hidden="true">
<path d="M6 51 Q26 17 56 37 T125 14" stroke="#b17639" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="2 4"/>
<g fill="#c54a35"><path d="M15 20l2-6 2 6 6 2-6 2-2 6-2-6-6-2zM99 53l1-4 2 4 4 2-4 1-2 4-1-4-4-1z"/></g>
<path d="M29 30L65 4l-8 20 17 5-26 7-12 19z" fill="#297575"/>
<path d="M29 30L65 4 47 29 36 55z" fill="#e99251"/><path d="M29 30l18-1 27 0-26 7z" fill="#ece3be"/>
<path d="M87 25l25-17-4 13 15 4-20 5-11 14z" fill="#a44936"/>
<path d="M87 25l25-17-12 17-8 19z" fill="#d58a46"/><path d="M87 25l14 0 22 0-20 5z" fill="#f1dba3"/></svg>`
export function companions({radio,choose,action,log,footer,close,here,travel}){
 let pending=null,unseen=false,expanded=false,showUrl=false,joinedOnce=false
 const s=radio.state
 function invite(v){
  if(!radio.available||!v)return
  pending=v;unseen=true;expanded=true
 }
 function widget(){
  return radio.available?'<div id="td-pair" hidden></div>':''
 }
 function show(stage,at){
  if(!stage)return
  const live=radio.ribbon,seconds=remaining(pending?.code||live,at)
  if(!live&&!pending&&joinedOnce){joinedOnce=false;showUrl=false;expanded=false;footer(say('待ち合わせを終了しました。','Your meeting has ended.'))}
  const show=pending||expanded||live
  if(!show){stage.hidden=true;stage.replaceChildren();stage.dataset.render='';return}
  const t=here(),spots=s.stops,one=spots.find(([x])=>x===t)?.[1]||0
  const online=radio.enabled,capable=s.supportsTickets
  const key=[t,english,online,capable,!!pending,!!live,!seconds,JSON.stringify(spots),showUrl].join('|')
  stage.hidden=false
  if(stage.dataset.render!==key){
   const focus=stage.querySelector(':focus')?.dataset.tide
   stage.dataset.render=key
   let heading=say('待ち合わせ切符','Meet-up ticket'),message='',choices=''
   const cancel=action('pair-decline',say('今はやめる','Not now'),'td-plain')
   const allow=online?'':say('参加するとオンラインになります。','Joining enables online play. ')
   const scope=say('このリンクを持つ人には、参加中の街が分かります。信頼する相手にだけ渡してください。','Anyone with this link can see which town you are in while you take part. Share it only with people you trust.')
   const disabled=online&&capable===false
   if(pending&&!seconds){
    heading=say('この切符は期限切れです','This ticket has expired')
    message=say('新しい切符を作るか、このまま街を歩けます。','Make another ticket or explore this town.')
    choices=action('pair-refresh',say('新しい切符','New ticket'),'td-teal')+cancel
   }else if(disabled){
    message=say('このサーバーでは待ち合わせを利用できません。','This server does not support meeting tickets.')
    choices=cancel
   }else if(pending){
    heading=say('一緒に歩く？','Travel together?')
    message=allow+say('参加中はリンクを持つ人に今いる街が伝わります。いつでも抜けられます。','Other ticket holders will see your current town. Leave at any time.')
    choices=action('pair-accept',say('切符を使う','Join this trip'),'td-teal')+cancel
   }else if(live){
    heading=one?say('この街に仲間が'+one+'人',one+(one===1?' companion here':' companions here')):spots.length?say('仲間が別の街にいます','Catch up with your party'):say('仲間を待っています','Waiting for company')
    message=one?say('金色の星が仲間の目印。距離のボタンで仲間の方を向けます。','Look for a gold star. Tap the distance to turn towards your companion.'):spots.length?say('街を選ぶと、そこへ移動します。','Choose a town below to travel there.'):say('切符のリンクを友達に渡そう。このタブを開いている間、何度でも合流できます。','Send the ticket link to a friend. Keep this tab open to meet again.')
    if(one)choices=action('meet',say('仲間の方を向く','Face companion'),'td-teal')
    for(const [id,n] of spots.filter(([x])=>x!==t).slice(0,4))choices+=action('go-'+id,choose(id)+' · '+n,'td-teal','gate')
    choices+=action('pair-copy',say('切符をコピー','Copy ticket'),'td-plain','post')+action('pair-end',say('抜ける','Leave party'),'td-plain')
   }else{
    message=allow+say('30分間、混んでいても仲間を優先して表示します。','Keep your companions in view for 30 minutes, even in a crowd. ')+scope
    choices=action('pair-make',say('発券してリンクをコピー','Create & copy link'),'td-teal')+cancel
   }
   const name=choose(pending?.town??t)
   stage.innerHTML=`<div class="td-perf" aria-hidden="true">${wing}<b>KZ · ${String(pending?.town??t).padStart(3,'0')}</b><span>TOGETHER</span></div>
    <div class="td-billet"><div class="td-series"><span>${name}</span><time></time></div>
     <h3>${heading}</h3><p>${message}</p><div class="td-route">${choices}</div>
     ${live&&showUrl?'<input type="text" readonly aria-label="'+say('待ち合わせリンク','Ticket link')+'">':''}
    </div>`
   if(showUrl&&live&&stage.querySelector('input'))stage.querySelector('input').value=shareLink(location.href,t,english?'en':'ja',live)
   if(focus)Array.from(stage.querySelectorAll('button')).find(b=>b.dataset.tide===focus)?.focus({preventScroll:true})
  }
  const time=stage.querySelector('time')
  const label=seconds?pad(Math.floor(seconds/60))+':'+pad(seconds%60):pending?'00:00':'30:00'
  if(time&&time.textContent!==label)time.textContent=label
 }
 function openView(spot){
  show(spot,radio.now())
  if(!spot.hidden)spot.scrollIntoView({block:'start',behavior:'instant'})
 }
 async function click(cmd,stage){
  footer('')
  if(cmd==='pair-decline'||cmd==='pair-end'){
   const end=cmd==='pair-end'
   pending=null;unseen=false;expanded=false;showUrl=false;joinedOnce=false
   if(end)radio.attend('')
   show(stage,radio.now())
   if(end)footer(say('待ち合わせから抜けました。','You left the party.'))
   else close()
   return
  }
  if(cmd==='pair-open'||cmd==='pair-refresh'){
   if(cmd==='pair-refresh')pending=null
   expanded=true;openView(stage)
   stage.querySelector('button')?.focus({preventScroll:true})
   return
  }
  const accepting=cmd==='pair-accept'
  const value=accepting?pending?.code:cmd==='pair-make'?newRibbon(radio.now()):radio.ribbon
  if(!remaining(value,radio.now())){show(stage,radio.now());return}
  if(!radio.enabled){log.preference('online',true);radio.toggle(true)}
  if(!radio.attend(value))return
  const town=pending?.town
  joinedOnce=true;pending=null;unseen=false;expanded=false;showUrl=false
  if(accepting){
   close()
   if(town!==here())travel(town)
   return
  }
  openView(stage)
  const link=shareLink(location.href,here(),english?'en':'ja',value)
  try{
   await navigator.clipboard.writeText(link)
   if(radio.ribbon===value)footer(say('切符をコピーしました。信頼する人にだけ渡してください。','Ticket copied. Share only with people you trust.'))
  }catch{
   if(radio.ribbon!==value)return
   showUrl=true;openView(stage)
   const input=stage.querySelector('input')
   input?.focus();input?.select()
   footer(say('選択された切符のリンクをコピーしてください。','Copy the selected link.'))
  }
 }
 return {widget,show,click,invite,get pending(){return unseen},seen(){unseen=false}}
}
