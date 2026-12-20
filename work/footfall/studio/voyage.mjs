import * as T from 'three'
import {stories} from './chapters.mjs'
import {point,districts,fmt} from './atlas.mjs'
import {gardenSpots,RAIL,MARKET,HALL,arrival} from './places.mjs'
import {tokenPositions} from './harbor.mjs'
import {look} from './navigation.mjs'
const $=s=>document.getElementById(s)
const el=(kind,id,cls)=>{let n=document.createElement(kind);n.id=id;n.className=cls;return n}
const pinShape='<svg aria-hidden="true" viewBox="0 0 24 28"><path fill="#133d53" stroke="#fff" stroke-width="1.8" d="M12 1 23 12 12 26 1 12Z"/><path fill="#ffca58" d="M12 5 19 12 12 20 5 12Z"/><circle cx="12" cy="12" r="3" fill="#14394e"/></svg>'
const undoIcon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 10 9 16M4 10h10a6 6 0 0 1 0 12h-4"/></svg>'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const near=(d,me)=>{
 if(d.id===0)return 3
 if(d.id===HALL)return 3
 if(d.id===MARKET)return me.part?.flower!=null?5:gardenSpots[0]
 return 2
}
export function landing(d,me){
 const id=d.id,k=near(d,me)
 let loc=id===0?tokenPositions(0)[2]:id===RAIL?[.1,7.54,15.18]:id===MARKET?(k===5?[0,-.85,27.9]:[-22,2.1,-3.7]):id===HALL?[0,1.7,4]:tokenPositions(id)[0]
 return {k,anchor:point(d,loc),name:look(d,k)[0]}
}
// One variable-distance guide. It points through the sparsely drawn sky in the
// atlas, but is depth-tested against the real platform in the local scene.
function targetMark(scene){
 const group=new T.Group()
 function add(geometry,color,flat=false){
 const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color,side:T.DoubleSide,fog:false}))
 if(flat)m.rotation.x=-Math.PI/2
 group.add(m);return m
 }
 add(new T.RingGeometry(1.39,1.79,56),0x193e54,true)
 add(new T.RingGeometry(1.46,1.7,56),0xffcd51,true).position.y=.014
 add(new T.RingGeometry(1.46,1.7,56),0xffcd51,true).position.y=-.014
 for(let i=0;i<4;i++){
 const a=i*Math.PI/2
 const m=add(new T.OctahedronGeometry(.23),0xfffbec)
 m.scale.y=.66;m.position.set(1.62*Math.sin(a),.125,1.62*Math.cos(a))
 }
 add(new T.CylinderGeometry(.034,.052,3.24,8),0x21586d).position.y=1.62
 const jewel=add(new T.OctahedronGeometry(.52),0x083c59)
 jewel.position.y=3.74;jewel.scale.y=1.42
 const core=add(new T.OctahedronGeometry(.38),0xffc63c)
 core.position.set(0,3.74,.16)
 const back=core.clone();back.position.z=-.16;group.add(back)
 group.visible=false;group.name='空からの目印';scene.add(group)
 return group
}
export function voyage({scene,cam,me,go,move,clear,skip,where,here,next,visibility}){
 let prev=-1,node=null,signature='',obstacles=[],dirty=true,place=null,pinBox=null
 const target=targetMark(scene)
 const pin=el('button','landHere','hud'),back=el('button','homeward',''),fast=el('button','finishFlight','hud')
 pin.innerHTML=pinShape+'<span></span>';pin.setAttribute('aria-keyshortcuts','F')
 back.innerHTML=undoIcon+'<span></span>';back.setAttribute('aria-keyshortcuts','B')
 fast.textContent='すぐ着く　→';fast.hidden=back.hidden=pin.hidden=true
 fast.onclick=skip
 $('travel').prepend(back)
 // A projected point belongs to one camera viewport. Suppress that point on
 // a viewport change until the new projection is ready, even before resize fires.
 const viewportGuard=document.createElement('style');document.head.append(viewportGuard)
 function guard(){
 viewportGuard.textContent='@media not all and (min-width:'+(innerWidth-1)+'px) and (max-width:'+(innerWidth+1)+'px) and (min-height:'+(innerHeight-1)+'px) and (max-height:'+(innerHeight+1)+'px){#landHere,#pinStem{display:none!important}}'
 }
 guard()
 const stem=el('div','pinStem','hud')
 document.body.append(stem,pin,fast)
 const text=pin.querySelector('span'),returnText=back.querySelector('span')
 const occupied=['.bar','.controls','#tourBar','#travel','#play50','#venue','#hint','.where','#notes','#notice']
 const observer=new ResizeObserver(()=>{dirty=true})
 for(let s of occupied)observer.observe(document.querySelector(s))
 addEventListener('resize',()=>{guard();dirty=true;update()})
 const visible=()=>!document.body.matches('.panel,.drawer,.clean,.atPort')&&$('help').hidden&&!$('passport').open
 function record(old,d){
 if(old.id!==d.id){prev=old.id;signature=''}
 }
 function undo(){
 if(!visible())return
 if(visibility().flight){clear();return}
 if(here()!==0||visibility().riding){move(0);return}
 if(prev>=0)go(districts[prev],0,0,true)
 }
 function land(){
 if(pin.hidden||!visible()||!place)return
 if(place.remote)go(place.remote,12)
 else move(place.k)
 }
 pin.onclick=land;back.onclick=undo
 function measure(){
 dirty=false
 obstacles=occupied.map(s=>document.querySelector(s).getBoundingClientRect()).filter(r=>r.width&&r.height)
 const rc=pin.getBoundingClientRect()
 pinBox=[Math.ceil(rc.width),Math.ceil(rc.height)]
 }
 function safeX(){return pin.classList.contains('skyLabel')?Math.min(135,innerWidth*.45):44}
 function layout(px,py,off){
 const [w,h]=pinBox,xmin=Math.max(8+w/2,safeX()),xmax=innerWidth-xmin,ymin=9+h/2,ymax=innerHeight-ymin
 function fits(x,y,gap=6){
 return !obstacles.some(r=>x+w/2+gap>r.left&&x-w/2-gap<r.right&&y+h/2+gap>r.top&&y-h/2-gap<r.bottom)
 }
 const sign=px<innerWidth*.48?-1:1
 let x,y,best=Infinity
 const consider=(a,b,penalty)=>{
 const X=clamp(a,xmin,xmax),Y=clamp(b,ymin,ymax)
 const cost=penalty+Math.hypot(X-px,Y-py)
 if(cost<best&&fits(X,Y)){best=cost;x=X;y=Y}
 }
 const approach=here()===12
 const gap=place.remote?48:approach?clamp(innerHeight*.215,101,195):60,horiz=w/2+43
 if(approach&&!off)consider(px,py-gap,-gap-50)
 if(!approach&&!place.remote&&where().id===MARKET&&me.part?.flower!=null)consider(px+sign*(horiz+33),py-34,-112)
 for(const [dx,dy,k] of [[0,-gap,where().id===RAIL||where().id===HALL?76:0],[horiz*sign,-22,5],[-horiz*sign,-22,5],[0,gap,17],[horiz*sign,40,14],[-horiz*sign,40,14]])consider(px+dx,py+dy,k)
 if(!Number.isFinite(best)){
 for(let yy=ymin;yy<=ymax;yy+=16)for(let xx=xmin;xx<=xmax;xx+=18)consider(xx,yy,30)
 }
 if(!Number.isFinite(best))return false
 pin.style.setProperty('--x',Math.round(x)+'px');pin.style.setProperty('--y',Math.round(y)+'px')
 if(off)pin.style.setProperty('--angle',Math.atan2(py-innerHeight*.5,px-innerWidth*.5)+'rad')
 const dx=px-x,dy=py-y,dist=Math.hypot(dx,dy)
 stem.hidden=off||dist<28||dist>innerHeight*.45
 if(!stem.hidden){
 stem.style.left=Math.round(px)+'px';stem.style.top=Math.round(py)+'px'
 stem.style.width=Math.round(dist)+'px'
 stem.style.transform='rotate('+Math.atan2(-dy,-dx)+'rad)'
 }
 node={x,y}
 return true
 }
 function hide(){
 target.visible=false;pin.hidden=stem.hidden=true;node=null
 }
 function update(){
 const d=where(),s=here(),{flight,riding,active}=visibility()
 const wide=s===13,local=s===0||s===12||s===11||s===6
 const showBack=(s!==0||prev>=0||riding)&&active&&!flight
 fast.hidden=!flight||!visible()
 if(back.hidden===showBack){back.hidden=!showBack;dirty=true}
 const returnTo=s!==0||riding?'街の全景':prev>=0?'前の街 '+fmt(prev):''
 if(returnText.textContent!==returnTo){returnText.textContent=returnTo;back.title=back.ariaLabel=returnTo+'へ戻る（B）';dirty=true}
 if(!visible()||flight||riding||!active||(!wide&&(!local||d.id>=50))){hide();return}
 const to=wide?next():d.id
 const change=to+'_'+d.id+'_'+s+'_'+(me.part?.flower??'-')
 if(change!==signature){
 signature=change;dirty=true
 if(wide){
 const remote=districts[to]
 place={remote,anchor:remote.center.clone(),k:12,name:stories[to].landmark}
 }else place=landing(d,me)
 const lead=wide?'次の街　':s===12?'着地　':''
 text.textContent=wide?fmt(to)+'　'+place.name:s===12?'着地　'+place.name:'着地'
 pin.classList.toggle('skyLabel',s>=12)
 pin.title=pin.ariaLabel=(lead||'着地　')+fmt(to)+' '+districts[to].name+'　'+place.name+'へ（F）'
 pin.dataset.townId=fmt(to);pin.dataset.spot=place.k
 target.position.copy(place.anchor);target.rotation.y=d.yaw
 }
 if(pin.hidden){pin.hidden=false;dirty=true}
 const v=place.anchor.clone().project(cam)
 const off=!Number.isFinite(v.z)||v.z<0||v.z>1||Math.abs(v.x)>.99||Math.abs(v.y)>.99
 if(pin.classList.contains('offAxis')!==off){pin.classList.toggle('offAxis',off);dirty=true}
 if(dirty||!pinBox)measure()
 if(!pinBox[0]||!pinBox[1]){dirty=true;return}
 const behind=v.z>1
 const dx=Number.isFinite(v.x)?v.x*(behind?-1:1):0,dy=Number.isFinite(v.y)?-v.y*(behind?-1:1):-1
 const factor=off?1/Math.max(Math.abs(dx),Math.abs(dy),.0001):1
 const px=clamp((.5+.5*dx*factor)*innerWidth,0,innerWidth)
 const py=clamp((.5+.5*dy*factor)*innerHeight,0,innerHeight)
 if(!layout(px,py,off)){hide();return}
 const near=cam.position.distanceTo(place.anchor)/d.scale
 target.visible=!wide&&near>8&&near<360&&!off
 target.scale.setScalar(d.scale*clamp(near*.014,.48,1.9))
 pin.dataset.edge=String(off)
 }
 return {record,land,undo,update,hide,obstacle:()=>node?pin.getBoundingClientRect():null}
}

