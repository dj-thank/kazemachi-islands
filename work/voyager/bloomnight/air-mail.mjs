// The floating post office is a real rig, measured in the station frame.
// The cabin, chimes and tracing camera all follow the same bank and pitch.
import {T,Yard,grp,V,draw,mat,glow,tint,S,C,PI,tau,pose,texture,board,halos,rng,free} from './primitives.mjs'
import {topicFor,code,clamp,mix,wave} from './route.mjs'
import {postalDeck} from './periko.mjs'
import {figurehead} from './figurehead.mjs'
const {atan2,asin,hypot,abs,max,min,pow}=Math
const gold=0xffc45a,amber=0xc07426,light=0xffe489,white=0xfff2cb,onyx=0x0b2336,vermilion=0xbe4531,brown=0x7c3932
// Dominant lacquer, dorsal shade, silk, scale inlay, pennant.
const families=[
 [0xff7930,0xb73d22,0xffc04f,0xffdf86,0x008477],
 [0x3859a7,0x352868,0x7661dd,0xc7e5ff,0xefd38b],
 [0xff9a34,0xb22e2c,0xf89452,0xffdc81,0x449274],
 [0x158ea5,0x134b7e,0x2bc1c2,0x7dffec,0xf88458],
 [0xff7473,0xdf3b52,0xffb998,0xffe7ab,0x28767b],
 [0x8f5cc9,0x4c3178,0xe788d5,0xffdda9,0x2fc7c8],
 [0x319e81,0x135067,0x7ad4aa,0xffd465,0xb84f44],
 [0xf45839,0x8f2343,0xff9b52,0xffe595,0x356b89],
 [0x23bfae,0x07558d,0x53d1ff,0xeeedff,0xea8478],
 [0xeda63d,0xb9512f,0xffc966,0xffedb8,0xc45435]
]
export const livery=n=>families[n]
export const districtVessels=[
 ['麦こがね','Harvest Gold'],['星読み','Stargazer'],['梨のしずく','Pear Drop'],['みおつくし','Tidefinder'],['花明かり','Petal Light'],
 ['夜想曲','Nocturne'],['しおり','Bookmark'],['銀河急行','Comet Express'],['瑠璃の波','Lapis Wave'],['帆風','Fair Wind']
]
const stroke=(a,n,fn)=>Array.from({length:n+1},(_,j)=>fn(a+j/n))
function at(z,ang,scale=1){
 const x=clamp((z+4.5)/9),w=Math.sqrt(max(0,1-(2*x-1)**2)),s=.136+.895*w
 // The tail narrows into a bustle while the forward buoyancy chamber
 // remains full under the chin.
 const section=(.475+.554*wave(-4.5,1.5,z))*s*scale
 return [2.158*section*S(ang),.119+.16*C(z*.593)+2.417*section*C(ang),z]
}
function body(g,dye,details){
 const {kind}=details
 const [sun,ink,silk,ice,flag]=dye
 const b=new Yard(),l=new Yard(),r=rng(661+kind),trim=new Yard()
 const pal=[sun,sun,sun,sun,sun,sun,sun,silk,silk,silk,white,white,white,white,white,silk,silk,silk,sun,sun,sun,sun,sun,sun]
 const globe=(u,v,s=1)=>at(9*u-4.5,(v-.5)*tau,s)
 for(let j=0;j<24;j++){
   const c=pal[(j+12)%24]
   b.sheet(c,43,3,(u,v)=>globe(u,(j+v)/24))
   if(j%3===0)b.path(j%2?gold:ice,stroke(0,26,u=>globe(u,j/24,1.004)),.016,28,4)
 }
 // overlapping scallops are individually cut out of the skin.
 for(let j=0;j<9;j++){
  const z=1.392-.601*j
  const divisions=21
  for(let i=-6;i<=6;i++){
   const ang=(i+(j%2)*.5)*tau/divisions
   const warp=(u,v)=>at(z+.246-.676*v*Math.sqrt(max(.001,1-((u-.5)*2)**2)),ang+(u-.5)*.356,1.005+.015*v)
   const color=r()>.84?silk:r()>.51?sun:new T.Color(sun).lerp(new T.Color(ink),.29).getHex()
   b.sheet(color,7,2,warp)
   l.path((i+3*j)%4?ice:gold,stroke(0,8,u=>warp(u,1)),.0162,6,4)
   if((i+2*j)%3===0){
    const p=at(z-.191,ang,1.038)
    l.ball(white,...p,.041,.04,.04,5)
   }
  }
 }
 // Lacquer panels and a light line on the cheeks.
 for(const sign of [-1,1]){
  b.sheet(ink,18,8,(u,v)=>at(1.397+1.87*u,sign*(1.13+.327*u+(.117+.621*S(PI*u))*v),1.007))
  for(let i=0;i<3;i++)l.path(i===1?ice:gold,stroke(0,15,u=>at(1.608+1.27*u+.17*i,sign*(1.416+.48*u+.113*i),1.017)),.026,15,5)
  const head=grp(g,sign*1.653,.643,2.84)
  head.rotation.order='YXZ';head.rotation.y=sign*.972;head.rotation.x=-.19
  const q=new Yard(),a=new Yard()
  q.ball(ink,0,0,-.209,.733,.766,.391,20)
  q.ball(white,0,0,-.031,.568,.603,.302,18)
  q.ball(onyx,0,.014,.088,.439,.491,.264,16)
  q.ball(0x17202b,0,.026,.155,.33,.377,.225,14)
  q.tor(gold,0,0,-.012,.615,.066,true,39,7)
  a.tor(ice,0,0,.113,.506,.026,true,38,5)
  a.ball(0xffffea,sign*.128,.14,.351,.137,.14,.049,10)
  a.ball(0xffd775,-sign*.136,-.206,.334,.055,.066,.038,8)
  a.path(ice,stroke(0,17,u=>[.768*C(.36+2.25*u),.804*S(.36+2.25*u),-.196]),.045,19,5)
  draw(head,q);draw(head,a,glow())
  b.ball(ink,.441*sign,.123,4.332,.121,.074,.112,9)
  l.ball(0xffce8a,.44*sign,.136,4.385,.061,.054,.074,7)
  const whisker=[[sign*.69,-.54,4.066],[sign*1.13,-.508,4.516],[sign*1.835,-.363,4.581],[sign*2.271,-.237,4.004],[sign*2.469,-.569,3.643],[sign*2.363,-.782,3.519]]
  b.path(gold,whisker,.055,29,6);l.ball(ice,...whisker.at(-1),.083,.083,.083,8)
  b.path(ink,stroke(0,12,u=>at(1.356+.55*S(u*PI),sign*(.411+1.98*u),1.032)),.123,21,6)
  l.path(ice,stroke(0,12,u=>at(1.369+.55*S(u*PI),sign*(.411+1.98*u),1.078)),.043,21,6)
 }
 // A tiny, smiling mouth, giving it a very different profile from an aircraft.
 b.ball(sun,0,-.122,4.405,.49,.398,.166,17)
 b.path(ink,stroke(0,23,u=>[(u-.5)*1.738,-.49+.143*C(u*tau),4.534-.419*(u*2-1)**2]),.078,27,7)
 b.path(white,stroke(0,21,u=>[(u-.5)*1.394,-.598+.113*C(u*tau),4.49-.332*(u*2-1)**2]),.07,24,6)
 for(let v of [-3.81,-.267,1.54]){
   let c=stroke(0,46,a=>at(v,a*tau,1.034))
   b.path(ink,c,.087,45,7)
   l.path(gold,stroke(0,46,a=>at(v-.078,a*tau,1.049)),.042,45,6)
   if(v> -3)for(let i=0;i<19;i++){let p=at(v,i*tau/19,1.087);l.ball(ice,...p,.056,.056,.056,6)}
 }
 // The narrow saddle under the local emblem.
 b.cyl(ink,0,2.284,.303,.751,.974,.265,18)
 b.cyl(amber,0,2.438,.303,.771,.777,.115,18)
 l.tor(ice,0,2.447,.303,.761,.037,false,31,5)
 draw(g,b);draw(g,l,glow())
}
function fins(g,dye,details){
 const [sun,ink,silk,ice,flag]=dye,b=new Yard(),l=new Yard(),part=grp(g,0,.154,-3.891)
 const kind=details.kind
 const shape=(side,plane,high)=>{const v0=high?1:-1
  return (u,v)=>{
    const r=pow(u,.783),z=-(u*(4.1+1.7*(1-v)+.49*S(v*PI*3.72)))-.24
    return [side*(.024+r*(.316+1.46*v)+.244*S(PI*u)*S(PI*v)),v0*(.09+.22*S(PI*u)+r*(.161+2.441*(1-v)))+S(u*6+v*.54)*.159*r,z]
  }
 }
 for(let i of [-1,1])for(let up of [true,false]){
  const sample=shape(i,0,up)
  for(let j=0;j<5;j++)b.sheet(j%2?silk:sun,19,4,(u,v)=>sample(u,(j+v)/5))
  for(let j=0;j<=5;j++)l.path(j%3?ice:gold,stroke(0,20,u=>sample(u,j/5)),j===0?.041:.018,20,5)
  b.path(ink,stroke(0,25,v=>sample(1,v)),.042,28,5)
  b.path(gold,stroke(0,26,v=>sample(.92,v)),.054,28,6)
  for(let j=0;j<8;j++)l.ball(white,...sample(.82,(j+.5)/8),.064,.068,.066,5)
 }
 draw(part,b);draw(part,l,glow())
 const fan=grp(g,0,1.66,-.846),spines=new Yard(),shine=new Yard()
 const crest=(u,v)=>{
  const z=1.22-v*3.584-u*.75,edge=at(z-.846,0)[1]-1.876
  return [-.046+.087*C(v*6+u*1.533),mix(edge,1.29+1.001*S(PI*v)-.47*v,u),z]
 }
 for(let j=0;j<7;j++)spines.sheet(j%2?ink:sun,4,5,(u,v)=>crest(u,(v+j)/7))
 for(let j=0;j<=7;j++)spines.path(gold,stroke(0,7,u=>crest(u,j/7)),.034,7,4)
 shine.path(ice,stroke(0,24,v=>crest(1,v)),.051,25,6)
 draw(fan,spines);draw(fan,shine,glow())
 const wings=[]
 for(let side of [-1,1]){
  const fin=grp(g,1.712*side,-.389,1.13),p=new Yard(),sunlit=new Yard()
  const wing=(u,v)=>[side*(.015+u*(3.16+1.165*S(v*2.27))+.087*S(v*11)*u),.094+1.293*u*u+.18*C(v*5.21)*u-.39*v,-u*1.48-.28*S(PI*u)-v*(.29+u*3.29)]
  for(let i=0;i<8;i++)p.sheet([sun,silk,sun,silk,ink,sun,silk,sun][i],14,4,(u,v)=>wing(u,(i+v)/8))
  for(let i=0;i<=8;i++)sunlit.path(ice,stroke(0,15,u=>wing(u,i/8)),.023,16,5)
  p.path(gold,stroke(0,24,v=>wing(1,v)),.049,25,5);sunlit.path(ice,stroke(0,24,v=>wing(.936,v)),.031,25,5)
  draw(fin,p);draw(fin,sunlit,glow());wings.push([fin,side])
 }
 return (t,play)=>{
   part.rotation.y=.324*S(1.668*t)+.111*C(2.531*t)
   part.rotation.x=.118*C(1.571*t)
   fan.rotation.z=.163*S(2.08*t)
   for(let [f,s]of wings){f.rotation.z=s*(-.214+.244*S(2.36*t+.122*s)+play*.482);f.rotation.y=s*(.11+.091*C(t*2.3))}
 }
}


function saloon(parent,dye,town){
 const [base,dark,shade,trim,flag]=dye,g=grp(parent,0,-4.029,.24)
 const b=new Yard(),l=new Yard(),stars=[],props=[]
 // Tether points are buried in the ribs. The basket floats on two pairs
 // of spars with a clear open forward rail for the passenger.
 for(let sign of [-1,1]){
  b.box(onyx,.89*sign,-.066,0,.108,.101,4.16)
  b.path(brown,[[0,-.02,-2.6],[sign*.814,-.06,-1.95],[sign*.898,-.16,.53],[sign*.786,-.06,1.85],[0,.11,2.674]],.184,23,8)
  b.path(gold,[[0,.103,-2.52],[sign*.875,.114,-1.98],[sign*.953,.117,.41],[sign*.841,.111,1.91],[0,.236,2.61]],.058,25,5)
  for(let i=-3;i<=3;i++){
    let w=i*.564
    b.cyl(amber,sign*.875,.439,w,.034,.043,.629,7)
    b.ball(brassColor(sign),sign*.875,.531,w,.063,.062,.069,7)
    l.ball(i%2?trim:light,sign*.911,-.117,w,.093,.092,.092,7)
    stars.push([sign*.946,-.153,w,0xffd989,.72])
  }
  b.rod(amber,[sign*.884,.714,-1.83],[sign*.884,.714,1.91],.063,8)
  b.rod(amber,[sign*.884,.711,1.89],[0,.794,2.461],.058,7)
  for(let j of [-1,1]){
    let to=j<0?-1.163:1.298
    b.cyl(brown,.911*sign,1.307,1.553*j,.073,.095,2.647,8)
    b.cyl(gold,.911*sign,1.46,1.553*j,.108,.108,.186,8)
    b.cyl(onyx,.911*sign,2.25,1.553*j,.132,.103,.219,8)
    b.rod(brown,[.91*sign,.182,1.553*j],[1.75*sign,3.128,to],.049,7)
    b.rod(amber,[.91*sign,.24,1.553*j],[1.534*sign,2.984,to],.022,6)
    l.cyl(light,.912*sign,1.955,1.557*j,.104,.113,.394,10)
    stars.push([sign*.941,1.961,j*1.55,trim,1.6])
  }
  // A second post-office insignia embossed in the headlamp housing.
  b.cyl(flag,1.136*sign,.138,-1.52,.249,.376,.728,12,0,PI*.5)
  b.rod(brassColor(sign),[.91*sign,.325,-1.73],[1.534*sign,.126,-1.926],.086)
  const shaft=grp(g,1.485*sign,.132,-1.971)
  const imp=new Yard()
  for(let i=0;i<4;i++)imp.in(0,0,0,0,()=>{
    imp.ball(gold,0,.354,0,.11,.404,.047,9)
    imp.ball(0x8a3136,0,.488,0,.09,.177,.06,7)
  },i*PI/2)
  imp.ball(onyx,0,0,0,.166,.173,.186,11)
  draw(shaft,imp);props.push([shaft,sign])
 }
 b.box(0xb56245,0,-.08,0,1.66,.18,4.19)
 for(let j=0;j<17;j++){
  let z=j*.25-2;b.box(j%2?0xe0a561:0xcf7c47,0,.031,z,1.686,.069,.242)
 }
 b.box(onyx,0,-.406,0,1.284,.242,3.604)
 b.box(flag,0,-.355,.1,1.509,.295,3.961)
 b.box(gold,0,-.529,-.06,1.263,.062,3.321)
 b.box(brown,0,.353,-1.83,1.645,.629,.357)
 b.box(0xf7cc78,0,.705,-1.807,1.766,.124,.455)
 b.cyl(onyx,0,.421,2.4,.091,.113,.857,10)
 b.ball(gold,0,.871,2.397,.119,.114,.119,10)
 const sailors=postalDeck(g,dye,town)
 b.ball(0x71412c,0,-.281,-2.152,.73,.321,.468,13)
 l.ball(0xffe7b3,0,-.161,2.631,.186,.184,.172,11)
 draw(g,b);draw(g,l,glow());halos(g,stars,.39)
 return (t,answer)=>{sailors(t,answer);for(const [o,s]of props)o.rotation.z=s*(t*10.43+answer*.53)}
}
function brassColor(side){return side===1?0xd79549:0xe7a65e}
export function* rigWindship(parent,town){
 const kind=topicFor(town),palette=livery(kind),vessel=grp(parent),rig=grp(vessel)
 vessel.name='金魚の渡り舟・'+districtVessels[kind][0]
 body(rig,palette,{kind,town});yield
 const swim=fins(rig,palette,{kind,town}),crest=figurehead(rig,kind,palette);yield
 const prop=saloon(rig,palette,town)
 tint(rig,.54)
 // Follow a closed course, with velocity tangents across the join.
 function animate(sec,answer=0){
  const a=sec*.117+1.024+town*.71
  const x=1.44+21.36*C(a),z=34.283+16.7*S(a),y=24.714+1.141*C(2*a-.125)+.314*S(1.382*sec)
  let heading=atan2(-21.36*S(a),16.7*C(a))
  vessel.position.set(x,y,z);vessel.rotation.y=heading
  rig.rotation.set(.047*S(a*2)+.021*C(1.47*sec),.018*C(sec*1.53),.076+.035*S(a*2.37)+answer*.012,'YXZ')
  swim(sec,answer);crest(sec,answer);prop(sec,answer)
  return {x,y,z,heading,a}
 }
 function view(sec,angle=0,pulse=0,inside=false,vertical=false){
  const {x,z,a}=animate(sec,pulse)
  vessel.updateWorldMatrix(true,true)
  if(inside&&C(angle)<0){
   const eye=rig.localToWorld(V(.014+.054*S(sec*.942),-3.105+.024*C(sec*1.614),vertical?1.78:1.48))
   const mark=rig.localToWorld(V(-.034,-3.124,-.59))
   return [eye.toArray(),mark.toArray(),vertical?72:49]
  }
  if(inside){
   // Seated at the tip of the bow, pitch down towards the lit shop roofs.
   const r=.36*S(sec*.148)+angle
   const eye=rig.localToWorld(V(0,-2.492,2.064))
   const target=rig.localToWorld(V(23*S(r),-9.61-2.831*S(a),23*C(r)))
   return [eye.toArray(),target.toArray(),vertical?73:77]
  }
  const glancing=.423*S(sec*.275),bearing=-.876+glancing+angle
  const R=vertical?25.4:17.62,up=3.394+1.45*S(.244*sec)
  let eye=vessel.localToWorld(V(S(bearing)*R,up,C(bearing)*R))
  const mark=vessel.localToWorld(V(0,-.59,-1.003))
  return [eye.toArray(),mark.toArray(),vertical?59:52]
 }
 return {animate,view,root:vessel,kind}
}
