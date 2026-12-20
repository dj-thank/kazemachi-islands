// A half-hour meeting ticket. The invitation is carried in the URL fragment.
// A holder chooses whether to take part. It never becomes part of the save file.
import {isTown,randomTicket} from './protocol.mjs'
export const span=1800
export const newRibbon=now=>Math.floor(now/1000+span)+'.'+randomTicket()
export function remaining(v,now){
 if(typeof v!=='string'||!/^\d{10}\.[0-9a-f]{32}$/.test(v)||!Number.isFinite(now))return 0
 const seconds=Number(v.slice(0,10))-Math.floor(now/1000)
 return seconds>0&&seconds<=span+15?seconds:0
}
export function readRibbon(hash){
 const m=/^#night\/(\d{3})~(\d{10}\.[0-9a-f]{32})$/.exec(hash)
 if(!m||!isTown(+m[1]))return null
 return {town:+m[1],route:'#night/'+m[1],code:m[2]}
}
export function shareLink(address,town,lang,value){
 const uri=new URL(address)
 if(!/^https?:$/.test(uri.protocol)||!isTown(town))throw Error('No online town')
 uri.search=lang==='en'?'?lang=en':'?lang=ja'
 uri.hash='#night/'+String(town).padStart(3,'0')+(value?'~'+value:'')
 return uri.href
}
export function cleanStops(list){
 if(!Array.isArray(list)||list.length>501)return []
 const seen=new Set(),destinations=[]
 for(const row of list){
  if(!Array.isArray(row)||row.length!==2||!isTown(row[0])||!Number.isInteger(row[1])||row[1]<1||row[1]>100000||seen.has(row[0]))return []
  seen.add(row[0]);destinations.push([row[0],row[1]])
 }
 return destinations.sort((a,b)=>b[1]-a[1]||a[0]-b[0])
}
