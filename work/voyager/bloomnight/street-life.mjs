// SPDX-License-Identifier: MIT
import {storeData,locals} from './street-index.mjs'
const memo=new Map()
function read(k,data){
 if(memo.has(k))return memo.get(k)
 if(!data)return null
 const value=JSON.parse(data)
 memo.set(k,value)
 if(memo.size>21)memo.delete(memo.keys().next().value)
 return value
}
export const street=t=>read(t,storeData[t])
export const neighbor=n=>read('r'+n,locals[n])
export const activities=[
 ['風車の調律','Turn the sails'],['線路をつなぐ','Switch the tracks'],['花束を仕立てる','Bind a bouquet'],
 ['星座をなぞる','Draw the stars'],['水晶に光を通す','Light the crystals'],['旋律を弾き返す','Play it back'],
 ['果実を受け止める','Catch the harvest'],['帆船を操る','Pilot a skyship'],['絵本を直す','Mend a picture book'],['船に光で返事する','Signal the ship']
]
export const districtKind=t=>(t-1)%10
export const stampKey='kazemachi.street.desk.1'
export function dateKey(){
 const d=new Date()
 return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()
}
export const code=t=>String(t).padStart(3,'0')
export function fortune(t,date=dateKey()){
 let v=(Math.imul(t,0x45d9f3b)^Math.imul(date,0x9e3779b1))>>>0
 v=Math.imul(v^v>>>16,0x7feb352d)>>>0
 return (v^(v>>>15))>>>0||1
}
const allowedNotes=new Set([60,62,64,65,67,69,71,72,74,76,77,79,81])
const validDay=k=>{
 if(!/^20[0-9]{6}$/.test(k))return false
 const n=Number(k),d=new Date(Math.floor(n/10000),Math.floor(n/100)%100-1,n%100)
 return Number.isFinite(+d)&&n===d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()
}
const townKey=t=>/^[1-9]\d{0,2}$/.test(t)&&+t<=500
const ranks={visits:31,stars:3,restored:7,post:3}
export function unpackJournal(x){
 const map=k=>{
  const out={}
  for(const [t,v] of Object.entries(x?.[k]||{})){
   const item=k==='colors'&&/^\d{4,5}$/.test(t)&&+t>=5010&&+t<=10002&&+t%10<3
   if(!townKey(t)&&!item)continue
   if(k==='post'&&v===0)continue
   if(k==='tunes'){
    if(Array.isArray(v)&&v.length===8&&v.every(n=>allowedNotes.has(n)))out[t]=v.slice()
   }else if(Number.isSafeInteger(v)&&v>=0&&(k==='colors'?v<=0xffffff:k in ranks?v<=ranks[k]:validDay(v)))out[t]=v
  }
  return out
 }
 const duets={}
 for(const [key,r]of Object.entries(x?.duets||{})){
  if(townKey(key)&&Array.isArray(r)&&r.length===11&&r.every(Number.isSafeInteger)&&validDay(r[0])&&
    r[1]>=1&&r[1]<=50000&&r[2]>=0&&r[2]<16&&r.slice(3).every(n=>n>=48&&n<=84))duets[key]=r.slice()
 }
 const trip={}
 for(const day of Object.keys(x?.trip||{}).filter(validDay).sort().slice(-90)){
  const r=x.trip[day]
  if(Array.isArray(r)&&r.length===3&&r.every(n=>Number.isInteger(n)&&n>=0&&n<=500))trip[day]=r.slice()
 }
 const a=x?.letter
 const letter=a&&Number.isInteger(a.t)&&a.t>0&&a.t<=500&&[0,1].includes(a.ch)&&[1,2].includes(a.step)?{t:a.t,ch:a.ch,step:a.step}:null
 return {duets,trip,workshop:map('workshop'),seen:map('seen'),restored:map('restored'),lights:map('lights'),visits:map('visits'),stars:map('stars'),post:map('post'),colors:map('colors'),tunes:map('tunes'),snacks:map('snacks'),day:map('day'),letter}
}
function saved(){
 try{return unpackJournal(JSON.parse(localStorage.getItem(stampKey)||'{}'))}catch{return unpackJournal({})}
}
export function recordTrip(t,which){
 const today=dateKey()
 const page=journal.trip[today]??=[0,0,0]
 if(!page[which])page[which]=t
 for(const date of Object.keys(journal.trip).sort().slice(0,-90))delete journal.trip[date]
}
export function suitcase(){
 return JSON.stringify({edition:'kazemachi-lane-v1',saved:dateKey(),journal})
}
export function restoreTrip(data){
 if(typeof data!=='string'||data.length>220000)throw Error('Invalid travel file')
 const content=JSON.parse(data)
 if(content?.edition!=='kazemachi-lane-v1'||!content?.journal||!content.journal.visits)throw Error('Unknown edition')
 const source=unpackJournal(content.journal)
 // Never replace local creative choices. Merge achievements and fill empty slots.
 for(const name of ['workshop','seen','visits','restored','stars','day','snacks','lights','post','colors','tunes','duets']){
  const out=journal[name]
  for(const [key,value]of Object.entries(source[name])){
   if(name==='visits'||name==='restored'||name==='post')out[key]=(out[key]||0)|value
   else if(['stars','day','snacks','lights','seen','workshop'].includes(name))out[key]=Math.max(out[key]||0,value)
   else out[key]??=value
  }
 }
 for(const [date,row]of Object.entries(source.trip))journal.trip[date]=row.map((n,i)=>journal.trip[date]?.[i]||n)
 for(const date of Object.keys(journal.trip).sort().slice(0,-90))delete journal.trip[date]
 journal.letter??=source.letter
 save()
}

export const journal=saved()
let epoch=0,lasting=true
export const version=()=>epoch
export const durable=()=>lasting
export function save(){
 epoch++
 try{localStorage.setItem(stampKey,JSON.stringify(journal));lasting=true}catch{lasting=false}
}
export const progress=t=>journal.visits[t]||0
export const did=(t,k)=>!!(progress(t)&(1<<k))
export const total=t=>[0,1,2,3,4].filter(k=>did(t,k)).length
export function award(t,j){
 journal.visits[t]=progress(t)|(1<<j)
 if(!j)journal.day[t]=dateKey()
 recordTrip(t,j<=1?0:j===4?2:1)
 save()
}
export function delivery(){
 const a=journal.letter
 if(!a)return null
 const source=street(a.t)
 return {...a,dest:source.dest,go:a.step===1?source.dest:a.t,source}
}
export const hex=n=>'#'+(n&0xffffff).toString(16).padStart(6,'0')
export const printable=(pattern,palette)=>{
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=100
 const ctx=canvas.getContext('2d')
 const cols=[null,0x15334a,palette[0]||0xffb42e,0xe8534b,0x028b94,0xfffbe9]
 ctx.fillStyle='#fff7dc';ctx.fillRect(0,0,100,100)
 for(let y=0;y<10;y++)for(let x=0;x<10;x++){
  const c=+pattern[y][x]
  if(c){ctx.fillStyle=hex(cols[c]);ctx.fillRect(5+9*x,5+9*y,9,9)}
 }
 return canvas.toDataURL()
}

// The lane and the existing resident clock use the same people and time slots.
// No per-frame scan of the 50,000-person registry, and no copy of a whole day.
export const crossroads={town:0,key:'',guests:[],player:null}
export function streetClock(ctx,t,runner){
 crossroads.player=runner
 const key=t+'-'+ctx.state.mode+'-'+Math.floor(ctx.minute())+'-'+dateKey()
 if(crossroads.key===key)return
 crossroads.town=t;crossroads.key=key
 const keyDay=dateKey()
 if(t>=1&&t<=500&&journal.seen[t]!==keyDay){journal.seen[t]=keyDay;save()}
 const roster=ctx.cast()?.local?.here||[],size=roster.length
 const start=fortune(t)%Math.max(1,size)
 const today=[]
 for(let i=0;i<size&&today.length<2;i++){
  const n=roster[(start+i)%size],visit=ctx.here(n)
  if(visit.t===t&&!today.includes(n))today.push(n)
 }
 crossroads.guests=today
}

export function twist(t,j,date=dateKey()){
 const z=fortune(t+1024*(j+1),date)
 const rotation=[1+z%3,1+(z>>>5)%3,1+(z>>>11)%3]
 const aligned=i=>rotation[i]%4===0
 return {rotation,aligned,solved:false,turn(i){
   if(this.solved||aligned(i))return
   rotation[i]++
   this.solved=rotation.every((_,k)=>aligned(k))
   if(this.solved){
     recordTrip(t,1)
     journal.restored[t]=(journal.restored[t]||0)|(1<<j)
     save()
   }
 }}
}
