// The roofs mirror local trades. A support is bolted behind each awning, above
// the street deck. Motions are local pivots, never a translation along the deck.
import * as T from 'three'
import {Yard} from '../../footfall/studio/dockyard.mjs'
const {PI,sin,cos}=Math,milk=0xfff6dc,ink=0x153848,leaf=0x64a52d,wood=0x98502a,sun=0xf9af26,red=0xea5058,blue=0x0c857c
const light=0xffe373,haze=0xb0ece7,black=0x142843
const lamp=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide})
const kiln=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.78,metalness:.066})
export function weatherHouse(parent,info,side){
 const k=info.kind??10,color=parseInt(info.accent.slice(1),16),town=info.t
 const flag=tint(town),root=new T.Group()
 root.position.set(0,2.817,.397)
 root.name=info.tradition+'・軒上'
 parent.add(root)
 const stand=new Yard(),fixed=new Yard(),bob=new Yard(),spark=new Yard()
 function pin(x,y,z,a,b,d=.023){stand.rod(a,[x,0,z],[x,y,z],d,b||9)}
 function flower(x,y,z,c,r=1){
  stand.rod(leaf,[x-.04,0,z],[x,y,z],.03,9)
  stand.ball(leaf,x-.107,y*.47,z,.128,.063,.051,9)
  for(let i=0;i<5;i++){
   let a=PI*2*i/5
   stand.ball(c,x+cos(a)*r*.123,y+sin(a)*r*.123,z,.098*r,.097*r,.049*r,10)
  }
  fixed.ball(sun,x,y,z+.028,.091*r,.084*r,.067*r)
 }
 // Each band includes the two colours of the island group and a district stitch.
 stand.box(ink,0,-.026,-.014,3.161,.148,.362)
 stand.box(flag,0,.042,0,3.044,.071,.391)
 for(let j=-6;j<=6;j++){
  const p=(Math.abs(j)+town*5+Number(j<0))%4
  const c=j&&((town>>(Math.abs(j)-1+(j<0?4:0)))&1)?color:milk
  stand.box(c,j*.227,.012,.197,.128,.061,.025,0,[0,0,.469,-.469][p])
 }
 let center=[0,.527,.083],axis='z',angle=0,hz=.798,arc=0,lit=false
 if(k===0){
  stand.cyl(milk,0,.333,0,.101,.199,.578,11)
  stand.cyl(ink,0,.661,0,.008,.157,.16,10)
  center=[0,.579,.239]
  stand.rod(wood,[0,.579,0],center,.044)
  for(let i=0;i<4;i++)bob.in(0,0,0,0,()=>{
   bob.box(wood,0,.245,0,.042,.48,.038)
   bob.box(i%2?color:sun,.073,.302,.009,.133,.335,.064,0,.015,.036)
   bob.box(milk,.076,.403,.046,.139,.049,.022)
  },i*PI/2)
  bob.ball(red,0,0,.012,.074)
  for(let i of [-1,1])flower(i*1.057,.312,0,light,.668)
  hz=.779+town%5*.057
 }else if(k===1){
  for(let i of [-1,1])stand.rod(ink,[i*.35,.03,0],[0,.51,0],.033)
  stand.ball(ink,0,.503,0,.079)
  bob.cyl(color,0,0,0,.154,.111,.766,18)
  bob.cyl(ink,0,.327,0,.177,.185,.13,19)
  bob.cyl(haze,0,.395,0,.123,.128,.036,18)
  bob.cyl(sun,0,-.352,0,.128,.12,.084,18)
  stand.rod(wood,[0,.521,0],center,.048)
  for(let j=0;j<7;j++){
   let x=j*.128+.482,y=.317+.159*cos(7*x)
   pin(x,y,0,ink,6,.008);fixed.ball(j%2?sun:milk,x,y,0,j%2?.038:.051)
  }
  angle=1.007;arc=.32;hz=.582
 }else if(k===2){
  for(let i of [-1,1]){
   pin(i*.855,.586,0,wood,9,.063)
   stand.ball(leaf,i*.855,.549,0,.358,.33,.243,13)
   for(let j=-1;j<=1;j++){
    const x=i*.855+.21*j,y=.54+.14*cos(j*3.18)
    stand.ball(light,x,y,.217,.103,.112,.124,12)
    stand.rod(wood,[x,y+.076,.21],[x+.026,y+.17,.222],.011)
   }
  }
  stand.box(wood,0,.179,0,.755,.279,.359);stand.box(sun,0,.257,.177,.808,.06,.037)
  center=[.057,.242,.014]
  bob.rod(wood,[0,0,0],[0,.319,0],.024);bob.ball(leaf,.079,.331,0,.106,.046,.053)
  bob.ball(sun,0,.15,0,.157,.168,.142)
  arc=.179;hz=1.66
 }else if(k===3){
  stand.cyl(milk,0,.324,0,.179,.263,.608,18)
  for(let i=0;i<2;i++)stand.cyl(red,0,.196+i*.235,0,.24-.031*i,.26-.034*i,.117,18)
  stand.cyl(ink,0,.619,0,.267,.267,.091,20)
  stand.cyl(ink,0,.934,0,.016,.263,.221,18)
  for(let i of [-1,1]){
   for(let j of [-1,1])pin(i*.138,.855,j*.116,ink,7,.017)
   const x=.825*i
   stand.rod(ink,[x-.166,0,0],[x,.208,0],.036)
   stand.tor(milk,x,.241,0,.167,.059,true,18)
   for(let j=0;j<4;j++)stand.in(x,.241,0,0,()=>stand.box(red,0,.163,0,.084,.133,.133),PI*j*.5)
  }
  center=[0,.748,0];axis='y';fixed.ball(light,0,.746,0,.142,.128,.149)
  spark.ball(0xfffbc4,0,0,.143,.086,.111,.052,12);lit=true;hz=.967
 }else if(k===4){
  for(let i of [-2,-1,1,2])flower(.552*i,.729-Math.abs(i)*.161,.021,[milk,sun,0xff6881,red,color][i+2],1.18-.202*Math.abs(i))
  stand.tor(blue,0,.467,0,.408,.023,true,27)
  pin(0,.497,0,wood,10,.042)
  center=[0,.459,.035]
  for(let i=0;i<7;i++)bob.in(0,0,0,0,()=>{bob.ball(i%2?milk:color,0,.216,.041,.089,.169,.061)},i*PI/3.5)
  spark.ball(sun,0,0,.074,.132,.131,.105);hz=.463
 }else if(k===5){
  for(let i of [-1,1])pin(i*1.255,.723,0,wood)
  for(let i=0;i<5;i++)stand.box(blue,0,.211+i*.111,0,2.581,.016,.017)
  center=[0,.437,.078]
  for(let i=-2;i<=2;i++){
   const x=i*.411,y=.098*sin(i*3.84)-.027
   bob.ball(i%2?red:ink,x,y,.017,.124,.084,.043,12)
   bob.box(ink,x+.091,y+.177,.023,.038,.352,.041)
   bob.box(i%2?flag:sun,x+.15,y+.322,.022,.15,.077,.037,0,-.37)
  }
  arc=.065;hz=2.32
 }else if(k===6){
  let j=-4
  for(;j<=4;j++)if(Math.abs(j)>=2){
   const h=.484+.136*sin(9.054*j+town)
   stand.box([sun,flag,blue][Math.abs(j)%3],j*.251,h*.5+.069,0,.216,h,.345)
   stand.box(milk,j*.251,.173,.172,.161,.066,.024)
  }
  pin(0,.397,0,wood,8,.051);center=[0,.418,.06]
  for(let s of [-1,1])bob.in(0,0,0,0,()=>{bob.box(red,.189*s,.105,0,.388,.084,.356);bob.box(milk,.181*s,.159,0,.351,.086,.328)},s*.406)
  arc=.092;hz=1.133
 }else if(k===7){
  stand.box(ink,0,.145,0,2.946,.119,.123)
  for(let i of [-1,1])pin(i*1.161,.186,0,ink)
  center=[0,.212,0]
  bob.box(color,0,.153,0,1.07,.253,.256);bob.box(milk,-.274,.362,0,.436,.223,.226)
  bob.box(ink,-.273,.333,.127,.251,.136,.029)
  bob.cyl(ink,.288,.316,0,.077,.058,.194,10)
  bob.box(ink,-.274,.487,0,.487,.05,.261)
  for(let j=-1;j<=1;j++){bob.ball(ink,j*.349,.065,.127,.087,.086,.044,11);bob.ball(sun,j*.349,.065,.158,.042,.042,.026)}
  axis='xwalk';arc=.872;hz=.791
 }else if(k===8){
  for(let i=-2;i<=2;i++){
   const x=i*.316,h=.718-.174*Math.abs(i)
   const b=Math.abs(i)===1?fixed:stand
   b.cyl(i%2?haze:color,x,h*.5+.077,0,.124,.15,h,6)
   b.cyl(milk,x,h+.155,0,0,.131,.184,6)
  }
  center=[0,.38,0];spark.ball(light,0,.254,.119,.048);lit=true;axis='y';hz=1.48
 }else{
  center=[0,.007,0]
  for(let i of [-1,1]){stand.rod(blue,[i*.938,.04,0],[i*.938,.237,0],.034);stand.tor(i===1?red:milk,i*.938,.264,0,.156,.053,true,23)}
  bob.cyl(ink,0,.151,0,.542,.336,.21,12,0,0,0)
  bob.box(wood,0,.509,0,.049,.851,.042)
  for(let i of [-1,1])bob.sheet(i>0?flag:milk,9,4,(u,v)=>[i*(.03+.431*u),.261+(1-u)*v*(i>0?.464:.568),.073*sin(v*PI)])
  bob.box(red,.091,.86,0,.18,.075,.039)
  arc=.092;hz=1.864
 }
 const fixedM=stand.mesh(kiln,'梁と柱');root.add(fixedM)
 if(fixed.xyz.length)root.add(fixed.mesh(lamp,'夕方の灯り'))
 const rotor=new T.Group();rotor.position.set(...center)
 if(bob.xyz.length)rotor.add(bob.mesh(kiln,'風にあたる飾り'))
 if(spark.xyz.length)rotor.add(spark.mesh(lamp,'灯の向き'))
 root.add(rotor)
 return {root,k,center,tick(t,reduced){
  const p=t*hz+(town%7)*.341
  if(axis==='xwalk'){rotor.position.x=reduced?0:Math.sin(p)*arc;return}
  rotor.rotation[axis]=angle+(reduced?0:arc?arc*sin(p):p)
 }}
}
const tint=t=>[0x307071,0xce4059,0xee8f28,0xd34f2b,0x395c97,0x8563ab,0x30ad99,0xafd154,0x2f87b8,0xec6962,0x7465b0][Math.floor((t+9)/10)%11]

