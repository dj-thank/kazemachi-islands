// Call and response: use one onset list for the audio, the hands, the ripples
// and the visible hints. No external timers survive after leaving the stage.
import {T,PI,S,C,grp,glow,glowTex,min,max,abs,tau,Yard,draw,halos,repeat,pose} from './primitives.mjs'
import {wave,hump,clamp,mix} from './route.mjs'
import {english as en,say,$} from './language.mjs'
import {notes as letter,jpNotes as jp} from './score.mjs'
import {icon} from './symbols.mjs'
export const duetSwatch=['#ffbe76','#7de9df','#eba7ff']
const bright=[0xffbe76,0x7de9df,0xeba7ff]
const dx=[-.49,.05,.53]
function range(el,v){if(el&&el.textContent!==v)el.textContent=v}
const reprise=[0,4,7]
export function littleBand({path,notes,book,player,env,cheer}){
 let step=0,now=0,call=[],tune=[],palette=[],list=[],round=0,phrase=[],from=0
 let won=-12,lit=false,wrong=-41,start=null,stop=null,lastKey=-1,right=0,reply=false,earned=false
 let unlocked=false,keyline=''
 const note=k=>k===7?say('高いレ','High D'):(en?letter:jp)[k]
 const makePhrase=(r)=>{
    // The first invitation is always the three notes in the island story.
    const custom=book.earned('music')
    palette=r&&custom?[...new Set([...book.data.song.filter(n=>n>=0),...reprise])].slice(0,3).sort((a,b)=>a-b):reprise
    let source=r?(custom?book.data.song.filter(n=>n>=0&&palette.includes(n)).slice(0,5):[7,4,0,4,7]):reprise
    if(r&&new Set(source).size<2)source=[...source.slice(0,2),...palette]
    if(source.length<3)source.push(...palette)
    phrase=source.slice(0,r?5:3).map(n=>palette.indexOf(n))
 }
 function shell(){
   const btn=(k,s)=>'<button type="button" data-yo="'+k+'" aria-label="'+s+'">'+s+'</button>'
   const ribbon=phrase.map((p,j)=>'<i style="--brass:'+duetSwatch[p]+'"><span>'+note(palette[p])+'</span></i>').join('')
   const keys=palette.map((p,i)=>'<button type="button" aria-label="'+note(p)+'" data-yo="tone-'+i+'" style="--brass:'+duetSwatch[i]+'">'+icon('music',24)+'<span>'+note(p)+'</span><kbd>'+(i+1)+'</kbd></button>').join('')
   player.innerHTML='<section id="yo-duet">'+
    '<header><div><small>'+say('音楽桟橋　／　リリベル','MUSIC PIER　／　LILYBELL')+'</small><b>'+say(round?(book.earned('music')?'きみの旋律を、もう一度。':'鈴の帰り道'):'三つの鈴の約束',round?(book.earned('music')?'Your melody, together':'The way home'):'The promise of three bells')+'</b></div><div class="yo-duet-options">'+
     '<button type="button" data-yo="camera" aria-label="'+say('写真を撮る','Take photo')+'">'+icon('photo',18)+'</button>'+
     '<button type="button" data-yo="close">'+icon('walk',18)+say('散歩に戻る','Back to the walk')+'</button></div></header>'+
     '<footer><div id="yo-motif">'+ribbon+'</div>'+
     '<span role="status" aria-live="polite" id="yo-solo"></span>'+
     '<div id="yo-pads">'+keys+'<button type="button" id="yo-repeat" data-yo="duet-again">'+icon('return',17)+'<span>'+say('お手本','Listen')+'</span></button></div>'+
     '<div id="yo-curtain" hidden>'+btn('duet-next',say('もう一曲','One more song'))+btn('close',say('先へ進む','Continue'))+'</div></footer>'+
    '</section>'
   list=Array.from($('yo-motif').children)
 }
 function countIn(warm=false){
   from=now+(warm?.72:.294)
   step=0;won=-12;lit=false;wrong=-41;right=-41;lastKey=-1;reply=false;earned=false
   call=phrase.map((i,n)=>({i,t:from+.491*n,sent:false,response:false}))
   tune=[];unlocked=false
   show();keyline=''
 }
 function enter(){
   const eye=env.state().camera
   start=eye.position.clone();stop=eye.getWorldDirection(new T.Vector3()).multiplyScalar(4.5).add(start);now=round=0
   makePhrase(round);shell();countIn(true)
 }
 function show(){
    $('yo-pads').hidden=lit
    $('yo-curtain').hidden=!lit
    const playing=now<from+.491*phrase.length
    let text=lit?(earned?say('音が重なった！　合奏の印と6コイン','In harmony! A duet stamp and 6 coins.'):say('息がぴったり！','In perfect time!')):
      now-wrong<1.12?say('もう一度。「'+note(palette[phrase[step]])+'」から。','Try '+note(palette[phrase[step]])+' again.'):
      playing?say('鈴の音を、覚えてね。','Listen to Lily’s bells.'):
      say('きみの番。同じ順に鳴らして。','Your turn. Play the notes in order.')
    range($('yo-solo'),text)
    let cursor=lit?-1:playing?(now>=from?Math.floor((now-from)/.491):-1):step
    let active=lit?-1:playing&&cursor>=0&&((now-from)/.491%1<.68)?phrase[cursor]:now-right<.23?lastKey:-1
    const key=[active,cursor,step,playing,lit].join('|')
    if(key===keyline)return
    keyline=key
    for(let i=0;i<list.length;i++)list[i].dataset.voice=lit||!playing&&i<step?'past':i===cursor?'now':''
    for(let i=0;i<3;i++){
     let p=$('yo-pads').children[i]
     p.setAttribute('aria-disabled',playing?'true':'false');p.classList.toggle('on',active===i)
    }
 }
 function advance(at){
   now=at
   // 90 ms look-ahead keeps the scheduled note against the same onset
   // even on a frame that arrives late.
   for(const e of call)if(!e.sent&&now>=e.t-.091){
    e.sent=true
    if(e.t>now-.34)notes.bell(palette[e.i],max(0,e.t-now),e.response?.78:1.055,e.response?2:1,dx[e.i])
    tune.push(e)
   }
   if(!lit&&now>=from+.491*phrase.length)unlocked=true
   if(lit&&!reply&&now-won>.47){reply=true;cheer()}
   show()
 }
 function strike(k){
   if(k==='duet-again'){if(!lit)countIn();return true}
   if(k==='duet-next'){
    round=round?0:1;makePhrase(round);shell();countIn();return true
   }
   if(!/^tone-[012]$/.test(k))return false
   if(lit||!unlocked)return true
   let i=+k.at(-1)
   lastKey=i;right=now
   notes.bell(palette[i],.009,.951,1,dx[i]);tune.push({i,t:now+.009,sent:true,response:true,live:true})
   if(tune.length>22)tune.shift()
   if(i!==phrase[step]){
     wrong=now;show();return true
   }
   step++;wrong=-41
   if(step===phrase.length){
    won=now;lit=true;earned=book.harmony()
    call=[0,1,2].map((i,n)=>({i,t:now+.417+n*.291,response:true,sent:false}))
    book.action('lily')
   }
   show();return true
 }
 function key(e){
   const k=e.code
   if(!/^(Digit|Numpad)[123]$/.test(k)&&k!=='KeyE')return false
   if(e.repeat)return true
   e.preventDefault()
   if(k==='KeyE'){if(!lit)strike('duet-again')}
   else strike('tone-'+(+k.at(-1)-1))
   return true
 }
 function lens(point,narrow,reduced){
   const v=path.map.find(x=>x.id==='lily').v
   const focus=point(4.923,6.47+v,1.557),w=narrow?1.19:1,angle=.093*S(now*.672)+.38
   const slide=reduced?1:wave(0,.63,now)
   const r=(4.187+.143*S(now*.863))*w
   const eye=point(4.924-r*C(angle),v+6.47-r*S(angle),1.908+.129*C(now*.51))
   return [start.clone().lerp(new T.Vector3(...eye),slide).toArray(),stop.clone().lerp(new T.Vector3(...focus),slide).toArray(),narrow?clamp(2*Math.atan(.359/env.state().camera.aspect)*180/PI,55,93):53]
 }
 function echo(){
   const latest=[91,91,91],hands=[0,0,0]
   // A known note gets a short preparatory stroke. A live keypress is
   // audible immediately, and the visible hand follows it without a jump.
   for(let e of tune){
      const x=now-e.t
      latest[e.i]=min(latest[e.i],Math.max(-.14,x))
      const force=e.live?hump(-.009,.136,.158,.427,x):hump(-.088,.084,.117,.388,x)
      hands[e.i]=max(hands[e.i],force)
   }
   return {keys:latest,hands,smile:lit?hump(0,.27,1.513,2.04,now-won):0,reply:lit,at:now}
 }
 return {enter,advance,strike,key,lens,echo,get status(){return {step,phrase,round,lit,earned,unlocked}}}
}


// The three chimes, ropes and pendants are built on the rim of the stage.
export function bellStage(stand,star){
 const b=new Yard(),a=new Yard(),bg=grp(stand),glints=[]
 const navy=0x1e4361,brass=0xf5bb59
 for(let i=0;i<12;i++){
   const j=i/11*2.677-.747,x=2.115*S(j),z=2.115*C(j),h=1.951+.415*C(j*3)
   b.cyl(0x185878,x,h/2,z,.031,.063,h,8)
   b.cyl(brass,x,h-.15,z,.085,.088,.084,10)
   a.ball(bright[i%3],x,h,z,.095,.122,.095,9)
   glints.push([x,h,z,bright[i%3],1.186])
 }
 for(let i=0;i<2;i++){
   const points=Array.from({length:42},(_,k)=>{
    const j=k/41*2.677-.747
    return [2.11*S(j),1.817+.415*C(j*3)-i*(.073+.23*S(k*PI/41)),2.11*C(j)]
   })
   b.path(i?brass:navy,points,i?.016:.033,52,5)
 }
 for(let i=0;i<3;i++){
   const u=1.976*(i-1),v=.104+.48*(1-abs(i-1))
   b.in(0,0,0,.345,()=>{
    const x=u*.72,z=1.626-abs(u)*.16
    b.cyl(navy,x,1.66,z,.044,.068,3.32,9)
    b.cyl(brass,x,3.203,z,.097,.074,.314,9)
    b.rod(brass,[x,3.346,z],[x*.92,3.377,z-.482],.034,6)
    b.cyl(brass,x*.92,3.247,z-.48,.018,.018,.244,6)
    a.ball(bright[i],x*.92,3.008,z-.48,.239,.216,.239,10)
    b.cyl(brass,x*.92,2.883,z-.48,.207,.223,.062,11)
    b.cyl(navy,x*.92,2.684,z-.48,.013,.013,.343,6)
    b.box(brass,x*.92,2.525,z-.48,.181,.367,.024,.24)
    a.box(bright[i],x*.92,2.528,z-.5,.14,.297,.026,.24)
   })
 }
 for(let i=0;i<2;i++)a.tor(i?0xff8398:brass,0,.016,0,2.145-i*.154,.017,false,56,5)
 draw(bg,b);draw(bg,a,glow());halos(bg,glints,.481)
 const H=[],g=new T.RingGeometry(.972,1,42),sp=glowTex()
 for(let i=0;i<3;i++){
  const m=new T.MeshBasicMaterial({color:bright[i],transparent:true,opacity:.74,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
  const h=grp(stand),o=new T.Mesh(g,m),n=new T.Mesh(g,m)
  h.add(o,n);n.scale.setScalar(.79)
  const halo=new T.Sprite(new T.SpriteMaterial({map:sp,blending:T.AdditiveBlending,transparent:true,depthWrite:false,color:bright[i]}))
  h.add(halo);halo.scale.set(1.74,1.74,1.74)
  H.push({m,o,n,h,halo})
 }
 const q=new T.Vector3()
 const dust=new T.InstancedMesh(new T.OctahedronGeometry(.019,0),new T.MeshBasicMaterial(),78)
 dust.frustumCulled=false;stand.add(dust)
 for(let j=0;j<78;j++)dust.setColorAt(j,new T.Color(bright[j%3]))
 return (ticks,cam)=>{
   stand.updateWorldMatrix(true,true)
   cam.getWorldDirection(q);const target=cam.position
   for(let [i,{h,m,halo}]of H.entries()){
    let elapsed=ticks[i],decay=hump(-.038,.044,.276,1.1,elapsed)
    h.visible=decay>.001
    const idx=i%2===0?1:0
    const p=stand.worldToLocal(star.hands[idx].bell.getWorldPosition(q))
    h.position.copy(p);h.lookAt(target)
    h.scale.setScalar(.185+.637*clamp(elapsed/.917))
    m.opacity=decay*.647;halo.material.opacity=decay*.79
    for(let j=0;j<26;j++){
      const k=clamp((elapsed-j%4*.058)/1.181),a=j*2.399+1.26*k,r=(.341+.643*(j%4))*k
      const scale=decay*(.671+.51*S(2.71*j+3*k))
      pose(dust,j*3+i,p.x+r*C(a),p.y+r*S(a)+.9*k-.55*k*k,p.z+.673*C(4.21*j)*k,a,j+k,0,scale,scale*2.92,scale)
    }
   }
   dust.instanceMatrix.needsUpdate=true
 }
}