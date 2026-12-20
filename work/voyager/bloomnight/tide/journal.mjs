import {cleanJournal,isTown} from './protocol.mjs'
import {GAME_IDS} from '../almanac/core.mjs'

const key='kazemachi.tide.journal.1',prefs='kazemachi.tide.prefs.1'
const keep=(a,b,len)=>[...new Set([...b,...a])].slice(-len)
const more=(a,v,n)=>[...a.filter(x=>x!==v),v].slice(-n)
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const fromPost=()=>read('kazemachi.pocket-post.1')
export function makeJournal(book,postOffice){
 const q=read(prefs),options={online:q?.online!==false,follow:q?.follow!==false,shared:q?.shared!==false,weather:q?.weather!==false,announcements:q?.announcements!==false}
 const state=cleanJournal(read(key))||cleanJournal({v:1})
 let saved=!!state.last,signature='',previous=0
 function capture(){
  state.seen=keep(state.seen,book.data.seen,501)
  state.letters=keep(state.letters,book.data.opened,501)
  const post=fromPost()
  if(Array.isArray(post))state.post=keep(state.post,post.filter(isTown),501)
  if(state.last&&state.stops.at(-1)!==state.last.t)state.stops=more(state.stops,state.last.t,24)
  return cleanJournal(state)
 }
 function commit(){
  const previous=cleanJournal(read(key))
  if(previous){
   for(const k of ['seen','letters','post','trail'])state[k]=keep(state[k],previous[k],501)
   const dup=new Set(state.marks.map(x=>x[1]+'/'+x[0]))
   state.marks=[...previous.marks.filter(x=>!dup.has(x[1]+'/'+x[0])),...state.marks].slice(-1503)
  }
  saved=write(key,capture());return saved
 }
 function savePlace(t,p,forced=false){
  if(!isTown(t)||!p||!Number.isFinite(p.floor))return false
  const at=Date.now(),point=[p.x,p.z,p.floor,Math.atan2(Math.sin(p.yaw),Math.cos(p.yaw)),p.pitch].map(x=>Math.round(x*1000)/1000)
  const where=t+':'+point.join(',')
  if(!forced&&(where===signature||at-previous<3200))return saved
  signature=where;previous=at
  state.last={t,p:point,at}
  if(state.stops.at(-1)!==t)state.stops=more(state.stops,t,24)
  if(!state.seen.includes(t))state.seen.push(t)
  return commit()
 }
 function mark(event,town){
  if(!isTown(town)||!GAME_IDS.includes(event.game))return false
  if(!state.marks.some(m=>m[1]===event.dayKey&&m[0]===town)){
   state.marks.push([town,event.dayKey,GAME_IDS.indexOf(event.game)])
   state.marks=state.marks.slice(-1503)
  }
  state.trail=more(state.trail,town,501)
  return commit()
 }
 function merge(data,choose=false){
  const other=cleanJournal(data)
  if(!other)return false
  for(const k of ['seen','letters','post','stops','trail','pinned'])state[k]=keep(state[k],other[k],k==='stops'||k==='pinned'?24:501)
  const active=new Map()
  for(const m of [...state.marks,...other.marks])active.set(m[1]+'/'+m[0],m)
  state.marks=[...active.values()].sort((a,b)=>a[1].localeCompare(b[1])).slice(-1503)
  const use=other.last&&(choose||other.last.at>(state.last?.at||0))
  if(use)state.last=other.last
  book.data.opened=keep(book.data.opened,state.letters.filter(x=>x>0),500)
  book.data.seen=keep(book.data.seen,state.seen,501)
  book.save();postOffice.restoreMarks?.(state.post)
  signature=''
  return commit()
 }
 function pin(t){
  if(!isTown(t))return
  state.pinned=state.pinned.includes(t)?state.pinned.filter(x=>x!==t):more(state.pinned,t,24)
  commit()
 }
 return {state,options,mark,savePlace,commit,merge,pin,capture,get saved(){return saved},preference(name,v){
  if(!Object.hasOwn(options,name))return
  options[name]=!!v;return write(prefs,options)
 }}
}
