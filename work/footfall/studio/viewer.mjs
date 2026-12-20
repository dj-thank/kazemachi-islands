import {firstPerson,walkRoute} from './first-person.mjs'
import {QUAY} from './post-office.mjs'
import {landfall} from './landfall.mjs'
import {harbormaster} from './harbormaster.mjs'
import {company} from './company.mjs'
import {voyage} from './voyage.mjs'
import {tokenPositions} from './harbor.mjs'
import {puzzles} from './puzzles.mjs'
import {daylight} from './daylight.mjs'
import {works} from './workshops.mjs'
import {stories} from './chapters.mjs'
import {activities} from './activities.mjs'
import {wreath} from './townships.mjs'
import {blossomList} from './ensemble.mjs'
import {coach,windowView} from './journey.mjs'
import {shortName,voiceColors} from './places.mjs'
import {RAIL,MARKET,HALL} from './places.mjs'
import {craftBook} from './craft.mjs'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {catalog,library,town,views,solo,animate} from './world.mjs'
import {signs,sounds} from './signals.mjs'
import {fit} from './fit.mjs'
import {districts,themes,flightDistrict,point,localCity,prepare,placeCity,fmt} from './atlas.mjs'
import {cosmos} from './sky.mjs'
import {look,navigator500} from './navigation.mjs'
import {social,read,save} from './social.mjs'
import {glb} from './glb.mjs'
const $=s=>document.getElementById(s),make=s=>document.createElement(s)
const icons=Object.fromEntries(signs.map(d=>[d.id,d.svg])),thumbs=THUMBNAILS
const links={},wav=id=>links[id]??(links[id]=URL.createObjectURL(new Blob([sounds.find(d=>d.id===id).wave()],{type:'audio/wav'})))
let walking=null
const playing=[]
let wind=null,pulseAt=-5,muted=read('muteAll',false)===true
const silent=()=>muted
function play(id,level=.45){
 if(muted)return
 // A long promenade can produce thousands of steps. Reuse the same
 // players, so creation never outruns media teardown in Chromium.
 const src=wav(id)
 let a=playing.length<7?new Audio(src):playing.shift()
 if(!a.paused)a.pause()
 if(a.src!==src)a.src=src
 else if(a.currentTime)a.currentTime=0
 a.volume=level;a.play().catch(()=>{});playing.push(a)
}
function setbutton(id,image,word){$(id).innerHTML=icons[image]+'<span>'+word+'</span>';$(id).title=word;$(id).ariaLabel=word}
function download(body,type,file){let url=URL.createObjectURL(new Blob([body],{type})),a=make('a');a.href=url;a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)}
$('mark').innerHTML=icons.wind
for(let [id,image,title] of [['open','bag','素材図鑑'],['motion','rest','一時停止'],['sound','mute','環境音'],['photo','camera','撮影'],['assist','map','操作']])setbutton(id,image,title)
for(let p of [['atlas','map','世界地図'],['wide','planet','全域'],['nextport','fly','次の島へ'],['chat','chat','チャット']])setbutton(...p)
let badge=make('b');badge.id='countChat';badge.hidden=true;$('chat').append(badge)
const canvas=$('view'),ctx=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true})
if(!ctx){$('bootText').innerHTML='<img src="'+POSTER+'"><p>この環境ではWebGL 2が使えません。3D操作にはハードウェアアクセラレーション対応のブラウザーをご利用ください。</p>'}
if(ctx)start()
function start(){
let renderer=new T.WebGLRenderer({canvas,context:ctx,antialias:true,preserveDrawingBuffer:true}),cam=new T.PerspectiveCamera(40,1,.045,420),scene=new T.Scene()
scene.background=new T.Color(0xfcfeff);scene.fog=new T.Fog(0xf3faff,75,230)
let orbit=new OrbitControls(cam,canvas);orbit.enableDamping=true;orbit.dampingFactor=.13;orbit.minDistance=.18;orbit.maxDistance=202;orbit.zoomToCursor=true;orbit.screenSpacePanning=true
const lib=library(),base=prepare(lib),isolate=new T.Group(),cosmosView=cosmos(),fog=new T.Fog(0xf5fbff,160,1500)
scene.add(cosmosView.root);const illuminate=daylight(scene),landmark=landfall(scene)
const startAt=/^#\d{3}$/.test(location.hash)?+location.hash.slice(1)-1:0
let atPort=!/^#\d{3}$/.test(location.hash)||!districts[startAt],master=null,lastDock=null
let current=districts[startAt]||districts[0],city=placeCity(localCity(lib,base,current),current)
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,metalness:.015})
for(let m of Object.values(lib))m.material=material
city.children.forEach(m=>{m.material=material})
scene.add(city,isolate)
const carriage=coach(cam,scene,lib)
const pulses=voiceColors.map(color=>{
 let m=new T.Mesh(new T.RingGeometry(1,1.095,46),new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,depthWrite:false}))
 m.rotation.x=-Math.PI/2;m.start=-5;m.visible=false;scene.add(m);return m
})
const echoes=voiceColors.map((_,i)=>{
 const m=lib.p_quaver.clone();m.visible=false;scene.add(m);return m
})
function light(seq){
 if(current.id!==HALL){pulseAt=performance.now()/1000;return}
 for(let i of seq){
 let a=(i-2)*.643,m=pulses[i];m.start=performance.now()/1000
 m.position.copy(point(current,[5.65*Math.sin(a),1.996,4-5.65*Math.cos(a)]))
 }
}
let sky=new T.HemisphereLight(0xfffeff,0xc6d6ff,1.99),sun=new T.DirectionalLight(0xfff5e0,1.74),edge=new T.DirectionalLight(0xb8eaff,.68)
sun.position.set(-18,37,22);edge.position.set(19,14,-18);scene.add(sky,sun,edge)
let spot=0,entry,chosen,mode='city',tick=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,pressed=new Set(),open=false,lastView=null
const clock=new T.Clock(),rc=new T.Raycaster(),origin=new T.Vector2()
const ring=new T.Mesh(new T.RingGeometry(1,1.07,72),new T.MeshBasicMaterial({color:0x00c8c9,side:T.DoubleSide,transparent:true,depthWrite:false}))
ring.rotation.x=-Math.PI/2;ring.position.set(25,1.623,8);ring.visible=false;scene.add(ring)
function resize(){
 let W=innerWidth,H=innerHeight
 if(walking?.active){walking.resize();return}
 renderer.setSize(W,H,false);renderer.setPixelRatio(Math.min(devicePixelRatio,1.55));cam.aspect=W/H
 if(atPort){master?.resize();return}
 cam.clearViewOffset()
 // The scoreboard extends to the right. On a portrait stage keep its last
 // beat and the musician at the end of each row inside the same composition.
 const stagePortrait=!open&&mode==='city'&&current.id===HALL&&spot===3&&W/H<.83
 const framingX=stagePortrait?W*.123:0
 let framingY=0
 if(open&&mode==='single'){
 if(W>600)cam.setViewOffset(W,H,Math.min(220,W*.22),0,W,H)
 else cam.setViewOffset(W,H,0,H*.226,W,H)
 }
 if(!open&&mode==='city'&&W<=660&&H>595&&spot<12&&!document.body.classList.contains('clean')){
 const panel=document.body.classList.contains('venue')?$('venue'):$('play50')
 if(!panel.hidden){
 const half=panel.getBoundingClientRect().top
 if(half>170)framingY=Math.max(0,(H-half-134)*.46)
 }
 }
 if(framingX||framingY)cam.setViewOffset(W,H,framingX,framingY,W,H)
 if(lastView)cam.fov=Math.min(stagePortrait?115:100,2*Math.atan(Math.tan(lastView[3]*Math.PI/360)*Math.max(1,(mode==='single'?(open?(W>600?1.84:.985):1):1.24)/cam.aspect))*180/Math.PI)
 cam.updateProjectionMatrix()
}
function frame(v){
 lastView=v;orbit.enabled=true;orbit.enableDamping=false;orbit.update();cam.position.fromArray(v[1]);orbit.target.fromArray(v[2]);orbit.update();orbit.enableDamping=true;resize()
}
addEventListener('resize',resize)
const spots=[...views,['空の旅'],['群島全景']]
spots.forEach(([name],i)=>$('location').add(new Option(name,i)))
function show(index){
 finishJourney()
 $('hint').style.pointerEvents='none';$('hint').onclick=null;crossing=null;spot=(index+spots.length)%spots.length;mode='city';city.visible=true;isolate.visible=false;entry=null;chosen=null;orbit.maxDistance=10800;orbit.minDistance=.2;cam.near=.045;cam.far=15800
 $('location').value=spot;$('number').textContent=String(spot+1).padStart(2,'0')+' / '+views.length
 $('info').replaceChildren();$('save').textContent='この街を保存';switchCity(current,spot);frame(look(current,spot))
}
function move(i){drawer();toggle(false);show(i)}
$('location').onchange=e=>move(+e.target.value)
$('prev').onclick=()=>move(spot-1);$('next').onclick=()=>move(spot+1)
function reset(){if(mode==='single')frame(viewOf(lib[entry.id]));else show(spot)}
$('reset').onclick=reset
function motion(){setbutton('motion',paused?'fly':'rest',paused?'動かす':'一時停止')}
motion();$('motion').onclick=()=>{paused=!paused;motion()}
$('instant').checked=read('instant',false)===true
$('instant').onchange=()=>save('instant',$('instant').checked)
$('leanSky').checked=read('leanSky',false)===true
$('leanSky').onchange=()=>save('leanSky',$('leanSky').checked)
function updateSound(){
 const symbol=muted?'<path d="M15 9l6 6m-6 0l6-6"/>':'<path d="M15 8q4 4 0 8m3-11q7 7 0 14"/>'
 const label=muted?'消音中':'音を消す'
 const b=$('sound')
 b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M3 9v6h4l5 4V5L7 9Z"/>'+symbol+'</svg><span>'+label+'</span>'
 b.ariaLabel=b.title=(muted?'音を戻す':'すべての音を消す')+'（M）'
 b.setAttribute('aria-pressed',String(muted))
 if(muted)for(const a of playing)a.pause()
 if(!atPort&&!muted&&$('windLoop').checked){
 if(!wind){wind=new Audio(wav('wind'));wind.volume=.24;wind.loop=true}
 wind.play().catch(()=>{})
 }else wind?.pause()
}
updateSound()
$('windLoop').onchange=()=>{updateSound();if(muted&&$('windLoop').checked)notify('消音を解除すると風の音が聞こえます')}
$('sound').onclick=()=>{muted=!muted;if(muted)master?.silence();save('muteAll',muted);updateSound();decks.soundChanged();notify(muted?'消音中　演奏は光で楽しめます':'音を戻しました')}
$('assist').onclick=()=>{$('help').hidden=false}
$('exitHelp').onclick=()=>{$('help').hidden=true}
$('photo').onclick=()=>{route.hide();renderStreet();canvas.toBlob(b=>download(b,'image/png',current.name+'_'+(entry?.name||look(current,spot)[0])+'.png'))}
const models=[...catalog,...craftBook,...works,...themes.slice(1).map((t,i)=>({id:'landmark_'+(i+1),name:t[1],category:'地区の目印',make:true}))]
const options=[...models,...signs.map(e=>({...e,category:'アイコン'})),...sounds.map(e=>({...e,category:'音素材'}))]
for(let item of new Set(['すべて',...options.map(d=>d.category)]))$('which').add(new Option(item,item))
function filter(){
 let term=$('search').value.normalize('NFKC').trim().toLowerCase(),category=$('which').value
 $('grid').replaceChildren();let n=0
 for(let d of options){
 if(category!=='すべて'&&category!==d.category||!(d.name+d.id+d.category).toLowerCase().includes(term))continue
 let el=make('button');el.title=d.name;el.dataset.key=d.category+d.id
 if(d.make){let im=make('img');im.src=thumbs[d.id];im.alt='';el.append(im)}else el.innerHTML=d.svg||icons.music
 el.append(document.createTextNode(d.name));el.onclick=()=>select(d);el.classList.toggle('pick',d===entry);$('grid').append(el);n++
 }
 $('count').textContent=n+' 件';if(!n)$('grid').textContent='条件に合う素材がありません。'
}
function toggle(want){
 if(want&&(crossing||tour))show(spot)
 if(want)drawer();open=want;$('panel').hidden=!want;document.body.classList.toggle('panel',want);$('open').classList.toggle('on',want)
 if(want){filter();if(!entry)$('save').textContent='この街を保存'}
 else if(mode==='single'||entry)show(spot)
 resize()
}
function viewOf(m){
 const base=solo(m);if(m.userData.eyes){base[3]=43;base[2][1]+=.079;base[1][1]+=.079}const b=m.geometry.boundingBox,c=b.getCenter(new T.Vector3()),r=m.geometry.boundingSphere.radius
 let top=/^h_(aura|line|wisp|win)/.test(m.name)||['seeds','m_watch','m_terminal','rail','ribbon','meridian','pulse','ray','slip'].includes(m.name)
 if(top)base[1]=c.clone().addScaledVector(new T.Vector3(.14,1,.52).normalize(),r*3.54).toArray()
 return base
}
function select(d){
 entry=d;chosen=null;let info=$('info');info.innerHTML='<b>'+d.name+'</b>　'+d.category
 for(let el of $('grid').children)el.classList.toggle('pick',el.dataset.key===d.category+d.id)
 if(d.make){
 let copy=lib[d.id].clone(),g=copy.geometry
 mode='single';isolate.clear();isolate.add(copy);city.visible=false;isolate.visible=true
 orbit.minDistance=g.boundingSphere.radius*.12;orbit.maxDistance=g.boundingSphere.radius*9;cam.near=Math.min(.035,orbit.minDistance*.02);cam.far=Math.max(450,orbit.maxDistance*2);frame(viewOf(copy))
 $('hint').textContent=d.name+'　／　ドラッグで回転、ホイールで拡大';$('save').textContent='GLBを保存'
 info.innerHTML+='<br>'+g.boundingBox.getSize(new T.Vector3()).toArray().map(n=>n.toFixed(2)).join(' × ')+' m　'+(g.index.count/3).toLocaleString()+' 三角形'
 if(d.category==='住人'){
 let row=make('div')
 for(let [key,label] of [['','そのまま'],['hat','帽子'],['bow','リボン'],['shades','眼鏡']]){
 let b=make('button');b.textContent=label;b.onclick=()=>{
 if(chosen)isolate.remove(chosen);chosen=null
 if(key){chosen=fit(lib,copy,key);isolate.add(chosen)}
 for(let n of row.children)n.classList.toggle('pick',n===b)
 }
 row.append(b)
 }
 info.append(row)
 }
 if(['m_piano','m_drum','m_marimba','m_harp','m_chime'].includes(d.id))play(d.id.slice(2))
 }else{
 if(mode==='single'){show(spot);entry=d;info.innerHTML='<b>'+d.name+'</b>　'+d.category}
 if(d.wave){play(d.id);$('save').textContent='WAVを保存'}else $('save').textContent='SVGを保存'
 }
}
$('search').oninput=filter;$('which').onchange=filter
$('open').onclick=()=>toggle(!open);$('close').onclick=()=>toggle(false);$('back').onclick=()=>move(spot)
$('save').onclick=()=>{
 if(!entry){
 const copy=localCity(lib,base,current);trail.decorate(copy)
 if(current.id===MARKET)wreath(copy,lib,blossomList(chatUI.players()))
 return download(glb(copy,true),'model/gltf-binary','Kazemachi_'+fmt(current.id)+'.glb')
 }
 if(entry.wave)return download(entry.wave(),'audio/wav',entry.id+'.wav')
 if(entry.svg)return download(entry.svg,'image/svg+xml',entry.id+'.svg')
 download(glb(isolate),'model/gltf-binary',entry.id+(chosen?'_'+chosen.name:'')+'.glb')
}
const notes=sounds.slice(0,5)
function hit(i,remote=false){
 if(!remote){chatUI.note(i);decks?.instrument(i)}
 let el=$('notes').children[i];play(notes[i].id);el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),260)
 light([i])
}
notes.forEach((d,i)=>{let b=make('button');b.title=(i+1)+' キー';b.textContent=d.name;b.onclick=()=>hit(i);b.style.setProperty('--note',['#ff5952','#fc8a1a','#00a8a7','#3483df','#8652c7'][i]);$('notes').append(b)})
$('restore').onclick=()=>document.body.classList.remove('clean')
addEventListener('keydown',e=>{
 if(walking?.active||atPort||$('passport').open)return
 if(e.key==='Escape'){drawer();if(crossing||tour)show(spot)}
 if(e.target.matches('input,select')||e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.key.toLowerCase()
 if(k==='escape'){if(!$('help').hidden)$('help').hidden=true;else{toggle(false);$('restore').click()}}
 if(!$('help').hidden||e.repeat)return
 if(k==='g'){enterPort();return}
 if(k==='c'){drawer('social');return}
 if(k==='p'){trail.open();return}
 if(k==='m'){$('sound').click();return}
 if(k==='b'){route?.undo();return}
 if(k==='f'){route?.land();return}
 if(k==='h')document.body.classList.toggle('clean');if(k==='r')reset()
 if(/^[1-5]$/.test(k))hit(+k-1);pressed.add(k)
})
addEventListener('keyup',e=>pressed.delete(e.key.toLowerCase()));addEventListener('blur',()=>pressed.clear())
canvas.addEventListener('pointerdown',e=>{if(!atPort)origin.set(e.clientX,e.clientY)})
canvas.addEventListener('pointerup',e=>{
 if(atPort||e.button!==0||mode!=='city'||origin.distanceTo(new T.Vector2(e.clientX,e.clientY))>4)return
 rc.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),cam)
 if(crossing||tour)return
 let obj=city.visible?rc.intersectObjects(city.children,false).find(h=>h.object.name!=='ground')?.object:null
 if(!obj&&fullSky){
  const next=master.sky.destination(e.clientX,e.clientY,e.pointerType==='touch')
  if(next==='port'){enterPort();master.locate('wide')}
  else if(Number.isInteger(next)){enterPort();master.survey(next)}
  return
 }
 if(!obj){
  const hub=landmark.pick(rc),target=rc.intersectObjects(cosmosView.pickables(),false)[0]
  if(hub&&(!target||hub.distance<target.distance)){enterPort();return}
  if(target)travel(districts[target.object.userData.d],0)
 }
 if(!obj)return
 if(Number.isInteger(obj.userData.site)&&spot!==obj.userData.site+2){move(obj.userData.site+2);return}
 if(trail.interact(obj)||decks.interact(obj))return
 let k=notes.findIndex(q=>'m_'+q.id===obj.name)
 if(k>=0)hit(k)
 else if(obj.userData.category==='住人')play('greet',.28)
 $('hint').textContent=obj.userData.title+'  ／  '+obj.userData.category+'　・　図鑑で見る'
 $('hint').style.cursor='pointer';$('hint').style.pointerEvents='auto'
 $('hint').onclick=()=>{$('search').value='';$('which').value=obj.userData.category;toggle(true);select(models.find(q=>q.id===obj.name))}
})
const port=new T.Group();scene.add(port)
let crossing,atlasView,chatUI,toast,stage,decks,trail,route,tour=null
function finishJourney(){
 tour=null;carriage.set(null);$('tripBanner').hidden=true
 document.body.classList.remove('flying');orbit.enabled=true;crossing=null
}
function excursion(){
 if(tour){move(2);return}
 if(paused){paused=false;motion()}
 move(1)
 tour={begin:tick};orbit.enabled=false;pressed.clear()
 cam.fov=Math.min(90,48*Math.max(1,1.12/cam.aspect));cam.updateProjectionMatrix()
 decks.update();play('depart',.19)
}
function track(){
 const age=tick-tour.begin
 if(age>=24){trail.rail();move(2);play('arrive',.2);notify('上階ホームに戻りました');return}
 const {eye,focus}=windowView(current,tick)
 cam.position.copy(eye);orbit.target.copy(focus)
 $('hint').textContent='内回り ・ あかね　'+Math.ceil(24-age)+' 秒で一周　／　Esc で降りる'
}

function notify(text){$('notice').textContent=text;$('notice').hidden=false;clearTimeout(toast);toast=setTimeout(()=>$('notice').hidden=true,3300)}
function drawer(key=''){
 if(key&&open)toggle(false)
 for(let [pane,btn] of [['social','chat'],['chart','atlas']]){
 let on=pane===key&&$(pane).hidden
 $(pane).hidden=!on;$(btn).classList.toggle('on',on)
 if(on&&pane==='social')chatUI.opened()
 }
 document.body.classList.toggle('drawer',!$('chart').hidden||!$('social').hidden)
 if(atPort)master?.refreshPost()
}
function switchCity(d,k){
 const previous=lastDock
 if(!atPort){lastDock=d.id;urlCode(fmt(d.id))}
 if(current!==d){
 if(previous!==null)route?.record(current,d)
 scene.remove(city);current=d;city=placeCity(localCity(lib,base,d),d);scene.add(city)
 for(let m of pulses){m.start=-5;m.visible=false}
 }
 ring.position.copy(point(d,d.id===RAIL?[-33,.654,8.27]:d.id===MARKET?[0,.25,7]:[25,1.623,8]))
 spot=k
 for(let i=0;i<views.length;i++)$('location').options[i].text=look(d,i)[0]
 $('location').value=spot
 $('number').textContent=fmt(d.id)+' / 500'
 $('hint').textContent=look(d,k)[4];$('hint').style.pointerEvents='none';$('hint').onclick=null
 $('wide').classList.toggle('on',spot===13)
 document.body.dataset.place=fmt(d.id);document.body.dataset.view=String(k)
 chatUI?.move(d,k);decks?.update();trail?.update();atlasView?.stamp()
}
function travel(d,k=0,ride=0,instant=false){
 if(walking?.active)walking.quit()
 if(tour)show(spot)
 drawer();if(open)toggle(false)
 if(!d||crossing?.d===d&&crossing.k===k)return
 if(d!==current&&chatUI.myself.d===RAIL&&chatUI.myself.part)chatUI.setPart(null)
 if(d===current||instant||paused||$('instant').checked||spot===13||mode!=='city'){switchCity(d,k);show(k);if(ride)trail.rail();if(ride)notify(ride+'人で'+shortName[d.id]+'に到着しました');return}
 finishJourney()
 let to=look(d,k),from=cam.position.clone(),dest=new T.Vector3().fromArray(to[1])
 crossing={d,k,ride,from,dest,a:orbit.target.clone(),b:new T.Vector3().fromArray(to[2]),time:0,duration:ride?4.35:1.35+Math.min(2.55,from.distanceTo(dest)/820),h:Math.min(580,from.distanceTo(dest)*.26)}
 orbit.enabled=false;pressed.clear();play('depart',.18)
 document.body.classList.add('flying')
 if(ride){
 carriage.set(d.id);$('notice').hidden=true;$('tripBanner').hidden=false
 $('tripBanner').textContent='特別便　 '+shortName[d.id]+' 行き　・　'+ride+'人で移動中'
 }else notify('✈　'+fmt(d.id)+'　'+d.name+' へ')
}
function flight(dt){
 let f=crossing;if(!f)return
 let t=Math.min(1,(f.time+=dt)/f.duration),mix=t*t*(3-2*t),up=4*mix*(1-mix)*f.h
 cam.position.lerpVectors(f.from,f.dest,mix);cam.position.y+=up
 orbit.target.lerpVectors(f.a,f.b,mix);orbit.target.y+=up*.72
 if(f.ride)carriage.move(t)
 if(t>=.58&&current!==f.d)switchCity(f.d,f.k)
 if(t>=1){show(f.k);play('arrive',.21);if(f.ride)trail.rail();if(f.ride)notify(f.ride+'人で'+shortName[f.d.id]+'に到着しました')}
}
function live(){
 stage.update(mode==='city'&&spot!==13&&city.visible&&!crossing&&!tour,tick,paused)
}
let fullSky=false
function renderStreet(){
 if(fullSky&&mode==='city'&&master?.sky.visible(current))master.sky.paint(scene,cam,tick)
 else renderer.render(scene,cam)
}
function distances(){
 if(!atPort&&!crossing&&!tour&&mode==='city'&&spot!==13)master?.sky.follow(current)
 const continuous=!!(master?.sky.visible(current)&&!$('leanSky').checked&&!(walking?.active&&walking.lite)&&mode==='city'&&spot!==13&&!tour&&!crossing&&cam.position.distanceTo(current.center)<278)
 if(continuous!==fullSky){
  fullSky=continuous
  document.body.classList.toggle('harbourSky',fullSky)
  $('goHarbor').ariaLabel=fullSky?'出発した空へ戻る':'風の大環港へ戻る'
 }
 cosmosView.root.visible=mode==='city'&&!fullSky
 landmark.update(current,tick,cam.position.distanceTo(current.center),mode==='city'&&spot<=12&&!crossing&&!tour&&!fullSky)
 if(mode==='single'){illuminate(cam,current,fog,0);scene.fog=null;return}
 const r=cam.position.distanceTo(current.center),w=spot===13?1:T.MathUtils.smoothstep(r,340,5500)
 cam.near=r>900?2:r>180?.44:.048;cam.far=15800;cam.updateProjectionMatrix()
 scene.fog=fog;fog.near=160+w*6900;fog.far=1610+w*12000+Math.min(5400,r*.86)
 city.visible=r<342
 illuminate(cam,current,fog,fullSky?0:1-T.MathUtils.smoothstep(r,110,248))
 if(current.id<50&&spot<12&&r<240){
 const k=1-T.MathUtils.smoothstep(r,110,240)
 fog.near=T.MathUtils.lerp(fog.near,Math.max(41,r+13),k)
 fog.far=T.MathUtils.lerp(fog.far,367+Math.max(0,r-45),k)
 }
 if(!fullSky)cosmosView.update(tick,cam.position,fog.far,city.visible?current.id:-1,spot===13)
}
const residents=catalog.filter(d=>d.category==='住人')
chatUI=social({districts,fmt,thumbs,residents,travel,voice:()=>walking?.radioSound(),meet:p=>walking?.meet(p.d===QUAY?-1:p.d),receiveNote:i=>hit(i,true),notify,initial:current.id,parked:atPort,
 toPlace:(n,k)=>{
  if(n===QUAY){if(!atPort)enterPort();master?.plaza();return}
  if(atPort){master?.exit(n);if(k>0&&k<12)show(k)}
 },
 refreshVisitor:()=>master?.refreshPost(),
 changed:resetParty=>{if(atPort){master?.refreshPost();return}decks?.update();if(resetParty===true)trail?.separate();else trail?.update();stage?.sync()},departed:(id,size)=>travel(districts[id],0,size)})
decks=activities({silent,social:chatUI,travel:id=>travel(districts[id],0),move,notify,play,hit,light,
 setFlowers:colors=>{if(current.id===MARKET)wreath(city,lib,colors)},excursion,riding:()=>!!tour,measure:beat=>trail?.measure(beat),
 refreshMap:()=>{if(!$('chart').hidden)atlasView?.refresh()}})
trail=puzzles({flash:i=>{
 const mark=tokenPositions(current.id)[i]
 if(!mark)return
 let m=pulses[i%4];m.position.copy(point(current,[mark[0],mark[1]+.71,mark[2]]));m.start=performance.now()/1000
 },social:chatUI,where:()=>current,sceneOf:()=>city,lib,play,notify,download,districts,thumbs,go:id=>travel(districts[id],0)})
atlasView=navigator500({travel,atPort:()=>atPort,busy:decks.busy,where:()=>current,open:drawer,goWide:()=>move(spot===13?0:13)})
function urlCode(code){
 const key='#'+code
 if(location.hash===key)return
 try{history.replaceState(null,'',key)}catch{}
}
function arrive(n,atlas=false){
 atPort=false;document.body.classList.remove('atPort')
 const d=districts[Number.isInteger(n)?n:current.id]||districts[0]
 const k=atlas?13:d.id<50?0:12
 if(d!==current)switchCity(d,k)
 show(k);chatUI.land();updateSound()
 // The first city frame is visible even if we arrived inside a pointer event.
 cam.updateMatrixWorld();distances();route.update();live();renderStreet()
}
function ensureMaster(){
 if(!master)master=harbormaster({canvas,renderer,lib,base,clock:()=>tick,download,arrive,social:chatUI,drawer,avatar:()=>chatUI.myself.avatar,hasStamp:trail.hasStamp,instant:()=>paused||$('instant').checked})
 return master
}
function enterPort(){
 const viewpoint=/^#port[/-]([a-z0-9]+)$/.exec(location.hash)?.[1]
 if(master&&atPort){master.locate(viewpoint||'wide');return}
 trail.close();drawer()
 if(open)toggle(false)
 finishJourney();pressed.clear();route.hide()
 $('help').hidden=true;$('notice').hidden=true
 document.body.classList.remove('clean')
 atPort=true;document.body.classList.add('atPort');orbit.enabled=false
 for(const sound of playing)sound.pause()
 wind?.pause();chatUI.park()
 resize()
 ensureMaster().enter(lastDock)
 if(viewpoint)master.locate(viewpoint)
 if(location.hash&&!viewpoint)urlCode('port')
}
$('goHarbor').onclick=enterPort
$('goHarbor').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();enterPort()}}
addEventListener('hashchange',()=>{
 const incoming=location.hash,feet=walkRoute(incoming)
 if(feet){walking.go(...feet);return}
 if(walking.active){walking.quit();urlCode(incoming.slice(1))}
 const code=incoming.slice(1)
 if(!code||code==='port'||/^port[/-][a-z0-9]+$/.test(code)){enterPort();return}
 if(!/^\d{3}$/.test(code)||!districts[+code-1])return
 trail.close()
 if(atPort){master.exit(+code-1);return}
 travel(districts[+code-1])
})
$('chat').onclick=()=>drawer('social');$('closeChat').onclick=()=>walking?.talking?walking.closeRadio():drawer()

stage=company({parent:port,cam,lib,social:chatUI,where:()=>current,sceneOf:()=>city,board:()=>trail.board()})
route=voyage({scene,cam,me:chatUI.myself,where:()=>current,here:()=>spot,next:()=>trail.next(),move,go:travel,clear:()=>show(spot),
 skip:()=>{if(crossing)flight(crossing.duration+1)},
 visibility:()=>({flight:!!crossing,riding:!!tour,active:mode==='city'})})
let savedCamera=null,priorStamp=0
function walkAvailable(){
 if($('passport').open||!$('social').hidden||!$('chart').hidden||!$('help').hidden||open||crossing||tour)return null
 return atPort?master?.walkEntry():mode==='city'?{id:current.id}:null
}
function prepareWalk(id){
 trail.close();drawer();if(open)toggle(false);$('notice').hidden=true;$('help').hidden=true
 document.body.classList.remove('clean')
 if(id<0){
  if(!atPort)enterPort()
  master.walking(true)
  return {}
 }
 if(atPort)master.exit(id)
 else if(current.id!==id||mode!=='city'||spot===13||tour||crossing)travel(districts[id],0,0,true)
 pressed.clear();orbit.enabled=false;savedCamera=cam.clone()
 route.hide()
 return {d:current,city}
}
function finishWalk(id){
 if(id<0){master.walking(false);urlCode('port')}
 else{
  cam.copy(savedCamera,false);savedCamera=null;orbit.enabled=true;pressed.clear()
  cam.updateMatrixWorld();urlCode(fmt(current.id))
 }
 resize()
 if(!atPort){distances();route.update();live()}
}
function footAction(act,done){
 const obj=act.obj,u=obj?.userData
 if(!u)return
 if(Number.isInteger(u.note)){hit(u.note);return act.label.replace(/を鳴らす$/,'')}
 if(u.action==='pick'){
  chatUI.setPart({flower:u.flower});decks.update()
  if(!muted)play('discover',.23)
  return '門の花輪に飾りました。噴水の先の門へ歩いてみよう'
 }
 if(u.action==='wreath'){
  done();move(5);decks.focus();return
 }
 if(u.action==='platform'){done();decks.interact(obj);return}
 if(Number.isInteger(u.control)&&trail.interact(obj)){
  const stamp=trail.hasStamp(current.id)
  return stamp?'旅券に印がつきました':'仕掛けを動かしました。V で盤面へ'
 }
}
walking=firstPerson({
 canvas,renderer,field:()=>ensureMaster().field(),available:walkAvailable,prepare:prepareWalk,restore:finishWalk,action:footAction,
 chat:mode=>{
  if(mode==='plaza'){if(atPort)master.plaza();return}
  if(mode==='open'){
   if(atPort)chatUI.dock()
   if($('social').hidden)drawer('social')
  }else{
   chatUI.stopReading();drawer();if(atPort)chatUI.undock();$('notice').hidden=true
  }
 },
 stepSound:(run,amount=1)=>{
  const now=performance.now()
  if(now-priorStamp>190){play('step',(run?.154:.115)*amount);priorStamp=now}
 },
 light:change=>master?.timeOfDay(change)??0,
 audio:value=>{
  if(value!==muted){muted=value;if(muted)master?.silence();save('muteAll',muted);updateSound();decks.soundChanged()}
 },
 photo:name=>canvas.toBlob(b=>{if(b)download(b,'image/png','風待ち群島_'+name+'_一人称.png')},'image/png'),
 route:(id,key)=>urlCode('fps/'+(id<0?key:fmt(id)+(['lookout','station','street','band'].includes(key)?'/'+key:'')))
})
function loop(){
 let delta=clock.getDelta(),dt=Math.min(.1,delta)
 if(walking.active){
  walking.tick(delta)
  if(!walking.active)return
  if(!atPort&&!paused)tick+=dt
  master.frame(delta,walking.camera,walking.options)
  return
 }
 if(atPort){master.frame(delta);return}
 if(!paused&&mode==='city'){tick+=tour?Math.min(1,delta):dt;animate(city,tick)}
 let t=performance.now()/1000-pulseAt;ring.visible=t<1.2&&mode==='city'&&spot!==13&&city.visible;if(ring.visible){ring.scale.setScalar(1+t*3.42);ring.material.opacity=1-t/1.2}
 for(let [i,m] of pulses.entries()){
 const age=performance.now()/1000-m.start
 m.visible=age<.52&&mode==='city'&&spot!==13&&city.visible
 if(m.visible){m.scale.setScalar(current.scale*(1.28+age*2.48));m.material.opacity=.93-age*1.75}
 const q=echoes[i]
 q.visible=age<.92&&mode==='city'&&spot!==13&&city.visible&&current.id===HALL
 if(q.visible){
 q.position.copy(m.position);q.position.y+=current.scale*(2.23+age*3.36)
 q.position.x+=Math.sin(i+age*6)*.25
 q.quaternion.copy(cam.quaternion);q.rotateZ(.18*Math.sin(i*2+age*7))
 q.scale.setScalar(current.scale*.53*Math.sin(age/.92*Math.PI)**.65)
 }
 }
 if(tour)track()
 flight(Math.min(.5,delta))
 if(!crossing&&!tour&&pressed.size&&mode==='city'&&$('help').hidden){
 const h=k=>Number(pressed.has(k)),v=new T.Vector3(h('d')-h('a'),0,h('s')-h('w')).applyQuaternion(cam.quaternion)
 v.y+=h('e')-h('q');v.normalize().multiplyScalar(dt*(pressed.has('shift')?110:12));cam.position.add(v);orbit.target.add(v)
 if(v.lengthSq()>0){let near=flightDistrict(current,cam.position);if(near!==current){switchCity(near,0);notify(near.name+' に入りました')}}
 }
 orbit.update();distances();cam.updateMatrixWorld();route.update();live();renderStreet()
}
const reposition=new ResizeObserver(()=>{if(!crossing&&!tour)resize()})
 for(let node of [$('play50'),$('venue')])reposition.observe(node)
 const feet=walkRoute(location.hash)
 if(atPort)enterPort();else show(current.id<50?0:12)
 if(feet)walking.go(...feet)
 loop();$('boot').hidden=true;renderer.setAnimationLoop(loop)
}
