import {T,V,v,u,S,C,pi,tau,abs,min,max,mix,sat,seg,ramp,wave,pulse,frac,step,swing,complex,group,mesh,lock,built,finish,Yard,material,unlit,velvet,brass,lit,cotton,halo,lamp,soft,colour,ink,night,navy,sea,mint,ice,teal,cream,milk,gold,gilt,amber,red,rose,plum,iris,dust,wood,berry,seal,star,disk,wheel,mapEach,tile,brush,rng,curve,lettering,line,view,mshot,setupLook,pointsLight,sparkles,polar,hex,pile,at,ribbon,raw,stars,lantern,moth,outline,arc,trace,lightmap} from './art.mjs'
import {rock,bluestone,iron,black,slate,elm,alabaster,pale,spice,blue,moss,sage,emerald,copper,bronze,clock,peak,together,windowColors} from './buildings.mjs'
export const crownY=24.6
export const clockSec=t=> (18*3600+59*60+(t-35.61)+60 +2781*ramp(53,88,t)+548*ramp(88,159,t))
export function spyglass(parent){
 const alidade=group(parent),pivot=group(alidade)
 built(pivot,b=>{
  b.in(0,0,.32,0,()=>{
   b.cyl(0x126375,0,0,0,.669,.455,2.541,54,0,0,pi/2)
   for(let i=0;i<6;i++){
    let z=-1.196+i*.463,r=.46+i*.039
    b.cyl(i===0?black:i===5?amber:copper,0,0,z,r+.073,r+.073,i===0||i===5?.18:.084,52,0,0,pi/2)
    b.tor(gold,0,0,z+.041,r+.061,.02,true,52)
    b.tor(gold,0,0,z-.041,r+.061,.019,true,52)
    wheel(12,a=>b.ball(gold,S(a)*(r+.069),C(a)*(r+.069),z,.034,.034,.034,8))
   }
   for(let j=0;j<4;j++)b.in(0,0,0,0,()=>{
    for(let i=0;i<7;i++){
     const rad=.462+i*.028
     b.in(0,rad,i*.313-.942,0,()=>star(b,amber,0,0,0,.051,i%2?.277:.413,4,.008),0,-pi/2)
    }
   },j*pi/2)
  })
  b.cyl(0x962f29,0,0,-1.167,.406,.338,.452,44,0,0,pi/2)
  b.cyl(gilt,0,0,-1.376,.413,.413,.122,52,0,0,pi/2)
  b.cyl(black,0,0,-1.691,.268,.157,.576,42,0,0,pi/2)
  for(let i=0;i<5;i++)b.tor(gilt,0,0,-1.53-.048*i,.238-.01*i,.018,true,36)
  b.cyl(iron,0,0,-2,.216,.261,.143,42,0,0,pi/2)
  b.tor(copper,0,0,-2.066,.227,.057,true,42)
  for(let s of [-1,1]){
   b.rod(copper,[s*.495,0,0],[s*.771,0,0],.163,28)
   b.in(s*.687,0,0,pi*.5*s,()=>{
    disk(b,bronze,0,0,0,.211,.093);disk(b,amber,0,0,.069,.161,.057)
    disk(b,blue,0,0,.121,.113,.072);star(b,gold,0,0,.162,.081)
   })
  }
 },brass)
 const extend=group(pivot)
 built(extend,b=>{
  b.cyl(0x194165,0,0,.841,.591,.459,2.082,52,0,0,pi/2)
  for(let j=0;j<3;j++)b.tor(gold,0,0,1.55+.106*j,.611+j*.017,.045,true,48)
  b.cyl(copper,0,0,1.94,.787,.668,.39,52,0,0,pi/2)
  b.tor(gold,0,0,2.151,.773,.069,true,58)
  disk(b,black,0,0,2.168,.696,.117,59)
  b.tor(gold,0,0,2.218,.635,.018,true,58)
 },brass)
 const lens=built(extend,b=>{
  b.ball(0x008dc4,0,0,2.164,.611,.611,.158,56)
  b.path(0x43ffe4,[[-.431,.111,2.274],[-.355,.29,2.281],[-.193,.459,2.264],[.05,.507,2.261]],.026,18,7)
  b.ball(0xc5ffea,-.3,.276,2.289,.094,.044,.037,20)
 },{roughness:.15,metalness:.19,emissive:0x0686bd,emissiveIntensity:.446})
 const light=halo(extend,[0,0,2.332],3,ice,.311)
 built(alidade,b=>{
  for(const s of [-1,1]){
   b.rod(bronze,[s*.676,0,0],[s*.676,-.72,0],.078,12)
   b.rod(gilt,[s*.676,-.72,0],[s*.146,-1.17,0],.095,15)
   b.rod(moss,[s*.674,-.12,0],[s*.67,-.721,0],.107,16)
  }
  b.cyl(ink,0,-1.187,0,.33,.238,.224,34)
  b.cyl(gilt,0,-1.06,0,.345,.364,.128,36)
  b.ring(gold,.349,-1.031,.023,43)
 },brass)
 return {pivot,alidade,extend,lens,light,aim(a,d,run){
  alidade.rotation.y=a;pivot.rotation.x=-d
  extend.position.z=.189+run*1.353
  light.material.opacity=.127+.26*run
 }}
}
function hull(g,l,small){
 const bs=[new Yard(),l],b=bs[0]
 // Upper drum. Three tiers of nested arcades take the load all the way to grade.
 b.cyl(iron,0,3.4,0,17.81,19.35,6.8,96)
 b.cyl(blue,0,8.141,0,14.812,15.249,4.73,104)
 b.cyl(0x294368,0,15.291,0,12.276,12.738,11.28,104)
 for(let [r,y,c,d]of [[19.661,.272,copper,.464],[19.214,1.054,gold,.251],[18.722,1.802,copper,.526],[18.41,5.891,moss,.711],[18.738,6.469,alabaster,.659],[18.669,6.88,gilt,.371],[16.08,7.274,cream,.383],[15.77,10.284,copper,.879],[16.124,10.968,cream,.721],[13.55,11.707,copper,.748],[13.181,12.392,gold,.414],[13.238,18.671,moss,.717],[14.26,19.274,alabaster,.683],[14.31,19.767,gilt,.493],[14.818,20.38,moss,.792],[13.074,21.177,iron,.914],[12.661,21.965,gold,.779]]){
  b.cyl(c,0,y,0,r,r,d,132)
  b.ring(gilt,r,y+.45*d,.066,114,5)
 }
 wheel(40,(a,i)=>{
  const c=windowColors[i%8]
  b.at(18.244,3.741,a,()=>{
   b.box(i%2===0?moss:cream,0,0,0,.441,4.31,.641)
   b.box(gold,0,1.977,0,.906,.233,.991)
  })
  l.at(18.234,3.976,a+pi/40,()=>l.box(c,0,0,0,1.472,2.206,.421))
 })
 wheel(24,(a,i)=>{
  b.at(12.524,15.061,a,()=>{
   b.cyl(alabaster,0,.328,0,.257,.384,6.671,11)
   for(let j=0;j<2;j++)b.cyl(gilt,0,2.978-j*5.487,0,.512,.511,.523,10)
   b.box(amber,0,3.47,.123,.801,.621,.711)
  })
  b.at(12.361,15.341,a+pi/24,()=>{
   b.box(ink,0,-.284,0,2.546,4.288,.453)
   disk(b,ink,0,1.848,0,1.272,.462,23)
   b.tor(gilt,0,1.848,.22,1.273,.099,true,22)
   b.box(iron,0,0,.393,.142,5.707,.196)
   b.box(iron,0,1.847,.395,2.444,.192,.186)
  })
  l.at(12.626,15.341,a+pi/24,()=>{
   l.box(windowColors[(i+1)%6],0,-.182,0,2.163,4.052,.086);disk(l,0xffa946,0,1.849,0,1.083,.085,21)
  })
  l.at(14.96,8.833,a,()=>l.box(i%3?0xffd69c:0x6ee9ff,0,0,0,2.441,1.686,.305))
  b.at(15.113,8.828,a,()=>{
   for(let s of [-1,1])b.box(cream,s*1.556,0,0,.509,3.98,.583)
   b.box(copper,0,0,.071,.141,2.241,.199)
  })
 })
 wheel(12,(a,i)=>{
  if(i===0)return
  const off=(i%2===0),h=off?10.149:6.12,r=off?1.598:1.11
  b.at(16.86,7.064,a,()=>{
   b.cyl(blue,0,h*.5,0,r,r,h,14)
   for(let k=0;k<3;k++)b.cyl(k===1?gilt:cream,0,h*(.11+k*.414),0,r*1.107,r*1.128,.421,16)
   peak(b,off?0x166571:0xad4536,0,h,0,r*1.211,off?5.436:3.66,off?2:1,20)
  })
  l.at(16.86,7.064+h*.71,a,()=>{wheel(8,q=>l.at(r,0,q,()=>l.box(0xffb145,0,0,0,r*.422,h*.227,.123)))})
 })
 wheel(4,(a,i)=>{
  b.at(12.557,15.874,a,()=>{
   disk(b,iron,0,0,0,3.829,1.916,59);b.tor(gold,0,0,.842,3.878,.094,true,68)
   for(const s of [-1,1]){
    b.cyl(gilt,s*3.717,-.03,-.065,.213,.251,8.523,18)
    b.ball(amber,s*3.717,4.268,-.065,.387,.411,.387)
   }
   b.box(alabaster,0,-3.779,.553,8.203,.533,1.11)
  })
 })
 const clocks=mapEach(small?1:4,j=>clock(g,13.841*S(j*pi/2),15.874,13.841*C(j*pi/2),3.152,j*pi/2,true))
 finish(b,g,{roughness:.527,metalness:.16},'六角星の時計台')
 return t=>clocks.forEach(c=>c.set(clockSec(t)))
}
export function observatory(g,small=false){
 const l=new Yard(),clockTick=hull(g,l,small)
 const cage=group(g,0,crownY,0)
 const r=12.27,petals=[]
 const arms=14
 const roof=group(cage,0,-1.91,0)
 built(cage,b=>{
  b.cyl(iron,0,-2.406,0,12.253,12.441,.821,92)
  b.ring(gold,12.271,-2.1,.366,98)
  b.ring(amber,12.508,-1.986,.159,98)
  b.cyl(0x08416d,0,-1.503,0,7.871,11.634,1.28,60)
  b.cyl(ink,0,.61,0,4.441,7.861,2.989,53)
  b.ring(gold,4.911,1.402,.183,57)
  b.cyl(blue,0,2.708,0,2.129,3.345,1.716,39)
  wheel(36,a=>b.at(10.683,-1.387,a,()=>b.cyl(gold,0,.223,0,.077,.092,1.68,7)))
  b.ring(gold,10.683,-.417,.082,97)
 },brass)
 wheel(arms,(a,i)=>{
  const h=group(roof,S(a)*r,0,C(a)*r);h.rotation.y=a
  const grip=group(h)
  const U=pi/arms-.001
  function dome(a,k,pad=0){
   const y=k*pi*.5
   return [S(a)*(r+pad)*C(y),(14.471+pad)*S(y),C(a)*(r+pad)*C(y)-r]
  }
  built(grip,b=>{
   const c=[0x16687b,0x194675,0x155b71,0x175181][i%4]
   for(let j=0;j<2;j++)b.sheet(j?(i%2?0x187185:0x114477):c,8,14,(s,k)=>dome((s*2-1)*U,k*(j?.63:.371)+(j?0:.63)))
   for(const s of [-1,1])b.path(gilt,mapEach(23,j=>dome(s*U,j/22,.064)),.125,26,6)
   b.path(gold,mapEach(23,j=>dome(0,j/22,.048)),.059,26,5)
   for(let j=1;j<=6;j++){
    const u=j/7.21
    b.path(j===1||j===6?amber:bronze,mapEach(9,k=>dome((k/4-1)*U,u,.061)),j%2?.088:.068,9,6)
   }
   b.path(gold,mapEach(11,k=>dome((k/5-1)*U,.038,.026)),.237,11,6)
   const p=dome(0,.277,.099)
   b.in(...p,0,()=>{disk(b,copper,0,0,0,1.036,.273,22);disk(b,0x183669,0,0,.156,.839,.082,25);star(b,gold,0,0,.229,.686,.458,5,.211);disk(b,blue,0,0,-.193,.859,.127,25);star(b,gold,0,0,-.283,.75,.411,5,-.188)},i%2?.47:0,-.392)
   b.ball(gold,0,14.468,-r,.179,.321,.171,9)
  },{roughness:.376,metalness:.221})
  const litline=built(grip,b=>{
   b.path(0xffcb57,mapEach(17,j=>dome(U-.005,j/16,.178)),.047,17,5)
   for(let k=1;k<10;k++)b.ball(k%3?0xffd279:0x75eaff,...dome(0,.091*k,.102),.097,.109,.092,7)
  },lit(1.5))
  petals.push([grip,litline,i])
 })
 // The giant lens rests inside a hinged flower. Only after the petals have cleared
 // its axis can it extend and tilt down toward the city.
 const scope=spyglass(g)
 scope.alidade.position.set(0,30.347,0);scope.alidade.scale.setScalar(4.509)
 const stands=[]
 const orb=group(cage,0,1.631,0)
 for(let i=0;i<3;i++){
  const r=20.5+1.18*i,axle=group(orb),wheelbody=group(axle),side=i===0?0xffb84b:i===1?0x19d8df:0xff8162
  built(wheelbody,b=>{
   b.tor(i===2?gilt:amber,0,0,0,r,.206,true,178,8)
   b.tor(i===0?amber:copper,0,0,0,r+.47,.075,true,188,7)
   wheel(60,(a,j)=>{
    const y=j%5===0?.931:.427
    b.rod(gold,[S(a)*(r-.059),C(a)*(r-.059),0],[S(a)*(r+y),C(a)*(r+y),0],j%5===0?.11:.056,6)
    if(j%10===0)b.ball(i===1?moss:bronze,S(a)*r,C(a)*r,0,.533,.531,.533,12)
   })
  },brass)
  const planet=group(wheelbody,0,r,0,i===0?1.191:i===1?.887:.753)
  built(planet,b=>{
   b.ball(i===1?sea:i===0?0xb44337:0x3151ad,0,0,0,1.318,1.318,1.318,36)
   for(let j of [-1,1])b.ring(gold,1.318,.149*j,.061,41)
   b.in(0,0,0,0,()=>{b.ring(gold,2.032,0,.164,54);b.ring(amber,2.53,0,.072,54)},.343,.259)
  },brass)
  const track=built(wheelbody,b=>{
   b.tor(side,0,0,.141,r,.079,true,181,6)
   wheel(12,a=>b.ball(side,S(a)*r,C(a)*r,.299,.264,.264,.264,9))
  },lit(1.34))
  const top=halo(planet,[0,.491,1.127],6.551,side,.417)
  stands.push({axle,wheelbody,track,top,planet})
 }
 const waves=finish(l,g,lit(1.1))
 built(cage,b=>{
  wheel(4,a=>b.at(22.375,-15.64,a+pi/4,()=>{
   b.cyl(0x295077,0,.02,0,.479,1.193,17.718,13)
   for(let q=0;q<5;q++)b.cyl(q%2?bronze:gold,0,-6.73+q*3.868,0,1.221-.103*q,1.251-.103*q,.619,15)
   b.cyl(iron,0,11.712,0,.273,.934,6.219,16)
   b.ball(gold,0,14.792,0,.723,.769,.711,12)
  }))
  b.ring(gold,22.375,-.91,.201,178)
  wheel(32,a=>b.at(22.375,-.917,a,()=>{b.ball(gilt,0,0,0,.239,.447,.272,8)}))
 },brass)
 const rim=built(cage,b=>{
  b.ring(0xffb95a,22.375,-.903,.148,152)
  wheel(32,a=>b.at(22.375,-.917,a,()=>b.ball(0xffd58c,0,0,0,.263,.272,.293,8)))
 },lit(1.86))
 return (t,n,shine=0)=>{
  clockTick(t);waves.material.color.setScalar(.375+n*2.832+shine*1.638)
  const open=ramp(73.71,76.763,t)
  for(const [arm,ray,i]of petals){
   const m=ramp(0,1,open+.111*S(pi*open)*C(i*pi/7))
   arm.rotation.x=m*2.419
   ray.material.color.setScalar(.244+n*1.612+6.143*pulse(m-.418,.216)+3*shine)
  }
  scope.aim(-.719+.044*S(t*.741)+.891*ramp(81.65,84.96,t),1.559-.996*ramp(74.683,76.66,t)-.949*ramp(81.61,84.937,t)+.641*ramp(114,126,t),ramp(75.131,77.221,t))
  stands.forEach(({axle,wheelbody,track,planet,top},i)=>{
   axle.rotation.set([.481,1.103,1.349][i]+.059*S(t*.231),[.173,-.287,.441][i]+.013*(i?1:-1)*t,[.213,-.315,-.582][i]+.133*S(t*.156),'YZX')
   wheelbody.rotation.z=i*2.516+t*(i===0?.134:i===1?-.161:.213)
   planet.rotation.x=.361*t
   track.material.color.setScalar(.286+2.228*n+2.489*shine)
   top.material.opacity=.095+n*.561+.291*shine
  })
  rim.material.color.setScalar(.482+n+4.5*shine)
 }
}

