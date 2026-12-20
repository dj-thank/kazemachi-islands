import {clamp,itinerary,arrival,describeSite,V} from './airchart.mjs'
import {games,topic} from './sky-games.mjs'
import {distanceLabel} from './sky-hud.mjs'
const $=id=>document.getElementById(id),tau=Math.PI*2
const {hypot,max,min,sin,cos,round}=Math
const skyInk=['#fc865c','#c9acff','#9ae187','#72d9fc','#ff83a7','#ffb35e','#98acff','#57e2d2','#bea0fa','#ffd05a']
// A projection of the actual flight scene, not a second placement of the
// districts. Stacked addresses may be cycled by tapping the same dot.
export function flightMap({info,depart,mark}){
 const canvas=$('airMap'),g=canvas.getContext('2d',{alpha:false})
 let focus=null,dock=null,view=null,ship=null,preview=null,pointers=null,scale=1,x=0,z=0,w=0,h=0,drag=null,last=-1,previous=[]
 const fraction=()=>Math.min(h,w)/3760*scale
 const xy=(p,k=fraction())=>[w*.5+(p.x-x)*k,h*.5+(p.z-z)*k]
 const point=(dx,dz)=>[x+(dx-w*.5)/fraction(),z+(dz-h*.5)/fraction()]
 const dot=(u,v,r,col,stroke=null,px=1)=>{
  g.beginPath();g.arc(u,v,r,0,tau)
  if(col){g.fillStyle=col;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=px;g.stroke()}
 }
 const line=(a,b,c,width=1)=>{
  g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=c;g.lineWidth=width;g.stroke()
 }
 function center(q=V(),level=1){
  x=q.x;z=q.z;scale=level
  canvas.style.cursor='crosshair';draw()
 }
 function bound(){x=clamp(x,-2040,2040);z=clamp(z,-2040,2040)}
 function zoom(f,u=w*.5,v=h*.5){
  const before=point(u,v)
  scale=clamp(scale*f,1,12)
  const after=point(u,v)
  x+=before[0]-after[0];z+=before[1]-after[1]
  bound();draw()
 }
 const high=()=>focus?.id===view?.id&&!view?.air
 function choose(id,pan=false){
  if(!view)return
  const {field,air}=view
  focus=field.site(id)
  const stop=id===-1?'market':'start'
  const target=dock=arrival(focus,field.level(id),stop)
  const path=(air?.progress?.to.site===focus)?air.progress:itinerary(ship,target,air?air.over():field.site(view.id))
  const start=(path===air?.progress?path.t:0)
  preview=Array.from({length:101},(_,i)=>path.sample(start+(1-start)*i/100))
  let distance=0
  for(let j=1;j<preview.length;j++)distance+=preview[j-1].distanceTo(preview[j])
  $('skyChartDest').textContent=describeSite(focus)
  $('skyChartGame').textContent=games[topic(id)][0]+(view.book.games[id]?'　✓':'')
  $('skyChartDist').textContent=high()?'現在の街':distanceLabel(distance)+'　·　約'+Math.ceil(path.duration*(1-start))+'秒'
  $('skyChartGo').textContent=high()?'この街に戻る':'自動飛行'
  $('skyChartPin').hidden=high()
  $('skyChartPin').textContent=view.pin?.site===focus&&!air?.progress?'目印を消す':'自分で飛ぶ'
  $('skyChartGo').dataset.to=focus.code
  canvas.setAttribute('aria-label','空の航路図。選択中は'+describeSite(focus)+'。矢印で地区を切り替え、Enter で出発します。')
  if(pan){x=focus.centre.x;z=focus.centre.z}
  draw()
 }
 function start(){
  view=info();ship=view.at.clone()
  const {field,air,delivery,id}=view,site=field.site(id)
  const selected=air?.progress?.to.site.id??view.pin?.site.id??delivery?.to??site.services.find(x=>x>=0)??-1
  x=z=0;scale=1;last=-1;previous=[];drag=null
  pointers=field.grid.sites.map(s=>({s,c:skyInk[s.d.kind],seen:view.book.visits.includes(s.id),won:!!view.book.games[s.id]}))
  $('skyChartFrom').textContent=air?'飛行中':describeSite(site)
  $('skyChartCount').textContent=field.grid.sites.length+'地区　·　'+field.traffic.services.length+'航路'
  choose(selected)
 }
 function draw(){
  if(!view||!focus||!canvas.clientWidth)return
  const W=canvas.clientWidth,H=canvas.clientHeight,d=min(2,devicePixelRatio||1)
  if(W!==w||H!==h||canvas.width!==round(W*d)){
   w=W;h=H;canvas.width=round(w*d);canvas.height=round(h*d)
  }
  g.setTransform(d,0,0,d,0,0)
  const {field}=view,t=field.time,k=fraction(),origin=xy({x:0,z:0})
  last=t
  const grade=g.createRadialGradient(w/2,h*.55,h*.04,w/2,h/2,max(w*.6,h*.8))
  grade.addColorStop(0,'#12596a');grade.addColorStop(.67,'#0a384d');grade.addColorStop(1,'#082c42')
  g.fillStyle=grade;g.fillRect(0,0,w,h)
  g.save();g.setLineDash([3,6])
  for(let r=500;r<=3000;r+=500)dot(...origin,k*r,null,'#74cdce42')
  for(let i=0;i<12;i++)line(origin,xy({x:3000*sin(i*tau/12),z:3000*cos(i*tau/12)}),'#9af3fc23')
  g.restore()
  g.beginPath()
  for(const {curve} of field.traffic.services){
   g.moveTo(...xy(curve.v0));g.quadraticCurveTo(...xy(curve.v1),...xy(curve.v2))
  }
  g.lineWidth=scale>=4?1.3:.83;g.strokeStyle='#bcecee65';g.stroke()
  for(const r of [123,219,276,306])dot(...origin,k*r,r===123?'#217788':'#ffffff03','#c9faf7',min(4,k*11))
  dot(...origin,k*81,'#ffc850')
  for(const {s,c,seen,won} of pointers){
   const [u,v]=xy(s.centre),r=clamp(k*s.r*.67,1.84,10)
   if(u<-12||u>w+12||v<-12||v>h+12)continue
   if(seen)dot(u,v,r+2,null,won?'#ffd05b':'#cbfff0',1.3)
   dot(u,v,r,c)
  }
  for(const {p} of field.traffic.near){
   const [u,v]=xy(p)
   if(u<0||v<0||u>w||v>h)continue
   g.fillStyle='#eafffdc9';g.fillRect(u-.75,v-.75,1.5,1.5)
  }
  if(!high()){
   g.beginPath()
   for(const [i,p] of preview.entries()){
    const [u,v]=xy(p);if(i===0)g.moveTo(u,v);else g.lineTo(u,v)
   }
   g.lineCap='round';g.lineWidth=5.5;g.strokeStyle='#082a4e86';g.stroke()
   g.lineWidth=2.5;g.strokeStyle='#ffd76b';g.stroke()
   const q=preview[Math.floor((t*.18%1)*100)]
   if(q)dot(...xy(q),3,'#fff')
  }
  function marker(p,fill,label,side){
   const [a,b]=xy(p)
   if(a<-7||a>w+7||b<-10||b>h+8)return
   dot(a,b,9+sin(t*3)*1.8,null,fill,2)
   dot(a,b,5,fill,'white',1.8)
   g.font='bold 11px "Yu Gothic UI", system-ui'
   const size=g.measureText(label).width+15
   const u=clamp(a-size*.5,6,w-size-6),v=clamp(b+(side?15:-34),4,h-25)
   g.beginPath();g.roundRect(u,v,size,21,7);g.fillStyle=fill;g.fill()
   g.fillStyle='#0d3347';g.textAlign='center';g.textBaseline='middle';g.fillText(label,u+size/2,v+10.5)
  }
  marker(ship,'#7df4d1','現在地',true)
  if(!high())marker(focus.id<0?focus.mark:focus.centre,'#ffca4e',describeSite(focus),false)
  const ruler=scale>6?100:scale>2?250:500
  line([14,h-13],[14+ruler*k,h-13],'#d1f9f4',1.6)
  for(const a of [14,14+ruler*k])line([a,h-17],[a,h-10],'#d1f9f4',1.6)
  g.font='700 10px system-ui';g.fillStyle='#d1f9f4';g.textAlign='left';g.fillText(ruler+' m',14,h-24)
  g.textAlign='center';g.fillText('N',21,18)
  g.fillStyle='#ffe5a3';g.beginPath();g.moveTo(21,28);g.lineTo(15,45);g.lineTo(21,42);g.lineTo(27,45);g.fill()
  $('chartCloser').disabled=scale>=11.99;$('chartWider').disabled=scale<=1
 }
 function pick(u,v){
  const [a,b]=point(u,v),k=fraction(),near=pointers.map(({s})=>({s,d:hypot(s.centre.x-a,s.centre.z-b)*k})).filter(r=>r.d<14).sort((x,y)=>x.d-y.d)
  if(near.length){
   const group=near.filter(x=>x.d<near[0].d+4.8).map(x=>x.s.id)
   const n=group.find(j=>!previous.includes(j))
   if(n==null)previous=[]
   const target=n??group[0]
   previous.push(target);previous=previous.filter(i=>group.includes(i))
   choose(target)
  }else if(hypot(a,b)<=331)choose(-1)
 }
 canvas.addEventListener('pointerdown',e=>{
  if(e.button||drag)return
  e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,size:0}
 })
 canvas.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag.size+=hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY
  if(drag.size>5){canvas.style.cursor='grabbing';x-=dx/fraction();z-=dy/fraction();bound();draw()}
 }
 canvas.onpointerup=e=>{
  if(e.pointerId!==drag?.id)return
  if(drag.size<=5)pick(e.offsetX,e.offsetY)
  drag=null;canvas.style.cursor='crosshair'
 }
 canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null;canvas.style.cursor='crosshair'}
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0025),e.offsetX,e.offsetY)},{passive:false})
 function key(e){
  const k=e.key
  if(['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(k)){
   const dir=k==='ArrowLeft'||k==='ArrowUp'?-1:1
   const i=(focus.id+1+dir+501)%501-1
   choose(i,scale>2)
  }else if(k==='+'||k==='=')zoom(1.52)
  else if(k==='-')zoom(1/1.52)
  else if(k==='Enter')$('skyChartGo').click()
  else return false
  return true
 }
 $('chartCloser').onclick=()=>zoom(1.6)
 $('chartWider').onclick=()=>zoom(1/1.6)
 $('chartWorld').onclick=()=>center()
 $('chartMe').onclick=()=>center(ship,3.5)
 $('skyChartGo').onclick=()=>depart(high()?null:focus.id)
 $('skyChartPin').onclick=()=>mark(view.pin?.site===focus&&!view.air?.progress?null:dock)
 function tick(t){if(view&&Math.abs(t-last)>.072)draw()}
 return {start,key,tick,draw}
}
