// Small ceramic dishes and familiar things for the residents' open-door stories.
// Key order is fixed by the first edition's L.foods and L.keeps. Origin is the
// table's contact plane, nominal plate diameter 0.70 m at display scale.
import * as T from 'three'
import {Yard,rng} from '../../footfall/studio/dockyard.mjs'
const {PI:pi,cos:C,sin:S}=Math,turn=pi*2
export const crockery=new T.MeshStandardMaterial({vertexColors:true,roughness:.697,metalness:.038,side:T.DoubleSide})
const red=0xd44732,rose=0xfc878a,sea=0x1b897b,ink=0x183648,fog=0xb8dadd,white=0xfff9e3,lemon=0xffce32,green=0x388343,tan=0xedba72,butter=0xffefaf,cocoa=0x763713,jam=0xad471d,berry=0x963454,crust=0xd78329,jade=0x77b253,sky=0x5192ce,cream=0xffebca,black=0x252837,leaf=0x31765a
function bench(g){
 const X=(...a)=>g.box(...a),V=(...a)=>g.cyl(...a),O=(...a)=>g.ball(...a),R=(...a)=>g.rod(...a),L=(...a)=>g.path(...a)
 const rim=(c,y,r,w=.007)=>g.tor(c,0,y,0,r,w,false,35,8)
 const on=(x,y,z,rot,fn,rz=0,rx=0,scale=1)=>g.in(x,y,z,rot,fn,rz,rx,scale)
 const loop=(c,x,y,z,r,w=.012)=>g.tor(c,x,y,z,r,w,true,29,8)
 const dot=(c,x,y,z,r,h)=>V(c,x,y,z,r,r,h,25,0,0,pi/2)
 return {X,V,O,R,L,rim,on,loop,dot}
}
function floor(obj,key){
 const geom=obj.geometry,B=geom.boundingBox
 const y=-B.min.y
 geom.translate(-(B.min.x+B.max.x)/2,y,-(B.min.z+B.max.z)/2)
 geom.computeBoundingBox();geom.computeBoundingSphere()
 obj.userData={prop:key}
 return obj
}
export function dish(j,accent=sea){
 const g=new Yard(),{X,V,O,R,L,rim,on,loop,dot}=bench(g),u=rng(315+j*79)
 const at=(num,fn,d=1)=>{for(let i=0;i<num;i++)fn(turn*i/num,i,d)}
 const stem=(x,y,z,b=.09)=>{R(cocoa,[x,y,z],[x+b*.24,y+b,z],.012,7);on(x+b*.56,y+b*.84,z,0,()=>O(jade,.015,0,0,.059,.015,.029),.414)}
 const plate=(r=.358)=>{
  V(white,0,.015,0,r*.64,r*.57,.03,32)
  V(cream,0,.046,0,r,r*.67,.049,42)
  V(white,0,.072,0,r*.996,r,.015,42)
  rim(accent,.079,r*.935,.009);rim(tan,.079,r*.828,.004)
  at(12,a=>O(accent,.873*r*S(a),.079,.873*r*C(a),.008,.004,.008,6))
 }
 const bowl=(fill,ht=.246,b=.299)=>{
  V(accent,0,.018,0,.143,.126,.036)
  V(white,0,ht*.36+.015,0,b*.872,.129,ht*.62,39)
  V(accent,0,ht*.826,0,b,b*.856,ht*.373,39)
  rim(cream,ht*.977,b*.991,.012)
  V(fill,0,ht-.004,0,b*.958,b*.96,.014,39)
  rim(cream,ht*.78,b*.934,.005)
  at(20,a=>O(cream,S(a)*b*.951,ht*.87,C(a)*b*.951,.011,.013,.011,6))
 }
 const cold=(liquid,ice=0,level=.456)=>{
  V(leaf,0,.01,0,.221,.222,.019,32);V(cream,0,.024,0,.203,.204,.012,32)
  V(sky,0,.058,0,.148,.154,.066,32)
  V(liquid,0,(level+.073)/2,0,.188,.144,level-.072,32)
  rim(fog,level,.187,.012);rim(white,.087,.146,.007)
  if(ice){
   for(let x=0;x<ice;x++)on(S(x*3.443)*.07,level+.016,C(x*3.443)*.082,.57+x*.83,()=>{X(white,0,0,0,.104,.104,.107);X(fog,0,.057,0,.073,.009,.081)},.27,.41)
  }
  for(let i=0;i<4;i++)O(white,-.061-.004*i,level*.58+.032*i,.16,.011,.027,.01,6)
 }
 const herb=(x,y,z,amount=4)=>{at(amount,(a,i)=>on(x,y,z,a,()=>{O(i%2?green:jade,.046,0,0,.063,.017,.031,10)},.338))}
 const seeds=(x,y,z,n,k,r)=>{for(let i=0;i<n;i++){let a=i*2.399,R=Math.sqrt((i+.5)/n)*r;O(k[i%k.length],x+R*C(a),y+.004*u(),z+R*S(a),.017,.009,.01,7)}}
 switch(j){
 case 0:
  plate();O(crust,0,.171,0,.177,.109,.239,19);O(0xffd36b,0,.223,0,.166,.066,.232,21)
  stem(0,.189,-.201);X(butter,0,.30,.006,.149,.043,.106,.147)
  for(let x of [-.096,.096])O(cocoa,x,.276,.073,.014,.013,.03)
  break
 case 1:
  bowl(0xfac267);at(13,(a,i)=>O([butter,cream,jade,red][i%4],S(a)*(.165+.052*C(i*2.1)),.247,C(a)*(.189+.048*C(i)),.036,.021,.043,9));herb(.017,.248,.011,5);break
 case 2:case 3:case 14:case 21:case 24:case 28:{
  const c=({2:0xd0862d,3:0xf45b77,14:0xffd879,21:0x93d9ef,24:0xe6932e,28:0x6c3420})[j]
  cold(c,j===28||j===24?1:j===2?0:2)
  if(j===2){for(let i=0;i<6;i++)X(butter,i*.03-.067,.464,.028,.009,.013,.122,i*.44);R(tan,[-.082,.391,-.046],[-.193,.641,-.06],.014)}
  if(j===3||j===24){O(j===3?berry:red,-.083,.472,.026,.077);stem(-.083,.539,.026,.067)}
  if(j===3||j===14){R(white,[.09,.421,0],[.165,.688,-.018],.016);for(let i=0;i<7;i++)O(white,S(i*3.4)*.143,.129+i*.042,Math.abs(C(i*3.4))*.158,.016,.016,.016,8)}
  if(j===14)herb(-.038,.479,.055)
  if(j===21)on(-.121,.458,.068,0,()=>{dot(lemon,0,0,0,.114,.026);dot(cream,0,0,.017,.098,.012);dot(0xffdb53,0,0,.025,.089,.006);at(9,a=>R(white,[0,0,.03],[S(a)*.089,C(a)*.089,.03],.003))},-.3,-.307)
  if(j===24)O(fog,.038,.477,-.041,.109,.096,.099,6)
  if(j===28){rim(tan,.454,.158,.019);R(ink,[.115,.393,-.06],[.155,.686,-.143],.01)}
  break}
 case 4:case 12:
  plate();at(3,(a,i)=>on(S(a)*.141,.165,C(a)*.125,a*.44,()=>{
   O(j===4?0xd98423:0xf5aa46,0,0,0,.137,.101,.133,18)
   if(j===4){
    for(let k of [-1,0,1])O(0xffd176,.061*k,.097-.013*Math.abs(k),0,.013,.008,.069)
    for(let k=0;k<7;k++){let a1=k*2.4;O(k%2?green:cocoa,.073*C(a1),.085,.061*S(a1),.012,.012,.012,8)}
   }else{
    for(let k=0;k<5;k++){let b=k*2.4;O(k%2?berry:cocoa,.079*C(b),.077,.076*S(b),.023,.018,.022,8)}
   }
  }))
  break
 case 5:
  plate();for(let s of [-1,1])on(s*.119,.149,0,s*.104,()=>{X(cream,0,0,0,.192,.137,.383);X(0x263d36,0,.003,.022,.201,.145,.128);for(let i of [-1,1]){O(tan,0,.07,i*.133,.073,.008,.047);O(crust,0,.074,i*.152,.047,.006,.023)}})
  break
 case 6:
  plate();for(let i=0;i<9;i++){const a=i*2.389,r=i*.029
   on(S(a)*r,.132-(i*.004),C(a)*r,a,()=>{at(5,b=>on(0,0,0,b,()=>O([rose,0xffb399,0xf05177,0xffdaa7][i%4],.039,0,0,.046,.013,.029)));O(lemon,0,.012,0,.024,.018,.024);seeds(0,.013,0,6,[white],.063)},.145)}
  break
 case 7:case 16:case 18:case 27:{
  const c=j===18?white:j===27?0xeec687:cream
  bowl(c);O(c,0,.235,0,.253,j===18?.026:.096,.25,18)
  for(let i=0;i<66;i++){
   let a=i*2.4,r=Math.sqrt(i/66)*.238,y=.235+Math.sqrt(1-(r/.254)**2)*(j===18?.032:.094)
   on(r*C(a),y,r*S(a),a,()=>O((i%3)?c:j===16?cocoa:j===7?tan:j===18?cream:white,0,0,0,.027,.01,.014,7))
  }
  if(j===7){herb(.03,.334,0,3);R(cocoa,[.212,.235,.023],[.442,.49,.006],.019)}
  if(j===16)seeds(0,.341,0,52,[black,crust,cream],.129)
  if(j===18){O(red,0,.266,0,.057,.046,.063);herb(.076,.27,.092,3)}
  if(j===27)at(4,a=>on(S(a)*.124,.33,C(a)*.124,a,()=>{V(tan,0,.012,0,.067,.052,.053,9);V(lemon,0,.067,0,.016,.068,.065,9)}))
  break}
 case 8:
  plate(.265);V(0x316caa,0,.235,0,.149,.144,.337);V(0x517dd1,0,.433,0,.078,.149,.108);V(sky,0,.511,0,.079,.079,.067)
  V(white,0,.251,0,.153,.151,.158);O(sky,0,.253,.153,.068,.058,.01)
  V(red,0,.558,0,.096,.096,.049);rim(white,.565,.097,.006);break
 case 9:case 29:
  plate();for(let i=0;i<(j===9?8:5);i++)on(.03*S(i),j===9?.088+.019*i:.101+.039*i,0,i*.49,()=>{
   if(j===9){V(i%2?0x854125:0xb4592c,0,0,0,.194,.206,.019,15);V(0x9d5027,0,.009,0,.174,.166,.004,15);seeds(0,.009,0,18,[cocoa,crust,tan],.171)}
   else for(let m of [-1,1]){X(crust,.049*m,0,0,.089,.042,.363);X(tan,.049*m,.012,0,.084,.007,.354);for(let h=-2;h<=2;h++)X(0xffcf66,.049*m,.023,.06*h,.074,.009,.018,-.324)}
  });break
 case 10:case 22:
  plate()
  for(let i=0;i<10;i++){
   const a=i*2.4,x=.094*C(a),z=.091*S(a),o=i*.018
   on(x,.117+o,z,a,()=>{
    if(j===10)g.sheet(i%3?0xff8d21:0xffac27,21,3,(h,p)=>{const a=h*4.98;return [.097*C(a),.069*S(a)+p*.052,h*.14+.061*S(a)-.062]})
    else {X(0x9a4b28,0,0,0,.281,.049,.041);X(lemon,0,.011,.013,.265,.039,.035)}
   },.205)
  }
  break
 case 11:case 23:
  if(j===11){bowl(tan,.152,.299);at(6,a=>O(white,.162*S(a),.185,.16*C(a),.072));O(white,0,.197,0,.089);herb(.075,.255,.043);for(let i=0;i<7;i++)X(lemon,.056*S(i*3.1),.289,.045*C(i),.014,.013,.07,i*.64)}
  else{
   plate();for(let a of [-1,0,1])on(a*.126,.149,0,.05*a,()=>{R(tan,[0,0,-.23],[0,0,.305],.011);for(let i of [-1,0,1]){O(cream,0,0,i*.125,.067);O(0x6a4538,0,.045,i*.125,.061,.032,.062);seeds(0,.077,i*.125,6,[cream,black],.042)}})
  }
  break
 case 13:
  plate();X(tan,0,.101,0,.39,.043,.349,.31);O(cream,0,.167,0,.221,.079,.189);for(let i of [-1,0,1])on(i*.117,.238-.024*Math.abs(i),0,i*.51,()=>{V(cream,0,.021,0,.031,.048,.079);O(i?cocoa:crust,0,.057,0,.073,.045,.076);O(butter,.079,.003,.066,.048,.035,.037)});herb(.023,.25,.112);break
 case 15:
  plate();X(crust,0,.136,0,.374,.116,.383,-.082);X(0xffce74,0,.194,0,.339,.021,.341,-.082)
  for(let i=0;i<4;i++)L(0xd37921,[[-.15,.211,.091-i*.061],[-.019,.212,.135-i*.061],[.131,.211,.102-i*.061]],.012,11,6);X(butter,.032,.24,.03,.139,.042,.129,.315);break
 case 17:
  plate();O(red,0,.22,0,.176,.159,.193,19);V(tan,0,.326,0,.151,.168,.026);V(jam,0,.346,0,.09,.094,.012)
  X(butter,.051,.367,.021,.072,.03,.069);stem(0,.339,0,.087);seeds(.034,.391,.033,6,[white],.059);break
 case 19:
  bowl(0xbd692a,.192,.308)
  for(let i=0;i<8;i++)L(i%3?cream:tan,Array.from({length:10},(_,m)=>{let a=m*.751+i;return [S(a)*(.103+i*.017),.205+.023*C(a*4+i)+.019*(7-i),C(a)*(.105+i*.017)]}),.016,20,6)
  herb(.011,.367,0);R(0xc0813c,[-.321,.211,.173],[.391,.211,.225],.012);R(0xc0813c,[-.321,.209,.215],[.392,.209,.276],.013);break
 case 20:case 25:
  plate();V(j===20?0xdc9d40:0xf9cc53,0,.19,0,.151,.2,.221,j===25?32:12);V(j===20?0xb97423:0x974124,0,.307,0,.155,.154,.032,27)
  if(j===25){for(let i=0;i<4;i++)O(white,0,.343+i*.023,0,.073-i*.011,.022,.067-i*.01);O(red,.041,.448,.013,.041);stem(.041,.473,.013,.061)}
  else herb(0,.336,0,3)
  break
 case 26:
  plate();at(3,a=>on(.134*S(a),.153,.124*C(a),a,()=>{O(0xffd5bc,0,0,0,.138,.095,.134,16);O(rose,0,.051,.007,.108,.058,.113,16);O(0xffebb8,0,.096,0,.046,.028,.055)}));herb(0,.238,0);break
 case 30:
  plate();for(let x of [-1,1])on(x*.143,.076,0,-x*.16,()=>{
   g.sheet(white,16,22,(k,m)=>{const w=.139*(1-.749*k),a=m*turn;return [w*S(a),k*.242,w*C(a)*.87]})
   O(white,0,.231,0,.045,.037,.041)
   O(leaf,0,.086,.091,.101,.113,.026)
   for(let i=-2;i<=2;i++)R(green,[0,.072,.118],[i*.042,.129-.016*Math.abs(i),.104],.008)
  });break
 case 31:
  plate()
  for(let s of [-1,1])on(.133*s,.134,0,s*.312,()=>{O(white,0,0,0,.115,.074,.168,20);O(0xffa918,0,.062,.01,.089,.046,.107,18);O(lemon,0,.092,.007,.057,.019,.059,15);seeds(0,.109,.009,5,[white],.044)})
  herb(.024,.216,-.149);break
 default:throw Error('食卓の献立 '+j)
 }
 return floor(g.mesh(crockery,'好物 '+j),'F'+String(j).padStart(2,'0'))
}


// Display the older objects upright, on a real pair of small wooden supports when needed.
export function heirloom(j,accent=sea){
 const g=new Yard(),{X,V,O,R,L,rim,on,loop,dot}=bench(g)
 function easel(w=.52){
  for(const x of [-1,1]){
   X(cocoa,x*w*.351,.041,.013,.04,.082,.203)
   X(crust,x*w*.344,.058,.085,.044,.061,.05)
   X(cocoa,x*w*.324,.171,-.061,.032,.329,.045)
  }
 }
 function board(w=.62,h=.434,c=tan,inner=white){
  easel(w);X(c,0,h/2+.079,0,w,h,.057);X(inner,0,h/2+.079,.031,w-.052,h-.055,.013)
 }
 function bird(x,y,r,c){
  L(c,[[x-r,y,.057],[x-.44*r,y+.021,.061],[x,y-.019,.061],[x+.38*r,y+.021,.061],[x+r,y,.057]],.008,10,6)
 }
 switch(j){
  case 0:
   board(.616,.433,crust,0xffcc9b)
   for(let i of [-1,0,1]){X(white,i*.141,.29,.044,.009,.365,.012);X(white,0,.29+i*.089,.045,.561,.008,.01)}
   for(let i of [-1,1])for(let k of [-1,1])loop(accent,.199*i,.286+.135*k,.054,.03,.007)
   X(red,0,.289,.052,.192,.067,.009,.03,-.071);break
  case 1:
   easel(.47)
   on(0,.277,0,0,()=>{dot(accent,0,0,0,.216,.068);loop(butter,0,0,.037,.187,.015)
   for(let i of [-1,1])for(let s of [-1,1])dot(ink,i*.054,s*.049,.039,.023,.019)
   R(rose,[-.054,-.049,.062],[.054,.049,.064],.013);R(rose,[-.054,.049,.062],[.054,-.049,.064],.013)},-.264,.117)
   break
  case 2:
   for(let s of [-1,1]){
    for(let t of [-1,1])X(cocoa,s*.167,.121,t*.153,.038,.25,.045)
    X(crust,.172*s,.394,-.155,.036,.341,.048)
   }
   X(tan,0,.241,0,.419,.046,.408);X(crust,0,.504,-.151,.418,.112,.046);X(white,0,.499,-.125,.315,.024,.013);break
  case 3:
   V(accent,0,.092,0,.221,.149,.182,28);V(cream,0,.214,0,.173,.219,.072,28)
   for(let i of [-1,1])loop(tan,i*.207,.185,0,.062,.021)
   V(white,0,.267,0,.177,.196,.048,28);rim(rose,.258,.193,.01)
   for(let i=0;i<15;i++)if(i!==1){let a=i*turn/15;X(accent,.17*S(a),.305,.17*C(a),.079,.043,.034,a)}
   V(cocoa,0,.323,0,.151,.177,.036);V(tan,0,.371,0,.062,.051,.071)
   L(0xefa62a,[[.078,.312,.154],[.069,.244,.181],[.113,.182,.19],[.081,.119,.177],[.106,.052,.134]],.009,16,7)
   break
  case 4:case 10:{
   board(.649,.493,j===4?tan:cocoa,cream)
   X(j===4?sky:0x758594,0,.325,.047,.508,.345,.009)
   if(j===4){
    dot(lemon,.114,.422,.059,.052,.01)
    X(sea,0,.204,.056,.509,.102,.008)
    for(let i=-3;i<=3;i++){const a=i*.067,h=.059+.031*C(i*3.8)
     X(i%2?cream:0xffb651,a,.247+h/2,.061,.058,h,.009)
     X(red,a,.26+h,.069,.06,.019,.01)
    }
    bird(-.115,.415,.069,white)
    X(cocoa,0,.324,.075,.013,.345,.012);X(cocoa,0,.35,.075,.511,.013,.012)
   }else{X(0xf5debc,0,.343,.056,.224,.162,.01);X(0xb6a392,0,.219,.061,.497,.012,.007);O(white,.162,.286,.055,.039,.076,.008)}
   X(red,.162,.457,.064,.135,.048,.023,0,-.17);break}
  case 5:
   easel()
   const a=[-.26,.093,0],b=[.261,.093,0],c=[-.246,.49,0]
   R(tan,a,b,.041);R(tan,b,c,.041);R(tan,c,a,.041)
   for(let i=0;i<12;i++)X(cocoa,-.206+i*.039,.079,.039,.008,i%3?.029:.045,.009)
   break
  case 6:
   V(0x135280,0,.164,0,.232,.231,.328,34);rim(cream,.032,.235,.011);rim(butter,.299,.235,.014);rim(red,.252,.231,.008)
   V(accent,0,.353,0,.249,.245,.057,34);rim(cream,.373,.242,.009)
   dot(butter,0,.153,.229,.071,.024);dot(red,0,.153,.239,.049,.021)
   X(cream,.069,.364,0,.061,.057,.489);X(red,.069,.327,.24,.044,.146,.017)
   break
  case 7:
   board(.61,.408,cocoa,0xcda077)
   loop(cocoa,-.145,.287,.061,.061,.025);R(cocoa,[-.084,.289,.06],[.189,.289,.06],.023)
   for(const x of [.078,.126,.178])X(cocoa,x,.244,.06,.023,.084,.034)
   X(tan,0,.157,.044,.42,.016,.018);break
  case 8:
   easel(.618);X(cream,.062,.218,.005,.499,.23,.017,.013,.072);X(0xb75432,0,.181,.037,.558,.177,.052)
   X(tan,0,.097,.066,.521,.009,.011);X(sea,.174,.281,.022,.093,.037,.013)
   for(let i=-3;i<=3;i++)X(butter,.059*i,.178,.071,.027,.006,.01)
   dot(lemon,-.18,.218,.069,.021,.019);break
  case 9:
   easel(.342);O(0x2258a2,0,.265,0,.151,.159,.049)
   for(let i=0;i<4;i++)O(sky,(i-1.5)*.071,.373,0,.039,.122-.014*Math.abs(i-1),.034)
   on(-.14,.251,0,0,()=>O(0x2258a2,-.023,0,0,.056,.111,.043),.69)
   X(sky,0,.138,0,.241,.135,.098);X(white,0,.106,0,.252,.036,.117)
   loop(cream,.034,.267,.051,.036,.007);break
  case 11:
   board(.623,.394,0x85573f,0xdeb789)
   on(.003,.276,.057,0,()=>{O(cocoa,-.141,0,0,.089,.068,.032);O(crust,-.14,0,.022,.065,.047,.018);R(cocoa,[-.061,0,0],[.211,0,0],.021);O(cocoa,.212,0,0,.031,.023,.022)},.34)
   break
  case 12:
   for(let s of [-1,1]){R(ink,[s*.094,.118,0],[s*.149,.007,0],.023);on(s*.155,.441,0,0,()=>{V(red,0,0,0,.048,.109,.093);V(tan,0,.05,0,.024,.024,.052)},-s*.671)}
   dot(red,0,.248,0,.219,.192);dot(cream,0,.248,.102,.18,.025);loop(crust,0,.248,.116,.181,.015)
   for(let i=0;i<12;i++)on(0,.248,.122,0,()=>X(ink,0,.146,0,.011,.026,.012),i*pi/6)
   R(ink,[0,.249,.127],[.088,.266,.129],.012);R(ink,[0,.25,.131],[-.081,.343,.13],.009);dot(red,0,.248,.142,.019,.013)
   break
  case 13:
   easel();for(let i=-3;i<=3;i++){
    X(i===-3?cocoa:i%2?crust:tan,i*.061,.256,0,.057,.367,.041)
    for(let j of [-1,1])X(ink,.184*j,.256,.025,.015,.361,.013)
   }
   O(0x663c26,-.124,.335,.016,.073,.056,.018);break
  case 14:case 15:case 18:
   board(.627,.448,tan,j===15?crust:cream)
   if(j===14){L(sky,[[-.201,.442,.056],[-.143,.333,.051],[.122,.286,.051],[.216,.166,.051]],.024);for(let i=-2;i<=2;i++)X(leaf,i*.086,.294,.059,.013,.326,.008,0,.23);X(red,0,.298,.066,.423,.018,.009,0,.154);dot(red,.064,.303,.071,.027,.018)}
   if(j===15){for(const i of [-1,1]){loop(cream,.093*i,.246,.053,.063,.01);R(cream,[0,.274,.06],[.091*i,.399,.06],.008)}bird(0,.222,.048,white)}
   if(j===18){for(let i=0;i<4;i++){O(i%2?red:green,-.188,.396-.067*i,.049,.017);X(cocoa,-.038+.028*S(i),.396-.067*i,.046,.191+.045*C(i),.011,.017);X(crust,.181,.396-.067*i,.046,.054,.015,.013)}X(red,0,.463,.052,.133,.013,.02)}
   break
  case 16:
   board(.627,.402,tan,0xf8d7a8)
   on(0,.275,.072,0,()=>{for(let s of [-1,1]){
    X(s===1?red:sky,s*.075,0,0,.154,.068,.063);V(butter,s*.168,0,0,.037,.011,.039,8,0,s*pi/2)
    V(s===1?red:sky,s*.204,0,0,.009,.003,.046,7,0,s*pi/2)
   }},-.4)
   break
  case 17:case 19:
   easel(.34)
   X(j===17?butter:accent,0,.236,0,.249,.321,.045);X(j===17?tan:cream,0,.127,.026,.227,.014,.014)
   loop(cocoa,0,.349,.029,.025,.009)
   L(red,[[-.008,.34,.041],[-.086,.456,.051],[0,.498,.02],[.095,.425,-.012],[.008,.331,.037]],.009,21)
   if(j===17){for(let i=0;i<4;i++)X(ink,0,.189+i*.029,.026,.081+.046*S(i),.009,.009,0,-.032)}
   else{on(0,.232,.031,0,()=>{X(lemon,0,0,0,.099,.099,.011);X(red,0,0,.008,.057,.057,.014)},.785)}
   break
  default:throw Error('荷物 '+j)
 }
 return floor(g.mesh(crockery,'前の家から '+j),'M'+String(j).padStart(2,'0'))
}