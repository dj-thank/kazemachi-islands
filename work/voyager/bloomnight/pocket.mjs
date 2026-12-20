// The game travels as one file. A device without WebGL can still play
// this short postal route, without sending a fingerprint or a single request.
import {stock} from './post-views.mjs'
import {voices} from './ticket-lines.mjs'
import {encore} from './second-cast.mjs'
import {icon,crest} from './symbols.mjs'
import {english} from './language.mjs'
const styles='@POSTAGE_PRINT@'
const book=[
 ['hush','000','大環港の空','Over Grand Ring Harbor','夜って、\n取っておける？','Can you save a little night?','声がした。宛名のない一通を、風が運んできた。','A voice. A letter on the wind. Who could have sent it?','opening'],
 ['windrose','000','大環港','Grand Ring Harbor','ひとつの空、\n五百の街。','One sky. Five hundred towns.','リリベルに聞いてみよう。音楽堂へ、どの景色を通っていく？','Lily might know that voice. Which way shall we go to the Music Hall?','world'],
 ['carriage','006','そらいろ線','Sky Blue Line','雲の匂い。','The scent of clouds','窓を開けたら、風が切符をさらっていった。向こうにもう、音楽堂の灯が見える。','The wind stole my ticket through the open window. I can already see the lights of the Music Hall.','cloud'],
 ['tide','006','海の回廊','The aquarium bridge','あの街、泳いでる。','A town that swims','鯨の背に家が並ぶ。軒先の灯りの向こうから、三つの鈴が聞こえてきた。','There are houses on the whale’s back. From beyond the lanterns, I hear three bells.','whale'],
 ['lily','006','音楽堂','Music Hall','リリベルの鈴','Lily’s bells','「もう一回。今度はふたりで」　レ、ラ、高いレ。三つの音を順番に返そう。','“One more time? Together this time.” Play D, A, then high D to send an answer.','lily'],
 ['shoal','006','風見桟橋','Windvane Pier','金魚のうろこは、\n手紙。','Every scale is a letter','五百の街から返事が来た。金魚が運んできた、花市場の一通をひらこう。','Five hundred towns wrote back. Open the letter the goldfish brought from the flower market.','toast'],
 ['hotaru','023','星降りの花市場　05:05','Starfall Flower Market  ·  05:05','あの声は、\nホタル。','It was Hotaru’s voice','「アサヒが帰る頃には、いつも朝だから」　夜勤明けの友達に、夜の色を見せたかったんだ。','“It’s always morning by the time Asahi gets home.” She wants her friend on the night shift to see the night, too.','reason'],
 ['glass','023','星の温室','Star Glasshouse','東の窓に、\n夜を。','Night in the east window','色ガラス、三日月、月見草。好きな順で、三つの贈り物に灯りをともして。','Light the stained glass, the crescent and the moonflowers, in any order.',''],
 ['morning','023','ただいまの席','A place at the table','「あっ、\nまだ夜だ！」','“Oh! It’s still night!”','お茶は、ふたりぶん。アサヒが笑うと、遠くの窓にも灯がともった。','Tea for two. When Asahi laughed, windows began to glow in the distance.','kept'],
 ['bloom','500','群島の空','Over the islands','もうひとつ、\n咲かせよう。','Light up the sky','五万人の光が、ひとつの花になった。空の好きなところを押して、きみの花火を贈ろう。','Fifty thousand lights, one flower. Tap anywhere in the sky to send your own fireworks.','night']
]
const mail='<svg aria-hidden="true" viewBox="-56 -39 112 78"><path d="M-52-33H52V33H-52Z" fill="#fff7d8" stroke="#cb955d"/><path d="M-52 33 0-8 52 33" fill="#ffe2ae" stroke="#d2a56a"/><path d="M-52-33 0 6 52-33Z" fill="#fffde8" stroke="#cea263"/><circle cy="3" r="10.3" stroke="#d88844" fill="#b83e37"/><path d="M0-4 2 1 6 3 2 5 0 10-2 5-6 3-2 1Z" fill="#ffde96" stroke="none"/></svg>'
// Each postcard shares the corresponding 3D camera, including the reverse
// angle of the east window. Changing cameras never advances a story beat.
const angles={
 1:[['windrose','風車の港','The harbor'],['singingPlanet','音の星','Music planet'],['orchard','果樹園','The orchard'],['car2','笛吹きの席','Flautist']],
 2:[['carriage','列車の外','The train'],['seats','客室','Inside'],['window','車窓','Window seat']],
 3:[['tide','泳ぐ港','The whale'],['lanternCity','鯨の背','The whale’s back'],['deep','海の回廊','Glass tunnel']],
 4:[['lily','リリベル','Lily'],['piano','拍子鳥','Piano bird'],['maestro','指揮者','Conductor'],['crown','音の花','Music flower']],
 6:[['hotaru','ホタル','Hotaru'],['redPlane','赤い飛行機','Red biplane'],['starfall','天文台','Observatory']],
 7:[['cantata','星の温室','Glasshouse'],['ratchet','星の歯車','Star gears'],['iris','月見草','Moonflower'],['cupola','花の屋根','Cupola']],
 8:[['morning','ふたり','Together'],['glass','お茶の時間','Tea for two'],['windowNight','東の窓','East window']]
}
export function pocket(voluntary){
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'})
 host.id='island-post';document.body.append(host)
 for(let c of document.body.children)if(c!==host&&c.tagName!=='SCRIPT'){c.hidden=true;c.inert=true}
 const $=s=>root.querySelector(s)
 let en=english,index=0,angle=0,sound=true,audio=null,track=null,slug=[],history=[],route=2,hits=0,feedback='',pending=[],stamp=0
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 try{sound=localStorage.getItem('kazemachi.post.audio')!=='off'}catch{}
 const say=(a,b)=>en?b:a
 root.innerHTML='<style>'+styles+'</style><main><nav><div class="id">'+crest()+'<div style="display:block"><b></b><i>SKY POST　/　KAZEMACHI</i></div></div><div><button data-action="audio"></button><button data-action="locale"></button></div></nav><section><div><figure><img alt=""><canvas id="plot"></canvas><span class="mark">'+crest()+'</span><button class="seal" data-action="read" hidden>'+mail+'</button><div class="subtitle"></div><button type="button" class="post-angle" data-action="angle" aria-keyshortcuts="K" hidden></button></figure><div class="folio"></div></div><article><div class="legend"></div><h1></h1><p></p><div class="choices"></div><div class="tools" role="status" aria-live="polite"></div></article></section><footer><small></small><button data-action="retry"></button></footer></main>'
 const canvas=$('canvas'),g=canvas.getContext('2d')
 canvas.width=1136;canvas.height=639
 const button=(action,title,image,emph='')=>'<button class="'+emph+'" data-action="'+action+'">'+(image?icon(image):'')+title+'</button>'
 function setupAudio(){
  if(!sound)return
  try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
 }
 function tone(hz,dt=0,size=.1){
  if(!sound||!audio)return
  const time=audio.currentTime+dt
  for(let [r,amp,len] of [[1,1,1.83],[2.004,.422,1.06],[3.016,.123,.49],[4.13,.044,.264]]){
   const s=audio.createOscillator(),l=audio.createGain()
   s.frequency.value=hz*r
   l.gain.setValueAtTime(0,time);l.gain.linearRampToValueAtTime(amp*size,time+.009);l.gain.exponentialRampToValueAtTime(.00004,time+len)
   s.connect(l).connect(audio.destination);s.start(time);s.stop(time+len+.01)
  }
 }
 function stop(){stamp++;track?.pause();track=null;$('.subtitle').textContent=''}
 function speak(){
  stop()
  const k=book[index][8],row=encore[k]||voices[k]
  if(!sound||!row||document.hidden)return
  const token=stamp
  track=new Audio('data:audio/mpeg;base64,'+row[3]);track.volume=.76
  track.onended=()=>{if(stamp===token)stop()}
  track.onplaying=()=>{if(stamp===token)$('.subtitle').textContent=row[en?1:0]}
  track.play().catch(()=>{if(stamp===token)stop()})
 }
 function controls(){
  const j=say('音声','Audio')
  const b=$('[data-action=audio]')
  b.innerHTML=icon(sound?'sound':'mute')+'<strong>'+j+'</strong>'
  b.setAttribute('aria-label',j);b.setAttribute('aria-pressed',String(sound))
  $('[data-action=locale]').textContent=say('EN','日本語')
 }
 const routeNum=()=>index>2?index-1:index
 function views(){
  return index===7&&slug.length===3?[...angles[7],angles[8][2]]:angles[index]
 }
 function showView(){
  const v=views(),q=v?.[angle],x=book[index],picture=$('img'),b=$('.post-angle')
  const key=q?.[0]||x[0]
  const alt=q?say(q[1],q[2]):say(x[4],x[5])
  if(!stock[key])throw Error('Missing still '+key)
  picture.alt=alt;picture.classList.remove('enter');picture.src=stock[key];picture.dataset.scene=key
  void picture.offsetWidth;picture.classList.add('enter')
  b.hidden=!v
  if(!v)return
  const next=v[(angle+1)%v.length],label=say(next[1],next[2])
  b.textContent=(angle+1)+' / '+v.length+'　'+alt+' ›'
  b.title=say('次の景色　','Next view · ')+label+' (K)'
  b.setAttribute('aria-label',b.title)
 }
 function show(focus=false){
  const x=book[index],j=routeNum()
  controls();host.lang=en?'en':'ja';document.documentElement.lang=host.lang
  $('nav b').textContent=say('風待ち群島','Kazemachi Islands')
  $('.legend').innerHTML=x[1]+'　'+say(x[2],x[3])+'<span>0'+(j+1)+' / 09</span>'
  $('.folio').innerHTML=Array.from({length:9},(_,i)=>'<i class="'+(i===j?'current':i<j?'lit':'')+'"></i>').join('')
  $('h1').textContent=say(x[4],x[5]);$('p').textContent=say(x[6],x[7])
  showView()
  $('.seal').hidden=index!==5;$('.seal').setAttribute('aria-label',say('手紙をひらく','Open the letter'))
  $('.mark').hidden=index===5
  $('footer small').textContent=voluntary?say('遊べる絵はがき　／　風待ち郵便局','Playable postcards from the Kazemachi post office.'):say('この端末では絵はがき版で旅を楽しめます。街の散歩には WebGL 2 が使えるブラウザーが必要です。','You’re playing the postcard edition. The 3D walk needs a browser with WebGL 2.')
  $('footer button').innerHTML=icon('walk')+say('3Dの街へ','Try the 3D walk')
  canvas.classList.toggle('can',index===9)
  buttons()
  if(focus){$('.choices button')?.focus({preventScroll:true});host.scrollTop=0}
 }
 function buttons(){
  let s=''
  if(index===1)s=button('rail',say('列車に乗る','Take the train'),'train','route')+button('harbor',say('泳ぐ港を見に行く','Visit the whale'),'fish')
  else if((index===4||index===7)&&slug.length<3){
   const notes=index===4
   const list=notes?say(['レ','ラ','高いレ'],['D','A','High D']):say(['色ガラス','三日月','月見草'],['Glass','Crescent','Flowers'])
   const focus=notes?[0,1,2][slug.length]:-1
   s=list.map((n,i)=>button('press'+i,n,slug.includes(i)?'check':notes?'music':['light','moon','star'][i],'note '+(slug.includes(i)?'done':i===focus?'cue':''))).join('')
  }else if(index===9)s=button('bloom',say('花火を贈る','Send fireworks'),'shell','route')+button('again',say('もう一度','Play again'),'return')
  else{
   const action=[['旅に出る','Begin'],[],['音楽堂へ','To the Music Hall'],['音楽堂へ','To the Music Hall'],['返事を受け取る','Collect the replies'],['023の手紙を読む','Open letter 023'],['一緒に夜をつくる','Help Hotaru'],['アサヒを迎える','Welcome Asahi'],['空を見上げる','Look up']][index]
   s=button(index===5?'read':'next',say(...action),index===5?'post':index===0?'wing':'star','route')
  }
  if(index&&index!==9)s+=button('back',say('戻る','Back'))
  const prev=root.activeElement?.dataset.action
  $('.choices').innerHTML=s
  if(prev?.startsWith('press'))($('.choices [data-action="'+prev+'"]')||$('.choices button'))?.focus({preventScroll:true})
  $('.tools').textContent=feedback
 }



 function to(n,remember=true){
  if(remember)history.push(index)
  if(history.length>12)history.shift()
  index=n;angle=0;slug=[];feedback='';hits=0;pending=[];g?.clearRect(0,0,1136,639)
  stop();show(true);speak()
  if(index===9){burst(.23,.37,0);burst(.75,.445,461)}
 }
 let raf=0
 function burst(px,py,delay=0){
   if(!g)return
   const x=1136*px,y=639*py
   const hue=(35+hits*128+delay*.28)%360,at=performance.now()+delay
   const N=reduced?48:136
   for(let i=0;i<N;i++){
    let a=(i+.5)*2*Math.PI/N,r=(hits%3===1?98+34*Math.cos(5*a):hits%3===2?96+33*Math.sin(7*a):127)*(.87+.19*Math.random())
    if(i%4===0)r*=.606
    const t=at+Math.random()*44
    pending.push([t,x,y,r*Math.cos(a),r*Math.sin(a),hue+Math.random()*37,1+Math.random()*1.9])
   }
   pending=pending.slice(-1620)
   if(!raf)raf=requestAnimationFrame(paint)
 }
 function paint(now){
   g.clearRect(0,0,1136,639);g.globalCompositeOperation='lighter'
   pending=pending.filter(p=>now-p[0]<1810)
   for(const [start,x,y,a,b,hue,r] of pending){
    const u=(now-start)*.001
    if(u<0)continue
    const d=reduced?1:1.035-Math.exp(-3.61*u)
    const v=reduced?1:1.035-Math.exp(-3.61*Math.max(0,u-.04))
    const tail=reduced?0:u*u*46
    g.lineWidth=r;g.lineCap='round'
    g.strokeStyle='hsla('+hue+',96%,72%,'+Math.max(0,Math.min(.836,(1.74-u)*.92))+')'
    g.beginPath();g.moveTo(x+a*v,y+b*v+tail-.7);g.lineTo(x+a*d,y+b*d+tail);g.stroke()
   }
   raf=pending.length?requestAnimationFrame(paint):0
 }
 function fire(x=.278+.31*(hits%3),y=.28+(hits%4)*.133){
   burst(x,y);hits++;tone([293.665,440,587.33,880][hits%4],0,.089)
   tone(1174.66,.15,.04)
   feedback=say('空に贈った花火　'+hits+'発','Fireworks sent · '+hits)
   $('.tools').textContent=feedback
 }
 function tap(i){
  if(slug.length>2)return
  const notes=index===4
  if(!notes&&index!==7)return
  if(notes&&slug.length!==i){
   slug=[];feedback=say('もういちど、レから。','Once more, starting on D.')
   tone([293.665,440,587.33][i],0,.076);buttons();return
  }
  if(slug.includes(i))return
  slug.push(i);tone([293.665,440,587.33][i])
  const x=(notes?[.39,.57,.72]:[.413,.508,.598])[i]
  burst(x,notes?.55:.33)
  feedback=slug.length===3?(notes?say('空から返事がきた！','The sky wrote back!'):say('東の窓に夜が灯った。','Night has fallen in the east window.')):say('あと'+(3-slug.length)+'つ。',(3-slug.length)+' to go.')
  if(!notes&&slug.length===3){angle=views().length-1;showView()}
  if(slug.length===3){tone(880,.224,.068);tone(1174.66,.442,.05)}
  buttons()
 }
 function run(k){
   setupAudio()
   if(k==='angle'){
    if(views()){angle=(angle+1)%views().length;showView()}
    return
   }
   if(k==='locale'){en=!en;stop();feedback='';show();return}
   if(k==='audio'){
    sound=!sound
    try{localStorage.setItem('kazemachi.post.audio',sound?'on':'off')}catch{}
    if(sound){setupAudio();speak();if(!track)tone(440)}else stop()
    controls();return
   }
   if(k==='retry'){
    const u=new URL(location.href);u.searchParams.delete('mode');u.searchParams.set('lang',en?'en':'ja')
    if(u.href===location.href)location.reload();else location.assign(u.href)
    return
   }
   if(k==='back'){if(history.length)to(history.pop(),false);return}
   if(k==='again'){history=[];to(0,false);return}
   if(k==='rail'||k==='harbor'){route=k==='rail'?2:3;to(route);return}
   if(k.startsWith('press'))tap(+k.slice(-1))
   else if(k==='bloom')fire()
   else if(k==='next'||k==='read')to((index===2||index===3)?4:index+1)
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]')
  if(b){run(b.dataset.action);return}
  if(e.target===canvas&&index===9){
    setupAudio()
    const box=canvas.getBoundingClientRect()
    fire((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
  }
 })
 document.addEventListener('keydown',e=>{
  if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat&&e.key.toLowerCase()==='k'&&views()){e.preventDefault();run('angle');return}
  if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat&&/^[123]$/.test(e.key)&&(index===4||index===7)){e.preventDefault();run('press'+(+e.key-1))}
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();audio?.suspend().catch(()=>{})}})
 show()
}
