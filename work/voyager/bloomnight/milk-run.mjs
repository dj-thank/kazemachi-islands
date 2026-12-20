// Visit a name on the actual call sheet, learn their taste, then head out
// on foot. No progress in the film, the family tables or a letter is forged.
import {approach} from '../walkin/timetable.mjs'
import {V,PI,S,C} from './primitives.mjs'
import {milkCart,serveAt} from './milk-cart.mjs'
import {callSheet,towns,clerk,selection,shopName,personalName} from './opening-bell.mjs'
import {english,say,place,hhmm,htmlText as esc} from './language.mjs'
import {icon} from './symbols.mjs'
const num=n=>String(n).padStart(3,'0'),code=n=>String(n).padStart(5,'0')
const clip=(v,a,b)=>Math.max(a,Math.min(b,v))
const ease=x=>{let z=clip(x,0,1);return z*z*(3-2*z)}
const btn=(id,glyph,label,plain=false,extra='')=>'<button type="button" data-yo="mi-'+id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" '+extra+'>'+(glyph?icon(glyph,18):'')+(plain?'':'<span>'+esc(label)+'</span>')+'</button>'
const back=(id,txt,flip=false)=>'<button type="button" data-yo="mi-'+id+'" aria-label="'+esc(txt)+'" title="'+esc(txt)+'"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="'+(flip?'M7 3l7 7-7 7':'M13 3l-7 7 7 7')+'"/></svg></button>'
export function counterService({api,book,notes,player,snap,exit,reopen}){
 const {ctx}=api.people,{W,C:clock,state,env,voices}=ctx
 const find=s=>player.querySelector(s)
 let time=0,fired=-9,milk=-1,wrong=-1,doubt=-10,since=-1,prompt='',warm=0,hover=-1
 let staff=null,slot=null,partner=null,first=null,shop=null,guest=null,candidates=[],round=false,mode='',tray=null
 let hits=[],minText=0,hold=false,quiet=false,caption=0
 const order=()=>book.data.meals
 const current=()=>env.state()
 function prep(where,n=0){
    const cast=callSheet(ctx,where,n)
    state.focus=0;state.face=0;state.morning={t:cast.t,ids:cast.ids}
    ctx.setTime(0,cast.time,1)
    return cast
 }
 function sound(off=true){
   if(hold)env.sound.cancel()
   hold=false
   if(off)return
   const clip=voices[guest.n]
   if(clip&&env.sound.pref.enabled&&env.sound.pref.speech){
    hold=true
    env.sound.clip(clip).catch(()=>{})
   }
 }
 function person(id){
   sound()
   tray?.dispose();tray=null
   const {runner,level,options}=current(),q=level.q
   const agent=ctx.figures().get(id)
   if(!agent?.at)throw Error('Check call sheet '+id)
   slot=agent.at;staff=agent;guest=clerk(ctx,id,english)
   const alt=first.ids.find(n=>n!==id)
   partner=alt?ctx.figures().get(alt):null
   const wide=partner?.at?.side===slot.side&&Math.abs(partner.at.v-slot.v)<2
   const v=wide?(partner.at.v+slot.v)*.5:slot.v
   shop={id,still:quiet,fill:[.031,.22,.548][env.light(false)]||0,other:wide?alt:0,side:slot.side,v:slot.v,wide,center:v,cue:0,reply:0,talk:0}
   options.morningShop=shop
   const hh=slot.k===4?.093:.0255
   runner.reset({...q.at(.69*slot.side,v,hh),yaw:slot.side*PI/2-q.a,pitch:-.114})
   candidates=selection(id,guest.food)
   hits=[];warm=time;doubt=-10;mode='hello';wrong=hover=milk=-1
   line(guest.line,false)
   compose(true);sound(false)
 }
 function line(text,chime=true){
    prompt=text;caption=time;minText=clip(Array.from(text).length*(english?.052:.107),1.23,3.17)
    if(chime)notes.hit('tap')
 }
 function start(t=state.t,n=0){
    time=0;fired=-9;round=true;quiet=!!current().reduced
    const sheet=prep(t,n);first=sheet
    player.innerHTML='<section id="milk-run" aria-label="'+say('あの人の好きな一皿','A favourite dish')+'">'+
     '<div class="mi-shade"></div><div class="mi-top"><div class="mi-board"><small></small><h2></h2></div><nav>'+btn('roster','card',say('人を探す','Find a local'))+btn('snap','photo',say('写真を保存','Save photo'),true)+btn('leave','return',say('通りへ','Street'))+'</nav></div>'+
     '<div class="mi-turn">'+back('prev',say('前の住民','Previous local'))+back('next',say('次の住民','Next local'),true)+'</div>'+
     '<div class="mi-stamps" aria-hidden="true"></div><div class="mi-story"><div class="mi-speech" aria-live="polite" aria-atomic="true"><div><h3></h3><span class="mi-job"></span><b></b></div><p></p></div><div class="mi-actions"></div></div>'+
     '<dialog class="mi-register" aria-labelledby="mi-title"><header><h2 id="mi-title">'+say('あの人に会いに','Find a local')+'</h2>'+btn('hide','close',say('閉じる','Close'),true)+'</header><p class="mi-intro"></p>'+
     '<form novalidate><label for="mi-input">'+say('住民番号','Resident no.')+'</label><input id="mi-input" inputmode="numeric" maxlength="9" autocomplete="off" placeholder="1 – 50000"><button type="submit">'+say('会いに行く','Visit')+icon('wing',17)+'</button></form>'+
     '<div class="mi-status" role="status"></div><div class="mi-row"></div><small class="mi-begin"></small><div class="mi-famous"></div><div class="mi-below"></div></dialog></section>'
    const modal=find('.mi-register')
    modal.addEventListener('cancel',e=>{e.preventDefault();hide()})
    modal.addEventListener('click',e=>{if(e.target===modal)hide()})
    find('form').addEventListener('submit',e=>{
     e.preventDefault()
     const z=find('#mi-input').value.normalize('NFKC').trim().replace(/^KZ[- ]?/i,'')
     const field=find('#mi-input')
     if(/^\d{1,5}$/.test(z)&&clock.valid(+z)){go(+z);return}
     field.ariaInvalid='true'
     find('.mi-status').textContent=say('1〜50000の番号を入れてください。','Enter a number from 1 to 50000.')
     field.focus();field.select()
    })
    find('.mi-actions').addEventListener('pointerover',highlight)
    find('.mi-actions').addEventListener('focusin',highlight)
    find('.mi-actions').addEventListener('pointerleave',()=>{hover=-1})
    person(first.ids[0])
 }
 function highlight(e){
   const k=e.target.closest('button')?.dataset.yo
   hover=k&&k.startsWith('mi-dish')?Number(k.at(-1)):-1
 }
 function changeHint(){
   if(mode!=='hello')return
   sound();line(guest.hobby);mode='hobby';compose()
 }
 function bring(){
   if(mode==='choose')return
   sound()
   wrong=milk=hover=-1;mode='choose';since=time;doubt=-10
   tray?.dispose()
   tray=milkCart(ctx.figures().root,{...slot,v:shop.center+(slot.v-shop.center)*.235},candidates,state.t,shop.fill)
   notes.bell(2,.01,.57,.84);notes.bell(5,.081,.37,1)
   line(guest.clue,false);compose()
 }
 function offer(k){
   if(mode!=='choose'||!Number.isInteger(k)||k<0||k>=3)return
   if(candidates[k]===guest.food){
      mode='served';milk=k;wrong=-1;fired=time
      line(guest.thanks,false);notes.phrase([2,4,7,6,7],.127,.75)
      if(!order().includes(guest.n)){order().push(guest.n);book.save()}
      compose()
   }else{
     if(wrong===k&&time-doubt<.42)return
     doubt=time;wrong=k;line(say('惜しいな。','Almost. ')+guest.clue,false)
     notes.bell(2,.014,.35,.76)
     for(const node of find('.mi-actions').children)node.dataset.wrong=String(node.dataset.yo==='mi-dish'+k)
     captionText()
   }
 }
 function captionText(){
   const info=find('.mi-speech')
   info.querySelector('p').textContent=prompt
   info.querySelector('b').textContent=mode==='served'?say('ごちそうさま！','Thank you!'):mode==='choose'?say('好物はどれ？','Which one?'):order().includes(guest.n)?say('お届け済み','Served'):''
 }
 function compose(restart=false){
   const view=find('#milk-run'),m=mode==='choose'
   view.dataset.stage=mode
   if(restart){
     find('.mi-board small').textContent=num(first.t)+'   /   '+hhmm(first.time)+'　·　'+say('好きな一皿','A FAVOURITE DISH')
     find('.mi-board h2').textContent=place(W,first.t)
     find('.mi-speech h3').textContent=say(guest.name,personalName(W,guest.n))
     find('.mi-job').textContent=guest.title
   }
   captionText()
   find('.mi-stamps').innerHTML=m?candidates.map((x,k)=>'<button type="button" data-yo="mi-pick'+k+'" tabindex="-1" aria-label="'+esc(shopName(W,x,english))+'"><span>'+(k+1)+'</span></button>').join(''):''
   hits=[...find('.mi-stamps').children]
   const visit=say('次の街','Next town'),n=first.ids.find(i=>i!==guest.n)
   const other=n?say(W.first(n)+'と話す','Meet '+personalName(W,n)):say('別の人へ','Next local')
   const before=document.activeElement?.closest('.mi-actions')!=null
   find('.mi-actions').innerHTML=m?candidates.map((food,j)=>'<button type="button" data-yo="mi-dish'+j+'"><i>'+(j+1)+'</i><span>'+esc(shopName(W,food,english))+'</span></button>').join(''):
     (mode==='served'?'':btn('serve','heart',say('好物を当てる','Pick a treat')))+
     (mode==='hello'?btn('life','sun',say('休日は？','Days off?')):'')+
     btn('other','card',other)+btn('on','wing',visit)
   if(before)find('.mi-actions button')?.focus({preventScroll:true})
 }
 function directory(){
    const dlg=find('.mi-register')
    find('.mi-intro').textContent=say('仕事の日に、好きな一皿を届けよう。','Visit a neighbour on their work day and bring their favourite dish.')
    find('.mi-status').textContent=''
    const field=find('#mi-input')
    field.value='';field.removeAttribute('aria-invalid')
    const id=guest.n,a=W.allOf[first.t],i=a.indexOf(id)
    find('.mi-row').innerHTML='<small>'+esc(place(W,first.t))+'　·　'+say(a.length+'人',a.length+' locals')+'</small>'+
      Array.from({length:3},(_,k)=>a[(i+k)%a.length]).map(n=>{
       const r=clerk(ctx,n,english)
       return '<button type="button" data-yo="mi-go'+n+'"><small>'+code(n)+'</small><b>'+esc(say(r.name,personalName(W,r.n)))+'</b><span>'+esc(r.title)+'</span>'+icon(order().includes(n)?'check':'wing',15)+'</button>'
      }).join('')
    find('.mi-begin').textContent=say('映画の人たち','People from the film')
    find('.mi-famous').innerHTML=[467,500,1,23].map(t=>btn('town'+t,'',num(t)+'  '+place(W,t))).join('')
    find('.mi-below').innerHTML='<span>'+say('届けた相手　'+order().length+'人',order().length+' served')+'</span>'+btn('life-book','book',say('この人の記録','Full profile · JP'))
    dlg.showModal()
 }
 function hide(){const d=find('.mi-register');if(d?.open)d.close()}
 function go(id){
   hide()
   const t=W.rows[id-1][1]
   if(first.ids.includes(id)){person(id);return}
   reopen(t,id)
 }
 function cycle(d=1){
    const list=W.allOf[first.t],i=list.indexOf(guest.n)
    go(list[(list.length+i+d)%list.length])
 }
 function street(record=false){
    const id=guest.n,dest=approach(current().level.q,slot,.38),runner=current().runner
    hide();exit()
    state.focus=id;runner.reset(dest)
    if(record)api.people.ui.open('person',id,true)
 }
 function click(k){
   if(!round||!k.startsWith('mi-'))return false
   const cmd=k.slice(3)
   if(cmd==='roster')directory()
   else if(cmd==='snap')snap()
   else if(cmd==='hide')hide()
   else if(cmd==='leave')street()
   else if(cmd==='life-book')street(true)
   else if(cmd==='other'){const n=first.ids.find(n=>n!==guest.n);if(n)person(n);else cycle()}
   else if(cmd==='life')changeHint()
   else if(cmd==='serve')bring()
   else if(cmd==='next'||cmd==='prev')cycle(cmd==='next'?1:-1)
   else if(cmd==='on')reopen(towns[(towns.indexOf(first.t)+1)%towns.length],0)
   else if(/^go\d{1,5}$/.test(cmd)&&clock.valid(+cmd.slice(2)))go(+cmd.slice(2))
   else if(/^town\d{1,3}$/.test(cmd)&&+cmd.slice(4)<=500){hide();reopen(+cmd.slice(4),0)}
   else if(/^(dish|pick)[0-2]$/.test(cmd))offer(+cmd.at(-1))
   return true
 }
 function key(e){
    if(!round)return false
    if(find('.mi-register')?.open){
      if(e.code==='Escape'&&!e.isComposing){e.preventDefault();hide()}
      return true
    }
    if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return true
    if(e.code==='Escape'&&mode==='choose'){e.preventDefault();if(!e.repeat)person(guest.n);return true}
    let target={ArrowLeft:'prev',ArrowRight:'next',KeyN:'on',KeyK:'other',KeyR:'roster',KeyE:mode==='served'?'other':'serve',Escape:'leave'}[e.code]
    if(mode==='choose'&&/^(Digit|Numpad)[123]$/.test(e.code))target='dish'+(+e.code.at(-1)-1)
    if(target){e.preventDefault();if(!e.repeat)click('mi-'+target)}
    return true
 }
 function leave(){
    if(!round)return
    round=false;hide();sound()
    const {options}=current()
    if(options?.morningShop===shop)delete options.morningShop
    delete state.morning
    tray?.dispose();tray=null;first=shop=guest=staff=partner=null;hits=[]
 }
 // Camera always looks across the same working pavement. Vertical framing
 // is determined by the width of the real pair and the plate positions.
 function view(dt,aspect){
   const {level,world}=current(),q=level.q
   time+=dt
   const e=time-warm,ready=!!tray,b=shop.wide,s=slot.side,won=mode==='served'
   const w=clip((aspect-.7)/.72,0,1)
   const stationary=quiet?1:ease(e/2.46)
   const h=ready?(quiet?1:ease((time-since)/.684)):0
   if(tray)tray.root.visible=h>.135
   shop.talk=!quiet&&time-caption<minText?Math.max(.012,.34+.294*S((time-caption)*17.71)*C(time*5.43)):0
   shop.cue=quiet?0:Math.max(1-ease((time-caption)/1.71),.16)
   shop.reply=won&&!quiet&&time-fired<1.027?S(PI*(time-fired)/1.027):0
   tray?.animate(time,milk,time-fired,hover,wrong,time-doubt,quiet)
   const toward=(x,y)=>x+(y-x)*h
   const height=clip(staff.eye,.76,1.46)
   const mid=b?shop.center:slot.v
   const lookAt=mid+(slot.v-mid)*(.035+.176*stationary)
   const drift=quiet?0:S(e*.679)*.145*(1-h)
   const focusU=serveAt(slot).u
   const centred=mid+(slot.v-mid)*.235
   const lensV=toward(mid+s*(.342-.48*stationary+drift),centred+s*drift*.44)
   const lensU=toward(s*(.21+stationary*.467-.727*(1-w)),s*(slot.k===4?-.387:.081))
   const focusV=toward(lookAt,centred)
   const py=toward(1.318+.09*C(PI*stationary)+drift*.118,1.746+drift*.12)
   const targetH=toward(.975+.26*(height-1)-(1-w)*.4,.804-(1-w)*.336)
   const targetU=toward(slot.u,focusU*.46+slot.u*.54)
   const point=(u,v,y)=>{let p=q.at(u,v,y);return world.place(V(p.x,p.floor,p.z)).toArray()}
   const halfFrame=toward((b?2.571:1.76)-.243*stationary,1.223)
   const angleToEdge=360/PI*Math.atan2(halfFrame,Math.max(.29,aspect)*toward(Math.abs(slot.u-lensU),Math.hypot(focusU-lensU,py-.54)))
   const fov=Math.max(toward(44.8-4.82*stationary,49.2+(aspect>1.96?2:0)),Math.min(123,angleToEdge))
   return [point(lensU,lensV,py),point(targetU,focusV,targetH),fov]
 }
 function project(cam){
   if(!tray||!hits.length)return
   // Keep numbers next to the corresponding geometry in every aspect.
   tray.root.updateWorldMatrix(true,true)
   for(const [i,p] of tray.parts.entries()){
     const z=p.anchor.set(p.x,.502,.227).applyMatrix4(tray.root.matrixWorld).project(cam)
     const right=V(p.x+.216,.502,.227).applyMatrix4(tray.root.matrixWorld).project(cam)
     const span=clip(Math.abs(right.x-z.x)*innerWidth,43,260)
     hits[i].style.width=span+'px'
     hits[i].style.height=clip(span*.796,55,173)+'px'
     hits[i].style.left=(50+50*z.x)+'%'
     hits[i].style.top=(50-50*z.y)+'%'
   }
 }
 return {start,leave,key,click,view,project,get guest(){return guest},get tray(){return tray}}
}
