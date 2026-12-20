import {T,Yard,grp,V,draw,mat,glow,S,C,PI,tau} from './primitives.mjs'
// A small moving sculpture above the body of each regional skyboat.
const gold=0xf0ac3f,light=0xffeb95,white=0xfff5d0,ink=0x112e43
export function figurehead(g,k,palette){
 const [body,dark,pale,star,flag]=palette
 const root=grp(g,0,2.478,.542),p=grp(root),b=new Yard(),l=new Yard()
 let flip=0
 const fixed=new Yard()
 fixed.cyl(ink,0,.181,0,.135,.22,.495,11);fixed.cyl(gold,0,.269,0,.206,.206,.096,12)
 draw(root,fixed)
 if(k===0||k===4){
  p.position.y=1.193;flip=1
  for(let j=0;j<(k===0?6:9);j++){
   b.in(0,0,0,0,()=>{
    if(k===0){
     b.box(ink,0,.61,0,.105,1.386,.125)
     b.sheet(white,8,4,(u,v)=>[v*.426-.13+u*.141,.221+u*1.083,.069*S(u*PI)+v*.144])
     b.rod(dark,[.167,.388,.141],[.344,1.263,.121],.026)
    }else{
     b.ball(j%2?pale:body,0,.741,0,.286,.672,.279,11)
     b.ball(0xff5069,0,.662,.193,.177,.45,.103,10)
     b.ball(white,.034,1.185,.099,.082,.149,.078,7)
    }
   },tau*j/(k===0?6:9))
  }
  b.ball(gold,0,0,0,.414,.414,.372,14)
  l.ball(light,0,0,.167,.345,.341,.34,12)
  const stand=new Yard();stand.rod(flag,[0,.042,-.175],[0,1.192,-.175],.143,9);draw(root,stand)
 }else if(k===1){
  p.position.y=1.184
  b.cyl(gold,0,-.648,0,.054,.144,1.164,10)
  b.tor(gold,0,0,0,1.16,.052,true,38,6)
  b.tor(gold,0,0,0,1.223,.039,false,43,6)
  b.in(0,0,0,0,()=>b.tor(white,0,0,0,.956,.028,false,32,4),.485)
  l.ball(light,0,0,0,.398,.398,.398,12)
  for(let j=0;j<5;j++)b.ball([pale,dark,0xec6152,0x63ced2,gold][j],1.223*S(j*1.257),0,1.223*C(j*1.257),.134+.025*j,.145+.022*j,.134+.025*j,10)
 }else if(k===2){
  b.lathe(0xffbc41,[[.001,.11],[.51,.143],[.798,.393],[.873,.741],[.755,1.026],[.498,1.37],[.337,1.681],[.014,1.79]],21)
  b.rod(0x64412a,[0,1.51,0],[.046,2.072,0],.072)
  b.in(.441,2.067,.015,0,()=>b.ball(0x6ebb56,0,0,0,.531,.157,.259,9),.345)
  l.ball(white,-.431,.833,.635,.113,.196,.166,9)
  l.tor(light,0,.287,0,.731,.041,false,27,5)
 }else if(k===3){
  for(let j=0;j<4;j++)b.cyl(j%2?white:body,0,.175+j*.33,0,.39-.045*j,.443-.045*j,.333,17)
  b.cyl(ink,0,1.362,0,.542,.502,.118,18)
  l.cyl(light,0,1.686,0,.29,.32,.548,16)
  for(let i=0;i<8;i++)b.cyl(gold,.363*S(i*PI/4),1.636,.363*C(i*PI/4),.024,.032,.55,6)
  b.cyl(dark,0,2.083,0,.055,.548,.393,16);l.ball(white,0,2.259,0,.075,.091,.075,9)
 }else if(k===5){
  for(let s of [-1,1]){
   b.cyl(gold,s*.556,1.274+s*.128,0,.077,.092,1.584,9)
   b.ball(ink,s*.556-.171,.437+s*.128,0,.387,.246,.219,12)
   b.ball(gold,s*.556-.204,.416+s*.128,.074,.334,.214,.216,11)
  }
  b.box(flag,0,1.892,0,1.272,.421,.17,0,.202)
  l.box(white,0,1.98,.091,1.256,.062,.02,0,.202)
  b.rod(dark,[0,.141,0],[.488,1.081,0],.063)
 }else if(k===6){
  for(let s of [-1,1]){
   b.in(0,.395,0,0,()=>{
    b.box(dark,.651*s,0,0,1.341,.106,1.516)
    for(let i=0;i<5;i++){
     const a=i/5
     b.sheet(i===4?white:i%2?0xffe3a4:0xe8c27e,10,4,(u,v)=>[s*1.279*u,.064+.14*S(u*PI)+.38*a*u,(v-.5)*1.391])
    }
    for(let j=0;j<6;j++)b.box(ink,.716*s,.389,-.51+j*.188,.671,.012,.029,0,.161*s)
   },.43*s)
  }
  b.box(body,0,.503,.43,.141,.67,.063)
 }else if(k===7){
  b.cyl(dark,0,.371,0,.157,.247,.579,11)
  b.tor(gold,0,1.208,0,.943,.157,true,39,7)
  b.cyl(ink,0,1.208,0,.922,.922,.25,27,0,0,PI/2)
  for(let i=0;i<12;i++)l.ball(light,.673*S(i*PI/6),1.208+.673*C(i*PI/6),.151,.055,.055,.055,7)
  l.path(white,[[.377,1.281,.221],[0,1.208,.224],[-.262,1.781,.224]],.043,11,6)
  b.ball(gold,0,1.208,.224,.099,.099,.099,9)
 }else if(k===8){
  const gems=[0x459bfd,0x36efdf,0xaa82ff,0x6abffa,0xffbb71]
  for(let j=0;j<10;j++){
    const a=j*tau/10
    b.in(.413*S(a),.533,.413*C(a),a,()=>{
     let h=.72*(1+j%3*.406)
     l.cyl(gems[j%5],0,h*.5,0,.205,.175,h,5)
     b.cyl(white,0,h+.19,0,.005,.211,.387,5)
    },0,.396)
  }
  b.cyl(gold,0,.526,0,.662,.476,.682,11)
  l.cyl(0xade4ff,0,1.337,0,.275,.355,1.629,7)
  l.cyl(white,0,2.295,0,.005,.276,.344,7)
 }else{
   b.rod(gold,[0,.224,0],[0,2.537,0],.063,8)
   for(let s of [-1,1])b.sheet(s<0?white:body,9,11,(u,v)=>[s*(.096+(.967+v*.125)*(1-v)*u),.337+1.92*v,.42*S(u*PI*.81)*S(v*2.18+.682)])
   b.path(dark,[[-1.221,.486,0],[-.817,.165,0],[0,.125,0],[.717,.183,0],[1.255,.511,0]],.118,12,6)
   l.ball(light,0,2.57,0,.123,.123,.123,9)
 }
 draw(p,b);if(l.xyz.length)draw(p,l,glow())
 return (t,h)=>{
  if(flip)p.rotation.z=t*(k===0?.817:.366)+h*.33
  if(k===1||k===8)p.rotation.y=t*(k===1?.628:.264)
  else p.rotation.y=.67+.446*S(t*.58)
  if(k===6||k===9)p.rotation.x=S(t*.92)*.077
 }
}

