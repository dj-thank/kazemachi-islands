import {T,Yard,rng,grp,draw,mat,glow,texture,board,halos,pool,pose,repeat,sparkle,tau,PI,S,C,V,abs,max,min} from './primitives.mjs'
import {bandRooms,rowLights} from './bandshell.mjs'
import {clamp,mix,wave,hump,colors} from './route.mjs'
import {localCitizen} from './cast-pool.mjs'
import {brass,ink,verm,cream} from './deck-art.mjs'
export const rainbow=[0xff553c,0xff9d38,0xffd72f,0x6fc24b,0x0bd1aa,0x22b8ef,0x4168ef,0x9750de,0xff547a]
function vaneBlade(b,c,r,l,h,w){
 b.sheet(c,9,6,(u,v)=>[r+u*l+S(u*PI)*.17,w*(v-.44)*(.31+.69*S(PI*u*.94))+.48*u*u*l,(.5-v)*h*(.69+u)+.25*S(u*PI)])
 b.path(0xffd574,Array.from({length:9},(_,i)=>{let a=i/8;return [r+a*l+S(a*PI)*.17,w*.56*(.31+.69*S(PI*a*.94))+.48*a*a*l,-.5*h*(.69+a)+.25*S(a*PI)]}),.028,11,5)
}
export function wind(g){
 const c=grp(g,0,2.18,6.24),m=new Yard(),b=new Yard(),l=new Yard()
 const lights=[],rotor=grp(c)
 for(let j=0;j<2;j++){
  const z=j*.53-.265
  b.tor(0x02435f,0,0,z,4.38,.27,true,78)
  b.tor(j?0x63d2cc:0xe8784a,0,0,z,4.09,.09,true,90)
  l.tor(j?0x7afff4:0xffdc81,0,0,z,4.146,.046,true,100)
  b.tor(brass,0,0,z,4.63,.104,true,90)
 }
 for(let j=0;j<32;j++){
  const a=j*tau/32,x=4.37*C(a),y=4.37*S(a)
  b.rod(brass,[x,y,-.28],[x,y,.29],.074,7)
  l.ball(j%2?0xffdda4:0xff866c,x,y,-.56,.086,.086,.089,6)
  lights.push([x,y,-.641,j%2?0xffcf85:0xff5f4b,1.41])
 }
 for(let j=0;j<20;j++)m.in(0,0,0,0,()=>vaneBlade(m,[0xff6253,0xeaa858,0x0cb49a,0x18a9f1,0x7565e2][j%5],4.63,2.97,.75,1.64),j*tau/20)
 for(let s of [-1,1]){
  b.box(ink,s*3.791,-2.68,0,1.44,.93,2.39)
  b.box(verm,s*3.791,-2.15,0,1,.21,2.022)
  b.cyl(brass,s*3.86,-2,0,.31,.43,.41,8)
  b.rod(brass,[s*2.18,-3.29,0],[s*4.017,-2.37,0],.105)
 }
 draw(c,b);draw(c,l,glow());draw(rotor,m);halos(c,lights)
 const shed=pool(g,0,6.09,10,8,0xffb760,.66)
 // Coloured ribbons follow the air through the doorway.
 const trails=[]
 for(let j=0;j<14;j++){
   const a=tau*j/14,r=2.87+.31*C(j*2.68),x=r*C(a),y=2.752+.97*r*S(a)
   const rib=new Yard(),mix=j<5?0x83fff9:j<10?0xffec86:0xff7386
   rib.sheet(mix,48,1,(u,v)=>[x+.3*S(PI*u*2+j)+(v-.5)*S(PI*u)*.083,y+.34*C(PI*u*2+j)+(v-.5)*S(PI*u)*.094,9*u])
   const p=draw(g,rib,glow({transparent:true,opacity:.72,depthWrite:false}))
   trails.push(p)
 }
 const gleam=sparkle(g,270,4.95,11.8)
 let turn=0,then=0
 return ({t,path,d,reduced})=>{
  const e=path.effect('wind',3.8),s=(reduced?.28:1),dt=clamp(t-then,0,.095);then=t
  rotor.rotation.z=turn=(turn+dt*(.29+e*.91)*s)%tau
  for(const [i,p] of trails.entries()){
    let k=(t*.44*s+i*.281+.34*turn)%1
    p.position.z=15*k-4.43;p.material.opacity=(.32+.48*e)*S(PI*k)
  }
  shed.material.opacity=.44+.18*S(t*3.16)+e*.3;gleam(t,.62+.3*e)
 }
}
const calls=[['行こう！','#d63827'],["Let's go!",'#036e88'],['¡Vamos!','#cc5420'],['一起走吧！','#7337af'],['Allons-y !','#0e7044'],['같이 가자!','#b52d58'],['Andiamo!','#0f54b1']]
function callOut(text,c){
 return texture(448,156,(x,w,h)=>{
  x.lineWidth=7;x.strokeStyle='#fff1c8';x.fillStyle=c;x.beginPath();x.roundRect(6,6,436,120,60);x.stroke();x.fill()
  x.beginPath();x.moveTo(186,123);x.lineTo(225,151);x.lineTo(246,123);x.fill();x.stroke()
  x.fillRect(183,108,65,17)
  x.font='750 70px "Yu Gothic UI","Malgun Gothic",Meiryo,sans-serif'
  x.fillStyle='#fffdf4';x.textAlign='center';x.textBaseline='middle'
  x.fillText(text,224,65,389)
 })
}
export function rally(g){
 const callsigns=[],shadows=new Yard(),wells=new Yard()
 for(let i=0;i<7;i++){
  const m=localCitizen([1,3,5,9,24,19,30][i]),s=i%2?-1:1
  const x=s*(3.955+.89*(i%3===1)),z=.746+(i>>1)*2.124+.23*(i%2),y=.465+.89*(i%3)
  const a=grp(g,x,y,z)
  const scale=1.086
  m.scale.setScalar(scale);a.add(m)
  const p=board(a,0,2.87,0,PI,2.52,.872,callOut(...calls[i]))
  wells.cyl(ink,x,y-.139,z,.981,.953,.28,32)
  wells.cyl(0xd45732,x,y-.364,z,.81,.765,.263,28)
  wells.cyl(brass,x,(y-.5-1.12)/2,z,.25,.32,y-.5+1.12,10)
  wells.box(ink,s*3.861,-1,z,1.922,.387,1.132)
  wells.tor(brass,x,y-.075,z,.976,.052,false,32,5)
  shadows.cyl(0x102135,x,y+.002,z,.55,.55,.0055,20)
  callsigns.push({p,m,s,x,z,y,scale})
 }
 draw(g,wells);draw(g,shadows,glow())
 const dust=sparkle(g,212,4.62,17)
 return ({t,d,path,u})=>{
  const k=path.elapse('rally')
  for(const [i,{m,p,s,x,z,y,scale}]of callsigns.entries()){
    const step=k<4.64?k-.18*i:d*.495-i*.187+1.79
    const bump=hump(-.34,.08,.112,.88,step)
    const speech=wave(-.44,-.08,step)*(1-wave(2.41,5.01,d-z))
    const heading=Math.atan2(u-x,d-z)
    m.rotation.y=heading+S(i+t*1.76)*.092
    m.scale.y=scale*(.985+S(t*4.19+i)*.022+.081*bump)
    p.position.y=2.517+.052*C(t*2.27+i)+bump*.3
    p.rotation.y=heading;p.rotation.z=.065*S(i+t*1.14)
    p.scale.setScalar((speech+.21*bump)*(.88+.048*C(t*1.63+i)));p.visible=speech>.008
  }
  dust(t,.78)
 }
}
function grandstand(g){
 const bench=new Yard(),neon=new Yard()
 const dots=[]
 for(let s of [-1,1]){
  bandRooms(g,s,rainbow)
  let z=10.37
  bench.box(ink,8.72*s,-1.232,z,11.14,1.219,16.98)
  for(let j=0;j<4;j++){
   const z0=z+(j-1.5)*4.62
   bench.rod(0xffb145,[s*2.71,-1.529,z0],[s*12.5,3.64,z0],.15)
  }
  for(let j=0;j<9;j++){
   const x=5.142+j*1.146,h=.435+.739*j
   bench.box(j%2?0x17345a:0x143752,x*s,(h-.558)/2,z,1.164,h+.558,16.92)
   bench.box(rainbow[j],x*s,h-.1,z,1.189,.2,17.12)
   neon.box(rainbow[j],(x-.602)*s,h-.227,z,.032,.115,17.12)
   for(let k=0;k<16;k++){
     const zz=2.693+k*1.023
     neon.box(0xffeda4,(x-.626)*s,h-.054,zz,.051,.072,.215)
     if(k%3===1)dots.push([(x-.631)*s,h-.07,zz,rainbow[j],1.46])
   }
  }
  for(let j=0;j<6;j++){
   const d=1.978+j*3.33
   bench.cyl(brass,14.14*s,5.16,d,.064,.083,11.68,8)
   neon.ball(0xffc567,14.14*s,11,d,.204,.204,.204,9)
   dots.push([14.14*s,11,d,0xffaf5c,2.94])
   bench.sheet(rainbow[(j+3)%9],10,3,(u,v)=>[14.14*s+.18*S(u*2*PI),10.86-v*1.19*(1-u*.338)+.15*C(PI*u),d+u*2.46])
  }
 }
 draw(g,bench);draw(g,neon,glow());halos(g,dots)
}
export function inTheRound(g){
 grandstand(g)
 const r=rng(81096),n=16*9*2
 const nos=[1,3,5,8,9,10,12,13,14,15,16,17,18,20,23,24,25,26,29,30,11,2]
 const sets=nos.map(i=>{const m=localCitizen(i,1),p=m.geometry.getAttribute('position')
   let radius=.35
   for(let j=0;j<p.count;j++)radius=max(radius,Math.hypot(p.getX(j),p.getZ(j)))
   return {m,total:0,limit:.507/radius}
 }),all=[]
 for(let s of [-1,1])for(let j=0;j<9;j++)for(let k=0;k<16;k++){
   const band=sets[Math.floor(r()*sets.length)],index=band.total++,x=s*(5.15+1.146*j),z=2.694+k*1.023
   const y=.435+j*.739,h=min(band.limit,.69+.161*r()),a=r()*tau

   all.push({s,x,y,z,h,a,j,k,band,index})
 }
 for(const q of sets)q.group=repeat(g,q.m,q.total)
 const rows=rowLights(g,all,rainbow)
 const confetti=new T.InstancedMesh(new T.PlaneGeometry(.075,.184),new T.MeshBasicMaterial({side:T.DoubleSide}),446)
 confetti.frustumCulled=false;g.add(confetti)
 const paper=Array.from({length:confetti.count},(_,i)=>{
   confetti.setColorAt(i,new T.Color(rainbow[i%9]))
   return [r(),r()*1.86+.56,r()*tau,r()*14]
 })
 const glitter=sparkle(g,298,7,17)
 return ({t,d,u,path,reduced})=>{
   const bounce=path.elapse('crowd')
   const boost=path.effect('crowd',4.45),v=max(t*.17,.01)
   for(const [i,{x,y,z,h,a,s,j,k,band,index}]of all.entries()){
     const turn=Math.atan2(u-x,d-z),power=(z+.37*j-d)*.91,lean=S(power+.7-t*.86+.03*a)
     const tall=Math.pow(max(0,lean),3)
     const beat=bounce<5?hump(0,.44,.55,1.36,bounce+.29-.137*k-.091*j):tall
     const surge=(.17*beat+.023*S(3.81*t+a))*(reduced?.3:1)
     const sway=(.111*S(3.94*t+a)+.18*beat*s)*(reduced?.25:1)
     pose(band.group,index,x,y,z,turn+sway,0,0,h,h*(1+surge*.791),h)
     rows.illuminate(i,beat,boost,t)
   }
   for(let q of sets)q.group.instanceMatrix.needsUpdate=true
   rows.finish()
   for(let i=0;i<paper.length;i++){
    const [a,r,phi,z]=paper[i],h=(a+t*(.153+r*.039))%1
    pose(confetti,i,(i%2?-1:1)*(4.289+1.87*C(h*3.52+phi)+S(3.7*t+phi)*.28),.84+7.18*(1-h),z+2.72+.48*S(h*8+phi),t*4.19+phi,h*7,t*.815,1+.39*boost)
   }
   confetti.instanceMatrix.needsUpdate=true;glitter(t,.56+.31*boost)
 }
}
