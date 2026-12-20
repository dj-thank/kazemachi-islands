// A traveler made for the reverse shot. The ivory gloves and storm green sleeves
// are the ones visible on either side of the ticket in Episode I.
import {T,V,v,u,S,C,pi,tau,ramp,seg,pulse,wave,group,built,colour,material,unlit,mesh,halo,mapEach,lock} from '../encore/rig.mjs'
const {white,milk,aqua,red,marine,gold,brass,ink,cream,blue,crimson,lemon,sea}=colour
const chestnut=0xb15b36,malt=0xe09252,oat=0xffd9a0,paw=0xfff1d7,tea=0x044a51,peacock=0x076b73,silk=0x00bbbd,russet=0x763a2b,brown=0x402030
const soft={roughness:.64,metalness:0}
export function traveler(p){
 const root=group(p),body=group(root,0,.355,.015)
 root.name='旅人　風見桟橋'
 const boots=[]
 for(const s of [-1,1]){
  const foot=group(root,.157*s,0,.048+(s>0?.073:0));foot.rotation.y=s*.166
  const sole=built(foot,b=>{
   b.ball(0x391f29,0,.057,.034,.139,.057,.21,32)
   b.ball(0x863727,0,.091,.038,.135,.084,.197,32)
   b.cyl(0xaa522a,0,.156,-.023,.123,.113,.122,24)
   b.band(0x572234,.136,.198,.035,.055,23)
   b.ball(0xf8bd4c,0,.144,.144,.083,.029,.034,16)
   b.box(0xba7737,.126*s,.195,.016,.024,.048,.057)
   b.cyl(0x243448,0,.281,-.032,.095,.092,.157,26)
   b.band(0xffc242,.099,.236,.012,.018,23)
  },soft,'旅靴')
  const y=new T.Box3().setFromObject(sole,true).min.y
  foot.position.y-=y;boots.push(sole)
 }
 const tail=group(body,-.01,-.025,-.156)
 built(tail,b=>{
  b.path(chestnut,[[0,0,0],[-.111,-.021,-.208],[-.368,-.109,-.321],[-.629,-.15,-.267],[-.724,-.138,-.131]],.103,28,13)
  b.ball(malt,-.725,-.139,-.131,.107,.107,.141,25)
 },soft)
 built(body,b=>{
  b.ball(tea,0,.161,0,.299,.34,.206,37)
  b.ball(0x11444e,0,.029,0,.282,.161,.184,31)
  b.in(0,.069,.002,0,()=>b.tor(gold,0,0,0,.247,.012,false,42))
  b.ball(peacock,0,.238,.033,.276,.342,.194,32)
  b.ball(0xffedc1,0,.29,.117,.178,.263,.12,32)
  b.path(0x89421e,[[.221,.452,.093],[.154,.372,.197],[.04,.27,.236],[-.12,.14,.205],[-.239,.059,.124]],.036,17,10)
  b.path(0xe1994a,[[.221,.458,.104],[.154,.38,.217],[.04,.275,.258],[-.12,.151,.232],[-.239,.078,.15]],.015,19,8)
  for(let i=0;i<4;i++)b.ball(gold,.148,.123+.062*i,.188+.023*S(pi*i/3),.014,.015,.013,11)
  b.in(-.234,.041,.102,-.52,()=>{
   b.box(0x78342b,0,0,0,.224,.166,.102)
   b.box(0xc26324,0,.029,.043,.227,.11,.067)
   b.box(0x833521,0,.004,.083,.048,.087,.013)
   b.ball(gold,0,.008,.092,.019,.019,.009,14)
   for(let k of [-1,1])b.box(0xfda544,k*.095,0,.083,.007,.08,.006)
  },-.084)
  b.ball(0x008f95,0,.444,0,.323,.117,.258,42)
  b.in(0,.439,.067,0,()=>b.ball(silk,0,0,0,.315,.083,.206,34),.111)
  b.ball(0xffcd4d,.125,.436,.246,.052,.055,.023,22)
  b.ball(red,.125,.434,.269,.031,.03,.009,23)
 },soft,'手紙かばん')
 const ends=[]
 for(const k of [0,1]){
  const wrap=group(body,-.221,.441,-.037)
  built(wrap,b=>{
   const f=(x,y)=>[-(.523-.101*k)*x,-.051*x+(.064+.026*S(2*x))*(2*y-1)+.035*S(4.6*x),-.091*S(3.4*x)-.043*x]
   b.sheet(k?peacock:silk,17,4,f)
   b.sheet(0xffc242,2,4,(x,y)=>f(.859+.071*x,y))
   for(let j=0;j<6;j++)b.rod(gold,f(1,j/6),f(1.084,j/6),.004,6)
  },soft);ends.push(wrap)
 }
 const head=group(body,0,.759,.014)
 built(head,b=>{
  for(let s of [-1,1]){
   b.ball(chestnut,s*.356,.136,-.015,.119,.132,.094,35)
   b.ball(russet,s*.363,.14,.022,.089,.089,.082,31)
   b.ball(0xf48f7f,s*.363,.138,.04,.071,.071,.071,27)
  }
  b.ball(chestnut,0,.016,0,.429,.346,.338,54)
  b.ball(malt,0,-.038,.034,.424,.305,.332,55)
  b.ball(oat,0,-.119,.083,.402,.207,.287,48)
  b.ball(paw,0,-.153,.245,.224,.162,.142,44)
  for(let s of [-1,1]){
   b.ball(paw,.082*s,-.097,.303,.118,.079,.088,32)
   b.in(.284*s,-.101,.277,.643*s,()=>b.ball(0xff9b89,0,0,0,.06,.032,.016,19))
   for(let j=0;j<3;j++){
    b.ball(0x995138,s*(.09+.024*j),-.101+.026*S(3.941*j),.393-j*.006,.007,.007,.004,10)
    const y=-.119+.024*j
    b.path(0x4a2125,[[s*.164,y,.366],[s*.277,y+.032*(j-.728),.348],[s*(.469-.02*j),y+.051*(j-.883),.291]],.0037,8,6)
   }
   b.in(.171*s,.15,.286,.319*s,()=>b.ball(0x823723,0,0,0,.041,.013,.014,18),-.108*s)
  }
  b.ball(brown,0,-.039,.392,.067,.037,.037,34)
  b.ball(0xffede6,-.017,-.028,.424,.019,.006,.006,16)
 },soft,'らっこの旅人')
 const eyes=[]
 for(const s of [-1,1]){
  const socket=group(head,s*.173,.031,.331)
  socket.rotation.y=s*.387
  const open=group(socket)
  built(open,b=>{
   b.ball(brown,0,0,0,.071,.088,.028,29)
   b.ball(0xfff9e1,0,0,.002,.064,.081,.036,32)
  },soft)
  const pupil=group(open)
  built(pupil,b=>{
   b.ball(ink,0,.002,.019,.045,.063,.024,27)
   b.ball(0x126d7b,0,-.017,.027,.041,.043,.019,29)
   b.ball(0x101829,0,.011,.031,.035,.044,.022,28)
   b.ball(white,-.014,.031,.052,.019,.021,.005,18)
   b.ball(lemon,.022,-.018,.047,.009,.009,.005,16)
  },{roughness:.2})
  const wink=built(socket,b=>b.path(brown,[[-.066,-.011,.006],[-.032,.019,.011],[0,.031,.021],[.033,.021,.011],[.065,-.011,.006]],.013,17,7),soft)
  eyes.push({s,open,pupil,wink})
 }
 const mouth=group(head,0,-.183,.385)
 const smile=built(mouth,b=>b.path(brown,mapEach(21,j=>[.069*(j/10-1),-.036*S(pi*j/20),-.008*(j/10-1)**2]),.0081,17,9),soft)
 const speak=built(mouth,b=>{
  b.ball(0x40192d,0,-.012,-.006,.067,.051,.019,28)
  b.ball(0xf66374,0,-.032,.002,.049,.025,.015,25)
 },soft)
 const hat=group(head,-.062,.294,-.018)
 hat.rotation.z=.176;hat.rotation.x=-.091
 built(hat,b=>{
  b.cyl(0x042943,0,.015,0,.279,.259,.074,45)
  b.cyl(gold,0,.014,0,.281,.271,.022,46)
  b.ball(peacock,0,.081,0,.333,.109,.313,45)
  b.ball(0x0e8c89,-.033,.106,-.02,.291,.087,.27,44)
  b.ball(gold,-.032,.194,-.022,.046,.027,.046,24)
  b.ball(0x054157,.04,-.014,.249,.174,.023,.106,29)
  b.tor(gold,-.02,.093,.312,.094,.007,true,44,8)
  b.ball(0x0c4b60,-.02,.093,.297,.092,.092,.022,31)
 },{roughness:.519})
 const needle=group(hat,-.02,.093,.323)
 built(needle,b=>{
  for(let j=0;j<4;j++)b.in(0,0,0,0,()=>{
    b.sheet(j%2?0xffdf7a:0xfffaf0,8,3,(x,y)=>[.041*y*S(x*pi)+.011*S(x*pi/2),.082*x,.009*S(x*pi)*y])
  },j*pi/2)
  b.ball(red,0,0,.013,.019,.018,.009,17)
 },soft)
 const wings=[]
 for(const s of [-1,1]){
  const h=group(body,.238*s,.364,.013)
  const wool=built(h,b=>{
   b.ball(tea,0,-.116,0,.094,.189,.113,29)
   b.cyl(peacock,0,-.165,0,.085,.103,.189,28)
   b.cyl(gold,0,-.243,0,.11,.109,.033,27)
   b.ball(paw,0,-.327,.007,.099,.115,.087,27)
   b.ball(paw,-.021*s,-.306,.076,.058,.065,.052,22)
   for(let j=-1;j<2;j++)b.ball(paw,j*.054,-.391,.011,.044,.073-.014*Math.abs(j),.063,23)
  },soft)
  wings.push(h)
 }
 function act(t,q,say,duet,hit){
  const call=wave(.778,1.674,4.733,5.521,q),laugh=wave(5.34,5.623,6.269,6.603,q)
  const bend=wave(7.517,8.665,10.544,11.376,q)
  const open=ramp(8.733,11.862,q),lift=ramp(11.141,13.446,q)
  const g=call*.976
  root.rotation.y=.771-.408*call-.392*open+.12*S(t*1.677)
  body.rotation.z=-.063-.052*call*S(t*9.54)+.093*laugh+.051*S(t*6)*duet
  body.rotation.x=-.083*call+.131*bend+.071*hit
  body.position.y=.355+.009*S(3.136*t)+laugh*.029*S(t*14.196)+.02*hit
  head.rotation.set(-.287*(1.-ramp(.3,3.613,q))-.046-.071*call+.139*bend-.147*lift+.036*C(t*5.45),.139-.113*lift+.114*S(t*2.039),.057*S(t*3.35)+.096*call+.043*duet*S(6.753*t))
  const shut=wave(3.39,3.514,4.102,4.227,q)+laugh+wave(9.173,9.302,9.366,9.474,q)+wave(12.325,12.501,13.251,13.471,q)+pulse(q-14.211,.073)
  for(const {s,open,pupil,wink}of eyes){
   open.visible=shut<.462;wink.visible=!open.visible
   pupil.position.set(-.012*s+.005+.003*C(q*3.6),.006*(1.-ramp(1.,3.7,q))-.006*bend+.005*lift,.007)
   open.scale.y=1-.386*shut
  }
  smile.visible=say<.125&&laugh<.5
  speak.visible=!smile.visible;speak.scale.set(1.09-.131*say,.47+.834*say+.4*laugh,1)
  tail.rotation.y=-.282+.32*C(t*3.68);tail.rotation.z=.097*S(t*3.622)
  for(const [j,h]of wings.entries()){
   const s=j*2-1
   const hello=j?0:call
   h.rotation.set(-.383-.12*C(t*4.36+s)+.187*hello-.474*bend+(j?.21:-.203)*duet-.14*hit,.165*s,s*(.317+.116*C(t*4.84+s)+hello*(1.763+.441*S(t*11.274))+.276*laugh+(j?1.249:.57)*duet+.401*hit))
   ends[j].rotation.set(.647+.127*S(t*4.77),-.293-.247*j+.087*S(t*6.14),-.031+.417*j+.181*S(t*4.213+j))
  }
  needle.rotation.z=-t*2.224-.91*hit
  return lock(head,[0,-.033,.238])
 }
 return {root,head,body,wings,act,boots}
}
