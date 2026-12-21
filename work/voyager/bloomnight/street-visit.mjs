// SPDX-License-Identifier: MIT
import {say as tr,english,place} from './language.mjs'
import {street,neighbor,crossroads,twist,restoreTrip,suitcase,journal,durable,activities,districtKind,code,total,did,delivery,printable,award,save,hex,fortune,dateKey} from './street-life.mjs'
import {pages,volume,order,done,tally,stopTrail,trail} from './footlights.mjs'
import {spinModel} from './craft-visit.mjs'
import {makeSolid} from './town-toy.mjs'
import {compose,wave} from './duet-sound.mjs'
import {songPrint} from './duet-print.mjs'
import {directory} from './traveller-list.mjs'
import {chitChat} from './town-chat.mjs'
import {houseBook} from './quarter-book.mjs'
import {runMachine} from './street-machine.mjs'
import {recordTrip} from './street-life.mjs'
import {cabinet} from './counter-games.mjs'
const el=(tag,cls='',text)=>{
 const n=document.createElement(tag)
 if(cls)n.className=cls
 if(text!=null)n.textContent=text
 return n
}
const call=(k,title,fn,style='')=>{
 const b=el('button',style,title)
 b.type='button';b.dataset.lane=k;b.onclick=fn;return b
}
const activeLang=()=>english?'en':'ja'
const options=(t,j)=>[tr(...activities[districtKind(t)]),tr('今日の試食','Taste a dish'),tr('のれんを染める','Dye a curtain'),tr('店の曲を作る','Make a tune'),tr('手紙を届ける','Carry a letter')][j]
const stationNames=()=>[tr('工房','Workshop'),tr('食堂','Kitchen'),tr('染物','Textiles'),tr('楽器','Music'),tr('郵便局','Post')]
let searchTable=null,searchLocale=null
export const inStreet=()=>!!document.getElementById('kz-lane')?.open
export const shopLabel=(t,j)=>j<0?tr('五軒通りの地図','Lane map'):j===0?options(t,j):j===4?delivery()?.go===t?tr('手紙を渡す','Give the letter'):tr('風の郵便局','Sky post'):street(t).stores[j][activeLang()][0]
function face(person){
 const pic=el('img','lane-face');pic.src=person.face;pic.alt=''
 return pic
}
function stamp(d){
 const pic=el('img','lane-stamp')
 pic.src=printable(d.mail.stamp,d.stores[0].paint);pic.alt=d.mail[activeLang()][9]
 return pic
}
export function openStreet({W,ctx,people,notes,t,j,minute,wake,travel,shipLetter,harbor,skyline,story,celebrate}){
 if(inStreet())return
 const d=street(t),lang=activeLang(),mail=d.mail[lang],today=dateKey()
 const town=n=>{
  const short=place(W,n)
  return !english&&[2,3,6].includes(n)&&!short.startsWith('陽だまりの')?'陽だまりの'+short:short
 }
 const m=el('dialog');m.id='kz-lane'
 const frame=el('section','lane-frame'),header=el('header','lane-head'),content=el('section','lane-body')
 const mapBtn=call('map',tr('案内図','Map'),()=>guide(),'lane-paper')
 const title=el('h2'),closeBtn=call('close','×',()=>close(),'lane-cross')
 closeBtn.ariaLabel=tr('通りに戻る','Back to the street')
 header.append(mapBtn,title,closeBtn)
 const location=el('div','lane-address','№ '+code(t)+'　'+town(t))
 frame.append(header,location,content);m.append(frame)
 let clear=()=>{},after,closed=false,back=null
 function close(next){if(closed)return;closed=true;after=next;clear();m.close()}
 function go(n,s=-1){close(()=>travel(n,s))}
 function reset(text,prior=null,style=''){
  clear();clear=()=>{};back=prior
  title.textContent=text;m.setAttribute('aria-label',text)
  m.className=style
  content.replaceChildren();content.scrollTop=0
  mapBtn.textContent=prior?tr('‹ 戻る','‹ Back'):tr('案内図','Map')
  mapBtn.onclick=prior||guide
  mapBtn.disabled=!prior
 }
 function p(text,cls=''){return el('p',cls,text)}
 const actions=(...buttons)=>{const wrap=el('div','lane-choices');wrap.append(...buttons);content.append(wrap)}
 const primary=(k,name,fn)=>call(k,name,fn,'lane-main')
 const info=(who,name,body)=>{
  const section=el('div','lane-person'),copy=el('div')
  copy.append(el('strong','',name),p(body))
  section.append(face(who),copy);content.append(section)
  return section
 }
 const residentName=(o,n)=>english?o.mail.romaji[n]:neighbor([o.guide,o.fromId,o.toId][n]).name
 function foot(){
  if(!durable())content.append(p(tr('この端末では閉じると記録が消えます。','Progress lasts only for this session.'),'lane-memo'))
 }
 const exhibit=houseBook[t]
 function ticket(){
  const label=exhibit[lang],checked=journal.workshop[t]===dateKey()
  const b=call('unique','',()=>workshop(),'machine-ticket')
  b.style.setProperty('--dark',hex(exhibit.paint[0]));b.style.setProperty('--mid',hex(exhibit.paint[1]))
  const text=el('span','lane-name')
  text.append(el('small','',tr('この街だけ','Only here')+'　·　'+label[1]),el('b','',label[0]))
  b.append(el('span','machine-crest',checked?'✓':['✥','☀','◒','◎','✜','◇','▲','♫'][exhibit.rule]),text,el('span','','↗'))
  content.append(b)
 }
 function workshop(){
  const a=exhibit[lang],date=dateKey()
  reset(a[0],guide)
  const line=info(neighbor(d.guide),residentName(d,0),a[2])
  line.classList.add('machine-host')
  clear=runMachine({t,today:date,d:exhibit,content,notes,el,call,retry:workshop,finish(steps){
   journal.workshop[t]=date;recordTrip(t,1);save();celebrate()
   reset(a[1],guide)
   info(neighbor(d.guide),residentName(d,0),a[3])
   content.append(p(tr('達成！','Solved! ')+a[0]+' · '+steps+tr('手',' moves')+'　'+Object.keys(journal.workshop).length+' / 500','lane-memo'))
   const art=el('div','lane-model');content.append(art)
   try{clear=spinModel(art,makeSolid(exhibit.parts,exhibit.paint,5.4,7.8))}catch{art.remove()}
   content.append(p(tr('通りの上の看板が動きだしたよ。明日は新しい問題に挑めます。','Your sign has come to life above the lane. A new puzzle arrives tomorrow.')))
   actions(primary('see-sign',tr('通りに戻る','Back outside'),()=>close()),call('new-round',tr('もう一度','Replay'),workshop),call('progress',tr('案内図','Map'),guide));foot()
  }})
 }
 function guide(){
  reset(tr('五軒通り','Five Shops Lane'))
  const q=neighbor(d.guide),period=minute<660?0:minute<1020?1:2
  const person=info(q,residentName(d,0),mail[10+period])
  person.append(call('resident',tr('暮らし','Profile'),()=>historyCard(),'lane-paper'))
  const current=delivery()
  if(current){
    const dest=current.go
    const label=(current.step===1?tr('届け先','To'):tr('返事を届ける','Take reply to'))+'　'+code(dest)+' '+town(dest)
    content.append(call('letter',label+' →',()=>current.go===t?post():go(dest,4),'lane-main lane-badge'))
  }
  ticket()
  const storybook=volume(t)
  const data=el('div','lane-shortcuts')
  if(storybook)data.append(call('fest','✦ '+storybook[lang][0]+'  ·  '+tally(t)+'/10',pageant,'lane-main'))
  data.append(call('lights',tr('灯を踏む','Footlights')+(journal.lights[t]===today?' ✓':''),walkLights))
  data.append(call('duet',tr('♫ 音さんぽ','♫ Duet'),inviteDuet))
  content.append(data)
  const k=el('div','lane-title')
  k.append(el('b','',tr('店先へ移動','Visit shop')+'　'+total(t)+'/5'),call('find-town',tr('別の街へ　→','Find a town　→'),()=>atlas(),'lane-paper'))
  const radio=ctx?.laneRadio
  if(radio){
   function browse(){
    reset(tr('旅人を探す','Find travellers'),chatRoom)
    clear=directory({content,t,radio,el,call,town,visit:n=>passage(n,browse)})
   }
   function chatRoom(){
    reset(tr('街のひとこと','Town chat'),guide)
    clear=chitChat({t,content,radio,el,call,browse})
   }
   k.insertBefore(call('chat',tr('名前・チャット','Name & chat'),chatRoom,'lane-paper'),k.lastChild)
  }
  content.append(k)
  const rows=el('div','lane-rows')
  for(let i=0;i<5;i++){
   const a=d.stores[i],r=call('door-'+i,'',()=>go(t,i),'lane-door')
   r.style.setProperty('--brand',hex(a.paint[0]))
   const chip=el('span','lane-number',did(t,i)?'✓':'0'+(i+1))
   const desc=el('span','lane-name')
   desc.append(el('b','',a[lang][0]),el('small','',options(t,i)))
   r.append(chip,desc,el('span','lane-sub',stationNames()[i]),el('span','','›'));rows.append(r)
  }
  content.append(rows)
  if(!english&&ctx){
   const local=el('div','lane-pair')
   local.append(call('locals','通りの人と会う　'+W.time(Math.floor(ctx.minute())),neighbors,'lane-paper'),call('notice','今日の回覧板',bulletin,'lane-paper'))
   content.append(local)
  }
  actions(call('diary',tr('旅の記録','Diary')+'　'+(journal.trip[today]||[]).filter(Boolean).length+'/3',diary),call('miniatures',tr('作品の手帖','Miniatures'),miniatures),call('today',tr('今日の旅','Day trips'),dayTrip),call('book',tr('集めた切手','Stamps')+' · '+Object.keys(journal.post).length,collection),
   call('craft',tr('街の手しごと','Meet a maker'),()=>close(story)),call('sky',tr('上空から眺める','Sky view'),()=>close(skyline)))
  foot()
 }
 function neighbors(){
  reset('この街の住民',guide)
  actions(call('notice','今日の回覧板　·　休日の寄り合いと隣の街の便り',bulletin))
  const area=ctx.cast()?.local,active=crossroads.guests
  const nNow=area?.here?.length||0
  content.append(p(nNow?'いま外にいる人は'+nNow+'人。顔を選んで、一日の予定やよく行く場所を聞いてみよう。':'通りが静かな時間です。次に会える場所と時間を見てみよう。','lane-memo'))
  const unique=new Set([...active,...(area?.here||[]).slice(0,6),d.guide,...(W.allOf[t]||[]).slice(0,5)])
  const rows=el('div','lane-rows')
  for(const n of [...unique].slice(0,6)){
    const a=ctx.visit(n),v=W.profile(n),f=el('img','lane-face')
    f.src=ctx.photo(n);f.alt=''
    const label=active.includes(n)?'通りですれ違った人':a.skip?'次の待ち合わせ':'いま会える'
    const row=call('meet-'+n,'',()=>close(()=>people.ui.open('person',n,true)),'lane-door')
    const text=el('span','lane-name')
    text.append(el('b','',W.name(n)),el('small','',label+'　'+W.time(a.time)+' '+W.short(a.t)+'・'+a.spot),el('small','',v.job))
    row.append(f,text,el('span','','›'));rows.append(row)
  }
  content.append(rows)
  actions(primary('whole','この街の全員を探す',()=>close(()=>people.ui.open('town',t,true))))
 }
 // One turn per resident, in calendar order. The local list is supplied by
 // the same town registry as the timetable and the playable meetings.
 function bulletin(){
  reset('今日の回覧板',neighbors)
  const roster=W.allOf[t],date=new Date()
  const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
  const u=roster[(day+t*29)%roster.length]||d.guide
  const home=W.profile(u),near=W.profile(home.neighbor),far=W.profile(home.away)
  const head=el('div','lane-title')
  head.append(el('b','',date.getMonth()+1+'月'+date.getDate()+'日　今日の当番'),el('small','',home.job))
  content.append(head)
  const picture=n=>({face:ctx.photo(n)})
  const person=(n,dest='person')=>close(()=>people.ui.open(dest,n,true))
  info(picture(u),home.name,'「'+home.words+'」')
  content.append(p(home.leisure+'。いま気になるのは、'+home.subject+'。','lane-memo'))
  const list=el('div','lane-rows')
  const row=(key,n,title,hint,when)=>{
   const item=call(key,'',when,'lane-door')
   const copy=el('span','lane-name')
   copy.append(el('b','',title),el('small','',hint))
   item.append(face(picture(n)),copy,el('b','','›'))
   list.append(item)
  }
  row('when',u,'今日、どこで会える？',home.shift+'　'+home.action,()=>person(u,'plan'))
  row('circle',u,home.crewName+'　休日 18:30',home.crewTask,()=>person(u,'circle'))
  row('neighbor',home.neighbor,near.name+'　'+home.relation,home.memento,()=>person(home.neighbor))
  row('far',home.away,home.awayTown+'の'+far.name,home.line+'　·　'+home.ritual,()=>{
   reset('向こうの街から',bulletin)
   info(picture(home.away),far.name,'「'+far.curio+'」')
   content.append(p(far.originText+'　'+far.reason),p(far.fault,'lane-memo'))
   if(far.t>=0&&far.t!==t)actions(primary('visit-far',town(far.t)+'への行き方',()=>passage(far.t,bulletin)))
   actions(call('plan-far',far.name+'と会う約束をする',()=>person(home.away,'plan')))
  })
  content.append(list)
  actions(call('read-day',home.name+'の暮らしを読む',()=>person(u)))
  content.append(p('この街で暮らす人が一日ずつ交代で当番になります。','lane-memo'))
 }

 const duoName=(n,u)=>english?(u===street(n).guide?street(n).mail.romaji[0]:'Islander '+String(u).padStart(5,'0')):W.name(u)
 const profileImage=(n,u)=>u===street(n).guide?neighbor(u).face:ctx.photo(u)
 function inviteDuet(){
  reset(tr('住民と音さんぽ','Sound walk'),guide)
  const guests=crossroads.town===t?crossroads.guests.slice():[]
  content.append(p(guests.length?tr('いま通りにいる人を誘って、二人で町の曲を作ろう。','Invite someone from the lane to play a tune on foot.'):tr('通りは今、静かです。案内人が残した音の分身と歩けます。','The lane is quiet. Walk alongside an echo of the town guide.')))
  content.append(p(tr('緑は低い音、朱色は高い音。左右どちらかを4回選んで踏むと、相手が音を返します。','Choose green for a low note or red for a high one. Walk through four pairs and your partner answers each note.'),'lane-memo'))
  const rows=el('div','lane-rows')
  const peopleHere=guests.length?guests:[d.guide]
  for(const [i,u]of peopleHere.entries()){
   const profile=W.profile(u),choice=call('duet-'+u,'',()=>close(()=>travel(t,6,u)),'lane-door')
   const copy=el('span','lane-name'),f=el('img','lane-face')
   f.src=profileImage(t,u);f.alt=''
   const topic=(fortune(t,today)+i)%5
   const invitation=[
    '「'+profile.keepsake+'の音、覚えて帰りたいな」',
    '「一曲歩いたら、'+profile.food+'が食べたいな」',
    '「'+town(profile.origin)+'で聴いた音に、ここで続きをつけたい」',
    '「今日は'+profile.subject+'のことばかり考えてる。一緒に歩かない？」',
    '「'+profile.curio+'」'
   ][topic]
   copy.append(el('b','',duoName(t,u)),el('small','',english?['Play a low call and a bright reply.','Try a high note to begin.'][i%2]:invitation))
   choice.append(f,copy,el('span','',tr('歩く ›','Play ›')));rows.append(choice)
  }
  content.append(rows)
  if(journal.duets[t])content.append(p(tr('もう一度完走すると、この街の曲と絵はがきが新しくなります。','Finishing again replaces this town’s duet and card.'),'lane-memo'))
  if(Object.keys(journal.duets).length)actions(call('songs',tr('二人の曲と絵はがき','Duet album'),duetAlbum))
 }
 function duetCard(n,back){
  const row=journal.duets[n],u=row[1],z=W.profile(u),who=duoName(n,u)
  const topic=[z.keepsake,z.food,z.subject][(row[2]+u)%3]
  const label=english?street(n).mail.en[9]:['大切な品','好物','気になること'][(row[2]+u)%3]+'　'+topic
  reset(tr('二人の曲','Your duet'),back)
  const image=songPrint({row,who,town:town(n),code:code(n),text:label,en:english,portrait:profileImage(n,u),seal:stamp(street(n)).src})
  content.append(image.paper)
  if(!english)content.append(p('「'+z.curio+'」　'+who,'lane-memo'))
  const link=call('print',tr('絵はがきを保存','Save postcard'),()=>{
    const a=el('a')
    a.href=image.paper.toDataURL('image/png');a.download='Kazemachi-'+code(n)+'-'+row[0]+'.png';a.click()
  })
  link.disabled=true;image.ready.then(()=>{link.disabled=false})
  let pcm,stop
  const sound=()=>pcm??=compose(n,row)
  clear=()=>{stop?.();pcm=null}
  const status=p('','lane-memo')
  const file=call('save-song',tr('曲を保存 · WAV','Save WAV'),()=>{
    const a=el('a'),url=URL.createObjectURL(new Blob([wave(sound())],{type:'audio/wav'}))
    a.href=url;a.download='Kazemachi-'+code(n)+'-'+row[0]+'.wav';a.click()
    setTimeout(()=>URL.revokeObjectURL(url),15000)
  })
  actions(primary('play-duet',tr('♫　二人の曲を聴く','♫   Play our song'),()=>{
    stop?.();stop=notes.playCard(sound())
    status.textContent=stop?'':tr('メニューで効果音をオンにするか、曲を保存して聴けます。','Enable sound effects in the menu or download the track.')
  }),link,file)
  content.append(status)
  actions(call('songs',tr('曲の一覧','Album'),duetAlbum))
  if(ctx&&!english)actions(call('meet-duet',who+'の話をもっと聞く',()=>close(()=>people.ui.open('person',u,true))))
  actions(n===t?call('once-more',tr('もう一度歩く','Another walk'),inviteDuet):call('return-lane',town(n)+'　→',()=>go(n)))
  foot()
 }
 function duetAlbum(){
  reset(tr('二人の曲と絵はがき','Duet album'),guide)
  const towns=Object.keys(journal.duets).map(Number).sort((a,b)=>journal.duets[b][0]-journal.duets[a][0]||a-b)
  content.append(p(tr('音を重ねた街','Towns played')+'　'+towns.length+' / 500','lane-memo'))
  const list=el('div','lane-rows');content.append(list)
  let offset=0
  const draw=()=>{
   list.replaceChildren()
   for(const n of towns.slice(offset,offset+8)){
    const u=journal.duets[n][1],item=call('listen-'+n,'',()=>duetCard(n,duetAlbum),'lane-door')
    const copy=el('span','lane-name')
    copy.append(el('b','',town(n)),el('small','',duoName(n,u)))
    item.append(stamp(street(n)),copy,el('span','','♫　›'));list.append(item)
   }
  }
  draw()
  if(towns.length>8)actions(call('prev-duet','←',()=>{offset=Math.max(offset-8,0);draw()}),call('next-duet','→',()=>{if(offset+8<towns.length)offset+=8;draw()}))
  actions(primary('play-sequence',tr('このページをつないで聴く','Play this page'),()=>notes.chromatic(towns.slice(offset,offset+8).flatMap(n=>journal.duets[n].slice(3).map(v=>v-60)),.191,.62)))
 }
 function duoWalk(active){
  if(active.index===4){stopTrail();duetCard(t,guide);return}
  reset(tr('音さんぽ','Sound walk'),()=>{stopTrail();guide()})
  content.append(p('♫  '+duoName(t,active.n)+'  ·  '+active.index+' / 4'))
  content.append(p(tr('一列ごとに好きな音をひとつ。緑の低い音と朱色の高い音、どっちを踏もう？','Step on one color per pair. Green plays a low note and red plays a high one.')))
  actions(primary('resume',tr('続きを歩く','Keep walking'),()=>close()),call('stop',tr('いったんやめる','Stop for now'),()=>{stopTrail();guide()}))
 }

 function walkLights(){
  const active=trail(t)
  if(active?.n){duoWalk(active);return}
  const win=active?.index===3
  reset(win?tr('三つの灯がともった！','Three lights!'):tr('灯りを踏んで歩こう','Footlights'),()=>{stopTrail();guide()})
  if(win){
    const o=volume(t),line=order(t)===4?o[lang][2+districtKind(t)]:mail[0]
    info(neighbor(d.guide),residentName(d,0),line)
    content.append(p(tr('通りに君の足音が残った。明日は灯の場所が変わるよ。','The lane remembers your step. Tomorrow the lamps will move.'),'lane-memo'))
    stopTrail()
    if(o)actions(primary('fest',o[lang][0]+'　→',pageant))
  }else{
   content.append(p(tr('通りの入口から、金色の輪の中を歩いて通ってね。踏むと次の輪が現れるよ。','From the entrance, walk through the golden circles. Each step lights the next one.')))
   content.append(p(tr('矢印を頼りに、少しずつ向きを変えて進もう。制限時間はないよ。','Follow the arrow and turn as you go. Take as long as you like.'),'lane-memo'))
   if(active){
    content.append(p('✦  '+active.index+' / 3'))
    actions(primary('resume',tr('続きを歩く','Keep walking'),()=>close()),call('stop',tr('いったんやめる','Stop for now'),()=>{stopTrail();guide()}))
   }
  }
  if(!active||win)actions(primary('illuminate',win?tr('もう一回歩く','Walk again'):tr('入口で灯す','Light the first ring'),()=>go(t,5)))
  if(journal.lights[t]===today)content.append(p(tr('✓  今日の三つの灯','✓  Today’s lights'),'lane-memo'))
 }
 function fixModel(i){
  const s=d.stores[i],a=s[lang],puzzle=twist(t,i)
  reset(tr('からくり直し','Turn the pieces'),()=>shop(i))
  const art=el('div','lane-model')
  content.append(el('b','',a[2]),art)
  const msg=p(tr('三つの段を回して、台の赤・黄・青の印を手前に一列にそろえよう。合うと音が鳴るよ。','Turn each layer to line up the three coloured marks at the front. Listen for a chime.'))
  msg.setAttribute('aria-live','polite');content.append(msg)
  const btns=el('div','lane-twists'),names=english?['Base','Middle','Top']:['下段','中段','上段']
  for(let k=0;k<3;k++){
   const b=call('turn-'+k,names[k]+'  ↻',()=>{
     puzzle.turn(k)
     if(puzzle.aligned(k)){
       b.textContent=names[k]+'  ✓';b.disabled=true
       notes.chromatic([0,4,7].slice(0,k+1),.115,.61)
     }else notes.chromatic([k+1],.112,.45)
     if(puzzle.solved){
       celebrate();msg.textContent=tr('ぴったり！　手帖に作品を収めました。','A perfect fit! Saved in your collection.')
       actions(primary('fixed',tr('作品の手帖','My collection'),miniatures),call('shelf',tr('お店に戻る','Back to the shop'),()=>shop(i)))
     }
   })
   btns.append(b)
  }
  content.append(btns)
  try{clear=spinModel(art,makeSolid(d.objects[i],s.paint,5.38,7.8),puzzle)}catch{msg.textContent=tr('立体を表示できませんでした。','Could not display the model.');btns.remove()}
 }
 function miniatures(){
  reset(tr('作品の手帖','Miniatures'),guide)
  const all=[]
  for(const [id,bits] of Object.entries(journal.restored)){
    for(let i=0;i<3;i++)if(bits&(1<<i))all.push([+id,i])
  }
  content.append(p(all.length+tr(' / 1,500 点のからくり直し',' / 1,500 models restored'),'lane-memo'))
  const list=el('div','lane-rows')
  let page=0
  const draw=()=>{
   list.replaceChildren()
   for(const [n,i]of all.slice(page,page+9)){
    const v=street(n),a=v.stores[i],btn=call('toy-'+n+'-'+i,'',()=>model(v.objects[i],a.paint,a[lang][2],miniatures),'lane-door')
    const desc=el('span','lane-name')
    desc.append(el('b','',a[lang][2]),el('small','',code(n)+' '+town(n)+'　'+a[lang][0]))
    btn.append(el('span','lane-number','3D'),desc,el('span','','›'))
    btn.style.setProperty('--brand',hex(a.paint[0]));list.append(btn)
   }
  }
  draw()
  if(all.length)content.append(list)
  if(all.length>9)actions(call('less','←',()=>{page=Math.max(0,page-9);draw()}),call('more','→',()=>{if(page+9<all.length){page+=9;draw()}}))
  content.append(p(tr('工房・食堂・染物屋で「からくり直し」に挑戦できます。','Restore miniatures at the workshop, kitchen or dyer’s.')))
  actions(...[0,1,2].map(i=>call('visit-'+i,stationNames()[i],()=>go(t,i))))
 }
 function model(parts,colors,name,back){
  reset(name,back)
  const art=el('div','lane-model')
  content.append(art,p(tr('指で横に動かすと裏側も見られます。','Drag sideways to see the other side.'),'lane-memo'))
  try{clear=spinModel(art,makeSolid(parts,colors,5.38,7.8))}catch{art.textContent=tr('立体の表示を開始できませんでした。','Could not open the model.')}
  actions(primary('model-back',tr('戻る','Back'),back))
 }
 function pageant(){
  const group=pages(t),o=volume(t),a=o[lang],count=tally(t)
  reset(a[0],guide)
  const hero=el('section','lane-story')
  hero.append(el('b','',tr('十の町の物語','Ten towns, one story')+'　'+count+' / 10'),p(a[1]))
  content.append(hero)
  if(count===10){
   content.append(el('h3','',tr('十の町がそろった日','The day all ten met')),p(a[12]))
   actions(primary('treasure','✦ '+a[13]+'　3D',()=>model(o.artifact,o.paint,a[13],pageant)),call('hymn',tr('十の町の合奏','Ten town medley'),()=>{
     const melody=group.flatMap(n=>(journal.tunes[n]||street(n).melody).slice(0,2).map(v=>v-60))
     notes.chromatic(melody,.214,.63)
   }))
  }else content.append(p(tr('町を選んで、下に書かれた仕事を手伝おう。どこからでも始められます。','Choose a town and do the task shown under its name. Begin anywhere.'),'lane-memo'))
  const list=el('div','lane-rows')
  for(const n of group){
    const v=street(n),step=order(n),cleared=done(n),who=neighbor(v.guide)
    const job=step===4?tr('三つの灯を踏む','Walk the three lights'):options(n,step)
    const row=call('town-'+n,'',()=>cleared?lineRead(n):go(n,step===4?5:step),'lane-door')
    const desc=el('span','lane-name')
    desc.append(el('b','',code(n)+' '+town(n)),el('small','',cleared?residentName(v,0)+tr('の話',' · Read'):job))
    row.append(face(who),desc,el('span','',cleared?'✓':'›'));list.append(row)
  }
  content.append(list)
  const next=(Math.ceil(t/10)%50)*10+1
  actions(call('another',tr('次の地区へ','Next district')+'　'+town(next),()=>go(next)))
 }
 function lineRead(n){
  const o=volume(n),v=street(n),group=pages(n),next=group.find(g=>!done(g))
  reset(o[lang][0],pageant)
  content.append(el('h3','',code(n)+' '+town(n)))
  info(neighbor(v.guide),residentName(v,0),o[lang][2+districtKind(n)])
  if(next){
   const step=order(next)
   actions(primary('continue',town(next)+'　→',()=>go(next,step===4?5:step)))
  }
  actions(call('all-voices',tr('みんなの話を読む','Read the voices'),pageant),call('visit-person',tr('この町を歩く','Visit this town'),()=>go(n)))
 }

 function historyCard(){
  reset(tr('この街の案内人','Your town guide'),guide)
  const r=neighbor(d.guide)
  info(r,residentName(d,0),mail[0])
  if(!english){
   const dl=el('dl','lane-profile')
   const time=n=>String(Math.floor(n%1440/60)).padStart(2,'0')+'時'+String(n%60).padStart(2,'0')+'分'
   for(const [a,b]of [
    ['仕事',r.occupation+'　'+time(r.shift_start)+'〜'+time(r.shift_start+r.duration)],
    ['出身地',town(r.origin)+'　・　この街で'+Math.floor(r.months_in_town/12)+'年'+r.months_in_town%12+'か月'],
    ['好きなこと',r.hobby],['大切な品',r.keepsake],['夢',r.dream],['町内の集まり',d.crew+'　'+d.gather],['街の風景',d.lore],['土地の習慣',d.tradition]
   ])dl.append(el('dt','',a),el('dd','',b))
   content.append(dl)
  }else{
    for(let h=0;h<3;h++)content.append(el('h3','', ['Morning','Afternoon','Night'][h]),p(mail[10+h]))
  }
  if(!english&&ctx)actions(call('guide-time',r.name+'に会える時間を調べる',()=>close(()=>people.ui.open('person',d.guide,true))))
  actions(call('home-port',tr('案内人の縁をたどる','Follow local ties'),ties))
  actions(primary('local-job',tr('今日の仕事を見に行く','Try the local trade'),()=>go(t,0)))
 }
 function diary(){
  reset(tr('旅の記録','Travel diary'),guide)
  if(Object.keys(journal.duets).length)actions(call('songs',tr('♫　二人の曲と絵はがき','♫  Duet album'),duetAlbum))
  const entries=Object.keys(journal.trip).reverse()
  const days=entries.filter(day=>journal.trip[day].every(Boolean))
  const heading=el('div','lane-title')
  heading.append(el('b','',tr('三つの思い出がそろった日','Completed days')),el('span','',days.length+tr(' 日',' days')))
  content.append(heading)
  const labels=english?['Trade or dish','Music, duet, dye or repair','Letter or lights']:['工房か食堂','音楽・音さんぽ・染物・修理','手紙か三つの灯']
  const page=journal.trip[today]||[0,0,0]
  content.append(p(tr('一日に三種類。気に入った町でひとつずつ遊んで、旅の記録を作ろう。','One of each kind makes a day. Play anywhere and your trip will be recorded.'),'lane-memo'))
  const list=el('section','lane-rows')
  for(let i=0;i<3;i++){
   const n=page[i],btn=call('mem-'+i,'',()=>go(n||t,n?-1:[0,2,5][i]),'lane-door')
   const desc=el('span','lane-name');desc.append(el('b','',labels[i]),el('small','',n?town(n):tr('この町でやってみる','Try it here')))
   btn.append(n?stamp(street(n)):el('b','',String(i+1).padStart(2,'0')),desc,el('span','',n?'✓':'›'));list.append(btn)
  }
  content.append(list)
  if(entries.length)content.append(el('h3','',tr('直近90日分の旅','Last 90 days played')))
  let offset=0
  const history=el('div','lane-rows')
  content.append(history)
  const show=()=>{
   history.replaceChildren()
   for(const date of entries.slice(offset,offset+7)){
   const r=journal.trip[date],places=r.filter(Boolean)
   const txt=String(date).slice(0,4)+' / '+String(date).slice(4,6)+' / '+String(date).slice(6)
   const bar=call('memday-'+date,'',()=>notes.chromatic(places.flatMap(n=>(journal.tunes[n]||street(n).melody).slice(0,4).map(v=>v-60)),.181,.65),'lane-door')
   const desc=el('span','lane-name')
   desc.append(el('b','',txt+'　'+places.length+'/3  ♫'),el('small','',places.map(town).join(' → ')))
   bar.append(desc,el('span','','▷'));history.append(bar)
   }
  }
  show()
  if(entries.length>7)actions(call('newer','←',()=>{offset=Math.max(0,offset-7);show()}),call('older','→',()=>{if(offset+7<entries.length){offset+=7;show()}}))
  actions(primary('pack',tr('記録を持ち運ぶ','Transfer my diary'),transfer))
 }
 function transfer(){
  reset(tr('記録を持ち運ぶ','Transfer my diary'),diary)
  content.append(p(tr('五軒通りの作品、切手、お祝いの進み具合、旅の記録を小さなファイルにまとめます。ほかの遊びの記録やアバターは含みません。','Save Five Shops Lane miniatures, stamps, celebrations, songs and diary to a file. Avatars and progress outside the lane are separate.')))
  content.append(p(tr('読み込むと、いまの作品や配達中の手紙を残し、未収録の分だけ加えます。','Import adds missing items and keeps your existing creations and active delivery.'),'lane-memo'))
  const input=el('input');input.type='file';input.accept='.json,application/json';input.hidden=true
  const msg=p('','lane-memo');msg.setAttribute('aria-live','polite')
  input.onchange=async()=>{
    const file=input.files?.[0]
    if(!file)return
    try{
     if(file.size>220000)throw Error()
     const data=await file.text()
     if(!input.isConnected||closed)return
     restoreTrip(data)
     msg.textContent=durable()?tr('記録を合わせました。','Diaries combined.'):tr('いまだけ読み込めました。閉じる前に書き出してね。','Imported for this session. Export before closing.')
    }catch{msg.textContent=tr('五軒通りの記録ファイルを選んでください。','Choose a Five Shops Lane diary file.')}
    input.value=''
  }
  actions(primary('export',tr('記録を書き出す','Save a file'),()=>{
   const link=el('a'),url=URL.createObjectURL(new Blob([suitcase()],{type:'application/json'}))
   link.href=url;link.download='Kazemachi-Lane-'+today+'.json';link.click()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
  }),call('import',tr('別の記録を読み込む','Load a file'),()=>input.click()))
  content.append(input,msg)
 }

 function atlas(query='',offset=0,filter=0){
  reset(tr('次の街を探す','Town finder'),guide)
  const input=el('input','lane-search')
  input.placeholder=tr('番号、街、お店、案内人','Town, shop or guide')
  input.type='search';input.maxLength=60;input.autocomplete='off';input.value=query
  input.setAttribute('aria-label',input.placeholder)
  const tools=el('div','lane-nav'),bar=el('span'),places=el('div','lane-rows'),local=el('select','lane-search')
  local.setAttribute('aria-label',tr('絞り込み','Filter'))
  for(const [i,name]of [tr('全街','All towns'),tr('未訪問','Unvisited'),tr('この地区','This district'),tr('仕事の残る街','Shops to help'),tr('音さんぽの街','Duets'),tr('切手のある街','Stamps')].entries())local.add(new Option(name,String(i)))
  local.value=String(filter)
  tools.append(input,local)
  const past=call('earlier','←',()=>{offset=Math.max(0,offset-6);render()})
  const next=call('later','→',()=>{offset+=6;render()})
  past.ariaLabel=tr('前のページ','Previous page');next.ariaLabel=tr('次のページ','Next page')
  const pager=el('div','lane-pager');pager.append(past,bar,next)
  const normalize=x=>x.normalize('NFKC').toLowerCase().replace(/\s/g,'')
  const known=Object.keys(journal.seen).length
  const top=el('div','lane-navline')
  top.append(el('b','',tr('歩いた街','Visited')+'   '+known+' / 500'),call('local-list',tr('つながりをたどる','Local ties'),ties,'lane-paper'))
  content.append(top,tools,pager,places)
  function render(){
   const q=normalize(input.value),byNo=/^\d+$/.test(q)
   if(q&&!byNo&&(!searchTable||lang!==searchLocale)){
    searchLocale=lang
    searchTable=Array.from({length:500},(_,i)=>{
     const n=i+1,s=street(n)
     return normalize([town(n),s.mail.romaji[0],W.name(s.guide),volume(n)[lang][0],s.crew,
       ...s.stores.flatMap(k=>[...k.ja.slice(0,3),...k.en.slice(0,3)])].join(' '))
    })
   }
   const list=[]
   for(let i=0;i<500;i++){
    const n=(t+i)%500+1
    if(q&&(byNo?n!==Number(q):!searchTable[n-1].includes(q)))continue
    if(filter===1&&journal.seen[n]||filter===2&&Math.ceil(t/10)!==Math.ceil(n/10)||
       filter===3&&total(n)===5||filter===4&&!journal.duets[n]||filter===5&&!journal.post[n])continue
    list.push(n)
   }
   if(offset>=list.length)offset=0
   const end=Math.min(offset+6,list.length)
   bar.textContent=(end?offset+1:0)+' – '+end+' / '+list.length
   past.disabled=offset===0;next.disabled=end===list.length
   places.replaceChildren()
   if(!list.length)places.append(p(tr('該当する街がありません。番号や別の言葉でも探せます。','No matches. Try another name or number.')))
   for(const n of list.slice(offset,end)){
    const current=street(n),rec=call('port-'+n,'',()=>passage(n,()=>atlas(input.value,offset,filter)),'lane-door')
    const a=el('span','lane-name')
    a.append(el('b','',code(n)+'　'+town(n)),el('small','',options(n,0)+' · '+total(n)+'/5'))
    rec.append(stamp(current),a,el('small','',journal.seen[n]?tr('訪問済','Visited'):''),el('b','','›'))
    places.append(rec)
   }
  }
  input.oninput=()=>{offset=0;render()}
  local.onchange=()=>{filter=+local.value;offset=0;render()}
  render()
 }
 function ties(){
  reset(tr('つながりをたどる','Local ties'),()=>atlas())
  const r=neighbor(d.guide),links=new Map()
  const add=(n,label)=>{if(Number.isInteger(n)&&n>=0&&n!==t&&!links.has(n))links.set(n,label)}
  add(r.origin,tr(r.name+'のふるさと',residentName(d,0)+'’s hometown'))
  add(d.dest,tr(residentName(d,1)+'の手紙の届け先','Where the letter goes'))
  const next=pages(t).find(n=>n!==t&&!done(n))
  add(next,volume(t)[lang][0]+tr('　次のお手伝い',' · Next task'))
  const local=(t-1)%10
  add((Math.floor((t-1)/10)+1)%50*10+local+1,tr('同じ仕事をする、となりの地区の人','The same trade, one district over'))
  const list=el('div','lane-rows');content.append(list)
  for(const [n,label]of links){
   const z=n?street(n):null,button=call('link-'+n,'',()=>passage(n,ties),'lane-door')
   const column=el('span','lane-name')
   column.append(el('b','',code(n)+'　'+town(n)),el('small','',label))
   button.append(z?face(neighbor(z.guide)):el('span','lane-number','⚓'),column,el('span','','›'));list.append(button)
  }
  if(!english)content.append(p(r.name+'の思い出　／　'+r.memory,'lane-memo'))
 }
 function passage(n,parent){
  reset(tr('街の乗り継ぎ','Getting there'),parent)
  if(n===0){
   content.append(el('h3','',town(0)),p(tr('ここは五軒通りの外にある、群島の中心港。帆の修理場や港の市があるよ。帰りは「遊ぶ」の「五軒通りへ」で元の街に戻れます。','The main harbor is home to the sail repair yard and the quay market. Use Play → Five Shops Lane to return to this town.')))
   actions(primary('warp',tr('大環港に降りる','Go to Grand Ring Harbor'),()=>close(harbor)))
   return
  }
  const z=street(n)
  content.append(el('h3','',code(n)+'　'+town(n)))
  info(neighbor(z.guide),residentName(z,0),z.mail[lang][10+(minute<660?0:minute<1020?1:2)])
  content.append(p(z.stores[0][lang][0]+'　·　'+options(n,0)+'　／　'+volume(n)[lang][0],'lane-memo'))
  actions(primary('warp',n===t?tr('通りの入口に戻る','Lane entrance'):tr('この街にワープ','Warp to this lane'),()=>go(n)))
  if(n!==t)actions(call('ride',tr('列車で行く','Ride the train'),()=>close(()=>shipLetter(n,'rail',-1))),call('lift',tr('空を飛んで行く','Fly there'),()=>close(()=>shipLetter(n,'air',-1))))
  if(n!==t&&delivery())content.append(p(tr('預かった手紙はそのまま持っていけます。','The letter you carry travels with you.'),'lane-memo'))
 }

 function dayTrip(){
  reset(tr('今日の旅','Day trips'),guide)
  const day=fortune(317,today)%500
  content.append(p(tr('日付が変わると、行き先と工房の課題が替わります。','New destinations and workshop challenges arrive each day.'),'lane-memo'))
  const rows=el('div','lane-rows')
  for(const pos of [0,177,344]){
    const n=1+(day+pos)%500,z=street(n)
    const card=call('day-'+n,'',()=>go(n,0),'lane-door')
    const col=el('span','lane-name')
    col.append(el('b','',code(n)+'  '+town(n)),el('small','',z.mail[lang][8]+'  ·  '+options(n,0)))
    card.append(stamp(z),col,el('b','',journal.day[n]===today?'✓':'→'));rows.append(card)
  }
  content.append(rows)
  actions(call('own',tr('この街の工房へ','This workshop'),()=>go(t,0)),call('atlas',tr('街を選ぶ','Choose town'),()=>atlas()))
 }
 function collection(){
  reset(tr('切手の手帖','My stamps'),guide)
  const all=Object.keys(journal.post).map(Number)
  content.append(p(all.length+tr(' / 500 通の往復書簡',' / 500 round trips'),'lane-memo'))
  if(!all.length)content.append(p(tr('風の郵便局で手紙を預かり、返事を持ち帰ると、その街だけの切手がもらえます。','Pick up a letter at the post office. Bring home the reply to receive that town’s stamp.')))
  const grid=el('section','lane-album')
  let page=0
  const draw=()=>{
   grid.replaceChildren()
   for(const n of all.slice(page,page+12)){
    const a=street(n),r=call('stamp-'+n,'',()=>readLetter(n))
    r.append(stamp(a),el('b','',a.mail[lang][9]),el('small','',code(n)+' '+town(n)));grid.append(r)
   }
  }
  draw();content.append(grid)
  if(all.length>12)actions(call('prev','←',()=>{page=max0(page-12);draw()}),call('more','→',()=>{if(page+12<all.length)page+=12;draw()}))
  actions(primary('collect-mail',tr('郵便局の前へ','Go to the post office'),()=>go(t,4)))
  function max0(n){return Math.max(0,n)}
 }
 function readLetter(n,page=(journal.post[n]&1)?0:1){
  const letter=street(n),lines=letter.mail[lang]
  reset(lines[8],collection)
  heading(letter)
  if(journal.post[n]===3)actions(...[0,1].map(i=>call('side-'+i,lines[2+i],()=>readLetter(n,i),page===i?'lane-main':'')))
  else content.append(p(tr('添えたもの　','Enclosed · ')+lines[2+page],'lane-memo'))
  info(neighbor(letter.fromId),residentName(letter,1),lines[1])
  info(neighbor(letter.toId),residentName(letter,2),lines[4+page])
  info(neighbor(letter.fromId),residentName(letter,1),lines[6+page])
  actions(primary('post-again',tr('もう一度届ける','Carry it again'),()=>go(n,4)),call('to-friend',town(letter.dest)+'　→',()=>go(letter.dest)))
 }
 function returnLetter(){
  reset(tr('手紙を局に戻す？','Return this letter?'),post)
  content.append(p(tr('この配達の途中経過だけを取り消します。集めた切手や前の返事は手帖に残ります。','This ends the current delivery. Your stamps and previous replies stay in the book.')))
  actions(primary('keep',tr('配達を続ける','Keep the letter'),post),call('give-back',tr('局に戻す','Return to sender'),()=>{journal.letter=null;save();post()}))
 }
 function shop(i){
  if(i===4){post();return}
  const item=d.stores[i],a=item[lang]
  reset(a[0],guide)
  const band=el('section','lane-counter')
  band.style.setProperty('--shop',hex(item.paint[0]))
  band.append(el('small','',stationNames()[i]),el('strong','',a[2]),p(a[5]))
  content.append(band)
  const quote=el('div','lane-quote')
  quote.append(el('b','',a[1]),p(a[3]))
  content.append(quote)
  if(i<3)actions(call('view-object',tr('立体で見る','3D view'),()=>model(d.objects[i],item.paint,a[2],()=>shop(i)),'lane-paper'),call('restore',tr('からくり直し','Repair it')+(journal.restored[t]&(1<<i)?' ✓':''),()=>fixModel(i)))
  if(!i){
   ticket()
   let level=0
   const ranks=el('div','lane-levels')
   const levels=[tr('ゆっくり','Easy'),tr('ふつう','Normal'),tr('名人','Expert')]
   const pick=l=>{level=l;[...ranks.children].forEach((v,n)=>v.setAttribute('aria-pressed',String(n===l)))}
   levels.forEach((n,l)=>ranks.append(call('level-'+l,n,()=>pick(l))))
   pick(0);content.append(ranks)
   actions(primary('play',options(t,i)+'　→',()=>play(i,level)),call('talk',tr('作品を見せてもらう','See the craft'),()=>close(story)))
   if(journal.day[t]===today)content.append(p(tr('今日のお手伝いは完了。何度でも遊べます。','Done today. Play as often as you like.'),'lane-memo'))
  }else actions(primary('play',options(t,i)+'　→',()=>play(i,0)))
 }
 function play(i,level){
  const a=d.stores[i][lang]
  reset(options(t,i),()=>shop(i),'lane-playing')
  const mount=el('div','lane-game')
  content.append(mount)
  actions(call('retry',tr('最初から','Restart'),()=>play(i,level)),call('escape',tr('通りに戻る','Back to street'),()=>close()))
  clear=cabinet({holder:mount,j:i,data:d,notes,t,level,finish(show){
   if(!show){
    if(i===0)journal.stars[t]=Math.max(journal.stars[t]||0,level+1)
    if(i===1)journal.snacks[t]=today
    award(t,i);celebrate();return
   }
   reset(tr('ありがとう！','Thank you!'),guide)
   const receipt=el('div','lane-receipt')
   receipt.append(el('div','lane-sun','✦'),el('div','lane-code',code(t)+' / '+a[0]),el('h3','',a[1]),p(a[4]))
   content.append(receipt)
   if(i===2)content.append(p(tr('お店の窓に、今染めたのれんが掛かりました。','Your curtain is now hanging in the shop window.'),'lane-memo'))
   if(i===3)content.append(call('listen',tr('店に残した曲を聴く','Replay your tune'),()=>notes.chromatic(journal.tunes[t].map(v=>v-60),.26,.63),'lane-paper'))
   if(order(t)===i){
    const chapter=volume(t)
    info(neighbor(d.guide),residentName(d,0),chapter[lang][2+districtKind(t)])
    actions(primary('fest',chapter[lang][0]+'  '+tally(t)+'/10',pageant))
   }
   actions(primary('return',tr('通りへ戻る','Back to the street'),()=>close()),call('next',tr('隣の店へ','Next shop'),()=>go(t,(i+1)%5)),
    call('again',tr('もう一度','Replay'),()=>play(i,level)),call('progress',tr('案内図','Map')+'　'+total(t)+'/5',guide))
   foot()
  }})
 }
 function heading(o){
   const tile=el('div','lane-letter')
   const line=el('div','lane-name')
   line.append(el('small','',o.route+'　'+code(o.t)+' → '+code(o.dest)),el('b','',o.mail[lang][8]),p(town(o.t)+' → '+town(o.dest)))
   tile.append(line,stamp(o));content.append(tile)
 }
 function post(){
  reset(tr('風の郵便局','Sky post office'),guide)
  const a=delivery(),office=d.stores[4][lang]
  if(!a){
    content.append(p(office[0]+'　/　'+office[1]+'　・　'+office[2],'lane-memo'))
    heading(d)
    info(neighbor(d.fromId),residentName(d,1),mail[1])
    if(!english)content.append(p(d.habit,'lane-memo'))
    content.append(el('h3','',tr('何を添えて届けよう？','What will you enclose?')))
    actions(...[0,1].map(ch=>call('attach-'+ch,(journal.post[t]&(1<<ch)?'✓ ':'')+mail[ch+2],()=>{
     journal.letter={t,ch,step:1};save();notes.chromatic([0,7,12],.14,.6);post()
    },ch?'':'lane-main')))
    if(did(t,4))content.append(p('✓ '+mail[9],'lane-memo'))
    content.append(call('album',tr('集めた切手を見る','My stamps'),collection,'lane-paper'))
    const desk=el('details','lane-sidenote')
    desk.append(el('summary','',office[1]+tr('に聞く',' · Ask')),p(office[3]),p(office[5]))
    content.append(desk)
    foot();return
  }
  const src=a.source,text=src.mail[lang]
  heading(src)
  const giveBack=()=>content.append(call('cancel-letter',tr('手紙を局に戻す','Return this letter'),returnLetter,'lane-paper'))
  if(a.go!==t){
   const dest=town(a.go)
   if(a.step===1)info(neighbor(src.fromId),residentName(src,1),text[a.ch+2])
   else info(neighbor(src.toId),residentName(src,2),text[4+a.ch])
   content.append(p(tr('宛先の郵便局で手紙を渡そう。列車や飛行で寄り道しても手紙は残ります。','Hand it in at the next post office. You can take a train or fly there on your own.'),'lane-memo'))
   actions(primary('carry',code(a.go)+' '+dest+tr('にワープ',' · Warp to post')+' →',()=>go(a.go,4)),
    call('carry-train',tr('駅から列車で運ぶ','By train'),()=>close(()=>shipLetter(a.go,'rail'))),
    call('carry-fly',tr('空を飛んで運ぶ','Fly there'),()=>close(()=>shipLetter(a.go,'air'))),
    call('later',tr('自分で向かう','Travel on my own'),()=>close()))
   giveBack();foot();return
  }
  if(a.step===1){
   info(neighbor(src.toId),residentName(src,2),text[4+a.ch])
   actions(primary('receive',tr('返事を預かる','Pick up the reply'),()=>{journal.letter.step=2;save();notes.chromatic([7,12,16],.16,.58);post()}))
   giveBack();return
  }
  info(neighbor(src.fromId),residentName(src,1),text[6+a.ch])
  actions(primary('seal',tr('往復の切手を受け取る','Collect the stamp'),()=>{
    journal.post[t]=(journal.post[t]||0)|(1<<a.ch);journal.letter=null;award(t,4);celebrate()
    reset(tr('おかえりなさい','Welcome back'),guide)
    const reward=el('div','lane-receipt');reward.append(stamp(d),el('h3','',text[9]),p(text[8]),p(office[1]+'　'+office[4],'lane-memo'))
    content.append(reward)
    actions(primary('album',tr('切手の手帖','Stamp book'),collection),call('onward',tr('次の街の物語へ','Another town’s story'),()=>go(src.dest,4)))
    foot()
  }))
  giveBack()
 }
 m.addEventListener('keydown',e=>e.stopPropagation())
 m.addEventListener('cancel',e=>{e.preventDefault();if(back)back();else close()})
 m.addEventListener('click',e=>{if(e.target===m)close()})
 m.addEventListener('close',()=>{clear();m.remove();wake();after?.()},{once:true})
 document.body.append(m);if(j<0)guide();else if(j===5)walkLights();else shop(j);m.showModal()
}
