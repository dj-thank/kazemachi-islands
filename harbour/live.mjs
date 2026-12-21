// SPDX-License-Identifier: MIT
// A socket owns its own I/O. Never pass a Worker WebSocket to another request.
// The validated town on each HTTP admission is the only room it can subscribe to.
import {sameOrigin,seatId,postNote} from './service.mjs'
import {int,validTicket,validPose} from '../work/voyager/bloomnight/tide/protocol.mjs'

export function townSocket(request,db,districts,hosted){
 const url=new URL(request.url)
 if(url.search||request.method!=='GET')return new Response(null,{status:400})
 if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response(null,{status:426})
 if(!request.headers.get('Origin')||!sameOrigin(request))return new Response(null,{status:403})
 if(!db||typeof WebSocketPair!=='function')return new Response(null,{status:503})
 const account=hosted?request.headers.get('oai-authenticated-user-id'):null
 const [client,ws]=Object.values(new WebSocketPair())
 ws.accept()
 let seat=null,town=null,full=null,opening=false,watch=false,closed=false,writing=false
 let last=Date.now(),lastBody='',lastNotes='',sent=0,budget=18,nextPost=0,busy=false
 let alarm=setTimeout(()=>stop(1008,'admission'),6500)
 function stop(code,reason){
  if(closed)return
  closed=true;clearTimeout(alarm)
  try{ws.close(code,reason)}catch{}
 }
 function push(obj){
  if(closed)return
  if(ws.readyState!==1||ws.bufferedAmount>32768){stop(1013,'congestion');return}
  ws.send(JSON.stringify(obj))
 }
 async function tick(){
  if(closed||!seat||busy)return
  busy=true
  const now=Date.now(),room=seat.room
  try{
   if(now-last>22500)return stop(1000,'idle')
   if(!room||room.town!==town)return stop(4002,'moved')
   const fast=districts.quiet(room,now)
   const reconcile=()=>Promise.all([districts.persist(db,room,now),districts.refresh(db,room,now,watch)])
   if(fast)await reconcile()
   if(closed||seat.room!==room)return stop(4002,'moved')
   const frame=districts.frame(seat,now)
   if(!frame)return stop(4002,'expired')
   const shape=JSON.stringify(frame)
   if(shape!==lastBody||now-sent>=3700){
    push({...frame,now});lastBody=shape;sent=now
   }
   if(watch&&room.notes){
    const notes=room.notes.filter(n=>n.at>now-120000),key=JSON.stringify(notes)
    if(key!==lastNotes){push({town,notes,id:seat.id,now});lastNotes=key}
   }
   if(!fast)await reconcile()
   if(closed||seat.room!==room)return stop(4002,'moved')
   // Suppress identical frames. Crowds use fewer updates and idle streets
   // share one district refresh, independent of the number of spectators.
   const wait=fast?(frame.here===1&&!watch?203:94):frame.here===1&&!watch?580:frame.here>80?312:frame.here>20?238:165
   if(!closed)alarm=setTimeout(tick,wait+Math.random()*30)
  }catch{stop(1013,'retry')}finally{busy=false}
 }
 ws.addEventListener('close',()=>stop(1000,'closed'))
 ws.addEventListener('error',()=>stop(1011,'lost'))
 ws.addEventListener('message',async e=>{
  if(closed)return
  const now=Date.now()
  budget=Math.min(18,budget+Math.max(0,now-last)*.012)-1;last=now
  if(opening||budget<0||typeof e.data!=='string'||e.data.length>720)return stop(1008,'pace')
  try{
   const m=JSON.parse(e.data)
   if(!seat){
    if(!validTicket(m?.ticket)||!validPose(m.pose))return stop(1008,'hello')
    opening=true;town=m.pose[0];full=await seatId(m.ticket)
    seat=await districts.join(db,full,town,now)
    if(!seat)return stop(4002,'admission')
    opening=false;clearTimeout(alarm)
    if(closed)return
    watch=m.watch===true
    push({ready:1,stream:'town-v1',id:seat.id,now,town})
    void tick();return
   }
   if(seat.room?.town!==town)return stop(4002,'moved')
   if(validPose(m)){
    if(!districts.move(seat,m,now))return stop(4002,'moved')
    if(!busy&&districts.quiet(seat.room,now)&&seat.changed===now){
     clearTimeout(alarm);void tick()
    }
    return
   }
   if(m?.town!==town)return stop(4002,'moved')
   if(typeof m.watch==='boolean'){
    watch=m.watch;lastNotes=''
    if(watch&&!busy){clearTimeout(alarm);void tick()}
    return
   }
   if(watch&&int(m.post,1,1e9)&&typeof m.body==='string'){
    if(writing||now<nextPost){push({ack:m.post,status:429,delay:Math.max(1000,nextPost-now),town});return}
    writing=true;nextPost=now+850
    const message=await postNote(db,full,account,m,now)
    if(message.status===200)districts.posted(town)
    push({ack:m.post,town,...message})
    writing=false
    return
   }
   stop(1008,'format')
  }catch{stop(1008,'packet')}
 })
 return new Response(null,{status:101,webSocket:client})
}
