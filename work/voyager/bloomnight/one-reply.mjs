import {$,english,say,hhmm,htmlText as esc,place} from './language.mjs'
import {icon,crest} from './symbols.mjs'
import {incoming} from './selected-letter.mjs'
import {issued} from './editions.mjs'
import {vocations,dreams,enTown} from './postmarks.mjs'
import {wave} from './route.mjs'
const number=t=>String(t).padStart(3,'0')
const prints=['#324e90','#307869','#ba5429','#7c4783','#526597','#994b6a','#b95733','#487233','#1e7077','#8c4a76']
export function replyBox({api,book,notes,player,pieces,stop}){
 const {ctx}=api.people,{env,state,W,C}=ctx
 let film=null,opened=null,clock=0,shown=false,called=false,hushed=false
 const then=()=>env.state()
 const button=(k,i,title,tone='')=>'<button type="button" data-yo="'+k+'" class="'+tone+'">'+icon(i,18)+'<span>'+esc(title)+'</span></button>'
 const actions=()=>'<button type="button" id="yo-seal-close" data-yo="close" aria-label="'+say('手紙をしまう','Put away')+'">'+icon('close',19)+'</button>'
 function pick(id,skip=false){
   film?.close()
   const {camera:cam,world,sky,reduced}=then()
   const read=book.data.opened
   film=incoming({stream:pieces.envelopes,camera:cam,read,home:state.t,force:id,root:sky.root,s:world.s})
   const t=film.source.to,[n,m,role,w]=issued[t],p=W.profile(n)
   const at=C.when(n,m,0),met=book.data.reunions.includes(t)
   const here=t===state.t
   opened={t,n,m,role,w,spot:at.spot,here}
   const tone=prints[t%10],c=number(t)
   const name=esc(W.name(n)),given=english&&n===3266?'Hotaru · ':''
   const duty=esc(say(p.job,vocations[role]))
   const invite=say('宵の演奏を聴いたあなたへ','To the one who heard the bells')
   const sender=say('差出人','From')
   const next=here?button('letter-walk','walk',say('歩いて会いに行く','Walk to meet them'),'primary'):
                button('letter-fly','wing',say('飛んで会いに行く','Fly to meet them'),'primary')+button('letter-train','train',say('列車で','By train'))
   const when=hhmm(m)
   const waitFor=say('仕事の日　'+when+'　'+at.spot,'Workday  ·  '+when+'  ·  '+enTown(t))
   const message=say(p.wish,dreams[w])
   player.innerHTML='<div id="yo-packet" style="--post-tint:'+tone+'">'+
    '<div class="yo-salutation">'+icon('post',19)+say('空からの一通','Sky mail')+'　/　'+c+'</div>'+actions()+
    '<button type="button" aria-label="'+say('今すぐ読む','Read now')+'" data-yo="letter-skip" id="yo-unfold">'+say('読む','Read')+icon('return',16)+'</button>'+
    '<section id="yo-parchment" aria-live="polite" aria-label="'+sender+'　'+given+name+'" hidden>'+
     '<article class="yo-notepaper">'+
       '<div class="yo-cut"><i></i></div>'+
       '<header><div class="yo-postcity"><small>'+crest()+'KAZEMACHI　/　'+c+'</small><h2>'+esc(place(W,t))+'</h2></div>'+
        '<div class="yo-picture"><img alt="'+name+'" id="yo-sender"><i>'+c+'</i></div>'+
        '<div class="yo-cachet"><small>ISLAND</small><strong>'+when+'</strong><small>POST</small></div></header>'+
       '<div class="yo-handwriting"><small>'+invite+'</small><p>'+esc(message)+'</p></div>'+
       '<footer><div class="yo-autograph"><b data-reading="'+given+'">'+name+'</b> <span>'+duty+'</span></div>'+
       '<p class="yo-backstamp">'+icon(met?'star':'light',16)+esc(waitFor)+'</p></footer>'+
     '</article>'+
     '<div class="yo-open-row">'+next+button('letter-next','post',say('次の一通','Another reply'))+'</div>'+
     '<small class="yo-clock-annotation">'+say('会いに行くと、時計は待ち合わせの時刻に変わります。','Meeting the sender sets the clock to the time on the letter.')+'</small></section></div>'
   $('yo-sender').src=ctx.photo(n)
   clock=0;shown=false;called=false;hushed=false
   if(!skip&&!reduced)notes.hit('wind')
   if(reduced||skip){clock=2.55;reveal()}
   else $('yo-unfold').focus({preventScroll:true})
 }
 function reveal(){
   if(shown||!film)return
   shown=true
   $('yo-parchment').hidden=false
   $('yo-unfold').hidden=true
   $('yo-packet').classList.add('is-read')
   book.openLetter(opened.t);notes.bell(7,0,.69,1.498)
   const b=$('yo-parchment').querySelector('button')
   if(b)b.focus({preventScroll:true})
 }
 function action(k){
   if(k==='letter-skip'){clock=2.51;reveal();return true}
   if(!shown)return false
   if(k==='letter-next'){
    const n=opened.t
    // A prime stride visits all 500 islands before repeating a writer.
    let t=n
    do{t=(t+136)%500+1}while(t!==n&&book.data.opened.includes(t))
    pick((t===n?(n+136)%500+1:t));return true
   }
   if(['letter-train','letter-walk','letter-fly'].includes(k)){
     const {n,m,t,here}=opened
     stop(k,t,n,m,here);return true
   }
   return false
 }
 function key(e){
   if(e.code==='Space'||e.code==='Enter'){
    if(!shown){e.preventDefault();if(!e.repeat)action('letter-skip');return true}
    // The browser activates the focused travel or close button.
   }
   if(e.code==='ArrowRight'&&shown){e.preventDefault();if(!e.repeat)action('letter-next');return true}
   if(e.code==='KeyE'){e.preventDefault();if(!e.repeat)action(shown?(opened.here?'letter-walk':'letter-fly'):'letter-skip');return true}
   return false
 }
 function animate(d){
   clock+=d
   if(!called&&clock>.78){called=true;if(!shown)notes.bell(0,0,.73,1.49,-.17)}
   if(!hushed&&clock>1.338){hushed=true;if(!shown)notes.bell(4,0,.71,1.49,.18)}
   if(clock>1.781)reveal()
   if(clock<3)$('yo-packet').style.setProperty('--eclipse',String(.582*wave(.676,2.192,clock)))
   return film.initial
 }
 function leave(){
   film?.close();film=null;opened=null
 }
 return {pick,leave,action,key,animate,paint:cam=>film?.update(cam,clock),get info(){return {opened,clock,shown,slot:film?.source.i,real:film?.source.visible}}}
}
