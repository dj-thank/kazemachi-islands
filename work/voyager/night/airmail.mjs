import {T,V,v,u,S,C,pi,tau,abs,min,max,mix,sat,seg,ramp,wave,pulse,frac,step,swing,complex,group,mesh,lock,built,finish,Yard,material,unlit,velvet,brass,lit,cotton,halo,lamp,soft,colour,ink,night,navy,sea,mint,ice,teal,cream,milk,gold,gilt,amber,red,rose,plum,iris,dust,wood,berry,seal,star,disk,wheel,mapEach,tile,brush,rng,curve,lettering,line,view,mshot,setupLook,pointsLight,sparkles,polar,hex,pile,at,ribbon,raw,stars,lantern,moth,outline,arc,trace,lightmap} from './art.mjs'
import {owl,grip} from './cast.mjs'
import {black,iron,copper,bronze,emerald,blue} from './buildings.mjs'
const paint=0xdf2432,piping=0xffbc35,ox=0x981b33,frame=0x19334f,rim=0x40192b,glass=0x3bd3e8
export const hub=-.986,tyre=.316,onTarmac=tyre-hub
function wings(b,top){
 const half=top?4.386:3.813,cord=top?1.354:1.337,z=top?.877:.469,h=top?1.493:-.28
 for(const s of [-1,1]){
  const xyz=(u,q,l=0)=>{
   const a=tau*q,r=1-Math.pow(ramp(.868,1.001,u),1.88)*.961
   const m=cord*r*.523
   return [u*s*half,h+.141*u*u+.034*C(a)*r+.079*S(a)*r*(.684+.311*C(a))+.036*r*S(a)**2+l,z-.37*u*u+C(a)*m]
  }
  const split=[0,.691,.719,.771,.804,.834,1]
  for(let i=0;i<split.length-1;i++)b.sheet([paint,cream,paint,cream,paint,ox][i],i===0?20:i===5?16:3,25,(u,w)=>xyz(mix(split[i],split[i+1],u),w))
  b.path(piping,mapEach(34,i=>xyz(i/33,.018)),.019,52,5)
  b.path(ox,mapEach(32,i=>xyz(i/31,.497)),.017,48,5)
  for(let j=1;j<10;j++){
   const y=j*.0814
   b.path(j===9?0xba2132:0xbd182e,mapEach(15,i=>xyz(y,i/14,.001)),.006,21,4,true)
  }
  if(top){
   b.in(s*2.551,h+.171,z-.136,0,()=>{
    disk(b,cream,0,0,0,.401,.016,39)
    disk(b,navy,0,0,.013,.343,.019,37)
    star(b,gold,0,0,.027,.312,.416,5,.025)
   },0,-pi/2)
  }
 }
}
export function badge(b,x,y,z,k=1){
 b.in(x,y,z,0,()=>{
  disk(b,ox,0,0,0,.061,.012,31);b.tor(gold,0,0,.011,.057,.006,true,32,6)
  star(b,cream,0,0,.014,.044,.415,5,.009)
  for(let s of [-1,1])for(let j=0;j<3;j++)b.in(s*(.097-.011*j),.016-j*.021,.007,0,()=>b.ball(j%2?amber:gold,0,0,0,.047-.003*j,.008,.006,13),.227*s)
 },0,0,k)
}
function cabin(b){
 // Open upper fuselage with a double leather cockpit coaming.
 const body=[[-3.562,.032,.138],[-3.21,.158,.084],[-2.71,.252,.048],[-1.74,.38,.033],[-1.289,.441,.013],[-.877,.553,0],[-.538,.584,0],[.091,.612,0],[.648,.645,0],[1.163,.626,0],[1.543,.572,0],[1.766,.463,0],[1.837,.341,0]]
 for(let i=0;i<body.length-1;i++){
  const [za,ra,ya]=body[i],[zb,rb,yb]=body[i+1]
  const c=[paint,ox,paint,paint,paint,paint,paint,paint,paint,paint,ox,frame][i]
  const skip=(f)=>Math.acos(min(1,Math.sqrt(((f+.188)/.837)**2)*.681+.36))
  const pt=(a,u,d=0)=>{
   const r=mix(ra,rb,u)+d
   return [r*S(a),mix(ya,yb,u)+r*C(a)*.87,mix(za,zb,u)]
  }
  for(const s of [-1,1]){
   const bands=[0,1.299,1.369,1.494,1.575,2.316,2.394,pi]
   for(let j=0;j<bands.length-1;j++)b.sheet([c,gold,milk,cream,c,amber,i%3?0xa21c2b:ox][j],11,i>=4&&i<=8?11:3,(t,u)=>{
    const f=mix(za,zb,u),a=j>0?bands[j]:skip(f)
    return pt(mix(a,bands[j+1],t)*s,u)
   })
  }
  if([1,2,3,8,9,10,11].includes(i)){
   b.path([1,10,11].includes(i)?gilt:ox,mapEach(37,j=>pt(tau*j/37,0,.002)),i===10?.026:.008,51,5,true)
   if(i>8)wheel(25,a=>b.ball(gold,...pt(a,.102,.012),.014,.014,.017,7))
  }
 }
 b.ball(0x392337,0,.193,-.17,.472,.081,.768,32)
 b.ball(0x482138,0,.284,-.232,.416,.057,.484,29)
 b.ball(0x66323a,0,.291,-.271,.38,.061,.376,27)
 b.ball(0x723439,0,.436,-.714,.394,.43,.158,31)
 b.ball(0x492537,0,.51,-.676,.347,.32,.171,23)
 for(let j=0;j<7;j++){
  const x=(j-3)*.0842
  b.ball(0x874437,x,.558,-.527,.038,.252-.017*abs(j-3),.03,16)
 }
 for(let i=0;i<2;i++){
  const coaming=mapEach(66,j=>{
   const a=tau*j/66
   return [(.54+i*.014)*S(a),.326+.184*(C(a)**2)+.043*C(a)-.057*i,-.187+(.871+.016*i)*C(a)]
  })
  b.path(i?gold:0x572536,coaming,i?.023:.048,87,8,true)
 }
 // Courier satchel and sealed mail tied down just behind the seat.
 b.in(0,.442,-1.384,0,()=>{
  b.box(0x873728,0,0,0,.658,.301,.711)
  b.box(0xcf7036,0,.172,0,.691,.122,.732)
  for(let s of [-1,1]){
   b.box(dust,s*.211,.141,0,.092,.213,.768)
   b.box(gilt,s*.211,.252,.058,.129,.042,.147)
   b.box(wood,s*.211,.278,.058,.073,.022,.063)
  }
  b.box(cream,.02,.28,0,.291,.016,.377,-.087)
  b.ball(ox,.008,.295,.038,.051,.014,.053,13)
 })
 // Aft empennage and a lit route insignia on either face.
 b.ball(paint,0,.152,-2.951,1.349,.064,.499,36)
 b.ball(ox,0,.057,-3.166,1.073,.045,.368,28)
 b.in(0,.49,-3.089,0,()=>b.ball(paint,0,0,0,.093,.719,.551,35),0,-.373)
 for(let s of [-1,1]){
  b.ball(cream,s*.912,.154,-2.973,.057,.057,.362,20)
  b.in(.088*s,.679,-3.064,s*pi/2,()=>{
   disk(b,cream,0,0,0,.343,.032);disk(b,teal,0,0,.022,.303,.016);star(b,cream,0,0,.038,.257,.416,5,.018)
  })
  b.rod(gilt,[s*.132,.232,-2.879],[s*.764,.197,-3.193],.021,7)
  b.rod(iron,[s*.062,.966,-3.179],[s*.912,.19,-3.17],.012,5)
  b.in(.628*s,-.003,.783,s*pi/2,()=>{
   disk(b,frame,0,0,0,.283,.043,31)
   b.tor(gold,0,0,.032,.283,.022,true,41)
   badge(b,0,0,.058,2.382)
  })
  b.rod(rim,[s*.231,-.336,.718],[s*.821,hub,.917],.04,10)
  b.rod(rim,[s*.247,-.251,-.511],[s*.821,hub,.917],.047,9)
  b.rod(gilt,[s*.526,-.525,.135],[s*.781,hub+.018,.912],.054,8)
  b.rod(gold,[0,.03,-2.99],[0,-.752,-2.947],.06)
 }
 b.rod(black,[-.877,hub,.917],[.877,hub,.917],.048,9)
 b.in(0,-.801,-2.947,pi/2,()=>{disk(b,black,0,0,0,.151,.13,18);disk(b,amber,0,0,.063,.087,.036,16)})
 // Radial engine, copper cowl and exhaust nozzles.
 for(const [r,z,w,c]of [[.611,1.454,.114,gilt],[.625,1.531,.091,amber],[.553,1.703,.312,paint],[.462,1.851,.211,frame],[.399,1.972,.06,gilt],[.349,2.005,.132,black]])disk(b,c,0,0,z,r,w,49)
 wheel(11,(a,i)=>b.in(0,0,1.767,0,()=>{
  b.cyl(black,0,.526,0,.106,.093,.223,12)
  b.cyl(copper,0,.646,0,.111,.114,.054,13)
  for(let j=0;j<4;j++)b.cyl(iron,0,.524+.025*j,0,.124,.119,.016,12)
  b.rod(gold,[0,.582,.086],[.03,.229,.262],.025,9)
  b.ball(amber,.024,.236,.255,.037,.034,.032,9)
  b.path(copper,[[0,.612,-.063],[.02,.639,-.154],[0,.638,-.192],[0,.641,-.368]],.047,11,7)
 },a))
 disk(b,amber,0,0,2.055,.154,.211,31)
 for(let s of [-1,1]){
  for(let x of [2.421]){
   for(let d of [-1,1]){
    const lo=[s*x,-.223,.378+d*.407],hi=[s*(x+.317),1.569,.772+d*.434]
    b.rod(0x521932,lo,hi,.041,9)
    b.rod(gold,lo,[s*(x+.037),.007,.436+d*.413],.058)
    b.rod(gilt,hi,[s*(x+.28),1.344,.738+d*.429],.059)
    b.rod(cream,[s*.496,-.211,.422+d*.491],hi,.009,4)
    b.rod(iron,[s*.678,1.513,.749+d*.41],lo,.009,4)
   }
   b.rod(frame,[s*x,-.23,-.053],[s*(x+.317),1.569,1.211],.014,6)
   b.rod(frame,[s*x,-.23,.776],[s*(x+.317),1.569,.324],.014,6)
  }
  for(let j=0;j<2;j++){
   const a=[s*(j?.423:.338),j?.434:.322,-.733+j*1.851],q=[s*.796,1.518,.213+j*1.103]
   b.rod(iron,a,q,.031,9);b.ball(amber,...a,.061,.065,.059,13);b.ball(gilt,...q,.066,.064,.068,12)
  }
 }
}



export function courier(p,withPilot=true){
 const g=group(p);g.name='夜間郵便 418'
 const hull=group(g)
 built(hull,b=>{wings(b,false);wings(b,true);cabin(b)}, {roughness:.358,metalness:.161})
 const wheels=[]
 for(let s of [-1,1]){
  const axle=group(hull,s*.811,hub,.917);axle.rotation.y=s*pi/2
  const q=group(axle);wheels.push(q)
  built(q,b=>{
   b.tor(0x161527,0,0,0,.232,.084,true,44,11)
   for(let d of [-1,1]){
    disk(b,ox,0,0,d*.022,.208,.081,38);disk(b,red,0,0,d*.057,.177,.021)
    b.tor(amber,0,0,d*.076,.153,.013,true,47)
    disk(b,gilt,0,0,d*.082,.061,.061)
    wheel(8,a=>b.rod(cream,[.044*S(a),.044*C(a),d*.087],[.143*S(a),.143*C(a),d*.077],.011,6))
   }
  },brass)
  const q2=group(hull,s*.427,-.057,-1.634)
  q2.rotation.set(0,s*1.404,0,'YXZ')
  built(q2,b=>{b.ball(navy,0,.009,0,.509,.184,.023,25);b.ball(gold,0,.009,.006,.481,.176,.021,23);b.ball(ox,0,.009,.011,.45,.151,.021,24)})
  lettering(q2,'418',0,.002,.038,.511,.274,'#ffecbd','Georgia',700)
 }
 const proto=group(hull,0,0,2.128)
 built(proto,b=>{
  wheel(3,a=>b.in(0,0,0,0,()=>{
   b.ball(0x703122,0,.641,0,.118,.683,.036,26)
   b.ball(0xe38334,-.009,.646,.02,.086,.674,.032,26)
   b.ball(cream,-.007,1.212,.009,.069,.131,.034,22)
   b.box(gilt,0,1.133,.043,.154,.053,.015)
   b.rod(gold,[0,.112,0],[0,.307,0],.094,11)
  },a))
  b.ball(copper,0,0,0,.226,.226,.234,30)
  disk(b,gold,0,0,.156,.182,.093,37)
  disk(b,red,0,0,.19,.158,.067,47)
 },brass)
 const spin=mesh(hull,new T.CircleGeometry(1.312,85),unlit(0xffc37a,{side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.049}),0,0,2.091)
 built(g,b=>{
  b.ball(cream,0,0,2.363,.141,.141,.112,26)
  for(const s of [-1,1]){
   b.ball(s<0?0xff2035:0x25ffbd,s*4.36,1.616,.517,.083,.079,.099,15)
   b.ball(s<0?0xffd43c:0x6ef7ff,s*3.783,-.141,.102,.072,.079,.096,11)
  }
 },lit(5.834))
 const flares=[halo(g,[0,0,2.501],4.214,0xffb824,.911),halo(g,[0,0,2.477],1.21,0xffebb8,.922),halo(g,[4.351,1.663,.515],2.424,0x31ffaf,.8),halo(g,[-4.351,1.663,.515],2.424,0xff2233,.894)]
 const yoke=group(hull,0,.546,.236)
 // Calibrated instruments are real brass and enamel, sunk below the lower edge of the glass.
 built(hull,b=>{
  b.ball(frame,0,.438,.503,.513,.234,.115,35)
  b.ball(wood,0,.431,.474,.501,.216,.102,35)
  for(let j=-2;j<=2;j++){
   const x=j*.158,y=.531-.023*abs(j)
   b.in(x,y,.381+.024*j*j,pi-.161*j,()=>{
    disk(b,gilt,0,0,0,.073,.021,27)
    disk(b,ink,0,0,.012,.065,.023,23)
    for(let k=-5;k<=5;k++)b.rod(cream,[.05*S(k*.414),.05*C(k*.414),.024],[.059*S(k*.414),.059*C(k*.414),.024],.0033)
    b.rod(rose,[0,0,.027],[.047*S(j*1.21),.047*C(j*1.21),.027],.005)
   })
  }
  b.rod(iron,[0,.321,.383],[0,.546,.236],.031,12)
 },brass)
 built(yoke,b=>{
  disk(b,wood,0,0,0,.052,.066,18)
  b.rod(gilt,[-.252,.012,0],[.252,.012,0],.014,12)
  for(let s of [-1,1])b.rod(wood,[s*.252,-.042,0],[s*.252,.101,0],.029,12)
 },brass)
 const pilot=withPilot?owl(hull,'pilot',0,.129,-.177,.867):null
 if(pilot){
  pilot.shadow.visible=false;pilot.g.children.filter(m=>m!==pilot.body).forEach(m=>m.visible=false)
  lamp(hull,[.236,.701,.509],0xffad3b,.81,1.771)
 }
 const port=group(g,0,0,-3.18)
 const tail=halo(port,[0,1.186,-.046],1.112,0xffa16b,.78)
 const animate=(t,o={})=>{
  const {gate=0,rate=1,wheelsTurn=0,gaze=0,hi=0,smile=0,dip=0,shine=0}=o
  proto.rotation.z=o.propAngle??t*42.295*rate;wheels.forEach((q,i)=>q.rotation.z=(i?1:-1)*wheelsTurn)
  spin.material.opacity=.054*rate
  const shut=gate>.5
  yoke.rotation.z=.131*S(t*2.29)+.196*gaze
  const hot=1-.752*gate
  flares[0].scale.setScalar(1.918+3.637*shine)
  flares.forEach((r,i)=>r.material.opacity=i<2?hot*(.652+.227*shine):hot*(.541+.461*pulse(frac(t*1.48+i*.187)-.358,.071)))
  tail.material.opacity=.113+.721*pulse(frac(t*1.41)-.531,.097)
  if(!pilot)return null
  pilot.g.visible=!shut
  const face=pilot.act(t,{pan:.476*gaze,look:gaze,hello:hi,pitch:.042+dip,down:dip*1.31,tilt:-.066-.096*gaze,feel:.21,smile,reachR:1.083-.651*hi,say:0})
  for(const {s,shoulder}of pilot.arms)grip(shoulder,lock(yoke,[.252*s,.023,0]),s===-1?1-hi:1,.367,[.91,1.412])
  return face
 }
 return {g,hull,animate,proto,flaps:wheels,pilot,tip:()=>lock(g,[0,0,2.226]),end:()=>lock(g,[0,.126,-3.254])}
}
