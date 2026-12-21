// The viewfinder is a camera on the same site as the walking player. A stop
// changes the actual town before moving the lens. No catalogue images here.
import {T,V,PI,S,C} from './primitives.mjs'
import {say,place,htmlText} from './language.mjs'
import {gardens} from './borough-layout.mjs'
import {returnsAt} from './the-return-bloom.mjs'
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
const mix=(a,b,t)=>a+(b-a)*t
const hero=[24,23,467,44,43,26,12,50,28,19,6,1,7,3,38,500,0,4,10,2,21,32,18,36,22,27,41,16,46,15,8,5,49,29,40,13,34,25,42]
import {circuit,kindAt,districts} from './sky-contours.mjs'
hero.splice(3,0,...circuit)
import {meet} from './craft-visit.mjs'
const seen=new Set(hero)
const run=hero.concat(Array.from({length:501},(_,i)=>(i*229+467)%501).filter(t=>!seen.has(t)))
export const nextPort=t=>run[(run.indexOf(t)+1)%run.length]||run[(run.indexOf(t)+2)%run.length]
const fmt=t=>String(t).padStart(3,'0')
const ic=(name)=>({
 play:'<path fill="currentColor" d="M7 4l13 8-13 8Z"/>',
 left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 zoom:'<circle cx="9.7" cy="9.7" r="6.8"/><path d="m15 15 6 6M6.6 9.7h6.2M9.7 6.6v6.2"/>',
 spin:'<path d="M6 5a9 9 0 1 1-3 7m0-8v6h6"/><path d="M12 8v4l3 2"/>',
 snap:'<rect x="2" y="6" width="20" height="15" rx="3"/><path d="m7 6 2-3h6l2 3"/><circle cx="12" cy="13" r="4"/>',
 eye:'<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="4"/>',
 leave:'<path d="M6 6l12 12M18 6 6 18"/>',
 day:'<circle cx="12" cy="12" r="5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 walk:'<circle cx="13" cy="4" r="2"/><path d="m4 13 3-4 5-2 4 5 4 1m-8-6-2 8 6 2 1 5m-7-7-2 4-4 2"/>',
 shuffle:'<path d="M3 6h3q3 0 6 6t6 6h3m-3-3 3 3-3 3M3 18h3q3 0 6-6t6-6h3m-3-3 3 3-3 3"/>'
})[name]
function btn(code,key,label,kbd='',short=false){
 const l=htmlText(label)
 return '<button type="button" title="'+l+'" aria-label="'+l+'" data-yo="'+code+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+ic(key)+'</svg>'+(short?'':'<span>'+l+'</span>')+(kbd?'<kbd>'+kbd+'</kbd>':'')+'</button>'
}
const times=[525,1028,1115,1224,305]
const v=(x,y,z)=>new T.Vector3(x,y,z)
export function album(ctx,player,notes,switchTo,portSignal=()=>{},throughGlass=()=>{}){
 const {W}=ctx
 let town=0,at=0,lens=0,when=0,slide=0,target=0,from=0,age=0,stepped=false
 let action=0,prev=-1,signal=-8,opened=false,mode=-1,reduceMotion=false,followFrom=null
 let rolling=null,lastFlight=-99,trail=null
 const cadence=.632,lead=.516
 function reelButton(){
  const button=player.querySelector('[data-yo="view-reel"]')
  if(!button)return
  const name=rolling?say('止める','Stop'):say('12コマ上映','Play all 12')
  button.title=button.ariaLabel=name
  button.querySelector('span').textContent=name
  button.querySelector('svg').innerHTML=rolling?'<path fill="currentColor" d="M6 6h12v12H6Z"/>':ic('play')
  button.setAttribute('aria-pressed',String(!!rolling))
 }
 function stop(freeze=false){
  if(rolling){rolling.sound?.stop();rolling=null;reelButton()}
  if(freeze){from=slide;target=Math.round(slide);age=0;stepped=true}
 }
 function runFilm(){
  if(rolling){stop(true);return}
  lens=1;stepped=true;when=at;lastFlight=-99;trail=null
  const tune=ctx.festival.data.song.slice(0,12)
  rolling={start:at,previous:slide,sound:notes.celesta(tune,cadence,lead),elapsed:0}
  reelButton()
 }
 function progress(){
  if(!rolling)return
  // Each pin is stationary for the exposed part of the frame. The
  // shutter is dark as the gear advances to the next photograph.
  const cut=rolling
  const seconds=cut.sound?cut.sound.age()+lead:at-cut.start
  const t=cut.elapsed=Math.max(cut.elapsed,Math.min(seconds,cut.elapsed+.219))
  const exposure=(t-lead)/cadence
  const k=Math.floor(exposure),frame=exposure-k
  target=Math.max(0,Math.min(k+1,11))
  slide=exposure<0?mix(cut.previous,0,ease(t/lead)):Math.min(11,k+ease((frame-.647)/.352))
  if(reduceMotion)slide=Math.round(slide)
  // Keep each musical beat and its subject when the viewer requests
  // less motion. Hold the compositions instead of orbiting the subjects.
  lens=reduceMotion?(t<2.12?1:t<3.96?2:t<5.612?3:4):(t<2.316?1:t<4.331?2:t<5.476?3:4)
  if(t>11.167){
    lastFlight=at-t;trail=at;stop();from=slide=target=11;when=at;age=0
  }
 }
 function reset(which){
  stop();lastFlight=-99;trail=null
  town=which;at=0;lens=0;when=0;age=0;from=target=slide=0
  action=0;stepped=false;prev=-1;signal=-8;opened=false;mode=-1;followFrom=null
 }
 function chrome(){
  const head=htmlText(place(W,town)),p=town===23,moon=town===24,orchard=town===467
  let title=p?say('花の帰り便','A flower on the last train'):moon?say('星降りの天文台','Starfall Observatory'):orchard?say('空に実る梨','Pears above the clouds'):head
  let sub=p?say('手回し映写機','Hand projector'):moon?say('夜間郵便 418','Night Post 418'):orchard?say('リリベルのふるさと','Lily’s home town'):say('風待ち群島','Kazemachi Islands')
  let primary=p?say('一コマ送る','Next frame'):moon?say('屋根をひらく','Open the dome'):orchard?say('収穫の鐘','Harvest bells'):town===0?say('港の花火','Port fireworks'):say('街に合図する','Signal this town')
  const panel=p?'<div class="sky-spool" role="group" aria-label="'+say('映写機の十二コマ','The twelve plates')+'">'+Array.from({length:12},(_,i)=>'<button data-yo="frame-'+i+'" aria-label="'+say('第'+(i+1)+'コマ','Frame '+(i+1))+'"><b></b></button>').join('')+'</div>':''
  const stop=circuit.indexOf(town),kind=kindAt(town-1)
  if(kind>=0&&!orchard)sub=(stop>=0?(stop+1)+'/10　':'')+say(...districts[kind].slice(0,2))
  const choose=[24,23,467].map((id,i)=>{
   const l=[[ '天文台','Observatory'],['花の映写機','Flower reel'],['果樹園','Orchard']][i]
   const full=say(...l),compact=say(l[0],['Dome','Reel','Pears'][i])
   return '<button type="button" data-yo="view-'+id+'" aria-pressed="'+(id===town)+'" aria-label="'+full+'"><small>'+fmt(id)+'</small><span class="sky-full">'+full+'</span><span class="sky-short">'+compact+'</span></button>'
  }).join('')
  const left=btn('view-previous','left',say('前の街','Previous town'),'',true)
  const right=btn('view-next','right',say('次の街','Next town'),'',true)
  player.innerHTML='<section class="island-window" aria-label="'+say('空の名所を巡る','Island viewpoints')+'"><nav>'+left+choose+right+
  btn('view-mix','shuffle',say('まだ見ぬ街','Surprise me'),'',true)+'</nav><div class="sky-actions">'+
  (town?'<button type="button" class="kz-meet kz-lane" data-yo="view-avenue">'+say('商店街','Shops')+'</button>':'')+
  (town?'<button type="button" class="kz-meet" data-yo="view-story">'+say('街の手しごと','Meet a maker')+'</button>':'')+
  btn('view-day','day',say('時刻を変える','Time of day'),'',true)+
  btn('camera','snap',say('写真を保存','Take a photo'),'',true)+btn('close','leave',say('戻る','Close'),'',true)+'</div>'+
  '<div class="sky-feature"><div><small>№ '+fmt(town)+'　／　'+sub+'</small><h3>'+title+'</h3></div>'+
  '<div class="sky-focus">'+panel+'<div>'+
  (p?btn('view-reel','play',say('12コマ上映','Play all 12'),'R'):'')+btn('view-pulse',p?'spin':moon?'eye':orchard?'spin':'zoom',primary,'E')+
  btn('view-lens','zoom',say('視点','View'),'K')+btn('view-walk','walk',say('街へ降りる','Walk here'))+'</div></div></div></section>'
  prev=-1;mode=-1;domeLabel();reelButton()
 }
 function domeLabel(){
   if(town!==24)return
   const ready=at-action>=3.593
   const next=opened?(ready?2:1):0
   if(mode===next)return
   const b=player.querySelector('[data-yo="view-pulse"]')
   if(!b)return
   const title=next===2?say('星をのぞく','Look inside'):next===1?say('屋根が開きます','Opening…'):say('屋根をひらく','Open the dome')
   b.title=b.ariaLabel=title
   b.querySelector('span').textContent=title
   b.setAttribute('aria-disabled',String(next===1))
   b.dataset.dome=['closed','opening','ready'][next]
   mode=next
 }
 function resume(){
   if(town!==24)return
   lens=1;when=at;opened=true;action=at-7.68;followFrom=null;domeLabel()
 }
 function enter(n){reset(n);chrome()}
 function advance(v=1){
  let n=run.indexOf(town),next=run[(run.length+n+v)%run.length]
  switchTo(next)
 }
 function choosePlate(n){
   stop();trail=null;lastFlight=-99
   if(lens===0){lens=1;when=at}
   from=slide;target=Math.max(0,Math.min(11,n))
   age=0;stepped=true
   notes.hit('tap')
 }
 function pulse(){
  if(town===23){choosePlate((Math.round(stepped?target:slide)+1)%12);return}
  if(town===24){
    if(opened){if(at-action>=3.593)throughGlass();return}
    opened=true;followFrom=lens===0&&!reduceMotion?true:null;lens=1;when=at;action=at-(reduceMotion?5.18:0)
    domeLabel();notes.phrase([2,6,7,4],.214,.721);return
  }
  if(town===467){action=at;lens=lens===3?3:1;when=at;notes.phrase([0,4,7,9,12,7],.127,.736);return}
  if(!town)portSignal()
  signal=at;when=at;notes.phrase([0,4,7,11,14,16],.127,.711)
 }
 function click(k){
  if(k==='view-story'&&town){meet(W,town,notes,switchTo,nextPort(town));return true}
  if(k==='view-previous'||k==='view-next'){advance(k==='view-previous'?-1:1);return true}
  if(k==='view-mix'){advance(1+Math.floor(Math.random()*500));return true}
  if(/^view-\d{1,3}$/.test(k)){let n=Number(k.slice(5));if(n<=500){if(n===town){reset(town);chrome()}else switchTo(n)}return true}
  if(/^frame-\d{1,2}$/.test(k)&&town===23){choosePlate(Number(k.slice(6)));return true}
  if(k==='view-reel'&&town===23){runFilm();return true}
  if(k==='view-pulse'){pulse();return true}
  if(k==='view-day'){
   const a=times.findIndex(t=>Math.abs(t-ctx.minute())<16)
   ctx.setTime(ctx.state.day??1,times[(a+1)%times.length],1,true)
   notes.hit('tap');return true
  }
  if(k==='view-lens'){if(rolling)stop(true);trail=null;followFrom=null;lens=(lens+1)%(town===23?5:town===24||town===467?4:3);when=at;notes.hit('tap');return true}
  return false
 }
 function key(e){
   if(e.code==='Space'&&e.target?.closest?.('button'))return true
   if(e.code==='KeyR'&&town===23){e.preventDefault();if(!e.repeat)click('view-reel');return true}
   const selected={ArrowLeft:'view-previous',ArrowRight:'view-next',KeyK:'view-lens',KeyE:'view-pulse',KeyT:'view-day',KeyI:'close',Space:'view-pulse'}[e.code]
   if(!selected||selected==='close')return false
   e.preventDefault()
   if(!e.repeat)click(selected)
   return true
 }
 const point=(r,q,a,b,c)=>r.world.place(v(q.x+q.k*(a*C(q.angle)+b*S(q.angle)),q.y+q.k*c,q.z+q.k*(b*C(q.angle)-a*S(q.angle)))).toArray()
 function view(r,time,n,dt,vertical,reduced){
  at=n;reduceMotion=reduced;domeLabel()
  const t=reduced?0:n,local=reduced?0:Math.max(0,n-when)
  age+=dt
  const wait=(1-C(t*.614))*.5
  if(town===23){
    if(rolling)progress()
    else if(stepped)slide=mix(from,target,ease(age/(reduced?.03:.159+.035*Math.abs(from-target))))
    else slide=11*(.5-.5*C(t*.82))
    let j=Math.round(slide)
    if(j!==prev){
      const a=player.querySelectorAll('.sky-spool button')
      for(let i=0;i<a.length;i++)a[i].setAttribute('aria-pressed',String(i===j))
      prev=j
    }
  }
  const mount=gardens[town]
  const q=mount||{x:0,y:0,z:0,k:1,angle:0}
  function p(x,z,y){return point(r,q,x,z,y)}
  function show(from,to,fov){
    const s=vertical?1.32:1
    if(vertical){from=from.map((e,i)=>to[i]+s*(e-to[i]))}
    const a=from.slice()
    if(vertical){a[1]-=(a[1]-to[1])*.31}
    return [a,to,vertical?Math.min(95,fov+22.5):fov]
  }
  if(mount){
    const m=town===24
    if(lens===0){
     let a=m?-.717+.759*S(.182*t+.471):town===23?.515+.731*S(.185*t):-.091+.912*S(.22*t)
     if(vertical)a+=.157
     const d=(m?142.641:83.319)+(m?9.6:8.9)*C(t*.381)
     return show(p(d*S(a),d*C(a),(m?37.511:25.617)+wait*12),p(0,0,m?14.236:town===23?14.313:11.749),m?42.81:43.66)
    }
    if(town===23){
     let [X,Y,Z,K,A]=returnsAt
     const proj=(x,z,y)=>p(X+K*(C(A)*x+S(A)*z),Z+K*(C(A)*z-S(A)*x),Y+K*y)
     const s=S(local*.71)
     const rt=rolling?.elapsed
     if(rolling&&reduced){
       if(lens===1)return show(proj(.107,4.272,1.401),proj(.058,.147,.879),36.917)
       if(lens===2)return show(proj(.016,1.369,.935),proj(.014,.227,.771),36.311)
       if(lens===3)return show(proj(1.829,1.493,1.983),proj(1.876,-.447,1.719),36.414)
     }
     if(rolling&&!reduced){
       if(lens===1){
         const m=ease(rt/2.332)
         return show(proj(.471-.642*m,4.624-.917*m,1.328+.097*m),proj(.055,.121,.878),36.917)
       }
       if(lens===2){
         const m=ease((rt-2.316)/2.032)
         return show(proj(-.071+.127*m,1.47-.347*m,.972-.058*m),proj(.013,.227,.771),36.311)
       }
       if(lens===3){
         const m=ease((rt-4.331)/1.16)
         return show(proj(1.954-.24*m,1.494-.071*m,1.824+.253*m),proj(1.876,-.447,1.719),36.414)
       }
     }
     if(lens===1)return show(proj(-.124+.396*s,3.734,1.462+.115*s),proj(.018,.18,.903),36.17)
     if(lens===2)return show(proj(.046*s,1.308,1.117+.04*s),proj(0,.229,.708),39.28)
     if(lens===4){
      if((rolling||trail!==null)&&reduced){
        return show(p(40.441*S(1.203),40.441*C(1.203)-6,61.49),p(0,-6,31.46),45.39)
      }
      if((rolling||trail!==null)&&!reduced){
        const u=(rt??(11.167+at-trail))-5.476,x=ease(u/5.691),a=.393+1.737*x+.26*S(.432*Math.max(0,u-5.691))
        const d=32.84+19.621*x,h=46.313+11.794*S(PI*x)+3.556*x
        return show(p(d*S(a),d*C(a)-6,h),p(0,-6,34.619-5.377*x),45.39)
      }
      let a=.634*S(.453*local)+.631
      return show(p(31.913*S(a),31.913*C(a)-6,38.614+3.792*S(local*.369)),p(0,-6,32.243),47.183)
     }
     return show(proj(2.033+.242*s,1.281,1.92),proj(1.876,-.447,1.733),35)
    }
    if(m){
     if(lens===1){
       const near=show(p(-24+21*S(t*.333),59,40+6*C(t*.268)),p(0,0,29.352),41.1)
       if(!followFrom||local>=1.419)return near
       const a=-.717+.759*S(.182*t+.471)+(vertical?.157:0),d=142.641+9.6*C(t*.381)
       const wide=show(p(d*S(a),d*C(a),37.511+wait*12),p(0,0,14.236),42.81)
       const w=ease(local/1.419)
       const link=i=>wide[i].map((x,j)=>mix(x,near[i][j],w))
       return [link(0),link(1),mix(wide[2],near[2],w)]
     }
     if(lens===2)return show(p(-18.453+14*S(t*.283),66.887,14.241),p(0,0,14.361),35.2)
     const a=time*.208+.228
     const x=39.624*S(a),z=39.624*C(a),y=24.315+4.235*S(a*2)
     return show(p(x+11*S(a)+9*C(a),z+11*C(a)-9*S(a),y+3.46),p(x,z,y+.677),36.68)
    }
    if(lens===1)return show(p(-29+9.52*S(local*.34),46.59,20.9+3.9*S(local*.51)),p(-1.45,1,16.44),42.13)
    if(lens===3){
     const kick=.638*ease((at-action-.34)/5.37),a=time*.184-.761+kick
     const follow=(r,h,d=0)=>p(r*S(a)+d*C(a),r*C(a)-d*S(a),h)
     return show(follow(24.944+1.2*C(local*.241),16.13+1.214*S(local*.514),3.321),follow(17.627,15.103),39.7)
    }
    return show(p(42+7*C(local*.37),6.37+18*S(local*.371),24.87),p(0,0,12.548),49.68)
  }
  if(!town){
    const a=.187+.583*lens+.282*S(t*.181),b=[828,624,1440][lens]
    return show(p(S(a)*b,C(a)*b,[271,126,811][lens]+63*wait),p(0,0,lens===2?42:129),[46,45,50][lens])
  }
  if(town>50){
    const k=kindAt(town-1)
    // Keep the lower lens between the station viaduct and the craft plaza.
    const a=lens===1?[1.18,-1.24,1.15,-1.28,-1.22,.97,-1.08,1.24,-.59,1.31][k]+.136*S(t*.18):
     [.81,-.81,.42,-.33,-.82,.62,-.59,.27,-.66,.73][k]+.46*S(t*.157)
    const d=[149,129,83][lens]
    const from=p(d*S(a),-12+d*C(a),[46,-17,148][lens]+6*wait)
    return show(from,p(0,-12,[-6,-13,-2][lens]),[53,55,55][lens])
  }
  const pivot=r.level.pads[0],hub=town===3?-38:town===6?-17:pivot.z
  const d=[64,37,103][lens],a=.414+.868*S(.192*t+.228*lens)
  return show(p(d*S(a),hub+d*C(a),[26,16,73][lens]+(lens===2?11:6)*wait),p(0,hub,[9.58,12.188,5][lens]),[45,45,52][lens])
 }
 return {enter,chrome,view,click,key,resume,stop,get reel(){
   if(town!==23)return null
   if(reduceMotion)return lens===4&&slide===11&&(rolling||trail!==null)?7.736:null
   return rolling?.elapsed??(at-lastFlight<13.5?at-lastFlight:null)
 },get feature(){return town===24&&!opened?0:at-action},get cinemaFeature(){return at-action},get signal(){return at-signal},get frame(){return town===23?slide:null},get read(){return {town,at,lens,slide,target,stepped,opened,mode,film:rolling?.elapsed??null}}}
}
