import {T,Yard,rng,grp,draw,mat,glow,texture,board,halos,pool,pose,repeat,sparkle,tau,PI,S,C,V,abs,max,min} from './primitives.mjs'
import {clamp,mix,wave,hump,colors,lastDeck} from './route.mjs'
import {brass,ink,verm,cream} from './deck-art.mjs'
import {rainbow} from './chorus.mjs'
import {koiSky} from './shimmering-koi.mjs'
import {postalMarks,clearPier,settleLetters} from './pier-letter-art.mjs'
function star(b,c,x,y,z,r,twist=0){
 b.in(x,y,z,0,()=>{
  const s=i=>{let v=i*PI/5,t=i%2?r*.44:r;return [t*S(v),t*C(v),0]}
  for(let i=0;i<10;i++)b.sheet(c,1,1,(u,v)=>v?u?s(i):s(i+1):[0,0,.16*r])
 },twist)
}
function dynRibbon(g,n,alpha,light){
 const geom=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(n*2*3),3).setUsage(T.DynamicDrawUsage),col=[],tri=[]
 for(let i=0;i<n;i++){
  const k=i*2
  if(i)tri.push(k-2,k-1,k,k,k-1,k+1)
  const c=new T.Color(light??rainbow[(i*9/n)|0])
  col.push(...c.toArray(),...c.toArray())
 }
 geom.setAttribute('position',xyz);geom.setAttribute('color',new T.Float32BufferAttribute(col,3));geom.setIndex(tri)
 const m=new T.Mesh(geom,glow({transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending}));m.frustumCulled=false;m.renderOrder=4;g.add(m)
 return {write(i,x,y,z,r,dx=0){xyz.setXYZ(i*2,x-dx,y-r,z);xyz.setXYZ(i*2+1,x+dx,y+r,z)},done(){xyz.needsUpdate=true},m}
}
export function skyBrush(g){
 const count=116,b=new Yard(),spark=new Yard()
 star(b,0xffee9d,0,0,0,.41)
 const sn=draw(g,b,glow())
 const dots=halos(sn,[[0,0,-.07,0xffcc6d,3.4]])
 const traces=[dynRibbon(g,count,.814),dynRibbon(g,count,.36,0x8fe5ff),dynRibbon(g,count,.185)]
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(.041,0),new T.MeshBasicMaterial(),count*6)
 sparks.frustumCulled=false;g.add(sparks)
 for(let j=0;j<sparks.count;j++)sparks.setColorAt(j,new T.Color(j%2?0xffefad:0xffaba2).lerp(new T.Color(0x80fffe),j/sparks.count))
 const skitter=sparkle(g,177,6,18)
 let prev=0,trail=[],target=V()
 // Two banks of planetarium needles are bolted to the deck.
 const base=new Yard(),tip=new Yard(),fire=[]
 for(let s of [-1,1])for(let i=0;i<18;i++){
   let x=s*(3.42+i%2*.19),z=.5+i*.68,h=1.4+1.42*(1+C(.424*i+s)),j=(i+8)%9
   base.box(ink,x*.93,-.36,z,1.272,.66,.67)
   base.cyl(0x1b496c,x,h/2-.1,z,.05,.092,h+.22,7)
   tip.cyl(rainbow[j],x,h-.468,z,.064,.081,.821,7)
   tip.ball(0xffda77,x,h,z,.097,.126,.097,6)
   star(base,brass,x,h+.18,z,.195,i)
   fire.push([x,h,z,rainbow[j],1.24])
 }
 draw(g,base);draw(g,tip,glow());halos(g,fire)
 return ({t,d,u,path,reduced})=>{
  const k=path.effect('pen',4.52),v=clamp(d,-2,12),aim=clamp(-path.active.lean,-.89,.89)
  const x=u+4.4*S(t*1.314)+(reduced?0:aim*3.3),y=4.64+1.36*C(t*2.615)+1.75*k*S(t*1.13),z=v+9.8+1.34*S(t*.72)
  if(!trail.length||abs(z-target.z)>6||t-prev>1){
    trail=[]
    for(let i=0;i<count;i++){
     let f=t-(count-1-i)*.029
     trail.push(V(u+4.4*S(f*1.314),4.64+1.36*C(f*2.615),z-(count-1-i)*.047))
    }
    target.set(x,y,z);prev=t
  }
  const kdt=min(t-prev,.213)
  if(kdt>0){
   const n=min(12,Math.floor(kdt/.027))
   const last=trail.at(-1)
   target.set(x,y,z)
   for(let i=0;i<n;i++){
      trail.push(trail.shift().lerpVectors(last,target,(i+1)/n));prev+=.027
   }
  }
  sn.position.copy(trail.at(-1));sn.rotation.z=1.215*t
  for(let i=0;i<count;i++){
   const f=i/(count-1),p=trail[i],a=f*.078+.019
   traces[0].write(i,p.x,p.y,p.z,a,f*.027)
   traces[1].write(i,p.x,p.y+.239*S(f*14.127+t),p.z+.061,a*1.91,-a)
   traces[2].write(i,p.x,p.y,p.z+.073,a*6,a*2.93)
   for(let j=0;j<6;j++){
     const vig=(1-f)*(.71+.13*j),b=t*3.212+i*1.93+j*1.556
     pose(sparks,i*6+j,p.x+vig*C(b),p.y+vig*S(b)-.92*(1-f),p.z+vig*2*C(.884*b),b,i,0,.38+f+.43*k)
   }
  }
  sparks.instanceMatrix.needsUpdate=true
  for(const o of traces)o.done()
  skitter(t,.9)
 }
}
function letterMesh(){
 const b=new Yard()
 b.box(0xffffff,0,0,0,1,.632,.066)
 b.box(0xffefdb,0,-.264,-.036,.997,.083,.025)
 b.box(0xffedc9,0,-.264,.036,.997,.083,.025)
 for(let s of [-1,1]){
  for(let side of [-1,1]){
   b.rod(0xb46445,[0,-.039,s*.049],[side*.5,.3,s*.049],.0165,5)
   b.rod(0xe6b588,[side*.1,.006,s*.044],[side*.5,-.302,s*.044],.009,4)
  }
  b.cyl(0xd84128,0,-.04,s*.063,.083,.083,.048,8,0,0,PI/2)
  b.box(0xffbf58,0,-.045,s*.087,.064,.064,.013,0,.785)
 }
 return b.mesh(mat())
}
export function mail(g){
 
 // One unique slot per island. This is a public festival performance,
 // not a change to who wrote the letters in the archival episodes.
 const constellation=koiSky(g)
 const n=500,m=letterMesh(),stream=repeat(g,m,n),r=rng(94302)
 stream.name='星魚郵便　五百の便り';postalMarks(stream);stream.userData.mooring=new Float32Array(n)
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(.055),new T.MeshBasicMaterial({color:0xffef8d}),n)
 sparks.frustumCulled=false;g.add(sparks)
 const list=Array.from({length:n},(_,i)=>{
   const slot=(i*213+122)%n+1
   stream.setColorAt(i,new T.Color([0xffefde,0xffbfc9,0xb8fff0,0xffda70,0xffedde,0xafccff,0xffd2a5,0xfffea0,0xfffdf6,0xffab9a][slot%10]))
   return [slot,(i+.604*r())/n,r(),r(),r()]
 })
 const trail=sparkle(g,454,14,24)
 const lanes=Array.from({length:5},(_,i)=>dynRibbon(g,108,.46,i%2===0?0xff977e:0x6dfffc))
 function helix(t,k,i,expand,v){
   const a=k*4.04+.24*t+i*.168+(i%2===0?-.24:PI)
   const width=(5.21+16.19*k)*expand
   const h=7.87+7.4*k
   return [width*C(a),h+(4.39+6.55*k)*S(a),20.585+7.136*k+i*1.321+3.57*S(2.01*a)+.34*v]
 }
 return ({t,d,path,reduced,a,frame})=>{
   const playing=constellation.tick(frame,path,lastDeck(frame.town)-a.v)
   const e=path.elapse('mail'),b=e<6.4?1-hump(0,.62,.86,4.2,e):wave(-5.52,6.62,d)
   const tempo=reduced?.35:1,mt=t*tempo
   const fly=wave(1.5,14.42,d),tail=clamp(d,0,16)
   const rise=.093+.907*b,fade=wave(-13,-4,d)
   const emerge=hump(-4.7,1.9,10.43,23,d)
   stream.userData.mooring.fill(0)
   for(const [i,[slot,phase,z1,z2,z3]] of list.entries()){
     const portion=i%5,p=(phase+mt*.057+portion*.182)%1
     let [x,y,z]=helix(mt,p,portion,rise,tail)
     x+=(z1-.5)*(1.6+4*b);y=2.69+(y+(z2-.43)*2.648-2.69)*rise
     z+=(z3-.5)*4.862
     const c=wave(0,.058,p)*wave(1,.932,p)
     const near=i<14,gate=(phase*31.87+mt*.203)%1
     if(near){
       // A few envelopes skim the parapet, then leap above the reader.
       x=(i%2?1:-1)*(3.96-2.479*S(PI*gate))*rise
       y=1.95+9.33*gate*gate+.29*C(i+mt*1.88)
       z=tail+12.32-12*gate
     }
     y=clearPier(x,y,z)
     const size=fade*rise*(near?(.19+.57*emerge)*wave(0,.182,gate)*wave(1,.86,gate):(.402+.48*z2)*c)
     if(playing){constellation.address(i,x,y,z,.28*C(i+mt*.51)+(near?-.14:.91)*S(t*.67+i*.25),.522*S(mt+slot),.29*C(mt+z3*12),size,sparks,stream);continue}
     pose(stream,i,x,y,z,.28*C(i+mt*.51)+(near?-.14:.91)*S(t*.67+i*.25),.522*S(mt+slot),.29*C(mt+z3*12),size)
     pose(sparks,i,x+.48*size,y-.57*size,z+.79*size,mt+i,.85*i,0,.73*size,2.33*size,.83*size)
   }
   settleLetters(stream,sparks)
   for(const [i,q]of lanes.entries()){
     for(let j=0;j<108;j++){
       const a=j/107,[x,y,z]=helix(mt,a,i,rise,tail)
       q.write(j,x,clearPier(x,2.69+(y-2.69)*rise,z,0),z,.046*S(a*PI)*rise*fade)
     }
     q.done()
     q.m.material.opacity=.29*fade*(.48+.52*rise)*(playing?1-hump(1.2,4.24,14,17.84,path.elapse('constellation')):1)
   }
   stream.instanceMatrix.needsUpdate=true;sparks.instanceMatrix.needsUpdate=true;trail(t,b*.89)
 }
}


// At dusk two cups are kept ready on the very last plank.
export function toast(g){
 const q=grp(g),b=new Yard(),l=new Yard()
 const rows=[]
 const cable=(x)=>4.42+.0327*x*x
 for(let side of [-1,1]){
  const x=5.78*side
  b.cyl(0x933f36,x,2.867,-.81,.091,.142,5.72,10)
  for(let y of [.166,1.08,3.84,5.36,5.48])b.cyl(brass,x,y,-.81,.158,.159,.072,10)
  b.cyl(ink,x,.24,-.81,.218,.31,.425,9)
  l.ball(0xffd58b,x,5.754,-.81,.146,.174,.146,9)
  b.path(brass,[[x,.449,-.855],[x,2.473,-1.48],[x,.927,-5.06]],.068,18,6)
  for(let j=0;j<5;j++){
   let y=1.83-.147*j,z=-1.601-j*.76
   b.cyl(ink,x,(y-.2)*.5,z,.056,.084,y-.2,7)
   b.cyl(brass,x,y-.18,z,.18,.163,.097,12)
   l.ball(j%2?0xff7847:0xf9c966,x,y,z,.227,.251,.227,10)
   rows.push([x,y,z,0xff8a36,1.59])
  }
  for(let j of [0,1])b.box(ink,x*.77,-.455,-2.514-j*2.9,3.02,.61,.63)
  b.cyl(ink,side*4.51,.32,-3.63,.87,.66,.61,20)
  b.cyl(brass,side*4.51,.58,-3.63,.893,.9,.102,20)
  for(let j=0;j<36;j++){
    const a=j*2.394,r=.77*Math.sqrt(j/36),xx=side*4.51+r*S(a),zz=-3.63+r*C(a)
    const h=.648+.45*(1-r)+.141*S(j*8.1)
    b.rod(0x4ab95f,[xx,.58,zz],[xx,h,zz],.038,4)
    b.ball([0xff6b60,0xffe1a9,0xe55783][j%3],xx,h,zz,.102,.089,.102,6)
  }
 }
 b.path(ink,Array.from({length:17},(_,i)=>{let x=(i-8)*.722;return [x,cable(x),-.81]}),.036,36,6)
 for(let j=-8;j<=8;j++){
   const x=j*.671,y=cable(x)-.292,z=-.81,c=j%2?0xff733e:0xffdaa1
   b.cyl(ink,x,y+.248,z,.027,.029,.108,6)
   for(let s of [-1,1])b.cyl(ink,x,y+s*.202,z,.148,.146,.059,10)
   l.ball(c,x,y,z,.184,.228,.184,10)
   rows.push([x,y,z,c,1.82])
 }
 // Table on the port side, diagonally braced under the railing.
 const x=4.661,z=-1.146
 b.cyl(0x662f32,x,.713,z,.16,.198,1.379,16)
 b.cyl(ink,x,.084,z,.611,.692,.116,18)
 b.cyl(brass,x,1.235,z,1.133,1.068,.104,24)
 b.cyl(0xaa5631,x,1.314,z,1.119,1.12,.081,24)
 b.tor(brass,x,1.364,z,1.054,.03,false,28)
 for(let j of [-1,1]){
   let u=x-.582,v=z+j*.388
   b.cyl(0xffecd2,u,1.39,v,.255,.231,.035,21)
   b.cyl(j<0?verm:0x16b3a9,u,1.552,v,.19,.142,.289,21)
   b.cyl(brass,u,1.699,v,.201,.203,.034,21)
   b.cyl(0x773929,u,1.719,v,.173,.173,.023,21)
   b.tor(0xffedbf,u-.185,1.55,v,.098,.027,true,14)
 }
 b.cyl(ink,x+.1,1.46,z,.181,.211,.22,10)
 l.ball(0xffbe55,x+.1,1.764,z,.192,.255,.192,13)
 rows.push([x+.1,1.754,z,0xffb267,2.33])
 b.cyl(ink,x+.1,2.01,z,.121,.224,.146,8)
 draw(q,b);draw(q,l,glow());halos(q,rows)
 const dust=sparkle(q,153,5.71,-11)
 const starDrops=[]
 for(let i=0;i<4;i++)starDrops.push(pool(q,(i%2?-1:1)*4.051,-2.05-4.537*(i>>1),8.82,7.518,i>1?0xff943a:0xffc184,.46))
 return ({t,a,path})=>{
  q.position.z=a.end-a.v
  const y=path.effect('toast',6.63)
  for(const [i,m]of starDrops.entries())m.material.opacity=.3+.22*S(1.96*t+i*2.14)**2+y*.176
  dust(t,.631)
 }
}