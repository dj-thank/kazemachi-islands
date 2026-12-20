import * as T from 'three'
import {Yard} from '../../footfall/studio/dockyard.mjs'
import {crockery} from './pantry.mjs'
import {districts} from './districts.mjs'
const {PI:P,cos:C,sin:S}=Math,Tau=P*2
const night=0x133249,choco=0x673322,brass=0xcd7922,honey=0xffab25,gold=0xffcf44,lime=0x88bc47,ivy=0x167552,sea=0x008d87,blue=0x2874b9,sky=0x7cdde3,milk=0xfff6d3,pink=0xed7068,red=0xc9382d,berry=0x98254f,iris=0x7257a0,white=0xfffef3,black=0x121e30
const hues=[red,honey,sea,night,berry,ivy,blue,night,sea,ivy,red,night,berry,red,blue,night,blue,iris,sea,red,night,red,blue,iris,night,blue,sea,honey,berry,iris,iris,night,blue,ivy,red,sea,blue,ivy,night,berry,red,blue,night,iris,night,ivy,berry,blue,red,ivy,night]
const ground=[milk,milk,0xbee8e1,night,milk,milk,sky,blue,milk,0xffdfa2,0xffe8aa,0x1d3d75,0xb3e1de,0xffedb4,0xc7efea,0xffe8bd,0xb8e8e5,night,milk,milk,0x254d63,0xc2e7de,0xe9f7ff,0x44265a,0xfff1b8,0x203e84,0xc3f5eb,milk,0xbbecea,night,milk,0x105f79,milk,0xffe8a9,night,milk,0xb0dfdf,0xf5ecc2,0x303954,milk,0xffe6b1,0x004e74,night,0xffecbb,0x233355,0xffe5af,0xfce4dd,0x113f61,milk,0xffecb0,0x1b3454]
export function ornament(i){
 if(!districts[i])throw Error('window token')
 const b=new Yard(),hue=hues[i],bg=ground[i]
 const ring=(x,y,r,c=brass,t=.02,z=.06)=>b.tor(c,x,y,z,r,t,true,40,7)
 const box=(x,y,w,h,c=night,rot=0,z=.075,d=.035)=>b.box(c,x,y,z,w,h,d,0,rot)
 const bead=(x,y,r,c=night,z=.102)=>b.ball(c,x,y,z,r,r,r*.53,10)
 const oval=(x,y,w,h,c,r=0,z=.082)=>b.in(x,y,z,0,()=>b.ball(c,0,0,0,w,h,.028,14),r)
 const dot=(x,y,r,c=night,z=.079,d=.036,n=28)=>b.cyl(c,x,y,z,r,r,d,n,0,0,P/2)
 const line=(x,y,u,v,c=night,t=.015,z=.097)=>b.rod(c,[x,y,z],[u,v,z],t,8)
 const poly=(p,c=night,t=.019,z=.097)=>{for(let j=2;j<p.length;j+=2)line(p[j-2],p[j-1],p[j],p[j+1],c,t,z)}
 const arc=(x,y,r,a,length,c,t=.018,z=.107,steps=16)=>{for(let j=0;j<steps;j++){let m=a+length*j/steps,n=a+length*(j+1)/steps;line(x+r*C(m),y+r*S(m),x+r*C(n),y+r*S(n),c,t,z)}}
 const rays=(x,y,r,length,n,c,w=.017,r0=0)=>{for(let j=0;j<n;j++){let a=j*Tau/n+r0;line(x+r*C(a),y+r*S(a),x+(r+length)*C(a),y+(r+length)*S(a),c,w,.11)}}
 const sun=(x,y,r,c=honey)=>{dot(x,y,r,c);rays(x,y,r*1.19,.48*r,8,c,.014)}
 const star=(x,y,r,c=gold,z=.102)=>{
  for(let j=0;j<5;j++){const a=Tau*j/5+P/2;b.in(x,y,z,0,()=>{
   b.sheet(c,1,1,(u,v)=>[r*v,r*(u-.5)*(1-v)*.644,.005]);b.sheet(c,1,1,(u,v)=>[r*v,0,r*(u-.5)*(1-v)*.291])
  },a)}
  dot(x,y,r*.424,c,z,.026,10)
 }
 const pot=(x,y,r,c=berry)=>{box(x,y,.23*r,.114*r,c);box(x,y+.072*r,.282*r,.051*r,night);arc(x,y-.037*r,.098*r,P, P,c,.019,.096)}
 const chair=(x,y,r,c=red)=>{for(let k of [-1,1])line(x+k*.124*r,y-.178*r,x+k*.109*r,y+.194*r,c,.027,.099)
  box(x,y+.153*r,.215*r,.103*r,c);box(x,y-.021*r,.307*r,.054*r,c,0,.117)}
 const flower=(x,y,r,c=red,m=honey,count=6)=>{for(let k=0;k<count;k++){let t=Tau*k/count;oval(x+r*.69*C(t),y+r*.69*S(t),r*.409,r*.246,c,t)}bead(x,y,r*.393,m,.128)}
 const bird=(x,y,r,c=night)=>{oval(x,y,.122*r,.083*r,c);dot(x+.084*r,y+.061*r,.068*r,c);box(x-.119*r,y+.019*r,.152*r,.063*r,c,-.323);box(x+.157*r,y+.058*r,.094*r,.03*r,honey,-.079);bead(x+.106*r,y+.07*r,.015*r,white,.122);oval(x-.023*r,y,.069*r,.034*r,sea,.352,.116)}
 const home=(x,y,r,c=red,wall=milk,z=.074)=>{box(x,y,.212*r,.18*r,wall,0,z);poly([x-.141*r,y+.057*r,x,y+.175*r,x+.141*r,y+.057*r],c,.028,z+.024);box(x+.01*r,y-.027*r,.071*r,.117*r,c,0,z+.025)}
 const cloud=(x,y,r,c=milk)=>{oval(x,y,.182*r,.061*r,c);dot(x-.027*r,y+.036*r,.076*r,c);dot(x+.066*r,y+.025*r,.056*r,c)}
 const waves=(x,y,w,c=sky,s=.052)=>{b.path(c,Array.from({length:14},(_,j)=>[x+(j/13-.5)*w,y+s*S(j*Tau*1.69/13),.103]),.021,22,6)}
 // Front and back are fired as one piece. The origin is the top jump ring.
 const sides=[48,10,48,8,48,12][i%6]
 dot(0,0,.461,brass,-.018,.088,sides);dot(0,0,.434,hue,.011,.066,sides);dot(0,0,.357,bg,.043,.034,52)
 ring(0,0,.364,0xffd476,.012,.06)
 for(let k=0;k<12;k++){const u=k*Tau/12;bead(.398*C(u),.398*S(u),k%3?.011:.019,k%2?milk:gold,.056)}
 ring(0,.493,.072,brass,.023,0);ring(0,-.479,.056,brass,.014,0)
 line(0,-.497,0,-.606,hue,.014,0);b.ball(hue,0,-.605,0,.048,.071,.045,10);b.ball(honey,0,-.685,0,.029,.025,.029,8)
 switch(i){
 case 0:
  for(let j=-2;j<=2;j++){let x=j*.094;box(x,.076,.094,.234,j===-1?blue:j%2?milk:red,.048*j);oval(x,.045-.113,.048,.035,j===-1?blue:j%2?milk:red)}
  line(-.242,.204,.204,.204,night,.023);line(-.19,-.052,-.19,-.211,night,.016);line(.19,-.052,.19,-.211,night,.016);box(0,-.194,.405,.051,choco);break
 case 1:
  sun(.033,.022,.173)
  oval(-.051,-.095,.104,.115,sea,.155,.134);for(let j=-1;j<=2;j++)line(-.065+j*.041,-.075,-.071+j*.06,.041+.091*C(j-1),sea,.022,.143)
  line(-.113,-.101,-.217,.006,sea,.027,.14);box(-.041,-.216,.137,.077,blue,0,.132);break
 case 2:for(let j=-1;j<=1;j++){
  let x=j*.154,y=-j*.038;box(x,y,.126,.318,[choco,honey,brass][j+1],0,.081)
  bead(x,y+.103,.025,night,.116);line(x,y+.134,x*.34,.245,night,.009,.112)
  for(let u=0;u<3;u++)box(x,y-.009-.048*u,.054+.016*C(3*j+u),.017,milk,0,.118)
 }break
 case 3:
  box(0,-.052,.449,.331,milk);box(-.104,-.052,.182,.264,iris,0,.106)
  box(.103,-.052,.182,.264,0xf38940,0,.106);star(-.101,-.007,.084,gold,.148)
  dot(.102,-.054,.067,milk,.139);poly([-.254,.073,0,.241,.256,.073],0xe45842,.041,.15);box(0,-.226,.516,.046,honey,0,.149);break
 case 4:
  box(-.026,-.111,.329,.181,sea,0,.076);box(-.026,-.019,.371,.053,night);ring(.151,-.093,.068,red,.02,.079)
  for(let j=-1;j<2;j++)b.path(j?red:brass,[[-.048+.088*j,.019,.116],[.003+.088*j,.098,.116],[.111+.086*j,.14,.116],[.063+.081*j,.206,.116]],.015,14,7);break
 case 5:box(0,-.022,.219,.337,ivy)
  for(let j of [-1,1])box(0,j*.183,.31,.059,choco)
  for(let j=-2;j<3;j++)box(0,j*.055,.249,.02,lime,.114,.101)
  poly([.088,-.101,.214,-.146,.254,.041],ivy,.018,.12)
  oval(.178,.056,.071,.031,lime,.465,.12);oval(.25,.118,.082,.034,ivy,1.213,.12);break
 case 6:sun(.081,.114,.089);cloud(-.111,.089,.855)
  dot(.043,-.055,.104,honey,.114);box(.043,-.116,.231,.109,honey,0,.109);box(.043,-.164,.285,.048,brass,0,.136);bead(.043,-.214,.04,night,.146);break
 case 7:
  for(let j=0;j<6;j++){let a=j*P/3+P/2;line(0,0,.291*C(a),.291*S(a),white,.024)
   for(let k of [-1,1])line(.167*C(a),.167*S(a),.167*C(a)+.107*C(a+.747*k),.167*S(a)+.107*S(a+.747*k),sky,.017)}
  bead(0,0,.057,gold,.131);break
 case 8:line(0,-.154,0,.266,night,.016);poly([-.206,-.051,0,.237,.208,-.051],blue,.022)
  for(let j of [-1,1])for(let k=0;k<6;k++)box(j*(.048+.014*k),.171-.041*k,.064+.027*k,.05,j>0?red:sea,0,.09)
  box(0,-.114,.488,.082,night);waves(0,-.204,.386,blue,.023);bead(0,.265,.032,honey);break
 case 9:
  b.path(brass,[[-.167,-.228,.068],[-.241,-.094,.068],[.031,-.065,.068],[.076,.131,.068],[.171,.214,.068]],.038,22,7)
  line(-.092,-.121,-.092,.115,choco,.029,.106)
  for(let [x,y,c]of [[-.163,.093,ivy],[-.035,.071,sea],[-.097,.167,lime]])dot(x,y,.096,c,.111)
  chair(.144,-.107,.638,red);break
 case 10:sun(-.094,.129,.092);line(.071,-.247,.071,.105,night,.021)
  for(let j=0;j<5;j++)box(.071,-.046-j*.039,.332-j*.062,.044,[red,honey,sea,blue,night][j],0,.111)
  oval(.071,-.023,.188,.032,iris,0,.146);break
 case 11:home(-.16,-.091,.76,red);home(.147,.077,.82,honey);poly([-.153,-.088,-.095,.143,.061,-.14,.151,.083],sky,.012,.129)
  star(-.095,.145,.083,gold,.153);star(.067,-.141,.066,white,.153);break
 case 12:for(let j of [-1,1])box(j*.174,.09,.14,.134,red,-j*.497)
  box(0,-.021,.297,.405,red);arc(0,.171,.081,P,P,milk,.026,.119)
  for(let j=0;j<3;j++)bead(0,.032-.079*j,.018,gold,.129)
  box(.083,-.06,.065,.064,pink,0,.114);break
 case 13:
  for(let k=-2;k<3;k++)b.in(-.068,-.179,0,0,()=>{box(0,.185,.153,.432,[berry,red,pink,0xf89050,honey][k+2],0,.115+.021*k);box(0,.339,.147,.034,milk,0,.136+.021*k)},.31*k-.335)
  bead(-.068,-.179,.046,night,.203);break
 case 14:
  line(0,-.262,0,.08,choco,.023)
  for(let j=0;j<4;j++)b.in(0,.039,0,0,()=>{box(.069,.106,.083,.187,[blue,sea,pink,honey][j],.371,.091);line(.086,.186,-.01,.002,night,.012,.126)},j*P/2)
  bead(0,.039,.049,gold,.143);break
 case 15:box(0,-.029,.327,.464,night);box(0,-.036,.277,.423,blue,0,.11);ring(0,.068,.068,sky,.019,.156);bead(.081,-.093,.027,gold,.164);box(0,-.242,.403,.052,brass,0,.131);box(0,.2,.391,.046,sea);break
 case 16:cloud(.038,.123,1.1,white);for(let j=-1;j<=1;j++)oval(j*.113,-.014,.018,.054,blue,-.21)
  oval(0,-.158,.249,.066,blue);oval(.028,-.143,.108,.019,white,0,.124);break
 case 17:star(.099,.09,.164,gold,.122);for(let j=-1;j<=1;j++)line(.021-j*.052,.003+j*.056,-.152-j*.068,-.19+j*.049,[pink,sky,white][j+1],.021);break
 case 18:line(0,-.23,0,.22,night,.019);box(0,-.226,.167,.041,night)
  line(-.269,.043,.266,.043,night,.022);box(-.18,.042,.081,.159,sea,-.165);poly([.144,.161,.287,.043,.144,-.072],red,.041,.115);bead(0,.044,.048,honey,.128);break
 case 19:
  ring(0,0,.243,night,.023);poly([-.031,.176,-.031,.014,.14,-.059],red,.024,.117)
  for(let j of [-1,1]){line(-.163*j,.125*j,.13*j,.125*j,sea,.013,.144);box(.131*j,.125*j,.061,.063,sea,.75,.145)}
  bead(-.03,.013,.033,honey,.153);break
 case 20:
  dot(-.067,.017,.221,gold);dot(.007,.087,.18,bg,.112)
  box(.16,-.106,.125,.166,sky,.615,.145);oval(.152,-.111,.033,.037,pink,0,.177);break
 case 21:
  box(0,-.104,.379,.225,brass);box(0,-.119,.071,.217,red,0,.111);for(let k of [-1,1])box(k*.176,.041,.191,.071,honey,-.427*k,.099)
  flower(.015,.156,.088,red,milk,5);line(.015,.124,-.031,-.026,ivy,.013,.105);break
 case 22:box(0,.189,.151,.096,sea);box(0,.243,.167,.045,brass)
  dot(0,-.044,.206,sea);dot(0,-.045,.168,sky,.116);bead(.054,-.017,.07,gold,.139);oval(-.072,-.09,.066,.023,white,0,.151);break
 case 23:
  for(let j=0;j<6;j++)dot(.242*C(j*P/3),.242*S(j*P/3),.051,pink)
  dot(0,0,.212,honey,.092);dot(0,0,.185,brass,.126);line(-.194,-.146,.122,.097,milk,.022,.159)
  oval(.163,.127,.092,.062,milk,.65,.165);break
 case 24:ring(-.11,.05,.13,blue,.027,.08);ring(.115,-.052,.13,red,.027,.102)
  line(-.079,-.083,-.19,-.224,blue,.021);line(.073,.082,.19,.205,red,.021);bead(0,0,.063,honey,.137);break


 case 25:
  waves(0,-.136,.485,sky,.035);waves(0,-.033,.526,milk,.058)
  for(let j=0;j<4;j++)ring(-.181+.098*j,.106+.073*S(j),.029+.009*j,white,.013,.124);break
 case 26:
  for(let j=-2;j<=2;j++)b.in(0,-.183,0,0,()=>{oval(0,.239,.076,.206,j%2?0xe5724d:0xffab51);line(0,.036,0,.395,milk,.012,.117)},j*.386)
  oval(0,-.164,.113,.068,red,0,.127);break
 case 27:
  flower(-.01,.012,.246,gold,choco,9);for(let j=0;j<7;j++)bead(.06*C(j*Tau/7)-.01,.068*S(j*Tau/7)+.008,.011,milk,.174);break
 case 28:
  poly([-.245,-.156,-.056,-.039,.193,-.15],red,.033)
  bird(.032,.102,1.017,blue);line(.025,.006,.024,-.086,choco,.013);line(.092,.048,.098,.273,red,.009,.114)
  for(let k=0;k<3;k++)box(-.187,.067*k,.069,.026,choco);break
 case 29:
  b.in(-.085,-.068,0,0,()=>{box(0,0,.066,.356,honey);box(0,.159,.217,.113,sky);box(-.113,.152,.033,.135,milk)},-.653)
  star(.175,.081,.105,gold);for(let j=0;j<2;j++)line(.13,-.023-.051*j,.222,-.073-.059*j,milk,.011);break
 case 30:
  for(let j=-1;j<=1;j++){const x=j*.153
   box(x,.016,.136,.348,[0xe8c9ed,0xbe8ccc,0x623283][j+1],0,.077)
   box(x,.142,.026,.099,choco,0,.133);box(x,-.092,.13,.021,milk,0,.107)}
  line(-.232,.191,.231,.191,choco,.016);break
 case 31:
  arc(0,-.106,.224,.014,P-.016,gold,.027);for(let j=-2;j<=2;j++)box(.098*j,-.05,.069,.061,milk)
  for(let x of [-.141,.141]){line(x,.038,x,-.135,pink,.027,.111);star(x,.09,.074,white,.142)}
  waves(0,-.167,.474,sky,.025);break
 case 32:
  line(-.121,-.236,.03,.088,ivy,.021);oval(-.111,-.094,.109,.049,ivy,-.422,.099);oval(.063,-.13,.13,.049,lime,.425,.102)
  for(let j of [-1,1])oval(.034+.083*j,.121,.133,.092,blue,j*.587,.113)
  for(let j=-1;j<=1;j++)bead(.047+.054*j,.045-.044*C(j),.032,honey,.157)
  bead(.166,-.134,.044,sky,.14);break
 case 33:dot(.067,.148,.137,ivy);dot(-.096,.141,.112,lime);box(.133,-.036,.038,.305,choco)
  chair(-.068,-.071,.965,red);box(-.028,-.236,.309,.027,ivy,0,.129);break
 case 34:
  oval(.007,-.08,.236,.137,red);oval(.007,-.035,.233,.077,gold,0,.104)
  box(0,-.201,.199,.048,milk,0,.099);for(let j=-1;j<=1;j++){
   let x=.115*j
   b.path(white,[[x,.035,.117],[x-.039,.113,.117],[x,.178,.117],[x+.011,.231-.042*Math.abs(j),.117]],.014,13,6)
  }
  bead(.027,-.047,.056,white,.15);break
 case 35:home(-.084,.022,1.24,berry,honey);home(.141,-.129,.748,blue,sky,.124)
  for(let j=0;j<3;j++)bead(.065+j*.061,.174-j*.043,.026-.003*j,ivy);break
 case 36:
  home(-.026,.144,.897,red,white);b.in(-.026,-.145,.004,0,()=>home(0,0,.897,blue,sky),P)
  waves(0,0,.574,night,.021);break
 case 37:
  for(let k=-1;k<=1;k++){
   const x=k*.188,y=k===1?.039:.084
   line(x,-.193,x,y,ivy,.021)
   flower(x,y,.102,gold,choco,8)
   oval(x+(k===1?-.043:.043),-.083,.071,.025,ivy,k===1?-.633:.633,.117)
   bead(x+(k===1?-.048:.048),y,.021,milk,.16)
  }break
 case 38:
  cloud(-.051,.144,1.076,sky)
  poly([.01,.081,-.091,-.027,.028,-.027,-.078,-.221],gold,.032,.141)
  for(let j=-1;j<=1;j++){line(.108+.044*j,-.155,.162+.044*j,.098,brass,.011)
   bead(.117+j*.051,-.116+(j+1)*.073,.035,white,.126)}break
 case 39:
  for(let j=0;j<5;j++){let x=.039*S(j)
   box(x,-.147+j*.067,.366,.062,[berry,red,pink,0xfc8a3d,honey][j],0,.082)
   bead(x+(j%2?.183:-.183),-.147+j*.067,.033,[berry,red,pink,0xfc8a3d,honey][j])}
  dot(.005,.175,.094,red,.064);break
 case 40:
  ring(0,0,.258,red,.023);rays(0,0,.035,.191,9,brass,.016,.4);bead(0,0,.067,sea,.134)
  bead(.204,.134,.077,honey,.145);bead(-.209,-.131,.045,ivy,.126);break
 case 41:
  for(let j of [-1,1]){box(.13*j,.06,.205,.235,white,-.121*j)
   box(.13*j,-.035,.201,.024,gold,-.121*j,.109);box(.13*j,.171,.04,.085,red,.02,.124)}
  line(-.236,.2,.236,.2,sky,.014,.092);waves(0,-.144,.475,sky,.024);break
 case 42:
  for(let j=0;j<7;j++){
   const x=(j-3)*.071,c=[red,0xff8534,gold,lime,sky,blue,0xd589bc][j]
   if(j!==3)box(x,0,.056,.384-.101*(Math.abs(j)===3),c,-.053*j)
   else{line(x-.022,-.181,x-.022,.184,milk,.006);line(x+.022,-.181,x+.022,.184,milk,.006)}
  }
  bead(0,-.247,.028,lime);break
 case 43:
  dot(0,0,.245,iris);dot(0,0,.212,night,.103)
  arc(-.003,0,.134,P/2,P,0xff933b,.063,.139,21);dot(-.105,-.014,.053,gold,.17);star(.093,.057,.081,milk,.16)
  line(.008,-.201,.008,.222,gold,.017,.172);break
 case 44:poly([-.19,.083,-.062,.19,.035,.039,.175,.156,.196,-.041],sky,.012)
  for(let [x,y]of [[-.19,.083],[-.062,.19],[.035,.039],[.175,.156],[.196,-.041]])star(x,y,.073,gold,.124)
  box(0,-.115,.321,.196,blue,.02,.141);poly([-.167,-.109,0,-.219,.163,-.106],white,.014,.178);break
 case 45:
  for(let j of [-1,1])line(j*.175,-.21,j*.175,.144,choco,.026)
  b.path(ivy,[[-.253,.153,.101],[-.086,.14,.101],[.088,.162,.101],[.239,.107,.101]],.032,15,7)
  for(let j=-2;j<=2;j++)oval(j*.087,.19-.024*Math.abs(j),.071,.034,j%2?ivy:lime,j%2?.673:-.69,.127)
  box(0,.022,.238,.141,red,0,.092);box(0,-.02,.016,.084,milk,0,.113);break
 case 46:
  box(0,0,.455,.373,milk,.039)
  for(let j=-1;j<=1;j++)for(let k=0;k<7;k++){
   const x=.118*j,y=k*.052-.172
   line(x+.032*S(1.56*k),y,x+.031*S(1.56*(k+.78)),y+.044,[sea,red,choco][j+1],.011,.117)
  }
  line(-.105,-.242,.22,.226,blue,.011,.123);ring(.214,.219,.026,gold,.009,.13);break
 case 47:
  for(let k of [-1,1]){
   const h=k===1?.098:.161,x=k*.138,y=k*.041
   oval(x,y,h*.916,h,white);line(x-.036,y-.061,x-.096,y-.142,white,.024)
   for(let j=-1;j<2;j++)bead(x+j*h*.439,y,.018,blue,.142)
  }waves(0,-.189,.428,sky,.029);break
 case 48:
  box(0,0,.44,.41,red)
  line(-.179,-.183,.166,.181,milk,.011,.119)
  for(let j=0;j<6;j++){let x=-.165+.061*j;line(x-.041,x+.034,x+.039,x-.028,gold,.022,.153)}
  ring(.149,.155,.082,gold,.012,.157);break
 case 49:
  for(let k=0;k<2;k++){const x=k?.102:-.104,c=k?red:ivy
   oval(x,0,.092,.216,c,k?.55:-.527,.09+.035*k)
   line(x+(k?.109:-.109),-.205,x+(k?-.095:.095),.174,milk,.009,.171)
   for(let j=-1;j<=1;j++){let a=x+(k?-.049:.049)*j;line(a,j*.08,a+.051,j*.08+.051,milk,.008,.168)}
  }break
 case 50:
  chair(.072,-.042,1.18,honey);dot(-.129,.029,.061,milk,.131);ring(-.18,.031,.038,milk,.011,.125)
  box(-.134,-.042,.169,.027,sky,0,.152);star(-.089,.197,.075,milk)
  box(.079,.126,.153,.028,red,0,.151);break
 default:throw Error('window')
 }
 const mesh=b.mesh(crockery,districts[i][1])
 mesh.geometry.translate(0,-.493,0);mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere()
 mesh.userData={prop:'W'+String(i).padStart(2,'0')}
 return mesh
}
export function atWindow(host,h){
 const reg=[Math.ceil(h.me.origin/10),Math.ceil(h.me.t/10)]
 const rig=[-1,1].map((side,j)=>{
  const i=reg[j],m=ornament(i),thread=new Yard(),x=side*.755,y=3.114,z=-1.191
  const cord=j?red:blue
  const size=.469,drop=.294+.032*j
  thread.in(0,0,0,P/2,()=>thread.tor(brass,0,0,0,.053,.012,true,28,8))
  thread.rod(cord,[0,-.045,0],[0,-drop,0],.013)
  thread.ball(brass,0,-drop+.021,0,.029,.029,.026)
  const swing=thread.mesh(crockery,j?'今の家の赤い糸':'前の家の青い糸')
  swing.position.set(x,y,z);m.position.set(0,-drop,0);m.scale.setScalar(size)
  swing.add(m);host.add(swing)
  const shot=[x,y-drop-.279,z+.031,1.194,.014,.031*side,7.48]
  return {swing,i,m,shot,side}
 })
 function tick(t,reduced){
  const gust=.57+.32*S(.74*t+.73)+.11*C(1.43*t)
  for(let r of rig){
   const a=2.61*t+.241*r.side+.091*(r.i%9)
   r.swing.rotation.z=reduced?0:.053*gust*S(a)
   r.m.rotation.y=reduced?0:(.153+.061*gust)*C(1.864*t+.742+r.i)+.012*r.side
  }
 }
 return {tick,rig,shots:rig.map(q=>q.shot)}
}