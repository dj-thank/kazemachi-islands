// A single bounded, room-indexed relay for the optional standalone WebSocket transport.
// There is no unbounded per-player output queue. A congested client skips a snapshot.
import {WebSocketServer,WebSocket} from 'ws'
import {seatId,lease} from './service.mjs'
import {apiRoot,limit,validPose,validTicket} from '../work/voyager/bloomnight/tide/protocol.mjs'
export const channel=apiRoot+'live'
import {locate,removeSeat,sortSquare,nearby} from './square.mjs'
export {sortSquare,nearby} from './square.mjs'
export function lanterns(server,{capacity=1600,hz=6}={}){
 const wss=new WebSocketServer({noServer:true,perMessageDeflate:false,maxPayload:640,clientTracking:true})
 const connected=new Map(),rooms=new Map(),people=new Set()
 const guests=new Map()
 const total=()=>connected.size+guests.size
 function removeGuest(id){
  const a=guests.get(id)
  if(a){removeSeat(rooms,a);guests.delete(id)}
 }
 function expire(now){
  for(const a of guests.values()){
   if(now-a.last>=lease){removeGuest(a.id);continue}
   if(a.pose[8]&&now-a.last>6500){
    const p=a.pose.slice()
    p[8]=0;locate(rooms,a,p)
   }
  }
 }
 // Each ticket has exactly one position. A live socket supersedes its polling
 // position before being made visible. A failed upgrade can resume polling.
 function pulse(id,pose,trail,now,written,ribbon=null,expires=0){
  const linked=connected.get(id)
  if(linked){
   if(written&&now>=(linked.enrolled||0))Object.assign(linked,{ribbon,expires,enrolled:now})
   return null
  }
  let a=guests.get(id)
  if(!a){
   if(total()>=capacity)expire(now)
   if(total()>=capacity)return null
   a={id,room:null,last:0}
   guests.set(id,a)
  }
  if(!a.room||written&&now>a.last){
   a.last=now;a.trail=trail;a.ribbon=ribbon;a.expires=expires;a.enrolled=now
   locate(rooms,a,pose)
  }
  if(!connected.size||pose[0]!==a.room.town)return null
  // A slow client must also see fresh socket poses, including a neighbour
  // who just crossed a boundary since the last durable update.
  const nearest=[],rank=[],trails={}
  const x=pose[1],z=pose[3]
  for(const b of a.room.seats){
   if(b===a||now-b.last>=lease)continue
   const d=(x-b.pose[1])**2+(z-b.pose[3])**2-(ribbon&&ribbon===b.ribbon&&b.expires>now?1e12:0)
   if(rank.length===limit&&d>=rank[limit-1])continue
   let j=rank.length
   while(j&&d<rank[j-1])j--
   rank.splice(j,0,d);nearest.splice(j,0,b)
   if(rank.length>limit){rank.pop();nearest.pop()}
  }
  const peers=nearest.map(b=>{
   if(b.trail?.length&&now-b.last<14000)trails[b.id]=[b.last,b.trail]
   const row=[b.id,...b.pose]
   if(now-b.last>6500)row[9]=0
   return row
  })
  const known=ribbon?nearest.filter(b=>b.ribbon===ribbon&&b.expires>now).map(b=>b.id):undefined
  return {world:total(),here:a.room.seats.size,peers,trails,known}
 }
 function leave(id){
  removeGuest(id)
  const a=connected.get(id)
  if(!a)return
  connected.delete(id)
  removeSeat(rooms,a)
  a.ws.close(1000,'left')
 }
 const stats={peak:0,frames:0,bytes:0,skipped:0,drops:0,maxTick:0,ticks:0}
 const take=(req,socket,head)=>{
  function reject(status){socket.end('HTTP/1.1 '+status+'\r\nConnection: close\r\n\r\n')}
  if(req.url!==channel)return reject('404 Not Found')
  const origin=req.headers.origin
  if(!origin||!['http://'+req.headers.host,'https://'+req.headers.host].includes(origin))return reject('403 Forbidden')
  if(wss.clients.size>=capacity)return reject('503 Service Unavailable')
  wss.handleUpgrade(req,socket,head,client=>wss.emit('connection',client,req))
 }
 server.on('upgrade',take)
 wss.on('connection',ws=>{
  let a={ws,room:null,id:null,initializing:false,last:Date.now(),burst:18,prev:'',sent:0}
  people.add(a)
  const drop=()=>{
   removeSeat(rooms,a)
   people.delete(a)
   if(connected.get(a.id)===a)connected.delete(a.id)
  }
  ws.on('error',()=>{drop();ws.terminate()})
  ws.on('close',drop)
  ws.on('message',async(raw,binary)=>{
   const now=Date.now()
   a.burst=Math.min(18,a.burst+(now-a.last)*.012)-1;a.last=now
   if(binary||a.burst<0||a.initializing){ws.close(1008,'pace');return}
   try{
    const msg=JSON.parse(raw.toString())
    if(!a.id){
     if(!validTicket(msg.ticket)||!validPose(msg.pose))throw Error()
     a.initializing=true
     const id=(await seatId(msg.ticket)).slice(0,12)
     if(ws.readyState!==WebSocket.OPEN||!people.has(a))return
     const old=connected.get(id)
     if(!old&&!guests.has(id)&&total()>=capacity){ws.close(1013,'full');return}
     const admitted=guests.get(id)||old
     if(admitted?.ribbon&&admitted.expires>now)Object.assign(a,{ribbon:admitted.ribbon,expires:admitted.expires,enrolled:admitted.enrolled})
     removeGuest(id)
     if(old&&old!==a){removeSeat(rooms,old);old.ws.close(4001,'rejoined')}
     a.id=id;connected.set(id,a);a.initializing=false
     locate(rooms,a,msg.pose);stats.peak=Math.max(stats.peak,connected.size)
     ws.send(JSON.stringify({id,now,ready:1}))
    }else{
     if(!validPose(msg))throw Error()
     locate(rooms,a,msg)
    }
   }catch{ws.close(1008,'packet')}
  })
 })
 const timer=setInterval(()=>{
  const start=performance.now(),now=Date.now()
  expire(now)
  for(const room of rooms.values())sortSquare(room,now)
  for(const a of people){
   const {ws}=a
   if(now-a.last>(a.id?24000:4500)){stats.drops++;ws.terminate();continue}
   if(!a.room||ws.readyState!==WebSocket.OPEN)continue
   if(ws.bufferedAmount>32768){stats.skipped++;continue}
   const known=a.ribbon?[]:null,rows=nearby(a,known)
   const head='"world":'+total()+',"town":'+a.pose[0]+',"here":'+a.room.seats.size+(known?.length?',"known":'+JSON.stringify(known):'')+',"peers":['+rows+']}'
   if(a.prev===head&&now-a.sent<3500)continue
   const body='{"now":'+now+','+head
   ws.send(body);a.prev=head;a.sent=now
   stats.frames++;stats.bytes+=body.length
  }
  stats.maxTick=Math.max(stats.maxTick,performance.now()-start);stats.ticks++
 },1000/hz)
 timer.unref()
 function close(){clearInterval(timer);server.off('upgrade',take);for(const ws of wss.clients)ws.terminate();wss.close()}
 return {stats,close,pulse,leave,get visitors(){return total()},get size(){return connected.size},get rooms(){return rooms.size}}
}
