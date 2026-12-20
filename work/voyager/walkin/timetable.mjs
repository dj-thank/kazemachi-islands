// Numeric public town IDs are 0 for the harbour and 1 through 500 for the districts.
// A traveller only occupies a single stop. The returning train is not a street.
export const DAYS=['仕事の日','休日・一巡目','休日・二巡目']
export const kinds=['横丁の入口','仕事場の窓口','広場の西側','広場の東側','駅の改札前']
export const stops=[
 [-4.005,18.79,0],[-4.005,20.732,0],
 [4.005,18.79,1],[4.005,20.732,1],
 [-4.005,26.558,2],[-4.005,28.5,2],
 [4.005,26.558,3],[4.005,28.5,3],
 [3.83,33.823,4],[3.83,35.765,4]
].map(([u,v,k],i)=>({u,v,k,i,h:.0255,side:Math.sign(u)}))
export const aimHeight=.985
export const faceAngle=(q,a,x,z)=>Math.atan2(a.u-x,z-a.v)-q.a
export function approach(q,s,d=.0){
 const u=s.side*(1.073+d),v=s.v+(s.i%2?-.492:.492)
 return {...q.at(u,v,s.k===4&&Math.abs(u)<=2.245?.093:.0255),yaw:faceAngle(q,s,u,v),pitch:-.181}
}
export function arrivalTime(minute){return minute>=340&&minute<998?0:minute>=998&&minute<1160||minute>=280&&minute<340?1:2}
export const stamp=m=>((Math.floor(m)%1440)+1440)%1440
export const toTime=v=>String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0')
export const readTime=s=>{const m=String(s).match(/^([0-1]\d|2[0-3]):([0-5]\d)$/);return m?+m[1]*60+ +m[2]:null}
export const meters=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const laneOrder=[[0,1,2,3,4,5,6,7,8,9],[2,3,6,7,4,5,0,1,8,9],[4,5,6,7,0,1,2,3,8,9],[6,7,4,5,2,3,0,1,8,9],[8,9,4,5,6,7,0,1,2,3]]
export function entrance(stop){
 if(stop.type==='train'||stop.type==='sleep'||stop.spot.includes('番地・'))return -1
 if(stop.spot.startsWith('駅の'))return 4
 if(stop.type==='work'||stop.spot.includes('休憩席'))return 1
 if(stop.type==='near'||stop.spot.includes('の踊り場'))return 0
 if(stop.spot.endsWith('の前'))return 3
 return 2
}
export function residentClock(W) {
 const cache=new Map()
 const valid=n=>Number.isInteger(n)&&n>0&&n<=W.count
 function day(n,mode){
  const k=n*3+mode
  if(!cache.has(k)){
   if(cache.size>=1550)cache.delete(cache.keys().next().value)
   cache.set(k,W.day(n,mode))
  }
  return cache.get(k)
 }
 const when=(n,minute,mode)=>W.current(day(n,mode),minute)
 function publicStop(n,m,mode){
  const a=when(n,m,mode)
  if(entrance(a)>=0)return {...a,time:m,mode,skip:false}
  const next=day(n,mode).filter(e=>entrance(e)>=0).sort((a,b)=>((a.m-m+1440)%1440)-((b.m-m+1440)%1440))[0]
  if(!next)throw Error('No public appointment for '+W.id(n))
  return {...next,time:next.m,mode,skip:true}
 }
 // A compact public forecourt depicts the entrances to the stops in the book.
 // The people who are having the same appointment always take neighbouring places.
 function roll(t,m,mode){
  const home=W.allOf[t]
  const nums=mode?home.concat(home.map(k=>W.rows[k-1][11])):home
  const here=[],quiet=[],road=[]
  for(const n of nums){
   const a=when(n,m,mode)
   if(t!==a.t)continue
   if(entrance(a)<0){(a.type==='train'?road:quiet).push(n);continue}
   here.push(n)
  }
  return {here,quiet,road,home}
 }
 function cast(t,minute,mode,lead,priority=[],prior=null){
  const m=stamp(minute),area=roll(t,m,mode)
  const at=new Set(area.here),present=new Set(),actors=Array(stops.length).fill(null),moving=Array(7).fill(null)
  const now=n=>when(n,m,mode)
  const paint=(n,a,i)=>{
   if(i<0||actors[i]||present.has(n))return
   actors[i]={n,a,at:stops[i]};present.add(n)
  }
  function add(n){
   if(!at.has(n)||present.has(n))return
   const a=now(n),lane=entrance(a)
   const i=laneOrder[lane].find(k=>stops[k].k===lane&&!actors[k])
   if(i===undefined)return
   paint(n,a,i)
   const group=a.type==='club'
   for(const f of a.who){
    if(present.has(f)||!at.has(f))continue
    const b=now(f)
    if(b.t!==a.t||b.spot!==a.spot)continue
    const j=laneOrder[lane].find(k=>!actors[k]&&(stops[k].k===lane||group&&stops[k].k!==4))
    if(j!=null)paint(f,b,j)
   }
  }
  // 05:05. Viewed from the street, Hotaru stands left of the flower, Asahi right.
  // A visitor may request a different pair on the same landing.
  if(t===23&&mode===0&&m>=299&&m<315&&(!lead||[3266,3265].includes(lead)||!at.has(lead)||entrance(now(lead))!==0))add(3265)
  add(lead)
  for(const n of priority)add(n)
  if(prior?.t===t&&prior.mode===mode){
   for(const row of prior.actors)if(row&&at.has(row.n)){
    const a=now(row.n)
    if(a.m===row.a.m&&a.spot===row.a.spot&&!a.who.length)paint(row.n,a,row.at.i)
   }
   prior.moving.forEach((p,i)=>{
    if(!p||!at.has(p.n)||present.has(p.n))return
    const a=now(p.n)
    if(a.type==='walk'){present.add(p.n);moving[i]={n:p.n,a}}
   })
  }
  const offset=Math.floor(m/25)*11+t*13
  const rank=n=>(Math.imul(n+offset,0x45d9f3b)>>>0)%65537
  area.here.sort((a,b)=>Number(!now(a).who.length)-Number(!now(b).who.length)||rank(a)-rank(b))
  const extras=[]
  for(const n of area.here){
   if(present.has(n))continue
   const a=now(n)
   if(a.type==='walk'){extras.push(n);continue}
   add(n)
  }
  for(const n of extras){
   const k=moving.indexOf(null)
   if(k<0){add(n);continue}
   if(present.has(n))continue
   moving[k]={n,a:now(n)};present.add(n)
  }
  // Meetings take precedence. A quiet street is allowed to be quiet.
  return {t,mode,m,actors,moving,local:area,present,lead:actors.find(r=>r?.n===lead)||null}
 }
 function shared(n){
  const a=W.profile(n)
  const p=day(n,1).find(x=>x.type==='near'),c=day(n,1).find(x=>x.type==='club')
  const friends=[1,2].map(mode=>{
   const q=day(n,mode).find(e=>e.type==='meet')
   return {mode,t:q.t,time:q.m,friend:a.away,spot:q.spot,stop:q}
  })
  return {near:{mode:1,t:p.t,time:p.m,friend:a.neighbor,spot:p.spot},crew:{mode:1,t:c.t,time:c.m,spot:c.spot},friends}
 }
 function choices(n){
  const z=W.profile(n),a=day(n,0)
  const busy=a.find(x=>x.type==='work'&&x.m===z.start)
  const pass=a.find(x=>x.m===(z.start-30+1440)%1440)
  const p=shared(n)
  return [{mode:0,time:busy.m,spot:busy.spot,t:z.t,tag:'仕事の時間'},
     {mode:0,time:pass.m,spot:pass.spot,t:z.t,tag:'いつもの行き道'},
     {...p.near,tag:'近所の'+W.first(z.neighbor)+'と'},
     ...p.friends.map(f=>({...f,tag:W.first(z.away)+'と'+(f.t===z.t?'地元で':'ひと駅先で')})),
     {...p.crew,tag:z.crewName}]
 }
 function parse(link){
  const room=/^#table\/(?:KZ-)?(\d{1,5})$/.exec(link)
  if(room&&valid(+room[1])){
   const n=+room[1],mode=1,q=publicStop(n,1065,mode)
   return {n,mode,minute:q.time,t:q.t,table:true}
  }
  const parts=/^#(?:visit|meet)\/(?:KZ-)?(\d{1,5})(?:\/([012])\/(\d{1,4}))?$/.exec(link)
  if(!parts||!valid(+parts[1])||+parts[3]>=1440)return null
  const n=+parts[1],mode=+(parts[2]||0)
  const q=publicStop(n,parts[3]===undefined?W.rows[n-1][14]:+parts[3],mode)
  return {n,mode,minute:q.time,t:q.t}
 }
 return {valid,when,day,cast,roll,publicStop,shared,choices,parse}
}

// Progress from the book and the street can travel both ways. Import is monotonic.
// A half-finished, differently coloured group craft keeps the local choice.
export function join(W,local,imported){
 if(imported?.version!==1||typeof imported.events!=='object'||imported.events==null||Array.isArray(imported.events)||!Array.isArray(imported.marks)||!Array.isArray(imported.listen))throw Error('記録の形式が異なります')
 const f=W.notebook(imported),s=local.snapshot(),rank=['ask','hurt','agree','passed','complete']
 const events={...s.events}
 for(const [k,v]of Object.entries(f.events)){
  if(!/^[1-9]\d{0,4}$/.test(k))continue
  const old=local.status(+k)
  if(rank.indexOf(v.stage)>rank.indexOf(old))events[k]={...v,healed:v.healed||!!events[k]?.healed}
  else if(rank.indexOf(v.stage)>=2&&v.healed&&events[k])events[k].healed=true
 }
 const groups=new Map(local.circles)
 for(const [k,v]of f.circles)if(!groups.has(k)||!groups.get(k)[2]&&v[2]&&groups.get(k)[1]===v[1]&&groups.get(k)[0]===v[0])groups.set(k,v)
 return W.notebook({version:1,events,circles:[...groups.values()],marks:[...new Set([...s.marks,...f.marks])],listen:[...new Set([...s.listen,...f.listen])]})
}

