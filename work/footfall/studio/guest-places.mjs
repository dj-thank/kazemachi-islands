import {townPaths} from './footpaths.mjs'
import {walkingDeck} from './footing.mjs'
import {RAIL,MARKET,HALL,arrival} from './places.mjs'
import {hasGame} from './chapters.mjs'
const basePoints=[[0,0,2.25],[4.4,0,1.68],[-29,-1.95,8.44],[25,1.6,10],[34,4,-16],[0,-2.98,31],[0,0,2.23],[-33.3,-2,8.32],[-47,1,-16],[11,3,-40],[-17,-1.97,9],[-3.81,0,1.9],[0,0,2.18]]
// Local positions leave the 3D buttons and the path of the two trains free.
export function meetingPoint(d,slot,i){
 const step=[0,-1,1,-2,2,-3,3,-4][i]||0
 if(d===RAIL&&slot===2)return [[2.94,7.525,17.48],[4.98,7.525,16.37],[-.77,7.525,17.41],[1.23,7.525,15.73],[6.61,7.525,16.13],[-3.9,7.525,17.72]][i]
 if(d===MARKET&&slot===5)return [step*1.61,-.928,28.34+Math.abs(step)*.32]
 if(d===HALL&&slot===3)return [step*1.59,1.65,5.4-Math.abs(step)*.201]
 const v=[...(arrival(d,slot)||basePoints[slot]||basePoints[0])]
 if(d<50&&hasGame(d)&&d!==0&&slot>=2&&slot<=5){v[0]-=1.1;v[2]+=.41}
 v[0]+=step*(slot===0?2.195:1.57);v[2]+=Math.abs(step)*.29
 return v
}

const {abs,hypot,sin,cos,PI}=Math
const rim=Array.from({length:36},(_,k)=>[sin(k*PI/18),cos(k*PI/18),k%3===0])
const inner=Array.from({length:12},(_,k)=>[sin(k*PI/6),cos(k*PI/6)])
// All positions are in city space. A meeting marker is a little enamel
// plinth with a known footprint. Check the real faces below the centre and
// the perimeter, and the same clearances used when walking into a shop.
export function gathering(d,city){
 const {ground,pads}=townPaths(d,city),floor=walkingDeck(city)
 const cache=new Map()
 return (slot,i,taken=[])=>{
  const [u,h,v]=meetingPoint(d.id,slot,i)
  const scale=slot===0?1.238:d.id===RAIL&&slot===2?.83:.93
  const clear=p=>taken.every(q=>abs(q.y-p.y)>3||hypot(q.x-p.x,q.z-p.z)>.819*(p.size+q.size)+.012)
  const k=slot*8+i
  if(cache.has(k)&&clear(cache.get(k)))return cache.get(k)
  function trial(x,z,near,size){
   const y0=ground(x,z,near)
   if(y0==null||abs(y0-near)>1.54)return
   const y=floor(x,z,y0)
   if(y==null||abs(y-y0)>.124)return
   const p={x,z,y,size}
   if(!clear(p))return
   for(const [sx,sz,probe] of rim){
    const a=x+sx*.794*size,b=z+sz*.794*size
    const height=floor(a,b,y)
    if(height==null||height<y-.02||height>y+.049)return
    if(probe&&ground(x+sx*.469*size,z+sz*.469*size,y)==null)return
   }
   for(const [sx,sz] of inner){
    const height=floor(x+sx*.447*size,z+sz*.447*size,y)
    if(height==null||height<y-.02||height>y+.061)return
   }
   // Keep the train platforms clear of the moving carriages.
   if(d.id===RAIL&&(y>6.91?abs(hypot(x,z+5)-18):abs(hypot(x,z+5)-27))<1.005+.82*size)return
   if(!cache.has(k)&&taken.every(t=>t.slot===slot))cache.set(k,p)
   p.slot=slot
   return p
  }
  function search(x,z,y,size,steps){
   for(let j=0;j<=steps;j++){
    const r=j*.361,n=j?j*6:1
    for(let a=0;a<n;a++){
     const t=2*PI*(a/n+j*.048)
     const p=trial(x+sin(t)*r,z+cos(t)*r,y,size)
     if(p)return p
    }
   }
  }
  const near=search(u,v,h,scale,15)
  if(near)return near
  // A camera can be over a roof, under a bridge or looking at a sculpture.
  // Use an accessible neighbour, never the camera's height as a floor.
  const distance=p=>hypot(u-p.x,v-p.z,h-p.y)-p.r*.74
  const sites=pads.slice().sort((a,b)=>distance(a)-distance(b))
  for(const pad of sites){
   const k=Math.min(1,(pad.r-1.03)/Math.max(hypot(u-pad.x,v-pad.z),.001))
   const p=search(pad.x+(u-pad.x)*k,pad.z+(v-pad.z)*k,pad.y,Math.min(.87,scale),15)
   if(p)return p
  }
  throw Error('Meeting without a deck '+[d.id,slot,i].join('/'))
 }
}
