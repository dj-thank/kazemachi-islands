import * as T from 'three'
import {makers,signals3D,order} from './festival.mjs'
import {RAIL,MARKET,HALL,conductor} from './ensemble.mjs'
import {shortName} from './places.mjs'
import {tokenPositions} from './harbor.mjs'
import {hasGame} from './chapters.mjs'
const $=s=>document.getElementById(s)
import {gathering} from './guest-places.mjs'
const seat=p=>p.spot>=12?0:p.spot
const tones=['ダリア','ひまわり','ベル']
const cards='ABCDEFGH'
function status(p,latest){
 const a=p.part
 if(a?.trip)return {key:'ticket',value:a.to,tag:(conductor(p)?'募集':'乗車')+'・'+shortName[a.to]}
 if(a?.flower!=null)return {key:'blossom',value:a.flower,tag:tones[a.flower]}
 if(a?.score)return {key:'playing',value:0,tag:p.spot===4?'桟橋で演奏':'合奏中'}
 if(a?.play&&latest?.run===a.run){
 const k=Number(a.play.at(-1))
 return {key:'puzzle',value:k,tag:latest.author===p.id?'参加中　'+cards[k]:'参加中'}
 }
 return {key:'visitor',value:0,tag:''}
}
function nearer(a,b,me){
 return Number(b.id===me.id)-Number(a.id===me.id)||Number(seat(b)===seat(me))-Number(seat(a)===seat(me))||Number(!!b.part)-Number(!!a.part)||order(a,b)
}
function overlap(a,b){return a.left<b.right+5&&a.right>b.left-5&&a.top<b.bottom+4&&a.bottom>b.top-4}
export function company({parent,cam,lib,social,where,sceneOf,board}){
 const piece=makers(),publicWork=signals3D(parent,piece,lib)
 const tags=$('tags'),me=social.myself,nearby=new Map(),body=new T.Group()
 parent.add(body)
 const projected=new T.Vector3(),cameraPoint=new T.Vector3(),goal=new T.Vector3()
 const turn=new T.Quaternion(),facing=new T.Quaternion()
 const sceneUI=['.bar','.controls','#travel','#tourBar','#play50','#venue','#hint','.where','#notes','#landHere','#notice']
 let previous=null,seats=null,revision=0,baked='',people=[],visibleCount=0
 function sync(){revision++}
 function create(p){
 const actor=lib['r_'+String(p.avatar+1).padStart(2,'0')].clone()
 const label=document.createElement('span'),root=new T.Group()
 const self=p.id===me.id,shoe=piece('ring',self?1:0),base=actor.geometry.boundingBox
 const height=base.max.y-base.min.y
 const size=1.66/Math.max(height,1.32)
 actor.scale.setScalar(size)
 actor.position.y=.1225-base.min.y*size;root.add(actor,shoe)
 label.className='traveller'+(self?' isMe':'')
 tags.append(label);body.add(root)
 return {root,actor,label,shoe,size,self,avatar:p.avatar,top:height*size+.19}
 }
 function rebuild(d,city,quiet){
 const locals=social.players().filter(p=>p.d===d.id)
 const inScope=d.id<50
 const here=me.spot,latest=board(),k=latest?.play?Number(latest.play.at(-1)):-1
 const active=hasGame(d.id)&&k>=0&&locals.some(p=>p.part?.run===latest.run&&p.part?.play)
 const focus=active?tokenPositions(d.id)[k]:null
 parent.position.copy(d.center);parent.rotation.y=d.yaw;parent.scale.setScalar(d.scale)
 const marks=publicWork.refresh(d.id,locals,quiet,focus,me.id)
 // Global counts, locally drawn figures and near labels have different budgets.
 const roster=locals.filter(p=>p.id!==me.id||inScope&&here<12&&(p.part||locals.length>1||here!==0))
 people=roster.sort((a,b)=>nearer(a,b,me)).slice(0,6)
 for(let [id,entry] of nearby){
 if(!people.some(p=>p.id===id&&p.avatar===entry.avatar)){
 body.remove(entry.root);entry.label.remove();nearby.delete(id)
 }
 }
 if(city!==previous)seats=null
 if(people.length&&!seats)seats=gathering(d,city)
 const sorted=[...people].sort(order),counts={},taken=[]
 for(let p of sorted){
 const slot=seat(p),i=counts[slot]||0;counts[slot]=i+1
 let a=nearby.get(p.id)
 if(!a){a=create(p);nearby.set(p.id,a)}
 const task=status(p,latest)
 const place=seats(slot,i,taken)
 taken.push(place)
 a.root.position.set(place.x,place.y,place.z)
 a.root.scale.setScalar(place.size)
 a.key=task.key;a.slot=slot;a.order=i;a.action=task.tag
 if(a.icon)a.root.remove(a.icon)
 a.icon=piece(task.key,task.key==='visitor'&&a.self?1:task.value)
 a.icon.scale.setScalar(task.key==='ticket'?.67:task.key==='blossom'?.5:1)
 a.icon.position.y=a.top+.584
 a.root.add(a.icon)
 a.looking=false
 if(task.key==='puzzle'&&latest?.author===p.id){
 const to=tokenPositions(d.id)[Number(p.part.play.at(-1))]
 if(to){a.looking=true;a.focus=to}
 }
 if(task.key==='ticket'&&slot===2){a.looking=true;a.focus=[6.44,8.29,20.37]}
 if(task.key==='blossom'&&slot!==5&&slot!==0){
 const pos=[[-22,2.04,-6],[0,3.04,-18],[22,1.03,-6]][p.part.flower]
 a.looking=true;a.focus=pos
 }
 if(task.key==='playing'&&slot===3){a.looking=true;a.focus=[3.78,3.3,12.2]}
 }
 parent.updateMatrixWorld(true)
 const contributions=locals.filter(p=>p.d===RAIL?!!p.part?.trip:p.d===MARKET?p.part?.flower!=null:p.d===HALL?!!p.part?.score:p.part?.play&&p.part?.run===latest?.run).length
 tags.dataset.people=String(locals.length);tags.dataset.drawn=String(people.length)
 tags.dataset.participants=String(contributions);tags.dataset.marks=String(marks)
 tags.dataset.playing=String(!quiet&&d.id===HALL&&marks>0)
 tags.dataset.quiet=String(quiet)
 tags.dataset.district=String(d.id+1).padStart(3,'0')
 previous=city
 }
 function update(active,tick,paused){
 parent.visible=active;tags.hidden=!active
 if(!active)return
 const d=where(),city=sceneOf(),quiet=d.id===HALL&&me.spot===4
 const signature=d.id+'/'+me.spot+'/'+revision+'/'+Number(quiet)
 if(signature!==baked||previous!==city){baked=signature;rebuild(d,city,quiet)}
 const current=publicWork.update()
 if(tags.dataset.beat!==String(current))tags.dataset.beat=String(current)
 if(!people.length){if(visibleCount||tags.dataset.names==null){tags.dataset.names='0';visibleCount=0}return}
 parent.updateMatrixWorld(true)
 cameraPoint.copy(cam.position);parent.worldToLocal(cameraPoint)
 parent.getWorldQuaternion(turn).invert();facing.copy(turn).multiply(cam.quaternion)
 const blocked=[]
 const canLabel=!document.body.matches('.panel,.drawer,.clean')&&$('help').hidden&&!$('passport').open
 let count=0,measured=false
 for(let p of people){
 let a=nearby.get(p.id)
 const {root,actor,label,icon,slot}=a
 const dist=cameraPoint.distanceTo(root.position)
 root.visible=dist<Math.max(126,160/d.scale)
 const hide=()=>{if(!label.hidden)label.hidden=true}
 if(!root.visible){hide();continue}
 const bubble=social.bubbles.get(p.id),talking=!!(bubble&&bubble.expires>Date.now())
 const engaged=a.key!=='visitor'
 const motion=paused?0:Math.sin(tick*(talking?8.3:engaged?3.51:2.1)+a.order*1.96)
 // Anchor both feet to the enamel inset. A spoken reaction turns around the vertical axis.
 const target=a.looking?goal.fromArray(a.focus):cameraPoint
 const angle=Math.atan2(target.x-root.position.x,target.z-root.position.z)
 actor.rotation.y=angle+(talking?.2:a.looking?.147:engaged?.065:.014)*motion
 icon.quaternion.copy(facing);icon.position.y=a.top+.609+motion*.068
 if(a.key==='playing'&&current>=0&&p.part?.score[current]!=='0'&&!quiet)icon.position.y+=.115
 projected.set(0,a.top+1.09,0);root.localToWorld(projected);projected.project(cam)
 if(!canLabel||slot!==seat(me)&&!talking||count>=(innerWidth<600?2:3)||dist>37||projected.z<0||projected.z>1){hide();continue}
 const x=Math.round((projected.x+1)*.5*innerWidth),y=Math.round((1-projected.y)*.5*innerHeight)
 if(x<18||x>innerWidth-18||y<38||y>innerHeight+8){hide();continue}
 if(!measured){
 for(const s of sceneUI){const rect=document.querySelector(s)?.getBoundingClientRect();if(rect?.width)blocked.push(rect)}
 measured=true
 }
 const name=a.self?'自分':p.name
 const t=name+(a.action?'　'+a.action:'')+(talking?'\n'+bubble.text:'')
 // Cache typography instead of forcing a hide / layout / reveal per frame.
 if(label.textContent!==t||a.widthAt!==innerWidth||a.fonts!==document.fonts.status){
 label.textContent=t;label.hidden=false
 const rect=label.getBoundingClientRect()
 a.w=rect.width;a.h=rect.height;a.widthAt=innerWidth;a.fonts=document.fonts.status
 }
 let box=null
 // A small lateral nudge lets two neighbours keep their own labels.
 for(const dx of [0,-12,12,-22,22]){
 const r={left:x+dx-a.w*.5,right:x+dx+a.w*.5,top:y-a.h,bottom:y}
 if(r.right>innerWidth-4||r.left<4||r.top<5||blocked.some(q=>overlap(q,r)))continue
 box=r
 if(a.x!==x+dx)label.style.left=(a.x=x+dx)+'px'
 if(a.y!==y)label.style.top=(a.y=y)+'px'
 if(label.hidden)label.hidden=false
 break
 }
 if(!box){hide();continue}
 count++;blocked.push(box)
 }
 if(visibleCount!==count||tags.dataset.names==null){tags.dataset.names=String(count);visibleCount=count}
 }
 return {sync,update}
}

