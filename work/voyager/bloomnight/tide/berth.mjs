import {say,place} from '../language.mjs'
import {voyageAt,illumination} from './voyage.mjs'

// A woodcut of the real ferry for the timetable. Reuse it on the dock bell.
const engraving=`<svg class="td-ship-art" aria-hidden="true" viewBox="0 0 146 88" fill="none">
 <circle cx="83" cy="43" r="40" fill="#a5f8ea" opacity=".12"/>
 <g fill="#ffdf93"><path d="M21 19l1.8 5.2 5.2 1.8-5.2 1.8L21 33l-1.8-5.2L14 26l5.2-1.8zM118 9l1.8 5 5.2 2-5.2 1.8-1.8 5.2-1.8-5.2L111 16l5.2-2zM48 6l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>
 <circle cx="34" cy="17" r="1.6"/><circle cx="66" cy="10" r="1.8"/><circle cx="131" cy="31" r="2.2"/><circle cx="20" cy="64" r="2"/></g>
 <path d="M8 57c18-1 24 0 38 3M14 53c10 0 13-1 21-3M14 72h37M73 81h28M101 76h26" stroke="#a3ece9" stroke-linecap="round" opacity=".6"/>
 <path d="M27 43c-6 1-16 1-20-6 10-2 17-2 24 2C32 31 38 28 48 28c-2 8-7 13-13 15 13 8 28-11 55-13 26-2 46 5 46 21 0 15-26 20-47 17-24-3-39-11-62-25z" fill="#58c9c1" stroke="#fbe5ab" stroke-width="1.2"/>
 <path d="M32 44c12 11 40-7 64-8 24-2 34 7 37 14-26 17-72 14-101-6" fill="#1c5572"/>
 <path d="M64 58c21 10 63 4 72-7-3 22-47 23-72 7z" fill="#ffefd0"/>
 <path d="M89 54c-4 13-17 18-33 16l14-9 9-7" fill="#2aa9ae" stroke="#ffdc8c" stroke-width="1.4"/>
 <path d="M59 46l10-4 9 5 15-5 7 3" stroke="#ffde96"/>
 <g fill="#fada8a"><circle cx="60" cy="46" r="2"/><circle cx="69" cy="42" r="2"/><circle cx="78" cy="47" r="2.8"/><circle cx="93" cy="42" r="2"/><circle cx="100" cy="45" r="2"/></g>
 <circle cx="118" cy="47" r="4.6" fill="#ffdc8c"/><circle cx="118" cy="47" r="3" fill="#08172d"/><circle cx="119" cy="46" r="1" fill="white"/>
 <path d="M72 33V21h30v9" fill="#a25149" stroke="#ffe4ac" stroke-width="1.4"/>
 <path d="M67 22l9-8h21l10 7z" fill="#f28d5c"/>
 <path d="M78 23v7m8-7v7m8-7v6" stroke="#ffe39a" stroke-width="4"/>
 <path d="M87 15V4" stroke="#ffebc5" stroke-width="1.5"/><path d="M86 4l-13 3 13 4" fill="#fd995c"/>
 </svg>`
export function dockBell(visit,radio,action){
 const ship=voyageAt(radio.now())
 if(ship.town!==visit)return ''
 const sent=receipt(radio,ship)
 return action('light-ship',engraving+'<span>'+(sent?say('星鯨号','Whale'):say('灯す','Light'))+'</span>','td-ship-btn','',sent?say('星鯨号を見上げる','Watch the Star Whale'):say('星鯨号に灯りを送る','Light up the Star Whale'))
}
export function receipt(radio,ship){
 const s=radio.state.ship
 return s?.no===ship.no&&(!radio.enabled||s.shared)?s:null
}
export function wharf(W,radio,action,choose,town,now){
 const ship=voyageAt(now),here=town===ship.town
 const heading=here?say('この街に寄港中','At this stop'):say('ただいま寄港中','Now moored')
 const label=here?(receipt(radio,ship)?say('見上げる','Watch'):say('灯りを送る','Send a light')):say('船に会いに行く','Meet the ship')
 return `<section class="td-pier">
  ${engraving}
  <div class="td-flag"><b>${say('星鯨号','Star Whale')}　<small>${heading}</small></b>
  <span>${choose(ship.town)}</span>
  <small id="td-sailing"></small></div>
  <div class="td-ticket">${action(here?'light-ship':'whale',label,'td-gold',here?'lantern':'gate')}<small id="td-hold"></small></div></section>`
}
export function timetable(W,radio,now,$){
 const ship=voyageAt(now),s=radio.state,personal=receipt(radio,ship)
 const next=place(W,ship.next),remaining=Math.ceil((ship.until-now)/1000),n=radio.enabled&&s.cargo?.no===ship.no?s.cargo.n:personal?1:0
 const show=k=>String(k).padStart(2,'0')
 const when=Math.floor(remaining/60)+':'+show(remaining%60)
 const line=$('#td-sailing'),record=$('#td-hold')
 if(!line||!record)return
 const at=say(when+' 後に出航　次は'+next,'Sails in '+when+' for '+next)
 const target=illumination(n).next
 const tally=!radio.enabled?(personal?say('ひとりの灯りを送りました','Your solo light is aboard'):say('ひとりで見送る','Solo voyage')):
  (personal?say('あなたは'+personal.number+'灯目　','Lamp '+personal.number+' · '):'')+
  (target&&n?say(n+' / '+target+' 灯',n+' / '+target+' lit'):n?say(n+' 灯が集結',n+' lights aboard'):say('最初の一灯を届けよう','Bring the first light'))
 if(line.textContent!==at)line.textContent=at
 if(record.textContent!==tally)record.textContent=tally
}
