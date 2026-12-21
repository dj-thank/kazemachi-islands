// SPDX-License-Identifier: MIT
// Trade architecture below the eaves. Details are batched with the local promenade.
// Every front has a different trade silhouette even below the roof line.
const {sin:S,cos:C,PI}=Math,tau=2*PI
const wheat=0xffcf64,cream=0xffecd1,blue=0x186487,ivory=0xfff9db,ink=0x17344c,leaf=0x359667,light=0x8bce58,
 dark=0x713827,red=0xe74638,orange=0xfa822c,brass=0xd88b35,peach=0xfd8490,teal=0x139c9c,lagoon=0x64dee6
const families=[
 [0xf05b32,0xfbe8b5,0x239aa0],[0x175667,0xffb121,0xe45835],[0xce3563,0xff8b98,0x238475],
 [0x1d386d,0xecab44,0x376aa0],[0x6840a3,0x92e7f1,0xaf91e2],[0x923242,0xf3b744,0x6f3025],
 [0x467a39,0xffbc33,0xcf4528],[0x1d497e,0xf05c37,0x36a9b7],[0x744024,0x0e776e,0xf4b94b],[0x13889c,0xfdd872,0x175478]]
export const tradePaint=k=>families[k]
const among=(x,y,z,n,r,fn)=>{for(let j=0;j<n;j++){const a=tau*j/n;fn(x+S(a)*r,y+C(a)*r,z,j,a)}}
function bloom(b,x,y,z,r,c,n=6){
 among(x,y,z,n,r*.64,(X,Y,Z,i,a)=>b.ball(c,X,Y,Z,.446*r,.443*r,.33*r,5))
 b.ball(wheat,x,y,z+.22*r,.417*r,.417*r,.395*r,6)
}
function fruit(b,x,y,z,r,c){
 b.ball(c,x,y,z,r,r*1.018,r,7)
 b.rod(dark,[x,y+.9*r,z],[x+r*.16,y+1.52*r,z],r*.128,5)
 b.ball(light,x+.45*r,y+1.211*r,z,.567*r,.21*r,.266*r,6)
}
function wheel(b,x,y,z,r,c){
 b.tor(c,x,y,z,r,.105*r,true,18,5)
 for(let i=0;i<6;i++){
  const a=i*PI/6
  b.in(x,y,z,0,()=>b.box(c,0,0,0,r*.081,2.33*r,.091*r),a)
 }
 b.ball(wheat,x,y,z+.043,.258*r,.258*r,.104*r,8)
}
function jewel(b,x,y,z,r,col,lean=0){
 b.in(x,y,z,0,()=>{
  b.cyl(col,0,r*.411,0,r*.221,r*.201,r*.824,5)
  b.cyl(0xb6f7fa,0,r*.935,0,0,r*.224,r*.248,5)
  b.box(ivory,0,.593*r,.213*r,r*.045,r*.379,r*.043)
 },lean)
}
function keys(b,x,y,z,w,c){
 b.box(c,x,y,z,w+.13,.688,.115)
 for(let i=0;i<14;i++){
  const xx=x+(i-6.5)*w/14
  b.box(cream,xx,y,z+.088,w/14-.013,.575,.071)
  if([0,1,3,4,5].includes(i%7))b.box(ink,xx+w/28,y+.128,z+.159,w/23,.326,.098)
 }
}
function volume(b,x,y,z,w,h,c,angle=0){
 b.in(x,y,z,0,()=>{
   b.box(c,0,h/2,0,w,h,.26)
   for(const yy of [.13,.88])b.box(wheat,0,h*yy,.14,w*.894,.039,.023)
   b.box(cream,0,h*.59,.14,w*.472,h*.187,.035)
 },angle)
}
function fish(b,x,y,z,r,p){
 b.in(x,y,z,0,()=>{
  b.ball(p,0,0,0,r*.936,r*.462,r*.393,8)
  b.cyl(orange,r*1.04,0,0,.503*r,.056*r,.515*r,4,PI/4,-PI/2)
  b.ball(ink,-r*.542,r*.114,r*.303,r*.119,r*.122,r*.065,6)
  for(let k=0;k<3;k++)b.ball(ivory,(k*.349-.15)*r,.112*r,.307*r,.101*r,.255*r,.064*r,5)
 })
}
function note(b,x,y,z,r,color){
 b.rod(color,[x,y,z],[x,y+r,z],r*.077,6)
 b.rod(color,[x,y+r,z],[x+r*.514,y+r*1.117,z],r*.102,6)
 b.rod(color,[x+r*.514,y+.168*r,z],[x+r*.514,y+r*1.117,z],r*.077,6)
 b.ball(color,x-.17*r,y,z,.231*r,.151*r,.12*r,7)
 b.ball(color,x+.354*r,y+.168*r,z,.231*r,.151*r,.12*r,7)
}
// Set the shelves just behind the lip of the counter. Every offering has a contact point.
export function stock(b,j,k,w,z,colors){
 const [a,p,e]=colors,d=z+.274
 for(let i=0;i<6;i++){
  const x=.662+(i-2.5)*(w-2.971)/6
  if(j===0&&k===8||j===4){
   for(let l=0;l<3;l++)volume(b,x+.169*(l-1),1.833,d,.136,.303+.181*C(i+4*l)**2,[p,a,brass,teal][(l+i)%4])
  }else if(j===3||j===0&&k===5){
   b.cyl(i%2?brass:p,x,2.02,d,.145,.112,.392,7)
   b.cyl(cream,x,2.216,d,.168,.138,.063,7)
   b.tor(wheat,x,1.991,d+.098,.136,.022,true,8,4)
  }else if(j===0&&k===4)jewel(b,x,1.831,d,.464,i%2?a:p)
  else if(j===0&&[1,7,3].includes(k))wheel(b,x,2.058,d,.2,i%2?wheat:p)
  else if(j===0&&k===9)fish(b,x,2.031,d,.299,i%2?teal:p)
  else if(j===0&&(k===6||k===2)){
   b.cyl(cream,x,1.911,d,.155,.103,.16,6)
   if(k===6)fruit(b,x,2.091,d,.139,i%2?orange:red)
   else bloom(b,x,2.126,d,.167,i%2?peach:p,5)
  }else if(j===1){
   b.cyl(cream,x,1.856,d,.229,.174,.066,7)
   b.ball(i%2?wheat:brass,x,1.963,d,.178,.112,.162,7)
   b.box(cream,x,2.067,d,.107,.033,.132)
  }else{
   b.cyl(i%2?e:p,x,2.018,d,.162,.186,.364,7)
   b.cyl(brass,x,2.205,d,.172,.15,.076,6)
  }
 }
}
function onSale(b,k,w,d,tint){
 for(let i=0;i<5;i++){
  const x=-1.582+i*.457,z=d+.68
  if(k===0)b.cyl(i%2?orange:wheat,x,1.336,z,.055,.188,.464,6)
  if(k===1){
   b.box(i%2?tint:red,x,1.317,z,.428,.334,.28)
   b.box(wheat,x,1.39,z+.154,.228,.096,.043)
   for(const side of [-1,1])b.cyl(ink,x+side*.132,1.16,z+.124,.082,.082,.144,7,0,0,PI*.5)
  }
  if(k===2){
   b.cyl(i%2?leaf:teal,x,1.24,z,.13,.18,.306,7)
   b.cyl(leaf,x,1.53,z,.022,.022,.323,5)
   bloom(b,x,1.678+.054*C(i*3.14),z,.229,i%3?peach:0xf15d22,5)
  }
  if(k===3){b.cyl(brass,x,1.18,z,.083,.178,.17,6);b.ball(i%2?tint:lagoon,x,1.386,z,.162,.162,.162,8);b.tor(wheat,x,1.409,z,.198,.019,false,9,3)}
  if(k===4)jewel(b,x,1.093,z,.68+.23*S(i*1.68),i%2?lagoon:tint,.107*C(i))
  if(k===5)note(b,x,1.18,z,.375,i%2?brass:tint)
  if(k===6)fruit(b,x,1.307,z,.217,i%2?orange:red)
  if(k===7){b.cyl(wooden(),x,1.214,z,.241,.143,.216,6);b.cyl(ink,x,1.51,z,.022,.023,.566,5);b.sheet(i%2?cream:tint,1,1,(u,v)=>[x+u*(1-v)*.208,1.346+v*.406,z])}
  if(k===8)volume(b,x,1.097,z,.397,.506+.219*C(i*1.35)**2,[teal,ink,red,brass,tint][i])
  if(k===9){b.cyl(blue,x,1.231,z,.133,.19,.274,8);b.ball(wheat,x,1.517,z,.129,.221,.127,8);b.cyl(red,x,1.737,z,.039,.168,.138,7)}
 }
 function wooden(){return dark}
}
export function front(b,l,h,k,shop,t){
 const j=h.j,z=h.depth/2,w=h.width,H=h.height
 const [a,p,e]=tradePaint(k),[dye,,tint]=shop.paint
 const D=z+.741
 if(j===0){
  onSale(b,k,w,z,tint)
  // An extended tradesman's balcony and two flank columns frame a protected display.
  for(const side of [-1,1]){
   const X=side*(w*.5-.541)
   b.box(a,X,1.553,z+.58,.52,3.09,.463)
   for(let h of [.16,2.474])b.box(p,X,h,z+.59,.658,.172,.563)
   b.cyl(a,X,3.96,z+.551,.354,.352,1.723,8)
   b.cyl(wheat,X,4.777,z+.551,.032,.452,.471,8)
  }
  b.box(a,0,4.124,z+.531,w+.15,.228,1.123)
  b.box(p,0,4.255,z+1.016,w+.307,.092,.114)
  // Second storey sign, visible from both the lane and eye level.
  if(k===0){
   for(let side of [-1,1]){
    const x=side*2.71
    b.box(cream,x,5.167,D,.418,2.111,.474)
    for(let q=0;q<4;q++)b.in(x,5.448,D+.305,0,()=>{
      b.box(dark,0,.631,0,.072,1.347,.073);b.box(q%2?dye:p,.168,.888,0,.344,.844,.095)
      b.box(cream,.172,1.122,.048,.346,.064,.065)
    },q*PI/2+(t*.35))
    b.ball(wheat,x,5.448,D+.43,.276,.276,.138,8)
   }
  }else if(k===1){
   b.box(ink,0,4.36,D,8.63,.134,.66)
   for(let i=-1;i<=1;i++){
    const x=i*2.65
    b.box(i?a:e,x,5.224,D,2.533,1.236,.537)
    b.box(cream,x,5.884,D,2.611,.17,.667)
    b.box(wheat,x,4.829,D+.298,2.566,.126,.056)
    for(let j=-1;j<=1;j++)b.box(0x9bdce5,x+j*.711,5.392,D+.277,.573,.621,.089)
    for(let side of [-1,1])b.cyl(ink,x+side*.747,4.614,D+.164,.255,.256,.234,12,0,0,PI/2)
   }
  }else if(k===2||k===6){
   for(let i=0;i<=20;i++){
    const x=(i-10)*.414,y=4.386+.171*C(i*1.278)
    b.ball(i%2?leaf:light,x,y,D+.137,.382,.338,.351,6)
    if(k===2)bloom(b,x,y+.139,D+.388,.24+.134*C(i*2.129)**2,[peach,ivory,orange,dye][i%4],5)
    else if(i%2)fruit(b,x,y+.229,D+.356,.293,i%3?red:orange)
   }
   for(const i of [-1,1]){
    const x=i*3.342
    b.cyl(dark,x,5.2,D,.127,.18,1.95,6)
    b.ball(leaf,x,5.87,D,.941,.918,.93,8)
    if(k===2)bloom(b,x,5.91,D+.811,.846,i===1?peach:wheat)
    else fruit(b,x,5.899,D+.438,.705,i===1?orange:red)
   }
  }else if(k===3){
   b.box(ink,0,5.28,D-.25,8.031,2.05,.707)
   for(let i=0;i<23;i++)b.ball(i%2?ivory:wheat,3.712*C(i*1.73),5.293+.781*S(i*1.875),D+.165,.047+.027*(i%3),.081,.07,6)
   b.ball(blue,0,5.537,D+.52,.93,.928,.909,12)
   b.in(0,5.527,D+.54,0,()=>b.tor(wheat,0,0,0,1.492,.062,false,27,5),.275,.325)
   b.ball(cream,1.91,5.91,D+.351,.3,.3,.3,8)
  }else if(k===4){
   for(let i=-7;i<=7;i++)jewel(b,i*.521,4.247,D,.658+2.183*(1-Math.abs(i)/9)*(.83+.19*C(i*PI)),i%3?p:dye,-i*.048)
  }else if(k===5){
   keys(b,0,4.596,D,8.311,a)
   for(let i=-6;i<=6;i++){
    const h=.732+.995*(.5+.5*S(i*.772))
    b.cyl(i%2?p:brass,i*.517,4.921+h/2,D,.202,.211,h,8)
    b.cyl(cream,i*.517,4.939+h,D,.231,.229,.099,8)
   }
  }else if(k===7){
   for(const side of [-1,1]){
    const x=side*2.81
    b.cyl(dark,x,5.27,D,.074,.106,2.335,7)
    b.sheet(side>0?e:cream,5,4,(u,v)=>[x-side*u*(1-v)*2.374,4.412+v*1.943,D+.062+.52*S(u*PI)*(1-v)])
    b.box(side>0?a:red,x+side*.33,6.253,D,.691,.336,.076)
   }
   wheel(b,0,5.254,D+.526,.933,brass)
  }else if(k===8){
   for(let j=0;j<2;j++){
    b.box(dark,0,4.323+j*.923,D,8.773,.116,.621)
    for(let i=-10;i<=10;i++)volume(b,i*.389,4.368+j*.923,D+.061,.358,.598+.233*C(t*i+j*2)**2,[a,p,e,dye,red,blue][(i+10+j)%6])
   }
  }else{
   b.box(blue,0,5.022,D,8.294,1.761,.521)
   for(let i=-2;i<=2;i++)fish(b,i*1.599,5.025+.276*S(i*1.9),D+.394,.56,i%2?orange:ivory)
   for(let i=0;i<15;i++)b.tor(lagoon,3.776*S(i*2.11),5.048+.661*C(i*1.56),D+.28,.047+.124*S(i)**2,.026,true,8,4)
  }
 }
 // Repeat local fittings on the four shopfronts without obscuring the merchandise.
 for(const side of [-1,1]){
  const x=side*(w*.5-.493),Y=3.557
  if(k===2||k===6){
   for(let q=0;q<6;q++){
    const xx=x+.101*S(q*2.89),y=.499+q*.538
    b.ball(q%2?leaf:light,xx,y,D+.159,.247,.419,.238,6)
    if(k===2)bloom(b,xx,y,D+.392,.215,[dye,p,ivory][q%3],5)
    else fruit(b,xx,y,D+.396,.182,q%2?orange:red)
   }
  }else if(k===8){
   b.box(dark,x,1.374,D,.513,2.761,.402)
   for(let j=0;j<7;j++)b.box([e,blue,red,p][(j+t)%4],x,.308+.327*j,D+.221,.427,.255,.14)
  }else if(k===4){
   jewel(b,x,0,D,2.215,side>0?p:dye,.043*side)
  }else if(k===5){
   b.cyl(brass,x,1.453,D,.124,.142,2.921,8)
   b.cyl(wheat,x,2.726,D,.314,.161,.328,8)
   b.box(dark,x,3.38,D-.371,.103,.729,.682)
   note(b,x-.15,3.11,D,.534,brass)
  }else if(k===1){
   b.box(a,x,1.563,D,.257,3.111,.263)
   b.box(ink,x,2.289,D+.172,.364,.893,.137)
   b.ball(side>0?red:light,x,2.463,D+.25,.115,.116,.065,6)
   b.ball(wheat,x,2.122,D+.25,.112,.12,.072,6)
  }else if(k===0||k===7){
   const r=.404
   b.rod(dark,[x,Y,z],[x,Y,D+.058],.077,6)
   wheel(b,x,Y,D+.078,r,k===7?brass:cream)
  }else{
   b.rod(brass,[x,Y,z],[x,Y,D],.066,5)
   b.tor(wheat,x,Y,D,.405,.06,true,16,6)
   b.ball(k===3?lagoon:red,x,Y,D,.291,.302,.282,8)
  }
 }
}

// A suspended delivery travels along the high wire. Its outline tells a traveller
// what this town does even before a sign comes into focus.
export function cableToy(b,k,colors){
 const [a,p,e]=colors
 b.cyl(ink,0,.048,0,.132,.13,.174,10,0,0,PI*.5)
 b.rod(brass,[0,.04,0],[0,-.638,0],.04,5)
 b.ball(wheat,0,.082,.092,.075,.078,.039,6)
 if(k===1){
  b.box(a,0,-.748,0,1.76,.696,.617)
  b.box(ink,0,-.384,0,1.834,.121,.651)
  b.box(cream,0,-.931,0,1.768,.105,.638)
  for(let i=-1;i<=1;i++)b.box(lagoon,i*.525,-.662,0,.418,.316,.65)
  for(const side of [-1,1]){
    b.cyl(ink,side*.589,-1.124,0,.147,.147,.55,10,0,0,PI/2)
    b.ball(wheat,side*.852,-.837,.026,.091,.136,.204,6)
  }
 }else if(k===7){
  b.cyl(a,0,-1.047,0,.707,.407,.355,9)
  b.cyl(wheat,0,-.868,0,.714,.716,.074,11)
  b.rod(dark,[0,-1,0],[0,-.19,0],.04,6)
  for(const j of [-1,1])b.sheet(j===-1?p:ivory,5,3,(u,v)=>[j*(.055+u*.607*v),-.169-v*.654,.22*S(u*PI)*v])
 }else if(k===2){
  b.ball(wheat,0,-.75,0,.633,.353,.355,10)
  for(const x of [-.15,.116])b.cyl(ink,x,-.749,0,.345,.35,.109,10,0,PI/2)
  for(const s of [-1,1])b.ball(cream,.084,-.441,s*.24,.197,.285,.115,6)
  b.ball(ink,-.461,-.673,.246,.066,.071,.064,6)
  bloom(b,.516,-.849,.231,.24,e,5)
 }else if(k===0)wheel(b,0,-.841,0,.527,p)
 else if(k===3){
  b.tor(wheat,0,-.728,0,.528,.034,true,19,5)
  b.ball(a,0,-.769,0,.365,.361,.364,10)
  b.in(0,-.757,0,0,()=>b.tor(cream,0,0,0,.472,.046,false,16,5),.352)
 }else if(k===4){
  for(let i=-1;i<=1;i++)jewel(b,.241*i,-1.24,0,i?.651:1.0,[p,light,e][1+i],-.2*i)
  b.cyl(wheat,0,-1.209,0,.513,.432,.096,7)
 }else if(k===5)note(b,-.183,-1.117,0,.754,wheat)
 else if(k===6)fruit(b,0,-.795,0,.453,e)
 else if(k===8){
  for(let i=-1;i<=1;i++)volume(b,.361*i,-1.171,0,.344,i?.738:.882,[a,p,e][i+1])
  b.box(brass,0,-1.164,0,1.233,.098,.345)
 }else fish(b,0,-.685,0,.632,p)
}
