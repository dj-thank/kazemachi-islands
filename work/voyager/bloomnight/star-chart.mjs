// Draw the traveler's sky atlas over the live 3D archipelago. All pins and
// rails come from the world's navigation graph, including the port, station 0.
import {T,S,C,V,PI,tau,max,min,abs} from './primitives.mjs'
import {clamp,mix,wave,isMain,code,routeFor} from './route.mjs'
import {say,place,$,htmlText as escape,english} from './language.mjs'
import {icon,crest} from './symbols.mjs'
import {estimates} from '../../footfall/studio/travel.mjs'
const digits=n=>String(n).padStart(3,'0')
const labelTime=n=>Math.floor(Math.round(n)/60)+'′'+String(Math.round(n)%60).padStart(2,'0')+'″'
const link=(v,k,name,cl='',help='')=>'<button type="button" data-yo="'+v+'" class="'+cl+'" aria-label="'+escape(help||name)+'" title="'+escape(help||name)+'">'+(k?icon(k,18):'')+(name?'<span>'+name+'</span>':'')+'</button>'
const sys='system-ui,"Yu Gothic",sans-serif'
const teal='#87fff0',amber='#ffcf6b',milk='#fff9e5'
function pip(c,x,y,r){c.moveTo(x+r,y);c.arc(x,y,r,0,tau)}
function plane(o){return {p:o,x:-999,y:-999,ok:false,depth:0}}
function inputName(n){return String(n).padStart(3,'0')}
export function starChart({api,book,player,notes,go}){
 const {env,state,W}=api.people.ctx
 let home=0,to=0,cam,sky,target,hops=[],marks=[],lines=[],nearBy=[],ids=[],glow=[]
 let yaw=.292,angle=.485,az=.292,pitch=.485,zoom=1,desired=1,last=0
 let hover=-1,notch=0,hints=true,flat=false,tracking=true,message='',canvas,c,dirty=true,drag=0
 let vector=V(),focus=V(),center=V(),aim=V(),view=new T.Matrix4(),width=0,height=0
 const fingers=new Map()
 const name=n=>place(W,n)
 const title=n=>escape(name(n))
 function setRoute(n,noise=true){
   if(n<0||n>500||!Number.isInteger(n))return
   to=n;target=marks[to]
   hops=sky.rail.trip(home-1,to-1)
   ids=[home,...hops.map(h=>h.to.id+1)]
   if(noise)notes.hit('tap')
   updateTicket()
   if(desired<.988)focus.copy(target.p)
   dirty=true
 }
 function enter(){
   const moment=env.state()
   home=state.t;cam=moment.camera;sky=moment.sky;last=0
   yaw=az=.312;angle=pitch=.526;desired=zoom=1;hover=-1;hints=true;flat=false;tracking=true;dirty=true
   center.set(0,60,0);aim.copy(center);focus.copy(center)
   fingers.clear();notch=drag=0
   const known=new Set(book.data.seen),land=new Set(book.data.encore)
   marks=Array.from({length:501},(_,t)=>({t,...plane(sky.site(t-1).centre),done:land.has(t),seen:known.has(t)}))
   lines=sky.rail.lines.map(l=>({key:l.key,a:l.a.id+1,b:l.b.id+1,points:Array.from({length:11},(_,i)=>plane(l.curve.getPointAt(i*.1)))}))
   nearBy=W.neighbors[home].map(a=>a[0])
   renderHud()
   const first=book.data.post?.to??(home===23?500:home===0?23:0)
   setRoute(first,false)
 }
 function renderHud(){
   player.innerHTML='<section id="yo-chart">'+
     '<canvas id="yo-vault" tabindex="0" aria-label="'+say('群島の地図。ドラッグで回す。街は検索欄からも選べます。','Archipelago map. Drag to orbit or find a town by name or ID.')+'"></canvas>'+
     '<div class="yo-map-top"><div class="yo-atlas-name">'+crest()+'<div><b>'+say('星の航路図','Star chart')+'</b><small>'+say(book.data.seen.length+' / 501　訪問済み',book.data.seen.length+' of 501 visited')+'</small></div></div>'+
     '<div class="yo-finder"><label>'+icon('globe',19)+'<input id="yo-find" type="search" autocomplete="off" maxlength="45" placeholder="'+say('街の名前・番号','Town or number')+'" aria-label="'+say('街を探す','Find a town')+'" aria-controls="yo-found"></label><div id="yo-found" hidden></div></div>'+
     link('close','close','','yo-topclose',say('地図を閉じる','Close map'))+'</div>'+
     '<div class="yo-plot"><b>'+say('大環港と500の街','One port · 500 islands')+'</b><div><i></i>'+say('いまいる街','Here')+'<i></i>'+say('行き先','Destination')+'</div><small>'+say('街を選ぶ　・　ドラッグで回す','Pick an island · Drag to orbit')+'</small></div>'+
     '<div class="yo-maptools">'+link('atlas-center','record','','',say('全島を表示','Fit all islands'))+
      link('atlas-zoom','', '＋','',say('拡大','Zoom in'))+link('atlas-out','','−','',say('縮小','Zoom out'))+
      link('atlas-routes','train','','',say('路線の表示切替','Toggle train lines'))+
      link('atlas-next','star','','',say('未訪問の街を探す','Find an unvisited island'))+'</div>'+
     '<div id="yo-map-fare"></div></section>'
   canvas=$('yo-vault');c=canvas.getContext('2d')
   const search=$('yo-find')
   search.oninput=()=>lookup(search.value)
   search.onfocus=()=>{if(search.value)lookup(search.value)}
   buildListeners()
   $('yo-chart').querySelector('[data-yo=atlas-routes]').setAttribute('aria-pressed','true')
   canvas.focus({preventScroll:true})
 }
 function lookup(raw){
   const pattern=raw.trim().normalize('NFKC').toLowerCase(),numeric=/^\d+$/.test(pattern)
   const box=$('yo-found')
   let results=[]
   if(pattern){
    for(let m of marks){
     let t=m.t
     if(numeric?+pattern===t:[name(t),W.short(t),W.townInfo(t).plaza].join(' ').normalize('NFKC').toLowerCase().includes(pattern))results.push(t)
     if(results.length===6)break
    }
   }
   box.hidden=!pattern
   box.innerHTML=results.map(n=>link('atlas-pick-'+n,n===home?'gate':isMain(n)?'star':'wing',digits(n)+'　'+title(n))).join('')||'<span>'+say('該当する街がありません。','No towns found.')+'</span>'
 }
 function updateTicket(){
   const here=to===home,route=routeFor(to),delivery=to===book.data.post?.to
   let t=here?say('いまいる街','You are here'):delivery?say('渡り便の届け先','Your delivery'):isMain(to)?say('15場面の大散歩','15-scene promenade'):say(route[1].name+'・'+route[2].name,route[1].en+' · '+route[2].en)
   const station=n=>'<button type="button" data-yo="atlas-pick-'+n+'" title="'+title(n)+'" aria-label="'+title(n)+'">'+digits(n)+'</button>'
   const body=ids.map(station).join('<i></i>')
   $('yo-map-fare').innerHTML='<div class="yo-stub"><div><small>'+digits(to)+'　·　'+escape(t)+'</small><button type="button" data-yo="atlas-detail" title="'+say('近づいて見る','Take a closer look')+'">'+title(to)+' '+icon('globe',17)+'</button></div></div>'+
     (here?'<div class="yo-map-trip"><small>'+say('ここから列車でつながる街','Direct trains')+'</small><div class="yo-stops">'+nearBy.map(station).join('')+'</div></div>':
      '<div class="yo-map-trip"><small>'+say('そらいろ線　'+hops.length+'区間　約 '+labelTime(estimates(hops)),hops.length+' rail '+(hops.length===1?'leg':'legs')+' · ≈ '+labelTime(estimates(hops)))+'</small>'+
      '<div class="yo-stops">'+body+'</div></div>')+
     '<div class="yo-map-links">'+(here?'':link('atlas-train','train',say('列車','Train'))+
      (hops.length===1?link('atlas-bridge','walk',say('橋','Bridge')):'')+
      link('atlas-sky','wing',say('飛行','Fly')))+
      link('atlas-warp',here?'lantern':'gate',here?say('夜市へ','Market'):say('ワープ','Warp'),'yo-amber')+'</div>'
   const strip=$('yo-map-fare').querySelector('.yo-stops')
   if(!here&&ids.length>2&&strip.scrollWidth>strip.clientWidth+1){
     strip.classList.add('short')
     strip.innerHTML=station(ids[0])+'<i></i><button data-yo="atlas-stops" type="button" aria-label="'+say('途中の駅をすべて見る','Show every stop')+'" title="'+say('途中の駅をすべて見る','Show every stop')+'">•••</button><i></i>'+station(to)
   }
 }
 function select(n,approach=false){
   setRoute(n);hover=-1
   if(approach){
     focus.copy(target.p);desired=min(.417,desired)
   }
   $('yo-found').hidden=true;$('yo-find').value='';canvas.focus({preventScroll:true})
 }
 function reset(){
   focus.copy(center);desired=1;az=.312;pitch=.526
 }
 function click(k){
    if(!k.startsWith('atlas-'))return false
    const key=k.slice(6)
    if(key.startsWith('pick-'))select(+key.slice(5),true)
    else if(key==='stops'){
      const ticket=$('yo-map-fare');updateTicket()
      const strip=ticket.querySelector('.yo-stops')
      strip.classList.remove('short');strip.classList.add('full')
      strip.innerHTML=ids.map(n=>'<button type="button" data-yo="atlas-pick-'+n+'" title="'+title(n)+'" aria-label="'+title(n)+'">'+digits(n)+'</button>').join('<i></i>')
      strip.querySelector('button').focus({preventScroll:true})
    }
    else if(key==='center')reset()
    else if(key==='zoom'||key==='out')zoomAt(key==='zoom'?.673:1.491)
    else if(key==='routes'){
      hints=!hints;dirty=true
      $('yo-chart').querySelector('[data-yo=atlas-routes]').setAttribute('aria-pressed',String(hints))
    }else if(key==='next'){
      let i=0,n=to
      do{n=(n+217)%501;i++}while(i<501&&(n===home||marks[n].seen))
      select(n===to?(n+19)%501:n)
    }else if(key==='detail'){if(desired<.142)reset();else{focus.copy(target.p);desired=.101}}
    else if(['sky','warp','train','bridge'].includes(key)){go(key,to)}
    return true
 }
 function key(e){
   const k=e.code,el=e.target
   if(el.id==='yo-find'||e.isComposing){
    if(k==='Escape'){e.preventDefault();$('yo-found').hidden=true;canvas.focus({preventScroll:true})}
    if(k==='Enter'&&!e.isComposing){e.preventDefault();$('yo-found')?.querySelector('button')?.click()}
    return true
   }
   const cmd={ArrowRight:'next',ArrowLeft:'prev',Home:'reset',ArrowDown:'out',ArrowUp:'in',Equal:'in',Minus:'out',NumpadAdd:'in',NumpadSubtract:'out',Slash:'find'}[k]
   if(!cmd)return false
   e.preventDefault()
   if(cmd==='find')$('yo-find').focus()
   if(cmd==='next'||cmd==='prev')select((to+(cmd==='next'?1:500))%501)
   if(cmd==='in'||cmd==='out')zoomAt(cmd==='in'?.821:1.216)
   if(cmd==='reset')reset()
   return true
 }
 function zoomAt(factor){
   desired=clamp(desired*factor,.081,1.08)
   focus.copy(desired>.991?center:marks[hover]?.p||target.p)
   hover=-1
 }
 function pick(x,y,touch=false){
   let k=-1,min2=touch?29**2:14**2
   for(const m of marks){
    if(!m.ok)continue
    const d=(m.x-x)**2+(m.y-y)**2
    if(d<min2){k=m.t;min2=d}
   }
   return k
 }
 function buildListeners(){
   function gap(){
     const [a,b]=[...fingers.values()]
     return Math.hypot(a.x-b.x,a.y-b.y)
   }
   canvas.onpointerdown=e=>{
     if(e.button!==0)return
     $('yo-found').hidden=true;canvas.focus({preventScroll:true})
     canvas.setPointerCapture(e.pointerId)
     fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
     if(fingers.size===2){notch=gap();drag=99}
     else drag=0
   }
   canvas.onpointermove=e=>{
     let prev=fingers.get(e.pointerId)
     if(!prev){
      const k=pick(e.clientX,e.clientY)
      if(k!==hover){hover=k;dirty=true;canvas.style.cursor=k>=0?'pointer':'grab'}
      return
     }
     const a=e.clientX-prev.x,b=e.clientY-prev.y
     prev.x=e.clientX;prev.y=e.clientY
     if(fingers.size>=2){const n=gap();if(n>1&&notch>1)zoomAt(notch/n);notch=n;return}
     drag+=abs(a)+abs(b)
     if(drag<4)return
     hover=-1;az-=a*.00514;pitch=clamp(pitch+b*.00483,.16,1.426)
   }
   canvas.onpointerup=e=>{
     if(!fingers.has(e.pointerId))return
     if(drag<9&&fingers.size===1){
       const n=pick(e.clientX,e.clientY,e.pointerType==='touch')
       if(n>=0)select(n,n===to)
     }
     fingers.delete(e.pointerId)
   }
   canvas.onpointercancel=canvas.onlostpointercapture=e=>fingers.delete(e.pointerId)
   canvas.onpointerleave=()=>{hover=-1;dirty=true}
   canvas.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(clamp(e.deltaY*.00157,-.42,.42)))},{passive:false})
 }


 function lens(at,vertical,reduced){
   const dt=clamp(at-last,.005,.112);last=at
   const f=reduced?1:1-Math.exp(-dt*7.84)
   yaw+=(az-yaw)*f;angle+=(pitch-angle)*f
   zoom+=(desired-zoom)*f
   aim.lerp(focus,f)
   const away=V(S(yaw)*C(angle),S(angle),C(yaw)*C(angle))
   const side=V(C(yaw),0,-S(yaw)),up=V().crossVectors(away,side)
   const fov=vertical?53:48,k=Math.tan(fov*PI/360)
   let radius=2800
   for(let t of marks){
      vector.copy(t.p).sub(center)
      const dx=abs(vector.dot(side)),dy=vector.dot(up),z=vector.dot(away)
      const needed=z+max(dx/max(.13,cam.aspect*.926*k),abs(dy)/((dy>0?.818:.717)*k))
      if(radius<needed)radius=needed
   }
   const distance=radius*zoom
   const b=aim.clone().addScaledVector(up,-distance*k*(vertical?.09:.057))
   const pos=b.clone().addScaledVector(away,distance)
   cam.far=max(7400,distance+4460)
   return [pos.toArray(),b.toArray(),fov]
 }
 function project(o){
   const m=view.elements,{x,y,z}=o.p
   const depth=m[3]*x+m[7]*y+m[11]*z+m[15]
   if(depth<.89){o.ok=false;return}
   o.x=width*.5*(1+(m[0]*x+m[4]*y+m[8]*z+m[12])/depth)
   o.y=height*.5*(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/depth)
   o.ok=o.x>1&&o.y>1&&o.x<width&&o.y<height
   o.depth=depth
 }
 function segment(a,b){
   if((a.ok||b.ok)&&abs(a.x-b.x)<width*.74&&abs(a.y-b.y)<height*.73){c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)}
 }
 function hotLine(a,points,b,scale,shade){
   c.beginPath();let prev=a
   for(const p of points){segment(prev,p);prev=p}
   segment(prev,b)
   c.lineWidth=scale;c.strokeStyle=shade;c.stroke()
 }
 function paintRoute(t){
  if(hints){
   c.beginPath()
   for(const r of lines){
    let p=marks[r.a]
    for(let i=0;i<11;i+=2){const q=r.points[i];project(q);segment(p,q);p=q}
    segment(p,marks[r.b])
   }
   c.strokeStyle=height>632?'#86e4ff65':'#b2d9e562';c.lineWidth=.867;c.stroke()
  }
  for(let m of marks){
    if(!m.ok)continue
    const rad=m.done?4.61:m.seen?3.293:m.t===0?6.2:isMain(m.t)?4.89:clamp(1.286+341/m.depth,1.37,2.449)
    c.beginPath();pip(c,m.x,m.y,rad+2.21)
    c.fillStyle=m.done?'#ffcc6869':m.seen?'#5cf2de6f':'#0a305180';c.fill()
    c.beginPath();pip(c,m.x,m.y,rad);c.fillStyle=m.done?'#ffbc78':m.seen?'#73fff3':isMain(m.t)?milk:'#d9eaffd1';c.fill()
  }
  for(const h of hops){
    const r=lines[h.line.key],pts=r.points
    for(const p of pts)project(p)
    hotLine(marks[r.a],pts,marks[r.b],6.9,'#ff954440')
    hotLine(marks[r.a],pts,marks[r.b],2.23,'#ffda89')
    const v=((t*.39+.31)%1),u=h.reverse?1-v:v
    const j=min(9,Math.floor(10*u)),f=10*u-j,p=pts[j],q=pts[j+1]
    if(p.ok&&q.ok){
     const x=mix(p.x,q.x,f),y=mix(p.y,q.y,f)
     c.fillStyle='#fff5cb';c.beginPath();pip(c,x,y,2.81);c.fill()
    }
  }
  c.fillStyle=amber;c.strokeStyle='#15253e';c.lineWidth=1.38
  c.beginPath()
  for(let n of ids){const point=marks[n];if(point.ok)pip(c,point.x,point.y,4.31)}
  c.fill();c.stroke()
  for(let n of new Set([home,to,hover])){
   const m=marks[n];if(!m?.ok)continue
   const col=n===home?teal:n===to?amber:milk
   const x=m.x,y=m.y
   c.lineWidth=1.5;c.fillStyle=col;c.strokeStyle=col
   c.beginPath();pip(c,x,y,5.2);c.fill()
   c.beginPath();pip(c,x,y,10);c.stroke()
   c.globalAlpha=.34;c.beginPath();pip(c,x,y,18+2.12*S(t*3.226));c.stroke();c.globalAlpha=1
  }
 }
 function legends(t){
  const tight=width<741||height<538
  const exceptions=[]
  const rect=id=>{
   const el=$(id)
   if(!el)return
   const r=el.getBoundingClientRect()
   if(r.width&&r.height)exceptions.push([r.x,r.y,r.width,r.height])
  }
  rect('yo-map-fare');rect('yo-find')
  function tag(n,small=false,extra=false){
   const m=marks[n]
   if(!m||!m.ok)return
   const col=n===home?teal:n===to?amber:milk
   const label=(small?'':digits(n)+'  ')+name(n)
   c.font=(small?'500 ':'650 ')+(tight?(small?10:11.5):small?12.25:13.5)+'px '+sys
   const w=Math.ceil(c.measureText(label).width)+21,h=small?23:tight?25:29
   const sy=m.y,height0=height-(tight?68:55)
   let rect
   const d=small?15:23,bias=n===home?1:-1
   const candidates=[[0,-1],[bias,-1],[0,1],[-bias,-1],[bias,1],[-bias,1],[0,-2],[0,2],[-bias,-2],[bias,-2]]
   for(const [u,v]of candidates){
    const x=clamp(m.x+u*w*.73-w*.5,8,width-w-8),y=clamp(sy+(v<0?-h:0)+d*v+(abs(v)-1)*h*.51*v,7,height-h-7)
    if(y<(tight?74:81)||y+h>height0||exceptions.some(([a,b,i,j])=>x<a+i+4&&y<b+j+5&&x+w>a-4&&y+h>b-5))continue
    rect=[x,y,w,h];break
   }
   if(!rect)return
   const [x,y]=rect;exceptions.push(rect)
   c.globalAlpha=small?.884:1
   c.beginPath()
   c.moveTo(m.x,m.y);c.lineTo(x+w*.5,y+h*.5)
   c.strokeStyle=small?'#cceeff8f':col;c.lineWidth=.94;c.stroke()
   c.fillStyle=small?'#0b2343cd':'#06172ff2';c.beginPath();c.roundRect(x,y,w,h,h*.48);c.fill()
   c.lineWidth=small?.72:1.03;c.strokeStyle=small?'#a8e7fc54':col;c.stroke()
   c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.fillText(label,x+w*.5,y+h*.5+.42);c.globalAlpha=1
  }
  const show=[...new Set([hover,to,home,book.data.post?.to,0,23,6,467,500,...nearBy,...ids])]
  for(let i=0;i<show.length;i++){
   const n=show[i]
   if(n==null||n<0||tight&&show.indexOf(n)>4)continue
   if(n!==hover&&n!==home&&n!==to&&n!==0&&!hints)continue
   if(!isMain(n)&&n!==home&&n!==to&&n!==hover&&zoom>.69)continue
   tag(n,n!==hover&&n!==home&&n!==to)
  }
 }
 function paint(now){
    const w=innerWidth,h=innerHeight,dpr=clamp(devicePixelRatio||1,1,1.59)
    if(width!==w||height!==h||canvas.width!==Math.round(w*dpr)){
      width=w;height=h;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);c.setTransform(dpr,0,0,dpr,0,0)
    }
    c.clearRect(0,0,width,height)
    view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    for(const o of marks)project(o)
    paintRoute(now);legends(now)
 }
 function end(){
   if(cam)cam.far=7400
   fingers.clear();canvas=c=null
 }
 return {enter,end,click,key,lens,paint,get view(){return {home,to,stations:ids.slice(),yaw,angle,zoom,pins:marks.filter(m=>m.ok).map(m=>[m.t,m.x,m.y])}}}
}