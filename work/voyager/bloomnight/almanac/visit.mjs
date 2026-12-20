import {eventAt,eventsForTown,puzzleFor,judgePuzzle} from './core.mjs'
import {css} from './styles.mjs'
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const shades=['#f5b3a0','#a6d8cf','#e8d28a','#bcb4ed']
const starPoints=[[90,114],[195,59],[305,131],[420,61],[515,112]]
const sym=(x,y,r=5)=>`<path d="M${x-r} ${y}h${r*2}M${x} ${y-r}v${r*2}" stroke="#ffe7b0" stroke-width="2"/>`
const boat=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M-37 8Q0 47 37 8Z" fill="#496d7b" stroke="#95bbc2"/><path d="M-18 7V-32Q0-45 18-32V7Z" fill="${c}" stroke="#ffe9b0"/><path d="M-14-12H14M-14-26H14M0-37V8" stroke="#8a644077"/>${sym(0,-13,4)}</g>`
const flower=(x,y,fill,n)=>`<g transform="translate(${x} ${y})"><path d="M0 0V70M0 40Q-30 20-30 35Q-25 50 0 50M0 55Q30 30 28 45Q20 60 0 63" fill="none" stroke="#91bc9b" stroke-width="5"/>${Array.from({length:6},(_,i)=>`<ellipse cx="0" cy="-14" rx="10" ry="22" fill="${fill}" transform="rotate(${i*60})"/>`).join('')}<circle r="11" fill="#ead496"/><text y="96" fill="#d4e5dc" font-size="16" text-anchor="middle">${n}</text></g>`
function scene(e,p,values,selected,english){
 const night=['night','midnight'].includes(e.phase),sun=e.phase==='sunset'?'#e8af86':night?'#e3e5c4':'#fff0b8'
 let shapes=`<circle cx="490" cy="45" r="22" fill="${sun}" opacity=".8"/><path d="M0 160Q90 110 180 153T350 145T600 136V300H0Z" fill="#224456"/><path d="M0 193Q100 155 200 180T400 174T600 185V300H0Z" fill="#2d5860"/>`
 shapes+=Array.from({length:9},(_,i)=>{const x=15+i*72,y=165+(i%3)*12;return `<path d="M${x} ${y}l23-24 23 24v45h-46Z" fill="#172e43"/><path d="M${x+11} ${y+8}h8v13h-8ZM${x+28} ${y+8}h7v13h-7Z" fill="#f4d492" opacity="${.3+(i%3)*.2}"/>`}).join('')
 if(e.game==='stars'){
  shapes+=`<path d="${values.map((v,i)=>(i?'L':'M')+starPoints[v].join(' ')).join(' ')}" fill="none" stroke="#f1d394" stroke-width="3"/>`
  shapes+=starPoints.map(([x,y],i)=>`<g class="alm-glow"><circle cx="${x}" cy="${y}" r="${values.includes(i)?11:7}" fill="${values.includes(i)?'#ffe5a4':'#adc7ce'}"/>${sym(x,y,13)}<text x="${x}" y="${y+32}" fill="#e7f4ed" text-anchor="middle" font-size="18">${i+1}</text></g>`).join('')
 }else if(e.game==='garden'){
  shapes+=`<path d="M0 240Q300 208 600 240V300H0Z" fill="#386653"/>`
  shapes+=[145,300,455].map((x,i)=>flower(x,128,values[i]===p.targets[i]?'#f7dab2':'#b4becb',`${i+1} · ${values[i]}/${p.targets[i]}`)).join('')
  shapes+=`<path d="M${[145,300,455][selected]} 40q-20 25 0 29q20-4 0-29Z" fill="#94d9e6"/>`
 }else if(e.game==='weave'){
  shapes+=[145,300,455].map((x,i)=>`<g transform="translate(${x} 125)"><path d="M0 0V125" stroke="#a4b6ac" stroke-width="5"/><g transform="rotate(${values[i]*90})"><path d="M-46-40Q0-55 46-40L0 0Z M-46 40Q0 55 46 40L0 0Z" fill="${values[i]===p.turns[i]?'#f1d09b':'#8caeaf'}" stroke="#d9e9d9"/><path d="M-36 0H36L22-11M36 0L22 11" fill="none" stroke="#edf8e6" stroke-width="4"/></g><circle r="8" fill="#f8e3b7"/></g>`).join('')
 }else if(e.game==='bells'){
  shapes+=`<path d="M40 50Q300 85 560 50" stroke="#b6c5bd" fill="none" stroke-width="3"/>`
  shapes+=Array.from({length:5},(_,i)=>{const x=80+i*110,lit=values.at(-1)===i;return `<path d="M${x} 60V${90+i*9}" stroke="#e2c994"/><path d="M${x-22} ${110+i*9}Q${x-20} ${80+i*9} ${x} ${80+i*9}Q${x+20} ${80+i*9} ${x+22} ${110+i*9}Z" fill="${lit?'#ffe5ab':'#9db9be'}" stroke="#d8e7dc"/><path d="M${x} ${110+i*9}V${153+i*9}" stroke="#d5d8bb"/><path d="M${x-10} ${153+i*9}h20v30h-20Z" fill="${shades[i%4]}"/><text x="${x}" y="${205+i*5}" fill="#dce8dc" text-anchor="middle" font-size="18">${(english?['Do','Re','Mi','Sol','La']:['ド','レ','ミ','ソ','ラ'])[i]}</text>`}).join('')
 }else{
  shapes+=`<path d="M0 210Q120 195 240 212T600 213V300H0Z" fill="#32667b"/>`
  shapes+=[145,300,455].map((x,i)=>`<circle cx="${x}" cy="${105}" r="12" fill="${shades[p.colours[i]]}"/>${boat(x,190,shades[values[i]])}<path d="M${x-20} 248q20 8 40 0" stroke="${shades[values[i]]}" fill="none" opacity=".6"/>`).join('')
 }
 if(e.weather.type==='rain')shapes+=Array.from({length:14},(_,i)=>`<path d="M${20+i*43} ${20+i%4*45}l-4 13" stroke="#b8e1e5" opacity=".4"/>`).join('')
 return `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(e.title[english?'en':'ja'])}">${shapes}</svg>`
}

/** Modal-only controller; owns no world state or shared progress.
 * now: synchronised epoch-ms function; language: 'ja'|'en' or a getter.
 * onComplete(receipt,event): may return a promise; false/rejection permits retry.
 */
export function createAlmanac({now=()=>Date.now(),language='ja',onComplete,onClose}={}){
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 const dialog=document.createElement('dialog');dialog.className='alm';(document.getElementById?.('walking')||document.body).append(dialog);dialog.style?.setProperty?.('pointer-events','auto')
 const lang=()=>typeof language==='function'?language():language
 const text=(ja,en)=>lang()==='en'?en:ja
 const tr=x=>x?.[lang()==='en'?'en':'ja']||''
 let event=null,puzzle=null,values=[],selected=0,startedAt=0,interval=null,previousFocus=null,busy=false,result=false,audio=null,sound=false,context=null,notified=false
 function note(i){if(!sound)return;try{audio||=new (globalThis.AudioContext||globalThis.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=[261.63,293.66,329.63,392,440][i];g.gain.setValueAtTime(.04,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.45);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.5)}catch{sound=false}}
 const key=(label,action,picked=false)=>`<button class="alm-key" data-action="${action}" data-picked="${picked}">${esc(label)}</button>`
 function close(){if(!dialog.open)return;dialog.close();cleanup()}
 function cleanup(){clearInterval(interval);interval=null;event=null;busy=false;result=false;audio?.suspend().catch(()=>{});previousFocus?.focus?.();if(!notified){notified=true;onClose?.()}}
 function meta(){const left=Math.max(0,Math.ceil((event.endsAt-now())/1000));return `${tr(event.phaseLabel)} · ${left?text('あと','Ends in ')+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):text('まもなく次の集まりへ','The next gathering is beginning')}`}
 function status(message){const el=dialog.querySelector('.alm-status');if(el)el.textContent=message}
 function header(){return `<header class="alm-head"><div><div class="alm-eyebrow">${text('風待ち群島 · まちの暦','Kazemachi · Town almanac')}</div><div>${esc(context?.title||tr(event.regionName)+' · '+tr(event.kindName))}</div></div><button class="alm-close" data-action="close" aria-label="${text('閉じる','Close')}">×</button></header>`}
 function draw(){
  const p=puzzle,sequence=event.game==='bells'?p.sequence.map(i=>text(['ド','レ','ミ','ソ','ラ'][i],['Do','Re','Mi','Sol','La'][i])).join(' → '):p.sequence.map(i=>i+1).join(' → ')
  let guide='',controls=''
  if(['stars','bells'].includes(event.game)){guide=text('見本：','Guide: ')+sequence;controls=Array.from({length:5},(_,i)=>key(event.game==='bells'?text(['ド','レ','ミ','ソ','ラ'][i],['Do','Re','Mi','Sol','La'][i]):String(i+1),'pick:'+i,values.at(-1)===i)).join('')}
  if(event.game==='garden'){guide=text('しずく：','Drops: ')+p.targets.join(' · ');controls=[0,1,2].map(i=>key(text('花','Flower ')+(i+1),'select:'+i,selected===i)).join('')+key(text('＋しずく','+ Drop'),'drop')+key(text('ひとしずく戻す','− Drop'),'undo-drop')}
  if(event.game==='weave'){guide=text('風の見本：','Wind guide: ')+p.turns.map(i=>['→','↓','←','↑'][i]).join('　');controls=[0,1,2].map(i=>key(text('帆','Sail ')+(i+1)+' ↻','rotate:'+i)).join('')}
  if(event.game==='lantern'){guide=text('岸辺の見本：','Bank guide: ')+p.colours.map((c,i)=>(i+1)+' '+text(['桃','青緑','金','藤'][c],['Rose','Teal','Gold','Lilac'][c])).join(' · ');controls=[0,1,2].map(i=>key(text('舟','Boat ')+(i+1)+' · '+text(['桃','青緑','金','藤'][values[i]],['Rose','Teal','Gold','Lilac'][values[i]]),'colour:'+i)).join('')}
  dialog.innerHTML=header()+`<div class="alm-body"><div class="alm-meta"><span data-countdown>${esc(meta())}</span><span>${esc(tr(event.host))}</span></div><h2 id="alm-title">${esc(tr(event.title))}</h2><p class="alm-story">${esc(tr(event.story))}</p><p class="alm-heritage">${esc(tr(event.discovery))}</p><div class="alm-stage">${scene(event,p,values,selected,lang()==='en')}</div><p class="alm-guide">${esc(guide)}</p><p class="alm-small">${esc(tr(event.instruction))}</p><div class="alm-controls">${controls}</div><div class="alm-status" role="status" aria-live="polite"></div><div class="alm-actions"><button class="alm-action" data-action="finish">${text('できた、届けよう','Send it to the town')}</button><button class="alm-action secondary" data-action="reset">${text('もう一度','Start again')}</button></div><div style="text-align:center"><button class="alm-sound" data-action="sound">${sound?text('音：入','Sound: on'):text('音：切','Sound: off')}</button></div><div class="alm-foot">${text('１日は24分。みんな同じ空の時刻で過ごしています。しるしは各街で現実の１日（日本時間）に１つ。別の時間の遊びも楽しめます。','A day lasts 24 minutes, shared by everyone. Each town offers one mark per real day (Japan time). You can still enjoy its other gatherings.')}<span class="alm-next">${text('次の集まり：','Next gathering: ')}${esc(tr(eventsForTown(event.townId,now()).next.title))}</span></div></div>`
  dialog.setAttribute('aria-labelledby','alm-title');tick()
 }
 function update(){const focus=dialog.querySelector(':focus')?.dataset.action;draw();if(focus)dialog.querySelector(`[data-action="${focus}"]`)?.focus()}
 function tick(){if(!event||result)return;const label=dialog.querySelector('[data-countdown]');if(label)label.textContent=meta();const finish=dialog.querySelector('[data-action=finish]');if(finish)finish.disabled=busy||now()-startedAt<1500||now()>event.endsAt+120000;if(now()>event.endsAt+120000)status(text('この集まりはおしまい。閉じて、次の遊びに立ち寄ってね。','This gathering has ended. Close this page to join the next one.'))}
 async function finish(){
  if(busy||now()-startedAt<1500||now()>event.endsAt+120000)return
  if(!judgePuzzle(event,values)){status(text('あと少し。見本と見くらべてみよう。','Almost. Compare your work with the guide.'));return}
  busy=true;tick();status(text('旅のしるしを記録しています…','Recording your journey mark…'))
  const receipt={townId:event.townId,eventId:event.id,startedAt,completedAt:Math.floor(now()),solution:values.slice()},doneEvent=event
  try{
   const response=await onComplete?.(receipt,doneEvent)
   if(response===false||response?.ok===false)throw Error('not saved')
   if(event!==doneEvent||!dialog.open)return
   result=true;busy=false;clearInterval(interval)
   dialog.innerHTML=header()+`<div class="alm-body alm-result alm-toast"><div class="alm-medal" aria-hidden="true">✧</div><div class="alm-eyebrow">${text('この街とつながった','A little closer to this town')}</div><h2 id="alm-title">${esc(tr(event.reward))}</h2><p>${text('あなたのひと手間で、窓にひとつ灯りが増えました。','One small touch from you. One more light in a window.')}</p><p class="alm-heritage">${response?.relay?text('三島の渡り便が届きました！','Three-island relay complete!'):response?.progress?text('三島の渡り便','Three-island relay')+'　'+response.progress+'/3 · ':''}${esc(tr(event.regionName))} · ${esc(tr(event.custom))}</p><p class="alm-small">${response?.sessionOnly?text('この画面の旅券に記録しました。閉じる前に旅券を書き出してください。','This pass is in memory only. Export it before leaving.'):response?.local?text('旅の手帳に記録しました。共有の記録にはまだ反映されていません。','Recorded in your travel notebook. The shared record has not been updated.'):onComplete?text('旅のしるしとして届けました。同じ街は１日１回、みんなの祝祭に数えられます。','Delivered as a journey mark. Each town counts once a day toward the shared celebration.'):text('この場で遊びました。共有の記録にはまだ接続されていません。','Played here. Shared records are not connected.')}</p><button class="alm-action" data-action="close">${text('旅の続きへ','Back to the journey')}</button></div>`
   dialog.querySelector('[data-action=close]')?.focus()
  }catch{if(event!==doneEvent)return;busy=false;tick();status(text('記録に届きませんでした。もう一度「届けよう」を押せます。','The record did not arrive. You can send it again.'))}
 }
 dialog.addEventListener('click',ev=>{
  const action=ev.target.closest('[data-action]')?.dataset.action;if(!action)return
  if(action==='close'){if(!busy)close();return}if(!event||busy||result)return
  const [cmd,arg]=action.split(':'),i=Number(arg)
  if(cmd==='finish'){void finish();return}
  if(cmd==='pick'){if(values.length>=4)values=[];values.push(i);if(event.game==='bells')note(i)}
  if(cmd==='select')selected=i
  if(cmd==='drop')values[selected]=Math.min(3,values[selected]+1)
  if(cmd==='undo-drop')values[selected]=Math.max(0,values[selected]-1)
  if(cmd==='rotate')values[i]=(values[i]+1)%4
  if(cmd==='colour')values[i]=(values[i]+1)%4
  if(cmd==='sound'){sound=!sound;if(sound)note(0);else audio?.suspend().catch(()=>{})}
  if(cmd==='reset')values=['garden','weave','lantern'].includes(event.game)?[0,0,0]:[]
  update()
 })
 dialog.addEventListener('cancel',ev=>{ev.preventDefault();if(!busy)close()})
 dialog.addEventListener('close',()=>{if(event)cleanup()})
 // Inputs inside a modal must never also steer the underlying 3D player.
 dialog.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Escape'){ev.preventDefault();if(!busy)close()} })
 dialog.addEventListener('keyup',ev=>ev.stopPropagation())
 function open(townId,options={}){if(dialog.open||busy)return false;startedAt=Math.floor(now());event=eventAt(townId,startedAt);puzzle=puzzleFor(event);values=['garden','weave','lantern'].includes(event.game)?[0,0,0]:[];selected=0;result=false;notified=false;context=options;previousFocus=document.activeElement;draw();dialog.showModal();dialog.querySelector('.alm-key')?.focus();interval=setInterval(tick,250);return true}
 return {open,close,get isOpen(){return dialog.open},get activeEvent(){return event},destroy(){if(dialog.open)close();clearInterval(interval);audio?.close().catch(()=>{});dialog.remove();style.remove()}}
}
