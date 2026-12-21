import {ranges,heights,cityPlan} from './borough-data.mjs'
import {storeys} from './sky-contours.mjs'
const {atan2,PI}=Math
const cache=new Map()
export const gardens=heights
export function lots(site,land){
 const i=site.id
 if(cache.has(i))return cache.get(i)
 const q=[],read=j=>cityPlan.charCodeAt(j)
 for(let j=ranges[i];j<ranges[i+1];j+=7){
  const a=read(j+2),b=read(j+3),c=read(j+5)
  const x=(((a&7)<<8)+read(j)-1024)/10
  const z=((((a>>3)&7)<<8)+read(j+1)-1024)/10
  const y=(a>>6)+4*(b&15)-32,k=read(j+4)*.01
  const tower=!!(c&16),style=c&15,stories=storeys(i,x,z,b>>4,style)
  const ry=Math.atan2(x-land.x,z-land.z)+PI
  q.push({x,y,z,ry,k,stories,tower,style,block:read(j+6),radius:2.79*k,low:y-6.196*k,top:y+k*(1.67+stories*1.384+(tower?4:1.675))})
 }
 cache.set(i,q)
 return q
}

