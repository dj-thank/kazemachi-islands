// SPDX-License-Identifier: MIT
// The three lamps live in market coordinates. Only walking through a lamp counts.
import {street,journal,recordTrip,fortune,dateKey,save,did} from './street-life.mjs'
import {books} from './region-books.mjs'
const {cos,sin,hypot,PI}=Math
export const volume=t=>books[Math.ceil(t/10)]
export const order=t=>volume(t)?.work[(t-1)%10]
export const done=t=>order(t)===4?!!journal.lights[t]:order(t)!=null&&did(t,order(t))
export const pages=t=>Array.from({length:10},(_,i)=>10*Math.floor((t-1)/10)+i+1)
export const tally=t=>pages(t).filter(done).length
export function pathFor(t,date=dateKey()){
 const z=fortune(t,date),flip=(z&1)?1:-1
 return [6.28,.99,-4.94].map((w,n)=>({
   u:flip*(n===1?-1:1)*(.69+((z>>>(n*5+1))&31)/37),w:w+((z>>>(n*3+17))&7)*.085
 }))
}
let play=null
export function startTrail(t){play={t,route:pathFor(t),index:0}}
// Every pair is a call and a response. The pitch collection comes from the
// town (including a player's own version) and the answer from the resident.
export function startDuet(t,n,day=dateKey()){
 const pair=fortune(n+501*t,day)
 const base=journal.tunes[t]||street(t).melody
 const notes=Array.from({length:4},(_,i)=>{
  const a=base[i*2],b=base[i*2+1],third=(pair>>>(2*i))&1?3:4
  const lower=Math.min(a,b,72),upper=Math.max(Math.max(a,b),lower+third)
  return [[lower,Math.min(lower+third,84)],[upper,Math.max(upper-((pair>>>(i+9))&1?5:7),48)]]
 })
 play={t,n,day,notes,music:[],index:0,choice:0,route:[7.03,3.11,-.812,-4.729].map(w=>({u:0,w}))}
}
export function trail(t){return play?.t===t?play:null}
export function stopTrail(){play=null}
export function remaining(m,p){
 const a=play.route[play.index]
 const dest=m.at(play.n&&m.local(p.x,p.z).u<0?-1.04:play.n?1.04:a.u,a.w),dx=dest.x-p.x,dz=dest.z-p.z
 const dist=hypot(dx,dz)
 const angle=Math.atan2(dx,-dz)-p.yaw
 const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/PI)+16)%8]
 return (play.index+1)+' / '+play.route.length+'　'+arrow+' '+Math.ceil(dist)+' m'
}
export function stepTrail(t,m,p){
 const a=trail(t)
 if(!a||!m||a.index>=a.route.length||Math.abs(p.floor-m.pad.y)>.36)return 0
 const q=m.local(p.x,p.z),d=a.route[a.index]
 if(a.n){
  if(hypot(Math.abs(q.u)-1.04,q.w-d.w)>1.156)return 0
  const side=Number(q.u>0)
  a.choice|=side<<a.index
  a.music.push(...a.notes[a.index][side])
  a.index++
  if(a.index===a.route.length){
   journal.duets[t]=[dateKey(),a.n,a.choice,...a.music]
   recordTrip(t,1);save()
  }
  return a.index
 }
 if(hypot(q.u-d.u,q.w-d.w)>1.236)return 0
 a.index++
 if(a.index===3){
  journal.lights[t]=dateKey()
  recordTrip(t,2)
  save()
 }
 return a.index
}
export function ringShape(b,kind){
 const gold=0xffbc34
 b.tor(0x156477,0,.028,0,1.149,.075,false,32,5)
 b.tor(0xfef6dc,0,.062,0,1.03,.051,false,32,5)
 for(let i=0;i<8;i++)b.at(.825,.031,i*PI/4,()=>{
   b.box(i%2?0xff703e:gold,0,0,0,.194,.061,.228,PI/4)
 })
 // A rosette of upright rays, leaving a clear view through the centre.
 for(let i=0;i<12;i++){
  const u=2*PI*i/12
  const h=.167+.632*(.5+.5*sin(i*2.738+kind))
  b.cyl(i%2?0xffd445:0xfffcad,sin(u)*1.141,h/2,cos(u)*1.141,.021,.049,h,5)
 }
 b.cyl(0x00576a,0,.043,0,.644,.644,.066,10)
 b.cyl(0x0f948c,0,.084,0,.562,.562,.036,10)
 b.box(0xfff6cc,0,.113,0,.554,.026,.141)
 b.box(0xfff6cc,0,.115,0,.138,.026,.544)
}
export function fireflyShape(b){
 for(let i=0;i<48;i++){
  const a=i*2.399963
  b.box([0xffc83b,0xff7271,0xfffbdb,0x6affe9][i%4],cos(a)*(.8+i%9*.221),(i%11)*.477,sin(a)*(.8+i%9*.221),.121,.124,.041,i*.23,a)
 }
}

export function duoShape(b,side){
 const hue=side?0xf6643e:0x008270
 b.cyl(hue,0,.041,0,.944,.951,.052,24)
 b.tor(0xffdf8b,0,.058,0,.911,.046,false,24,4)
 for(let i=0;i<8;i++)b.at(.746,.085,i*PI/4,()=>b.box(0xffefbf,0,0,0,.097,.018,.097,PI/4))
 b.ball(0xfff7da,-.173,.092,.274,.238,.034,.177,9)
 b.box(0xfff7da,.015,.094,-.06,.091,.043,.738)
 b.box(0xfff7da,.201,.094,-.393,.456,.043,.123,.329)
 // Small upright notes remain readable in first person.
 for(const s of [-1,1]){
  b.cyl(0xffdf8b,s*.694,.449,-.44,.023,.052,.841,5)
  b.ball(0xffe874,s*.694,.846,-.44,.096,.109,.082,5)
 }
}
