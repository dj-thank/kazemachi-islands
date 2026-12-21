// SPDX-License-Identifier: MIT
// Workers do not guarantee affinity. Each isolate keeps short-lived *data* only,
// never another request's socket, promise, or DB handle. D1 is authoritative.
// A single reader per active town reconciles sockets in different isolates and
// HTTP-only neighbours. A slow reader never holds the other rooms' queues.
import {lease,notesInTown} from './service.mjs'
import {locate,removeSeat,sortSquare,nearest} from './square.mjs'

export function districts(){
 const rooms=new Map(),people=new Map(),retired=new Map()
 let sweep=0,sampleAt=0,quietUntil=0
 // Only a small, recently sampled world may use the faster cross-isolate
 // cadence. Busy, unknown and stale counts all fall back to the tested budget.
 function population(n,now){
  quietUntil=n<=32?now+12500:0
  sampleAt=now+7300+Math.random()*1200
 }
 function quiet(room,now){
  return now<quietUntil&&people.size<=32&&room.seats.size<=12
 }
 function forget(a){
  if(!a)return
  if(a.room){a.room.sortAt=0;a.room.pending?.delete(a)}
  removeSeat(rooms,a)
  people.delete(a.id)
 }
 function expire(now){
  if(now<sweep)return
  sweep=now+4000
  for(const a of people.values())if(a.touched<=now-lease)forget(a)
  for(const [id,at] of retired)if(at<now-lease)retired.delete(id)
 }
 function leave(id,now){
  if(retired.size>=2400)retired.delete(retired.keys().next().value)
  retired.set(id,now);forget(people.get(id))
 }
 function posted(town){
  const r=rooms.get(town)
  if(r){r.notesAt=0;r.revision=(r.revision||0)+1}
 }
 function pulse(id,pose,nick,at,ribbon,expires,totals,fromDB=false){
  let a=people.get(id)
  if((retired.get(id)||0)>=at||a&&a.touched>at)return a
  if(!a){
   a={id,touched:0,changed:0};people.set(id,a)
  }
  const moved=a.room?.town!==pose[0]
  if(moved&&a.room){a.room.sortAt=0;a.room.pending?.delete(a)}
  // A durable snapshot can trail the animation of a live socket.
  const keep=!moved&&a.changed>at&&Date.now()-a.changed<5200
  locate(rooms,a,keep?a.pose:pose)
  if(moved){a.room.sortAt=0;a.changed=0;a.stored=0;a.writeAt=0}
  if(!fromDB||a.ribbon!==ribbon)a.expires=expires
  if(a.ribbon!==ribbon)a.room.sortAt=0
  Object.assign(a,{ribbon,nick,touched:at})
  if(totals){a.room.world=totals.world;population(totals.world,at);expire(at)}
  return a
 }
 function importRow(row){
  const [pose,,nick]=JSON.parse(row.state)
  return pulse(row.id,pose,nick||'',row.touched,row.ribbon,row.touched+lease,null,true)
 }
 async function join(db,full,town,now){
  expire(now)
  const row=await db.prepare('SELECT substr(id,1,12) AS id,state,touched,ribbon FROM harbour_seat WHERE id=? AND town=? AND touched>?')
    .bind(full,town,now-lease).first()
  if(!row)return null
  const a=importRow(row)
  if(a?.room?.town!==town)return null
  a.full=full
  return a
 }
 function move(a,pose,now){
  if(!a.room||a.room.town!==pose[0])return false
  if(a.pose.some((v,i)=>v!==pose[i])){
   // Stagger the first write of a burst (e.g. the train just arrived).
   // Local listeners see the pose immediately, without waiting behind D1.
   if(!quiet(a.room,now)&&a.changed<=(a.stored||0))a.writeAt=Math.max(a.writeAt||0,now+Math.random()*(a.room.seats.size>64?2100:360))
   a.pose=pose;a.changed=now
   a.room.pending??=new Set();a.room.pending.add(a)
  }
  return true
 }
 async function persist(db,room,now){
  if(!room||room.flushAt>now||room.flushing>now-8000)return
  room.flushAt=now+(quiet(room,now)?45:100)
  if(!room.pending?.size)return
  const jobs=[],owners=[]
  for(const a of room.pending){
   if(!a.full||a.room!==room||a.changed<=(a.stored||0)){room.pending.delete(a);continue}
   if(a.writeAt>now)continue
   const p=a.pose
   // Combine only validated poses from this district. No request handle or
   // raw ticket is retained. The conditional update cannot revive a departure.
   jobs.push(db.prepare("UPDATE harbour_seat SET x=?,z=?,state=json_set(state,'$[0]',json(?)),signal=?,touched=? WHERE id=? AND town=? AND touched>? AND touched<=?")
    .bind(p[1],p[3],JSON.stringify(p),p[8],now,a.full,p[0],now-lease,a.changed))
   owners.push([a,a.changed])
   if(jobs.length===48)break
  }
  if(!jobs.length)return
  room.flushing=now
  try{
   const results=await db.batch(jobs)
   for(let i=0;i<owners.length;i++){
    const [a,stamp]=owners[i]
    if(a.room!==room)continue
    a.stored=Math.max(a.stored||0,stamp)
    if(results[i].meta?.changes)a.touched=Math.max(a.touched,now)
    a.writeAt=now+(quiet(room,now)?(room.seats.size===1?910:235)+Math.random()*35:
     (room.seats.size===1?4700:room.seats.size>64?3400:1550)+Math.random()*320)
    room.pending.delete(a)
    if(a.changed>a.stored)room.pending.add(a)
   }
  }finally{if(room.flushing===now)room.flushing=0}
 }
 async function refresh(db,r,now,watch){
  expire(now)
  const read=!(r.readAt>now||r.reading>now-8500)
  const chat=watch&&!(r.notesAt>now||r.checking>now-8500)
  if(!read&&!chat)return
  const work=[],rev=r.revision,fast=quiet(r,now)
  const sample=read&&now>=sampleAt
  if(read){
   r.reading=now
   r.readAt=now+(fast?(r.seats.size===1?880:215)+Math.random()*40:
     (r.seats.size===1?3050:r.seats.size>64?2150:1190)+Math.random()*180)
   work.push(db.prepare('SELECT substr(id,1,12) AS id,state,touched,ribbon FROM harbour_seat WHERE town=? AND touched>? LIMIT 1600').bind(r.town,now-lease))
  }
  if(sample){
   sampleAt=now+6800
   work.push(db.prepare('SELECT COUNT(*) AS n FROM (SELECT 1 FROM harbour_seat WHERE touched>? LIMIT 33)').bind(now-lease))
  }
  if(chat){
   r.checking=now;r.notesAt=now+(fast?245+Math.random()*40:940+Math.random()*140)
   work.push(notesInTown(db,r.town,now))
  }
  try{
   const batch=work.length>1?await db.batch(work):[await work[0].all()]
   if(sample)population(batch[1].results[0]?.n??33,now)
   if(r!==rooms.get(r.town))return
   if(read){
    const found=new Set()
    for(const row of batch[0].results){found.add(row.id);importRow(row)}
    for(const a of r.seats)if(!found.has(a.id)&&a.touched<now)forget(a)
    if(quiet(r,now))r.readAt=Math.min(r.readAt,now+(r.seats.size===1?940:265))
   }
   if(chat&&rev===r.revision)r.notes=batch.at(-1).results
  }finally{
   if(read&&r.reading===now)r.reading=0
   if(chat&&r.checking===now)r.checking=0
  }
 }
 function frame(a,now){
  const r=a.room
  if(!r||a.touched<=now-lease)return null
  if(!(r.sortAt>now)){
   for(const v of r.seats)if(v.pose[8]&&Math.max(v.touched,v.changed)<now-6500){
    v.pose=[...v.pose.slice(0,8),0]
   }
   sortSquare(r,now);r.sortAt=now+(r.seats.size>80?165:75)
  }
  const known=[],tags={},peers=[]
  for(const b of nearest(a,known)){
   peers.push([b.id,...b.pose]);tags[b.id]=b.nick
  }
  return {town:r.town,here:r.seats.size,world:Math.max(r.world||0,r.seats.size),peers,tags,known}
 }
 return {pulse,leave,posted,join,move,persist,refresh,frame,quiet}
}
