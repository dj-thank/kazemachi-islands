import {plan,hub} from './itineraries.mjs'
import {newTerrain} from './chapters.mjs'
import {Yard,swatch as c} from './dockyard.mjs'
const {sin,cos,abs,hypot,min,max,PI:pi}=Math,cache=new Map()
// Bring new arrivals in from the open side of the central island. Do not
// look straight into a sculpture from a distance of two metres.
export function landing(id){
 if(!newTerrain(id))return null
 if(cache.has(id))return cache.get(id)
 const {edges,sites}=plan(id),pts=[hub,...sites]
 let best=-1e6,pad
 for(let k=-58;k<=58;k++){
  const a=k*.054,x=24*sin(a),z=-9+24*cos(a)
  let room=100
  for(const [u,,v,r] of sites)room=min(room,hypot(u-x,v-z)-r-5.7)
  for(const [i,j] of edges){
   const [u,,v]=pts[i],[U,,V]=pts[j],p=U-u,q=V-v,t=max(0,min(1,((x-u)*p+(z-v)*q)/(p*p+q*q)))
   room=min(room,hypot(x-u-t*p,z-v-t*q)-7.4)
  }
  const rank=min(7,room)-abs(a)*3.2-(room<1.2?38:0)
  if(rank>best){best=rank;pad={x,z,a,s:sin(a),c:cos(a),r:5.72,room}}
 }
 cache.set(id,pad)
 return pad
}
export function quayPoint(p,x,z){return [p.x+x*p.c+z*p.s,p.z-x*p.s+z*p.c]}
const hasRail=i=>i!==8&&i!==9&&i!==0&&i!==1&&i!==16&&i!==17
export function addPaving(id,pads,paths,walls){
 const p=landing(id)
 if(!p)return
 pads.push({x:p.x,y:0,z:p.z,r:p.r})
 const [x,z]=quayPoint(p,0,-7.58)
 paths.push({x,y:0,z,s:p.s,c:p.c,l:3.24,w:1.93,slope:0})
 for(const side of [-1,1]){
  const [u,v]=quayPoint(p,side*2.84,-2.85)
  walls.push({x:u,z:v,r:.46,y:0,high:3.6})
 }
 // The visitor cannot exit the landing through either curved guardrail.
 for(let i=0;i<18;i++){
  if(!hasRail(i))continue
  const a=(i+.5)*pi/9,t=5.48*cos(pi/18)
  const [u,v]=quayPoint(p,t*sin(a),t*cos(a)),angle=a+p.a
  walls.push({x:u,z:v,w:1.011,l:.215,s:sin(angle),c:cos(angle),y:0,high:1.18})
 }
 for(const side of [-1,1]){
  const [u,v]=quayPoint(p,1.88*side,-7.726)
  walls.push({x:u,z:v,w:.226,l:2.79,s:p.s,c:p.c,y:0,high:1.19})
 }
 const [sx,sz]=quayPoint(p,-3.48,-.16)
 walls.push({x:sx,z:sz,r:1.12,y:0,high:2.4})
}
export function approachDeck(d,mat){
 const p=landing(d.id)
 if(!p)return
 const b=new Yard(),col=d.accent
 b.in(p.x,0,p.z,p.a,()=>{
  b.cyl(c.milk,0,-.32,0,p.r,p.r-.17,.64,42)
  b.cyl(col,0,-.82,0,p.r-.17,p.r-.48,.36,42)
  b.cyl(c.milk,0,-1.44,0,p.r-.48,p.r-2.4,.95,42)
  b.cyl(c.deep,0,-2.08,0,p.r-2.45,p.r-2.85,.36,36)
  b.cyl(c.gold,0,-2.38,0,2.45,1.2,.25,36)
  b.ring(c.gold,p.r-.03,-.55,.072,38,5)
  b.band(col,2.23,.007,.11,.013,48)
  b.band(c.teal,2.47,.006,.051,.013,48)
  for(let i=0;i<18;i++){
   if(!hasRail(i))continue
   const a=i*pi/9,q=a+pi/9
   const pt=(t,y)=>[sin(t)*5.48,y,cos(t)*5.48]
   b.rod(c.teal,pt(a,0),pt(a,1.04),.059)
   b.rod(c.gold,pt(a,1.06),pt(q,1.06),.069)
   b.rod(c.shade,pt(a,.46),pt(q,.46),.042)
  }
  b.box(c.china,0,-.2,-7.58,3.86,.392,6.49)
  for(let j=0;j<10;j++)b.box(j%3===0?c.gold:c.milk,0,.005,-5.56-j*.472,3.79,.016,.065)
  for(const s of [-1,1]){
   b.box(col,s*1.88,-.12,-7.59,.13,.44,6.15)
   b.box(c.gold,s*1.88,1.09,-7.78,.118,.12,5.36)
   for(let i=0;i<5;i++)b.cyl(c.teal,s*1.88,.54,-5.18-i*1.28,.05,.06,1.1,6)
   b.cyl(c.teal,s*2.84,1.56,-2.85,.063,.095,3.1,9)
   b.cyl(col,s*2.84,.16,-2.85,.251,.278,.36,9)
   b.ball(c.sun,2.84*s,3.16,-2.85,.196,.26,.196,9)
   b.box(col,s*3.37,2.68,-2.85,1.06,.62,.08)
   b.box(c.milk,s*3.37,2.68,-2.794,.39,.39,.041,0,pi/4)
  }
  // Painted paper-wing insignia, flush with the deck.
  for(const s of [-1,1]){
   b.box(c.teal,s*.45,.021,-.6,.175,.021,1.4,.74*s)
   b.box(c.gold,s*.24,.022,-.21,.095,.019,.675,.74*s)
  }
 })
 return b.mesh(mat,'風の到着桟橋')
}

