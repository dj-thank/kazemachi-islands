// The same fetch handler runs on Sites/D1 and in the standalone Node server.
// No DDL on a live request. D1 statements are bounded and each mutation is conditional.
import {cleanNote,cooldown,echoWindow} from '../work/voyager/bloomnight/tide/note.mjs'
import {nickname} from '../work/voyager/bloomnight/tide/nickname.mjs'
import {remaining} from '../work/voyager/bloomnight/tide/ribbon.mjs'
import {voyageAt} from '../work/voyager/bloomnight/tide/voyage.mjs'
import {clockAt,validateCompletion} from '../work/voyager/bloomnight/almanac/core.mjs'
import {apiRoot,limit,int,isTown,validPose,validTrail,validTicket,cleanJournal} from '../work/voyager/bloomnight/tide/protocol.mjs'

export const lease=39000
const encoder=new TextEncoder()
export async function digest(text){
 const value=await crypto.subtle.digest('SHA-256',encoder.encode(text))
 return Array.from(new Uint8Array(value),n=>n.toString(16).padStart(2,'0')).join('')
}
export const seatId=async ticket=>(await digest('harbour-8/seat/'+ticket)).slice(0,24)
const json=(obj,status=200,headers={})=>new Response(JSON.stringify(obj),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin',...headers}})
const issue=(reason,status=400)=>json({reason},status)
const count=v=>Number(v?.meta?.changes??0)
export const sameOrigin=r=>{
 const from=r.headers.get('origin')
 return (!from||from===new URL(r.url).origin)&&r.headers.get('sec-fetch-site')!=='cross-site'
}
async function parse(r,cap){
 if(!/^application\/json(?:\s*;|$)/i.test(r.headers.get('content-type')||''))throw 415
 if(Number(r.headers.get('content-length'))>cap)throw 413
 const stream=r.body?.getReader()
 if(!stream)throw 400
 const tmp=new Uint8Array(cap);let pos=0
 for(;;){
  const {done,value}=await stream.read()
  if(done)break
  if(pos+value.length>cap){stream.cancel().catch(()=>{});throw 413}
  tmp.set(value,pos);pos+=value.length
 }
 const q=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(tmp.subarray(0,pos)))
 if(!q||typeof q!=='object'||Array.isArray(q))throw 400
 return q
}
function gate(){
 const recent=new Map()
 return (token,now,interval=600,capacity=4)=>{
  const entry=recent.get(token)
  const last=entry?.time??now
  const amount=Math.min(capacity,(entry?.amount??capacity)+Math.max(0,now-last)/interval)
  if(amount<1)return false
  if(recent.size>=12000)recent.delete(recent.keys().next().value)
  recent.set(token,{time:now,amount:amount-1})
  return true
 }
}
// The manifest is append-only within each voyage. A reverse index lookup returns
// the full count even when a thousand lights have already been handed in.
const tally=(db,no)=>db.prepare('SELECT number AS n, lit AS at FROM harbour_crew WHERE voyage=? ORDER BY number DESC LIMIT 1').bind(no)
const manifest=(voyage,read)=>({no:voyage.no,...(read?.results[0]||{n:0,at:0})})
const mapStats=(db,day,cut)=>[
 db.prepare('SELECT town, COUNT(*) AS n FROM harbour_seat WHERE touched>? GROUP BY town').bind(cut),
 db.prepare('SELECT town, COUNT(*) AS n, MAX(lit) AS lit FROM harbour_stamp WHERE day=? GROUP BY town').bind(day)
]
const packet=(n,peer,town,lights,day,total)=>({now:n,id:peer.slice(0,12),town,day,lights,world:total.world,here:total.here})
const totals=(db,town,cut,id)=>db.prepare(
 'SELECT (SELECT COUNT(*) FROM harbour_seat WHERE touched>?) AS world, (SELECT COUNT(*) FROM harbour_seat WHERE town=? AND touched>?) AS here, EXISTS(SELECT 1 FROM harbour_seat WHERE id=? AND touched>?) AS admitted').bind(cut,town,cut,id,cut)
const lightsAt=(db,day,town)=>db.prepare('SELECT COUNT(*) AS n, MAX(lit) AS at FROM harbour_stamp WHERE day=? AND town=?').bind(day,town)
const ensureMap=rows=>rows.map(x=>[x.town,x.n,x.lit||0])
export const notesInTown=(db,town,now)=>db.prepare(
 "SELECT substr(n.id,1,12) AS sender,n.sent AS at,n.body AS text,json_extract(s.state,'$[2]') AS nick FROM harbour_note n LEFT JOIN harbour_seat s ON n.id=s.id AND s.touched>? WHERE n.town=? AND n.sent>? ORDER BY n.sent DESC,n.id LIMIT 12"
).bind(now-lease,town,now-120000)

// The checks and the write are one SQLite statement, even for simultaneous
// tabs on different Workers. No addresses, stable account IDs or tokens in a note.
export async function postNote(db,id,account,q,now){
 if(!isTown(q.town)||typeof q.body!=='string')return {status:400,reason:'message'}
 const clean=cleanNote(q.body)
 if(!clean)return {status:422,reason:'message'}
 const {text,key}=clean
 const source=account?'member/'+account:validTicket(q.artist)?'guest/'+q.artist:'seat/'+id
 const writer=await digest('notes/'+Math.floor(now/86400000)+'/'+source)
 const motif=await digest('echo/'+key)
 const write=db.prepare(`INSERT INTO harbour_note(id,town,sent,body,writer,motif)
 SELECT ?,?,?,?,?,?
 WHERE EXISTS(SELECT 1 FROM harbour_seat WHERE id=? AND town=? AND touched>?)
 AND NOT EXISTS(SELECT 1 FROM harbour_note WHERE writer=? AND sent>? AND (sent>? OR motif=?))
 AND NOT EXISTS(SELECT 1 FROM harbour_note WHERE town=? AND motif=? AND sent>? LIMIT 1 OFFSET 3)
 ON CONFLICT(id) DO UPDATE SET town=excluded.town,sent=excluded.sent,body=excluded.body,writer=excluded.writer,motif=excluded.motif
 WHERE excluded.sent-harbour_note.sent>=? AND
 ((excluded.motif IS NOT harbour_note.motif AND excluded.body!=harbour_note.body) OR excluded.sent-harbour_note.sent>=?)`)
 .bind(id,q.town,now,text,writer,motif,id,q.town,now-lease,writer,now-echoWindow,now-cooldown,motif,
       q.town,motif,now-(Array.from(key).length>=10?25000:0),cooldown,echoWindow)
 const [put]=await db.batch([write,db.prepare('DELETE FROM harbour_note WHERE id IN (SELECT id FROM harbour_note WHERE sent<? LIMIT 32)').bind(now-120000)])
 if(!count(put)){
  const seat=await db.prepare('SELECT 1 AS ok FROM harbour_seat WHERE id=? AND town=? AND touched>?').bind(id,q.town,now-lease).first()
  if(!seat)return {status:409,reason:'not-here'}
  const previous=await db.prepare('SELECT sent,motif FROM harbour_note WHERE (id=? OR writer=?) AND sent>? ORDER BY sent DESC LIMIT 1').bind(id,writer,now-echoWindow).first()
  const echo=previous?.motif===motif
  return {status:429,reason:echo?'echo':'slow',delay:Math.max(1000,(previous?.sent||now)+(echo?echoWindow:cooldown)-now)}
 }
 return {status:200,now,town:q.town,sender:id.slice(0,12),text}
}

export function harbour({socket=false,hosted=false,clock=Date.now,capacity=1600,relay=null,districts=null}={}){
 if(!int(capacity,1,100000))throw RangeError('Invalid room capacity')
 const allowed=gate()
 let nextSweep=0
 async function serve(r,env,ctx){
  const url=new URL(r.url),path=url.pathname.slice(apiRoot.length),now=clock()
  if(!url.pathname.startsWith(apiRoot)||url.search)return issue('route',404)
  if(!sameOrigin(r))return issue('origin',403)
  const account=hosted?r.headers.get('oai-authenticated-user-id'):null
  if(path==='info'&&r.method==='GET')return json({v:1,now,socket,stream:districts?'town-v1':undefined,hosted,signedIn:!!account,lease,ribbons:1,chat:1,aliases:1,places:501,online:!!env.DB})
  const db=env.DB
  if(!db)return issue('unavailable',503)
  const day=clockAt(now).dayKey,cut=now-lease,voyage=voyageAt(now)
  if(path==='map'&&r.method==='GET'){
   const [people,lights,read]=await db.batch([...mapStats(db,day,cut),tally(db,voyage.no)])
   return json({day,now,cargo:manifest(voyage,read),seats:ensureMap(people.results),lights:ensureMap(lights.results)})
  }
  if(path==='journal'){
   // Only the hosted gateway can supply an account. Never trust an id sent by a browser.
   if(!account)return issue('sign-in',401)
   const owner=await digest('harbour-8/owner/'+account)
   if(r.method==='GET'){
    const row=await db.prepare('SELECT rev,saved,page FROM harbour_book WHERE owner=?').bind(owner).first()
    return json(row?{rev:row.rev,saved:row.saved,book:cleanJournal(JSON.parse(row.page))}:{rev:0})
   }
   if(r.method!=='PUT'&&r.method!=='DELETE')return issue('method',405)
   if(!allowed('j'+owner,now,1200,5))return issue('slow',429)
   const q=await parse(r,49152)
   if(!int(q.rev,0,1e9))return issue('revision')
   if(r.method==='DELETE'){
    const change=await db.prepare('DELETE FROM harbour_book WHERE owner=? AND rev=?').bind(owner,q.rev).run()
    return count(change)?json({rev:0}):issue('conflict',409)
   }
   const book=cleanJournal(q.book)
   if(!book||!book.last)return issue('journal')
   const page=JSON.stringify(book)
   const write=q.rev===0?
    db.prepare('INSERT OR IGNORE INTO harbour_book (owner,rev,saved,page) VALUES (?,1,?,?)').bind(owner,now,page):
    db.prepare('UPDATE harbour_book SET page=?, saved=?, rev=rev+1 WHERE owner=? AND rev=?').bind(page,now,owner,q.rev)
   return count(await write.run())?json({rev:q.rev+1,saved:now}):issue('conflict',409)
  }
  if(!['pulse','leave','ring','send','note','visitors'].includes(path))return issue('route',404)
  if(r.method!=='POST')return issue('method',405)
  const q=await parse(r,1024)
  if(!validTicket(q.ticket))return issue('ticket')
  // Bound accidental retry storms per browser, without grouping a whole school on one IP.
  const id=await seatId(q.ticket)
  if(path!=='leave'&&!allowed(id,now,900,5))return issue('slow',429)
  if(path==='leave'){
   await db.prepare('DELETE FROM harbour_seat WHERE id=?').bind(id).run()
   relay?.leave(id.slice(0,12))
   districts?.leave(id.slice(0,12),now)
   return json({now,left:true})
  }
  if(path==='visitors'){
   if(!allowed('list'+id,now,4000,2))return issue('slow',429)
   const seat=await db.prepare('SELECT town FROM harbour_seat WHERE id=? AND touched>?').bind(id,cut).first()
   if(!seat)return issue('not-here',409)
   // The positions, account fields, invitations, and ticket secrets never leave the server.
   const all=await db.prepare("SELECT substr(id,1,12) AS sender, town, json_extract(state,'$[2]') AS nick FROM harbour_seat WHERE touched>? ORDER BY town,id LIMIT 1600").bind(cut).all()
   return json({now,id:id.slice(0,12),list:all.results.map(a=>[a.sender,a.town,a.nick||''])})
  }
  if(path==='note'){
   const {status,...reply}=await postNote(db,id,account,q,now)
   if(status===200)districts?.posted(q.town,now)
   return json(reply,status,reply.delay?{'Retry-After':String(Math.ceil(reply.delay/1000))}:{})
  }
  if(path==='send'){
   if(!validTicket(q.artist)||q.voyage!==voyage.no||q.town!==voyage.town)return issue('wrong-departure',422)
   const artist=await digest('harbour-8/ship/'+voyage.no+'/'+(account?'u'+account:'g'+q.artist))
   // A single conditional insert assigns each light its place on deck. Presence is verified
   // in the same write. A retry can only return that sender's original place.
   const add=db.prepare('INSERT OR IGNORE INTO harbour_crew (voyage,artist,number,lit) SELECT ?,?,COALESCE((SELECT number FROM harbour_crew WHERE voyage=? ORDER BY number DESC LIMIT 1),0)+1,? WHERE EXISTS (SELECT 1 FROM harbour_seat WHERE id=? AND town=? AND touched>?)').bind(voyage.no,artist,voyage.no,now,id,voyage.town,cut)
   const found=db.prepare('SELECT number FROM harbour_crew WHERE voyage=? AND artist=?').bind(voyage.no,artist)
   const [write,check,read]=await db.batch([add,found,tally(db,voyage.no)])
   return check.results.length?json({now,town:voyage.town,number:check.results[0].number,added:!!count(write),cargo:manifest(voyage,read)}):issue('not-here',409)
  }
  if(path==='ring'){
   const c=validateCompletion(q.receipt,now)
   if(!c.ok||!validTicket(q.artist))return issue('unconfirmed',422)
   const artist=await digest('harbour-8/artist/'+c.dayKey+'/'+(account?'u'+account:'g'+q.artist))
   const add=db.prepare('INSERT OR IGNORE INTO harbour_stamp (day,town,artist,lit) SELECT ?,?,?,? WHERE EXISTS (SELECT 1 FROM harbour_seat WHERE id=? AND town=? AND touched>?)').bind(c.dayKey,c.townId,artist,now,id,c.townId,cut)
   const [write,check,light]=await db.batch([add,db.prepare('SELECT 1 AS present FROM harbour_stamp WHERE day=? AND town=? AND artist=?').bind(c.dayKey,c.townId,artist),lightsAt(db,c.dayKey,c.townId)])
   return check.results.length?json({now,town:c.townId,day:c.dayKey,added:!!count(write),lights:light.results[0]}):issue('not-here',409)
  }
  if(!validPose(q.pose))return issue('pose')
  const a=q.pose,[town,x,,z]=a
  if(q.trail!==undefined&&!validTrail(q.trail))return issue('trail')
  // Only callers with the same short-lived invitation may see their companions'
  // aggregate town counts. No raw invitation is written to storage or echoed.
  const seconds=remaining(q.ribbon,now)
  const ribbon=seconds?await digest('harbour-8/ribbon/'+q.ribbon):null
  const nick=nickname(q.nick??'')
  if(nick===null)return issue('nickname',422)
  // Slot two is optional so pre-update poses and trails stay readable.
  const snapshot=JSON.stringify(nick?[a,q.trail||null,nick]:q.trail?.length?[a,q.trail]:[a])
  // This index selects just the current town. Return at most sixteen closest visitors, even at a festival.
  // Admission and the upsert share one atomic statement. Current travellers
  // keep their seats during a rush. Expired leases make room without a cron job.
  const write=db.prepare('INSERT INTO harbour_seat (id,town,x,z,state,signal,touched,ribbon) SELECT ?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM harbour_seat WHERE id=? AND touched>?) OR NOT EXISTS(SELECT 1 FROM harbour_seat WHERE touched>? LIMIT 1 OFFSET ?) ON CONFLICT(id) DO UPDATE SET town=excluded.town,x=excluded.x,z=excluded.z,state=excluded.state,signal=excluded.signal,touched=excluded.touched,ribbon=excluded.ribbon WHERE excluded.touched>harbour_seat.touched AND (excluded.touched-harbour_seat.touched>=550 OR excluded.town!=harbour_seat.town OR excluded.signal!=harbour_seat.signal OR excluded.ribbon IS NOT harbour_seat.ribbon OR json_extract(excluded.state,\'$[2]\') IS NOT json_extract(harbour_seat.state,\'$[2]\'))').bind(id,town,x,z,snapshot,a[8],now,ribbon,id,cut,cut,capacity-1)
  const target='SELECT id, state, touched, ribbon FROM harbour_seat WHERE town=? AND touched>? AND id<>? ORDER BY '
  const sort='(x-?)*(x-?)+(z-?)*(z-?),id LIMIT ?'
  const nearby=ribbon?db.prepare(target+'CASE WHEN ribbon=? THEN 0 ELSE 1 END,'+sort).bind(town,cut,id,ribbon,x,x,z,z,limit):
   db.prepare(target+sort).bind(town,cut,id,x,x,z,z,limit)
  const statements=[write,totals(db,town,cut,id),lightsAt(db,day,town)]
  if(!q.live||!socket||q.tags===true)statements.push(nearby)
  const friendsAt=statements.length
  if(ribbon)statements.push(db.prepare('SELECT town,COUNT(*) AS n FROM harbour_seat WHERE ribbon=? AND touched>? AND id<>? GROUP BY town').bind(ribbon,cut,id))
  const noteAt=statements.length
  if(q.notes===true)statements.push(notesInTown(db,town,now))
  if(town===voyage.town)statements.push(tally(db,voyage.no))
  const results=await db.batch(statements)
  const notes=q.notes===true?results[noteAt].results:undefined
  const [,all,shine]=results,others=(!q.live||!socket)?results[3]:null
  const tags=q.tags===true?Object.fromEntries(results[3].results.map(row=>[row.id.slice(0,12),JSON.parse(row.state)[2]||''])):undefined
  const cargo=town===voyage.town?manifest(voyage,results.at(-1)):undefined
  if(!all.results[0].admitted)return json({reason:'full'},503,{'Retry-After':'24'})
  const stops=ribbon?results[friendsAt].results.map(v=>[v.town,v.n]):undefined
  if(districts&&count(results[0]))districts.pulse(id.slice(0,12),a,nick,now,ribbon,seconds?Number(q.ribbon.slice(0,10))*1000:0,all.results[0])
  const shared=relay?.pulse(id.slice(0,12),a,q.trail,now,count(results[0])>0,ribbon,seconds?Number(q.ribbon.slice(0,10))*1000:0)
  if(now>=nextSweep){
   nextSweep=now+60000
   const work=db.batch([
    db.prepare('DELETE FROM harbour_seat WHERE id IN (SELECT id FROM harbour_seat WHERE touched<=? LIMIT 256)').bind(cut),
    db.prepare('DELETE FROM harbour_note WHERE id IN (SELECT id FROM harbour_note WHERE sent<=? LIMIT 256)').bind(now-120000),
    db.prepare('DELETE FROM harbour_crew WHERE (voyage,artist) IN (SELECT voyage,artist FROM harbour_crew WHERE voyage<? LIMIT 256)').bind(voyage.no-1),
    db.prepare('DELETE FROM harbour_stamp WHERE (day,town,artist) IN (SELECT day,town,artist FROM harbour_stamp WHERE day<? LIMIT 256)').bind(clockAt(now-3*86400000).dayKey)
   ]).catch(()=>{nextSweep=0})
   if(ctx?.waitUntil)ctx.waitUntil(work);else await work
  }
  if(shared)return json({...packet(now,id,town,shine.results[0],day,shared),peers:shared.peers,trails:shared.trails,cargo,stops,notes,tags,known:shared.known})
  const trails={},known=ribbon?[]:undefined
  const peers=(others?.results||[]).map(v=>{
   const [p,trail]=JSON.parse(v.state),peer=v.id.slice(0,12)
   if(ribbon&&v.ribbon===ribbon)known.push(peer)
   if(now-v.touched>6500)p[8]=0
   if(now-v.touched<14000&&trail?.length)trails[peer]=[v.touched,trail]
   return [peer,...p]
  })
  return json({...packet(now,id,town,shine.results[0],day,all.results[0]),peers,trails,cargo,known,stops,notes,tags})
 }
 return async(r,env,ctx)=>{
  try{return await serve(r,env,ctx)}catch(e){
   if([400,413,415].includes(e))return issue('input',e)
   if(e instanceof SyntaxError)return issue('json')
   return json({reason:'busy'},503,{'Retry-After':'8'})
  }
 }
}
