// Each counter shares the exact same top plane. Every item has its own
// support, and all components are packed into the same static street mesh.
import {swatch as c,ribbon} from './dockyard.mjs'
const {sin,cos,PI:pi}=Math
const milk=0xfff6e5,brass=0xe39836,deep=0x16475d,lemon=0xffce3f,teal=0x159b9b
export function displayGoods(b,kind,side,ink){
 const warm=[0xedb763,0xd58a37,0xffd890,0xb86738]
 const blue=[teal,0x2c69ab,0x1686be,0x488c9d,0x137c73]
 function bread(j){
  b.ball(warm[j%4],0,.142,0,.253,.154,.208,10)
  for(let i=-1;i<=1;i++)b.ball(milk,i*.105,.284-.028*Math.abs(i),0,.033,.016,.098,5)
 }
 function pinwheel(j){
  b.cyl(brass,0,.075,0,.124,.16,.148,8)
  b.cyl(deep,0,.336,0,.025,.035,.491,6)
  for(let k=0;k<4;k++){
   const a=k*pi/2+.32+j*.71
   b.box(k%2?ribbon[(j+3)%12]:milk,.124*sin(a),.556+.124*cos(a),.031,.122,.231,.031,0,-a)
  }
  b.ball(brass,0,.556,.066,.068,.071,.046,8)
 }
 function telescope(j){
  for(let k=0;k<3;k++){
   const a=k*pi*2/3
   b.rod(deep,[.217*sin(a),0,.192*cos(a)],[0,.367,0],.026,5)
  }
  b.rod(blue[j%5],[-.259,.303,0],[.238,.592,0],.094,9)
  b.rod(brass,[.136,.531,0],[.224,.582,0],.128,9)
  b.rod(0x5cccf3,[.219,.58,0],[.242,.593,0],.093,9)
 }
 function mug(j,soup=false){
  b.cyl(milk,0,.035,0,.238,.134,.065,10)
  b.cyl(soup?deep:blue[(j+1)%5],0,.178,0,.171,.124,.253,10)
  b.cyl(soup?brass:0x823c1d,0,.308,0,.155,.146,.018,10)
  b.tor(soup?milk:ink,.154,.189,0,.096,.027,true,10,5)
  if(soup)for(let k=0;k<3;k++)b.ball([c.red,milk,c.leaf][k],.075*sin(2*k),.311,.077*cos(2*k),.05,.037,.052,5)
 }
 function fruit(j){
  const a=[c.lemon,0xf09130,0xff5343,0x95c554,lemon][j%5]
  for(const s of [-1,1])b.ball(a,s*.11,.115,.075,.121,.123,.125,7)
  b.ball(a,0,.268,-.005,.145,.171,.145,8)
  b.rod(0x733b16,[0,.407,-.006],[.034,.516,0],.015,6)
  b.ball(0x40963c,.074,.477,.008,.102,.031,.052,6)
 }
 function bottle(j,juice){
  b.cyl(milk,0,.05,0,.15,.15,.091,9)
  b.cyl(juice?warm[j%4]:blue[j%5],0,.243,0,.149,.152,.321,9)
  b.cyl(juice?warm[j%4]:blue[j%5],0,.447,0,.071,.148,.102,9)
  b.cyl(0x46c3bf,0,.548,0,.069,.071,.117,8)
  b.cyl(brass,0,.611,0,.083,.079,.054,9)
  b.cyl(milk,0,.224,0,.155,.156,.121,9)
  b.box(ink,0,.223,.151,.096,.063,.024)
 }
 function flowers(j){
  b.cyl([ink,0xf77b61,teal][j%3],0,.127,0,.17,.095,.249,8)
  b.cyl(milk,0,.225,0,.186,.185,.057,8)
  for(let k=-1;k<=1;k++){
   const x=k*.142,y=.603-Math.abs(k)*.122
   b.rod(0x389955,[0,.23,0],[x,y,0],.021,5)
   for(let p=0;p<5;p++)b.ball([0xf54979,0xffbb32,milk,0xbc7ded][(j+2+k)%4],x+.074*sin(p*1.257),y+.074*cos(p*1.257),0,.067,.069,.059,6)
   b.ball(lemon,x,y,.05,.062,.061,.052,6)
  }
 }
 function music(j){
  const paint=[0x2488a8,0x992537,0xe97747,0x31547d,0x2c9071][j%5]
  if(j%2){
   b.cyl(paint,0,.189,0,.23,.23,.368,12)
   for(const y of [.04,.369])b.cyl(brass,0,y,0,.247,.247,.06,12)
   b.cyl(milk,0,.396,0,.232,.23,.011,12)
   for(let i=0;i<8;i++)b.cyl(milk,.227*sin(i*pi*.25),.176,.227*cos(i*pi*.25),.016,.016,.28,5)
  }else{
   b.cyl(deep,0,.044,0,.214,.229,.089,11)
   b.rod(deep,[0,.08,0],[0,.54,0],.034)
   b.ball(paint,0,.252,.004,.19,.187,.08,9)
   b.ball(paint,0,.432,.004,.146,.105,.076,9)
   b.ball(brass,0,.314,.076,.067,.066,.016,7)
   b.box(0x653b27,0,.633,0,.084,.445,.072)
   b.box(brass,0,.883,0,.113,.159,.09)
   for(const x of [-1,1]){
    b.box(milk,x*.022,.512,.091,.01,.602,.01)
    for(let i=0;i<2;i++)b.ball(milk,.066*x,.841+.079*i,0,.033,.027,.022,5)
   }
  }
 }
 function books(j){
  for(let k=-1;k<=1;k++){
   const h=.365+.14*((j+3+k)%3)
   b.box([teal,c.red,brass,ink,milk][(k+j+5)%5],k*.149,h/2,0,.145,h,.353)
   b.box(deep,k*.149,h*.22,.181,.123,.028,.008)
   b.box(milk,k*.149,h*.78,.181,.104,.071,.009)
  }
 }
 function train(j){
  const paint=[teal,c.red,0x529245,ink,0xda7341][j%5]
  for(const x of [-.16,.16])b.ball(deep,x,.058,.095,.058,.058,.059,7)
  b.box(milk,0,.195,0,.512,.259,.273)
  b.box(paint,0,.132,0,.519,.052,.284)
  b.box(paint,0,.337,0,.511,.04,.279)
  for(let i=-1;i<=1;i++)b.box(0x275474,.154*i,.25,.141,.122,.103,.016)
 }
 function bento(j){
  b.box(0xa94136,0,.087,0,.47,.174,.384)
  b.box(deep,0,.168,0,.483,.043,.399)
  for(let k=-1;k<=1;k++)b.ball(k===1?brass:milk,k*.145,.192,.03,.082,.06,.158,7)
  b.ball(c.red,0,.264,.026,.046,.037,.039,6)
 }
 function lantern(j,rock){
  b.cyl(deep,0,.057,0,.198,.215,.112,9)
  b.cyl(brass,0,.135,0,.177,.2,.068,9)
  const paint=rock?[0x5bdadb,0x785dda,0xf5588f,0x76beec,0xb2d53c][j%5]:0xffce52
  if(rock){
   b.cyl(paint,0,.353,0,.153,.129,.407,6)
   b.cyl(paint,0,.667,0,.001,.153,.236,6)
  }else{
   b.ball(paint,0,.389,0,.183,.242,.173,10)
   b.cyl(deep,0,.626,0,.083,.225,.14,8)
   b.tor(brass,0,.735,0,.092,.021,true,9,5)
  }
 }
 function boat(j){
  b.cyl(blue[j%5],0,.075,0,.182,.105,.144,6)
  b.cyl(brass,0,.405,0,.018,.018,.581,6)
  for(let k=0;k<4;k++)b.box(k%2?milk:ink,.078,.214+.093*k,.004,.319-.063*k,.094,.069)
  b.box(c.red,-.083,.646,0,.152,.078,.064)
 }
 const product=side<0?[pinwheel,telescope,fruit,boat,flowers,music,books,train,j=>lantern(j,true),boat][kind]:
 [bread,j=>mug(j),j=>bottle(j,true),j=>mug(j,true),flowers,j=>j%2?mug(j):music(j),j=>j%2?mug(j):books(j),bento,j=>lantern(j,false),j=>bottle(j,false)][kind]
 for(let i=0;i<5;i++)b.in((i-2)*.717,1.044,.192,(i-2)*-.097,()=>product(i),0,0,.98)
}

