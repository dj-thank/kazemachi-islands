import {flightMap} from './flight-map.mjs'
import {games,topic} from './sky-games.mjs'
import {read,save} from './social.mjs'
import {districts,fmt} from './atlas.mjs'
import {shortName} from './places.mjs'
import {stopsOnFoot} from './footpaths.mjs'
const $=id=>document.getElementById(id)
const shapes={
 sun:'M16.6 12A4.6 4.6 0 1 1 7.4 12A4.6 4.6 0 1 1 16.6 12 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.6 1.6m10.8 10.8L19 19M5 19l1.6-1.6M17.4 6.6 19 5',
 moon:'M21 14.1A9.5 9.5 0 0 1 9.9 3 9.6 9.6 0 1 0 21 14.1Z',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',
 map:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16',
 exit:'M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M9 12h12m-5-5 5 5-5 5',
 x:'M6 6l12 12M18 6 6 18',jump:'M12 17V3m-6 6 6-6 6 6M5 20h14',
 left:'M20 12H4m6-6-6 6 6 6',reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
 photo:'M8 6l2-3h4l2 3h4q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 talk:'M5 4h14q2 0 2 2v10q0 2-2 2h-9l-5 4v-4q-2 0-2-2V6q0-2 2-2ZM8 9h8m-8 4h5',
 market:'M3 9 5 3h14l2 6M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 13v7h14v-7M9 20v-5h5v5M9 9l1-6m5 6-1-6',
 bridge:'M2 15h20M5 4v16M19 4v16M2 11l3-5q7 14 14 0l3 5M9 12v3m6-3v3',
 trains:'M6 17q-2 0-2-3V6q0-3 3-3h10q3 0 3 3v8q0 3-3 3ZM4 11h16m-8-8v8M8 14h.1m7.9 0h.1M8 17l-4 4m12-4 4 4M7 20h10',
 terrace:'M4 16a4 4 0 0 1 2-7 6 6 0 0 1 11.6-1.1A4.1 4.1 0 0 1 20 16M2 20h20M6 16h12'
}
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+shapes[name]+'"/></svg>'
const bool=(k,def)=>read('walk.'+k,def)===true
export function footMenu({wake,wait,change,fly,pin,quit,chat,photo,reset,resize,info}){
 const panel=$('footMenu'),search=$('footSearch')
 const chart=flightMap({info,mark(stop){close(true);pin(stop)},depart(id){close(true);if(id!=null)fly(id)}})
 for(const b of $('walking').querySelectorAll('button[data-sym]'))b.insertAdjacentHTML('afterbegin',icon(b.dataset.sym))
 const prefs={sense:1,fov:73,map:bool('map',true),rate:bool('rate',true),bob:bool('bob',false),lite:bool('lite',false)}
 const writable=(key,value)=>{prefs[key]=value;save('walk.'+key,value)}
 for(const [id,prop,out,unit,scale,fallback] of [['footFov','fov','fovOut','°',1,73],['footSense','sense','senseOut','%',100,1]]){
  const b=$(id),raw=read('walk.'+prop,fallback)
  b.value=String((typeof raw==='number'&&Number.isFinite(raw)?raw:fallback)*scale)
  prefs[prop]=Number(b.value)/scale
  $(out).value=b.value+unit
  b.oninput=()=>{writable(prop,Number(b.value)/scale);$(out).value=b.value+unit;if(prop==='fov')resize()}
 }
 const sync=()=>{
  $('footMapBox').hidden=!prefs.map;$('footRate').hidden=!prefs.rate
 }
 for(const [id,key] of [['footShowMap','map'],['footShowFps','rate'],['footLite','lite'],['footBob','bob']]){
  const box=$(id)
  box.checked=prefs[key]
  box.onchange=()=>{writable(key,box.checked);sync();if(key==='lite')resize()}
 }
 sync()
 let place='',selected=-1
 for(const stop of stopsOnFoot){
  const b=document.createElement('button')
  b.dataset.stopKey=stop.key;b.innerHTML=icon(stop.key)+'<span><b>'+stop.name+'</b><small>'+stop.note+'</small></span>'
  b.onclick=()=>switchTo(-1,stop.key)
  $('footSpots').append(b)
 }
 const favorites=[2,1,5,0,7,8]
 const order=[...favorites,...districts.map(d=>d.id).filter(n=>!favorites.includes(n))]
 const all=$('footPlaces')
 const results=order.map(i=>{
  const d=districts[i],number=fmt(i),name=shortName[i]||d.name
  const b=document.createElement('button')
  const game=games[topic(i)][0]
  b.dataset.destination=number;b.innerHTML='<i>'+number+'</i><b></b><small>'+game+'</small>'
  b.title=name+'　·　'+game+(i<50?'　·　旅券の街':'')
  b.querySelector('b').textContent=name
  b.style.setProperty('--tint','#'+d.accent.toString(16).padStart(6,'0')+'23')
  b.onclick=()=>switchTo(i)
  return {b,id:i,number,term:(name+d.name+game).normalize('NFKC').toLowerCase()}
 })
 function filter(){
  const q=search.value.normalize('NFKC').trim().toLowerCase()
  const digits=/^\d{1,3}$/.test(q)
  const book=info().book
  const pool=results.filter(item=>!q||(digits?item.number.includes(q):item.term.includes(q)))
  if(digits)pool.sort((a,b)=>Number(b.id===Number(q)-1)-Number(a.id===Number(q)-1)||a.id-b.id)
  $('footCount').textContent=pool.length+'地区'
  const items=document.createDocumentFragment()
  for(const {b,id}of pool){
   b.setAttribute('aria-current',String(id===selected))
   b.toggleAttribute('data-done',!!book.games[id]);items.append(b)
  }
  all.replaceChildren(items);all.scrollTop=0
  if(!pool.length){const em=document.createElement('p');em.textContent='001〜500の番号、地名、遊びの名前を入力してください。';all.append(em)}
 }
 search.oninput=filter
 search.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();all.querySelector('button')?.click()}}
 function tab(page){
  const map=page==='chart',settings=page===true
  $('footTripsBody').hidden=map||settings;$('footPrefsBody').hidden=!settings;$('footChartBody').hidden=!map
  $('footTrips').setAttribute('aria-pressed',String(!map&&!settings))
  $('footPrefs').setAttribute('aria-pressed',String(settings));$('footChart').setAttribute('aria-pressed',String(map))
  $('footTitle').textContent=map?'ひとつの空の航路図':settings?'歩き方と見え方':'どこまで飛ぼう？'
  panel.toggleAttribute('data-chart',map);panel.scrollTop=0
  if(map)chart.start()
 }
 function open(settings=false){
  if(panel.open)return
  wait()
  for(const b of $('footSpots').children)b.setAttribute('aria-current',String(selected<0&&b.dataset.stopKey===place))
  search.value='';filter();tab(settings);panel.showModal();panel.scrollTop=0
  if(settings==='chart')chart.draw()
 }
 function close(again=false){
  if(!panel.open)return
  panel.close();if(again)wake()
 }
 function switchTo(id,key){close();if($('directHop').checked)change(id,key);else fly(id,key)}
 $('footTrips').onclick=()=>tab(false);$('footPrefs').onclick=()=>tab(true)
 $('footOpen').onclick=()=>open()
 $('footChart').onclick=()=>tab('chart')
 $('footMapBox').onclick=()=>open('chart')
 $('footClose').onclick=()=>close(true)
 $('footResume').onclick=()=>close(true)
 $('footLeave').onclick=()=>{close();quit()}
 $('footChat').onclick=()=>{close();chat()}
 $('footPhoto').onclick=()=>{close(true);photo()}
 $('footRespawn').onclick=()=>{close(true);reset()}
 panel.addEventListener('cancel',e=>{e.preventDefault();close(true)})
 panel.addEventListener('click',e=>{
  if(e.target!==panel)return
  const b=panel.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close(true)
 })
 return {prefs,open,close,chart,tick(time){if(panel.open&&panel.hasAttribute('data-chart'))chart.tick(time)},get visible(){return panel.open},
  set(id,key){place=key;selected=id;$('footBack').hidden=id<0;$('footLight').hidden=false},
  light(index){
   const button=$('footLight')
   button.innerHTML=icon(index===2?'moon':'sun')
   button.title=['昼','夕焼け','夜'][index]+'の空　時間帯を切り替える（T）'
   button.style.color=['#ae6208','#e46223','#484d9f'][index]
  }}
}
