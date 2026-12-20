// This notebook belongs to the visitor's browser. It is intentionally separate
// from the original citizen / rail data. Only positive, typed records are merged.
import {issued} from './editions.mjs'
import {shortLine,say} from './language.mjs'
import {acts,routeFor,topicFor} from './route.mjs'
const key='kazemachi-lanterns.1',int=(n,k=1e7)=>Number.isInteger(n)&&n>=0&&n<=k?n:0
const town=t=>int(t,500)===t
const array=a=>Array.isArray(a)?a:[]
const flags=(a,max=500)=>[...new Set(array(a).filter(n=>int(n,max)===n))]
const safePair=(a,b)=>array(a).length===2&&int(a[0],7)===a[0]&&int(a[1],b)===a[1]
const recipe=[[0,2],[2,4],[3,1],[4,3],[1,8],[0,7],[5,2],[7,1]]
export const score=[0,4,7,-1,5,4,2,0,1,4,0,-1]
export const stallsDone=['shell','fish','music','ice','post','lantern','ride','show']
const unique=(a,b,lim)=>[...new Set([...a,...b])].slice(-lim)
const validPost=(W,s)=>s&&town(s.from)&&town(s.to)&&s.from!==s.to&&W.neighbors[s.from].some(e=>e[0]===s.to)&&W.allOf[s.to].includes(s.n)?{n:s.n,to:s.to,from:s.from,tint:int(s.tint,9),variant:int(s.variant,2),sender:W.allOf[s.from].includes(s.sender)&&W.profile(s.sender).away===s.n?s.sender:0}:null
function digest(W,s){
 const q=s&&s.v===1?s:{}
 const forms=array(q.forms).filter(p=>safePair(p,9)).slice(-12)
 const played=array(q.song).length===12&&q.song.every(n=>n===-1||int(n,7)===n)&&q.song.some(n=>n!==-1)
 const wishes=array(q.wishes).filter(a=>Array.isArray(a)&&town(a[0])&&int(a[1],9)===a[1]&&typeof a[2]==='string'&&shortLine(a[2])).slice(-8).map(a=>[a[0],a[1],shortLine(a[2])])
 const marks=Object.fromEntries(Object.entries(q.marks??{}).filter(([k,m])=>town(+k)&&String(+k)===k&&int(m,32767)===m))
 const caught=Array.from({length:10},(_,i)=>int(q.caught?.[i]))
 const parcels=array(q.parcels).map(s=>validPost(W,s)).filter(Boolean).slice(-100)
 const cone=array(q.cone).length===3&&q.cone.every(v=>int(v,5)===v)
 const log=array(q.log).filter(x=>Array.isArray(x)&&town(x[0])&&int(x[1],7)===x[1]).slice(-16).map(a=>[a[0],a[1]])
 const friends=flags(q.friends,50000).filter(n=>n>0).slice(-360)
 const glass=Object.fromEntries(Object.entries(q.glass||{}).filter(([k,n])=>town(+k)&&String(+k)===k&&int(n,5)===n))
 return {v:1,meals:flags(q.meals,50000).filter(x=>x>0),ticket:int(q.ticket,31),glass,friends,opened:flags(q.opened).filter(x=>x>0),reunions:flags(q.reunions).filter(x=>x>0&&array(q.opened).includes(x)),duet:flags(q.duet),flight:flags(q.flight),forms:forms.length?forms:recipe.map(pair=>pair.slice()),song:played?q.song:score.slice(),log,marks,stamps:flags(q.stamps,7),hands:int(q.hands,32767),launched:int(q.launched),encore:flags(q.encore),
   caught,fish:int(q.fish,9),best:int(q.best,10000),cone:cone?q.cone:[],ice:int(q.ice),wishes,storedOn:flags(q.storedOn),post:validPost(W,q.post),parcels,delivered:int(q.delivered),
   seen:flags(q.seen),homes:flags(q.homes),destination:town(q.destination)?q.destination:23,accent:int(q.accent,9),record:q.record===true}
}
export function passport(api){
 const {ctx}=api.people,{W,state,env}=ctx
 let old=null,stored=false
 try{old=JSON.parse(localStorage.getItem(key))}catch{}
 let data=digest(W,old),lastDrop=null
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(data));stored=true}catch{stored=false}}
 function money(n){
  api.life.book.coins=Math.min(99999999,api.life.book.coins+n)
  api.life.ledger.commit()
 }
 const t=()=>state.t
 const album=(a,opt)=>{if(!a.includes(opt))a.push(opt)}
 function visit(n,leg){
   lastDrop=null
   // Warps reset the route and can never complete a real carriage or flight.
   const p=data.post
   if(leg&&p&&n===p.to&&leg.from===p.from-1){
     lastDrop=p;data.parcels.push(p);data.parcels=data.parcels.slice(-100)
     data.post=null;data.delivered++
     money(9);album(data.stamps,4)
     data.log.push([n,4]);data.log=data.log.slice(-16)
   }
   if(!data.seen.includes(n)||lastDrop){album(data.seen,n);save()}
   return lastDrop
 }
 function startPost(to,i,sender=0){
   const from=t(),v=W.allOf[to],n=sender&&W.allOf[from].includes(sender)?W.profile(sender).away:v[(from*13+to*53+data.delivered*17)%v.length]
   const parcel=validPost(W,{from,to,n,tint:data.accent,variant:i,sender})
   if(parcel&&!data.post){data.post=parcel;save();return parcel}
   return null
 }
 function openLetter(t){
   if(!issued[t]||!t||data.opened.includes(t))return false
   album(data.opened,t);save()
   return true
 }
 function reunion(n){
   const home=state.t
   if(!home||issued[home]?.[0]!==n||!data.opened.includes(home)||data.reunions.includes(home)||state.talking!==n)return false
   album(data.reunions,home);money(12);save()
   return true
 }
 function buildBox(choice){
   if(int(choice,5)!==choice)return false
   const fresh=!Number.isInteger(data.glass[t()])
   if(fresh)money(10)
   data.glass[t()]=choice;save();return fresh
 }
 function harmony(){
   if(data.duet.includes(t()))return false
   album(data.duet,t());money(6);save();return true
 }
 function signal(){
   if(data.flight.includes(t()))return false
   album(data.flight,t());money(5);save();return true
 }
 function meet(n){
   if(!W.allOf[t()].includes(n)||data.friends.includes(n))return false
   data.friends.push(n);data.friends=data.friends.slice(-360);save();return true
 }
 function stamp(id){
   const i=stallsDone.indexOf(id)
   if(i<0)return
   const first=!data.stamps.includes(i)
   if(first){data.stamps.push(i);money(3)}
   data.log.push([t(),i]);data.log=data.log.slice(-16);album(data.homes,t());save()
   return first
 }
 function change(a){
   const n=t(),m=data.marks[n]||0
   data.marks[n]=m|(1<<a.i)
   data.destination=n
   if(m!==data.marks[n])save()
 }
 function action(id){
   const j=acts.findIndex(a=>a.id===id)
   if(j<0)return
   const k=1<<j
   if(!(data.hands&k)){data.hands|=k;save()}
 }
 function wish(text,c){
   const s=shortLine(text)
   if(!s)return false
   data.wishes.push([t(),int(c,9),s]);data.wishes=data.wishes.slice(-8);data.accent=int(c,9)
   album(data.storedOn,t());stamp('lantern')
   return true
 }
 function finish(){
   const n=t(),first=!data.encore.includes(n)
   const all=routeFor(n).every(a=>data.marks[n]&(1<<a.i))
   if(all&&first){money(8);album(data.encore,n);save()}
   return all&&first
 }
 function mix(other){
  if(!other||other.v!==1)return false
  const more=digest(W,other),local=data
  data.glass={...more.glass,...data.glass}
  for(const item of ['seen','stamps','homes','encore','storedOn','flight','duet','opened','reunions'])data[item]=unique(data[item],more[item],501)
  for(const field of ['hands','ticket'])data[field]|=more[field]
  for(const a of ['launched','best','ice','delivered'])data[a]=Math.max(data[a],more[a])
  for(const t of Object.keys(more.marks))data.marks[t]=(data.marks[t]||0)|more.marks[t]
  for(let i=0;i<10;i++)data.caught[i]=Math.max(more.caught[i],data.caught[i])
  data.meals=unique(local.meals,more.meals,50000)
  data.friends=unique(local.friends,more.friends,360)
  if(more.stamps.includes(0))data.forms=more.forms
  if(more.stamps.includes(1))data.fish=more.fish
   if(more.stamps.includes(2))data.song=more.song
  if(more.cone.length)data.cone=more.cone
  if(!data.post)data.post=more.post
  for(const [k,n] of [['wishes',8],['parcels',100],['log',16]])data[k]=unique(local[k].map(q=>JSON.stringify(q)),more[k].map(q=>JSON.stringify(q)),n).map(q=>JSON.parse(q))
  data.accent=more.accent
  save()
  return true
 }
 function close(id){
  if(id==='post'){data.post=null;save()}
 }
 const earned=(id)=>data.stamps.includes(stallsDone.indexOf(id))
 const checked=(t,a)=>!!((data.marks[t]??0)&(1<<a.i))
 const unlocked=(id)=>!!(data.hands&(1<<acts.find(a=>a.id===id).i))
 return {data,mix,save,buildBox,meet,signal,openLetter,reunion,harmony,change,action,stamp,visit,startPost,wish,finish,close,earned,checked,unlocked,get balance(){return api.life.book.coins},get stored(){return stored},get received(){return lastDrop}}
}
