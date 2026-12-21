// SPDX-License-Identifier: MIT
import {say as tr,english} from './language.mjs'
import {fortune,hex,districtKind,journal,dateKey} from './street-life.mjs'
import {createGame as morning} from './morning.mjs'
import {createGame as evening} from './evening.mjs'
const {sin,cos,PI,min,max,hypot}=Math
const ink='#123c47',cream='#fff3cf',honey='#ffba4a',red='#fb674f',mint='#54c9b1'
function dot(c,x,y,r,col,ry=r){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,0,0,2*PI);c.fill()
}
function line(c,x,y,X,Y,w,col){
 c.lineCap='round';c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function base(c,a='#e1f4e8',b='#ffdab1'){
 const bkg=c.createLinearGradient(0,0,0,324);bkg.addColorStop(0,a);bkg.addColorStop(1,b)
 c.fillStyle=bkg;c.fillRect(0,0,360,324)
 for(let i=0;i<6;i++)for(let j=0;j<7;j++)dot(c,30+60*i,22+47*j,2.3,'#ffffff66')
}
function text(c,s,x,y,w,col=ink){c.fillStyle=col;c.font='bold '+w+'px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)}
// Time the three tasting notes to pass the gold mark. Misses are free.
function kitchen(g){
 const paint=g.colors,tempo=.65+g.seed%17*.026
 let time=0,ok=0,blink=0,off=g.seed%9,angle=0,done=false
 const mark=()=>-PI/2+((g.seed>>(4*ok))%5-2)*.55
 const dist=()=>Math.acos(Math.max(-1,Math.min(1,cos(angle-mark()))))
 return {
  draw(c,t,dt){
   time=t;if(!done)angle+=dt*tempo*1.37
   base(c,'#c6ebdd','#ffd799')
   dot(c,180,173,133,'#54280725',131)
   for(const [r,col] of [[132,paint[0]],[125,cream],[119,ink],[116,'#fffbef'],[84,'#f6dbb6'],[81,cream]])dot(c,180,160,r,col)
   for(let i=0;i<28;i++){
    const p=2*PI*i/28;dot(c,180+cos(p)*103,160+sin(p)*103,2.9,i%2?paint[1]:honey)
   }
   for(let j=0;j<6;j++){
    const q=off+j*PI/3
    dot(c,180+cos(q)*38,160+sin(q)*38,25,'#d98538')
    dot(c,180+cos(q)*38,156+sin(q)*38,22,j%2?paint[1]:honey)
    dot(c,176+cos(q)*38,149+sin(q)*38,5,'#ffffff8a')
   }
   for(let i=0;i<ok;i++){
    const q=-PI/2+2*PI*i/3,x=180+cos(q)*25,y=160+sin(q)*25
    dot(c,x,y,14,'#fff');dot(c,x,y-2,10,red);dot(c,x+6,y-11,6,mint,3)
   }
   if(!done){
    c.lineWidth=21;c.strokeStyle='#ffab22';c.beginPath();c.arc(180,160,103,mark()-.55,mark()+.55);c.stroke()
    for(let side of [-1,1]){
     const a=mark()+side*.55;dot(c,180+cos(a)*103,160+sin(a)*103,6,cream)
    }
    const x=180+cos(angle)*103,y=160+sin(angle)*103
    line(c,x,y,x+cos(angle)*46,y+sin(angle)*46,10,ink)
    dot(c,x,y,16,ink);dot(c,x,y,12,dist()<.61?mint:cream);dot(c,x-2,y-2,8,red)
   }
   dot(c,180,160,17,ink)
   text(c,done?'✓':ok+'/3',180,160,14,cream)
   if(blink>time&&!done){text(c,tr('もう一周！','One more turn!'),180,306,15)}
  },
  pointer(type){
   if(type!=='down'||done)return
   if(dist()>.645){blink=time+1.07;g.note(55);return}
   g.note([64,67,76][ok]);ok++;angle=mark()+1.94
   if(ok===3){done=true;g.win()}
  },
  hint:()=>tr('スプーンが金色の帯に来たら、画面をタップ。3回で食べごろ。','Tap when the spoon reaches the gold arc. Three tastes make a plate.'),
  progress:()=>ok/3
 }
}
// The pattern is unique to the local postmark. Paint three stripes and hoist it in the street.
function dye(g){
 const colors=[...g.paint,0x1e8c97,0xdf4f55,0xf5ab31]
 let sel=0,bands=[null,null,null],finished=false
 const fills=()=>bands.filter(x=>x!=null).length
 return {
  draw(c,t){
   base(c,'#c6edeb','#edddb5')
   line(c,55,19,305,19,7,ink)
   for(let i=0;i<3;i++){
    const x=66+76*i,col=bands[i]==null?'#fffaf1':hex(colors[bands[i]])
    c.fillStyle='#15334221';c.fillRect(x+3,32,73,164)
    c.fillStyle=col;c.fillRect(x,24,72,165)
    for(let j=0;j<2;j++)line(c,x+13+46*j,16,x+13+46*j,30,5,col)
    c.fillStyle=bands[i]!=null?'#ffffffba':'#c2d2c9'
    for(let row=0;row<10;row++)for(let a=0;a<10;a++)if(+g.stamp[row][a])c.fillRect(x+6+a*6,65+row*6,6.1,6.1)
    for(const y of [147,154,174])line(c,x+4,y,x+68,y,2,'#153c483b')
    for(let j=0;j<6;j++)line(c,x+6+j*12,189,x+6+j*12,197,3,col)
   }
   colors.forEach((p,i)=>{
    const x=42+i*55
    dot(c,x,237,i===sel?24:21,i===sel?ink:'#4672684a');dot(c,x,235,18,hex(p))
    if(i===sel)dot(c,x,235,6,cream)
   })
   line(c,84,292,276,292,42,fills()===3?ink:'#ffffff91')
   text(c,tr('通りに掛ける','Hang it outside'),180,292,16,fills()===3?cream:ink)
  },
  pointer(type,x,y){
   if(finished||type!=='down')return
   if(y>=209&&y<265){sel=max(0,min(5,Math.round((x-42)/55)));g.note(60+sel);return}
   if(x>=61&&x<=297&&y<208){
    bands[max(0,min(2,Math.floor((x-66)/76)))]=sel;g.note(67+sel);return
   }
   if(fills()===3&&y>263&&x>54&&x<306){
    finished=true
    for(let i=0;i<3;i++)journal.colors[g.town*10+i+5000]=colors[bands[i]]
    journal.colors[g.town]=colors[bands[0]]
    g.win()
   }
  },
  progress:()=>finished?1:fills()*.296,
  hint:()=>tr('色を選んで、のれんを3枚染めよう。店先に掛けられます。','Pick a dye, paint all three panels, then hang them on this shop.')
 }
}
// An eight-note music box. One column per beat, a different arrangement in each town.
function chimes(g){
 const keys=[60,62,64,65,67,69,71,72,74,76,77,79,81]
 const song=(journal.tunes[g.town]||g.melody).slice()
 let beat=-1,next=0,time=0,edited=false,heard=false,done=false
 const play=()=>{beat=0;next=time;heard=false}
 return {
  draw(c,t,dt){
   time=t
   if(beat>=0&&time>=next){
    if(beat>=8){beat=-1;heard=true}
    else{g.note(song[beat]);next=time+.261;beat++}
   }
   base(c,'#153355','#167765')
   for(let j=0;j<8;j++){
    const x=33+j*42
    const active=beat===j+1
    line(c,x,27,x,219,3,'#ffffff47')
    const y=214-keys.indexOf(song[j])*15
    line(c,x,y,x,218,9,active?honey:'#8cccc4')
    dot(c,x,y,active?16:13,active?cream:honey);dot(c,x,y,5,ink)
    text(c,String(j+1),x,242,13,cream)
   }
   line(c,38,286,142,286,46,cream);line(c,217,286,322,286,46,heard||edited?honey:'#bed7c9')
   text(c,beat<0?tr('▷ 聴く','▷ Listen'):tr('止める','Stop'),90,286,16)
   text(c,tr('店に残す','Save tune'),269,286,16)
  },
  pointer(type,x,y){
   if(done||type!=='down')return
   if(y>255){
    if(x<177){if(beat<0)play();else beat=-1}
    else if(heard||edited){journal.tunes[g.town]=song.slice();done=true;g.win()}
    else play()
    return
   }
   const i=max(0,min(7,Math.round((x-33)/42)))
   const v=keys[max(0,min(12,Math.round((214-y)/15)))]
   song[i]=v;beat=-1;edited=true;g.note(v)
  },
  hint:()=>tr('金の音玉を上下に置いて、店の旋律を作ろう。「聴く」で試奏できます。','Tap a column to set its pitch. Listen, then save your tune.'),
  progress:()=>done?1:beat>0?beat/8:edited||heard?.88:0
 }
}
export function cabinet({holder,j,data,notes,t,level,finish}){
 const canvas=document.createElement('canvas'),hint=document.createElement('p'),bar=document.createElement('progress')
 hint.className='lane-hint';bar.max=1
 canvas.setAttribute('aria-label',tr('お店の遊び場。矢印で移動、スペースで押す。','Workshop game. Use the arrows to move and space to press.'))
 canvas.setAttribute('role','application')
 canvas.tabIndex=0;canvas.width=720;canvas.height=648
 const c=canvas.getContext('2d',{alpha:false})
 holder.append(canvas,bar,hint)
 let complete=false,alive=true,pid=null,at=0,now=performance.now(),frame,timer
 const kind=districtKind(t),seed=fortune(t,dateKey()+level*7919)
 const shop=data.stores[j],note=n=>notes.chromatic([Math.round(n)-60],.135,.681)
 const config={town:t,kind,seed,level,en:english,colors:shop.paint.map(hex),paint:shop.paint,stamp:data.mail.stamp,melody:data.melody,note,
  win(){
   if(complete)return
   complete=true
   finish(false)
   hint.textContent=tr('できあがり！','Beautifully done!')
   timer=setTimeout(()=>{if(alive)finish(true)},1570)
  }}
 const game=(j===0?(kind<5?morning:evening):j===1?kitchen:j===2?dye:chimes)(config)
 const arrows=new Set()
 let keyDown=null,keyboard=false,kx=180,ky=164
 const clearPad=()=>{
  if(keyDown&&!complete&&alive)game.pointer('cancel',kx,ky)
  keyDown=null;arrows.clear();keyboard=false
 }
 const move=(dx,dy)=>{
  kx=max(1,min(359,kx+dx));ky=max(1,min(323,ky+dy))
  if(keyDown)game.pointer('move',kx,ky)
 }
 const offsets={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
 const keys=e=>{
  if(!alive||complete||pid!==null)return
  const dir=offsets[e.code],press=e.code==='Space'||e.code==='Enter'
  if(!dir&&!press)return
  e.preventDefault();e.stopPropagation();keyboard=true
  if(e.type==='keydown'){
   if(e.repeat)return
   if(dir){move(dir[0]*5,dir[1]*5);arrows.add(e.code)}
   else if(!keyDown){keyDown=e.code;game.pointer('down',kx,ky)}
  }else if(dir)arrows.delete(e.code)
  else if(keyDown===e.code){game.pointer('up',kx,ky);keyDown=null}
 }
 canvas.addEventListener('keydown',keys);canvas.addEventListener('keyup',keys)
 canvas.addEventListener('blur',clearPad)
 canvas.addEventListener('focus',()=>{if(pid===null)keyboard=canvas.matches(':focus-visible')})
 const draw=stamp=>{
  if(!alive)return
  const dt=max(0,min(.065,(stamp-now)/1000));now=stamp;at+=dt
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,360,324)
  if(keyboard&&!complete)for(const code of arrows){
   const [x,y]=offsets[code]
   move(dt*x*163,dt*y*163)
  }
  game.draw(c,at,dt)
  if(keyboard&&!complete){
   c.save();c.setTransform(2,0,0,2,0,0)
   c.beginPath();c.arc(kx,ky,keyDown?7:11,0,2*PI)
   c.lineWidth=5;c.strokeStyle='#082736';c.stroke()
   c.lineWidth=2;c.strokeStyle=keyDown?'#ffce53':'#fff';c.stroke()
   dot(c,kx,ky,2.4,ink);c.restore()
  }
  bar.value=complete?1:game.progress()
  if(!complete&&hint.textContent!==game.hint())hint.textContent=game.hint()
  frame=requestAnimationFrame(draw)
 }
 const send=(ev,type)=>{
  if(!alive||complete)return
  if(type==='down'){if(pid!==null)return;clearPad();pid=ev.pointerId;canvas.setPointerCapture(pid)}
  else if(pid!==ev.pointerId)return
  ev.preventDefault();ev.stopPropagation()
  const box=canvas.getBoundingClientRect()
  game.pointer(type,(ev.clientX-box.left)*360/box.width,(ev.clientY-box.top)*324/box.height)
  if(type==='up'||type==='cancel')pid=null
 }
 for(const ev of ['down','move','up','cancel'])canvas.addEventListener('pointer'+ev,e=>send(e,ev))
 draw(now)
 return ()=>{
  if(!alive)return
  alive=false;arrows.clear();keyDown=null
  if(pid!==null&&canvas.hasPointerCapture(pid))canvas.releasePointerCapture(pid)
  cancelAnimationFrame(frame);clearTimeout(timer)
 }
}
