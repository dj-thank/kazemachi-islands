import {V,clamp,harbour,arc,heading,airPose,describeSite,arrival} from './airchart.mjs'
const $=id=>document.getElementById(id)
const {PI:pi,cos,sin,hypot,max,min,abs,round}=Math
export const distanceLabel=n=>n>=1000?(n/1000).toFixed(1)+' km':Math.round(n)+' m'
const art={
 wing:'M3 16L1 12l7 1L17 4l5-1-1 5-9 8 1 6-4-2-2-3-4-1ZM9 13l4 3',
 town:'M3 10h18l-2-6H5zM4 10v10h16V10M9 20v-6h6v6M3 10q2 5 6 0 3 5 6 0 4 5 6 0M10 4L9 10M14 4l1 6',
 land:'M4 19h16M12 3v12M6 9l6 6 6-6',
 stop:'M5 5h14v14H5z',
 compass:'M21 3l-6 18-4-8-8-4z',
 arrow:'M12 4v16M5 11l7-7 7 7'
}
export const jetIcon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+art[k]+'"/></svg>'
const text=(e,s)=>{if(e.textContent!==s)e.textContent=s}
export function flightHud({takeoff,activities,route,vertical,assist}){
 const hud=$('walking'),area=$('footMain')
 area.insertAdjacentHTML('beforeend',`<div id="airLabels"></div>
 <div id="flightReadout" class="fpGlass" hidden><strong></strong><span></span></div>
 <button class="fpGlass" id="cargoBadge" hidden></button>
 <div id="skyBoost" class="fpGlass" hidden></div>
 <div id="wayNeedle" hidden><i></i><small></small></div>
 <div id="gateCue" hidden>`+jetIcon('arrow')+`</div>
 <div id="ringPanel" hidden><small></small><b></b><button id="autoBank"></button></div>
 <div id="skyQuick"><button class="fpGlass" id="takeoff" aria-keyshortcuts="F"></button>
 <button class="fpGlass" id="localLife" aria-keyshortcuts="J">`+jetIcon('town')+`<span>街で遊ぶ</span><kbd>J</kbd></button></div>
 <div id="pilotStatus" hidden><div id="airBearing">`+jetIcon('compass')+`</div>
 <div><small></small><b></b></div><strong></strong><i></i></div>`)
 $('footTouch').insertAdjacentHTML('beforeend','<button id="flyDown" class="fpGlass" aria-label="下降" hidden>'+jetIcon('land')+'</button>')
 const btn=$('takeoff'),local=$('localLife'),stat=$('flightReadout'),routeBox=$('pilotStatus')
 btn.onclick=takeoff;local.onclick=()=>activities();$('cargoBadge').onclick=()=>activities('jobs');$('autoBank').onclick=assist
 // A single tap lets the player steer with one finger. A manual stick
 // movement, a landing, a route or any interruption cancels forward motion.
 const glideKey=document.createElement('button')
 glideKey.type='button';glideKey.className='fpGlass';glideKey.id='hm-glide'
 btn.after(glideKey)
 let gliding=false
 function glide(on){
   gliding=on
   glideKey.hidden=!hud.hasAttribute('data-palm')||phase!=='free'
   const english=document.documentElement.lang==='en'
   glideKey.innerHTML=jetIcon(on?'stop':'wing')+'<span>'+(on?(english?'Stop':'止まる'):(english?'Glide':'自動前進'))+'</span>'
   glideKey.setAttribute('aria-pressed',String(on))
 }
 glideKey.onclick=()=>{if(phase==='free'&&!hud.hasAttribute('data-ring'))glide(!gliding)}
 const arrows=new Map()
 function resetInput(){
   if(gliding)glide(false)
   vertical(0)
   for(const {node} of arrows.values())delete node.dataset.active
   arrows.clear()
 }
 const setArrow=(node,mode)=>{
  node.addEventListener('pointerdown',e=>{
   if(!hud.hasAttribute('data-flying'))return
   e.preventDefault();e.stopImmediatePropagation()
   if(node.dataset.active)return
   node.setPointerCapture(e.pointerId)
   arrows.set(e.pointerId,{node,mode,start:performance.now()});vertical(mode);node.dataset.active='true'
  },true)
  for(const event of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(event,e=>{
   const pressed=arrows.get(e.pointerId)
   if(pressed?.node!==node)return
   arrows.delete(e.pointerId);delete node.dataset.active
   // A quick tap can fall entirely between two frames on a phone.
   const tap=!arrows.size&&e.type==='pointerup'&&performance.now()-pressed.start<145&&hud.hasAttribute('data-palm')&&!hud.hasAttribute('data-ring')
   vertical([...arrows.values()].at(-1)?.mode||0,tap?mode:0)
  })
 }
 setArrow($('flyDown'),-1);setArrow($('footJump'),1)
 for(const [node,dir] of [[$('flyDown'),-1],[$('footJump'),1]])node.addEventListener('click',e=>{
  if(!e.detail&&hud.hasAttribute('data-palm')&&hud.hasAttribute('data-flying')&&!arrows.size)vertical(0,dir)
 })
 matchMedia('(orientation: portrait)').addEventListener('change',resetInput)
 const tags=Array.from({length:4},()=>{
  const tag=document.createElement('button');tag.className='targetFlag';tag.hidden=true
  tag.innerHTML='<i></i><b></b><small></small><em></em>'
  tag.onclick=()=>route(+tag.dataset.id)
  $('airLabels').append(tag);return tag
 })
 const help=[...$('footHelp').querySelectorAll(':scope > span')],base=help.map(e=>e.innerHTML)
 const keys=['<kbd>WASD</kbd> 飛行','<kbd>Shift</kbd> 加速','<kbd>Space</kbd> 上昇　<kbd>Q</kbd> 下降','<kbd>P</kbd> 行き先']
 let phase=null,choice=null,last=-1,origin=-1
 function state(value,id){
  if(value===phase&&origin===id)return
  origin=id;phase=value
  if(!value)resetInput()
  glide(false)
  const sky=!!value,auto=['route','launch','cab'].includes(value),landing=value==='land'
  hud.toggleAttribute('data-flying',sky)
  hud.toggleAttribute('data-guided',auto||landing)
  setButton(false)
  $('wayNeedle').hidden=true
  local.hidden=false
  local.querySelector('span').textContent=sky?'空の便':id<0?'港で遊ぶ':'街で遊ぶ'
  $('skyBoost').hidden=true
  $('flyDown').hidden=!sky
  $('footJump').ariaLabel=sky?'上昇':'ジャンプ'
  $('footBack').hidden=id<0||sky
  $('footLight').hidden=false
  $('footSwipe').textContent=sky?'指で向きを変える':'右側をなぞって見回す'
  stat.hidden=!sky
  routeBox.hidden=!auto&&!landing
  $('footAct').hidden=true
  $('footAct').querySelector('kbd').textContent='E'
  $('footRegion').textContent=sky?(value==='launch'?'コースへ上昇':value==='cab'?'臨時便に搭乗中':auto?'自動飛行':landing?'着地中':'自由飛行')+'　·　一人称':(id<0?'大環港':String(id+1).padStart(3,'0')+' 地区')+'　·　一人称'
  for(let i=0;i<help.length;i++)help[i].innerHTML=(sky?keys:base)[i]
  for(const t of tags)t.hidden=true
  last=-1;choice=null
 }
 function paintGrid(grid,cam,nav,goal){
  const ctx=$('footMap').getContext('2d'),o=cam.position,a=nav.options.yaw
  const dot=(x,z,r,c)=>{ctx.beginPath();ctx.arc(x,z,r,0,pi*2);ctx.fillStyle=c;ctx.fill()}
  ctx.resetTransform();ctx.clearRect(0,0,300,300)
  ctx.translate(150,150)
  dot(0,0,150,'#d9f4f8')
  const scale=.193
  ctx.save();ctx.rotate(-a);ctx.scale(scale,scale);ctx.translate(-o.x,-o.z)
  ctx.strokeStyle='#a6d5e2';ctx.lineWidth=5
  for(const s of grid.sites){
   if(s.centre.distanceToSquared(o)>960**2)continue
   ctx.beginPath();ctx.moveTo(s.centre.x,s.centre.z)
   const n=grid.site(s.next[0]).centre;ctx.lineTo(n.x,n.z);ctx.stroke()
  }
  dot(0,0,310,'#fdffff');dot(0,0,260,'#7cbed3');dot(0,0,203,'#f8f6cf')
  for(const s of grid.sites)if(s.centre.distanceToSquared(o)<1050**2)dot(s.centre.x,s.centre.z,max(s.r,16),'#258899')
  if(goal){
   const g=goal.mark,D=hypot(g.x-o.x,g.z-o.z),k=min(1,650/(D||1))
   const x=o.x+(g.x-o.x)*k,z=o.z+(g.z-o.z)*k
   ctx.strokeStyle='#00a187';ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(o.x,o.z);ctx.lineTo(x,z);ctx.stroke()
   dot(x,z,58,'#fff');dot(x,z,43,'#f96545')
  }
  ctx.restore();dot(0,0,23,'#fff')
  ctx.fillStyle='#10354b';ctx.beginPath();ctx.moveTo(0,-26);ctx.lineTo(-15,15);ctx.lineTo(0,8);ctx.lineTo(15,15);ctx.fill()
  dot(-128*sin(a),-128*cos(a),17,'#165363')
  ctx.fillStyle='white';ctx.font='bold 20px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('N',-128*sin(a),-128*cos(a))
 }
 const projected=V(),dir=V(),spot=V()
 function cargo(book,field,id){
  const j=book.job,m=$('cargoBadge')
  m.hidden=!j
  if(!j)return
  const dest=j.at===id?j.to:j.at
  m.innerHTML=jetIcon('compass')+'<span>'+(dest===j.to?'配達先　':'荷物　')+describeSite(field.site(dest))+'</span>'
 }
 function setButton(race){
  const guided=phase&&phase!=='free'
  const action=race?'挑戦を終了':guided?'手動に戻る':phase?'着地':'飛ぶ'
  if(btn.ariaLabel===action)return
  btn.innerHTML=jetIcon(race||guided?'stop':phase?'land':'wing')+'<span>'+action+'</span><kbd>F</kbd>'
  btn.title=action+'（F）';btn.ariaLabel=action
 }
 function ringState(st){
  setButton(!!st)
  hud.toggleAttribute('data-ring',!!st)
  $('ringPanel').hidden=!st?.ready;$('gateCue').hidden=!st?.ready
 }
 function ringInfo(st,nav,cam){
  if(!st.ready||st.finished)return
  const target=st.marks[st.index]?.centre
  if(!target)return
  const dx=projected.copy(target).sub(cam.position),dist=dx.length()/st.site.s
  const face=airPose(dx),aim=arc(face.yaw-nav.options.yaw),pitch=face.pitch-nav.options.pitch
  const place=$('ringPanel')
  text(place.querySelector('small'),'風の輪　'+st.index+' / '+st.marks.length)
  text(place.querySelector('b'),st.index===0?(hud.dataset.input==='touch'?'前に進もう':'W で前進'):st.seconds.toFixed(1)+' 秒')
  text($('autoBank'),(st.assisted?'旋回補助 ON':'旋回補助 OFF')+(hud.dataset.input==='touch'?'':'　E'))
  const a=$('gateCue')
  a.hidden=abs(aim)<.21&&abs(pitch)<.17
  a.style.transform='translate(-50%,-50%) rotate('+Math.atan2(aim,pitch)+'rad) translateY(-66px)'
 }
 // In manual flight the arrow points at the actual arrival platform, even
 // if it is behind the pilot or below a street with the same map position.
 const needle=$('wayNeedle'),pointer=needle.querySelector('i')
 pointer.innerHTML=jetIcon('arrow')
 let receiver=null
 function guideTo(field,nav,cam,goal,pin){
  if(!goal){needle.hidden=true;return}
  if(pin)receiver=pin
  else if(receiver?.site!==goal)receiver=arrival(goal,field.level(goal.id),goal.id===-1?'market':'start')
  const p=cam.position,d=receiver.eye,scale=goal.s
  const dist=p.distanceTo(d),xz=hypot(p.x-d.x,p.z-d.z)
  const over=xz<3.25*scale&&p.y>d.y-.25*scale
  const face=airPose(projected.copy(d).sub(p))
  const az=arc(face.yaw-nav.options.yaw),el=face.pitch-nav.options.pitch
  const aligned=abs(az)<.083&&abs(el)<.083
  const theta=over?pi:Math.atan2(az,el)
  const R=min(89,innerHeight*.138,innerWidth*.154)
  const vx=over||!aligned?round(sin(theta)*R):0,vy=over||!aligned?round(-cos(theta)*R):round(R*.64)
  needle.hidden=false
  needle.style.transform='translate(-50%,-50%) translate('+vx+'px,'+vy+'px)'
  needle.classList.toggle('inSight',!over&&aligned)
  pointer.style.transform='rotate('+theta+'rad)'
  text(needle.lastElementChild,over?(hud.dataset.input==='touch'?'下降で着地':'Q で着地'):distanceLabel(dist))
 }
 function draw(field,nav,cam,prefs,job,ring,book,pin){
  const grid=field.grid,task=nav.progress,now=performance.now()
  if(now-last<40&&last>=0)return
  last=now
  const w=innerWidth,h=innerHeight,p=cam.position,top=w<721?58:83
  const current=nav.nearest(),goal=task?.to.site||pin?.site||job&&grid.site(job.to)
  guideTo(field,nav,cam,ring||task?null:goal,pin)
  text($('footName'),nav.limit?'風の境界':current===harbour?'大環港上空':current.title+' 上空')
  text(stat.firstElementChild,'高度 '+round(p.y)+' m')
  text(stat.lastElementChild,round(nav.speed)+' m/s')
  if(prefs.map)paintGrid(grid,cam,nav,ring?.ready?{mark:ring.marks[ring.index]?.centre||current.centre}:goal||choice)
  $('skyBoost').hidden=!book?.boost||!!ring||!!task
  if(!$('skyBoost').hidden)text($('skyBoost'),'追い風　'+book.boost+' 秒')
  if(ring?.ready){
   for(const t of tags)t.hidden=true
   choice=null;$('footAct').hidden=true
   ringInfo(ring,nav,cam);return
  }
  if(task){
   const place=task.to.site
   text(routeBox.querySelector('small'),task.style==='land'?'もうすぐ着地':task.style==='launch'?'スタート地点へ':(task.cab?'臨時便　':'目的地まで　')+distanceLabel(task.to.eye.distanceTo(p)))
   text(routeBox.querySelector('b'),task.style==='launch'?'風の輪くぐり':place.id<0?'大環港':place.code+'　'+place.title)
   text(routeBox.querySelector('strong'),Math.ceil(task.duration-task.age)+' 秒')
   routeBox.querySelector('i').style.transform='scaleX('+task.t+')'
   const angle=heading(task.to.eye.x-p.x,task.to.eye.z-p.z)-nav.options.yaw
   $('airBearing').style.transform='rotate('+(angle-pi*.25)+'rad)'
  }
  const pool=[]
  cam.getWorldDirection(dir)
  for(let j=-1;j<grid.sites.length;j++){
   const s=grid.site(j),important=goal===s
   if(task&&!important)continue
   if(j<0)spot.set(0,95,0);else spot.copy(s.mark)
   const dist=p.distanceTo(spot)
   if(dist>1000&&!important||dist<max(s.s*29,8))continue
   projected.copy(spot).sub(p)
   const facing=dir.dot(projected)/dist
   if(facing<.39)continue
   projected.copy(spot).project(cam)
   if(projected.z<0||projected.z>=1)continue
   const x=(projected.x+1)*w*.5,y=(1-projected.y)*h*.5
   if(x<69||x>w-69||y<top+25||y>h-114)continue
   if(x<w*.25&&y<top+66)continue
   if(j>=0&&!important){
    const a=p.x-spot.x,b=p.z-spot.z,t=clamp((a*p.x+b*p.z)/(a*a+b*b||1))
    if(t>.03&&t<.98&&hypot(p.x-a*t,p.z-b*t)<193&&p.y+(spot.y-p.y)*t<180)continue
   }
   const score=(1-facing)*2.9+dist*.00016-(important?1:0)
   pool.push({s,x,y,score,dist})
  }
  pool.sort((a,b)=>a.score-b.score)
  const entries=[],cap=w<540?1:w<920?2:3
  for(const q of pool){
   if(entries.length>=cap)break
   q.offset=0
   if(abs(q.x-w/2)<185&&q.y>h/2-49&&q.y<h/2+88){
    const target=h/2-49
    if(target<top+23)continue
    q.offset=round(q.y-target);q.y=target
   }
   if(entries.some(t=>abs(t.x-q.x)<182&&abs(t.y-q.y)<67))continue
   entries.push(q)
  }
  choice=goal||entries[0]?.s
  if(!choice){
   const around=nav.nearest()
   choice=around===nav.options.source?grid.site(around.id<0?around.services[0]:around.next[0]):around
  }
  for(const [i,e] of tags.entries()){
   const q=entries[i];e.hidden=!q||!!(task&&(task.t>.798||task.style==='launch'))
   if(e.hidden)continue
   const {x,y,dist,s}=q
   e.classList.toggle('aim',i===0);e.classList.toggle('cargo',job?.to===s.id)
   e.dataset.id=s.id;e.style.setProperty('--lead',q.offset+'px')
   e.style.transform='translate3d('+round(x)+'px,'+round(y)+'px,0) translate(-50%,-100%)'
   e.style.setProperty('--city',s.id<0?'#ffb441':'#'+s.d.accent.toString(16).padStart(6,'0'))
   text(e.querySelector('b'),s.title);text(e.querySelector('small'),distanceLabel(dist));text(e.querySelector('em'),s.code)
  }
  if(!task&&choice){
   $('footAct').hidden=false
   text($('footDest'),choice.title+(goal?'へ自動飛行':'へ飛ぶ'))
   text($('footNum'),choice.id<0?'':choice.code)
  }
 }
 return {state,draw,ringState,cargo,resetInput,glide,get gliding(){return gliding},button:local,get selected(){return choice}}
}

