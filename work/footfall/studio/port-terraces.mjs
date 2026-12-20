import {railHall} from './rail-hall.mjs'
import {object,swatch as p,ribbon,tau,pi,C,S,polar,rng} from './dockyard.mjs'
export const decks=[[164,22,20],[201,11,21],[236,2,16],[269,-6,10],[304,-12,13]]
const {milk,china,shade,slate,deep,marine,teal,aqua,mist,gold,sun,red,coral,blue}=p
// All twelve links use the same dimensions, even when the clock hall
// and its banners are out of view. The camera follows the line through
// the tread centres while the model retains its visible risers.
const top=11.265,first=207.446,run=.302,rise=9.01/43,steps=44
export const transferFloor=v=>top-rise*Math.max(0,Math.min(steps,(v-first)/run))
function transferStairs(b){
 for(let i=0;i<steps;i++){
  const z=first+run*i,y=transferFloor(z)
  b.box(i%2?0xd3e5f0:0xdcebf3,0,y-.156,z,12.15,.321,.332)
  b.box(i%6?milk:gold,0,y+.008,z+.113,12.07,.025,.083)
 }
 const end=first+run*(steps-1)
 for(const sign of [-1,1]){
  const x=sign*5.72
  for(const h of [-.26,.68,1.22]){
   b.rod(h>1?gold:h<0?marine:milk,[x,top+h,first],[x,transferFloor(end)+h,end],h<0?.28:.084,7)
  }
  for(let i=0;i<=steps;i+=4){
   const z=first+run*Math.min(i,steps-1)
   b.cyl(teal,x,transferFloor(z)+.535,z,.074,.094,1.4,7)
  }
 }
 b.box(0xd8e2e7,0,1.86,232.83,7.63,.817,9.2)
}
export function terraces(parent,material){
 railHall(parent,material)
 object(parent,material,'湾をつなぐ桟橋',b=>{
 for(let i=0;i<12;i++){
 const a=(i+.5)*tau/12
 b.in(0,0,0,a,()=>{
 for(let j=0;j<3;j++){
 const [r,y,w]=decks[j]
 const [r0,y0]=decks[j-1]||[133,21],d=r-w-r0+3,dh=y-y0
 const l=Math.hypot(d,dh),pitch=-Math.atan2(dh,d)
 if(j===2)transferStairs(b)
 b.box(china,0,(y0+y)/2-(j===2?3.37:1.7),r0+d*.5-1,14,2.6,l+4,0,0,pitch)
 for(let s of [-1,1]){
 b.box(marine,s*6.5,(y0+y)/2-.2,r0+d*.5-1,.57,1.4,l+2,0,0,pitch)
 b.rod(gold,[s*6.55,y0+1,r0-1],[s*6.55,y+1,r-w+1],.32)
 }
 }
 b.path(teal,[[0,-20,114],[0,-3,165],[0,-9,222],[0,-17,266],[0,-18,301]],2.71,39,8)
 b.path(milk,[[0,-23,112],[0,-7,165],[0,-12,222],[0,-19,266],[0,-20,301]],2.6,39,8)
 })
 }
 })
 for(let [i,[r,y,w]]of decks.entries())object(parent,material,'出発回廊 '+(i+1),b=>{
 b.band(milk,r,y-1.83,w,3.6,192)
 b.band(marine,r-.41,y-4.23,w-1,1.45,192)
 b.band(china,r-3,y-5.4,w-5,.97,192)
 b.band(gold,r+.14,y-.83,.68,.59,192)
 b.band(teal,r-w+1,y+.088,.95,.16,192)
 b.band(shade,r-3,y+.034,.64,.08,192)
 const count=24,angle=tau/count
 for(let j=0;j<count;j++){
 const a=j*angle+.025*(i%2),col=ribbon[(i*3+j)%12]
 b.band(col,r+.47,y-2.5,1.12,2.6,13,a+.003,a+angle-.003)
 if(i===3)continue
 const top=(i===4?6.2:i===2?8.8:10.1)
 const start=a+.016,end=a+angle-.018
 b.band(col,r-.41,y+top-1.58,2.2,2.61,16,start,end)
 b.band(milk,r-.12,y+top-.1,w*.63,.68,16,start-.002,end+.002)
 b.band(col,r-.01,y+top+.31,w*.61,.42,16,start,end)
 const n=i===0?9:i===1?11:i===2?13:16
 for(let k=0;k<n;k++){
 const q=start+(end-start)*(k+.5)/n,span=(end-start)*(r-2)/n
 b.at(r-1.2,y,q,()=>{
 b.box(milk,span*.46,(top-2.5)*.5,-.68,.39,top-2.2,1.39)
 b.box(k%3?col:china,0,1.08,.55,span*.86,1.74,.35)
 b.box(k%3===0?col:k%2?shade:slate,0,top*.46,-2.9,span*.98,top*.89,.46)
 if(k%4===0)b.box(sun,0,top-1.53,.95,span*.7,.63,.31)
 })
 }
 }
 })
}
export function islands(){
 const rand=rng(7041),yaw=.304,loc=[]
 const add=(x,y,z,r)=>loc.push({x:x*C(yaw)+z*S(yaw),y,z:z*C(yaw)-x*S(yaw),r,id:loc.length})
 for(const d of [[-237,-26,377,33],[244,-20,331,26],[340,111,233,23],[-359,84,249,25],[-244,13,242,11],[317,40,154,13],[194,-137,278,18],[-399,-195,39,18],[487,229,44,16],[-367,182,-48,16]])add(...d)
 for(let i=0;i<40;i++){
 const angle=.9+i*(tau-1.84)/39.2,r=453+(i%3)*169+rand()*118
 add(S(angle)*r,(rand()-.5)*423+24,C(angle)*r,12+rand()*19)
 }
 return loc
}
