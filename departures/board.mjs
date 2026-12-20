import {skyprint,weatherName} from '../work/voyager/bloomnight/tide/skyprint.mjs'
import {clockAt,weatherAt,eventAt} from '../work/voyager/bloomnight/almanac/core.mjs'
import {voyageAt} from '../work/voyager/bloomnight/tide/voyage.mjs'
const stops=KZ_STOPS,el=id=>document.getElementById(id)
const fill=(id,val)=>{if(el(id).textContent!==val)el(id).textContent=val}
const pad=(n,len=2)=>String(n).padStart(len,'0'),code=i=>pad(i,3)
const norm=s=>String(s).normalize('NFKC').trim().toLowerCase()
const all=stops.map((_,i)=>i),per=6
const keywords=stops.map((row,i)=>norm([code(i),...row.slice(0,4)].join(' ')))
let rows=all,page=0,station=23,scene='',detail=''
function tick(){
 const now=Date.now(),c=clockAt(now),f=voyageAt(now),w=weatherAt(f.town,now)
 const comp=c.phase+'-'+f.town+'-'+w.type
 if(comp!==scene){
  scene=comp
  el('sky').innerHTML=skyprint(c,f.town,w)
  el('sky').querySelector('svg').setAttribute('preserveAspectRatio','xMaxYMid slice')
  fill('berth','停泊中　'+code(f.town)+' '+stops[f.town][0])
 }
 const left=Math.ceil((f.until-now)/1000)
 fill('clock',pad(Math.floor(c.minute/60))+':'+pad(c.minute%60))
 fill('phase','群島時刻　'+c.phaseLabel.ja)
 fill('sails',pad(Math.floor(left/60))+':'+pad(left%60)+' 後に '+stops[f.next][0]+'へ')
 const e=eventAt(station,now),weather=weatherAt(station,now)
 if(detail===e.id+'-'+weather.type)return
 detail=e.id+'-'+weather.type
 const [town,music,from,to,route]=stops[station]
 fill('num','№ '+code(station))
 fill('town',town)
 fill('weather',weatherName[weather.type][0]+'　／　'+c.phaseLabel.ja)
 fill('event',e.title.ja)
 fill('how',e.instruction.ja)
 fill('people',from+'　→　'+to)
 fill('music','♪ '+music+'　・　'+stops[route][0]+'行き')
 el('walk').href='Kazemachi-Islands.html?lang=ja#night/'+code(station)
 el('post').href='Kazemachi-Islands.html?visit=radio&town='+code(station)+'&lang=ja'
}
function choose(id,move=false){
 station=id
 tick()
 for(const b of el('matches').querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.value)===id))
 if(move&&window.matchMedia('(max-width: 760px)').matches){
  el('card').focus({preventScroll:true})
  el('card').scrollIntoView({block:'nearest'})
 }
}
function show(){
 const box=el('matches')
 box.replaceChildren()
 const i=page*per
 if(!rows.length){
  const p=document.createElement('p')
  p.textContent='見つかりませんでした。000〜500 の番号や、名前の一部でも探せます。'
  box.append(p)
 }
 for(const n of rows.slice(i,i+per)){
  const b=document.createElement('button'),s=document.createElement('span'),number=document.createElement('i'),ar=document.createElement('span')
  b.type='button';b.value=n
  number.textContent=code(n)
  s.textContent=stops[n][0]
  ar.textContent='→'
  ar.setAttribute('aria-hidden','true')
  b.setAttribute('aria-pressed',String(n===station))
  b.addEventListener('click',()=>choose(n,true))
  b.append(number,s,ar)
  box.append(b)
 }
 el('prev').disabled=page===0
 el('next').disabled=i+per>=rows.length
 fill('tally',rows.length?`${i+1} – ${Math.min(i+per,rows.length)}　/　${rows.length} か所`:'0 件')
}
function search(){
 const q=norm(el('find').value)
 rows=q?all.filter(i=>/^\d{3}$/.test(q)?code(i)===q:q.split(/\s+/).every(x=>keywords[i].includes(x))):all
 page=0
 if(rows.length)choose(rows[0])
 show()
}
el('card').tabIndex=-1
el('find').addEventListener('input',search)
document.querySelector('form').addEventListener('submit',e=>{
 e.preventDefault()
 if(rows.length)choose(rows[page*per],true)
})
el('shuffle').addEventListener('click',()=>{
 el('find').value=''
 rows=all
 const n=(station+1+Math.floor(Math.random()*(all.length-1)))%all.length
 page=Math.floor(n/per)
 show();choose(n,true)
})
for(const [id,offset] of [['prev',-1],['next',1]]){
 el(id).addEventListener('click',()=>{page+=offset;choose(rows[page*per]);show()})
}
page=Math.floor(station/per)
show()
tick()
setInterval(tick,1000)
