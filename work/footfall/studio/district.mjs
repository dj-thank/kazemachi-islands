import {tau,sin,cos,pi,group,C,hues,place,box,ball,cyl,rim,arc,rod,curve,plate} from './structures.mjs'
const {ink,nav,white,pearl,ice,lilac,red,coral,orange,gold,lemon,blue,teal,mint,green,pink,plum}=C
export const district=[]
function def(id,name,fn,category='街と建築'){district.push({id,name,category,make:()=>{let p=group();fn(p);return p}})}
def('house','青い屋根の庭付き住宅',p=>{
 box(p,green,0,.06,0,5.12,.12,4.42);box(p,white,0,1.34,-.32,4,2.53,2.54)
 plate(p,pearl,[[-2,2.59],[2,2.59],[0,3.84]],-1.59,2.54)
 for(let d of [-1,1]){
 box(p,blue,d*1.085,3.21,-.32,2.66,.18,3.12,0,-d*.554)
 box(p,white,d*1.085,3.21,1.25,2.66,.13,.11,0,-d*.554)
 box(p,nav,d*1.22,1.56,.972,1.04,1.14,.13)
 for(let j of [-1,1])box(p,mint,d*1.22+j*.213,1.56,1.05,.37,.97,.046)
 box(p,coral,d*1.22,.92,1.13,1.19,.24,.33)
 for(let j of [-1,0,1])ball(p,gold,d*1.22+j*.31,1.11,1.14,.165,.153,.151,9)
 for(let k=0;k<4;k++){box(p,white,d*(1.12+.389*k),.44,1.93,.29,.72,.1);box(p,pearl,d*1.7,.44,1.92,1.8,.13,.16)}
 }
 for(let j of [-1,1]){
 for(let k=0;k<10;k++)box(p,k%2?teal:ice,j*(.108+.217*k),3.937-.135*k,-.32,.039,.056,3.129,0,-j*.554)
 box(p,teal,j*2.016,1.62,-.32,.056,1.033,1.21);box(p,pearl,j*2.051,1.62,-.32,.05,1.06,.058)
 for(let k=-1;k<=1;k++)box(p,nav,j*2.06,1.62+k*.48,-.32,.056,.05,1.22)
 box(p,coral,j*1.23,2.29,1.163,1.31,.094,.62,0,0,.33)
 }
 rod(p,nav,[-1.54,3.95,-.86],[-1.54,2.95,-.86],.036);plate(p,orange,[[-1.545,3.94],[-1.545,3.52],[-2.41,3.72]],-.87,.055)
 box(p,red,.98,3.61,-1,.39,1.11,.51);box(p,orange,0,1,1,.84,1.81,.19);ball(p,gold,.23,1,1.11,.067);box(p,pearl,0,.13,1.58,1.14,.09,1.24);rim(p,teal,0,3,1,.29,.058,true)
})
def('car','柚子色の小型車',p=>{
 box(p,gold,0,.74,0,1.84,.682,3.37);ball(p,orange,0,.79,.15,1,.39,1.85)
 box(p,nav,0,1.3,-.24,1.62,.84,1.89);box(p,gold,0,1.76,-.24,1.74,.147,2.1)
 for(let j of [-1,1]){
 box(p,teal,j*.379,1.414,.722,.693,.53,.063)
 for(let d of [-1,1]){
 box(p,teal,j*.823,1.414,d*.454-.24,.048,.49,.787)
 for(let [r,c,x] of [[.398,ink,.921],[.259,pearl,1.079],[.13,teal,1.117]])cyl(p,c,j*x,.399,d*1.06,r,r,.195,24,0,pi/2)
 }
 ball(p,lemon,j*.598,.748,1.728,.199,.165,.131,14);ball(p,red,j*.601,.77,-1.673,.154,.162,.083)
 }
 for(let j of [-1,1]){box(p,white,j*.42,1.865,0,.075,.072,2.4);box(p,ink,j*.851,.97,0,.212,.073,.34);box(p,ice,j*.88,1.39,.56,.367,.132,.146);for(let k=0;k<7;k++)box(p,white,j*.263*k-.053*j,.464,1.747,.044,.12,.039)}
 box(p,orange,0,2.109,-.41,1.29,.378,.862);box(p,white,0,2.189,-.41,1.31,.09,.886);for(let j of [-1,1])box(p,nav,j*.414,2.112,-.41,.067,.453,.92)
 box(p,nav,0,.54,1.787,.71,.17,.075)
},'市と暮らし')
def('sofa','貝殻ソファ',p=>{
 for(let d of [-1,1]){
 for(let j of [-1,1])cyl(p,nav,d*.93,.135,j*.348,.059,.066,.27,8)
 ball(p,coral,d*1.07,.54,0,.24,.33,.554);ball(p,orange,d*.477,.44,.141,.556,.24,.463);ball(p,coral,d*.41,.78,-.319,.727,.53,.247)
 ball(p,white,d*.498,.85,-.09,.057)
 }
 for(let d of [-1,1]){ball(p,teal,.8*d,.769,.117,.212,.243,.124).rotation.z=d*.49;ball(p,gold,.784*d,.769,.243,.049);for(let k=0;k<4;k++)ball(p,white,d*(.214+k*.164),.956,-.13,.02)}box(p,red,0,.32,0,2.32,.19,.94)
},'市と暮らし')
def('office','青磁のオフィス棟',p=>{
 for(let i=0;i<5;i++){let a=tau*i/5,x=2.66*sin(a),z=2.66*cos(a),h=[5,11,14,8,6][i],q=place(p,group(),x,0,z,a)
 box(q,nav,0,h*.5,0,2.82,h,2.77)
 for(let k=0;k<h;k++)for(let d of [-1,1]){
 box(q,[teal,blue,ice,nav][(k+i)%4],0,k+.54,d*1.4,2.71,.83,.08)
 box(q,[ice,lilac,teal][(k+i)%3],d*1.426,k+.54,0,.09,.83,2.77)
 }
 for(let j=-2;j<=2;j++)for(let d of [-1,1])box(q,pearl,j*.688,h/2,d*1.46,.058,h,.071)
 for(let k=0;k<h;k+=3){box(q,white,0,k+.09,0,3.082,.158,3.064);box(q,teal,0,k+.89,1.62,2.94,.058,.59,0,0,.24)}
 if(i%2){for(let j of [-1,1]){cyl(q,teal,j*1.05,h+.583,.98,.21,.22,1.29,16);rim(q,white,j*1.05,h+1.22,.98,.224,.054,false,18);cyl(q,ink,j*1.05,h+1.233,.98,.171,.171,.022,16)}}
 box(q,white,0,h,0,2.98,.29,3);box(q,ice,0,h+.34,0,1.53,.42,1.53);cyl(q,ink,0,h+1,0,.039,.078,1.56,7);ball(q,coral,0,h+1.85,0,.102)
 }
})
def('panel','浮く業務パネル',p=>{
 box(p,nav,0,1.28,0,4.44,2.55,.122);box(p,blue,0,1.29,.071,4.28,2.41,.053)
 for(let i=0;i<9;i++){let h=.34+.85*sin(i*5)**2;box(p,i===6?gold:mint,-.582+i*.286,h/2+.399,.143,.192,h,.067)}
 for(let i=0;i<6;i++)box(p,i%2?ice:white,-1.44,1.72-i*.246,.143,i%2?.52:.92,.069,.061)
 let prev;for(let j=0;j<9;j++){let pt=[-.582+j*.286,.82+Math.abs(sin(j*5))*.773,.215];if(prev)rod(p,lemon,prev,pt,.017);ball(p,white,...pt,.047);prev=pt}
 box(p,teal,0,2.155,.145,4.19,.38,.051);for(let i=0;i<3;i++)ball(p,hues[i],-1.9+.23*i,2.154,.19,.069)
},'案内と装置')
def('talk','言葉の円卓',p=>{
 cyl(p,teal,0,.08,0,2.73,2.81,.16,48);cyl(p,white,0,.46,0,.29,.52,.61);cyl(p,pearl,0,.85,0,1.23,1.25,.157,48);rim(p,gold,0,.937,0,1.08,.024)
 for(let j=0;j<6;j++){let a=j*pi/3,q=place(p,group(),.79*sin(a),.94,.79*cos(a),a);cyl(q,hues[j],0,.078,0,.101,.074,.174,14);cyl(q,white,0,.175,0,.089,.089,.024,14);rim(q,hues[j],.11,.101,0,.056,.015,true,12)}
 rim(p,teal,0,.937,0,.5,.023);cyl(p,blue,0,.963,0,.32,.32,.061)
 for(let i=0;i<6;i++){let a=tau*i/6,g=place(p,group(),1.83*sin(a),.16,1.83*cos(a),a)
 cyl(g,nav,0,.219,0,.156,.32,.41,14);cyl(g,hues[i],0,.461,0,.426,.441,.157,20);ball(g,hues[i],0,.76,.35,.421,.38,.126)
 }
},'市と暮らし')
def('bubble','三点の吹き出し',p=>{
 ball(p,teal,0,.51,0,.81,.45,.203);plate(p,teal,[[-.35,.31],[-.05,.224],[-.43,-.046]],-.04,.098)
 for(let d of [-1,1])curve(p,mint,[[-.593,.691,d*.117],[-.434,.794,d*.117],[-.18,.83,d*.117]],.022);for(let j=-1;j<=1;j++)ball(p,white,j*.254,-.01+.52,-.195,.083);for(let j=-1;j<=1;j++)ball(p,white,j*.254,.51,.195,.083)
},'案内と装置')
def('pulse','色で集まる会話島',p=>{
 for(let i=0;i<11;i++){
 let a=i*tau/11,r=4.2+sin(a*4)*1.58,x=r*sin(a),z=r*cos(a),s=.65+.28*cos(a*5)
 cyl(p,i%2?mint:pink,x,.081,z,s,s,.136,22);rim(p,nav,x,.145,z,s,.021,false,24)
 for(let j=0;j<7;j++){let b=tau*j/7;ball(p,hues[j],x+.64*s*sin(b),.219,z+.64*s*cos(b),.058,.104,.058,7)}
 rod(p,ice,[0,.07,0],[x,.07,z],.063)
 }
})
def('ray','空を巡るひかりエイ',p=>{
 ball(p,teal,0,0,0,1.25,.62,2.05,28);ball(p,white,0,-.24,.08,1.18,.441,1.909,24)
 for(let j of [-1,1]){
 let pts=[[.34,1.03],[1.51,.88],[4.46,2.02],[3.78,.53],[2.42,-.63],[.51,-1.2]]
 let q=place(p,group(),0,0,0,0,j*.124)
 plate(q,j>0?blue:teal,pts.map(([x,y])=>[j*x,y]),-.091,.16,.045).rotation.x=pi/2
 curve(q,mint,[[j*.72,.2,.89],[j*1.43,.16,.44],[j*2.81,.18,1.02],[j*4.02,.15,1.67]],.077)
 ball(p,ink,j*.75,.19,1.511,.175);ball(p,white,j*.75,.25,1.658,.066)
 for(let k=0;k<3;k++)ball(p,lemon,j*(1.07+k*.51),.36+k*.03,.08,.096,.081,.187)
 }
 curve(p,nav,[[0,0,-1.4],[-.46,0,-2.8],[.1,.53,-3.92],[1.35,.67,-5.12]],.087)
 ball(p,gold,1.33,.69,-5.06,.251,.251,.39)
 for(let k=0;k<4;k++)ball(p,orange,0,.58,.55-k*.47,.126,.157,.132)
},'空と航路')
def('stack','半球の雲だまり',p=>{
 for(let i=0;i<8;i++){let a=i*tau/8;ball(p,[white,ice,mint,lemon][i%4],2*sin(a),0,1.66*cos(a),.92,.63,.96,14)}
 ball(p,white,0,.12,0,1.81,1.31,1.48,26);for(let i=0;i<7;i++){let a=tau*i/7;ball(p,pearl,1.348*sin(a),.539,1.136*cos(a),.62,.5,.612,16)}
},'空と航路')
def('rail','空中軌道のカーブ',p=>{
 for(let j of [-1,1])arc(p,ink,0,23+j*.48,.109,0,pi,.13,80)
 for(let i=0;i<65;i++){let a=i*pi/64;box(p,i%4?ice:teal,23*cos(a),-.14,23*sin(a),1.48,.156,.26,-a)}
},'空と航路')
def('cube','メッセージカプセル',p=>{
 box(p,nav,0,0,0,.77,.77,.77)
 for(let d of [-1,1]){
 box(p,ice,0,d*.386,0,.765,.032,.765)
 for(let k of [-1,1]){
 box(p,teal,d*.366,0,k*.366,.059,.772,.059)
 for(let h of [-1,1])ball(p,gold,d*.363,h*.364,k*.365,.047,.047,.047,8)
 }
 rim(p,white,0,d*.409,0,.284,.028,false,28)
 }
 cyl(p,ink,0,.421,0,.216,.24,.048,24);ball(p,teal,0,.445,0,.16,.094,.16,18);ball(p,lemon,-.042,.523,.042,.047,.024,.047,10)
 for(let a of [0,pi/2,pi,pi*1.5]){let q=place(p,group(),0,0,0,a);ball(q,white,0,0,.34,.367,.368,.105);rim(q,coral,0,0,.404,.35,.038,true,25);for(let j=0;j<12;j++)ball(q,j%3?white:lemon,.349*sin(j*pi/6),.349*cos(j*pi/6),.442,.016,.016,.017,7);box(q,teal,0,0,.453,.39,.237,.034);for(let d of [-1,1])rod(q,white,[0,-.015,.48],[.192*d,.12,.48],.013)}
},'案内と装置')
const wear=(id,name,fn)=>def(id,name,fn,'着せ替え')
wear('hat','水玉のカンカン帽',p=>{
 cyl(p,gold,0,.044,0,.709,.72,.091,36);cyl(p,lemon,0,.22,0,.448,.48,.31,32);cyl(p,teal,0,.176,0,.482,.484,.13)
 for(let j=0;j<3;j++)rim(p,orange,0,.093,0,.54+.069*j,.009,false,44);for(let j=0;j<16;j++)ball(p,white,.485*sin(j*pi/8),.172,.485*cos(j*pi/8),.03,.03,.03,7)
})
wear('shades','丸いサングラス',p=>{
 for(let j of [-1,1]){rim(p,red,j*.261,.22,0,.216,.037,true,29);cyl(p,nav,j*.261,.22,0,.196,.196,.045,28,0,0,pi/2);rod(p,red,[j*.464,.242,0],[j*.449,.179,-.545],.029);rod(p,white,[j*.265,.319,.035],[j*.351,.236,.036],.014)}
 for(let d of [-1,1]){ball(p,gold,.478*d,.228,.029,.035);rod(p,white,[.243*d,.272,.037],[.299*d,.217,.037],.008)}rod(p,gold,[-.067,.247,0],[.067,.247,0],.037)
})
wear('bow','蝶ネクタイ',p=>{for(let d of [-1,1]){plate(p,pink,[[0,.15],[d*.38,.32],[d*.34,.018]],0,.105,.035);ball(p,white,d*.26,.171,.137,.029)}for(let d of [-1,1])for(let k=0;k<4;k++)box(p,white,d*.323,.074+k*.061,.143,.029,.026,.018);ball(p,gold,0,.174,.096,.112)})
wear('jersey','帆布のシャツ',p=>{
 cyl(p,teal,0,.45,0,.39,.41,.88,16);cyl(p,white,0,.87,0,.29,.35,.062,18)
 for(let j of [-1,1])rod(p,orange,[j*.26,.76,0],[j*.6,.42,0],.198,.16,16)
 for(let i=0;i<3;i++)cyl(p,white,0,.14+i*.145,0,.417,.417,.054,16)
 for(let j=0;j<4;j++)ball(p,nav,0,.535+.089*j,.398,.025);ball(p,gold,.159,.686,.368,.089,.089,.051)
})
wear('locks','星留めの巻き髪',p=>{
 ball(p,nav,0,.449,0,.56,.28,.443)
 for(let d of [-1,1])for(let i=0;i<5;i++)ball(p,i%2?plum:nav,d*(.43+.036*i),.48-.084*i,.101,.153,.155,.242)
 for(let k=0;k<6;k++)ball(p,coral,.498+.103*sin(k*pi/3),.46+.103*cos(k*pi/3),.34,.077);ball(p,gold,.497,.46,.37,.096)
})
wear('tail','リボンしっぽ',p=>{curve(p,orange,[[0,.14,0],[.19,.31,-.43],[.38,.554,-.49],[.254,.78,-.25],[-.05,.71,-.33]],.125);ball(p,white,-.093,.71,-.33,.16,.151,.148);for(let d of [-1,1])ball(p,pink,d*.143,.159,0,.146,.092,.081).rotation.z=d*.54;ball(p,coral,0,.148,0,.098)})
