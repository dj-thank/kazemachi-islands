// SPDX-License-Identifier: MIT
import {limit} from '../work/voyager/bloomnight/tide/protocol.mjs'
// One sorted index per physical town, reused by all observers in a tick.
export function roomAt(rooms,town){
 if(!rooms.has(town))rooms.set(town,{town,seats:new Set(),sorted:[]})
 return rooms.get(town)
}
export function removeSeat(rooms,a){
 if(!a.room)return
 const r=a.room
 r.seats.delete(a)
 if(!r.seats.size)rooms.delete(r.town)
 a.room=null
}
export function locate(rooms,a,pose){
 const t=pose[0]
 if(a.room?.town!==t){
  removeSeat(rooms,a)
  const r=roomAt(rooms,t)
  a.room=r;r.seats.add(a)
 }
 a.pose=pose;a.packet=JSON.stringify([a.id,...pose])
}
export function sortSquare(room,now=Date.now()){
 const seats=room.sorted=Array.from(room.seats)
 seats.sort((a,b)=>a.pose[1]-b.pose[1]||a.pose[3]-b.pose[3])
 room.ribbons=null
 for(let j=0;j<seats.length;j++){
  const a=seats[j]
  a.index=j
  if(!a.ribbon)continue
  if(now>=a.expires){a.ribbon=null;continue}
  // Reuse the existing ordering. Even an invitation opened by a thousand
  // travellers never needs a new sort for each traveller.
  room.ribbons??=new Map()
  let line=room.ribbons.get(a.ribbon)
  if(!line){line=[];room.ribbons.set(a.ribbon,line)}
  a.ordinal=line.length;line.push(a)
 }
}
function alongLine(list,pose,index,count,max,skip){
 const n=list.length
 if(n<2||!count)return []
 const x=pose[1],z=pose[3],best=[],rank=[]
 let left=index-1,right=index+1
 while(left>=0||right<n){
  const l=left<0?Infinity:x-list[left].pose[1],r=right>=n?Infinity:list[right].pose[1]-x
  const dx=Math.min(l,r)
  if(dx*dx>max)break
  const other=l<r?list[left--]:list[right++]
  if(skip&&skip===other.ribbon)continue
  const d=dx*dx+(other.pose[3]-z)**2
  if(d>max||(best.length===count&&d===max))continue
  let j=rank.length
  while(j>0&&rank[j-1]>d)j--
  best.splice(j,0,other);rank.splice(j,0,d)
  if(best.length>count){best.pop();rank.pop()}
  if(best.length===count){max=rank[count-1];if(!max)break}
 }
 return best
}
export function nearest(who,known,range=limit){
 const {room,pose,index,ribbon}=who
 const friends=ribbon&&room.ribbons?.get(ribbon)
 const same=friends?.length>1?alongLine(friends,pose,who.ordinal,range,Infinity):null
 const closest=alongLine(room.sorted,pose,index,range-(same?.length||0),7e7,ribbon)
 if(same&&known)for(const other of same)known.push(other.id)
 return same?same.concat(closest):closest
}
export function nearby(who,known){
 return nearest(who,known).map(a=>a.packet).join(',')
}
