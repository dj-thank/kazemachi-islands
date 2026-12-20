import {T,V,v,u,S,C,pi,tau,abs,min,max,mix,sat,seg,ramp,wave,pulse,frac,step,swing,complex,group,mesh,lock,built,finish,Yard,material,unlit,velvet,brass,lit,cotton,halo,lamp,soft,colour,ink,night,navy,sea,mint,ice,teal,cream,milk,gold,gilt,amber,red,rose,plum,iris,dust,wood,berry,seal,star,disk,wheel,mapEach,tile,brush,rng,curve,lettering,line,view,mshot,setupLook,pointsLight,sparkles,polar,hex,pile,at,ribbon,raw,stars,lantern,moth,outline,arc,trace,lightmap} from './art.mjs'
import {passenger} from './cast.mjs'
import {iron,elm,copper,bronze,spice,blue,moss,rock,bricks,windowColors,slate,emerald,peak,alabaster,evergreen,black} from './buildings.mjs'
export const railR=55,railH=6.12
export const linePos=d=>d<0?V(d,railH,railR):polar(railR,railH,d/railR)
export const turn=d=>max(0,d)/railR
export const express=t=> t<30?(t-25.71)*11.743:(t-30)*6.847+50.343
export function viaduct(g,bridge=true){
 const r=railR,y=railH,L=186
 const lamps=new Yard(),spots=[]
 built(g,b=>{
  for(let side of [-1,1]){
   for(const [off,h,w,c]of [[1.58,-.396,.113,gilt],[.811,-.096,.09,iron],[.811,0,.051,amber],[1.584,-1.184,.098,teal]]){
    const x=r+side*off
    b.ring(c,x,y+h,w,365,6)
    if(bridge)b.rod(c,[-L,y+h,x],[.02,y+h,x],w,7)
   }
  }
  b.band(slate,r+1.536,y-.735,3.072,.187,326)
  b.band(iron,r+1.599,y-.938,3.198,.308,341)
  if(bridge){
   b.box(slate,-L*.5,y-.732,r,L,.183,3.109)
   b.box(iron,-L*.5,y-.938,r,L,.313,3.196)
  }
  const cnt=32
  wheel(cnt*12,(a,i)=>{
   b.at(r,y-.363,a,()=>b.box(wood,0,-.017,0,.243,.428,2.979))
   if(i%3===0)b.at(r,y-.969,a,()=>b.box(copper,0,0,0,.236,.532,3.424))
  })
  if(bridge)for(let i=0;i<202;i++){
   b.box(wood,-.449-i*.92,y-.382,r,.249,.421,2.98)
   if(i%3===0)b.box(copper,-.448-i*.921,y-.961,r,.232,.552,3.431)
  }
  function pier(x,y,z,yaw,i,span,len){
   b.in(x,y,z,yaw,()=>{
    b.box(iron,0,-1.503,0,2.378,.618,3.579)
    b.box(gilt,0,-1.861,0,1.99,.146,3.416)
    b.box(emerald,0,-len*.5-.576,0,1.281,len-1.271,2.138)
    for(let s of [-1,1]){
     b.box(blue,0,-len*.5-.815,s*1.238,1.168,len-1.694,.269)
     b.box(amber,0,-len*.5-.986,s*1.381,.121,len-1.856,.119)
     if(span){
      const arch=mapEach(11,j=>[span*(1-C(j*pi/20))*.5,-len*.685+(len*.685-1.274)*S(j*pi/20),s*1.263-.096*j*j*(i<0?0:.025)])
      b.path(iron,arch,.314,16,7)
      b.path(gilt,arch.map(([x,y,z])=>[x,y-.314,z+s*.167]),.073,18,5)
      b.path(iron,arch.map(([x,y,z])=>[span-x,y,z]),.314,16,7)
      b.path(gilt,arch.map(([x,y,z])=>[span-x,y-.314,z+s*.167]),.073,18,5)
      if(i<0)for(let j=0;j<6;j++){
       const dx=(j+1)*span/7,dy=-len*.688+(len*.685-1.274)*Math.sqrt(1-(dx/span*2-1)**2)
       b.rod(gilt,[dx,-1.347,s*1.341],[dx,dy,s*1.341],.119,6)
      }
     }
    }
    for(let j=0;j<3;j++)b.box(j===1?amber:copper,0,-len+.317+j*.264,0,2.029,.303,3.316)
    if(i<0){
     b.cyl(iron,0,-len-.346,0,2.53,2.081,.814,8)
     b.cyl(moss,0,-len-2.446,0,1.967,.233,4.586,8)
     b.ball(gold,0,-len-4.916,0,.415,.541,.415)
    }
   })
   if(i%2===0)for(const sign of [-1,1]){
    const lx=x+S(yaw)*1.704*sign,lz=z+C(yaw)*1.704*sign
    b.cyl(ink,lx,y-.343,lz,.129,.16,.912,9)
    b.cyl(gilt,lx,y+.179,lz,.201,.199,.191,9)
    lamps.ball(sign<0?0x89f3ff:0xffbd46,lx,y+.42,lz,.208,.208,.208,10)
    spots.push([lx,y+.42,lz,sign<0?0x71ddff:0xffa852,1.887])
   }
  }
  for(let i=0;i<cnt;i++)pier(...linePos((i+.5)*tau*r/cnt).toArray(),(i+1)*tau/cnt,i,2*r*S(pi/cnt),y)
  if(bridge)for(let i=1;i<=7;i++)pier(-i*24.35,y,r,0,-i,24.35,i===1?y:15.93)
 },{metalness:.19,roughness:.47},'星見高架鉄道')
 const p=pointsLight(g,spots,1.52,.48),bk=finish(lamps,g,lit(1.751))
 return n=>{p.material.opacity=.183+.431*n;bk.material.color.setScalar(.964+2.211*n)}
}
function passengerCar(g,num,visitors){
 const lead=num===0,last=num===4,coat=lead||last?0xa62e2b:0x056868
 // Deck 0.732 above rail. Large sliding windows separate the seats.
 const shell=built(g,b=>{
  b.box(ink,0,.551,0,5.724,.251,2.511)
  b.box(wood,0,.683,0,6.011,.102,2.671)
  for(let side of [-1,1]){
   b.box(coat,0,1.042,1.227*side,6.131,.697,.172)
   b.box(cream,0,1.348,1.257*side,6.186,.254,.181)
   b.box(gold,0,1.162,1.313*side,6.238,.051,.07)
   b.box(amber,0,.814,1.311*side,6.176,.046,.046)
   b.box(wood,0,1.507,1.275*side,6.227,.119,.313)
   b.box(cream,0,2.705,1.276*side,6.163,.253,.152)
   for(let j=0;j<5;j++){
    const x=(j-2)*1.475+(.067*j-.134)
    b.box(cream,x,2.049,1.24*side,.113,1.235,.191)
    b.box(gilt,x,2.025,1.332*side,.043,1.206,.042)
   }
   b.box(coat,3.044*side,1.124,0,.096,.804,2.416)
   b.box(cream,3.036*side,2.697,0,.162,.201,2.442)
   b.box(cream,3.044*side,2.071,0,.148,1.208,.148)
   for(let m of [-1,1]){
    b.box(ink,3.102*side,.623,m*.896,.281,.186,.274)
    b.box(gold,3.199*side,.622,m*.897,.107,.126,.211)
   }
   if(!visitors){
    b.box(0x913731,0,1.065,side*.903,5.664,.281,.547)
    b.box(0xc14e35,0,1.341,side*1.017,5.662,.345,.192)
   }
  }
  if(visitors){
   b.box(wood,0,1.139,-.968,5.771,.304,.54)
   b.box(spice,0,1.347,-1.013,5.711,.374,.211)
  }
  b.box(coat,0,2.828,0,6.278,.177,2.814)
  for(let j=0;j<5;j++)b.box(j<3?teal:0x11516a,0,2.912+j*.046,0,6.151-j*.082,.066,2.706-j*j*.108)
  for(let j=0;j<4;j++)b.box(ink,-2.181+j*1.476,3.141,0,.551,.176,.729)
  for(let s of [-1,1]){
   b.box(gold,0,2.843,1.42*s,6.285,.057,.091)
   for(let j=-2;j<=2;j++){
    let x=j*1.201
    b.rod(gold,[x,2.75,.761*s],[x,2.553,.761*s],.021)
    b.tor(amber,x,2.488,.761*s,.071,.016,true,12)
   }
  }
  for(let side of [-1,1])for(let q=0;q<2;q++){
   const x=side*(1.675+q*.619)
   b.rod(iron,[x,.313,-.991],[x,.313,.991],.137,11)
   for(let s of [-1,1]){
    disk(b,ink,x,.313,.816*s,.321,.231,18)
    disk(b,copper,x,.313,.956*s,.273,.091,17)
    disk(b,gold,x,.313,1.017*s,.12,.051,12)
   }
  }
  b.box(black,-3.089,.557,0,.612,.266,.231)
  if(!last)b.box(iron,-3.311,1.638,0,.417,1.917,1.639)
 },{roughness:.475,metalness:.107})
 const globes=built(g,b=>{
  for(let s of [-1,1]){
   for(let j=0;j<10;j++)b.ball(0xffda7b,-2.74+.608*j,2.689,s*1.369,.056,.058,.057,7)
   for(let j=0;j<3;j++)b.ball(0xffd383,1.78*j-1.78,2.712,.217*s,.191,.077,.136,12)
  }
 },lit(2.71))
 if(!visitors){
  built(g,b=>{
   const r=rng(309+num)
   for(let i=0;i<4;i++)for(let s of [-1,1]){
    const x=-2.319+i*1.563+.431*(r()-.5)
    if(i===3&&lead&&s<0)continue
    const h=1.759+r()*.311,z=s*.573
    b.ball(roster[(i+num)%6],x,h-.436,z,.324,.387,.341,10)
    b.ball(bricks[Math.floor(10*r())],x,h,z,.357,.336,.315,12)
    for(let sign of [-1,1]){
     b.ball(coat,x+.212*sign,h+.259,z,.093,.163,.082,8)
     b.ball(ink,x+sign*.132,h+.024,z+s*.289,.042,.059,.04,9)
     b.ball(cream,x+.046*sign,h-.058,z+s*.291,.081,.062,.094,8)
    }
    b.cyl(coat,x,h+.281,z,.26,.321,.065,12)
   }
  })
 }
 const s=lead?1:-1
 const front=group(g,s*3.116,0,0);front.rotation.y=s*pi/2
 if(lead||last){
  built(front,b=>{
   disk(b,cream,0,1.269,.057,.504,.29,38);disk(b,gilt,0,1.269,.236,.417,.127,39)
   disk(b,spice,0,1.269,.322,.355,.091)
   for(let sign of [-1,1]){
    for(let k=0;k<3;k++)b.box(gold,sign*(.791-k*.069),1.415-k*.14,.153,.964-.113*k,.073,.102,0,.123*sign)
    disk(b,gilt,sign*1.026,1.028,.116,.184,.186)
   }
   b.box(ink,0,2.736,.038,1.801,.394,.092)
   b.box(gilt,0,2.955,.072,1.912,.056,.114)
  },brass)
  lettering(front,'418',0,1.285,.381,.55,.293,'#ffe6ae')
  lettering(front,'024    STARFALL',0,2.733,.108,1.542,.225,'#ffedb7','Georgia',700)
  built(front,b=>{for(let s of [-1,1])disk(b,lead?0xffebaf:0xff2411,s*1.026,1.028,.222,.157,.137,21)},lit(4.61))
  for(let s of [-1,1])halo(front,[s*1.026,1.028,.393],2.207,lead?0xffad44:0xff4131,.816)
 }
 for(let s of [-1,1]){
  const side=group(g,0,0,1.357*s);side.rotation.y=s===1?0:pi
  lettering(side,visitors?'S   4 1 8':'STARFALL   ✦   EXPRESS',0,.979,.017,visitors?1.616:3.325,.276,'#fff3c2','Georgia',700)
  for(let d of [-1,1])built(side,b=>{star(b,gold,d*2.268,.976,.017,.133,.457,5,.026)})
 }
 if(lead){
  built(g,b=>{
   b.cyl(ink,2.046,3.438,0,.347,.249,.681,18)
   b.cyl(copper,2.046,3.698,0,.462,.411,.23,23)
   b.tor(gold,2.046,3.809,0,.479,.047,false,31)
   b.box(iron,-.567,3.267,0,1.547,.132,1.017)
   for(let s of [-1,1]){
    for(let j of [-1,1])b.rod(gilt,[-.618+j*.65,3.307,s*.253],[-.618,4.036,s*.253],.048,7)
   }
   b.box(gold,-.618,4.057,0,1.667,.097,.918)
  },brass)
 }
 return {g,shell,globes}
}
const roster=[spice,blue,moss,0xffa847,0x9e526c,navy]
export function locomotive(parent,visitors=false){
 const train=group(parent)
 const cars=mapEach(5,i=>passengerCar(group(train),i,i===1&&visitors))
 const seat=cars[1].g
 const boy=visitors?passenger(seat,'T',-.761,.735,.511,.985):null,girl=visitors?passenger(seat,'L',.779,.735,.563,.997):null
 if(visitors)lamp(seat,[.947,2.238,1.487],0xffd27f,1.794,3.459)
 const cloud=mapEach(25,i=>{
  const geo=new T.IcosahedronGeometry(1,1)
  return mesh(train,geo,unlit(0xffefd5,{transparent:true,opacity:.22,depthWrite:false}))
 })
 const align=(t,travel)=>{
  cars.forEach(({g},i)=>{
   const d=travel-i*6.605
   const p0=linePos(d-2.022),p1=linePos(d+2.022)
   g.position.copy(p0).lerp(p1,.5)
   g.rotation.y=Math.atan2(p0.z-p1.z,p1.x-p0.x)
  })
  for(let i=0;i<cloud.length;i++){
   const f=frac(t*.41+i/cloud.length),age=f*2.75
   const p=linePos(travel+2.032-age*(t<30?10.532:6.415))
   p.y+=3.872+age*2.156+.374*S(age*11.734)*f
   p.z+=.448*S(age*3.371)+.896*age;p.x+=.752*age
   const s=.293+1.772*age**.78
   const q=cloud[i];q.position.copy(p);q.scale.set(s,s*.581,s*.737);q.rotation.y=f*1.471
   q.material.opacity=(1-f)**1.981*.423*f**.147
  }
  if(boy){
   const yes=ramp(24.36,25.474,t)
   boy.act(t,{yaw:.751+.126*yes,pan:.401+.111*S(4*t),pitch:-.196-.16*yes,other:1.31*yes,look:.877,tilt:.083*C(4*t),bow:.046})
   girl.act(t,{yaw:-.779+1.371*ramp(25.151,26.212,t),pan:-.041+.299*ramp(25.178,26.12,t),pitch:-.072-.201*yes,tilt:.109*S(t*3.83),look:-.84+1.733*ramp(25.231,26.114,t),point:.137+.546*ramp(25.314,26.778,t)})
  }
 }
 return {train,cars,seat,align,front:w=>lock(cars[0].g,w)}
}

