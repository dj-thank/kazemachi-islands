import {T,V,v,u,S,C,pi,tau,abs,min,max,mix,sat,seg,ramp,wave,pulse,frac,step,swing,complex,group,mesh,lock,built,finish,Yard,material,unlit,velvet,brass,lit,cotton,halo,lamp,soft,colour,ink,night,navy,sea,mint,ice,teal,cream,milk,gold,gilt,amber,red,rose,plum,iris,dust,wood,berry,seal,star,disk,wheel,mapEach,tile,brush,rng,curve,lettering,line,view,mshot,setupLook,pointsLight,sparkles,polar,hex,pile,at,ribbon,raw,stars,lantern,moth,outline,arc,trace,lightmap} from './art.mjs'
import {wood as timber} from './art.mjs'
import {iron,blue,slate,alabaster,emerald,bronze,moss,copper,clock,peak,evergreen,together,lamphouse,bricks,scallop} from './buildings.mjs'
import {clockSec} from './observatory.mjs'
export const flowers=[0xff6b74,0xffbc3b,0xffebce,0x63d7ed,0xfa64b4,0xe3433d,0x8995ff,0xff9c47]
export function floret(b,x,y,z,s,c,lean=0,a=0,mode=0){
 b.in(x,y,z,a,()=>{
  if(mode===1){b.ball(c,0,.028,0,.079,.083,.073,9)}
  else{
   wheel(6,p=>b.in(0,0,0,0,()=>b.ball(c,0,.067,.018,.041,.061,.034,7),p))
   b.ball(c===gold?red:gold,0,0,.043,.059,.062,.054,8)
  }
 },0,lean,s)
}
export function bouquet(b,x,y,z,r,seed,detail=true){
 const k=rng(seed)
 b.in(x,y,z,0,()=>{
  b.cyl(seed%3?0x984032:teal,0,.107,0,.179,.116,.223,18);b.ring(gilt,.176,.201,.027,17,5)
  for(let i=0;i<(detail?11:5);i++){
   const col=flowers[(seed+Math.floor(k()*4))%8],a=i*2.3971,d=.089+Math.sqrt(i/17)*.184,h=.316+.217*k()
   b.rod(i%2?0x366c52:0x326a4c,[0,.149,0],[d*S(a),h,d*C(a)],.014,6)
   b.in(0,.235,0,a,()=>b.in(0,.074,.169,0,()=>b.ball(i%2?0x128575:0x8cab42,0,0,0,.057,.035,.187,7),0,-.297))
   floret(b,d*S(a),h,d*C(a),.801,col,-.284-.673*k(),a,detail&&i%5?0:1)
  }
 },0,0,r)
}
export function hanging(g,x,y,z,len,s=1){
 const q=group(g,x,y,z,s)
 built(q,b=>{
  b.cyl(iron,0,-len/2,0,.014,.014,len,8)
  b.tor(amber,0,-len,0,.056,.012,true,15)
  for(let j=0;j<4;j++)b.in(0,-len,0,j*pi/2,()=>b.rod(gilt,[0,0,0],[0,-.349,.19],.0091,6))
  bouquet(b,0,-len-.47,0,1.21,Math.floor(abs(x*y*144)+3))
 })
 return (t)=>{q.rotation.z=.076*S(t*2.016+x*2.237);q.rotation.x=.047*S(t*2.246+y)}
}
// Individual petals are curved in both directions. They fold from a closed bud to a star.
export function nightBloom(root,c=0xffc152,k=0){
 const flower=group(root),s=group(flower)
 const wings=[],centres=[]
 const branch=built(flower,b=>{
  b.path(emerald,[[0,-.57,0],[.042,-.314,-.067],[-.024,-.11,0],[0,0,0]],.013,23)
  for(let j=0;j<4;j++)b.in(0,-.21-j*.086,0,j*2.399,()=>{
   b.sheet(j%2?0x6da736:0x117762,14,6,(u,w)=>[S(u*pi)**.76*(w-.5)*.169,.112*u+.048*S(u*pi)-.084*S(w*pi)*S(u*pi)*.416,.293*u])
   b.path(0x84a855,[[0,0,0],[0,.079,.131],[0,.111,.286]],.0043,13,5)
  })
 })
 const head=group(s),gem=group(head)
 const core=built(gem,b=>{
  b.ball(0xf4aa12,0,.018,0,.049,.046,.05,23)
  for(let i=0;i<28;i++){
   const a=i*2.399,d=.046*Math.sqrt((i+1)/28),h=.084-.039*i/28
   const x=S(a)*d,z=C(a)*d
   b.rod(0xe58725,[x,0,z],[x,h,z],.002,5);b.ball(i%3?0xffe24e:milk,x,h,z,.005,.008,.005,8)
  }
 },lit(2.137))
 for(let j=0;j<2;j++){
  const n=6
  wheel(n,(a,i)=>{
   const seat=group(head);seat.rotation.y=a+j*.501
   const p=group(seat,0,.007*j,.017)
   const len=.268-j*.069
   const b=built(p,y=>{
    const sample=(u,w)=>[Math.pow(Math.max(0,S(pi*u)),.706)*(2*w-1)*(.084+.037*u),(.054*S(u*pi)-.071*u**4)+.044*(1-S(pi*w))*S(pi*u),u*len]
    y.sheet(j?hex(c,0xfff6c8,.461).getHex():c,16,9,sample)
    y.path(milk,mapEach(15,h=>{const q=sample(h/14,.5);q[1]+=.002;return q}),.0027,22,5)
    y.path(j?cream:gold,mapEach(15,h=>sample(h/14,0)),.0023,19,4)
   },{roughness:.676,emissive:new T.Color(c),emissiveIntensity:.067})
   wings.push([p,b,j,i])
  })
 }
 const light=halo(gem,[0,.086,0],1.23,c,.345)
 const glows=mapEach(13,i=>halo(gem,[0,.12,0],.18,i%2?0xffd868:milk,.1))
 return {flower,tick(t,f){
  const n=sat(f)
  s.rotation.set(-.091+.043*C(t*4+k),.279*S(2.014*t+1.349*k),.047*S(t*2.331+k));head.rotation.x=.651+.338*n
  for(const [p,b,j,i]of wings){
   const a=ramp(.049*j+.044*C(i+k),.747+.191*j+.061*S(i),n)
   p.rotation.x=-1.538+a*(1.517-j*.369)+.168*S(pi*a*2)+.067*S(t*5+i)*a
   b.material.emissiveIntensity=.022+.138*a+.164*pulse(a-.678,.183)
   p.scale.x=.328+.669*a
  }
  gem.scale.setScalar(.411+.618*n);core.material.color.setScalar(1.911+.541*S(t*6.177))
  light.material.opacity=n*.624+.181*pulse(n-.741,.161)
  glows.forEach((h,i)=>{
   const w=frac(t*.341+i*.4137),a=i*2.39
   h.position.set(S(a+w)*(.057+w*.413),.058+.372*w,.467*w+.094*C(a))
   h.material.opacity=n*.742*S(w*pi)**1.539;h.scale.setScalar(.123*(1+.614*C(7*t+i)))
  })
 }}
}
export function handcart(parent){
 const g=group(parent),wheels=[]
 built(g,b=>{
  b.box(wood,0,.341,0,1.245,.127,.831)
  for(let s of [-1,1]){
   b.box(0xcd7534,0,.506,.391*s,1.279,.247,.067)
   b.box(gold,0,.592,.435*s,1.297,.047,.046)
   for(let j=0;j<9;j++)b.box(s===1?0x963725:wood,j*.146-.584,.493,.424*s,.069,.166,.044)
   b.box(gilt,.593*s,.498,0,.08,.234,.859)
   b.rod(0x7e4126,[-.466,.301,.316*s],[-1.171,.551,.333*s],.039)
   for(let j=0;j<2;j++)b.ball(amber,j?.61:-.61,.679,.414*s,.046,.064,.046)
  }
  b.rod(iron,[-1.157,.546,-.347],[-1.157,.546,.347],.044,12)
  b.rod(ink,[0,.302,-.52],[0,.302,.52],.056,13)
  b.rod(iron,[.541,.32,-.34],[.541,.32,.34],.049,12)
  for(let i of [-1,1]){b.cyl(wood,.547,.219,.28*i,.038,.042,.27,11);disk(b,ink,.547,.084,.28*i,.088,.08,12)}
  for(let i=0;i<4;i++)bouquet(b,(i-1.5)*.288,.408,-.156,.694,i*3+27)
  for(let i=0;i<3;i++)bouquet(b,i*.383-.386,.409,.164,.63,i*4+49)
 })
 for(let s of [-1,1]){
  const h=group(g,0,.303,.492*s)
  built(h,b=>{
   b.tor(ink,0,0,0,.269,.033,true,36)
   b.tor(gilt,0,0,0,.237,.017,true,32)
   wheel(10,a=>b.rod(wood,[0,0,0],[S(a)*.241,C(a)*.241,0],.014,6))
   disk(b,teal,0,0,0,.078,.174,20);disk(b,amber,0,0,s*.102,.046,.031,15)
  })
  wheels.push(h)
 }
 const flora=[0xff609a,0xffbd33,0x7cc7ff,0xfed7c1,0xe3376c].map((c,j)=>{
  const t=nightBloom(g,c,j*1.341)
  t.flower.position.set((j-2)*.236,.864+.169*S(1.25*j),.135+.107*C(j*1.964))
  t.flower.scale.setScalar([.539,.761,1.203,.732,.669][j]);t.flower.rotation.z=.1*(2-j)
  return t
 })
 const sh=soft(g,ink,0,.006,0,.93,.741,.572)
 return {g,wheels,flora,tick(t,x,z,turn=0,phase=1){
  g.position.set(x,0,z);g.rotation.y=turn
  wheels.forEach(a=>a.rotation.z=-x/.301)
  flora.forEach((q,j)=>q.tick(t,seg(52.637+.175*abs(j-2),54.52+.2*abs(j-2),t)))
 }}
}
export function brickRoad(g,seed=16111,y=0){
 const b=new Yard(),rand=rng(seed)
 b.box(0x6c505a,0,-.096,0,44,.124,13.618)
 for(let j=0;j<26;j++){
  for(let i=-26;i<=26;i++){
   const x=(i+.49*(j%2))*.809,z=(j-10)*.493
   const col=j===8||j===19?[0xffaf53,0x565273][abs(i)%2]:[0xc79079,0xd69978,0xc99786,0xbc8879,0xe8a786,0xdb9e82,0xc38a74][Math.floor(rand()*7)]
   b.box(col,x,-.052,z,.798,.104,.482)
  }
 }
 const mesh=finish(b,g,{roughness:.721,metalness:.079},'焼き煉瓦の小径')
 mesh.position.y=y
 return mesh
}
export function bunting(g,x,y,z,w,drop,angle=0,n=13){
 const root=group(g,x,y,z);root.rotation.y=angle
 const pt=u=>[(u-.5)*w,drop*(4*(u-.5)**2-1),.048*C(u*pi)]
 built(root,b=>b.path(wood,mapEach(27,i=>pt(i/26)),.014,48))
 const flags=mapEach(n,i=>{
  const pos=pt((i+.5)/n)
  const hook=group(root,...pos);hook.rotation.z=Math.atan((8*((i+.5)/n-.5)*drop)/w)
  const q=group(hook)
  built(q,b=>{
   const t=(w/n)*.961
   b.sheet([cream,teal,amber,red,blue,rose][i%6],3,11,(a,k)=>[t*(a-.5)*(1-k),-k*t*1.18,.041*S(k*pi*2)])
   b.rod(amber,[-.45*t,-.022,0],[.451*t,-.021,0],.011)
   star(b,[teal,amber,milk][i%3],0,-.377*t,.056,.131*t,.436,5,.012)
  },cotton)
  return q
 })
 return (t)=>flags.forEach((q,i)=>{q.rotation.x=.214*C(3.47*t+i*.561)+.189*S(5*t+.72*i)})
}

