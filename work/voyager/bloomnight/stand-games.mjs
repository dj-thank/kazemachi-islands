import {english,say,place,htmlText as esc,shortLine,two,$} from './language.mjs'
import {icon} from './symbols.mjs'
import {flavor,flavorName,shapeName,colorName,preview,glass,paper} from './studio-art.mjs'
import {forms,dyes,hex} from './hanabi.mjs'
import {notes,jpNotes} from './score.mjs'
import {score} from './passport.mjs'
import {netGame,species,pigment} from './pond.mjs'
import {topicFor} from './route.mjs'
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
export const button=(k,title,glyph='',type='',more='')=>'<button type="button" data-yo="'+k+'" class="'+type+'" '+more+'>'+(glyph?icon(glyph,18):'')+'<span>'+title+'</span></button>'
export const actionRow=(...content)=>'<div class="yo-row">'+content.join('')+'</div>'
export const tip=s=>'<p class="yo-tip">'+s+'</p>'
export const small=s=>'<p class="yo-minor">'+s+'</p>'
export const heading=s=>'<h3 class="yo-h">'+s+'</h3>'
const layout=(one,two)=>'<div class="yo-halves"><div class="yo-hv">'+one+'</div><div>'+two+'</div></div>'
const lens=(id,title,w=600,h=506)=>'<canvas id="'+id+'" aria-label="'+esc(title)+'" role="img" width="'+w+'" height="'+h+'" class="yo-paint"></canvas>'
const tints=(k,list,selected)=>'<div class="yo-paints">'+list.map((c,i)=>'<button type="button" class="yo-pigment" data-yo="'+k+'-'+i+'" aria-label="'+colorName(i)+'" title="'+colorName(i)+'" aria-pressed="'+(selected===i)+'" style="--hue:'+hex(c[1])+';--other:'+hex(c[2])+'"><i></i></button>').join('')+'</div>'
function setChosen(selector,k){
 for(const b of document.querySelectorAll(selector))b.setAttribute('aria-pressed',String(b.dataset.yo===k))
}
function menuRow(k,ids,n,flags=''){
 return '<div class="yo-buttons '+flags+'">'+ids.map((t,i)=>button(k+'-'+i,t,'','yo-mini','aria-pressed="'+(i===n)+'"')).join('')+'</div>'
}
export function shell({page,host,ctx,book,notes:sound,show,flash}){
 const data=book.data
 let formsChosen=book.earned('shell')?data.forms.map(a=>a.slice()):[[0,0],[2,1],[4,3],[7,2]]
 let index=0,pair=formsChosen[0].slice(),first=null,last=null,age=.68
 page.innerHTML=layout(lens('yo-sample',say('花火の見本','Fireworks preview'))+
 '<div id="yo-label" class="yo-inscription" aria-live="polite" aria-atomic="true"></div>',
  heading(say('かたち','Shape'))+menuRow('form',forms.map((_,i)=>shapeName(i)),pair[0],'forms')+
  heading(say('光の色','Palette'))+tints('paint',dyes,pair[1])+
  heading(say('打ち上げる順番','Firing order'))+'<div id="yo-program"></div>'+
  small(say('番号を選んで一発ずつ仕立てます。最大12発。','Choose a slot and customise each shell. Up to twelve.'))+
  actionRow(button('append',say('一発足す','Add shell')),button('cut',say('外す','Remove'))))+
  '<div class="yo-foot">'+small(say('桟橋のフィナーレも、この順で始まります。','Your shells will open the finale on the pier.'))+
  button('ignite',say('この花火を上げる','Launch the show'),'shell','yo-gold')+'</div>'
 function sync(pick=''){
   const [a,b]=pair
   formsChosen[index]=pair.slice()
   $('yo-label').textContent=shapeName(a)+'　·　'+colorName(b)
   $('yo-program').innerHTML=formsChosen.map(([k,c],i)=>'<button class="yo-slot" style="--pick:'+pigment(c)+'" type="button" data-yo="slot-'+i+'" aria-label="'+(i+1)+' '+shapeName(k)+' '+colorName(c)+'" aria-pressed="'+(i===index)+'">'+(i+1)+'</button>').join('')
   setChosen('#yo-page .forms button','form-'+a)
   setChosen('#yo-page .yo-paints button','paint-'+b)
   page.querySelector('[data-yo="append"]').disabled=formsChosen.length===12
   page.querySelector('[data-yo="cut"]').disabled=formsChosen.length===1
   // The preview is part of the town's own clock. A suspended tab or a
   // frame-at-a-time recording must not inherit a negative particle age.
   first=null;last=null
   age=pick?.105:.687
   preview($('yo-sample'),a,b,ctx.env.state().reduced?1.44:age)
   const choice=pick&&page.querySelector('[data-yo="'+pick+'"]')
   if(choice&&!ctx.env.state().reduced){
     choice.classList.remove('yo-spark-choice')
     void choice.offsetWidth;choice.classList.add('yo-spark-choice')
   }
 }
 sync()
 return {tick(now){
  if(ctx.env.state().reduced)return
  if(first===null||now<first)first=now
  if(last!==null&&now-last<31&&now>=last)return
  last=now
  preview($('yo-sample'),...pair,(now-first)/1000+age)
 },
 action(k){
  let [a,i]=k.split('-');i=+i
  if(a==='form')pair[0]=i
  else if(a==='paint')pair[1]=i
  else if(a==='slot'){index=i;pair=formsChosen[i].slice()}
  else if(a==='append'&&formsChosen.length<12){index=formsChosen.length;pair=[(pair[0]+1)%8,(pair[1]+3)%10]}
  else if(a==='cut'&&formsChosen.length>1){formsChosen.splice(index,1);index=Math.min(index,formsChosen.length-1);pair=formsChosen[index].slice()}
  else if(a==='ignite'){
   data.forms=formsChosen.map(a=>a.slice());data.accent=pair[1]
   data.launched=0;book.stamp('shell');show('show',data.forms);return true
  }else return false
  sync(k);sound.hit('tap');return true
 }}
}
export function fishGame(options){
 const {page,book}=options
 const screen=$('walking').hasAttribute('data-palm'),narrow=screen&&innerWidth<620&&innerHeight>innerWidth
 page.innerHTML='<div class="yo-services"><div><small>'+say('のこり','Seconds')+'</small><b id="yo-timer">18</b></div><div><small>'+say('すくった星魚','Fish caught')+'</small><b id="yo-nfish">0</b></div><div><small>'+say('最高記録','Best catch')+'</small><b id="yo-catchbest">'+book.data.best+'</b></div></div>'+
  '<canvas id="yo-pond" aria-label="'+(screen?say('泳ぐ星魚をタップしてすくう','Tap a swimming fish to scoop it up.'):say('星魚をタップ。矢印とスペースでもすくえます。','Tap the fish, or move with arrows and scoop with Space.'))+'" width="'+(narrow?724:884)+'" height="'+(narrow?514:376)+'" tabindex="0"></canvas>'+
  '<p class="yo-inscription" id="yo-fhint" aria-live="polite">'+(screen?say('魚をタップしてスタート。18秒で何匹すくえる？','Tap a fish to start. How many can you catch in 18 seconds?'):say('魚をタップ。矢印とスペースでもすくえます。','Tap a fish, or use arrows and Space to scoop.'))+'</p>'+
  actionRow(button('pondstart',say('18秒で挑戦','Start round'),'fish','yo-gold','id="yo-pondstart"'),
  button('pondend',say('ここで終える','End round'),'','','id="yo-pondend"'),
  button('reef',say('海の回廊を歩く','Visit the reef'),'walk','yo-gold','id="yo-reefvisit" hidden'))
 return netGame({...options,sound:options.notes})
}
export function iceShop({page,notes:audio,ctx,book,redraw,flash}){
 let pick=[],last=0,solved=false
 const n=ctx.state.t,k=book.data.ice
 const residents=ctx.W.allOf[n],num=residents[(n*73+38+k*7)%residents.length],person=ctx.W.profile(num)
 const order=[(n+k+1)%6,(n+3*k+2)%6,(n*2+4+k)%6]
 const label=pick=>pick.map(i=>flavorName(i)).join(' · ')
 page.innerHTML=layout(lens('yo-glass',say('かき氷の色','Your shaved ice'),492,495)+'<div class="yo-inscription" id="yo-mixture"></div>',
   '<div class="yo-cameo"><img id="yo-customer" alt=""><div><small>'+say('今日のお客さん','Customer')+'</small><b>'+esc(person.name)+'</b></div></div>'+
   tip(say('「いちばん下から、この順でお願い！」','“Three flavours, from the bottom up!”'))+
   '<strong class="yo-rq">'+order.map((q,i)=>'<i style="--pick:'+flavor[q][2]+'">'+(i+1)+'</i>'+flavorName(q)).join(' ')+'</strong>'+
   heading(say('蜜をかける','Pick three syrups'))+
   '<div class="yo-flavours">'+flavor.map(([nm,en,c],i)=>button('flavour-'+i,'<i style="--pick:'+c+'"></i>'+flavorName(i),'','yo-mini')).join('')+'</div>'+
   small(say('いちばん最後に選んだ色が、庭に咲く花を染めます。','The top syrup will tint the garden in bloom.'))+
   actionRow(button('again',say('作り直す','Start over'),'refresh'),button('serve',say('手渡す','Serve'),'ice','yo-gold','id="yo-serve" disabled'))) +
   '<div class="yo-foot" id="yo-served" hidden></div>'
 try{$('yo-customer').src=ctx.photo(num)}catch{$('yo-customer').hidden=true}
 function sync(){
   $('yo-mixture').textContent=pick.length?label(pick):say('氷を削ったところ。','A fresh mound of snow.')
   for(const q of page.querySelectorAll('[data-yo^=flavour-]'))q.disabled=pick.length===3
   $('yo-serve').disabled=pick.length!==3||solved
   glass($('yo-glass'),pick,0)
 }
 sync()
 return {tick(now){if(now-last>125){last=now;glass($('yo-glass'),pick,now*.001)}},
 action(k){
  if(k.startsWith('flavour-')&&pick.length<3){
    const f=+k.split('-')[1];pick.push(f);audio.foley('ice');audio.bell(f,.018,.634);sync()
  }else if(k==='again'){
    if(solved){redraw('ice');return true}
    pick=[];sync()
  }else if(k==='serve'&&pick.length===3&&!solved){
   if(pick.join()!=order.join()){
    const j=pick.findIndex((p,i)=>p!==order[i]);pick=pick.slice(0,j)
    audio.hit('miss');sync();$('yo-mixture').textContent=say((j+1)+'番目は'+flavorName(order[j])+'だよ。','Layer '+(j+1)+' is '+flavorName(order[j])+'.');return true
   }
   solved=true;book.data.ice++;book.data.cone=pick.slice();book.stamp('ice');audio.hit('good')
   $('yo-serve').disabled=true
   const ans=$('yo-served');ans.hidden=false
   ans.innerHTML=tip(esc(person.name)+say('「'+esc(person.food)+'のあとにぴったりだね！」',' · “Just what I needed!”'))+actionRow(button('person-'+num,say('この人の暮らし','Meet them'),'card'),button('garden',say('花の色を見る','See the garden'),'walk','yo-gold'))
   ans.scrollIntoView({block:'nearest'})
  }else return false
  return true
 }}
}
export function chimeShop({page,book,notes:audio,show,ctx,redraw}){
 let song=book.data.song.slice(),slot=0,playing=-1,last=0
 const lab=i=>i===-1?say('休','Rest'):say(jpNotes[i],notes[i])
 const time=()=>performance.now()
 page.innerHTML=tip(say('一音選ぶたび、次の小節へ進みます。その曲が遊歩道の鍵盤で鳴ります。観覧車では、笛吹きも演奏します。','Play a note to fill each beat. Walk the twelve piano keys, or hear the flautist play your tune on the sky wheel.'))+
 '<div id="yo-paper" role="group" aria-label="'+say('12音の楽譜','12 beat melody')+'"></div>'+
 '<div class="yo-piano">'+seq(8,i=>button('note-'+i,lab(i)+'<small>'+(i+1)+'</small>','','yo-key','style="--pick:'+pigment(i)+'"'))+'</div>'+
 actionRow(button('rest',say('一拍休む','Add rest')),button('restore',say('最初の曲','Original score'),'refresh'),button('listen',say('試しに聴く','Listen'),'play','','id="yo-listen"'))+
 '<div class="yo-foot">'+small($('walking').hasAttribute('data-palm')?say('鍵盤をタップ。レ・ラ・高いレで、リリベルに返事。','Tap D, A, then high D to answer Lily.'):say('1〜8でも弾けます。レ・ラ・高いレで、リリベルに返事。','Use keys 1 to 8. D · A · high D is Lily’s call.'))+
 button('record',say('この曲で歩く','Walk the tune'),'music','yo-gold')+'</div>'
 function sync(){
   $('yo-paper').innerHTML=song.map((note,i)=>'<button type="button" data-yo="beat-'+i+'" class="yo-beat" style="--pick:'+(note<0?'#79899f':pigment(note))+';--up:'+(note<0?0:note*8)+'%" aria-pressed="'+(i===slot)+'" aria-label="'+(i+1)+' '+lab(note)+'"><small>'+two(i+1)+'</small><i>'+lab(note)+'</i></button>').join('')
   page.querySelector('[data-yo=record]').disabled=song.every(n=>n<0)
 }
 function stop(){playing=-1;last=-1;$('yo-listen').innerHTML=icon('play',17)+say('試しに聴く','Listen');sync()}
 function enter(i){
   if(playing>=0)stop()
   song[slot]=i;slot=(slot+1)%12;if(i>=0)audio.bell(i,0,1.18);sync()
 }
 function action(k){
   let [v,i]=k.split('-')
   if(v==='beat'){stop();slot=+i;sync();audio.bell(song[slot])}
   else if(v==='note')enter(+i)
   else if(v==='rest')enter(-1)
   else if(v==='restore'){song=score.slice();slot=0;stop()}
   else if(v==='listen'){
    if(playing>=0){stop();return true}
    playing=time();last=-1;$('yo-listen').innerHTML=icon('pause',16)+say('止める','Stop')
   }else if(v==='record'){
    book.data.song=song.slice();book.stamp('music');audio.hit('good');show('keys')
   }else return false
   return true
 }
 sync()
 return {action,tick(now){
   if(playing<0)return
   const key=Math.floor((now-playing)/344)
   if(key>=12){stop();return}
   if(key!==last){last=key;audio.bell(song[key]);const elem=Array.from($('yo-paper').children);for(let i=0;i<12;i++)elem[i].classList.toggle('singing',i===key)}
 },key(e){
   if(/[1-8]/.test(e.key)&&e.key.length===1&&!e.repeat&&!e.altKey&&!e.ctrlKey){e.preventDefault();enter(Number(e.key)-1);return true}
 }}
}
export function lanternShop({page,book,notes:audio,show,ctx}){
 const list=say(['また、会おう。','いつもありがとう。','今夜は、ここにいるよ。'],['Meet me here again.','Thank you for today.','I’m here tonight.'])
 let c=book.data.accent,word=book.data.wishes.at(-1)?.[2]||list[0],then=0
 page.innerHTML=layout(lens('yo-paperlight',say('灯籠の見本','Lantern preview'),580,450),heading(say('灯籠に書く一行','A message in the sky'))+
 '<input id="yo-wish" type="text" maxlength="64" autocomplete="off" aria-label="'+say('ひとこと','One line')+'" value="'+esc(word)+'">'+
 small(say('32文字まで。ここに書いた言葉は、この端末の中だけに残ります。','Up to 32 characters. Saved on this device only.'))+
 '<div class="yo-quotes">'+list.map((m,i)=>button('wish-'+i,m,'','yo-mini')).join('')+'</div>'+
 heading(say('灯りの色','Colour of the light'))+tints('lamp',dyes,c))+
 '<div class="yo-foot">'+small(say('この先の桟橋や、次に訪れる街でも空に浮かびます。','Your lantern will reappear on the pier and in the next town.'))+
 button('release',say('空に流す','Send it skyward'),'lantern','yo-gold','id="yo-release"')+'</div>'
 function sync(){paper($('yo-paperlight'),c,word,performance.now()*.001);$('yo-release').disabled=!shortLine(word)}
 $('yo-wish').oninput=e=>{word=shortLine(e.target.value);sync()}
 $('yo-wish').onblur=e=>e.target.value=word
 function action(k){
  const [v,i]=k.split('-')
  if(v==='wish'){word=list[+i];$('yo-wish').value=word;sync()}
  else if(v==='lamp'){c=+i;setChosen('.yo-paints button',k);audio.hit('tap');sync()}
  else if(v==='release'&&shortLine(word)){
    if(book.wish(word,c)){audio.phrase([0,4,7],.258,.68);show('wish')}
  }else return false
  return true
 }
 sync()
 return {tick(now){if(now-then>45){then=now;sync()}},action,key(e){if(e.code==='Enter'&&e.target===$('yo-wish')&&!e.isComposing){e.preventDefault();action('release');return true}}}
}
