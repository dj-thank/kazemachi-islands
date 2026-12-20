// An original printable strip for this visitor. The only variable data are
// the five punches and the interface language. No player name or timestamp.
const {PI,cos:C,sin:S}=Math,T=2*PI
export function drawTicket(g,mask,en){
 const gold='#ffda8f',ink='#192d4d',cream='#fff1c8',snow='#fffbea',rust='#b94031',jade='#11616b'
 const serif='"Yu Mincho","Noto Serif JP",Georgia,serif',sans='system-ui,"Yu Gothic",sans-serif'
 let seed=773
 const pick=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const box=(x,y,w,h,t,c=0)=>{g.beginPath();if(c&&g.roundRect)g.roundRect(x,y,w,h,c);else g.rect(x,y,w,h);g.fillStyle=t;g.fill()}
 const stroke=(t,w=1.5,d=[])=>{g.setLineDash(d);g.lineWidth=w;g.strokeStyle=t;g.stroke();g.setLineDash([])}
 const dot=(x,y,r,t,edge=null,m=2)=>{g.beginPath();g.arc(x,y,r,0,T);if(t){g.fillStyle=t;g.fill()}if(edge)stroke(edge,m)}
 const ellipse=(x,y,a,b,t,edge=null,m=2)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,T);if(t){g.fillStyle=t;g.fill()}if(edge)stroke(edge,m)}
 const say=(x,y,t,col,f,align='center',max=1660)=>{g.textAlign=align;g.font=f;g.fillStyle=col;g.fillText(t,x,y,max)}
 function star(x,y,r,c){
  g.save();g.translate(x,y);g.fillStyle=c
  for(let j=0;j<4;j++){
    g.rotate(PI*.5);g.beginPath();g.moveTo(0,0);g.lineTo(0,-r);g.quadraticCurveTo(0,0,r,0);g.fill()
  }
  g.restore()
 }
 function rotor(x,y,r){
  g.save();g.translate(x,y);g.scale(r/100,r/100)
  dot(0,0,104,'#173962',cream,2.8)
  dot(0,0,98,'#28698a',gold,9)
  for(let i=0;i<8;i++){
    g.rotate(PI/4)
    g.fillStyle=i%2?'#55bfbd':snow;g.beginPath();g.moveTo(3,0)
    g.bezierCurveTo(24,-51,43,-63,85,-34);g.bezierCurveTo(43,-56,72,6,3,0);g.fill()
    stroke(gold,2.4)
  }
  dot(0,0,22,ink,gold,6);dot(0,0,10,gold)
  g.restore()
 }
 g.save()
 let bg=g.createLinearGradient(0,0,372,701)
 for(const [r,t] of [[0,'#081835'],[.41,'#173259'],[.685,'#295881'],[1,'#e6886e']])bg.addColorStop(r,t)
 box(0,0,1800,840,cream)
 g.beginPath();g.rect(33,31,1734,776);stroke(ink,3.5)
 g.beginPath();g.rect(43,41,1714,756);stroke('#bc8442',1.3)
 g.save();g.beginPath();g.rect(55,53,1690,454);g.clip();box(55,53,1690,458,bg)
 for(let i=0;i<580;i++){
   let x=54+pick()*1700,y=45+pick()*477
   if(x<885&&y<421)continue
   if(i%7===0)star(x,y,3.7+9*pick(),i%2?snow:gold)
   else dot(x,y,.65+pick()*2.17,i%4?snow:'#72eadc')
 }
 // The rail makes a loop around the music hall, then vanishes at the edge.
 function track(y,tilt,a,b,t=gold){
   g.save();g.translate(1340,y);g.rotate(tilt)
   ellipse(0,0,a,b,null,t,3.2);ellipse(0,0,a-7,b-9,null,t,1.47)
   g.restore()
 }
 track(464,-.186,750,92);track(422,.179,472,91,'#88d7cf')
 for(let d of [1,-1]){
  g.save();g.translate(1340,263);g.scale(d,1)
  g.beginPath();g.moveTo(5,48);g.bezierCurveTo(194,143,217,-71,367,-81);g.bezierCurveTo(232,-89,136,-64,5,24)
  g.fillStyle='#b2eee4';g.fill();stroke(gold,4.8)
  g.beginPath();g.moveTo(5,29);g.bezierCurveTo(167,86,234,-100,367,-81);stroke(cream,8.7)
  star(242,-38,18,'#d5664c')
  g.restore()
 }
 for(let i=0;i<5;i++){
   let y=501-i*40,u=368-52*i,t=i%2?'#1f7589':'#235272'
   ellipse(1340,y,u,53,t,gold,3)
   for(let j=0;j<2*u/27;j++){
    const j0=1340-u+j*27+12,m=1-((j0-1340)/u)**2
    box(j0,y-3+29*m,22,25,['#39a99b','#ca6455','#efb45e','#faf2c5','#539fcf'][j%5])
    box(j0+5,y+2+29*m,9,8,j%5===3?ink:cream)
   }
   ellipse(1340,y-8,u-4,28,'#194564',snow,4)
 }
 rotor(1340,211,125)
 star(1123,166,38,gold);star(1573,136,28,cream)
 g.beginPath();g.arc(939,127,43,-1.136,2.699);g.quadraticCurveTo(988,151,957,88);g.fillStyle=cream;g.fill()
 say(120,130,'K A Z E M A C H I     /     0 0 0   —   0 0 6   —   0 2 3',gold,'650 23px '+sans,'left')
 say(113,280,en?'Kazemachi Islands':'風 待 ち 群 島',snow,'700 '+(en?100:110)+'px '+serif,'left',806)
 say(116,366,en?'A Sky in Bloom':'空 に 咲 く 夜',gold,'600 53px '+serif,'left')
 say(119,459,en?'FROM DUSK TO DAWN     ✦     SKY BLUE LINE':'そらいろ線  ／  夕暮れから朝までの切符',snow,'600 29px '+sans,'left')
 g.restore()
 for(let i=0;i<64;i++)dot(67+i*26.472,506,5.9,cream)
 for(let i=0;i<5;i++){
   const x=182+i*253,y=638,has=(mask&(1<<i))!==0
   const labels=en?['TRAIN','FAIR','POST','HOTARU','LIGHTS']:['空の列車','夜市十五景','桟橋の手紙','ホタル','五百の灯']
   const note=[en?'Sky Blue':'そらいろ線','006','500 → 1','05:05','023'][i]
   let color=has?i%2?jade:rust:'#a79476'
   if(i){g.beginPath();g.moveTo(x-161,y);g.lineTo(x-92,y);stroke('#9d714c',2,[4,5]);star(x-126,y,10,'#997338')}
   g.save();g.translate(x,y);g.rotate(has?[-.096,.125,-.182,.114,-.111][i]:0)
   dot(0,0,79,null,color,has?5:1.5);dot(0,0,70,null,color,1.42)
   if(has)star(0,-33,17,color)
   else dot(0,-36,6,null,color)
   say(0,10,labels[i],color,'700 25px '+sans,'center',124)
   say(0,44,note,color,'600 17px '+sans,'center',97)
   g.restore()
   say(x,761,'0'+(i+1),ink,'600 18px '+sans)
 }
 g.beginPath();g.moveTo(1347,514);g.lineTo(1347,796);stroke(ink,1.64,[7,8])
 const count=Array.from({length:5},(_,i)=>mask>>i&1).reduce((a,b)=>a+b,0)
 say(1545,575,en?'FILM  PASS':'映  画  の  切  符',ink,'700 27px '+sans)
 say(1545,693,count+' / 5',mask===31?rust:ink,'700 108px Georgia,serif')
 say(1545,756,mask===31?(en?'ALL ABOARD':'全 区 間 乗 車 記 念'):'Nº 000−006−023',jade,'650 24px '+sans)
 g.restore()
}
export function ticketPicture(mask,en,button){
 const canvas=document.createElement('canvas')
 canvas.width=1800;canvas.height=840
 drawTicket(canvas.getContext('2d'),mask,en)
 const a=document.createElement('a')
 a.download='Kazemachi-Film-Pass-'+mask+'.png'
 a.href=canvas.toDataURL('image/png')
 document.body.appendChild(a);a.click();a.remove()
 if(button){const text=button.textContent;button.textContent=en?'Saved':'保存しました';setTimeout(()=>{if(button.isConnected)button.textContent=text},1700)}
}
