import {farewell} from './farewell.mjs'
import {bloomOfLights} from './lantern-sky.mjs'
import {say,place,$,htmlText as esc} from './language.mjs'
import {icon} from './symbols.mjs'
import {issued} from './editions.mjs'
import {clamp} from './route.mjs'
const {abs,min,max,exp,hypot}=Math
const button=(k,key,label,text=true)=>'<button type="button" data-yo="sky-'+k+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+icon(key,18)+(text?'<span>'+esc(label)+'</span>':'')+'</button>'
export function lanternMail({ctx,book,notes,player,toLetter,returnDesk}){
 const {state,env,W}=ctx,current=env.state
 let live=null,shade=null,clock=0,offset=0,origin=0,turn=0,tap=-100,last=0,part=-1
 let target=0,selection=false,arrivals=0,drag=null,view=null,pin=null,hold=null,info=null
 let level=0,when=-100
 let group=null,posing=false,startPose=0
 function together(show){
   if(show&&!group)group=farewell(current().sky.root,current().reduced)
   posing=show;startPose=clock;turn=offset=0
   if(!show)group?.hide()
   else{selection=false;pin.hidden=true;notes.bell(4,0,.54)}
   const toggle=player.querySelector('[data-yo="sky-group"]')
   toggle.setAttribute('aria-pressed',String(show))
   toggle.title=toggle.ariaLabel=show?say('群島の眺めに戻る','Back to the islands'):say('リリベルと旅人の記念写真','Pose with Lily and the traveller')
   $('sk-lights').toggleAttribute('data-portrait',show)
   if(show&&document.activeElement?.closest('#sk-reply,[data-yo=sky-next],[data-yo=sky-snap]'))toggle.focus({preventScroll:true})
   if(!show&&document.activeElement?.closest('[data-yo=sky-save],[data-yo=sky-return]'))toggle.focus({preventScroll:true})
   $('sk-lights').querySelector('h2').textContent=show?say('記念写真','On the mail boat'):say('五百の灯','A song in 500 lights')
 }
 const neighbours=()=>book.data.opened
 const pick=(n,sound=true)=>{
   if(!Number.isInteger(n)||n<1||n>500||!live)return
   target=n
   if(sound){if(clock-when>.1)notes.bell(book.data.song[n%book.data.song.length],0,.54);when=clock;selection=true}
   const t=String(n).padStart(3,'0'),name=place(W,n),person=W.name(issued[n][0])
   const seen=neighbours().includes(n)
   $('sk-index').textContent=t+'　·　'+(seen?say('読んだ手紙','Already read'):say('まだ読んでいない手紙','Unread'))
   $('sk-place').textContent=name
   $('sk-who').textContent=person
   $('sk-who').title=person
   info.title=name+'  ·  '+person
   pin.textContent=t+'  '+name
   pin.hidden=!selection
 }
 function next(dir=1,sound=true){
   let j=0,n=target||state.t||12,read=new Set(neighbours())
   do{n=(n+136*dir+(dir<0?-1:1)+499)%500+1;j++}
   while(!sound&&(n===state.t||read.has(n)&&read.size<499)&&j<500)
   pick(n,sound)
 }
 function enter(){
   const {sky,reduced}=current()
   shade=env.light(false)
   if(shade!==2)env.light(2,true)
   live=bloomOfLights({sky,town:state.t,data:book.data,reduced,W})
   part=-1;clock=0;offset=origin=turn=0;when=-100;tap=-100;last=0;level=0;target=0;selection=false
   player.innerHTML='<section id="sk-lights">'+
   '<div id="sk-world" aria-hidden="true"><span id="sk-pin" hidden></span></div>'+
   '<header><div><small>'+esc(place(W,state.t))+'</small><h2>'+say('五百の灯','A song in 500 lights')+'</h2>'+
    '<span id="sk-count"></span></div><div class="sk-icons">'+
    button('group','heart',say('リリベルと旅人の記念写真','Pose with Lily and the traveller'),false)+
    button('repeat','return',say('はじめから','Replay the lights'),false)+
    button('snap','photo',say('写真を保存','Save a photo'),false)+
    button('back','close',say('温室に戻る','Return to the glasshouse'),false)+
    '</div></header><footer><p id="sk-photo-hint">'+say('音を鳴らすと、ふたりがポーズをとるよ。','Chime to make them strike a pose.')+'</p><p id="sk-hint">'+say('灯籠を一つ選んで、その街の手紙を読もう。','Pick a lantern to read a letter from its town.')+'</p><div class="sk-bar">'+
    button('bell','music',say('音を送る','Chime'))+
    '<button id="sk-reply" data-yo="sky-read"><div id="sk-info"><small id="sk-index"></small><b id="sk-place"></b><span id="sk-who"></span></div>'+icon('post',24)+'<strong>'+say('ひらく','Read')+'</strong></button>'+
    button('next','star',say('次の灯','Next'))+
    button('save','photo',say('写真を保存','Save photo'))+button('return','return',say('灯りに戻る','Lanterns'))+'</div></footer></section>'
   view=$('sk-world');pin=$('sk-pin');hold=$('sk-count');info=$('sk-info')
   view.onpointerdown=e=>{
    if(e.button!==0&&e.pointerType==='mouse')return
    drag=[e.clientX,e.clientY,e.pointerId,turn];view.setPointerCapture(e.pointerId)
   }
   view.onpointermove=e=>{
     if(!drag||drag[2]!==e.pointerId)return
     turn=clamp(drag[3]+(drag[0]-e.clientX)*.0022,-.681,.681)
   }
   view.onpointerup=e=>{
    if(!drag||drag[2]!==e.pointerId)return
    if(hypot(e.clientX-drag[0],e.clientY-drag[1])<7){
      if(posing){strike();drag=null;return}
      const q=view.getBoundingClientRect(),x=e.clientX-q.left,y=e.clientY-q.top
      let nearest=null,d=46
      for(const m of live.marks)if(m.visible){
       const dist=hypot(m.x*q.width-x,m.y*q.height-y)
       if(dist<d){nearest=m;d=dist}
      }
      if(nearest)pick(nearest.t)
      else strike()
    }
    drag=null
   }
   view.onlostpointercapture=()=>{drag=null}
   together(false);arrivals=-1;next(1,false)
   notes.hit('wind')
   $('sk-reply').focus({preventScroll:true})
 }
 function strike(){
  if(!live||clock-tap<.267)return
  tap=clock
  const song=book.data.song
  const index=level++%song.length
  notes.bell(song[index],0,1.16,1)
  if(level%3===0)notes.phrase([4,7],.17,.571,2)
 }
 function leave(){
  group?.dispose();group=null;posing=false;live?.dispose();live=null
  if(shade!=null&&env.light(false)!==shade)env.light(shade,true)
  shade=null;drag=view=pin=info=hold=null
 }
 function paint(cam,height){
  if(!live)return
  const n=live.tick(clock,cam,height,selection?target:0,tap)
  if(n!==arrivals||!hold.textContent){
   arrivals=n
   hold.textContent=n<500?say('灯りを受け取った街　','Towns lit　')+n+' / 500':say('すべての街に届いたよ。','All 500 towns heard you.')
  }
  if(selection&&target){
    const m=live.marks[target-1]
    pin.hidden=!m.visible
    if(m.visible){
     pin.style.left=clamp(100*m.x,17,83)+'%'
     pin.style.top=clamp(100*m.y,19,81)+'%'
    }
  }
 }
 function lens(t,portrait){
   if(!live)return null
   offset+=(turn-offset)*(1-exp(-min(.154,max(0,t-last))*4.781));last=t
   clock=max(0,t-origin)
   const i=Math.floor(clock/.339),song=book.data.song
   if(i!==part&&i>=0&&i<31){
    if(i<song.length||i%3===0)notes.bell(song[i%song.length],.023,i%4?.57:.85,i<12?1:2,.37*Math.sin(i*1.78))
    if(i===22)notes.hit('wind')
    if(i===30)notes.phrase([0,4,7],.24,.592,1)
    part=i
   }
   if(posing&&group)return group.pose(clock-startPose,portrait,clock-tap,offset,current().camera.aspect,false)
   return live.lens(clock,portrait,offset)
 }
 function click(k){
  if(!live)return false
  if(k==='close'||k==='sky-back'){returnDesk();return true}
  if(k==='sky-return'){together(false);return true}
  if(k==='sky-group'){together(!posing);return true}
  if(k==='sky-repeat'){together(false);origin=last;level=part=0;turn=0;tap=-100;notes.hit('wind');return true}
  if(k==='sky-read'){toLetter(target);return true}
  if(k==='sky-bell'){strike();return true}
  if(k==='sky-next'){if(posing)together(false);next();return true}
  return false
 }
 function key(e){
  if(!live)return false
  let s=e.code
  if(s==='KeyK'){e.preventDefault();if(!e.repeat)together(!posing);return true}
  if(s==='KeyE'||s==='Space'&&!e.target?.closest?.('button')){e.preventDefault();if(!e.repeat)strike();return true}
  if(s==='ArrowRight'||s==='ArrowLeft'){e.preventDefault();if(posing)together(false);if(!e.repeat)next(s==='ArrowRight'?1:-1);return true}
  if(s==='KeyO'){e.preventDefault();if(!e.repeat)click('sky-read');return true}
  return false
 }
 return {enter,leave,lens,paint,key,click,get info(){return live&&{age:clock,arrivals,selection,target,links:live.lines,marks:live.marks.filter(m=>m.visible).map(m=>[m.t,m.x,m.y])}}}
}
