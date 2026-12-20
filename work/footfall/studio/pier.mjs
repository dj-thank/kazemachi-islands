import {districts,themes,fmt} from './atlas.mjs'
import {stories,areas} from './chapters.mjs'
import {stops} from './skyport.mjs'
import {read} from './social.mjs'
const $=s=>document.getElementById(s),q=s=>document.querySelectorAll('#skyPort '+s)
const strokes={
 talk:'M20.5 16a3 3 0 0 1-3 3H10l-5.5 3 1-4H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h12.5a3 3 0 0 1 3 3ZM6.5 9h10M6.5 13h6',
 translate:'M2 5h12M8 2v3M5 8c1.4 3.1 3.1 5 6.3 6.7M12 5c-1.2 5.7-4.6 9-9.1 11M12 21l4.6-12L22 21m-8.5-3.5h6.7',
 wings:'M1.6 6.6 9 9.3l3-6.4 3 6.4 7.4-2.7-2 6.3-6 2.3L12 21l-2.4-5.8-6-2.3ZM4 10l5.8 2.1M20 10l-5.8 2.1M12 8v7',
 closer:'M12 21V4M5 11l7-7 7 7',away:'M12 3v17M5 13l7 7 7-7',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.6 1.6M17.4 17.4 19 19M5 19l1.6-1.6M17.4 6.6 19 5M17.2 12a5.2 5.2 0 1 1-10.4 0 5.2 5.2 0 1 1 10.4 0Z',
 dusk:'M2 15h20M5.6 15a6.4 6.4 0 1 1 12.8 0M12 2v3M3.5 6.3l2 2M18.5 8.3l2-2M5 18h14M9 21h6',
 moon:'M20.7 14.3A9 9 0 0 1 9.8 3.1a9.1 9.1 0 1 0 10.9 11.2ZM17.6 2.7v6m-3-3h6',
 glide:'M2.5 11 21.6 3 16 21l-5.4-6-4 3.6.3-5.3ZM6.9 13.3 21 3.7 10.6 15',
 quiet:'M2 9h4l6-5v16l-6-5H2ZM16 10l5 5m-5 0 5-5',
 soundOn:'M2 9h4l6-5v16l-6-5H2ZM16 8q4 4 0 8M19 5q7 7 0 14',
 pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8Z',
 photo:'M3 8a2 2 0 0 1 2-2h3l1.4-2h5.2L16 6h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 focus:'M3 9V4h5M16 4h5v5M3 15v5h5m8 0h5v-5M9 12h6',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9.6 9a2.55 2.55 0 1 1 3.6 2.5c-.92.45-1.2.98-1.2 2M12 16.6v.1',
 wide:'M18 11a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM6.2 11.5C-5 17 7.9 19 17.9 14S20 6 17.1 7.9M12 2v1M12 20v2',
 gallery:'M2 8.6 12 4l10 4.6L12 13ZM2 12l10 4.5L22 12M2 16l10 4.5L22 16',
 person:'M15 5.5a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 1 1 4.4 0ZM6 12.4l1.2-3.2 4.4-.8 3 3.5 3.7.8M11.6 8.6 10 14l4 2.5 1 4.5M10 14l-2 4.2-3.6 2.4',
 up:'m6 11 6-6 6 6m-6-5v14M3 7V3h4m10 0h4v4',
 gate:'M3 20v-8a9 9 0 0 1 18 0v8M7 20v-8a5 5 0 0 1 10 0v8M12 20v-8m-2.3 2.3L12 12l2.3 2.3',
 arrow:'M4 12h16m-6-6 6 6-6 6',left:'M4 12h16m-10-6-6 6 6 6',
 x:'M5 5l14 14M5 19 19 5',more:'M4.8 12h.1M12 12h.1m7 0h.1',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18m-9-9c5 4.5 5 13.5 0 18-5-4.5-5-13.5 0-18Z'
}
export function ink(id){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(id==='more'?3.4:id==='pause'?2.7:1.8)+'"><path d="'+strokes[id]+'"/></svg>'
}
const viewList=[[0,'港の全景','wide'],[1,'七帆の大風車','up'],[17,'帰港の灯','sun'],[18,'帆の展望台','glide'],[2,'空中回廊','gallery'],[8,'市場を歩く','person'],[10,'橋から見上げる','up'],[13,'列車のそば','gallery'],[3,'風門を見上げる','gate'],[4,'風門の入り口','gate'],[11,'柱廊の足元','person'],[5,'機関の下','gate'],[15,'振り子の下','up'],[16,'機関の全長','gallery'],[6,'真上の空','globe'],[7,'港の裏側','wide']]
const normalize=str=>str.normalize('NFKC').trim().toLowerCase()
const entries=districts.map(d=>{
 const s=stories[d.id]
 const secondary=s?areas[s.area]+'　'+s.goal:themes[d.kind][0]+'　'+themes[d.kind][1]
 return {d,s,secondary,key:normalize(fmt(d.id)+' '+d.name+' '+secondary+' '+(s?.landmark||''))}
})
function node(tag,text,css){
 const n=document.createElement(tag);if(text!=null)n.textContent=text;if(css)n.className=css;return n
}
export function pier({go,visit,atlas,stamps,preview,preferSky}){
 $('sevenSails').innerHTML=Array.from({length:7},(_,i)=>'<path d="M24 20Q22 8 35 7Q30 14 28 21Z" fill="'+['#008d96','#05b8aa','#0ba0b2','#146488','#12668f','#008e95','#00b7ad'][i]+'" transform="rotate('+i*360/7+' 24 24)"/>').join('')
 for(const e of q('[data-ink]')){
  if(!e.textContent&&e.title)e.setAttribute('aria-label',e.title)
  e.insertAdjacentHTML('afterbegin',ink(e.dataset.ink))
 }
 const modal=$('pierDialog'),search=$('portSearch'),list=$('harborResults')
 let filter='fifty',results=[],recent=null,progress=null
 const close=()=>{if(modal.open)modal.close()}
 function open(which,name){
  for(const id of ['pierList','pierPlaces','pierGuide'])$(id).hidden=which!==id
  $('pierTitle').textContent=name
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
 }
 function readProgress(){
  const set=k=>{const v=read(k,[]);return new Set(Array.isArray(v)?v:[])}
  progress={fav:set('favs'),seen:set('seen'),won:stamps()}
 }
 function refresh(){
  const query=normalize(search.value)
  const {fav,seen,won}=progress
  // A code is a global destination even when the list is showing 50 names.
  const code=/^\d{1,3}$/.test(query)?Number(query)-1:-1
  if(filter==='fifty'&&(code>=50||query&&!entries.slice(0,50).some(e=>e.key.includes(query))&&entries.some(e=>e.key.includes(query))))filter='world'
  for(let e of q('[data-area]'))e.setAttribute('aria-current',String(e.dataset.area===filter))
  results=entries.filter(({d,s,key})=>(filter==='world'||filter==='fifty'&&!!s||filter==='unearned'&&!!s&&!won.has(d.id)||filter==='seen'&&seen.has(d.id)||filter==='fav'&&fav.has(d.id))&&(d.id===code||key.includes(query)))
  results.sort((a,b)=>+(b.d.id===code)-+(a.d.id===code))
  const fragment=document.createDocumentFragment()
  for(const {s,d,secondary} of results){
   const b=node('button',null,'townEntry');b.dataset.skyCity=d.id;b.setAttribute('aria-label',fmt(d.id)+' '+d.name+($('approachMode').getAttribute('aria-pressed')==='true'?' の上空へ':' へ'))
   if(s&&POSTCARDS[d.id]){
    const img=node('img');img.loading='lazy';img.alt='';img.width=65;img.height=48;img.src=POSTCARDS[d.id];b.append(img)
   }else b.append(node('span',fmt(d.id),'cityBadge'))
   const field=node('div'),name=node('strong')
   if(s)name.append(node('b',fmt(d.id)))
   name.append(document.createTextNode(d.name))
   field.append(name,node('em',secondary))
   const info=(fav.has(d.id)?'★ ':'')+(won.has(d.id)?'印':seen.has(d.id)?'✓':'›')
   b.append(field,node('span',info))
   fragment.append(b)
  }
  if(!results.length)fragment.append(node('p',query?'該当する街がありません。地区番号でも探せます。':filter==='unearned'?'50の街、すべてに灯がともりました。':filter==='fav'?'街の星印を押すと、ここに表示されます。':'はじめの街を「50の街」から選びましょう。'))
  list.replaceChildren(fragment);list.scrollTop=0
  $('portHits').textContent=results.length+' 地区'
  $('sealSummary').textContent='旅券の印　'+won.size+' / 50'
  $('nextStamp').textContent=won.size===50?'帰港の灯を見る':'残り'+(50-won.size)+'の街'
  $('nextStamp').setAttribute('aria-pressed',String(filter==='unearned'))
  $('nextStamp').title=won.size===50?'大風車の50の灯を見る':filter==='unearned'?'50の街に戻す':'印を集めていない街に絞る'
 }
 const approach=$('approachMode')
 function decide(on){
  approach.setAttribute('aria-pressed',String(on))
  approach.textContent=on?'✓ 上空から見る':'上空から見る'
  approach.title=on?'上空の視点をやめ、選んだ街へ直接降りる':'選んだ街を上空から見る'
  for(const b of list.children)if(b.dataset.skyCity)b.setAttribute('aria-label',fmt(+b.dataset.skyCity)+' '+districts[+b.dataset.skyCity].name+(on?' の上空へ':' へ'))
 }
 approach.onclick=()=>decide(approach.getAttribute('aria-pressed')!=='true')
 const choose=id=>{close();if(approach.getAttribute('aria-pressed')==='true')preview(id);else go(id)}
 list.onclick=e=>{const b=e.target.closest('[data-sky-city]');if(b)choose(+b.dataset.skyCity)}
 search.oninput=refresh
 search.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&results[0]){e.preventDefault();choose(results[0].d.id)}}
 for(const b of q('[data-area]'))b.onclick=()=>{filter=b.dataset.area;search.value='';refresh()}
 $('chooseTown').onclick=()=>{
  readProgress();search.value='';filter=preferSky()?'world':'fifty';decide(preferSky());refresh()
  open('pierList','行き先を選ぶ')
  list.scrollTop=0;if(innerWidth>740)search.focus({preventScroll:true})
 }
 $('nextStamp').onclick=()=>{if(progress.won.size===50){close();visit(17);return}filter=filter==='unearned'?'fifty':'unearned';search.value='';refresh()}
 $('skyAtlas').onclick=()=>{close();atlas()}
 $('portOther').onclick=()=>open('pierPlaces','港の見どころ')
 $('portHelp').onclick=()=>open('pierGuide','大環港の歩き方')
 $('closePier').onclick=close
 modal.addEventListener('click',e=>{
  if(e.target!==modal)return
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 })
 for(const [id,title,mark] of viewList){
  const b=node('button');b.dataset.stop=id;b.innerHTML=ink(mark)
  const thumbnail=PORT_ALBUM[0][id]
  if(thumbnail){const img=node('img');img.alt='';img.src=thumbnail;img.loading='lazy';b.prepend(img)}
  b.append(node('span',title));$('pierPlaces').append(b)
 }
 for(const b of q('[data-stop]'))b.onclick=()=>{close();visit(+b.dataset.stop)}
 $('recentCity').onclick=()=>{if(recent!=null)go(recent)}
 addEventListener('storage',()=>{if(modal.open&&!$('pierList').hidden){readProgress();refresh()}})
 return {
  close,opened:()=>modal.open,
  album(light){
   for(const btn of q('#pierPlaces [data-stop]')){
    const src=PORT_ALBUM[light]?.[btn.dataset.stop]
    const img=btn.querySelector('img')
    if(img&&src&&img.getAttribute('src')!==src)img.src=src
   }
  },
  reset(id){
   recent=id;$('recentCity').hidden=id==null
   if(id!=null)$('recentCity').textContent='↶  '+fmt(id)+' '+districts[id].name+'へ'
  },
  view(id,tour){
   for(const b of q('[data-stop]'))b.setAttribute('aria-current',String(id===+b.dataset.stop))
   $('portTunnel').setAttribute('aria-current',String(tour))
   $('sectorName').textContent=tour?'風の大門':id===0?'中央空域':id===8?'第二回廊':id===-1?'自由飛行':stops[id]?.[0]||'中央空域'
   const small=innerWidth<=570
   $('portHint').textContent=tour?'風門を抜けて、反対側へ':id===8?'ドラッグで見回す':small?'島をタップして街へ\nピンチで近づく':matchMedia('(pointer:coarse)').matches?'島をタップして街へ　·　ドラッグで回転　·　ピンチで接近':'島を選ぶと街へ　·　ドラッグで回転　·　ホイールで接近'
  }
 }
}