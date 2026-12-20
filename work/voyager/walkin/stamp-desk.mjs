import {inks} from './ticket-world.mjs'
const pad=t=>String(t).padStart(3,'0')
const TAU=2*Math.PI
const lineIcon=[
 // windmill above the mill house
 ['M-18 21 L-13 6 L0 0 L13 6 L18 21 M-24 21 H24 M-4 21 V12 H4 V21 M0 -5 L-4 -24 L6 -23 Z M0 -5 L19 -9 L18 1 Z M0 -5 L4 9 L-6 7 Z M0 -5 L-19 0 L-18 -10 Z','M-16 -16 L-13 -17 M14 11 L18 8 M-20 7 L-17 6'],
 // observatory, sky and dome
 ['M-20 16 H20 M-15 16 V9 C-15 -7 15 -7 15 9 V16 M-16 8 H16 M-5 16 V10 H3 V16 M-2 -3 L-6 -8 L17 -21 L22 -13 L2 -3 M10 -17 L16 -9 M-12 -21 V-9 M-18 -15 H-6','M-22 21 H22 M-4 -16V-14 M21 3 V6'],
 // pear and leaf
 ['M-2 -13 C-12 -12 -9 -3 -16 4 C-25 17 -9 22 0 22 C13 22 25 14 15 2 C10 -4 10 -15 -2 -13 Z M-2 -13 Q1 -21 8 -24 M3 -18 Q12 -19 20 -12 Q9 -9 3 -18 Z M-12 6 Q-17 13 -9 15','M5 8 V9 M12 5 V6 M6 16 V16.7 M13 12 V13'],
 // lighthouse
 ['M-11 15 L-6 -6 H6 L11 15 M-8 -6 H8 M-6 -6 V-15 H6 V-6 M-10 -15 L0 -22 L10 -15 Z M-8 2 L7 -2 M-9 10 L8 5 M-23 15 Q-17 11 -11 15 T1 15 T13 15 T25 15 M-16 21 Q-9 17 -3 21 T10 21 T21 21 M-13 -12 L-23 -16 M-13 -8 L-23 -6 M13 -12 L23 -16 M13 -8 L23 -6'],
 // market blossom
 ['M0 4 V22 M0 20 C-15 22 -19 11 -21 8 Q-4 7 0 20 M0 17 Q9 3 21 6 Q15 18 0 17 M0 4 Q-18 -1 -19 -16 Q-10 -15 -7 -11 Q-5 -18 0 -23 Q7 -15 7 -11 Q12 -15 19 -16 Q18 1 0 4 Z','M-7 -11 Q-3 -5 0 3 Q4 -7 7 -11'],
 // music stand
 ['M-11 12 V-15 L16 -21 V6 M-11 -8 L16 -14 M-11 12 C-12 4 -26 12 -21 18 Q-13 23 -11 12 M16 6 C16 -2 0 5 4 11 Q12 16 16 6 M-5 21 Q7 19 22 16','M-22 -7 H-17 M-19 -11 V-3 M0 -1 V2'],
 // an open book
 ['M0 -12 Q-7 -18 -20 -17 V12 Q-6 12 0 19 Q6 12 20 12 V-17 Q7 -18 0 -12 V19 M-25 -11 V18 Q-12 17 -4 22 M25 -11 V18 Q12 17 4 22','M-14 -8 L-6 -5 M-14 -2 L-6 1 M-14 4 L-6 7 M6 -5 L14 -8 M6 1 L14 -2 M6 7 L14 4'],
 // rail
 ['M-16 8 V-12 Q-16 -21 0 -21 Q16 -21 16 -12 V8 Q16 14 10 14 H-10 Q-16 14 -16 8 M-16 1 H16 M-16 -10 H16 M0 -10 V1 M-5 -15 H5 M-11 6 H-7 M7 6 H11 M-12 14 L-19 22 M12 14 L19 22 M-15 19 H15'],
 // glass
 ['M-23 -7 L-13 -17 H13 L23 -7 L0 21 Z M-23 -7 H23 M-13 -17 L-8 -7 L0 21 L8 -7 L13 -17 M-8 -7 L0 -17 L8 -7 M-16 11 H-22 M-19 8 V14 M18 8 V14 M15 11 H21'],
 // sails
 ['M-1 -22 V8 H-20 Z M4 -15 Q18 -8 20 7 H4 Z M-23 12 H24 L16 19 H-13 Z M-19 23 Q-12 21 -7 23 T4 23 T16 23 M0 -20 L12 -19 L1 -14'],
 // the harbour
 ['M-16 1 A16 16 0 1 1 16 1 A16 16 0 1 1 -16 1 M0 -24 L5 -4 L23 1 L5 5 L0 23 L-5 5 L-23 1 L-5 -4 Z M-15 -15 L-11 -11 M15 -15 L11 -11 M-15 16 L-11 12 M15 16 L11 12']
]
export const soundInk=['#136758','#def2e6','音']
export function stamp(g,x,y,size,t,kind,side,paint,full=true){
 const c=side==='s'?soundInk:inks[paint]
 g.save();g.translate(x,y);g.scale(size/100,size/100);g.rotate(.049*Math.sin(t*1.117+1)+(side==='c'?.025:-.031))
 const circle=(x,y,r,fill)=>{g.beginPath();g.arc(x,y,r,0,TAU);fill?g.fill():g.stroke()}
 g.strokeStyle=full?c[0]:'#90a7a0';g.fillStyle=full?c[1]:'#e2e9df'
 g.lineWidth=2;circle(0,0,47,true)
 g.lineJoin='round';g.lineCap='round'
 if(full){circle(0,0,46.8);g.lineWidth=.8;circle(0,0,43.4)}
 else {g.setLineDash([3.3,3.5]);circle(0,0,45);g.setLineDash([])}
 g.fillStyle=g.strokeStyle;g.lineWidth=2.55
 g.save();g.translate(0,-5.2);g.scale(.925,.925)
 const [a,b]=lineIcon[kind??10]
 g.stroke(new Path2D(a));if(b){g.lineWidth=1.7;g.stroke(new Path2D(b))}g.restore()
 g.font='bold 15px "Trebuchet MS",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle'
 g.fillText(pad(t),0,28)
 g.lineWidth=1.7
 for(let i=0;i<9;i++){
  const r=TAU*(i-4)/15,xx=Math.sin(r)*36,yy=-Math.cos(r)*36
  circle(xx,yy,(t&(1<<i))?2.42:1,true)
 }
 for(let s of [-1,1]){
  g.save();g.translate(29*s,18);g.rotate(.3*s)
  g.beginPath()
  if(side==='s'){g.moveTo(-3,-1);g.lineTo(-3,2);g.moveTo(0,-4);g.lineTo(0,4);g.moveTo(3,-2);g.lineTo(3,1)}
  else {g.moveTo(0,-4);g.lineTo(-3,.2);g.lineTo(.1,4);g.lineTo(3,.2);g.closePath()}
  g.stroke();g.restore()
 }
 g.restore()
}
const face=async(ctx,n)=>{const im=new Image();im.src=ctx.photo(n);await im.decode();return im}
export async function tripPrint(ctx,n){
 const {W,tickets:T}=ctx,x=T.travel(n),{z,stops,track}=x
 if(!x.done)throw Error('まだ終点に着いていません。')
 const people=await Promise.all(stops.map(s=>face(ctx,s.who)))
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 const w=canvas.width=1380,H=canvas.height=910+stops.length*235
 const ink='#143f4a',jade='#08695d',red='#ac4a2b',oat='#fff9e8',white='#fffdf6',shade='#476865',tau=TAU,rule='#bdcebd'
 const font='"Yu Gothic UI","Hiragino Kaku Gothic ProN",Meiryo,sans-serif',serif='"Yu Mincho", "Hiragino Mincho ProN",serif'
 const rect=(x,y,a,b,c,r=0)=>{g.beginPath();g.fillStyle=c;if(r)g.roundRect(x,y,a,b,r);else g.rect(x,y,a,b);g.fill()}
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 const line=(x,y,a,b,c,size=2,pattern=[])=>{g.beginPath();g.lineWidth=size;g.strokeStyle=c;g.setLineDash(pattern);g.moveTo(x,y);g.lineTo(a,b);g.stroke();g.setLineDash([])}
 const text=(s,x,y,size,c=ink,weight=650,max=1170,style=font,align='left')=>{
   g.fillStyle=c;g.textAlign=align;g.textBaseline='alphabetic';g.font=weight+' '+size+'px '+style;g.fillText(s,x,y,max)
 }
 const avatar=(im,x,y,d,c,shadow=true)=>{
  if(shadow)dot(x,y,d*.535,white)
  dot(x,y,d*.5,c);g.save();g.beginPath();g.arc(x,y,d*.5,0,tau);g.clip()
  g.drawImage(im,x-.49*d,y-.49*d,d*.98,d*.98);g.restore()
 }
 const trim=W.short(z.origin),to=W.short(z.t)
 const col=inks[T.poems[z.t][0]]
 rect(0,0,w,H,'#e0e9dd');rect(28,28,w-56,H-56,white,38)
 rect(28,28,w-56,356,ink,38);rect(28,287,w-56,97,ink)
 for(let j=0;j<30;j++){
  const a=2.399*j,p=43+116*(j%3),xx=1156+Math.cos(a)*p,yy=200+Math.sin(a)*p*.46
  dot(xx,yy,2.6+j%4,j%3===0?'#f5c46f':'#80b9ad')
 }
 text('K A Z E M A C H I    /    S O R A I R O    R A I L W A Y',92,96,22,'#9fdcd0',700)
 text('あの日のきっぷ',88,194,74,oat,700,850,serif)
 text(z.name+'　'+z.id+'　·　'+z.age+'歳',92,276,36,oat,700,840)
 text('前の仕事は'+z.oldJob+'　／　今は'+z.job,92,330,28,'#ffdb99',600,875)
 avatar(people.at(-1),1152,207,245,col[1])
 for(let i=0;i<38;i++)rect(28+34.85*i,384,35,9,[col[0],col[1],jade,'#f2bf68'][i%4])
 text(x.local?'この街の中で　　／　　'+to:'そらいろ線　　／　　'+(stops.length-1)+' 区間',91,447,24,red,700,640)
 text(z.resident,1280,447,25,shade,630,510,font,'right')
 text(x.local?z.oldAddress:trim,91,513,43,ink,700,480,serif)
 text(x.local?z.address:to,1279,513,43,ink,700,480,serif,'right')
 line(612,494,750,494,red,4);dot(608,494,7,red);line(728,480,750,494,red,4);line(728,509,750,494,red,4)
 line(58,558,1320,558,rule,3,[10,8]);dot(27,558,20,'#e0e9dd');dot(1352,558,20,'#e0e9dd')
 const explain=T.closeLine(n,track)
 const yy=571
 line(123,yy+116,123,yy+(stops.length-1)*235+116,jade,5)
 for(const [i,s]of stops.entries()){
  const y=yy+i*235,choice=track[i],town=W.townInfo(s.t),[key]=T.poems[s.t],shadePair=choice==='s'?soundInk:inks[key]
  if(i>0){
   line(203,y,1270,y,rule,2)
   rect(58,y-21,130,42,oat,12)
   text(s.line||'同じ街',123,y+9,24,red,700,117,font,'center')
  }
  dot(123,y+116,16,jade);dot(123,y+116,9,white)
  avatar(people[i],263,y+114,139,shadePair[1],false)
  text(town.title,363,y+74,35,ink,700,680)
  text(s.role+'　／　'+W.name(s.who)+'　・　'+W.profile(s.who).job,365,y+126,24,shade,600,674)
  text((choice==='s'?'音':'色')+'　'+T.word(s.t,choice),365,y+184,31,shadePair[0],700,680,serif)
  stamp(g,1172,y+115,198,s.t,town.kind,choice,key)
 }
 const base=yy+stops.length*235+12
 rect(80,base,1220,202,'#fff1d6',25)
 text(z.name+'の返事　　／　　昔の家から持ってきたもの　　'+z.keepsake,115,base+54,25,red,700,1148)
 const words='「'+explain.clause+'」'
 let cut=words.length
 if(words.length>31){
  cut=Math.ceil(words.length/2)
  for(let i=0;i<12;i++){
   const k=cut+(i%2?-(i+1)/2:i/2)
   if('、。！？'.includes(words[k])&&words.length-k<32){cut=k+1;break}
  }
  if('、。！？…」'.includes(words[cut]))cut++
 }
 text(words.slice(0,cut),110,base+(cut===words.length?141:112),36,ink,650,1135,serif)
 if(cut<words.length)text(words.slice(cut),116,base+164,36,ink,650,1135,serif)
 text('風待ち群島　　／　　わたしの旅の記録',92,H-63,22,jade,720)
 text(String(stops.length).padStart(2,'0')+'  STAMPS      ·      '+z.id+'  /  '+track.toUpperCase(),1280,H-63,22,shade,750,550,font,'right')
 return canvas
}
