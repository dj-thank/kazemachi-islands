import * as T from 'three'
import {Yard,swatch as c,ribbon,rng} from './dockyard.mjs'
import {square,front,drop,lines} from './settlements.mjs'
import {roof,display} from './homes.mjs'
import {displayGoods} from './stall-goods.mjs'
import {runner} from './street-life.mjs'
import {arc,soften} from './airchart.mjs'
const {sin,cos,abs,min,max,PI:pi,hypot,atan2}=Math
const ivory=0xfff8e9,pane=0x186486,tile=0xf2e3ce,terra=0xf56844,ink=0x14415b,brass=0xf3a830
function lamp(b,x,z){
 b.cyl(ink,x,1.7,z,.061,.1,3.4,8)
 b.cyl(c.teal,x,.215,z,.163,.22,.43,8)
 b.cyl(brass,x,3.135,z,.28,.11,.33,9)
 b.ball(0xfff4bb,x,3.6,z,.27,.4,.27,9)
 b.cyl(ink,x,4.029,z,.044,.344,.25,8)
}
function tree(b,x,z,k,s=1){
 b.in(x,0,z,0,()=>{
  b.cyl(c.milk,0,.237,0,.591,.51,.47,8)
  b.cyl(0x52ad78,0,.476,0,.546,.58,.122,8)
  b.cyl(0x905b41,0,1.16,0,.068,.106,1.38,6)
  b.ball(k%2?0x2cb57d:0x86c947,0,2.09,0,.802,1.138,.88,8)
  b.ball(k%2?0xa9d956:0xc2de4b,.132,2.476,.11,.67,.86,.71,8)
  for(let j=0;j<4;j++)b.ball(k%3?0xffb32e:0xff7586,.765*sin(j*1.72),1.946+j*.114,.775*cos(j*1.72),.14,.143,.14,6)
 },0,0,s)
}
function home(b,lights,paint,x,z,side,storeys,w,i,kind){
 // The facade faces its own public footpath. No floating skyline inserts.
 b.in(x,0,z,-side*pi/2,()=>{
  const h=3.22+storeys*2.6
  b.box(i%2?ivory:0xffeed9,0,h/2,0,w,h,4.62)
  b.box(paint,0,.16,0,w+.08,.32,4.7)
  b.box(c.milk,0,h+.06,0,w+.32,.22,4.98)
  roof(b,w,h,paint,i,kind)
  for(const u of [-1,1])b.box(ink,u*w*.46,1.56,2.325,.1,3.13,.12)
  for(let f=0;f<storeys;f++){
   const y=4.45+2.60*f
   b.box(paint,0,y-1.22,2.39,w+.018,.118,.277)
   for(let j=-1;j<=1;j++){
    const u=j*w*.278
    b.box(paint,u,y,2.335,1.235,1.625,.131)
    b.box(pane,u,y,2.415,1.057,1.435,.061)
    b.box(c.milk,u,y,2.464,.048,1.45,.039)
    b.box(c.milk,u,y+.26,2.461,1.085,.051,.045)
    if((f+i*2+j+9)%4!==0)lights.box(0xffcf62,x-side*2.451,y,z+side*u,.021,1.396,1.039)
   }
   if((i+f)%3!==2){
    b.box(ivory,0,y-.804,2.756,w-.82,.14,.946)
    for(const a of [-1,1])b.box(ink,0,y-.303+a*.212,3.156,w-.969,.054,.057)
    for(let j=-3;j<=3;j++)b.box(ink,j*(w-.99)/6,y-.545,3.158,.052,.71,.063)
    b.box(terra,.22,y-.599,2.827,1.65,.246,.39)
    for(let j=-1;j<=1;j++)b.ball(j?0x5ebd69:paint,.22+j*.54,y-.347,2.857,.315,.319,.31,6)
   }
  }
  for(const j of [-1,1]){
   const u=j*1.56
   b.box(ink,u,1.34,2.334,1.512,2.126,.074)
   b.box(0x55b0bd,u,1.34,2.391,1.33,1.951,.052)
   b.box(ivory,u,1.809,2.42,1.37,.054,.067)
   display(b,u,paint,kind,i+(j>0?1:0))
  }
  b.box(paint,0,1.176,2.381,1.295,2.35,.14)
  b.box(pane,0,1.539,2.46,.992,1.352,.066)
  b.ball(brass,.446,.748,2.519,.071,.071,.084,7)
  for(let j=-4;j<=4;j++){
   const u=w/9*j
   b.box(j%2?c.milk:paint,u,2.684,2.959,w/9+.006,.127,1.483,0,0,.272)
   b.box(j%2?c.milk:paint,u,2.346,3.663,w/9,.333,.086)
  }
 })
}
function stall(b,s,color,k){
 b.in(s*5.5,0,14.22,-s*pi/2,()=>{
  b.box(c.milk,0,.473,0,4.14,.936,1.51)
  b.box(color,0,.417,.754,3.911,.562,.083)
  b.box(0x9c623f,0,.962,0,4.349,.164,1.644)
  for(let j=-3;j<=3;j++){
   b.box(j%2?ivory:color,j*.623,2.661,0,.631,.107,2.365,0,0,.18)
   b.box(j%2?ivory:color,j*.623,2.309,1.138,.619,.288,.095)
   }
  displayGoods(b,k,s,color)
  // The nameplate bolts to the awning instead of floating in front of it.
  b.box(color,0,2.148,1.137,4.326,.839,.121)
  for(const a of [-1,1]){
   b.cyl(ink,2.083*a,1.35,-.59,.06,.08,2.72,7)
   b.cyl(ink,2.083*a,1.22,.63,.05,.066,2.45,7)
  }
 })
}
// Signs are painted onto the board, with a coloured rule, a reference
// number on the left and high-contrast Japanese lettering.
function sign(root,x,y,z,ry,w,h,txt,small,colour,code='',reverse=false){
 if(typeof document==='undefined')return
 const cvs=document.createElement('canvas');cvs.width=768;cvs.height=max(120,Math.round(768*h/w))
 const g=cvs.getContext('2d'),W=cvs.width,H=cvs.height
 if(!g)return
 const hex='#'+colour.toString(16).padStart(6,'0')
 const fleck=code?H*.96:0
 g.fillStyle=reverse?hex:'#fffdf6';g.fillRect(0,0,W,H)
 g.fillStyle=reverse?'#ffda6b':hex;g.fillRect(0,H*.916,W,H*.084)
 if(code){
  g.fillStyle=hex;g.beginPath();g.arc(H*.48,H*.456,H*.323,0,pi*2);g.fill()
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='800 '+H*.231+'px system-ui'
  g.fillText(code,H*.48,H*.442,H*.50)
 }
 const center=(W+fleck)*.5
 g.textAlign='center';g.textBaseline='middle'
 g.fillStyle=reverse?'#ffffff':'#143848'
 g.font='900 '+H*(small?.398:.555)+'px "Meiryo",sans-serif'
 g.fillText(txt,center,small?H*.34:H*.46,W-fleck-H*.24)
 if(small){
  g.fillStyle=reverse?'#fef2b8':hex
  g.font='700 '+H*.19+'px "Meiryo",sans-serif'
  g.fillText(small,center,H*.721,W-fleck-H*.24)
 }
 const map=new T.CanvasTexture(cvs);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}))
 board.position.set(x,y,z);board.rotation.y=ry;board.name=txt;board.userData.privateSign=true;root.add(board)
}
function clock(x,y,z,b){
 b.cyl(ink,x,y,z,.94,.94,.31,24,0,0,pi/2)
 b.cyl(ivory,x,y,z-.159,.832,.832,.031,24,0,0,pi/2)
 for(let j=0;j<12;j++){
  const a=j*pi/6
  b.box(j%3?ink:terra,x+.68*sin(a),y+.68*cos(a),z-.186,.066,.166,.038,0,-a)
 }
 b.cyl(brass,x,y,z-.257,.078,.078,.164,9,0,0,pi/2)
}
// The three hands advance during the visit. T winds them forward to the
// next local part of the day, including the overnight turn back to morning.
function timepiece(parent,mat){
 const hands=[[ink,.427,.081],[ink,.591,.053],[terra,.688,.027]].map(([paint,len,w],i)=>{
  const b=new Yard()
  b.box(paint,0,(len-.111)*.5,0,w,len+.111,.025)
  const m=b.mesh(mat,'駅の時計 '+i)
  m.position.set(0,5.36,30.690-i*.037)
  parent.add(m);return m
 })
 const seconds=[10*3600+8*60,17*3600+33*60,21*3600+17*60]
 let old=-1,now=0,from=0,to=0,change=-1
 return (t,phase)=>{
  if(old!==phase){
   from=old<0?seconds[phase]:now
   to=seconds[phase]+Math.ceil((from-seconds[phase])/86400)*86400
   old=phase;change=t
  }
  now=from+(to-from)*soften((t-change)/4.2)
  const v=now+t
  hands[0].rotation.z=v*pi/21600;hands[1].rotation.z=v*pi/1800;hands[2].rotation.z=v*pi/30
 }
}
// A quarter turn lets people see the pianist's hands from the avenue.
const keyboard={x:5.963,z:22.889,yaw:-1.701}
function onStage(x,z){
 const a=keyboard.yaw,dx=x-5.76,dz=z-23.51
 return [keyboard.x+dx*cos(a)+dz*sin(a),keyboard.z+dz*cos(a)-dx*sin(a)]
}
function contrabass(){
 const b=new Yard(),maple=0xcb5d2f,honey=0xe58a23
 b.rod(ink,[.132,0,.379],[.132,.217,.379],.019)
 b.ball(maple,.123,.367,.369,.292,.27,.121,14)
 b.ball(maple,.099,.689,.369,.212,.19,.096,13)
 b.box(maple,.119,.523,.37,.318,.332,.139)
 for(let j=0;j<2;j++)b.ball(honey,.117,j?.686:.373,.392,j?.194:.265,j?.17:.254,.111,13)
 b.rod(ink,[.16,.294,.519],[.085,1.372,.508],.037)
 b.ball(maple,.08,1.411,.507,.084,.109,.069,9)
 b.box(ivory,.135,.469,.541,.247,.053,.064)
 for(const s of [-1,1]){
  b.rod(ink,[.131+s*.175,.429,.486],[.121+s*.133,.561,.48],.017,5)
  b.rod(brass,[.116+s*.147,.598,.481],[.128+s*.158,.574,.48],.012,5)
  b.rod(brass,[.081,1.365+.044*s,.51],[.081+.12*s,1.365+.044*s,.51],.014)
 }
 for(let j=0;j<4;j++)b.rod(ivory,[.139+.025*(j-1.5),.211,.532],[.074+.013*(j-1.5),1.327,.542],.005,4)
 return b
}
function mainBody(q,b,lights,seed,houses){
 // The car sinks through a real opening, bounded by four separate deck sections.
 function deck(col,y,z,w,h,d){
  const l=front-2.12-(z-d*.5),r=z+d*.5-front-2.12
  for(const a of [-1,1])b.box(col,a*(w*.25+1.1225),y,z,w*.5-2.245,h,d)
  b.box(col,0,y,front-2.12-l*.5,4.49,h,l)
  b.box(col,0,y,front+2.12+r*.5,4.49,h,r)
 }
 const {palette:color,kind}=q,random=rng(seed),k=q.id+1
 const chalk=[0xf7eddb,0xfff4d6,0xe5f1e8,0xf7e6d8][k%4]
 const extension=q.id<0?5:min(5.3,q.r*.81)
 const insideStart=-extension,neckLength=7.52-insideStart
 b.box(ivory,0,-.31,(7.52+insideStart)*.5,5.095,.621,neckLength)
 b.box(color,0,-.747,(7.52+insideStart)*.5,4.71,.272,neckLength)
 for(const a of [-1,1]){
  const first=.25
  b.box(ink,2.42*a,.56,3.87,.129,1.108,7.52)
  b.box(brass,2.42*a,1.117,3.87,.19,.13,7.56)
  for(let j=0;j<=8;j++)b.box(ivory,2.42*a,.607,first+j*.905,.173,.852,.63)
 }
 for(let j=0;j<7;j++)b.box(0xe3ded1,0,.013,.72+j*.934,4.72,.022,.04)
 b.box(ivory,0,-.56,19.279,26.43,1.119,24.63)
 deck(chalk,-.422,34.82,14.978,.84,9.29)
 b.box(color,0,-1.248,19.279,25.92,.342,24.17)
 b.box(ink,0,-2.09,19.279,23.19,1.41,22.074)
 deck(color,-1.06,34.82,14.674,.441,9.185)
 deck(ink,-1.654,34.82,12.0,.877,8.738)
 b.box(chalk,0,.013,19.225,10.05,.025,23.95)
 // A flush continuation around the lift prevents a small step under the front foot.
 deck(chalk,.013,35.211,10.05,.025,8.022)
 for(let j=0;j<12;j++)b.box(tile,0,.028,8.11+j*1.942,9.975,.012,.062)
 for(const s of [-1,1]){
  b.box(color,2.28*s,.027,21.211,.136,.003,28.121)
  b.box(brass,2.565*s,.027,21.211,.063,.003,28.121)
  b.box(ink,13.083*s,.545,19.2,.116,1.16,24.61)
  b.box(brass,13.083*s,1.176,19.2,.212,.144,24.61)
  for(let i=0;i<4;i++){
   const paint=[color,lines[(kind+4+k%4)%10],0xe27746,0x218a9f,0xf6a31b][(k+i+(s>0?1:2))%5]
   const x=9.71*s,z=11.116+i*5.202,w=5.105,floors=1+Math.floor(random()*(kind===1?4:3))
   houses.push({x,z,w,height:3.22+floors*2.6})
   home(b,lights,paint,x,z,s,floors,w,i+(s>0?1:0),kind)
  }
  const lampColour=s<0?lines[(kind+4)%10]:color
  stall(b,s,lampColour,kind)
  for(const z of [8.79,29.72])lamp(b,4.37*s,z)
  for(const z of [9.537,28.815])tree(b,s*6.081,z,k+(s>0?1:0),.908)
  b.box(ink,s*9.95,.516,7.1,6.44,1.02,.103)
  b.box(brass,s*9.95,1.055,7.1,6.47,.085,.113)
  b.box(ink,s*10.4,.516,31.275,5.495,1.02,.103)
  b.box(brass,s*10.4,1.055,31.275,5.51,.085,.113)
  b.box(ivory,7.243*s,.609,35.355,.239,1.219,8.008)
  b.box(color,7.243*s,1.245,35.355,.335,.115,8.008)
  b.box(ink,5.96*s,.71,34.511,1.84,1.42,6.84)
  b.box(c.teal,5.96*s,1.483,34.511,1.887,.123,6.88)
  for(let j=0;j<7;j++)if(s>0||Math.abs(j-3)>1)b.ball(j%2?0x58b665:0x8abf27,5.98*s,1.668,31.728+j*.94,.693,.46,.585,7)
  for(const z of [32.49,37.72]){
   b.cyl(ink,3.63*s,2.36,z,.147,.175,4.72,10)
   b.cyl(brass,3.63*s,.37,z,.234,.36,.74,10)
   b.cyl(brass,3.63*s,4.093,z,.349,.161,.56,10)
  }
  b.box(ink,0,4.46,34.9+s*2.57,8.13,.232,.18)
  b.box(color,2.144*s,5.17,35.051,4.735,.253,7.67,0,-.287*s)
  b.box(c.milk,2.144*s,5.058,35.051,4.751,.169,7.69,0,-.287*s)
 }
 b.box(ink,0,3.877,31.97,6.979,1.31,.235)
 b.box(ink,0,3.877,38.096,6.979,1.31,.235)
 b.box(ink,0,.575,39.172,14.57,1.137,.113)
 b.box(brass,0,1.183,39.172,14.57,.108,.161)
 // Mount the clock in front of the canopy. Its face and hands clear both eaves.
 b.box(ink,0,4.987,31.394,.292,1.034,1.09)
 b.box(brass,0,4.503,31.446,.683,.176,1.242)
 clock(0,5.36,30.899,b)
 // A compact public stage faces the cafe on the opposite pavement.
 b.cyl(ink,6.39,.164,23.459,2.082,2.174,.328,22)
 b.cyl(terra,6.39,.342,23.459,2.11,2.095,.082,22)
 b.cyl(tile,6.39,.406,23.459,2.112,2.11,.073,22)
 // Upright piano. The keys meet the performer's wrists above the dais.
 b.in(keyboard.x,0,keyboard.z,keyboard.yaw,()=>b.in(-5.76,0,-23.51,0,()=>{
 const wood=0x19384c,edge=0xa7543f,z0=23.51
 b.box(wood,5.454,1.018,z0,.521,1.091,2.224)
 b.box(brass,5.455,1.516,z0,.565,.046,2.261)
 b.box(ink,5.451,1.582,z0,.59,.096,2.34)
 b.box(edge,5.876,.94,z0,.537,.11,2.29)
 b.box(brass,5.873,.86,z0,.473,.051,2.299)
 for(const sign of [-1,1]){
  const z=z0+sign*1.096
  b.box(ink,5.699,.529,z,.861,.169,.105)
  b.box(ink,5.892,1.036,z,.506,.222,.079)
  b.box(brass,5.175,1.032,z,.04,.949,.035)
  b.rod(ink,[5.697,.584,z],[6.052,.935,z],.046)
  b.box(brass,5.775,.493,z0+sign*.081,.205,.044,.055)
 }
 // Inlaid score and paired eighth notes on the side seen from the street.
 for(let i=0;i<5;i++)b.box(0xdca154,5.185,.821+i*.093,z0,.019,.012,1.97)
 for(let i=0;i<6;i++){
  const z=z0-.86+i*.323,y=.824+[1,2,4,3,1,3][i]*.071
  b.ball(ivory,5.165,y,z,.033,.049,.08,9)
  b.rod(ivory,[5.165,y,z-.061],[5.165,y+.285,z-.061],.014)
  if(i%2===0)b.rod(ivory,[5.165,y+.285,z-.061],[5.165,.824+[2,3,3][i/2]*.071+.285,z+.262],.027)
 }
 for(let i=0;i<21;i++){
  b.box(ivory,5.903,1.031,22.518+i*.099,.423,.066,.094)
  if(![2,6].includes(i%7)&&i<20)b.box(wood,5.824,1.089,22.568+i*.099,.251,.06,.052)
 }
 b.box(ink,5.76,1.184,z0,.211,.045,.671)
 for(const s of [-1,1]){
  b.box(ivory,5.735,1.373,z0+s*.131,.029,.352,.256)
  for(let i=0;i<6;i++)b.box(ink,5.751,1.247+i*.042,z0+s*.131,.008,.009,i%3?.189:.145)
 }
 }))
 b.box(terra,-5.847,.47,23.442,1.17,.864,3.631)
 b.box(ivory,-5.847,.93,23.442,1.304,.117,3.679)
 for(let j=-2;j<=2;j++){
  b.cyl(0x269878,-5.856,1.26,23.456+j*.6,.283,.07,.62,6)
  b.ball([c.coral,c.sun,ivory][(j+2)%3],-5.856,1.672,23.456+j*.6,.198,.223,.198,6)
 }
 for(let i=0;i<6;i++)for(const s of [-1,1]){
  b.box(color,s*.315,.036,2.12+i*5.21,.147,.026,.777,-s*.907)
 }
 for(const side of [-1,1]){
  b.rod(ink,[side*4.24,-1,34.5],[side*4.24,-drop,34.5],.219)
  b.rod(ink,[side*10,-1,18.62],[side*4.24,-drop+9,34.5],.328)
  b.rod(brass,[side*9,-1,23.45],[side*4.24,-drop+6,34.5],.102)
 }
}


// A visible address on the edge of every arrival promenade, from the original 50
// bespoke cities to the smallest islands. Only a few nearby streets are resident.
const yellow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
function boardingPier(body,palette){
 body.cyl(ivory,0,-drop-.42,front,10.4,10.2,.81,30)
 body.cyl(palette,0,-drop-1.045,front,10.25,9.47,.44,30)
 body.cyl(ink,0,-drop-1.638,front,9.47,7.82,.775,30)
 body.cyl(c.mist,0,-drop-.02,front,3.82,3.96,.09,36)
 body.in(0,-drop,front,0,()=>body.band(brass,3.765,.056,.106,.029,34))
 for(let i=0;i<8;i++){
  const a=i*pi/4,x=sin(a)*2.949,z=front+cos(a)*2.949
  body.rod(i%2?ink:brass,[x,-drop+4.8,z],[x,0,z],i%2?.078:.045)
 }
 for(let i=1;i<6;i++)body.tor(i%2?c.teal:ivory,0,-drop*(i/6),front,2.985,.155,false,22,5)
}
// One-way circulation on both sides of the street. A conversation pauses
// real progress, so ending it never snaps a walker to a new timetable.
const hours=[[9.72,30.33],[9.42,26.97],[17.51,30.42]]
function boulevard(people,q){
 const N=7
 let last=-1,scene=-1,change=-1,previous,lo,hi
 function advance(t,phase,salute){
  const dt=t-last,fresh=last<0||dt>2.5||dt<0
  last=t
  if(phase!==scene||fresh){
   change=t;previous=fresh?hours[phase]:[lo,hi];scene=phase
  }
  const w=soften((t-change)/7),goal=hours[phase]
  lo=previous[0]+w*(goal[0]-previous[0]);hi=previous[1]+w*(goal[1]-previous[1])
  for(let i=0;i<N;i++){
   const p=people[i]
   if(fresh)p.lap=t/30.21+i/N+(q.id+1)*.137
   const space=fresh?1/N:people[(i+1)%N].lap+(i===N-1?1:0)-p.lap
   p.pace=salute===p.actor?0:min(1.23,1+3.84*(space-1/N)+.072*sin(i*1.3+t*.475))*soften((space-.068)/.057)
   p.delta=fresh?0:min(max(0,space-.068),dt*p.pace/30.21)
  }
  for(let i=0;i<N;i++)people[i].lap+=people[i].delta
 }
 function location(p,x,y,z,dt){
  // A capsule has continuous tangents, even as the evening crowd moves
  // from the market towards the stage. Turns finish before the lift.
  const r=1.823,a=lo+r,b=hi-r,length=b-a,curve=pi*r
  let f=(p.lap-Math.floor(p.lap))*2*(length+curve),u,v,angle
  if(f<length){u=r;v=a+f;angle=0}
  else if((f-=length)<curve){angle=-f/r;u=r*cos(angle);v=b-r*sin(angle)}
  else if((f-=curve)<length){u=-r;v=b-f;angle=-pi}
  else{angle=-pi-(f-length)/r;u=r*cos(angle);v=a-r*sin(angle)}
  // Ease the shopper to one side of the visitor, without entering a shop
  // counter or stepping through the opposite stream.
  const du=u-x,dv=v-z,along=du*sin(angle)+dv*cos(angle),across=du*cos(angle)-dv*sin(angle)
  if(abs(along)>2.73||abs(across)>2.1||abs(y)>2.34)p.yield=0
  if(!p.yield)p.yield=across<-.105?-1:1
  const amt=abs(y)>2.34?0:(1-soften((abs(along)-.71)/1.96))*(1-soften((abs(across)-1.19)/.91))
  const side=p.yield*min(p.yield<0?1.151:1.31,max(0,1.237-p.yield*across))*amt
  const offset=p.side??side,step=(side-offset)*(1-Math.exp(-min(.25,dt)*13))
  p.side=offset+min(2.65*dt,max(-2.65*dt,step))
  if(!p.pace)p.side=p.freeze?.side??p.side
  return {u:u+cos(angle)*p.side,v:v-sin(angle)*p.side,direction:angle,go:min(1,p.pace)}
 }
 return {advance,location}
}
export function highStreet(parent,site,material){
 const q=square(site.id),squareGroup=new T.Group(),paint=new Yard(),light=new Yard()
 squareGroup.name='そらいろ線　'+site.title
 squareGroup.position.set(q.x,q.y,q.z);squareGroup.rotation.y=q.a
 parent.add(squareGroup)
 const houses=[]
 mainBody(q,paint,light,90480+site.id*771,houses)
 boardingPier(paint,q.palette)
 const tickClock=timepiece(squareGroup,material)
 const windows=light.mesh(yellow,'家々の灯り')
 const facade=paint.mesh(material,'商店街と中央駅')
 squareGroup.add(facade,windows);windows.visible=false
 sign(squareGroup,0,3.879,31.842,pi,6.83,1.215,site.title,'そらいろ線　／　S O R A I R O',q.palette,site.code)
 sign(squareGroup,0,3.879,37.963,pi,6.83,1.213,'のりば　↓　そらいろ線','列車 ・ 空の散歩道',q.palette,'',true)
 sign(squareGroup,0,3.86,38.221,0,6.83,1.213,site.title,'街へ　↑　／　駅前通り',q.palette,site.code)
 for(const s of [-1,1]){
  sign(squareGroup,s*4.3,2.148,14.239,-s*pi/2,4.31,.81,q.trades[s>0?1:0],'',s>0?q.palette:lines[(q.kind+4)%10],'',true)
 }
 const panel=new Yard()
 for(const side of [-1,1]){
  panel.cyl(ink,2.29*side,1.97,1.54,.077,.098,3.94,9)
  panel.ball(brass,2.29*side,4.069,1.54,.173,.193,.174,8)
 }
 panel.box(ink,0,3.556,1.54,4.699,.813,.21)
 const plate=new Yard()
 plate.box(ink,0,-.105,front,4.49,.279,4.24)
 plate.box(ink,0,.039,front,4.49,.074,4.24)
 plate.box(c.teal,0,.082,front,4.275,.022,4.075)
 for(const a of [-1,1])plate.box(brass,a*.239,.115,front,.12,.021,.66,-a*.821)
 const lift=plate.mesh(material,'昇降ホーム');squareGroup.add(lift)
 squareGroup.add(panel.mesh(material,'駅と住区の門'))
 sign(squareGroup,0,3.56,1.425,pi,4.592,.731,'↑　駅前通り　そらいろ線','',0x016464,'',true)
 sign(squareGroup,0,3.56,1.651,0,4.592,.731,'↑　'+site.title+'　中心街','',q.palette,'',true)
 const crew=new T.Group();squareGroup.add(crew)
 const people=[]
 const piano=onStage(6.271,23.488)
 const ensemble=[[-6.58,14.22,pi/2],[6.58,14.22,-pi/2],[...piano,keyboard.yaw-pi/2],[-4.797,23.34,pi/2],[6.247,24.493,-1.257]]
 const bass=contrabass().mesh(material,'コントラバス')
 for(let i=0;i<12;i++){
  const kind=(site.id*3+64+i*5)%12,avatar=runner(crew,kind,material)
  const actor={id:site.id,i:10+i,kind,person:true,point:new T.Vector3(),visible:false}
  avatar.root.scale.setScalar(.93+.044*(i%4))
  if(i===11)avatar.root.add(bass)
  people.push({avatar,actor,i})
 }
 const keys=new Yard()
 keys.box(c.sun,0,.011,0,.229,.018,.081)
 const keyLights=keys.mesh(yellow,'鍵盤の反射')
 const answer=keyLights.clone()
 keyLights.rotation.y=answer.rotation.y=keyboard.yaw
 crew.add(keyLights,answer)
 function accent(m,index,amount){
  const [x,z]=onStage(6.013,22.518+.099*index)
  m.visible=amount>.31
  m.position.set(x,1.061+amount*.009,z)
  m.scale.x=.54+.57*amount
 }
 const walk=boulevard(people,q)
 let last=-1
 function update(t,viewer,options,detail){
  const {u:x,v:z}=q.uv(viewer.x,viewer.z),y=viewer.y-q.y
  const phase=hours[options.phase]?options.phase:0
  tickClock(t,phase)
  lift.position.y=options.journey?.liftId===site.id?-(drop+.028)*options.journey.depth:0
  const on=detail&&abs(x)<109&&abs(z-front)<124
  crew.visible=on;windows.visible=phase!==0
  if(!on){for(const p of people)p.actor.visible=false;return}
  const dt=last<0?.1:max(0,t-last)
  walk.advance(t,phase,options.salute);last=t
  const note=options.performance?.id===site.id?options.performance:null
  for(const p of people){
   const {actor:a,avatar,i}=p
   const chatting=options.salute===a
   const role=i<7?null:ensemble[i-7]
   let u,v,angle,go=0,h=i===9||i===11?.443:0
   if(!role){
    const now=walk.location(p,x,y,z,dt)
    u=now.u;v=now.v;angle=now.direction;go=now.go
   }else [u,v,angle]=role
   p.freeze=chatting?{side:p.side}:null
   if(h===0&&abs(u)<5.025&&v>7.25)h=.0255
   const pt=q.at(u,v,h)
   a.point.set(pt.x,pt.floor,pt.z)
   const close=hypot(x-u,z-v)
   avatar.root.position.set(u,h,v)
   a.visible=avatar.root.visible=(abs(y-h)>2.3||close>1.03)&&(!options.lite||i%2===1||i>=7)
   const turn=i===9||i===11?0:chatting?1:(1-soften((close-1.25)/1.88))*.66
   avatar.root.rotation.y=angle+arc(atan2(x-u,z-v)-angle)*turn
   avatar.step(t+i,go*(1-turn),turn)
   if(i===11){
    const beat=t*(options.phase===1?3.4:4.27)
    avatar.body.rotation.z=sin(beat)*.043+(note?(note.bass-.42)*.086:sin(beat)*.034)
    for(const {arm,s} of avatar.limbs){
     arm.rotation.x=s>0?-2.49+(note?(note.pitch-.5)*.303:.164*sin(beat*.5)):-1.18+(note?.31*(note.bass-.5):-.154*cos(beat*2))
     arm.rotation.z=s>0?-.62:.189
     arm.scale.y=s>0?1.85:1.49
    }
   }
   if(i===9){
    const beat=t*(options.phase===1?9:7.4)
    avatar.body.rotation.z=.057*sin(beat*.49)+(note?.067*(note.right-note.left):.031*sin(beat*.49))
    for(const {arm,s} of avatar.limbs){
     const strike=note?s>0?note.left:note.right:null
     arm.rotation.x=-1.53+(note?.312*(strike-.49):.163*sin(beat+s*1.3))
     arm.rotation.z=s*.211+(note?.25*(note.pitch-.5)+.034*cos(beat*.453+s):.173*cos(beat*.453+s))
    }
   }
  }
  if(note){
   accent(keyLights,Math.round(1+note.pitch*8),note.left)
   accent(answer,Math.round(11+note.pitch*8),note.right)
  }else{
   accent(keyLights,4,.46+.42*sin(t*7.4))
   accent(answer,16,.46+.42*cos(t*7.4))
  }
 }
 function dispose(){
  squareGroup.traverse(m=>{
   if(!m.isMesh)return
   if(m.userData.privateSign){m.material.map.dispose();m.material.dispose()}
   if(m.userData.privateSign||m===keyLights||m===bass||m.parent===squareGroup)m.geometry.dispose()
  })
  squareGroup.removeFromParent()
 }
 return {actors:people.map(p=>p.actor),update,dispose,squareGroup,houses}
}
