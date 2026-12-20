// Five plywood arches, brass pins and bent glass. Small enough to see the
// individual punched holes in the backlit blue scenery behind the actors.
import {Yard,PI,tau,S,C,grp,draw,mat,glow,rng} from './primitives.mjs'
const gold=0xf8b854,amber=0xc77125,pearl=0xffefc1,deep=0x123657,teal=0x087274,walnut=0x61283a
const mint=0x6cdec3
const cols=[0x61ebdf,0xffd171,0xffede1,0xffe7a5,0x83b2f3,0xe598ab]
function pin(b,c,x,y,z,r){
 for(let i=0;i<4;i++){
  let a=i*PI*.5
  b.in(x,y,z,0,()=>b.box(c,0,r*.472,0,r*.225,r*.85,r*.119),a)
 }
 b.ball(c,x,y,z,r*.364,r*.344,r*.24,6)
}
const arc=x=>2.11+.917*Math.sqrt(Math.max(0,1-(x/2.343)**2))
export function theatre(g){
 const shell=new Yard(),edge=new Yard(),shiny=new Yard(),stars=new Yard(),glass=new Yard(),rand=rng(837121)
 const run=n=>Array.from({length:n+1},(_,i)=>i/n)
 // Double skin, scalloped gable, front and rear arcs.
 for(let j=0;j<4;j++){
  const z=.842-j*.668
  const beam=t=>[-2.337*C(PI*t),2.105+.922*S(PI*t),z]
  edge.path(j===0?gold:amber,run(24).map(beam),.043,34,8)
  if(j!==3)glass.sheet(j%2?0xb0ecfa:0x96deea,32,1,(a,b)=>[-2.337*C(PI*a),2.107+.922*S(PI*a),z-b*.668])
  for(let sign of [-1,1]){
   if(j===1||j===2)continue
   const x=sign*2.337
   shell.cyl(teal,x,1.062,z,.042,.054,2.136,10)
   shell.cyl(deep,x,.21,z,.068,.073,.42,9)
   for(let y of [.06,.44,1.947,2.139])edge.cyl(gold,x,y,z,.087,.089,.041,11)
   edge.rod(amber,[x,1.752,z],[x-sign*.388,2.584,z],.023)
  }
 }
 for(let k=0;k<=16;k++){
  const a=k*PI/16,x=-2.337*C(a),y=2.113+.922*S(a)
  edge.rod(k%2?teal:gold,[x,y,.858],[x,y,-1.172],k%2?.011:.019)
  edge.ball(gold,x,y,.857,.038,.034,.04,7)
  const f=.111+.088*C(k*PI/2)
  edge.rod(walnut,[x,y,.848],[x,y-f,.848],.008)
  shiny.ball(cols[k%cols.length],x,y-f-.041,.848,.041,.063,.041,8)
 }
 shell.box(deep,0,1.061,-1.182,4.668,2.122,.061)
 shell.sheet(deep,40,1,(u,v)=>[4.679*(u-.5),2.113+v*(arc(4.677*(u-.5))-2.115),-1.174])
 shell.box(teal,0,.214,-1.124,4.634,.432,.068)
 for(let x of [-2.286,-1.447,-.64,.64,1.447,2.286]){
  edge.rod(amber,[x,.014,-1.092],[x,arc(x),-1.092],.018,8)
  edge.rod(gold,[x-.024,.474,-1.061],[x-.024,arc(x)-.03,-1.061],.004,6)
 }
 for(let y of [.039,.413,.447])edge.box(gold,0,y,-1.054,4.639,.017,.028)
 for(let i=0;i<45;i++){
  const x=-2.19+i*.099,h=.281+.13*S(i*.764)
  shell.box(i%2?0x0f6875:0x198692,x,.64+.084*S(i*.719),-1.102,.086,h+.23,.031)
  for(let j=0;j<3;j++)shiny.box(cols[(i+j)%6],x,.509+.103*j,-1.08,.027,.049,.006)
 }
 // Two constellations and a little ringed planet cut in the shutters.
 for(let k=0;k<86;k++){
  let x=4.426*rand()-2.213,y=.681+(arc(x)-.775)*rand(),r=.005+rand()**3*.019
  if(k%7===0)pin(stars,cols[k%6],x,y,-1.047,r*2.637)
  else stars.ball(cols[k%6],x,y,-1.051,r,r,r*.31,6)
 }
 for(let s of [-1,1]){
  let prev=null
  for(let j=0;j<7;j++){
   const q=[s*(.15+.315*j),1.86+.264*S(s+j*1.549)+.096*C(j*1.12),-1.036]
   if(prev)edge.rod(0x6ebfb8,prev,q,.006)
   stars.ball(j%2?pearl:mint,...q,.022,.022,.014,7)
   prev=q
  }
  const X=1.411*s,Y=1.379+.131*s
  edge.tor(gold,X,Y,-1.071,.196,.009,true,29)
  stars.ball(s>0?0x93b8ef:0xf9cb74,X,Y,-1.021,.123,.123,.041,14)
  edge.rod(pearl,[X-.259,Y+.066,-.966],[X+.259,Y-.066,-.966],.012,8)
  // Rows of bluebell leaves in the two side boxes. Flush against the rear wall.
  for(let j=0;j<19;j++){
   const x=s*(1.151+j*.059),h=.141+.22*rand()
   let col=j%2?0x4bc181:0x098864
   shell.sheet(col,5,2,(u,v)=>[x+s*(u*u*.111+(v-.5)*S(PI*u)*.093),.027+u*h,-.924+.048*C(u*PI/2)+u*.031*S(j)])
  }
 }
 const rose=grp(g,0,2.534,-1.021),ornament=new Yard()
 for(let i=0;i<12;i++){
  const a=tau*i/12
  ornament.in(0,0,0,0,()=>ornament.ball(i%2?gold:mint,0,.211,0,.038,.102,.019,7),a)
 }
 draw(rose,ornament,mat({roughness:.394,metalness:.318}),'回る窓飾り')
 edge.tor(gold,0,2.534,-1.014,.347,.017,true,33)
 stars.ball(pearl,0,2.534,-1,.089,.089,.024,11)
 const shutters=draw(g,shell,mat({roughness:.611}),'紺の星幕')
 draw(g,edge,mat({roughness:.32,metalness:.334}),'真鍮の骨組')
 draw(g,glass,glow({transparent:true,opacity:.161,depthWrite:false}),'吹きガラスの天蓋')
 const lights=draw(g,shiny,glow(),'灯台を縫った幕')
 const dots=draw(g,stars,glow(),'星座の穴')
 return function raise(t,f){
  rose.rotation.z=.381*t+f*1.32
  dots.material.color.setScalar(.93+.135*S(t*2.59)+.617*f)
  lights.material.color.setScalar(.81+.126*S(t*2.21)+.352*f)
 }
}
