// The chart, the taxi pilot and navigation share this path. The central
// port is tall, so pass around its outside. Outlying districts are low
// islands. Leave a volume of air around their buildings and approach decks.
// Manual flight and the last few metres of landing do not use this planner.
import * as T from 'three'
const fields=new WeakMap()
const {floor,ceil,min,max,hypot,sqrt,cos,PI:pi}=Math
const bin=n=>floor(n/64)
const index=(x,y,z)=>x+128*y+16384*z
export function reserveAirspace(sites,harbour){
 const bins=new Map()
 for(const site of sites){
  const {x,y,z}=site.centre,r=site.r*1.13+2.3,h=site.r*.65+2
  const q={site,x,y:y+site.r*.15,z,r,h}
  for(let i=bin(x-r);i<=bin(x+r);i++)for(let j=bin(q.y-h);j<=bin(q.y+h);j++)for(let k=bin(z-r);k<=bin(z+r);k++){
   const key=index(i,j,k)
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(q)
  }
  fields.set(site,bins)
 }
 fields.set(harbour,bins)
}
const style=(u,d0,d1)=>{
 const t=u<0?-u/d0:u/d1
 return t>=1?0:.5+.5*cos(t*pi)
}
export function keepClear(curve,from,to,through){
 const bins=fields.get(to)
 if(!bins||from===to)return curve
 const start=curve.points[0],end=curve.points.at(-1)
 const around=from?.id!==-1&&to.id!==-1&&hypot(start.x,start.z)>318&&hypot(end.x,end.z)>318
 const dock={x:0,y:0,z:0,r:319,h:1e10,port:true}
 const pos=new T.Vector3()
 let candidate=curve
 for(let pass=0;pass<9;pass++){
  const hits=new Map(),points=candidate.points,m=points.length-1
  function add(s,a,x,y,z){
   const dx=(x-s.x)/s.r,dy=(y-s.y)/s.h,dz=(z-s.z)/s.r,score=dx*dx+dy*dy+dz*dz
   if(score>=1||(hits.get(s)?.score??2)<=score)return
   hits.set(s,{s,a,score,dx,dy,dz})
  }
  for(let k=0;k<m;k++){
   const steps=max(3,ceil(points[k].distanceTo(points[k+1])/3.6))
   for(let j=0;j<steps;j++){
    const u=(k+j/steps)/m
    candidate.getPoint(u,pos)
    const {x,y,z}=pos
    if(around&&x*x+z*z<319**2)add(dock,u,x,0,z)
    const nearby=bins.get(index(bin(x),bin(y),bin(z)))
    if(nearby)for(const s of nearby)if(s.site!==from&&s.site!==to)add(s,u,x,y,z)
   }
  }
  if(!hits.size)return candidate
  // Insert knots where a long straight section bends around an intervening
  // island. Use a raised cosine with zero end slope, including at each dock.
  const split=[],distance=[],marks=[]
  let d=0,last=null
  for(let i=0;i<m;i++){
   const n=max(1,ceil(points[i].distanceTo(points[i+1])/8))
   for(let j=0;j<n;j++){
    const f=(i+j/n)/m,q=candidate.getPoint(f)
    if(last)d+=q.distanceTo(last)
    split.push(q);distance.push(d);marks.push(f);last=q
   }
  }
  d+=end.distanceTo(last);split.push(end.clone());distance.push(d);marks.push(1)
  for(const hit of hits.values()){
   const {s,a}=hit
   let i=1
   while(i<marks.length-1&&marks[i]<a)i++
   const midpoint=distance[i-1]+(distance[i]-distance[i-1])*(a-marks[i-1])/(marks[i]-marks[i-1])
   if(midpoint<=.02||d-midpoint<=.02)continue
   const extent=s.port?max(132,319-sqrt(hit.score)*319+165):max(44,4*s.r)
   const before=min(extent,midpoint),after=min(extent,d-midpoint)
   const v=candidate.getTangent(a)
   v.x/=s.r;v.y/=s.h;v.z/=s.r;v.normalize()
   const n=new T.Vector3(hit.dx,hit.dy,hit.dz)
   if(!s.port){
    n.addScaledVector(v,-n.dot(v))
    if(n.lengthSq()<.0004){n.set(0,1,0);if(Math.abs(v.y)>.78)n.set(1,0,0);n.addScaledVector(v,-n.dot(v))}
   }
   const gap=n.length()
   n.normalize().multiplyScalar((s.port?1.054:1.276)-gap)
   n.x*=s.r;n.y*=s.h;n.z*=s.r
   for(let l=1;l<split.length-1;l++){
    const offset=distance[l]-midpoint
    if(offset>after)break
    if(offset<-before)continue
    split[l].addScaledVector(n,style(offset,before,after))
   }
  }
  candidate=through(split)
 }
 return candidate
}

