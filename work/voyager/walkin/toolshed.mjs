// Miniatures cut from the same vertex-coloured geometry as the station streets.
// Y is up. Every item is fitted to a real counter by its measured lower bound.
import * as T from 'three'
import {Yard} from '../../footfall/studio/dockyard.mjs'
const {PI,cos,sin}=Math,twice=2*PI
const ink=0x173545,iron=0x4b6676,al=0xd4e7ed,sea=0x23789b,sky=0x7acbfa,ice=0xaeefee,dark=0x20447c,milk=0xfff6da,white=0xfffefb,rose=0xf16663,wood=0xa0512a,sand=0xffc687,terr=0xcb5e34,leaf=0x699736,grass=0x358859,sun=0xf4a125,orange=0xff8226,yellow=0xffdc53,purp=0x8751aa
const tints=[rose,sun,ice,grass,purp,sky,orange]
const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.727,metalness:.059})
export function tool(kind,tone=sea){
 const b=new Yard(),X=b.box.bind(b),O=b.ball.bind(b),C=b.cyl.bind(b),R=b.rod.bind(b),ring=(c,x,y,z,r,d,v=true)=>b.tor(c,x,y,z,r,d,v,26,7)
 const path=(c,p,r=.022)=>b.path(c,p,r,24,6),at=(x,y,z,fn,a=0,r=0,s=1)=>b.in(x,y,z,r,fn,a,0,s)
 const band=(c,y,r,d=.025)=>ring(c,0,y,0,r,d,false)
 const disc=(c,x,y,z,r,d=.06)=>C(c,x,y,z,r,r,d,32,0,0,PI/2)
 const bar=(c,p,q,r=.019)=>R(c,p,q,r,9)
 const board=(w=.77,h=.63,back=wood,face=milk)=>{X(back,0,0,0,w,h,.094);X(face,0,0,.052,w-.06,h-.064,.021)}
 const nail=(x,y,z=.073,c=sun)=>O(c,x,y,z,.024,.024,.016,8)
 const stars=()=>{for(let j=0;j<7;j++){const x=(j-3)*.078,y=.15*sin(j*.95);nail(x,y,.073,j%2?sun:white);if(j)bar(ice,[x-.078,.15*sin((j-1)*.95),.067],[x,y,.067],.006)}}
 const table=(x=.68,y=.383,col=sand)=>{X(col,0,y,0,x,.089,.398);for(let i of [-1,1])for(let j of [-1,1])X(wood,i*(x*.5-.07),y/2,j*.126,.066,y,.065,0,.071*i)}
 const tray=(t=wood,w=.878,d=.51,h=.202)=>{X(sand,0,0,0,w,.065,d);for(let s of [-1,1]){X(t,0,h*.5,s*(d/2-.023),w,h,.046);X(t,s*(w/2-.02),h*.5,0,.044,h,d-.04)}}
 const hinge=(h,r=.216)=>{C(al,0,h,0,r,r,.03,18);band(ink,h-.018,r,.014)}
 const pole=(c=wood,h=.84)=>{C(c,0,h/2,0,.024,.032,h,12);O(yellow,0,h,0,.052)}
 const page=(c,x,y,z,tilt=.0)=>at(x,y,z,()=>{X(c,0,0,0,.437,.562,.033);X(milk,0,.015,.017,.398,.475,.017);X(tone,0,.153,.029,.272,.052,.015);for(let j=0;j<3;j++)X(ink,-.02,.064-j*.068,.031,.228-j*.035,.014,.012)},tilt)
 const fabric=(c,stripe,n=5)=>{for(let j=0;j<3;j++)at(0,.075*j,0,()=>{X(c,0,0,0,.716,.073,.461);for(let x=0;x<n;x++)X(stripe,-.309+x*.057,.004,.001,.019,.077,.468)},0,(j-1)*.09)}
 const tie=(c=rose)=>{for(let s of [-1,1]){ring(c,s*.113,.057,0,.111,.024);bar(c,[0,0,0],[s*.15,-.116,.004],.026)}O(c,0,0,.012,.072)}
 const flag=(c,tr=false)=>{pole(wood,1.07);b.sheet(c,14,4,(u,v)=>[u*.728,.988-(tr?u*.187:0)-v*.421*(tr?1-u:1),.057*sin(u*7.24)]);for(let i=0;i<2;i++)band(ink,.559+i*.444,.035,.012)}
 const flower=(x,y,z,c)=>{bar(grass,[x*.24,0,z*.3],[x,y,z],.015);O(leaf,x*.65+.028,y*.67,z,.114,.039,.055,9);for(let i=0;i<5;i++)O(c,x+cos(i*twice/5)*.098,y+sin(i*twice/5)*.098,z,.081,.082,.043,9);O(yellow,x,y,z+.036,.07,.07,.05)}
 const bud=()=>{for(let i=0;i<3;i++)flower((i-1)*.286,i===1?.919:.775,.082*Number(i===1),[rose,orange,white][i])}
 const pot=(c=terr)=>{C(c,0,.17,0,.276,.212,.333,18);C(wood,0,.348,0,.251,.251,.028,20);band(c,.333,.266,.043);band(c,.028,.213,.018)}
 const pen=(c=yellow)=>{C(c,0,.39,0,.033,.033,.676,7);C(sand,0,.766,0,0,.034,.09,7);C(ink,0,.805,0,.005,.018,.04,7);C(al,0,.044,0,.033,.032,.05,9);O(rose,0,.015,0,.033)}
 const winding=(x=0,y=0,z=0)=>{for(let i of [-1,1])ring(sun,x+i*.118,y+.131,z,.12,.036);X(sun,x,y-.134,z,.078,.408,.07);X(sun,x+.065,y-.291,z,.159,.068,.067)}
 const bulb=(c=yellow)=>{C(ink,0,.102,0,.104,.169,.193,17);band(sun,.168,.137);O(c,0,.378,0,.237,.286,.237,18);band(wood,.638,.153);C(ink,0,.701,0,.087,.186,.113,15)}
 const route=(c=milk)=>{board(.82,.595,ink,c);for(let j=0;j<5;j++){const x=(j-2)*.146,y=j===1||j===2?.099:-.101;nail(x,y,.079,tone);if(j)bar(j<3?rose:sea,[x-.146,j===2||j===3?.099:-.101,.076],[x,y,.076],.017);O(white,x,y,.098,.021)}}
 const gear=()=>{ring(sun,0,0,0,.32,.062);for(let i=0;i<16;i++)at(0,0,0,()=>{X(sun,0,.397,0,.091,.128,.107);if(i%2===0)X(orange,0,.184,0,.046,.264,.065)},i*PI/8);ring(orange,0,0,0,.083,.045);ring(yellow,0,0,.058,.081,.028);for(let i=0;i<4;i++)nail(cos(i*PI/2)*.32,sin(i*PI/2)*.32,.069,milk)}
 const book=(c,w=.474)=>{X(c,0,0,-.059,w,.618,.06);X(milk,0,0,.015,w-.029,.587,.147);X(c,0,0,.102,w,.625,.053);C(c,-w/2,0,.018,.108,.108,.624,14);X(sun,.023,.162,.137,w*.57,.029,.014);X(sun,.023,.093,.137,w*.32,.019,.014)}
 const loop=(c,j,r=.21)=>{ring(c,0,j,0,r,.036,false)}
 const jar=(c,cap)=>{C(c,0,.24,0,.221,.207,.42);O(c,0,.419,0,.223,.091,.222);band(al,.052,.207,.014);C(cap,0,.513,0,.202,.197,.083);C(milk,0,.258,0,.221,.221,.174,24);disc(c,0,.248,.221,.063,.025)}
 const spoke=(x,y,z)=>{ring(ink,x,y,z,.171,.028);for(let i=0;i<8;i++)bar(iron,[x,y,z],[x+.167*cos(i*PI/4),y+.167*sin(i*PI/4),z],.014);disc(sun,x,y,z,.053,.07)}
 const tri=(c,p,q,s,d=.032)=>{bar(c,p,q,d);bar(c,q,s,d);bar(c,s,p,d)}
 switch(kind){
 case 0:bar(wood,[0,0,0],[.352,.89,0],.036);for(let i=0;i<8;i++){const r=.23+i*.088;X(i===6?sand:white,.393*r,r,.024,.23-.066*(i/8),.068,.053,0,.112)}break
 case 1:at(-.325,0,0,()=>pole(ink,1.02));for(let j of [0,1]){b.sheet(j?rose:white,15,3,(u,v)=>[-.31+u*.761,.97-j*.181-.216*u+.052*sin(u*5)-v*.151,.075*sin(u*7)])}break
 case 2:for(let j=0;j<2;j++)at(j*.232-.13,j*.08,j*-.31,()=>{O(0xbf5722,0,.131,0,.397,.184,.238,23);O(0xee8f2f,0,.18,0,.396,.173,.23,20);for(let i=-1;i<=1;i++)at(i*.156,.323-Math.abs(i)*.014,.046,()=>O(sand,0,0,0,.039,.023,.103,10),0,-.197)},.01,.192*j);break
 case 3:O(milk,0,.27,0,.307,.328,.225,17);C(milk,0,.652,0,.165,.075,.168,12);band(wood,.54,.112,.037);for(let j=-2;j<=2;j++)O(sun,.033*j,.288+j*.037,.226,.044,.072,.024,8);break
 case 4:X(wood,0,.195,0,.081,.404,.107);X(al,0,.427,0,.348,.16,.127);for(let j=0;j<8;j++){const x=(j-3.5)*.042;X(sand,x,.603,0,.041,.214,.115);X(sky,x,.745,0,.043,.134+.026*sin(j*3),.121)}break
 case 5:for(let j=0;j<3;j++)path([rose,sun,sea][j],Array.from({length:15},(_,i)=>[.097*sin(i+j*twice/3),i*.055,.095*cos(i+j*twice/3)]),.071);band(wood,.02,.152);band(wood,.747,.152);break
 case 6:for(const i of [-1,1])at(i*.309,0,0,()=>{board(.658,.64,dark,sea);stars()},0,-i*.33);break
 case 7:table(.85,.386);for(let i=0;i<4;i++)X(wood,(i-2)*.166,.431,0,.058,.006,.013,.39*i);break
 case 8:disc(ice,0,0,0,.314,.044);ring(ink,0,0,0,.35,.05);for(let i of [-1,0,1])bar(milk,[-.307,i*.131,.034],[.306,i*.131,.034],.012);X(ink,0,-.448,0,.073,.186,.041);break
 case 9:fabric(sky,white);break
 case 10:winding();break
 case 11:at(0,.392,0,()=>{board(.737,.529,wood,ice);stars()});table(.736,.108,wood);break
 case 12:O(yellow,0,.277,0,.291,.286,.291,18);O(yellow,0,.487,0,.198,.253,.192,18);bar(wood,[0,.612,0],[.047,.839,0],.026);at(-.114,.776,0,()=>O(leaf,0,0,0,.176,.066,.06),-.269);nail(-.103,.326,.266,sand);break
 case 13:for(let i=0;i<6;i++)loop(i%2?0xcf812c:sand,i*.061,.226+i*.019);for(let i=0;i<12;i++)bar(wood,[.22*cos(i*PI/6),0,.22*sin(i*PI/6)],[.318*cos(i*PI/6),.424,.318*sin(i*PI/6)],.019);path(0xcc7d39,[[.312,.266,0],[.308,.58,0],[0,.712,0],[-.308,.58,0],[-.312,.266,0]],.035);break
 case 14:at(0,0,0,()=>{O(al,0,.114,0,.125,.177,.042,15);bar(al,[0,.205,0],[0,.846,0],.029);ring(iron,0,.889,0,.044,.019);O(white,-.027,.175,.024,.029,.056,.021)},-.309);break
 case 15:X(wood,0,.432,0,.084,.868,.071);X(sand,.074,.744,.017,.388,.206,.063);for(let i=0;i<3;i++)X(ink,i*.084,.724,.055,.034,.068,.014);path(grass,[[.085,0,.048],[.064,.264,.052],[.146,.427,.052],[.118,.559,.049]],.02);O(grass,.222,.446,.055,.123,.044,.045);break
 case 16:for(let i of [-1,1])X(wood,.213*i,.422,0,.04,.86,.072,0,.084*i);for(let i=0;i<5;i++)X(sand,0,.108+i*.164,0,.493-i*.026,.039,.063);break
 case 17:jar(0xbc3863,purp);break
 case 18:fabric(0xa6bdd2,white,2);for(let j=0;j<24;j++)O(white,.276*sin(j*3.63),.117,.224,.029,.019,.014,7);break
 case 19:X(sand,0,.491,0,.213,.98,.087);X(sea,-.072,.188,.044,.055,.376,.013);for(let i=0;i<16;i++)X(ink,.063,.039+i*.059,.05,i%4===0?.176:.087,.014,.014);X(rose,-.041,.381,.058,.119,.03,.018);break
 case 20:C(0x5b9484,0,.264,0,.381,.299,.466,24);band(iron,.47,.379,.029);O(0x86ac94,0,.49,0,.404,.089,.405);O(wood,0,.608,0,.077);for(let s of [-1,1])ring(iron,.386*s,.352,0,.091,.027);break
 case 21:flag(rose);break
 case 22:tri(sun,[-.373,0,0],[.373,0,0],[0,.61,0],.064);for(let p of [[-.366,0],[.366,0],[0,.601]]){disc(orange,...p,0,.105,.116);disc(ink,...p,.069,.047,.028)}break
 case 23:tray(wood,.845,.397,.108);for(let j=-1;j<=1;j++)at(j*.242,.108,0,()=>{for(let i=-3;i<=3;i++)at(0,0,0,()=>O([rose,white,yellow][j+1],0,.095,0,.031,.109,.059,9),.21*i)},.11*j);break
 case 24:C(sea,0,.242,0,.225,.276,.477,19);band(ice,.466,.228);ring(sea,-.225,.263,0,.201,.044);bar(sea,[.173,.186,.062],[.597,.602,.062],.044);ring(ice,0,.447,0,.225,.026);break
 case 25:bud();at(0,.395,.062,()=>tie(rose));break
 case 26:pot();for(let i of [0,1]){at(0,.096+i*.135,.238+i*.023,()=>{X(iron,0,0,.013,.166,.031,.037);for(let s of [-1,1])nail(.079*s,0,.035,ink)},-.17)}bar(wood,[0,.044,.218],[.025,.321,.282],.008);break
 case 27:for(let i of [-1,0,1])at(i*.269,0,i*-.079,()=>page([grass,sun,terr][i+1],0,0,0,-i*.127),0,0,.832);break
 case 28:C(sea,0,.26,0,.267,.19,.522,16);band(ice,.523,.274);bud();break
 case 29:gear();break


 case 30:board(.89,.66,sand,white);for(let i of [-1,1])for(let j=-2;j<=2;j++)X(iron,0,i*.128+j*.034,.068,.769,.009,.011);for(let j=0;j<7;j++){const x=(j-3)*.107,y=(j%2?1:-1)*.131+.041*sin(j);O(ink,x,y,.083,.035,.026,.013,8);X(ink,x+.022,y+.066,.083,.014,.133,.014)}break
 case 31:tray(wood,.43,.31,.222);bar(iron,[0,.101,0],[0,.576,0],.034);path(al,[[-.116,.994,0],[-.116,.624,0],[0,.543,0],[.116,.624,0],[.116,.994,0]],.03);break
 case 32:for(let j of [-1,1])at(j*.213,j===1?.06:0,j*.018,()=>{O(white,0,.21,0,.148,.22,.083,13);for(let i=-2;i<=1;i++)O(white,i*.068+.032,.423,0,.042,.177-.019*Math.abs(i),.057,11);at(.125*j,.291,.016,()=>O(white,0,0,0,.062,.136,.059,10),-.529*j);X(sky,0,.053,0,.256,.071,.135)},-.154*j);break
 case 33:C(sun,0,.291,0,.132,.049,.496,19);C(orange,0,.563,0,.22,.118,.105);band(yellow,.646,.199,.046);C(ink,0,.613,0,.154,.138,.027);band(wood,.065,.052,.013);break
 case 34:X(dark,0,0,0,.708,.614,.026);disc(ink,0,.166,0,.319,.073);for(let i=0;i<4;i++)ring(iron,0,.166,.039,.23+i*.019,.004);disc(rose,0,.166,.041,.116,.024);X(dark,0,-.062,.064,.72,.489,.038);X(yellow,0,-.071,.091,.442,.033,.017);break
 case 35:at(0,0,0,()=>book(0x327977,.542));for(let i of [-1,1]){X(i===1?yellow:rose,i*.118,.244,.147,.095,.423,.028,0,i*.036);nail(i*.118,.383,.165,milk)}break
 case 36:page(sand,0,0,-.07,-.107);X(white,.053,-.023,.022,.444,.503,.029,0,.212);for(let j=0;j<6;j++)X(0xf2ead4,.05,j*.052-.139,.043,.28,.022,.018,0,.212);X(tone,.071,-.155,.063,.102,.048,.017,0,.212);break
 case 37:for(let i of [-1,0,1])loop(wood,.083*(i+1),.29);for(let s of [-1,1]){X(sun,s*.105,.102,.277,.035,.197,.028);X(sun,0,.109+s*.078,.277,.224,.034,.035)}X(orange,.073,.107,.301,.193,.023,.026);break
 case 38:table(.77,.216,wood);for(let s of [-1,1])at(s*.159,.48,0,()=>{board(.335,.366,tone,milk);disc(s?sun:rose,.053,.07,.069,.063,.017);O(grass,-.034,-.082,.067,.098,.037,.019,10)},0,s*-.33);X(wood,0,.306,.109,.742,.05,.092);break
 case 39:route();at(.266,-.288,.119,()=>pen(rose),.286);break
 case 40:for(let s of [-1,1])tri(iron,[s*.335,0,-.166],[s*.335,0,.166],[s*.335,.469,0]);C(terr,0,.428,0,.249,.249,.578,22,0,PI/2);bar(iron,[-.429,.428,0],[.404,.428,0],.037);bar(iron,[.403,.408,0],[.403,.27,.111],.026);bar(wood,[.388,.27,.111],[.512,.27,.111],.04);for(let x of [-.225,.225])at(x,.428,0,()=>ring(sun,0,0,0,.25,.017),0,PI/2);break
 case 41:for(let i=-2;i<=2;i++)at(-i*.133,-.035*Math.abs(i),-.033*i,()=>{X([dark,sea,sky,ice,white][i+2],0,0,0,.224,.549,.034);X(milk,0,-.208,.02,.229,.043,.021);nail(0,.188,.028)},.236*i);break
 case 42:route();for(let i of [-1,1])X(sand,i*.127,0,.066,.005,.528,.009);break
 case 43:X(rose,0,.157,0,.692,.296,.556);for(let j=-2;j<=2;j++){X(milk,j*.122,.158,.001,.023,.304,.566);X(milk,0,.311,j*.105,.692,.01,.019);X(milk,0,.148+j*.051,.28,.697,.014,.016)}at(0,.378,0,()=>tie(yellow));break
 case 44:C(rose,0,.208,0,.132,.318,.363,21);band(ink,.054,.32,.021);path(iron,[[0,.348,0],[.061,.593,0],[.24,.712,0],[.362,.715,0]],.036);C(al,0,.38,0,.109,.129,.086);ring(rose,-.199,.321,0,.179,.033);break
 case 45:for(let i=-2;i<=2;i++)at(i*.082,-.017*Math.abs(i),i*.066,()=>{X(i%2?sand:milk,0,0,0,.265,.461,.038);ring(wood,0,.163,.022,.033,.013);for(let j=-1;j<=1;j++)X(j===0?rose:ink,j*.062,-.067,.026,.024,.125,.02)},-.261*i);break
 case 46:C(dark,0,.249,0,.332,.287,.339,25);C(ink,0,.079,0,.288,.292,.124,22);band(sun,.151,.303,.024);O(ink,0,.049,.263,.268,.042,.181,15);disc(sun,0,.261,.302,.073,.022);break
 case 47:for(let i of [-1,1])bar(iron,[i*.266,0,0],[i*.266,.698,0],.021);X(ink,0,.364,0,.859,.39,.094);X(rose,0,.364,-.052,.826,.361,.021);X(grass,0,.364,.052,.826,.361,.018);for(let s of [-1,1]){X(white,0,.36,.067*s,.476,.039,.017);for(let i of [-1,1])X(white,.177*s,.36+i*.051,.068*s,.186,.04,.013,0,i*s*-.645)}break
 case 48:for(let i of [-1,0,1])at(i*.193,0,.069*Number(i===0),()=>{const h=i===0?.63:.349;C(i===1?0x4c9bcc:i===-1?ice:sky,0,h/2,0,.14,.153,h,6);C(i===0?ice:sky,0,h+.103,0,.033,.14,.208,6)},-i*.287);break
 case 49:bulb(yellow);path(wood,[[-.115,.693,0],[-.164,.853,0],[0,.963,0],[.164,.853,0],[.115,.693,0]],.027);break
 case 50:tray(0xc07835,.854,.5,.11);for(let j=-2;j<=2;j++)X(tints[j+2],j*.147,.264,0,.116,.33+.106*cos(j*2),.318,0,-j*.04);break
 case 51:C(white,0,.274,0,.139,.424,.389,22);band(sun,.077,.425,.019);band(orange,.46,.147,.022);C(wood,0,.489,0,.062,.102,.083);O(yellow,0,.066,0,.119);break
 case 52:tray(wood);for(let i=-1;i<=1;i++)for(let j of [-1,1])O(milk,.241*i,.201,.109*j,.181,.106,.141,9);O(yellow,0,.349,0,.132,.182,.132,14);C(iron,0,.508,0,.072,.072,.089);break
 case 53:for(let s of [-1,1])at(.104*s,.13,0,()=>{for(let i=0;i<5;i++)at(0,0,-i*.014,()=>O(i%2?sky:milk,0,.221,0,.064,.247,.036,12),-s*(i*.211+.252));disc(sun,0,0,0,.081,.052)});bar(ink,[-.111,.13,.013],[.112,.13,.013],.026);break
 case 54:at(0,0,0,()=>{C(al,0,.291,0,.028,.004,.583,12);ring(iron,0,.644,0,.058,.017);path(rose,[[-.267,.139,.014],[-.132,.406,.049],[-.14,.654,.022],[0,.628,0],[.196,.476,-.071],[.244,.214,.009]],.019)},-.26);break
 case 55:board(.756,.655,sand,sky);for(let i of [-1,0,1])O(i===-1?leaf:milk,i*.194,.116*sin(i*2.33),.068,.092,.065,.021,9);for(let i of [-1,1])C(sand,.389*i,0,.025,.062,.063,.702,12);path(dark,[[-.334,.131,.079],[0,.109,.084],[.162,-.107,.09],[.274,-.129,.094]],.012);break
 case 56:for(let j=-1;j<=1;j++)at(j*.211,.193*j,.024*j,()=>tie([sea,sun,rose][j+1]),j*.79);break
 case 57:for(let j=0;j<6;j++)loop(j%2?0xd29451:0xe6b273,.077*j,.27);path(sand,[[.21,.341,0],[.348,.254,.064],[.422,0,.214],[.61,0,.182]],.039);break
 case 58:flag(yellow,true);break
 case 59:for(let s of [-1,1])at(s*.45,0,0,()=>pole(wood,.64));for(let j=0;j<29;j++){const p=t=>[(t/29-.5)*.91,.588-.144*sin(t*PI/29),0];bar(j%2?rose:white,p(j),p(j+1),.018)}for(let j=0;j<3;j++)X([yellow,ice,sky][j],.279*(j-1),.33+(j%2?-.051:0),.002,.225,.338,.049,0,.275*(j-1));break

 case 60:disc(sun,0,0,0,.356,.114);ring(orange,0,0,.061,.319,.056);disc(milk,0,0,.072,.301,.022);for(let i=0;i<12;i++)at(0,0,0,()=>X(ink,0,.245,.085,.017,.056,.017),i*PI/6);bar(ink,[0,0,.087],[.15,.122,.087],.02);bar(ink,[0,0,.087],[-.118,.061,.087],.021);C(sun,0,.382,0,.059,.065,.081);ring(sun,0,.47,0,.089,.024);nail(0,0,.116,rose);break
 case 61:for(let j=-1;j<=1;j++)at(j*.312,0,-.051*j,()=>jar([rose,sky,sun][j+1],wood),0,.212*j,.65);break
 case 62:for(let j of [-1,0,1])at(.22*j,.09*Math.abs(j),0,()=>{for(let s of [-1,1])X(sand,.041*s,0,0,.068,.486,.097,0,-s*.104);ring(iron,0,-.035,.055,.052,.015);bar(iron,[-.074,.085,.056],[.061,-.119,.06],.011)},-.38*j);break
 case 63:at(0,0,0,()=>{C(wood,0,.692,0,.031,.029,.809,10);for(let i=-6;i<=6;i++)bar(i%2?0xbc8730:sand,[.029*i,0,0],[.01*i,.383,0],.021);for(let i=0;i<2;i++)X(rose,0,.304-i*.073,0,.223+.065*i,.029,.059)},-.22);break
 case 64:for(let i of [-1,0,1]){at(i*.246,.002,-i*.048,()=>{b.sheet(i===1?sky:sea,11,2,(u,v)=>[.144*cos(u*PI),.144*sin(PI*u),v*.573-.286]);path(dark,Array.from({length:11},(_,k)=>[.15*cos(.1*k*PI),.15*sin(k*PI*.1),.277]),.025)},0,0)}break
 case 65:disc(milk,0,0,0,.327,.089);ring(ice,0,0,.037,.299,.049);ring(sand,0,0,.054,.214,.013);for(let i of [-1,1])for(let j of [-1,1])disc(ink,.074*i,.074*j,.047,.04,.017);for(let i of [-1,1])bar(tone,[i*.074,-.074,.079],[-i*.074,.074,.079],.019);break
 case 66:for(let i=0;i<4;i++)loop(0x297472,i*.07,.238);X(ink,0,.084,.239,.202,.18,.049);X(sun,0,.084,.262,.134,.119,.028);X(ink,0,.084,.276,.033,.163,.049);break
 case 67:board(.808,.649);X(iron,0,.314,.07,.246,.101,.064);O(sky,.083,.134,.076,.199,.081,.021,12);O(sun,-.177,.162,.082,.064,.064,.022);for(let i=0;i<3;i++)O(i%2?grass:leaf,i*.183-.164,-.126,.076,.169,.091,.027,10);at(.31,-.334,.135,()=>pen(rose),.449);break
 case 68:pot(white);band(tone,.236,.255,.022);bar(grass,[0,.333,0],[0,.56,0],.02);for(let j of [-1,1])at(.107*j,.534,0,()=>O(j>0?grass:leaf,0,0,0,.153,.06,.066),.433*j);break
 case 69:fabric(yellow,terr,3);at(.13,.207,0,()=>fabric(sand,milk,3),0,.175,.681);break
 case 70:board(.776,.483,wood,0xe9ac65);for(let i=-2;i<=2;i++){let y=.095*sin(i*1.71);bar(iron,[i*.119,y,.072],[i*.117,y+.078,.18]);O(tints[i+2],i*.119,y+.081,.193,.073,.071,.072,10)}break
 case 71:X(iron,0,0,0,.56,.62,.177);X(ink,0,0,.081,.509,.582,.054);for(let i of [-1,1]){disc(al,i*.109,.111,.115,.094,.05);disc(ink,i*.109,.111,.144,.043,.025)}disc(rose,-.149,-.149,.115,.053,.061);for(let i=0;i<4;i++)X(al,.062,-.212+.035*i,.111,.216,.014,.016);O(iron,0,.322,0,.149,.128,.084);break
 case 72:tray(wood,.89,.539,.112);for(let i of [-1,1])X(wood,i*.131,.087,0,.035,.146,.504);for(let i of [-1,1])for(let j=0;j<5;j++)C(j%2===0?sand:i===1?sun:al,.26*i,j*.035+.053,.03,.109,.109,.032,14);break
 case 73:tray(wood,.79,.54,.369);X(sand,0,.371,0,.801,.069,.55);for(let i of [-1,1])X(iron,i*.273,.182,0,.044,.449,.56);at(.038,.171,.296,()=>{X(milk,0,0,0,.217,.259,.023);X(ink,.022,0,.022,.032,.129,.021);X(ink,-.012,.051,.022,.083,.026,.021)},.206);bar(wood,[0,.426,.253],[.05,.265,.311],.011);break
 case 74:book(0x106159,.455);for(let i=0;i<6;i++)ring(sun,-.222,.231-i*.091,.112,.049,.011);X(rose,.139,.016,.134,.044,.621,.03);at(.309,-.34,.034,()=>pen(sun),-.155,0,.785);break
 case 75:C(milk,0,.386,0,.177,.192,.683,20);hinge(.082,.185);C(tone,0,.777,0,.188,.198,.169,20);band(sand,.699,.198,.019);ring(wood,.196,.427,0,.161,.044);disc(orange,0,.46,.176,.104,.03);break
 default:throw Error('Unknown occupation '+kind)
 }
 const m=b.mesh(mat,'しごとの道具 '+kind)
 const box=m.geometry.boundingBox,center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
 const sc=Math.min(1.001/size.x,.882/size.y,.632/size.z)
 m.geometry.translate(-center.x,-box.min.y,-center.z);m.geometry.scale(sc,sc,sc)
 m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere()
 return m
}


// The inspection lens borrows the game's renderer, so no extra GPU contexts are
// allocated on a phone. It only redraws when the model is moved or the page opens.
export function loupe(renderer){
 const scene=new T.Scene(),r=480,h=286,view=new T.OrthographicCamera(-.984,.984,.984*h/r,-.984*h/r,.02,18)
 const target=new T.WebGLRenderTarget(r,h,{samples:2})
 target.texture.colorSpace=T.SRGBColorSpace
 const cv=document.createElement('canvas');cv.width=r;cv.height=h
 const ctx=cv.getContext('2d'),data=ctx.createImageData(r,h),bytes=new Uint8Array(r*h*4)
 scene.add(new T.HemisphereLight(0xfffdeb,0xf0d1f9,1.57))
 for(const [x,y,z,c,f] of [[-3,5,4,0xfff4d2,2.45],[4,5,-3,0xffbd62,2.53],[5,2,2,0xbde5ff,1.427]]){
  const a=new T.DirectionalLight(c,f);a.position.set(x,y,z);scene.add(a)
 }
 let have=-1,m=null,tint=null
 function draw(canvas,kind,tone,yaw=.4,pitch=.3){
  if(kind!==have||tint!==tone){
   if(m){m.removeFromParent();m.geometry.dispose()}
   m=tool(kind,tone)
   have=kind;tint=tone;scene.add(m)
  }
  m.rotation.y=yaw
  const mid=m.geometry.boundingBox.max.y/2
  view.position.set(0,mid+sin(pitch)*6.2,cos(pitch)*6.2)
  view.lookAt(0,mid,0);view.updateMatrixWorld()
  const was=renderer.getRenderTarget(),col=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
  try{
   renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,view)
   renderer.readRenderTargetPixels(target,0,0,r,h,bytes)
   for(let y=0;y<h;y++)data.data.set(bytes.subarray((h-1-y)*r*4,(h-y)*r*4),y*r*4)
   ctx.putImageData(data,0,0)
   const g=canvas.getContext('2d')
   g.clearRect(0,0,r,h);g.save()
   const floor=h*.5+mid*Math.cos(pitch)*r/1.968
   g.translate(r*.5,floor);g.scale(1,.164)
   const base=g.createRadialGradient(0,0,5,0,0,137)
   base.addColorStop(0,'rgba(24,55,61,.25)');base.addColorStop(1,'rgba(30,66,70,0)')
   g.fillStyle=base;g.fillRect(-142,-148,284,296);g.restore();g.drawImage(cv,0,0)
  }finally{renderer.setClearColor(col,alpha);renderer.setRenderTarget(was)}
 }
 return {draw}
}
