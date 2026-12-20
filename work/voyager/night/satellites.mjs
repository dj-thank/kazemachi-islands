import {T,V,v,u,S,C,pi,tau,abs,min,max,mix,sat,seg,ramp,wave,pulse,frac,step,swing,complex,group,mesh,lock,built,finish,Yard,material,unlit,velvet,brass,lit,cotton,halo,lamp,soft,colour,ink,night,navy,sea,mint,ice,teal,cream,milk,gold,gilt,amber,red,rose,plum,iris,dust,wood,berry,seal,star,disk,wheel,mapEach,tile,brush,rng,curve,lettering,line,view,mshot,setupLook,pointsLight,sparkles,polar,hex,pile,at,ribbon,raw,stars,lantern,moth,outline,arc,trace,lightmap} from './art.mjs'
import {iron,black,copper,emerald,sage,blue,moss,bronze,peak,alabaster,lamphouse,evergreen,together} from './buildings.mjs'
export const flowerAt=V(-197,6.12,55),fruitAt=V(161,-18,-76)
export function longRoute(root,c,points,tube=.211){
 const path=curve(points)
 path.arcLengthDivisions=481
 const soft=mesh(root,new T.TubeGeometry(path,181,tube,7,false),unlit(raw(c,1.65))),part=soft.geometry
 const giant=mesh(root,new T.TubeGeometry(path,181,tube*4.378,7,false),unlit(c,{transparent:true,opacity:.153,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false}))
 const shots=group(root),light=built(shots,b=>{b.ball(c,0,0,0,.84,.84,.84,18);b.ball(0xffffff,0,0,0,.637,.637,.637,14)},lit(3.23))
 const flash=halo(shots,[0,0,0],36,c,.962)
 const streaks=mapEach(14,i=>halo(root,[0,0,0],13*cbr(i),c,.881))
 function cbr(i){return 1-(i/15)**.43}
 return (w,t,b=0)=>{
  const f=sat(w),on=f>.0001
  soft.visible=giant.visible=on
  const count=Math.floor(part.index.count*f/(6*7))*6*7
  part.setDrawRange(0,count);giant.geometry.setDrawRange(0,count)
  shots.position.copy(path.getPointAt(f));shots.visible=on
  flash.material.opacity=.963*(1-.59*b)
  soft.material.color.set(c).multiplyScalar(2.458+1.022*S(t*8.71)-b)
  streaks.forEach((m,i)=>{m.position.copy(path.getPointAt(sat(f-(i+.5)*.0064)));m.visible=on&&f>(i+.5)*.0064})
 }
}
export function island(parent,pear=false,slim=false){
 const base=group(parent),color=pear?0x009979:0xf43883,trim=pear?0xe7cc00:0xff9869
 const b=new Yard(),l=new Yard(),r=rng(pear?26057:12154),points=[]
 b.cyl(iron,0,-6.84,0,36.4,23.771,9.278,96)
 b.cyl(blue,0,-15.419,0,23.842,7.473,8.511,96)
 b.cyl(iron,0,-21.308,0,7.781,.21,8.116,72)
 b.cyl(pear?sage:0xfca781,0,-.381,0,38.351,37.992,.762,96)
 b.cyl(moss,0,-1.661,0,38.37,37.316,1.961,96)
 b.ring(gilt,37.973,-1.336,.526,104)
 for(let j=0;j<4;j++){
  const radius=37-4.28*j,y=-2.671-3.254*j
  b.ring(j%2===0?trim:color,radius,y,.591,96)
  l.ring(j%2?0xffc157:trim,radius,y+.67,.143,96)
 }
 wheel(40,(a,i)=>{
  b.at(35.425,-4.162,a,()=>{
   b.box(copper,0,.255,0,1.004,3.211,2.11)
   b.rod(gilt,[0,-.717,-.139],[0,-12.344,-18.071],.491)
  })
 })
 wheel(16,(a,i)=>{
  if(!pear&&[3,4,5].includes(i))return
  const radius=31.34
  together([b,l],radius*S(a),0,radius*C(a),a,()=>{
   lamphouse([b,l],{w:5.913,h:4+3.97*r(),d:4.238,k:i*4+1+i%5,detail:slim?0:1,reverse:1,roof:i%2?color:trim,shade:i%3?color:trim,rand:r})
   points.push([radius*S(a),3,radius*C(a),0xffc375,7.191])
  })
 })
 const clock=group(base),blooms=[]
 if(!pear){
  // Petalled glasshouse and a cascade of flower stalls, just beyond the end of S418.
  b.cyl(emerald,0,3.198,-6,13.182,14.341,6.376,64)
  b.cyl(copper,0,6.493,-6,13.691,13.691,.731,64)
  b.in(0,6.545,-6,0,()=>{
   b.lathe(mint,mapEach(13,j=>[13.557*C(pi*j/24),17.121*S(pi*j/24)]),58)
   wheel(16,(a,j)=>{
    b.path(gilt,mapEach(13,k=>[13.6*S(a)*C(k*pi/24),17.209*S(k*pi/24),13.6*C(a)*C(k*pi/24)]),.241,15,5)
    b.ring(amber,13.56*C(j*pi/32),17.24*S(j*pi/32),.068,46)
   })
   b.cyl(gilt,0,19.31,0,.471,.933,4.72,18);b.ball(trim,0,22.154,0,.771,.78,.771)
  })
  wheel(24,(a,i)=>{
   const p=polar(13.68,3.621,a)
   l.in(p.x,p.y,p.z-6,a,()=>{l.box(i%2?0xffcf83:0xffebbc,0,0,0,1.983,4.313,.617)})
   if(i%4===0){
    const [x,y,z]=polar(17.763,0,a).toArray()
    b.cyl(cream,x,4.717,z-6,1.746,2.207,9.435,14)
    peak(b,i%2?trim:color,x,9.377,z-6,2.341,4.178,2,14)
   }
  })
  const colors=[0xffab2b,0xf8226c,0xff6684,0xffdc47,0x75dee8,0xe76ac4,0xfff1d8]
  wheel(28,(a,i)=>{
   const p=polar(26.38,0,a);p.z-=1.732
   if(p.x>8&&abs(p.z)<5)return
   b.cyl(wood,p.x,.744,p.z,2.389,2.17,1.265,8)
   for(let j=0;j<21;j++){
    const x=p.x+1.912*S(j*2.197)*Math.sqrt(j/21),z=p.z+1.92*C(j*2.197)*Math.sqrt(j/21)
    b.ball(colors[(i+j%2)%7],x,1.462+.639*(1-j/21),z,.496,.599,.512,7)
   }
  })
  for(let j=0;j<5;j++){
   const h=group(clock,-12+j*5.3,18+6.039*S(j*.824),-6.28+3*S(j*3.742))
   const rad=1.8+1.6*r(),sp=group(h)
   built(h,y=>{
    y.rod(emerald,[0,-12,0],[0,0,0],.259,8)
    y.ball(amber,0,0,0,rad*.437,rad*.432,rad*.532,16)
   })
   built(sp,y=>wheel(10,(a,i)=>y.in(0,0,0,0,()=>{y.ball(colors[j],0,rad*.612,0,.273*rad,.527*rad,.193*rad,12)},a)))
   h.rotation.y=1.373+.18*C(j);h.rotation.x=-.207
   blooms.push(sp)
  }
  b.box(iron,13.127,.321,0,8.427,.492,9.173)
  b.box(wood,13.414,.644,-2.167,9.047,.207,3.427)
  for(let s of [-1,1]){
   b.rod(gilt,[12.733,.008,s*.811],[37.331,.008,s*.811],.089)
   for(let dx of [14.23,20.37]){
    b.cyl(iron,dx,2.671,s*3.373,.207,.239,5.34,12)
    b.in(dx,5.196,0,pi/2,()=>{arc(b,teal,3.353,.212,0,0)})
   }
  }
  b.box(spicePink,17.418,7.983,0,6.731,.352,8.331)
 }else{
  wheel(3,(ang,j)=>{
   const radius=11.611+5.014*j
   wheel(14+7*j,(a,i)=>{
    const p=polar(radius,0,a+.114*j),h=3.8+r()*3.719
    b.cyl(wood,p.x,h*.223,p.z,.357,.456,h*.468,8)
    b.ball(i%2?sage:0x378355,p.x,h*.647,p.z,2.15,2.741,2.161,11)
    wheel(7,(a,k)=>{
     const q=polar(2.12,h*.558+S(2.86*k),a)
     b.ball(0xf7d636,p.x+q.x,q.y,p.z+q.z,.483,.59,.465,8)
    })
   })
   b.ring(cream,radius+2.34,.116,.167,65)
  })
  b.cyl(emerald,0,5.311,0,6.283,7.491,10.62,36)
  b.cyl(trim,0,10.763,0,6.483,6.838,.813,36)
  b.in(0,10.767,0,0,()=>{
   b.lathe(0xfdd646,[[.151,0],[3.72,.312],[6.783,2.916],[7.038,6.7],[5.371,9.971],[3.613,13.431],[2.389,16.741],[.251,17.81]],45)
   b.rod(wood,[0,17.63,0],[1.687,21.123,0],.576)
   b.in(3.968,20.878,0,0,()=>b.ball(0x7fca54,0,0,0,3.411,1.112,2.119,21),.527)
   b.ring(gold,6.99,4.81,.219,58)
   wheel(12,(a,i)=>{b.path(gilt,[[S(a)*7.007,4.86,C(a)*7.007],[S(a)*6.971,6.92,C(a)*6.971],[S(a)*3.537,13.739,C(a)*3.537],[S(a)*2.064,16.979,C(a)*2.064],[0,17.964,0]],.137,17,6)})
  })
  b.at(0,0,0,()=>wheel(10,a=>l.at(6.973,5.512,a,()=>l.box(0xffdc6d,0,0,0,1.86,5.989,.249))))
 }
 finish(b,base,{roughness:.494,metalness:.125},pear?'木もれび果樹園':'あおぞら温室')
 const light=finish(l,base,lit(.74)),beams=pointsLight(base,points,6,.427)
 return {base,tick(t,n,bloom=0){
  light.material.color.setScalar(.519+1.584*n+3.53*bloom);beams.material.opacity=.16+.46*n+.4*bloom
  blooms.forEach((a,i)=>a.rotation.z=t*(i%2?.27:-.312)+i*3.611)
 }}
}
const spicePink=0xcb2875
// Distinct silhouettes are also visible beyond the main town in the wide shots.
export function neighbours(g,slim=true){
 const rose=island(g,false,slim),pear=island(g,true,slim)
 rose.base.position.copy(flowerAt);pear.base.position.copy(fruitAt)
 const link=[V(42,5,-35),V(65.416,1.153,-61),V(103,-8,-85.6),V(132,-15.1,-86.336),fruitAt.clone().add(V(-11,.617,-.591))]
 const route=curve(link)
 built(g,b=>{
  const p=mapEach(41,j=>route.getPointAt(j/40))
  b.path(iron,p.map(q=>q.toArray()),.871,96,8)
  b.path(gilt,p.map(q=>[q.x,q.y+.89,q.z]),.18,81,6)
  p.forEach((v,j)=>{if(j%9===0&&j>0&&j<38){
   b.cyl(blue,v.x,v.y-4.291,v.z,1.189,.471,8.516,13)
   b.ball(gilt,v.x,v.y-8.874,v.z,.863,.887,.856)
  }})
 })
 const express=group(g)
 built(express,b=>{
  b.box(emerald,0,1.331,0,1.79,2.338,6.721)
  for(let j=0;j<5;j++)b.box(cream,0,1.579,j*1.221-2.553,1.892,.981,.916)
  b.box(amber,0,2.537,0,2.111,.443,7.042)
 })
 return (t,n,hit=0)=>{
  rose.tick(t,n,hit);pear.tick(t,n,hit)
  const f=frac(t*.061)
  express.position.copy(route.getPointAt(f)).add(V(0,.95,0));express.quaternion.setFromUnitVectors(V(0,0,1),route.getTangentAt(f))
  express.visible=f>.03&&f<.95
 }
}

