// A little bowl of stars: everything is measured in bowl coordinates. Touch,
// a pen and the keyboard all use the same spatial catch test.
import {dyes,hex} from './hanabi.mjs'
import {rng} from './primitives.mjs'
import {clamp,wave,topicFor} from './route.mjs'
import {$,say,english} from './language.mjs'
import {icon} from './symbols.mjs'
const {sin:S,cos:C,PI,abs,pow,hypot,max,min}=Math,turn=2*PI
const JP=['夕焼け金魚','波しぶき','はちみつ星','野ばら','藤の尾','若草','真珠流星','孔雀草','紅葉にしき','星くず姫']
const EN=['Sunset','Sea spray','Honey star','Wild rose','Wisteria','Meadow','Little pearl','Peacock','Maple','Star princess']
export const species=i=>say(JP[i],EN[i])
export const pigment=i=>hex(dyes[i][1])
function patch(c,f){c.beginPath();f(c);c.fill()}
function oval(c,x,y,a,b,col,angle=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,angle,0,turn);c.fill()
}
function stroke(c,p,w,col){c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(p))}
function shape(c,p,col){c.fillStyle=col;c.fill(new Path2D(p))}
export function fish(c,x,y,angle,w,q,t){
 const first=pigment(q),second=hex(dyes[q][2])
 c.save();c.translate(x,y);c.rotate(angle);c.scale(w,w)
 oval(c,-6,7,23,11,'#010e2d77')
 c.save();c.translate(-12,0);c.rotate(.32*S(t*6+q))
 shape(c,'M0 0Q-16 -18 -30 -13Q-17 -6 -24 1Q-14 4 -31 14Q-10 18 0 0Z',second)
 for(let s of [-1,1])stroke(c,'M0 0Q-9 '+s*5+' -24 '+s*11,1.25,first)
 c.restore()
 for(let s of [-1,1]){
  c.save();c.scale(1,s);c.rotate(.087*S(7*t+q))
  shape(c,'M-4 6 Q-13 11 -9 18 Q3 15 6 5Z',second);c.restore()
 }
 let a=c.createLinearGradient(0,-10,0,10)
 a.addColorStop(0,'#ffefd4');a.addColorStop(.42,first);a.addColorStop(1,second)
 shape(c,'M-20 0C-10 -5 -4 -14 9 -10C24 -8 24 8 9 10C-4 14 -10 5 -20 0Z',a)
 oval(c,-3,-3,6,4,'#fff3a4cd',.4);oval(c,5,4,4.3,3,'#fffbf27d',-.45)
 for(let s of [-1,1]){
   oval(c,13,6*s,3.25,3.1,'#fffde0');oval(c,14,5.83*s,2.22,2.39,'#0d2443')
   oval(c,14.4,5.5*s,1,1,'#fbfcff')
 }
 c.restore()
}
export function netGame({host,ctx,book,sound,redraw}){
 const canvas=$('yo-pond'),c=canvas.getContext('2d'),{width:w,height:h}=canvas,n=ctx.state.t
 const start=performance.now()*.001,r=rng(n*133+82198),m={x:w*.5,y:h*.5},rings=[],got=[]
 const family=topicFor(n)
 const school=Array.from({length:14},(_,i)=>({i,phase:turn*r(),b:r(),period:r()*.313+.398,z:r(),scale:1+r()*.421,q:i===10?0:(family+[0,1,0,2,4,0,1,2,6,9,0,3,1,8][i])%10,live:true}))
 const dots=Array.from({length:126},()=>[r(),r(),r(),r()])
 let elapsed=0,play=false,t0=0,last=0,done=false,combo=0,best=0,once=false,next=0,rest=0,frame=0,stamp=0
 const dur=18
 function timed(){
   if(done||play)return
   t0=elapsed;play=true;$('yo-pondstart').disabled=true
   $('yo-fhint').textContent=say('ひかる輪で魚をすくってね。','Scoop fish inside the gold net.')
   canvas.focus({preventScroll:true})
 }
 function finish(){
   if(done)return
   done=true;play=false;stamp=performance.now()
   const total=got.length,prev=book.data.best
   book.data.best=max(total,prev)
   if(total){book.stamp('fish');sound.hit('good')}else book.save()
   $('yo-fhint').textContent=total?say(species(got.at(-1))+'が海の回廊までついてきます。',species(got.at(-1))+' will follow you through the reef.'):say('次は、泳ぐ先をねらってみて。','Try aiming a little ahead of a fish.')
   $('yo-pondstart').textContent=say('もう一回','Play again');$('yo-pondstart').disabled=false
   $('yo-catchbest').textContent=String(book.data.best)
   $('yo-pondend').hidden=true
   $('yo-reefvisit').hidden=!total
 }
 function updatePos(e){
   const b=canvas.getBoundingClientRect()
   m.x=clamp((e.clientX-b.left)*w/b.width,0,w)
   m.y=clamp((e.clientY-b.top)*h/b.height,0,h)
 }
 function cast(){
  if(done||elapsed<next)return
  if(!play)timed()
  next=elapsed+.207
  const up=school.filter(a=>a.live&&hypot(a.x-m.x,a.y-m.y)<57)
  rings.push({x:m.x,y:m.y,life:elapsed,caught:up.length})
  if(!up.length){combo=0;sound.hit('miss');return}
  for(const f of up){
    f.live=false;got.push(f.q);book.data.caught[f.q]++;book.data.fish=f.q
  }
  combo++;best=max(combo,best);sound.bell(up.at(-1).q%8,.01,.89)
  if(!once){book.stamp('fish');once=true}else book.save()
  $('yo-fhint').textContent=species(up.at(-1).q)+(up.length===1?'':' × '+up.length)+(combo>=2?'  ·  '+combo+say('連続',' combo'):'')
  $('yo-nfish').textContent=String(got.length)
  if(got.length===school.length)finish()
 }
 const move=e=>{e.preventDefault();updatePos(e)}
 canvas.onpointermove=move;canvas.onpointerdown=e=>{move(e);cast()}
 function tick(now){
   const when=now*.001-start
   if(!done&&document.visibilityState==='visible')elapsed+=min(.089,max(0,when-last))
   last=when
   const t=elapsed,timer=play?dur-(t-t0):done?0:dur
   if(timer<=0&&!done)finish()
   if($('yo-timer'))$('yo-timer').textContent=String(max(0,Math.ceil(timer)))
   if(done&&now-stamp>680)return
   if(now<frame+23)return
   frame=now
   const sky=c.createLinearGradient(0,0,0,h)
   sky.addColorStop(0,'#12567d');sky.addColorStop(.44,'#0b8491');sky.addColorStop(1,'#062954')
   c.fillStyle=sky;c.fillRect(0,0,w,h)
   c.lineWidth=1.5
   for(let [x,y,d,a] of dots){
     const px=x*w+.017*w*S(t*.65+a*19.8),py=y*h+S(t+5.44*x)*5
     c.strokeStyle='rgba(149,250,235,'+(.06+.12*d)+')';c.beginPath();c.ellipse(px,py,8+47*a,3+9*a,.06,0,turn);c.stroke()
     oval(c,px,py,d*2.5+.4,d*2.5+.5,'rgba(244,255,215,'+(.23+.51*abs(S(t+d*7.98)))+')')
   }
   for(let i=0;i<7;i++){
     let x=i%2?(i*237)%w:700-i*87,y=i%2?5+11*i:h-10-i*3
     c.fillStyle=i%2?'#13705a':'#0e7961';c.beginPath();c.moveTo(x,y);c.arc(x,y,34+19*C(i)+4*C(t*.3+i),.23+i,5.855+i);c.closePath();c.fill()
     if(i%3===0)for(let j=0;j<6;j++){let a=j*turn/6;oval(c,x+11*S(a),y+11*C(a),6,12,'#ffb49a',-a)}
   }
   for(let f of school){
     if(!f.live)continue
     const a=t*f.period+f.phase,rx=w*(.249+.177*f.b),ry=h*(.17+.223*f.z)
     f.x=w*.5+rx*S(a);f.y=h*.5+ry*C(a*1.26+f.phase)
     fish(c,f.x,f.y,Math.atan2(-ry*1.26*S(1.26*a+f.phase),rx*C(a)),f.scale,f.q,t)
   }
   while(rings[0]&&t-rings[0].life>.58)rings.shift()
   for(let p of rings){
     const k=(t-p.life)/.58
     c.globalAlpha=1-k;c.strokeStyle=p.caught?'#fff8ae':'#fda09b';c.lineWidth=4
     c.beginPath();c.arc(p.x,p.y,49+56*k,0,turn);c.stroke();c.globalAlpha=1
   }
   c.save();c.translate(m.x,m.y);c.rotate(.43)
   c.fillStyle='#ffb04e';c.fillRect(-5,53,10,140)
   oval(c,0,0,58,58,'#fff5bf21');c.beginPath();c.arc(0,0,57,0,turn);c.strokeStyle='#ffde7b';c.lineWidth=5;c.stroke()
   c.clip()
   c.strokeStyle='#fff7b67a';c.lineWidth=1.32
   for(let i=-4;i<=4;i++)for(let d of [-1,1]){
    c.beginPath();c.moveTo(15*i-26*d,-60);c.lineTo(15*i+26*d,60);c.stroke()
   }
   c.restore()
   if(done){
    c.fillStyle='#06142ba3';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#ffde8f';c.font='bold 64px Georgia,serif'
    c.fillText(got.length+' / '+school.length,w/2,h*.5)
    c.font='600 24px "Yu Gothic UI",sans-serif';c.fillStyle='#fff6e5'
    c.fillText(say('すくった星魚　·　最高 '+best+' 連続','Fish caught  ·  Best combo ×'+best),w/2,h*.64)
   }
 }
 function key(e){
   if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Space'].includes(e.code))return false
   e.preventDefault()
   if(e.code==='Space'){if(!e.repeat)cast();return true}
   if(done)return true
   m.x=clamp(m.x+(e.code==='ArrowLeft'?-24:e.code==='ArrowRight'?24:0),0,w)
   m.y=clamp(m.y+(e.code==='ArrowUp'?-24:e.code==='ArrowDown'?24:0),0,h)
   return true
 }
 tick(performance.now()+54)
 return {tick,key,action(k){if(k==='pondstart'){if(done)redraw('fish');else timed();return true}if(k==='pondend'){finish();return true}},
  close(){if(got.length&&!done)finish()}}
}
