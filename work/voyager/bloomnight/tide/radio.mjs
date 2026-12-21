import {nickname} from './nickname.mjs'
import {cleanStops,remaining} from './ribbon.mjs'
import {voyageAt,validCargo} from './voyage.mjs'
import {retryConnection} from './resilience.mjs'
import {apiRoot,validTicket,limit,validPose,validTrail,int,randomTicket,isTown} from './protocol.mjs'

const readable=t=>int(t,1,9999999999999)
export function localIdentity(){
 let v
 try{v=localStorage.getItem('kz.tide.ink')}catch{}
 if(!validTicket(v)){
  v=randomTicket()
  try{localStorage.setItem('kz.tide.ink',v)}catch{}
 }
 return v
}
// Presence is a short lease, never a user identity. Each tab receives a different ticket.
export function createRadio({onUpdate,onPeers,onSpark,enabled}){
 const http=/^https?:$/.test(location.protocol), artist=localIdentity()
 const mooring='kazemachi.tide.ticket.1'
 let ticket=randomTicket(),pose=null,live=null,connected=false,active=false,busy=null,offset=0,seq=0
 let seenAt=0,sampled=0,samples=[],nextSignal=0,signalledAt=0
 let lastHello=0,lastPose='',lastTown=-1,updating=false,pulseAt=0,connectAt=0,lastLive=0,errorCount=0,lastPush=0
 let fullUntil=0,ribbon='',nextCheck=0,misses=0
 let mapAt=0,loaded=null,cap=null,heartbeat=0,infoAt=0,calendarDay='',mapEpoch=0
 const state={status:http&&enabled?'linking':'solo',world:0,here:0,lights:0,lit:0,town:-1,seats:new Map(),lanterns:new Map(),mapLoaded:false,hosting:false,signedIn:false}
 state.stops=[];state.meeting=false
 function attend(value){
  if(value&&(!http||!enabled||!remaining(value,sync())))return false
  if(value===ribbon)return true
  ribbon=value||'';state.stops=[];state.meeting=!!ribbon
  pulseAt=0
  onPeers([],false)
  redraw()
  return true
 }
 state.cargo=null;state.ship=null;state.sending=false
 try{
  const saved=JSON.parse(localStorage.getItem(mooring))
  if(Number.isInteger(saved?.no)&&int(saved.number,1,1e8)&&typeof saved.shared==='boolean')state.ship=saved
 }catch{}
 function countLights(a){
  if(!validCargo(a))return
  const z=state.cargo
  if(!z||a.no>z.no||a.no===z.no&&a.n>=z.n)state.cargo={no:a.no,n:a.n,at:a.at}
 }
 const sync=()=>Math.floor(Date.now()+offset)
 function syncClock(t,then){
  if(!readable(t))return
  const elapsed=Date.now()-then
  if(elapsed>=0&&elapsed<4200)offset=t+elapsed/2-Date.now()
 }
 async function get(path,body,method=body?'POST':'GET',timeout=7500){
  if(!http)throw Error('offline')
  const ctl=new AbortController(),id=setTimeout(()=>ctl.abort(),timeout)
  try{
   const r=await fetch(apiRoot+path,{method,cache:'no-store',signal:ctl.signal,credentials:'same-origin',referrerPolicy:'no-referrer',
    ...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
   if(!r.ok){
    const after=r.headers.get('Retry-After')||''
    const delay=/^\d+$/.test(after)?Number(after)*1000:Math.max(0,(Date.parse(after)||0)-Date.now())
    const waiting=r.status===503&&after==='24'
    throw Object.assign(Error('request'),{status:r.status,waiting,delay})
   }
   if(!r.headers.get('content-type')?.includes('application/json'))throw Error('unavailable')
   return await r.json()
  }finally{clearTimeout(id)}
 }
 const labelKey='kazemachi.traveller.name.v1'
 state.nick='';state.me='';state.tags={}
 try{state.nick=nickname(localStorage.getItem(labelKey))||''}catch{}
 let reader=null
 function rename(value){
  const nick=nickname(value)
  if(nick===null)return false
  state.nick=nick
  try{localStorage.setItem(labelKey,nick)}catch{}
  pulseAt=0
  redraw()
  return true
 }
 async function visitors(){
  if(!active||!cap?.aliases)throw Error('unavailable')
  const epoch=seq
  const r=await get('visitors',{ticket})
  if(epoch!==seq||!Array.isArray(r.list))throw Error('offline')
  return {me:r.id,list:r.list.filter(a=>Array.isArray(a)&&/^[a-f0-9]{12}$/.test(a[0])&&isTown(a[1])&&nickname(a[2])!==null)}
 }
 let watchTown=-1,stream=false,postId=0,waitingPost=null,failures=0
 function watch(){
  if(!stream||!connected||live?.readyState!==1||pose?.[0]!==watchTown)return
  live.send(JSON.stringify({town:watchTown,watch:reader?.t===watchTown}))
 }
 function subscribed(){
  return stream&&connected&&live?.readyState===1&&watchTown===pose?.[0]
 }
 function settlePost(message){
  const pending=waitingPost
  if(!pending)return
  waitingPost=null;clearTimeout(pending.timer)
  if(message?.status===200&&message.town===pending.town)pending.resolve(message)
  else pending.reject(Object.assign(Error('not delivered'),{status:message?.status,delay:message?.delay||0,reason:message?.reason}))
 }
 function detach(){
  const ws=live
  live=null;stream=false;connected=false;watchTown=-1;lastPose=''
  settlePost();ws?.close()
 }
 function subscribe(t,fn){
  const slot={t,fn};reader=slot
  if(subscribed())watch()
  else pulseAt=0
  return ()=>{if(reader===slot){reader=null;watch()}}
 }
 async function sendNote(t,body){
  if(!active||!cap?.chat||pose?.[0]!==t||reader?.t!==t||waitingPost)throw Error('offline')
  // A timed-out send may already have arrived. Never replay it over HTTP.
  const m=subscribed()?await new Promise((resolve,reject)=>{
   const post=++postId
   waitingPost={post,town:t,resolve,reject,timer:setTimeout(()=>settlePost(),7800)}
   try{live.send(JSON.stringify({post,town:t,body,artist}))}catch{settlePost()}
  }):await get('note',{ticket,artist,town:t,body})
  return {sender:m.sender,text:m.text,at:m.now}
 }
 function redraw(){onUpdate?.(state)}
 const set=x=>{if(state.status!==x){state.status=x;redraw()}}
 function accept(m,fast){
  if(!active||m.town!==pose?.[0]||!int(m.world,0,1e7)||!int(m.here,0,m.world))return
  state.world=m.world;state.here=m.here
  if(!fast){
   if(/^[a-f0-9]{12}$/.test(m.id))state.me=m.id
  }
  if(m.tags&&typeof m.tags==='object')state.tags=m.tags
  if(!fast&&reader?.t===m.town&&Array.isArray(m.notes))reader.fn(m.notes,m.id)
  if(!fast&&ribbon)state.stops=cleanStops(m.stops)
  if(m.lights)shine(m)
  countLights(m.cargo)
  state.town=m.town
  if(fast||!connected){
   const traces={}
   if(!fast&&m.trails&&typeof m.trails==='object')for(const [id,v] of Object.entries(m.trails)){
    if(/^[a-f0-9]{12}$/.test(id)&&Array.isArray(v)&&readable(v[0])&&validTrail(v[1]))traces[id]=v
   }
   seenAt=Date.now()
   const known=ribbon&&Array.isArray(m.known)&&m.known.length<=limit?new Set(m.known.filter(id=>typeof id==='string'&&/^[a-f0-9]{12}$/.test(id))):null
   onPeers((m.peers||[]).filter(p=>Array.isArray(p)&&/^[a-f0-9]{12}$/.test(p[0])&&validPose(p.slice(1))&&p[1]===m.town).slice(0,limit),fast,traces,known)
  }
  set(connected?'live':'linked')
  redraw()
 }
 function roll(day){
  if(!day||calendarDay===day)return
  calendarDay=day;state.lights=0;state.lit=0;state.lanterns.clear();mapAt=0
 }
 function shine(m){
  if(!m.lights||m.town!==pose?.[0])return
  roll(m.day)
  const before=state.lit,at=m.lights.at||0
  if(at>before&&state.town===m.town&&sync()-at<24000&&state.lights<m.lights.n)onSpark(m.lights.n)
  state.lights=m.lights.n;state.lit=at;state.lanterns.set(m.town,state.lights)
 }
 async function info(){
  if(!http||updating||!enabled)return
  updating=true
  try{
   const start=Date.now(),v=await get('info',null,'GET',7400)
   if(v.v!==1||!v.online)throw Error()
   syncClock(v.now,start)
   misses=0;infoAt=Date.now()+30000
   if(!cap){pulseAt=0;errorCount=0}
   cap=v;state.hasNotes=v.chat===1;state.supportsTickets=v.ribbons===1;state.hosting=!!v.hosted;state.signedIn=!!v.signedIn
   if(enabled)set(active?'linking':'ready')
  }catch(e){
   // Loading a busy 3D town may outlast the first handshake. Spread retries
   // across active tabs, back off on an absent service and honour Retry-After.
   // The render loop checks infoAt only while we are active and not full.
   const unavailable=e.status===404||e.status===403||e.status===401
   const wait=unavailable?60000:Math.min(30000,(900+Math.random()*1300)*2**Math.min(5,misses++))
   infoAt=Date.now()+Math.max(wait,e.delay||0)
   if(enabled)set('offline')
  }
  finally{updating=false;redraw()}
 }
 function dial(){
  if(!cap?.socket||!active||live||!pose||!heartbeat||state.town!==pose[0]||Date.now()<connectAt||Date.now()<fullUntil)return
  const url=new URL(apiRoot+'live',location.href),town=pose[0]
  url.protocol=location.protocol==='https:'?'wss:':'ws:'
  connectAt=Date.now()+15000
  try{
   const ws=new WebSocket(url)
   live=ws;lastLive=Date.now()
   ws.onopen=()=>{
    if(ws===live&&pose&&pose[0]===town)ws.send(JSON.stringify({ticket,pose,watch:reader?.t===town}))
    else ws.close()
   }
   ws.onmessage=e=>{
    if(live!==ws||!active||typeof e.data!=='string'||e.data.length>6200||pose?.[0]!==town)return
    try{
     const m=JSON.parse(e.data);lastLive=Date.now()
     if(m.ready){
      if(m.id&&state.me&&m.id!==state.me){ws.close();return}
      stream=m.stream==='town-v1';watchTown=town;connected=true
      set('live');connectAt=0;failures=0
      if(stream)watch()
      return
     }
     if(m.town!==town)return
     if(m.ack){
      if(m.ack===waitingPost?.post)settlePost(m)
      return
     }
     if(Array.isArray(m.notes)){
      if(stream&&reader?.t===town&&m.id===state.me)reader.fn(m.notes.slice(0,12),m.id)
      return
     }
     if(stream)m.world=Math.max(state.world,m.here)
     accept(m,true)
    }catch{}
   }
   ws.onclose=()=>{
    if(ws!==live)return
    const wasLive=connected
    detach()
    // A proxy without upgrade support keeps working over the regular service.
    const delay=wasLive?3200:Math.min(180000,15000*2**Math.min(4,failures++))
    connectAt=Date.now()+delay+Math.random()*2200
    pulseAt=Date.now()+Math.random()*720
    if(active)set(heartbeat?'linked':'linking')
   }
   ws.onerror=()=>ws.close()
  }catch{live=null}
 }
 function pulse(){
  if(!active||!cap||!pose||Date.now()<fullUntil)return Promise.resolve(false)
  if(busy)return busy
  const own=seq,start=Date.now(),here=pose[0]
  lastPush=start
  const group=!!ribbon||state.here>=2&&state.here<=16
  const pier=voyageAt(sync()).town===here
  const moving=pose[5]===1||pose[5]===3
  pulseAt=start+(connected?(pier||ribbon?5700:14500):group?(pose[8]?2100:moving?3300:4800):moving?5200:8300)+Math.random()*790
  const trace=connected||!samples.length?undefined:samples.filter(x=>x[0]<start&&x[0]>=start-11500).slice(-17).map(x=>[x[0]-start,...x.slice(1)])
  const trail=trace?.some(p=>p[5]!==0||p[1]!==pose[1]||p[3]!==pose[3]||p[4]!==pose[4])?trace:undefined
  const code=ribbon
  const reading=reader?.t===here&&cap.chat===1&&!subscribed()
  if(reading)pulseAt=start+(state.here>90?5100:3300)+Math.random()*900
  const data={ticket,pose,live:connected,trail,ribbon:code||undefined,notes:reading||undefined,tags:cap.aliases===1&&!subscribed()||undefined,nick:state.nick||undefined}
  busy=retryConnection(()=>get('pulse',data),()=>active&&own===seq&&pose?.[0]===here).then(m=>{
   if(own!==seq||here!==pose?.[0]||code!==ribbon)return false
   syncClock(m.now,start);errorCount=0;heartbeat=Date.now();samples=samples.filter(p=>p[0]>=start-150);accept(m,false)
   return m.town===here
  }).catch(e=>{
   if(own!==seq)return false
   if(e.waiting){
    fullUntil=pulseAt=Date.now()+24000+Math.random()*8000
    detach()
    heartbeat=seenAt=0;state.world=state.here=0;state.town=-1
    state.mapLoaded=false;state.seats.clear();samples=[]
    onPeers([],false);set('full')
    return false
   }
   errorCount++
   if(!connected&&(!heartbeat||Date.now()-heartbeat>17000))set('offline')
   if(errorCount>=3){cap=null;infoAt=Date.now()+9000}
   pulseAt=Date.now()+Math.min(45000,2500*Math.pow(2,Math.min(errorCount,4)))+Math.random()*1200
   return false
  }).finally(()=>{if(seq===own)busy=null})
  return busy
 }
 function leave(){
  if(!active)return
  const t=ticket,pending=busy
  seenAt=0;samples=[];sampled=0;nextSignal=0;signalledAt=0
  active=false;seq++;busy=null;connected=false;lastTown=-1;pose=null;lastPose='';heartbeat=0;errorCount=0
  ticket=randomTicket()
  detach();connectAt=0;failures=0
  state.me='';state.tags={};state.town=-1;state.world=0;state.here=0;state.lights=0;state.lit=0;state.stops=[]
  onPeers([],false)
  set(enabled&&http?(cap?'ready':'offline'):'solo')
  if(http&&cap){
   const goodbye=()=>fetch(apiRoot+'leave',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ticket:t}),referrerPolicy:'no-referrer',keepalive:true})
   // A proxy may close an idle connection between the final pulse and this send.
   // The leave request is idempotent, and a dropped tab still expires by lease.
   const final=()=>goodbye().then(r=>{if(!r.ok&&r.status>=500)return goodbye()}).catch(()=>goodbye()).catch(()=>{})
   void final()
   // A request that was already in flight may reach the origin after our first leave.
   // These calls use the retired ticket, even if the tab has rejoined in the meantime.
   if(pending)void pending.then(final)
  }
 }
 function update(p){
  if(!http||!enabled||document.hidden||!p){leave();return}
  const n=Date.now()
  if(pose&&(p[5]>=3||pose[5]>=3)&&p[5]!==pose[5]){
   samples=[];sampled=0;signalledAt=0;nextSignal=0;changing()
  }
  active=true;pose=p
  if(ribbon&&n>=nextCheck){nextCheck=n+500;if(!remaining(ribbon,sync()))attend('')}
  if(n<fullUntil){set('full');return}
  if(lastTown!==p[0]){nextSignal=0;signalledAt=0}
  // Leave a short window for a return wave on slower HTTP links.
  if(p[8]){nextSignal=p[8];signalledAt=n}
  if(!connected&&nextSignal&&!p[8]&&n-signalledAt<5400)pose=[...p.slice(0,8),nextSignal]
  if(seenAt&&n-seenAt>39000){
   seenAt=0;state.world=0;state.here=0;state.town=-1;state.seats.clear();state.mapLoaded=false
   onPeers([],false);set('offline')
  }
  if(!cap){if(n>=infoAt)void info();return}
  if(p[0]!==lastTown){
   if(live){detach();connectAt=0}
   state.tags={}
   lastTown=p[0];pulseAt=0;samples=[];sampled=0;state.town=-1;state.here=0;state.lit=0;state.lights=0;onPeers([],false);redraw()
  }
  if(!connected&&n-sampled>=360){
   if(!samples.length||samples.at(-1)[0]<n)samples.push([n,...p.slice(1,6)])
   if(samples.length>17)samples.shift()
   sampled=n
   if((p[5]===1||p[5]===3)&&n-lastPush>=5300&&state.status!=='full'&&!errorCount)pulseAt=0
  }
  if(live&&n-lastLive>12200){
   detach();connectAt=n+12000+Math.random()*5000;pulseAt=0
   set('linked')
  }
  dial()
  if(connected&&live?.readyState===1&&n-lastHello>=(state.here>80?305:state.here>24?225:160)){
   const raw=JSON.stringify(p)
   if(lastPose!==raw||n-lastHello>5600){
    if(live.bufferedAmount<4096){live.send(raw);lastHello=n;lastPose=raw}
   }
  }
  if(n>=pulseAt&&n-lastPush>=650)void pulse()
 }
 function changing(){if(enabled&&state.status!=='full'&&!errorCount)pulseAt=0}
 async function ring(receipt){
  if(!enabled||!cap||!active||pose?.[0]!==receipt.townId)return false
  const own=seq
  try{
   if(busy)await busy
   if(state.town!==receipt.townId||Date.now()-heartbeat>24000){if(!await pulse())return false}
   if(seq!==own)return false
   const data={ticket,artist,receipt}
   const m=await retryConnection(()=>get('ring',data),()=>enabled&&active&&own===seq&&pose?.[0]===receipt.townId)
   if(seq===own){shine(m);mapAt=0;redraw()}
   return true
  }catch{return false}
 }
 // The light is a fixed in-game signal. It carries no free text or user model.
 async function send(voyage){
  if(state.sending||voyageAt(sync()).no!==voyage.no)return null
  const own=seq
  function remember(number,shared){
   const stamp={no:voyage.no,number,shared}
   state.ship=stamp
   try{localStorage.setItem(mooring,JSON.stringify(stamp))}catch{}
   return stamp
  }
  if(!enabled||!http){
   if(!state.ship?.shared||state.ship.no!==voyage.no)return remember(1,false)
   return {no:voyage.no,number:1,shared:false}
  }
  if(!cap||!active||pose?.[0]!==voyage.town)return null
  state.sending=true
  try{
   if(busy)await busy
   if(own!==seq||!active||pose?.[0]!==voyage.town)return null
   if(state.town!==voyage.town||Date.now()-heartbeat>21000){if(!await pulse())return null}
   if(own!==seq||!active||pose?.[0]!==voyage.town)return null
   const data={ticket,artist,town:voyage.town,voyage:voyage.no}
   const m=await retryConnection(()=>get('send',data),()=>enabled&&active&&own===seq&&pose?.[0]===voyage.town)
   if(seq!==own||m.town!==voyage.town||!validCargo(m.cargo)||m.cargo.no!==voyage.no||!int(m.number,1,m.cargo.n))return null
   countLights(m.cargo);mapAt=0;redraw()
   return remember(m.number,true)
  }catch{return null}
  finally{state.sending=false}
 }
 async function chart(force=false){
  if(!enabled||!http)return false
  if(loaded)return loaded
  if(!force&&Date.now()<mapAt)return false
  const epoch=mapEpoch
  mapAt=Date.now()+18000
  loaded=get('map').then(m=>{
    if(!enabled||epoch!==mapEpoch)return false
    if(!calendarDay||m.day>=calendarDay)roll(m.day);else return false
    if(!Array.isArray(m.seats)||!Array.isArray(m.lights))throw Error('map')
    const unpack=arr=>new Map(arr.filter(a=>isTown(a[0])&&int(a[1],0,1e8)).map(a=>[a[0],a[1]]))
    countLights(m.cargo)
    state.seats=unpack(m.seats);state.lanterns=unpack(m.lights);state.mapLoaded=true
    if(!active)state.world=[...state.seats.values()].reduce((a,c)=>a+c,0)
    redraw();return true
  }).catch(()=>false).finally(()=>{loaded=null})
  return loaded
 }
 function toggle(yes){
  enabled=yes;mapEpoch++;mapAt=0
  if(!yes){attend('');leave();state.cargo=null;state.mapLoaded=false;state.world=0;state.here=0;state.seats.clear();state.lanterns.clear();set('solo')}
  else{set(http?'linking':'solo');pulseAt=0;connectAt=0;void info()}
 }
 if(enabled&&http)void info()
 addEventListener('pagehide',leave)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();else{pulseAt=0;connectAt=0}})
 addEventListener('online',()=>{if(enabled){cap=null;infoAt=0;void info()}})
 return {state,rename,visitors,subscribe,sendNote,attend,get ribbon(){return ribbon},waiting:()=>Math.max(0,Math.ceil((fullUntil-Date.now())/1000)),now:sync,chart,update,leave,ring,send,toggle,changing,info,get enabled(){return enabled&&http},get available(){return http},journal:(body,method)=>get('journal',body,method)}
}
