// Palm-size scenes for the wishing table. Every mounted piece stands on its
// own spindle. The hinge pivots are on the models, never on the screen.
import {T,Yard,PI,S,C,tau,grp,draw,glow,mat,halos,sparkle,V} from './primitives.mjs'
import {palette} from './little-wishes.mjs'
const navy=0x162c50,coal=0x263940,gold=0xfbb756,amber=0xffd169,lemon=0xffed97,bone=0xfff3d9,sea=0x0d9296,peach=0xff875d,leaf=0x48c193,moss=0x227c72,cran=0xc13a36,rose=0xff7da1,iris=0x7f85da,sky=0x77dcf1
export function trinket(parent,type,hue){
 const [hi,lo,lit,deep]=palette[hue]
 const root=grp(parent),ax=grp(root)
 const y=new Yard(),k=new Yard()
 let animate=null
 const ball=(...args)=>y.ball(...args),box=(...args)=>y.box(...args),rod=(...args)=>y.rod(...args),cyl=(...args)=>y.cyl(...args)
 const wheel=(x,h,z,r=.063)=>{y.tor(coal,x,h,z,r,.016,true,18,6);ball(gold,x,h,z,.026,.026,.012)}
 const fix=(x=0,h=.6,z=0)=>cyl(gold,x,h*.5,z,.013,.015,h,7)
 const pin=(h=1)=>{cyl(gold,0,.061,0,.081,.121,.122,12);fix(0,h)}
 const plant=(x,z,a,r,j)=>{
  const stem=[[x,0,z],[x+.041,.24,z],[x,.402,z],[x,.496,z]]
  y.path(moss,stem,.018,9,5)
  for(let q of [-1,1])box(leaf,x+.062*q,.231,z,.18,.031,.075,0,q*.5)
  for(let i=0;i<7;i++){
   const b=i*tau/7
   k.ball(i%2?a:bone,x+S(b)*r,.484+r*C(b),z,r*.58,r*.58,r*.397,8)
  }
  k.ball(gold,x,.484,z-.028,r*.684,r*.66,r*.488,9)
 }
 function home(x,z,w,h,color){
  box(bone,x,h*.5,z,w,h,w*.84)
  cyl(color,x,h+.064,z,.024,w*.844,.194,4,.785)
  for(let i of [-1,1])for(let j=0;j<2;j++)box(j?gold:navy,x+w*.244*i,h*.31+h*.39*j,z-w*.427,w*.18,h*.22,.023)
  box(color,x+w*.242,h+.087,z+.042,.04,.195,.039)
 }
 if(['bench','step'].includes(type)){
  for(let i of [-1,1]){
   box(deep,.239*i,.117,0,.047,.234,.267)
   if(type==='bench')box(deep,.239*i,.288,.129,.04,.352,.043)
  }
  for(let i=0;i<3;i++){
   box(i===1?lo:hi,0,.234,i*.095-.09,.65,.043,.086)
   if(i>0&&type==='bench')box(i===1?hi:lo,0,.252+i*.094,.13,.65,.072,.031)
  }
  if(type==='step'){box(hi,0,.066,-.188,.711,.132,.163);box(gold,0,.129,-.19,.71,.015,.149)}
 }else if(type==='tea'){
  for(let i of [-1,1]){
   cyl(hi,i*.155,.022,0,.165,.138,.041)
   cyl(bone,i*.155,.141,0,.132,.081,.199,16)
   y.tor(gold,i*.155,.239,0,.126,.012,false,18)
   cyl(0x8b452b,i*.155,.229,0,.122,.122,.019)
   y.tor(bone,i*.288,.142,0,.066,.018,true,14)
   k.path(0xffdfaa,[[i*.151,.25,0],[i*.121,.334,.013],[i*.17,.424,.033],[i*.155,.537,.055]],.0085,12,5)
  }
  animate=t=>ax.scale.y=.94+.13*S(t*2.17)
 }else if(['moon','sun','star'].includes(type)){
  pin(.654);ax.position.y=.64
  if(type==='moon'){
   // Hand-cut crescent on the upright axis.
   for(let s of [-1,1])k.sheet(s<0?0xffe891:0xffd760,30,5,(r,v)=>{const a=PI*r,edge=S(a);return [-.167+edge*(.456-.254*edge*v-.023*v),C(a)*.321,s*.052*S(v*PI)*edge]})
   k.path(gold,Array.from({length:24},(_,i)=>[-.167+.456*S(i*PI/23),.321*C(i*PI/23),0]),.015,24,6)
   for(let j of [-1,1])k.box(bone,-.138,.079,.01,.131,.022,.023,0,.785*j);k.ball(amber,-.23,-.052,.011,.032)
  }else{
   for(let j=0;j<(type==='star'?4:8);j++)k.box(j%2?gold:lemon,0,0,0,j%2?.436:.611,.042,.043,0,j*(type==='star'?PI/4:PI/8))
   k.ball(amber,0,0,0,type==='sun'?.201:.117,.195,.087,12)
   k.ball(lemon,-.036,.013,-.041,.117,.105,.066)
  }
  animate=t=>{ax.rotation.y=type==='moon'?.45*S(t*1.37):.18;ax.rotation.z=type==='moon'?.2*C(.82*t):t*.62}
 }else if(type==='train'){
  for(let i of [-1,1])box(deep,0,.031,.084*i,.76,.062,.03)
  box(lo,0,.171,0,.682,.082,.261)
  box(hi,-.167,.313,0,.27,.312,.253);box(navy,-.165,.357,-.131,.18,.126,.012)
  box(deep,-.16,.49,0,.332,.054,.302)
  cyl(hi,.113,.312,0,.127,.127,.348,14,0,PI*.5)
  cyl(navy,.219,.488,0,.057,.043,.169,12)
  cyl(gold,.219,.571,0,.078,.064,.043)
  for(let i=-1;i<=1;i++)for(let s of [-1,1])wheel(.22*i,.138,.135*s)
  for(let j=0;j<3;j++)k.ball(bone,.2-.055*j,.648+.065*j,-.023*j,.043+j*.013)
  animate=t=>{ax.position.y=.023*S(t*6);ax.position.x=.043*C(t*4)}
 }else if(['alley','houses','shop'].includes(type)){
  if(type==='shop'){
   box(bone,0,.213,0,.567,.426,.376)
   box(lo,0,.465,0,.61,.083,.414)
   box(amber,0,.217,-.202,.51,.351,.024)
   for(let j=-3;j<=3;j++)box(j%2?bone:lo,.091*j,.349,-.246,.091,.043,.226,0,0,-.53)
   box(deep,.138,.116,-.218,.129,.232,.027)
   box(hi,-.13,.113,-.239,.252,.081,.122)
  }else{
   home(-.187,.052,.274,.367,lo);home(.182,.023,.243,.525,hi)
   box(gold,0,.013,-.163,.144,.025,.321)
  }
 }else if(type==='bread'||type==='pear'||type==='basket'){
  const basket=type==='basket'
  cyl(0x99582a,0,.118,0,.296,.217,.217,14)
  for(let i=0;i<5;i++)y.tor(i%2?gold:0xf99536,0,.054+i*.048,0,.23+i*.017,.017,false,20,5)
  y.path(gold,Array.from({length:9},(_,i)=>[.294*C(i*PI/8),.226+.32*S(i*PI/8),0]),.019,18,6)
  if(!basket)for(let i=-1;i<=1;i++){
   const x=i*.155,z=i?-.052:.103
   if(type==='pear'){
     ball(i===0?0xc7db3b:0xffdd54,x,.287,z,.116,.113,.101,9)
     ball(i===0?0xc7db3b:0xffdd54,x,.373,z,.068,.071,.065,8)
     box(moss,x+.038,.459,z,.103,.049,.058,0,.57)
   }else{
     ball(peach,x,.347,z,.087,.243,.079,10);for(let i=0;i<3;i++)box(lemon,x,.303+i*.078,z-.076,.109,.024,.014,0,.35)
   }
  }
 }else if(type==='glass'){
  // A window, not a solid barrel. Thin brass ribs surround translucent panes.
  cyl(deep,0,.038,0,.35,.369,.076,24)
  y.tor(gold,0,.087,0,.336,.012,false,30,5)
  y.tor(gold,0,.44,0,.294,.012,false,30,5)
  const panes=new Yard()
  for(let i=0;i<10;i++){
   const a=i*tau/10,x=.293*S(a),z=.293*C(a)
   cyl(gold,x,.264,z,.008,.011,.354,6)
   y.path(bone,[[x,.44,z],[x*.73,.56,z*.73],[0,.675,0]],.008,8,5)
   panes.box(i%3?hi:lit,.29*S(a+PI/10),.265,.29*C(a+PI/10),.171,.33,.003,-a-PI/10)
   k.ball(lit,x,.442,z,.014,.017,.014,6)
  }
  draw(root,panes,mat({transparent:true,opacity:.23,depthWrite:false,roughness:.19,metalness:.11}))
  // A lit shared breakfast, visible through the tiny glass walls.
  cyl(gold,0,.143,0,.012,.018,.123,6)
  cyl(bone,0,.211,0,.116,.116,.025,18)
  for(const side of [-1,1]){
   box(lo,side*.19,.126,.025,.097,.023,.09)
   box(lo,side*.226,.203,.025,.018,.171,.09)
   for(const z of [-.008,.058])box(gold,side*.19,.069,z,.013,.105,.012)
   cyl(lo,side*.046,.243,0,.024,.02,.04,9)
  }
  cyl(gold,0,.69,0,.031,.044,.041,10)
  k.ball(lit,0,.731,0,.041,.052,.041,8)
 }else if(type==='bridge'||type==='path'){
  const rise=type==='path'?.02:.117
  for(let i=-5;i<=5;i++)box(i%2?lo:hi,i*.071,rise*(1-i*i/25)+.038,0,.069,.072,.349)
  for(let j of [-1,1]){
   for(let i=-1;i<=1;i++)cyl(deep,i*.341,(.178+rise*(1-i*i))*.5,.152*j,.019,.021,.178+rise*(1-i*i))
   y.path(gold,[[-.356,.178,.152*j],[0,.178+rise,.152*j],[.356,.178,.152*j]],.016,8,5)
  }
 }else if(type==='tree'){
  cyl(0x9c503d,0,.209,0,.044,.085,.416)
  for(let i=0;i<4;i++)ball([leaf,0x9dd854,moss,0x6beac7][i],.155*S(i*2.08),.36+i*.089,.098*C(i*2.08),.182,.196,.176,9)
  for(let a=0;a<6;a++)k.ball(a%2?gold:rose,.201*S(a*1.071),.498+.145*C(3*a),-.141,.039,.051,.037,6)
 }else if(type==='camera'){
  for(let i=0;i<3;i++)rod(gold,[.235*S(2.094*i),0,.233*C(2.094*i)],[0,.343,0],.024)
  box(deep,0,.438,0,.48,.288,.252)
  box(lo,0,.536,0,.497,.063,.277)
  for(let i=0;i<3;i++)cyl([gold,navy,sky][i],0,.417,-.158-i*.035,.123-i*.026,.123-i*.026,.07,24,0,0,PI/2)
  box(bone,.173,.629,0,.091,.087,.084)
  k.box(lemon,-.149,.537,-.139,.098,.048,.012)
 }else if(type==='clock'){
  pin(.35);cyl(deep,0,.424,0,.292,.292,.164,32,0,0,PI/2)
  cyl(bone,0,.424,-.088,.247,.247,.02,30,0,0,PI/2)
  y.tor(gold,0,.424,-.094,.264,.019,true,38)
  for(let i=0;i<12;i++)box(navy,.203*S(i*tau/12),.424+.203*C(i*tau/12),-.1,.017,.041,.019,0,-i*tau/12)
  k.box(cran,0,.082,0,.033,.216,.02);k.box(deep,.06,0,0,.171,.033,.022)
  ax.position.set(0,.424,-.129);animate=t=>ax.rotation.z=-.55*t
 }else if(type==='ship'){
  cyl(lo,0,.091,0,.194,.13,.179,8)
  for(let i of [-1,1])fix(i*.127,.501)
  ball(hi,0,.527,0,.381,.202,.189)
  for(let i=-1;i<=1;i++)box(bone,.13*i,.523,-.176,.014,.096,.025)
  box(deep,-.296,.51,0,.151,.349,.039,0,.4)
  box(deep,.037,.523,-.177,.349,.084,.034)
  for(let i=0;i<3;i++)k.ball(bone,-.06+.1*i,.524,-.201,.026)
 }else if(type==='flag'||type==='sign'){
  pin(.812)
  box(type==='sign'?lo:peach,.157,.606,0,.376,.231,.031)
  box(bone,.121,.604,-.019,.186,.021,.015)
  for(let i of [-1,1])box(bone,.189,.604+i*.022,-.021,.091,.023,.018,0,-i*.55)
  ball(gold,0,.815,0,.042)
 }else if(type==='book'){
  for(let j of [-1,1]){
   box(cran,j*.176,.054,0,.368,.047,.514,0,.21*j)
   box(bone,j*.169,.131,0,.343,.108,.488,0,.21*j)
   for(let i=0;i<6;i++)box(i?navy:lo,j*.153,.19,.173-i*.066,i===4?.143:.241,.014,.009,0,.21*j)
  }
  box(gold,0,.165,-.183,.052,.018,.228)
 }else if(type==='ink'||type==='tools'){
  cyl(deep,0,.116,0,.112,.149,.227,12)
  y.tor(gold,0,.197,0,.126,.017,false,16)
  for(let j of [-1,1]){
   rod(j<0?lo:gold,[0,.1,0],[j*.21,.631,0],.035)
   if(type==='ink'){ball(j<0?peach:0x67edce,j*.202,.571,.022,.081,.197,.022);box(bone,j*.206,.61,-.006,.011,.249,.011)}
   else box(j<0?deep:hi,j*.191,.609,0,.288,.111,.102,0,-j*.35)
  }
 }else if(type==='piano'){
  for(let i of [-1,1])for(let j of [-1,1])cyl(gold,.241*i,.12,.107*j,.021,.031,.242)
  box(navy,0,.25,.04,.58,.123,.329);box(deep,0,.389,.154,.581,.26,.119)
  for(let i=0;i<8;i++){box(bone,-.258+i*.073,.319,-.081,.068,.024,.181);if(i<7&&i!==2&&i!==6)box(navy,-.222+i*.073,.355,-.039,.041,.051,.112)}
  box(iris,0,.521,.153,.617,.031,.164)
 }else if(type==='shelter'||type==='gate'){
  for(let j of [-1,1]){
   cyl(type==='gate'?cran:sea,.281*j,.291,0,.042,.045,.582)
   ball(amber,.281*j,.58,0,.058)

  }
  box(gold,0,.572,0,.74,.069,.18)
  if(type==='gate'){box(cran,0,.705,0,.792,.107,.133);box(gold,0,.641,0,.115,.14,.103)}
  else {box(lo,0,.666,0,.786,.114,.397);box(bone,0,.741,0,.626,.045,.308)}
 }else if(type==='lantern'||type==='bell'){
  for(let i of [-1,1])fix(.277*i,.73)
  rod(deep,[-.278,.73,0],[.278,.73,0],.025)
  for(let i of [-1,0,1]){
   const x=i*.193,h=i?.483:.376
   rod(gold,[x,.732,0],[x,h,0],.009)
   if(type==='lantern')ball(i?lo:peach,x,h,0,.098,.141,.095)
   else {cyl(gold,x,h,0,.038,.094,.168);ball(lemon,x,h-.079,0,.046)}
   k.ball(lemon,x,h-.035,-.066,.051,.06,.06)
  }
 }else if(type==='mill'||type==='tower'){
  cyl(bone,0,.243,0,.103,.163,.486)
  cyl(lo,0,.211,0,.147,.158,.09,16)
  cyl(gold,0,.483,0,.152,.161,.054)
  cyl(lo,0,.721,0,.018,.169,.17)
  if(type==='mill'){
   box(bone,0,.587,0,.218,.182,.188)
   for(let j=0;j<4;j++){
    let a=j*PI/2
    k.box(j%2?sea:hi,.141*S(a),.141*C(a),0,.112,.286,.041,0,-a)
   }
   k.ball(amber,0,0,0,.061)
   ax.position.set(0,.574,-.145);animate=t=>ax.rotation.z=t*1.32
  }else{
   cyl(lemon,0,.58,0,.096,.103,.171);k.box(bone,0,0,.117,.079,.088,.039)
   ax.position.y=.58;animate=t=>ax.rotation.y=t*2.203
  }
 }else if(type==='bloom'){
  plant(-.202,.054,rose,.115,0);plant(.196,.023,hi,.108,1);plant(0,-.155,bone,.149,2)
  animate=t=>ax.rotation.z=.067*S(t*1.72)
 }else if(type==='umbrella'){
  pin(.576)
  for(let i=0;i<10;i++)y.sheet(i%2?hi:lo,4,3,(u,v)=>{let a=tau*(i+u)/10;return [.337*S(a)*v,.694-.22*v*v,.337*C(a)*v]})
  ball(gold,0,.709,0,.033)
 }else if(type==='bird'){
  pin(.389);ball(hi,0,.39,0,.191,.16,.128);ball(lo,.104,.511,0,.133)
  ball(navy,.149,.528,-.11,.03);cyl(gold,.25,.49,0,.003,.066,.131,7,0,-1.57)
  for(let j of [-1,1])k.ball(bone,-.07,.441,j*.138,.174,.088,.079)
  animate=t=>ax.rotation.x=.23*S(t*6)
 }else if(type==='heart'){
  pin(.327);box(bone,0,.423,0,.565,.362,.088)
  for(let j of [-1,1])rod(gold,[j*.272,.59,-.049],[0,.421,-.049],.014)
  ball(cran,0,.396,-.05,.073,.079,.025)
 }else if(type==='sea'||type==='wind'){
  for(let i=0;i<4;i++){
   let xy=Array.from({length:9},(_,k)=>[-.321+.079*k,.135+i*.082+.066*S(k+i),.044*i])
   y.path(i%2?sky:sea,xy,.027,19,5)
   for(let j of [1,7])fix(xy[j][0],xy[j][1],i*.044)
  }
 }else if(type==='rain'){
  for(let j of [-1,1])fix(j*.126,.51)
  for(let i=0;i<5;i++)ball(bone,(i-2)*.102,.61+.05*C(i+1),0,.138,.136,.121)
  for(let i=0;i<6;i++)k.ball(sky,(i-2.5)*.087,.273+.089*C(i*3),-.04,.024,.077,.035)
  animate=t=>ax.position.y=.094*C(t*4)
 }else if(type==='notes'){
  for(let i=0;i<3;i++){
   const x=i*.195-.195,z=.42+.078*S(i*2.4)
   fix(x,z);ball(i?lo:peach,x-.053,z-.184,-.044,.074,.059,.055)
   box(hi,x,z-.057,0,.03,.211,.036)
   box(gold,x+.04,z+.04,0,.126,.041,.03,0,.42)
  }
 }else if(type==='ribbon'){
   pin(.37);for(let j of [-1,1]){
    y.tor(lo,j*.157,.45,0,.141,.055,true,19)
    box(lo,j*.117,.267,0,.098,.331,.058,0,j*.368)
   }
   ball(hi,0,.411,0,.088)
 }else throw Error('Unscored instrument '+type)
 const finish=mat({metalness:.012,roughness:.51})
 draw(root,y,finish);if(k.idx.length)draw(ax,k,glow())
 return {root,run:t=>animate?.(t)}

}
