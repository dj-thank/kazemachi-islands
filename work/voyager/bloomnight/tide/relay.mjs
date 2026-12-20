import {seedOf} from '../almanac/core.mjs'
import {isTown} from './protocol.mjs'
// The first stamp of the Japanese calendar day anchors the route. Its two
// neighbours come from the same links as the train & flight chart. Stable on
// another device, even after an import or when an event changes at sunset.
export function relayFor(neighbours,marks,day,here){
 const visits=marks.filter(m=>m[1]===day&&isTown(m[0])).map(m=>m[0])
 const signed=new Set(visits)
 const first=visits[0]??here
 const towns=[first]
 for(let leg=1;leg<=2;leg++){
  const options=[...new Set((neighbours[towns[leg-1]]??[]).map(row=>row[0]))]
   .filter(t=>isTown(t)&&!towns.includes(t)).sort((a,b)=>a-b)
  if(!options.length)break
  const pick=seedOf(day+'/'+first+'/'+leg)%options.length
  towns.push(options[pick])
 }
 const completed=towns.filter(t=>signed.has(t)).length
 return {towns,first,completed,next:towns.find(t=>!signed.has(t)),signed,awarded:completed===3,day}
}
export function connectedRoutes(neighbours,members){
 const pairs=[]
 for(const t of members)for(const [u] of neighbours[t]||[]){
  if(t<u&&members.has(u))pairs.push([t,u])
 }
 return pairs
}
