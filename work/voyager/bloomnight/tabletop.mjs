import {suite,schemes,things,palette} from './little-wishes.mjs'
import {english,say,$,htmlText as esc,place} from './language.mjs'
import {icon} from './symbols.mjs'
import {wave,hump,mix} from './route.mjs'
import {CX,CZ} from './glass-front.mjs'
const {sin,cos,PI,exp,abs,max,min}=Math
const button=(key,symbol,label)=>'<button type="button" data-yo="'+key+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+icon(symbol,19)+'</button>'
const townCode=n=>String(n).padStart(3,'0')
export function atelier({ctx,book,player,notes}){
 let session=null,draft=null,now=null,turn=null
 const live=()=>ctx.env.state()
 function enter(){
   const t=ctx.state.t,k=book.data.glass[t],already=Number.isInteger(k)
   draft=suite(t,ctx.W)
   const s=session={angle:0,order:already?schemes[k]:'',done:already?-20:Infinity,at:0,pulses:[-121,-121,-121],yaw:.161,orbit:.161,close:0,porthole:0,since:0}
   const name=esc(draft.resident)
   const invitation=book.data.reunions.includes(t)?say('手紙のつづき　星の温室','After the letter'):say('星の温室','Star Glasshouse')
   player.innerHTML='<section id="yo-studio">'+
    '<header><div><small>'+invitation+'　/　'+townCode(t)+'</small><h2>'+esc(draft.title)+'</h2></div><div class="lens">'+
    (t===23?'<button id="st-window" aria-pressed="false" type="button" data-yo="east-view" hidden>'+icon('moon',18)+'<span>'+say('東の窓','East window')+'</span></button>':'')+
    button('camera','photo',say('一枚撮る','Save a photo'))+
    button('close','close',say('歩いて探検する','Close and explore on foot'))+
    '</div></header>'+
    '<div id="st-orbit" aria-hidden="true"></div>'+
    '<footer><div id="st-voice"><small>'+name+'</small><p aria-live="polite" id="st-line"></p></div>'+
    '<div id="st-set">'+draft.items.map((key,i)=>'<button data-yo="add-'+i+'" style="--gem:#'+palette[i][0].toString(16)+'"><i>'+(i+1)+'</i>'+say(...things[key])+'</button>').join('')+'</div>'+
    '<div id="st-ready" hidden>'+
    button('redo','return',say('別の順で作る','Build it again'))+(t?'<button data-yo="desk-mail">'+icon('post',18)+say('手紙','Letter')+'</button>':'')+
    '<button data-yo="sky-lights">'+icon('star',18)+say('群島へ灯を送る','Light up the islands')+'</button>'+
    '<button data-yo="unfold">'+icon('walk',18)+say('温室を歩く','Look around')+'</button></div>'+
    '<small id="st-hint"></small></footer></section>'
   now=$('yo-studio')
   update(true)
   const orbit=$('st-orbit')
   orbit.onpointerdown=e=>{turn=[e.clientX,s.orbit];orbit.setPointerCapture(e.pointerId)}
   orbit.onpointermove=e=>{if(turn)s.orbit=turn[1]+(e.clientX-turn[0])*.0063}
   orbit.onpointerup=orbit.onlostpointercapture=()=>turn=null
   notes.bell(0,.068,.43,1)
   if(already)notes.phrase([2,4,7],.219,.53)
 }
 function leave(){session=null;draft=null;now=null;turn=null}
 function update(first=false){
   const a=session.order,full=a.length===3
   const table=$('st-set'),btns=table.children
   for(let i=0;i<3;i++){
     const pressed=a.includes(String(i))
     btns[i].setAttribute('aria-pressed',String(pressed))
     if(pressed)btns[i].querySelector('i').innerHTML=icon('check',15)
   }
   table.hidden=full
   $('st-ready').hidden=!full
   const button=$('st-window')
   if(button)button.hidden=!full
   $('st-line').textContent=full?draft.line:draft.request
   $('st-hint').textContent=full?
     (session.earned?say('小さな街が動きだした。＋10 コイン','Your miniature is alive. +10 coins.'):say('この街の温室に飾っています。','On display in this town’s glasshouse.')):
     say('三つを好きな順で選ぼう。最初の一つが空の色になる。','Add all three in any order. The first sets the color of the sky.')
   if(session.order.length>0&&!full)$('st-hint').textContent=say('あと'+(3-a.length)+'つ。横になぞると角度が変わるよ。',(3-a.length)+' to go. Drag to turn the view.')
   if(!first&&full)now.querySelector('[data-yo=sky-lights]').focus({preventScroll:true})
 }
 function touch(k){
   const s=session
   if(!s)return false
   if(k==='east-view'&&ctx.state.t===23&&s.order.length===3){
     s.porthole=(s.porthole+1)%3;s.since=s.at
     const yes=s.porthole!==0,b=$('st-window')
     b.setAttribute('aria-pressed',String(yes))
     b.querySelector('span').textContent=s.porthole===1?say('お茶をのぞく','Tea for two'):s.porthole===2?say('模型へ戻る','Miniature'):say('東の窓','East window')
     now.toggleAttribute('data-window',yes)
     $('st-hint').textContent=yes?(s.porthole===1?say('午前5時5分　小さな終電を見送る','5:05 am · The last train rolls by.'):say('おかえり。お茶、ふたりぶん。','Welcome home. Tea for two.')):say('この街の温室に飾っています。','On display in this town’s glasshouse.')
     notes.phrase(yes?[0,7,14]:[12,7,4],.112,.482)
     return true
   }
   if(k==='redo'){
     if(s.order.length!==3)return true
     const a=s.at;enter();session.order='';session.at=a;session.done=Infinity;session.pulses=[-121,-121,-121]
     Array.from($('st-set').children).forEach((el,i)=>el.querySelector('i').textContent=String(i+1))
     update();return true
   }
   if(!/^add-[012]$/.test(k))return false
   const id=k.slice(-1),i=+id
   notes.bell([0,4,7][i],.007,.91,1,[-.24,0,.24][i])
   if(s.order.includes(id))return true
   // For the second piece align the two finished plates to the sides.
   const side=s.order.length===1?((Number(s.order)+1)%3===i?1:-1):1
   const aim=PI-i*2*PI/3-.367+(s.order.length===1?PI/3:.89)*side-s.yaw
   s.angleTarget=s.angle+Math.atan2(sin(aim-s.angle),cos(aim-s.angle))
   s.order+=id;s.pulses[i]=s.at
   if(s.order.length===3){
      s.done=s.at;s.earned=book.buildBox(schemes.indexOf(s.order))
      notes.hit('wind');notes.phrase(book.data.song,.276,.746)
      notes.bell(7,1.664,.67,2,.17);notes.bell(4,2.41,.47,1,-.23)
   }
   update()
   return true
 }
 function key(e){
   const s=session
   if(!s)return false
   let k=e.code
   if(k==='KeyK'&&ctx.state.t===23&&s.order.length===3){e.preventDefault();if(!e.repeat)touch('east-view');return true}
   if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();s.orbit+=k==='ArrowLeft'?.25:-.25;return true}
   if(k==='KeyE'&&s.order.length<3)k='Digit'+(1+[0,1,2].find(n=>!s.order.includes(String(n))))
   if(/^(Digit|Numpad)[1-3]$/.test(k)){
    e.preventDefault()
    if(!e.repeat)touch('add-'+(Number(k.at(-1))-1))
    return true
   }
   return false
 }
 function lens(point,at,vertical,reduced){
   const s=session
   const dt=min(.15,max(0,at-s.at));s.at=at
   const move=reduced?0:at
   const f=reduced?1:1-exp(-dt*3.726)
   const finished=s.order.length===3
   const age=at-s.done
   if(!reduced&&finished)s.angle+=dt*.287
   else s.angle+=((s.angleTarget||0)-s.angle)*f
   s.yaw+=(s.orbit-s.yaw)*f
   if(finished&&s.porthole&&ctx.state.t===23){
     const a=-2.27,c=cos(a),d=sin(a)
     const p=(x,z,y)=>point(CX+(5.98-z)*d+x*c,CZ-(5.98-z)*c+x*d,y)
     const k=reduced?1:wave(0,4.072,at-s.since)
     // Orbit the tea or the porthole, never through the two waiting seats.
     const wob=reduced?0:sin(.437*(at-s.since))*.108
     const turn=Math.atan(s.yaw-.161)*.193
     if(s.porthole===1){
       const r=vertical?4.087:3.683-1.614*k
       return [p(-.53*(1-k)+wob+turn,r,1.538+.928*k),p(.033,-.026,2.166+.142*k),vertical?69:45.4+8.7*k]
     }
     return [p(.123-.24*k+.299*turn,vertical?.787:.653-.131*k,.892-.081*k),p(0,-.11,.669),vertical?78:29.839]
   }
   const intro=reduced?1:wave(0,1.5,at)
   const look=!reduced&&finished?hump(.49,3.886,5.4,9.429,age):0
   const a=s.yaw+.083*sin(move*.241)+(.31-.31*intro)+.439*look
   const r=(vertical?5.14:3.78)+.783*look+.32*(1-intro)
   return [point(CX+r*sin(a),CZ-r*cos(a),2.828+.296*look+.292*(1-intro)),point(CX,CZ,1.431+(vertical?.177:0)+look*2.616),vertical?68:44+look*18]
 }
 return {enter,leave,touch,key,lens,get session(){return session},get draft(){return draft}}
}
