// The picture on each resident's kitchen door follows their hobby.
import {Yard} from '../../footfall/studio/dockyard.mjs'
import {crockery} from './pantry.mjs'
const {sin,cos,PI}=Math
export function placard(parent,hobby,accent,side){
 const b=new Yard(),dark=0x203f49,sea=0x087c78,green=0x5d9343,curry=0xe39727,red=0xe2534a,orange=0xf08232,blue=0x5088bb,paper=0xffedc2,ivory=0xfff8e6,wood=0x703a28,mauve=0x6b5b92
 const box=(x,y,w,h,c=dark,r=0,z=.04)=>b.box(c,x,y,z,w,h,.022,0,r)
 const disc=(x,y,r,c=dark,z=.055)=>b.cyl(c,x,y,z,r,r,.022,26,0,0,PI/2)
 const ring=(x,y,r,c=dark,t=.013,z=.06)=>b.tor(c,x,y,z,r,t,true,27,7)
 const line=(x,y,u,v,c=dark,t=.012,z=.059)=>b.rod(c,[x,y,z],[u,v,z],t,7)
 const poly=(coords,c=dark,t=.011,z=.06)=>{for(let i=1;i<coords.length;i++)line(...coords[i-1],...coords[i],c,t,z)}
 const cloud=(x,y,r,c)=>{disc(x-.079*r,y,.064*r,c);disc(x+.011*r,y+.031*r,.082*r,c);disc(x+.09*r,y,.059*r,c);box(x,y-.017*r,.223*r,.082*r,c)}
 const flower=(x,y,r)=>{for(let i=0;i<5;i++){const a=i*2*PI/5;disc(x+r*cos(a),y+r*sin(a),r*.693,red)}disc(x,y,r*.708,curry,.089)}
 const note=(x,y,r,c=dark)=>{disc(x,y,.039*r,c,.084);line(x+.029*r,y,x+.029*r,y+.157*r,c,.013,.084);line(x+.029*r,y+.157*r,x+.068*r,y+.13*r,c,.015,.084)}
 const bird=(x,y,c=dark)=>{disc(x,y,.104,c);disc(x+.088,y+.07,.06,c);disc(x+.116,y+.079,.011,paper,.079);box(x-.086,y-.011,.18,.049,c,-.267);line(x+.14,y+.059,x+.184,y+.053,curry,.021)}
 const pot=(x,y,c=red)=>{box(x,y,.166,.134,c);box(x,y+.059,.201,.039,curry,0,.061);box(x,y-.078,.138,.025,c)}
 line(-.249,.242,0,.392,wood,.012,.015);line(.249,.242,0,.392,wood,.012,.015)
 b.box(wood,0,0,0,.778,.524,.061)
 b.box(paper,0,.003,.026,.731,.479,.019)
 disc(0,.392,.034,curry,.021)
 for(let x of [-1,1])for(let y of [-1,1])disc(x*.328,y*.206,.014,accent)
 switch(hobby){
 case 0:for(let i=-1;i<2;i++){box(i*.148,0,.127,.23,[blue,curry,red][i+1],-.053*i);box(i*.148,-.046,.108,.013,paper,0,.058);disc(i*.148,.041,.028,ivory,.072)}break
 case 1:for(let i=-2;i<3;i++)box(0,i*.055,.578,.009,sea)
  note(-.193,-.069,.877);note(-.062,-.004,1.03);note(.099,-.047,.73);disc(.229,.085,.037,red);line(.248,.09,.303,.089,curry,.013);break
 case 2:pot(-.079,-.086);line(-.079,-.042,-.079,.096,green,.019);flower(-.079,.096,.051);box(.137,.013,.177,.101,sea,-.104);box(.137,.008,.106,.016,paper,-.104,.072);break
 case 3:for(let i=0;i<3;i++){disc(-.181+.174*i,-.057+.052*i,.087,[sea,blue,mauve][i]);disc(-.202+.174*i,-.023+.052*i,.021,ivory,.081)}break
 case 4:for(let s of [-1,1]){disc(s*.109,0,.112,dark);disc(s*.109,0,.083,blue,.082);disc(s*.122,.04,.022,ivory,.111);line(-.006,.037,.008,.037,dark,.037)}break
 case 5:case 27:{let t=hobby===27;for(let i=-2;i<=2;i++){if(!t){box(i*.102,-.074,.085,.107,[red,green,blue,curry,sea][i+2]);box(i*.102,-.012,.085,.026,dark)}else box(i*.081,0,.043,.111+.131*cos(i*2.9)**2,dark)}
  if(!t){note(-.117,.067,.568);note(.075,.102,.454)}else disc(-.247,.134,.035,red);break}
 case 6:for(let i=-1;i<=1;i++){let x=i*.166;line(x,-.103,x,.145,dark,.015);box(x,.031,.135,.105,[red,curry,sea][i+1],0,.075);for(let y of [-.034,.095])box(x,y,.161,.022,wood,0,.077)}break
 case 7:disc(0,0,.198,ivory);ring(0,0,.175,sea,.016);flower(0,0,.066);break
 case 8:for(let i=-2;i<=2;i++)box(i*.119,-.146,.111,.042,blue)
  for(let s of [-1,1]){disc(s*.089,s*.078,.049,curry);box(s*.091,s*.078-.071,.078,.126,wood,-.193)}
  break
 case 9:box(0,0,.354,.231,red);box(0,.096,.425,.051,dark);box(0,.025,.296,.083,ivory,0,.065);for(const x of [-1,1])disc(.11*x,-.12,.045);break
 case 10:case 16:case 31:for(let s of [-1,1]){box(.119*s,-.027,.242,.237,hobby===31?red:sea,.149*s);box(.118*s,.001,.212,.21,ivory,.149*s,.072);for(let j=-1;j<=1;j++)line(s*.053,-.018+.039*j,s*.174,.012+.039*j,hobby===10?curry:blue,.008,.093)}
  if(hobby===16)box(.042,.089,.033,.156,red,0,.135);if(hobby===31){ring(0,.123,.037,dark,.013,.108);line(0,.087,0,-.11,dark,.013,.108);poly([[-.089,-.043],[0,-.117],[.089,-.043]],dark,.013,.108)}
  break
 case 11:flower(-.04,.01,.108);ring(.093,.055,.109,sea,.015,.102);line(.169,-.026,.259,-.127,dark,.018,.098);break
 case 12:line(-.287,.082,.287,.082);for(let i=-1;i<2;i++){box(i*.157,-.018,.121,.212,[red,blue,curry][i+1]);box(i*.157,.091,.022,.066,wood,0,.089)}break
 case 13:line(0,.031,0,-.163);disc(0,.064,.1,curry);disc(0,.064,.067,ivory,.071)
  for(let j=0;j<4;j++){let x=j<2?.19:-.19,y=j%2?.063:-.079;disc(x,y,.013,dark);line(x-.031,y+.016,x+.021,y-.013)}
  break
 case 14:case 23:for(let j=0;j<4;j++){const x=(j-1.5)*.129,y=hobby===14?j%2?.054:-.063:0
   if(hobby===14){disc(x,y,.043,red);box(x,y-.057,.074,.104,red,j%2?.312:-.312)}
   else{let r=.029+.024*j;disc(x,y,r,[curry,red,blue,sea][j]);disc(x,y,r*.36,paper,.073)}
  }break
 case 15:case 26:case 21:{
  if(hobby===21)poly([[-.246,-.16],[-.246,.14],[.244,.14],[.244,-.142],[-.116,-.142],[-.116,.043],[.116,.043],[.116,-.044],[0,-.044]],sea,.017)
  else{if(hobby===15)ring(0,0,.189,wood)
   poly([[-.256,.017],[-.129,.094],[.028,-.091],[.137,-.011],[.253,.026]],blue,.015)
   for(let [x,y] of [[-.129,.094],[.028,-.091],[.137,-.011]])disc(x,y,.031,red,.091)
   if(hobby===26)for(let i=-2;i<=2;i++)box(.103*i,0,.01,.312,curry)
  }break}
 case 17:box(0,-.022,.313,.241,wood);disc(-.05,.078,.102,wood);disc(.05,.078,.102,wood);box(0,-.025,.251,.198,curry,0,.079);cloud(.061,.014,.624,ivory);break
 case 18:box(0,.062,.441,.129,blue);for(let s of [-1,1])disc(s*.207,.062,.067,blue);box(0,-.091,.146,.057,wood);for(let s of [-1,1])line(s*.063,-.067,.119*s,.026,dark,.009,.075);break
 case 19:disc(0,.036,.175,sea);box(0,.141,.411,.144,paper,0,.081);box(0,.066,.399,.037,dark,0,.093)
  poly([[-.022,.063],[.019,0],[-.03,-.022],[.051,-.114]],curry,.013,.104);break
 case 20:pot(0,-.081,blue);line(0,0,0,.118,green,.013);box(-.059,.105,.135,.059,green,-.41);box(.063,.064,.138,.059,green,.37);break
 case 22:box(0,0,.273,.267,blue,.139);ring(-.048,.068,.04,ivory);ring(.054,-.04,.034,ivory);ring(.073,.085,.017,ivory);break
 case 24:bird(.003,0,wood);line(-.211,-.142,.214,-.142,green,.019);break
 case 25:cloud(-.084,.044,1.01,blue);cloud(.124,-.064,.765,sea);disc(.161,.094,.057,curry);break
 case 28:box(0,0,.332,.278,blue);for(let s of [-1,1]){box(.193*s,0,.023,.305,wood);box(0,.136*s,.419,.018,wood)}
  box(0,0,.021,.279,paper,0,.068);box(0,0,.322,.019,paper,0,.066);disc(.077,.062,.041,curry,.079);break
 case 29:box(-.013,-.074,.264,.134,red);ring(.131,-.067,.048,red,.017);for(let i=-1;i<=1;i++)poly([[i*.075-.019,.029],[i*.075+.021,.086],[i*.075-.002,.156]],sea);break
 case 30:note(-.106,-.109,1.337);note(.103,-.063,1.357);line(-.058,.099,.153,.144,red,.023);break
 default:throw Error('戸札 '+hobby)
 }
 const mesh=b.mesh(crockery,'戸口の絵札');mesh.position.set(side*2.394,.774,-1.292);parent.add(mesh)
 return mesh
}
