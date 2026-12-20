// Printing plates for diegetic props, labels and the animated title.
import * as T from 'three'
const {sin,cos,PI:pi}=Math
const two=2*pi
export const serif='"Yu Mincho","Noto Serif JP",serif', sans='"Yu Gothic","Noto Sans JP",sans-serif',hand='"UD Digi Kyokasho NK","UD Digi Kyokasho N","Yu Mincho"',roman='"Baskerville Old Face","Georgia",serif'
export const ink='#103d50',cyan='#077c83',orange='#df4b30',gold='#e6a323',wheat='#fff9e9',night='#112d45'
export const saved=(g,fn)=>{g.save();fn();g.restore()}
export function plot(g,x,y,size,angle,fn){g.save();g.translate(x,y);g.scale(size,size);g.rotate(angle);fn();g.restore()}
export function rect(g,x,y,w,h,color,r=0){g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
export function disc(g,x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,two);g.fill()}
export function hoop(g,x,y,r,color,l=3){g.beginPath();g.arc(x,y,r,0,two);g.strokeStyle=color;g.lineWidth=l;g.stroke()}
export function path(g,d,c,s=0){const p=new Path2D(d);if(s){g.strokeStyle=c;g.lineWidth=s;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
export function words(g,str,x,y,px,face=serif,color=ink,weight=600,spacing=0,align='center'){
 g.save();g.font=weight+' '+px+'px '+face;g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.letterSpacing=spacing+'px';g.fillText(str,x+(align==='center'?spacing*.5:0),y);g.restore()
}
export function nameArc(g,str,cx,cy,r,a,b,px,font,color){
 const chars=Array.from(str)
 for(const [i,c] of chars.entries()){
  const angle=a+(b-a)*i/(chars.length-1)
  plot(g,cx+sin(angle)*r,cy-cos(angle)*r,1,angle,()=>words(g,c,0,0,px,font,color,700))
 }
}
export function pear(g,x,y,size,rot=0){
 plot(g,x,y,size,rot,()=>{
 path(g,'M-3 -68 Q-16 -99 13 -120',' #6b4231'.trim(),8)
 path(g,'M0 -86 Q24 -134 77 -105 Q57 -67 0 -86','#0a6651')
 path(g,'M4 -88 Q48 -104 57 -101','#b7dc77',3)
 const d='M0 -79 C42 -79 35 -33 55 -8 C104 51 52 86 0 86 C-60 86 -98 45 -54 -8 C-34 -33 -41 -79 0 -79Z'
 path(g,d,'#eed24c')
 path(g,'M10 -78 C56 -77 32 -26 58 -4 C100 54 54 88 -7 86 Q-64 84 -71 43 C-6 76 54 38 10 -78','#e9a32b')
 path(g,'M-36 8 Q-20 -5 -20 -30','#fff4ab',10)
 for(let i=0;i<18;i++)disc(g,43*sin(i*97+3),18+i*3,1.7+(i%2),'#bd792c')
 })
}
export function handbell(g,x,y,size,rot=0,pigment=gold){
 plot(g,x,y,size,rot,()=>{
  hoop(g,0,-46,10,pigment,6);disc(g,0,35,11,ink)
  path(g,'M-45 32 Q-30 22 -30 -9 Q-30 -38 0 -38 Q30 -38 30 -9 Q30 22 45 32 Z',pigment)
  path(g,'M-12 -23 Q-21 -17 -20 1','#fff6ca',5)
  rect(g,-47,29,94,8,pigment,6)
 })
}
export function asano(g,x,y,r,c=cyan){
 plot(g,x,y,r/100,0,()=>{
  for(let i=0;i<8;i++){
   path(g,'M0 -9 Q-12 -40 2 -76 L74 -71 Q19 -56 0 -9Z',c)
   g.rotate(pi/4)
  }
  disc(g,0,0,13,gold)
 })
}
export function wings(g,x,y,s,c=ink){
 plot(g,x,y,s,0,()=>{
 for(let side of [-1,1])saved(g,()=>{
 g.scale(side,1)
 for(let i=0;i<3;i++)path(g,`M18 ${i*9-11} Q43 ${i*12-12} ${72-i*12} ${-23+i*13} Q${61-i*10} ${-7+i*12} 18 ${i*9-5} Z`,c)
 })
 disc(g,0,0,15,c);disc(g,0,0,10,wheat);disc(g,0,0,6,gold)
 })
}
export function stamp(g,x,y,size=1,rot=0,kind='pear'){
 plot(g,x,y,size,rot,()=>{
  const w=242,h=292
  g.save()
  rect(g,-w/2,-h/2,w,h,wheat)
  for(const side of [-1,1]){
   for(let i=-110;i<=110;i+=20)disc(g,i,side*h/2,6.6,wheat)
   for(let i=-130;i<=130;i+=20)disc(g,side*w/2,i,6.6,wheat)
  }
  g.restore()
  rect(g,-107,-132,214,264,kind==='pear'?'#057980':ink)
  rect(g,-100,-125,200,250,kind==='pear'?'#8dd4ce':'#c4e7e9')
  rect(g,-90,-115,180,190,wheat)
  disc(g,0,-24,81,kind==='pear'?'#a1d6c6':'#84c5de')
  if(kind==='pear')pear(g,0,-8,.793,-.18)
  else asano(g,0,-26,74,'#117f8c')
  rect(g,-106,79,212,48,kind==='pear'?cyan:ink)
  words(g,kind==='pear'?'波音の果樹園':'大環港',0,105,23,serif,wheat,700,4)
  rect(g,39,-119,61,41,orange)
  words(g,'62',69,-96,30,roman,wheat,700)
 })
}
export function postmark(g,x,y,size,angle,txt='KAZEMACHI',color=ink,code='08 • 01'){
 plot(g,x,y,size,angle,()=>{
  g.globalAlpha*=.8
  hoop(g,0,0,112,color,4);hoop(g,0,0,104,color,1.9);hoop(g,0,0,66,color,1.9)
  nameArc(g,txt,0,0,86,-1.12,1.12,22,roman,color)
  nameArc(g,'風 待 郵 便',0,0,86,pi-.98,pi+.98,21,serif,color)
  for(const s of [-1,1]){disc(g,85*s,0,5,color);rect(g,-58,27*s,116,2,color)}
  words(g,code,0,2,24,roman,color,700,1)
  for(let k=0;k<3;k++){
   const y=k*22-16
   path(g,`M-351 ${y} C-312 ${y-26} -281 ${y+22} -245 ${y} S-176 ${y+13} -131 ${y-4}`,color,3.2)
  }
 })
}
export function airmail(g,w,h){
 rect(g,0,0,w,h,wheat)
 for(let i=0;i<4;i++)saved(g,()=>{
 const len=i%2?h:w
 g.translate((i===1||i===2)?w:0,i>=2?h:0);g.rotate(pi*.5*i)
 for(let k=0;k<len/112;k++)plot(g,k*112,0,1,0,()=>{
  path(g,'M0 0 H61 L46 26 H-15 Z',k%2?'#128397':orange)
 })
 })
 rect(g,28,28,w-56,h-56,wheat)
 g.strokeStyle='#d8c290';g.lineWidth=1.3;g.strokeRect(37,37,w-74,h-74)
}
function grain(g,w,h){
 let u=932
 const rand=()=>{u=(Math.imul(1664525,u)+1013904223)>>>0;return u/4294967296}
 for(let i=0;i<68000;i++){
  let x=rand()*w,y=rand()*h
  rect(g,x,y,rand()*5+.3,rand()*1.3+.36,rand()<.66?'#ac6a2a0d':'#ffffff28')
 }
}
export function printFace(g,w,h,kind){
 const reply=kind==='reply'
 if(kind==='front'||kind==='send'||kind==='beacon'){
  airmail(g,w,h)
  const first=kind==='front'
  stamp(g,w-211,230,1.018,.033,first?'pear':'wind')
  postmark(g,w-369,338,1.1,-.22,'KAZEMACHI',ink,first?'08 • 01':'08 • 02')
  wings(g,215,124,1.48)
  words(g,'AIR MAIL',215,192,29,roman,cyan,700,5)
  for(let i=0;i<3;i++)rect(g,285,516+i*128,976,2,'#bec7b6')
  words(g,first?'大環港　風見桟橋':kind==='beacon'?'彼方の水灯台':'波音の果樹園',318,454,64,hand,"#082f43",600,8,'left')
  words(g,first?'旅のともだちへ':kind==='beacon'?'灯台守さんへ':'リリベルへ',317,577,72,hand,"#082f43",600,8,'left')
  words(g,'K A Z E M A C H I     /     島 間 郵 便',82,854,24,serif,cyan,700,1,'left')
  for(let i=0;i<6;i++){g.strokeStyle=orange;g.lineWidth=3;g.strokeRect(1117+57*i,821,45,56)}
 }else if(kind==='back'){
  airmail(g,w,h)
  path(g,'M36 906 L800 336 L1564 906 Z','#ede2c7')
  path(g,'M36 34 L800 618 L1564 34 Z','#dbcba7')
  path(g,'M36 34 L800 604 L1564 34 Z','#fffcf1')
  path(g,'M50 48 L800 575 L1550 48','#d7aa60',3)
  disc(g,800,549,98,'#af3027');disc(g,800,544,94,orange)
  hoop(g,800,544,83,'#fff1bb',3);asano(g,800,544,67,'#ffe5a6')
 }else{
  rect(g,0,0,w,h,wheat)
  rect(g,38,38,w-76,h-76,'#d4a754',20);rect(g,43,43,w-86,h-86,wheat,17)
  for(let i=0;i<3;i++)rect(g,141,366+i*155,1318,1.8,'#bbd7cd')
  wings(g,170,136,1.13,cyan)
  words(g,reply?'風 待 郵 便':'夕 暮 れ の 演 奏 会',278,137,36,serif,cyan,600,4,'left')
  words(g,reply?'KAZEMACHI     02':'ADMIT ONE   /   006',1463,138,30,roman,orange,700,4,'right')
  if(reply){
   words(g,'リリベルへ',147,300,71,hand,"#082f43",600,9,'left')
   words(g,'次は、うちの街で会おう。',147,458,83,hand,"#082f43",600,9,'left')
   asano(g,1245,691,138)
   for(let i=0;i<4;i++)path(g,`M750 ${701+i*25} Q845 ${614+i*22} 984 ${686+i*25} T1417 ${692+i*25}`,i===2?gold:cyan,4)
  }else{
   words(g,'夕方、音楽堂で',147,301,90,hand,"#082f43",600,6,'left')
   words(g,'待ってるね！',147,455,90,hand,"#082f43",600,8,'left')
   words(g,'リリベル',922,614,67,hand,"#082f43",600,9,'left')
   handbell(g,1295,588,1.28,-.27);handbell(g,1397,584,1.14,.38)
   path(g,'M1235 527 Q1304 499 1355 524 Q1421 481 1441 512 Q1441 552 1355 524 Q1252 562 1235 527','#b83460',9)
   for(let i=0;i<5;i++)path(g,`M129 ${720+18*i} Q353 ${663+18*i} 555 ${721+18*i} T1018 ${721+18*i}`,'#eac785',3.3)
   for(let i=0;i<7;i++){
    const x=205+i*116,y=737+(-.6*sin(x*.007))*108
    plot(g,x,y,.81,-.24,()=>{
    rect(g,16,-87,6,87,i%2?cyan:orange);g.scale(1,.68);disc(g,0,0,22,i%2?cyan:orange)
    })
   }
  }
 }
 grain(g,w,h)
}
export function ticketPaint(g,w,h){
 rect(g,0,0,w,h,'#fff1c7')
 rect(g,32,30,w-64,h-60,ink,22)
 rect(g,36,34,w-72,h-68,'#fff0c9',18)
 rect(g,48,48,w-96,97,cyan,11)
 words(g,'そらいろ線',82,99,51,sans,wheat,700,6,'left');wings(g,790,101,1.6,wheat)
 words(g,'S O R A I R O     R A I L',1514,100,31,roman,wheat,700,3,'right')
 words(g,'大環港',297,307,108,serif,ink,700,13)
 words(g,'環状駅',962,307,108,serif,ink,700,13)
 words(g,'DAIKANKO',300,403,28,roman,cyan,700,7)
 words(g,'KANJO STATION',966,403,28,roman,cyan,700,7)
 path(g,'M518 300 H704 M641 257 L711 300 L641 343',orange,13)
 for(let i=0;i<29;i++)rect(g,1225,146+i*14,2,8,ink)
 words(g,'片 道',1395,263,56,serif,ink,700,6)
 words(g,'No. 0173',1395,381,34,roman,orange,700,4)
 for(let i=0;i<32;i++)rect(g,1301+i*6,427,[1.5,3,1,4.4,2][i%5],45,ink)
 rect(g,78,453,1114,2,cyan)
 words(g,'風待ち群島鉄道',86,502,30,serif,ink,600,7,'left')
 words(g,'そらいろ線　/　展望車',1191,502,29,sans,ink,600,4,'right')
 postmark(g,667,355,.99,-.18,'S O R A I R O','#c0492e','08 01')
 grain(g,w,h)
}
export function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d');g.lineCap='round';g.lineJoin='round'
 draw(g,w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 return tex
}
export function printTex(kind){
 return kind==='ticket'?texture(1600,592,ticketPaint):texture(1600,940,(...a)=>printFace(...a,kind))
}
