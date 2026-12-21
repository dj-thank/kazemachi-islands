/* The morning trades of Windwaiting Archipelago. No assets or dependencies. */
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b,x,y)=>Math.hypot(a-x,b-y);
const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function random(seed){let s=seed>>>0;return()=>{s+=0x6D2B79F5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const palette=['#ec7869','#74aeba','#efbc55','#9b88c0','#82ad78'];
function rr(c,x,y,w,h,r=10){c.beginPath();c.roundRect(x,y,w,h,r);}
function fill(c,color){c.fillStyle=color;c.fill();}
function line(c,points,color,width=2){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
function circle(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,TAU);fill(c,col);}
function label(c,s,x,y,size=12,col='#314e5a',align='center',weight=600){c.fillStyle=col;c.font=`${weight} ${size}px system-ui, sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);}
function panel(c,x,y,w,h){c.save();c.shadowColor='#38596b22';c.shadowBlur=12;c.shadowOffsetY=5;rr(c,x,y,w,h,12);fill(c,'#fffaf0');c.restore();}
function brass(c,x,y,r){circle(c,x,y+2,r,'#9a6f31');circle(c,x,y,r,'#edcd83');circle(c,x-1,y-2,r*.66,'#fff1bc');}
function star(c,x,y,r,col='#f9dc8a'){c.beginPath();for(let i=0;i<10;i++){let a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}c.closePath();fill(c,col);}
function button(c,x,y,w,h,text,col='#426d78'){c.save();c.shadowColor='#23424c25';c.shadowBlur=3;c.shadowOffsetY=3;rr(c,x,y,w,h,10);fill(c,col);c.restore();label(c,text,x+w/2,y+h/2,12,'#fff9e9');}
function flower(c,x,y,type,scale=1,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);line(c,[[0,0],[0,28]],'#779b6a',3);c.beginPath();c.ellipse(6,18,8,3,-.55,0,TAU);fill(c,'#9aba79');let col=palette[type%5];for(let i=0;i<5;i++){let a=i*TAU/5;c.beginPath();c.ellipse(Math.sin(a)*6,Math.cos(a)*6,5,7,-a,0,TAU);fill(c,col);}circle(c,0,0,3.5,'#ffedac');c.restore();}
function puff(c,x,y,s=1){c.save();c.globalAlpha=.6;circle(c,x,y,13*s,'#fff');circle(c,x+15*s,y-5*s,17*s,'#fff');circle(c,x+33*s,y,12*s,'#fff');c.restore();}

export function createGame(g){
 const rand=random((g.seed^Math.imul(g.town||1,2654435761))>>>0), pick=n=>Math.floor(rand()*n), en=!!g.en, level=clamp(g.level||0,0,2);
 let won=false,winAt=0,now=0,bursts=[],pointerHeld=false;
 const tr=(ja,enText)=>en?enText:ja;
 function sound(n){try{g.note?.(n);}catch{}}
 function finish(){if(won)return;won=true;winAt=now;for(let i=0;i<45;i++)bursts.push({x:180,y:145,vx:(rand()-.5)*200,vy:-50-rand()*150,r:2+rand()*4,col:palette[i%5]});sound(84);g.win?.();}
 function base(c,t,night=false){
  c.clearRect(0,0,360,324);let sky=c.createLinearGradient(0,0,0,324);sky.addColorStop(0,night?'#263d61':'#c4e4ec');sky.addColorStop(1,night?'#566683':'#eef3dc');c.fillStyle=sky;c.fillRect(0,0,360,324);
  if(!night){circle(c,306,34,22,'#fff5c8');puff(c,18+Math.sin(t*.12)*8,45,.8);puff(c,250+Math.sin(t*.1)*8,90,.7);puff(c,-15,252,1.2);}
  c.save();c.globalAlpha=.12;for(let i=0;i<7;i++){let x=i*67-35;line(c,[[x,296],[x+20,274],[x+47,296]],night?'#fff':'#427b84',1);}c.restore();
 }
 function heading(c,title,subtitle){label(c,title,180,21,15);label(c,subtitle,180,42,10,'#567a80', 'center',500);}
 function end(c,dt){
  if(!won)return;let age=now-winAt;
  // Each trade leaves a different little piece of life behind.
  if(g.kind===0){for(let i=0;i<7;i++){let x=((age*77+i*63)%430)-35,y=90+i*25+Math.sin(age*2+i)*13;c.save();c.translate(x,y);c.rotate(Math.sin(age+i)*.2);rr(c,-9,-6,18,12,2);fill(c,'#fff8df');line(c,[[-9,-6],[0,1],[9,-6]],'#cb9b55',1);c.restore();}}
  if(g.kind===1){for(let i=0;i<4;i++){let r=10+((age*22+i*8)%32);c.save();c.globalAlpha=(1-(r-10)/32)*.65;c.beginPath();c.arc([42,133,227,318][i],270,r,0,TAU);c.strokeStyle=palette[i];c.lineWidth=2;c.stroke();c.restore();}for(let i=0;i<4;i++)puff(c,171+i*6,105-((age*25+i*18)%70),.2);}
  if(g.kind===2){line(c,[[160,228],[198,224]],'#c87470',6);c.save();c.translate(180,228);c.beginPath();c.ellipse(-12,-2,13,6,.35,0,TAU);c.ellipse(12,-2,13,6,-.35,0,TAU);c.strokeStyle='#b96f72';c.lineWidth=3;c.stroke();c.restore();for(let i=0;i<8;i++){let a=i*TAU/8+age*.4;flower(c,180+Math.cos(a)*113,190+Math.sin(a)*69,i%5,.4,a);}}
  if(g.kind===3){let x=330-((age*130)%410),y=64+age*12;c.save();c.globalAlpha=.9;line(c,[[x+46,y-16],[x,y]],'#f7e6ad',2);star(c,x,y,6,'#fff1c2');c.restore();for(let i=0;i<9;i++)star(c,35+i*36,270+Math.sin(age*2+i)*8,3,'#e8d497');}
  if(g.kind===4){c.save();c.globalAlpha=.35;for(let i=0;i<5;i++){let r=26+age*15+i*8;c.beginPath();c.arc(323,91,r,0,TAU);c.strokeStyle=palette[i];c.lineWidth=3;c.stroke();}c.restore();}
  for(let b of bursts){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=140*dt;c.save();c.translate(b.x,b.y);c.rotate(now*2+b.vx);rr(c,-b.r,-b.r,2*b.r,b.r,1);fill(c,b.col);c.restore();}
  if(age<2.8){let a=clamp(age*3,0,1);c.save();c.globalAlpha=a;panel(c,59,128,242,52);const ja=['追い風に、手紙をのせて。','今日も、みんなの目的地へ。','気持ちまで、花束に。','町の夜空に、星座が戻った。','水晶の温室に、朝が来た。'],eng=['Letters on a fair wind.','Everyone, safely on their way.','Flowers, wrapped with love.','The constellation shines again.','Morning in the crystal house.'];label(c,tr(ja[g.kind],eng[g.kind]),180,154,en?12:13);c.restore();}
 }
 function progressDots(c,n,k,y=305){for(let i=0;i<n;i++)circle(c,180+(i-(n-1)/2)*17,y,4,i<k?'#c69646':'#fff9eb');}
 let game;

 if(g.kind===0){
  // Independently turning sail dials: the little brass arrow is the wind.
  const count=level===0?3:4, positions=count===3?[[85,140],[265,140],[175,235]]:[[90,132],[270,132],[90,240],[270,240]];
  let wheels=positions.map(([x,y],i)=>{let target=pick(12)*TAU/12,steps=2+pick(7);return{x,y,target,a:target+steps*TAU/12,locked:false,id:i};}),drag=-1,offset=0,hold=0;
  const radius=count===3?42:38;
  function aligned(w){return Math.abs(angleDiff(w.a,w.target))<.11;}
  game={
   draw(c,t,dt){base(c,t);heading(c,tr('風車港の朝しごと','Morning at Windmill Port'),tr('羽根の先を、金色の風向きへ','Turn each sail toward the gold arrow'));
    for(let w of wheels){let okay=aligned(w);line(c,[[w.x,w.y+20],[w.x,w.y+radius+17]],'#9b8760',13);line(c,[[w.x-8,w.y+radius+17],[w.x+8,w.y+radius+17]],'#cbb689',16);circle(c,w.x,w.y,radius+7,'#ffffff65');c.save();c.setLineDash([2,6]);c.beginPath();c.arc(w.x,w.y,radius+4,0,TAU);c.strokeStyle='#5d909758';c.lineWidth=1;c.stroke();c.restore();
     c.save();c.translate(w.x,w.y);c.rotate(w.target);c.beginPath();c.moveTo(radius+1,-7);c.lineTo(radius+14,0);c.lineTo(radius+1,7);c.closePath();fill(c,'#d7a13d');c.restore();
     c.save();c.translate(w.x,w.y);c.rotate(w.a);for(let j=0;j<4;j++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(3,-3);c.lineTo(radius-4,-11);c.lineTo(radius,4);c.lineTo(8,8);c.closePath();c.shadowColor='#35535d30';c.shadowBlur=4;c.shadowOffsetY=3;fill(c,j===3?'#e9b85c':okay?'#8cba9b':['#719ba3','#d9e5ce','#719ba3'][j%3]);c.shadowColor='transparent';line(c,[[0,0],[radius,0]],'#fff3cb',1.2);}c.restore();
     brass(c,w.x,w.y,8);let kx=w.x+Math.cos(w.a)*radius*.8,ky=w.y+Math.sin(w.a)*radius*.8;circle(c,kx,ky,7,'#fff3c9');circle(c,kx,ky,2.5,'#c79443');if(okay){star(c,w.x+radius-3,w.y-radius+4,7,'#e0ae4b');}
    }
    let all=wheels.every(aligned);hold=all?hold+dt:0;if(hold>.65)finish();progressDots(c,count,wheels.filter(aligned).length);if(all&&!won)label(c,tr('いい風！','A fair wind!'),180,284,11);end(c,dt);
   },pointer(type,x,y){if(won)return;if(type==='down'){drag=wheels.findIndex(w=>dist(w.x,w.y,x,y)<radius+16);if(drag>=0){let w=wheels[drag];offset=w.a-Math.atan2(y-w.y,x-w.x);sound(60+drag*4);}}else if(type==='move'&&drag>=0){let w=wheels[drag];w.a=Math.atan2(y-w.y,x-w.x)+offset;}else if(type==='up'||type==='cancel'){if(drag>=0){let w=wheels[drag];w.a=Math.round(w.a/(TAU/12))*TAU/12;if(aligned(w))sound(76);}drag=-1;}},
   hint(){return tr('白い取っ手を回し、羽根の先を金の矢印へ。','Drag the white handles to aim at the gold arrows.');},progress(){return wheels.filter(aligned).length/count;},
   solve(){let out=[];for(let w of wheels){let r=radius*.8;out.push({type:'down',x:w.x+Math.cos(w.a)*r,y:w.y+Math.sin(w.a)*r},{type:'move',x:w.x+Math.cos(w.target)*r,y:w.y+Math.sin(w.target)*r},{type:'up',x:w.x+Math.cos(w.target)*r,y:w.y+Math.sin(w.target)*r});}out.push({wait:1});return out;}
  };
 }else if(g.kind===1){
  const stations=[tr('港','PORT'),tr('庭','GARDEN'),tr('灯台','LIGHT'),tr('広場','SQUARE')],leaves=[42,133,227,318],switches=[pick(2),pick(2),pick(2)],junctions=[[180,122],[91,202],[269,202]],total=4+level;
  const orders=Array.from({length:total},(_,i)=>(i+pick(4))%4);for(let i=1;i<total;i++)if(orders[i]===orders[i-1])orders[i]=(orders[i]+1)%4;
  let delivered=0,travel=0,active=false,route=0,bad=0;
  function path(dest){return [[180,75],[180,122],[dest<2?91:269,202],[leaves[dest],257]];}
  function along(points,s){let lens=[],len=0;for(let i=1;i<points.length;i++){let l=dist(...points[i-1],...points[i]);lens.push(l);len+=l;}let d=s*len;for(let i=0;i<lens.length;i++){if(d<=lens[i]){let a=d/lens[i];return[points[i][0]+(points[i+1][0]-points[i][0])*a,points[i][1]+(points[i+1][1]-points[i][1])*a];}d-=lens[i];}return points.at(-1);}
  game={draw(c,t,dt){base(c,t);heading(c,tr('環状駅の分岐係','The Junction Keeper'),tr('分岐を切り替え、行き先へ発車','Set the points, then send the train'));
   panel(c,11,62,111,36);label(c,tr('行き先','NEXT STOP'),22,73,9,'#6b7b79','left');label(c,stations[orders[Math.min(delivered,total-1)]],66,87,12,palette[orders[Math.min(delivered,total-1)]]);
   for(let i=0;i<4;i++){let p=path(i);line(c,p,'#62888c',11);line(c,p,'#d4dcce',7);line(c,p,'#688a8e',1);for(let j=0;j<14;j++){let [x,y]=along(p,j/14);line(c,[[x-4,y],[x+4,y]],'#56767a',1);}}
   line(c,path(switches[0]*2+switches[1+switches[0]]),'#e2b95e',3);
   for(let j=0;j<3;j++){let [x,y]=junctions[j];circle(c,x,y+3,19,'#7c7770');circle(c,x,y,19,'#f5dea3');let dx=switches[j]?11:-11;line(c,[[x,y-10],[x+dx,y+8]],'#4c7881',5);brass(c,x,y-4,4);label(c,'↔',x+26,y,13,'#456c76');}
   for(let i=0;i<4;i++){panel(c,leaves[i]-31,258,62,27);circle(c,leaves[i]-22,271,4,palette[i]);label(c,stations[i],leaves[i]+4,271,en?8:11);}
   let pos=active?along(path(route),Math.min(travel/1.8,1)):[180,78];c.save();c.translate(pos[0],pos[1]);c.shadowColor='#34556240';c.shadowBlur=6;c.shadowOffsetY=4;rr(c,-13,-12,26,22,5);fill(c,palette[orders[Math.min(delivered,total-1)]]);c.shadowColor='transparent';rr(c,-8,-8,16,7,2);fill(c,'#ffedb8');circle(c,-8,12,4,'#48646b');circle(c,8,12,4,'#48646b');c.restore();
   if(active){travel+=dt;if(travel>=2.05){active=false;travel=0;if(route===orders[delivered]){delivered++;sound(76+delivered);if(delivered===total)finish();}else{bad=1.6;sound(48);}}}
   if(bad>0){bad-=dt;label(c,tr('別のホームでした。もう一度！','Another platform. Try again!'),180,298,10,'#9d6450');}else{progressDots(c,total,delivered,303);}
   button(c,237,65,107,32,active?tr('運行中…','ON THE WAY'):tr('発車 →','DEPART →'),active?'#94a7a2':'#496f78');end(c,dt);
  },pointer(type,x,y){if(type!=='down'||active||won)return;let i=junctions.findIndex(p=>dist(...p,x,y)<31);if(i>=0){switches[i]^=1;sound(60+i*3);}else if(x>=230&&y>=58&&y<=105){route=switches[0]*2+switches[1+switches[0]];active=true;travel=0;sound(68);}},hint(){return tr('丸い分岐をタップ。色の行き先を選んで「発車」。','Tap the round switches, match the destination, then DEPART.');},progress(){return delivered/total;},solve(){if(active)return[{wait:2.2}];if(delivered>=total)return[];let target=orders[delivered],branch=target>>1,out=[];if(switches[0]!==branch)out.push({type:'down',x:180,y:122});if(switches[branch+1]!==target%2)out.push({type:'down',x:junctions[branch+1][0],y:202});out.push({type:'down',x:280,y:80},{wait:2.2});return out;}}
 }else if(g.kind===2){
  const names=en?['CORAL','SKY','GOLD','LILAC','LEAF']:['珊瑚','空','金','藤','若葉'];let total=3,round=0,selected=[],error=0,wrapped=0,lastPick=-1;
  const recipes=Array.from({length:total},()=>Array.from({length:3+level},()=>pick(5)));
  const xs=[40,110,180,250,320];
  game={draw(c,t,dt){base(c,t);heading(c,tr('花市場の仕立て屋','The Bouquet Atelier'),tr('左から順に、今日の花束を','Pick the flowers in the order shown'));
   // Painted awning and the handwritten order slip.
   for(let i=0;i<10;i++){rr(c,i*36,55,36,17,[0,0,9,9]);fill(c,i%2?'#fff5da':'#d98d77');}panel(c,27,83,306,58);label(c,tr(`ご注文 ${Math.min(round+1,3)} / 3`,`ORDER ${Math.min(round+1,3)} / 3`),43,95,9,'#8c8c76','left');
   let recipe=recipes[Math.min(round,total-1)];for(let i=0;i<recipe.length;i++){let x=180+(i-(recipe.length-1)/2)*45;flower(c,x,119,recipe[i],.65);if(i<selected.length){circle(c,x+10,109,7,'#7eaa7d');label(c,'✓',x+10,109,9,'#fff');}if(i===selected.length&&!wrapped){line(c,[[x-12,135],[x+12,135]],'#c79d4b',2);}}
   c.save();c.translate(180,200);c.rotate(-.12);c.beginPath();c.moveTo(-45,-27);c.lineTo(9,62);c.lineTo(48,-27);c.closePath();fill(c,'#c9a886');c.beginPath();c.moveTo(-45,-27);c.lineTo(9,62);c.lineTo(-6,-17);c.closePath();fill(c,'#e2c4a2');c.restore();
   selected.forEach((f,i)=>flower(c,180+(i-(recipe.length-1)/2)*13,181+Math.abs(i-(recipe.length-1)/2)*3,f,1.1,(i-(recipe.length-1)/2)*.21));
   if(wrapped>0){wrapped-=dt;c.save();c.globalAlpha=Math.min(1,wrapped*2);line(c,[[160,229],[198,224]],'#c87470',6);label(c,tr('お届けします ♡','READY WITH LOVE'),180,248,10,'#a25f62');c.restore();if(wrapped<=0){round++;if(round===total)finish();else selected=[];}}
   line(c,[[17,295],[343,295]],'#a89571',7);for(let i=0;i<5;i++){let jig=lastPick===i?Math.sin(t*20)*2:0;rr(c,xs[i]-23,270,46,27,5);fill(c,i%2?'#729294':'#9fa67d');for(let j=-1;j<=1;j++)flower(c,xs[i]+j*10,258+jig+Math.abs(j)*4,i,.7,j*.15);label(c,names[i],xs[i],311,en?8:10);}
   if(error>0){error-=dt;label(c,tr('順番を見て、次の一輪を','Check the next flower on the order'),180,155,10,'#a5655a');}
   label(c,`${Math.min(round,3)} / 3`,323,205,11,'#758783');end(c,dt);
  },pointer(type,x,y){if(type!=='down'||won||wrapped>0)return;if(y>236){let i=xs.findIndex(a=>Math.abs(x-a)<30);if(i<0)return;lastPick=i;let r=recipes[round];if(i===r[selected.length]){selected.push(i);sound(64+selected.length*3);if(selected.length===r.length)wrapped=1.15;}else{error=1.7;sound(52);}}else if(y>155&&y<236&&selected.length){selected.pop();sound(58);}},hint(){return tr('注文札の左から順に花をタップ。花束をタップで一輪戻せます。','Tap the flowers in order. Tap the bouquet to undo one stem.');},progress(){return Math.min(1,(round+selected.length/(3+level))/total);},solve(){if(wrapped>0)return[{wait:1.4}];if(round>=total)return[];return[...recipes[round].slice(selected.length).map(i=>({type:'down',x:xs[i],y:267})),{wait:1.4}];}}
 }else if(g.kind===3){
  const total=2+Math.floor(level/2),n=6+level,shapes=[];
  for(let r=0;r<total;r++){let pts=[],phase=rand()*TAU;for(let i=0;i<n;i++){let a=phase+i*TAU/n,rx=95+rand()*25,ry=62+rand()*15;pts.push([180+Math.cos(a)*rx,176+Math.sin(a)*ry]);}let start=pick(n);pts=Array.from({length:n},(_,i)=>pts[(start+i)%n]);shapes.push(pts);}
  let round=0,next=0,dragging=false,tip=[180,170],settle=0,error=0;
  function take(x,y){if(settle>0||round>=total)return;let p=shapes[round][next];if(p&&dist(...p,x,y)<20){next++;sound(62+next*2);if(next===n){settle=1.4;dragging=false;}}}
  game={draw(c,t,dt){base(c,t,true);let p=shapes[Math.min(round,total-1)];for(let i=0;i<40;i++){let x=(i*83+17)%360,y=(i*47+67)%267;circle(c,x,y,.7+(i%3)*.3,'#cadfe2');}label(c,tr('天文台の星図修復','The Star Cartographer'),180,23,15,'#fff1c3');label(c,tr('1から、星の道をつないで','Trace the stars, starting at 1'),180,45,11,'#d2dfdf');
   // Observatory roof silhouette and warm little windows.
   c.beginPath();c.arc(180,343,89,Math.PI,TAU);fill(c,'#263f52');rr(c,158,282,44,34,10);fill(c,'#253f52');rr(c,171,287,17,23,5);fill(c,'#eac785');
   if(next>1)line(c,p.slice(0,next),'#f5dc9a',2.5);if(dragging&&next>0&&next<n){c.save();c.setLineDash([3,5]);line(c,[p[next-1],tip],'#d2e3df77',1);c.restore();}
   for(let i=0;i<p.length;i++){let[x,y]=p[i],done=i<next,active=i===next;circle(c,x,y,active?16:11,active?'#f6dc9b22':'#c7e5f00a');if(active){c.save();c.globalAlpha=.6+Math.sin(t*3)*.2;c.beginPath();c.arc(x,y,15,0,TAU);c.strokeStyle='#f3d591';c.lineWidth=1;c.stroke();c.restore();}star(c,x,y,done?9:7,done?'#ffe9aa':'#c9dfdf');label(c,String(i+1),x+17,y-13,10,active?'#ffe3a4':'#bfd0dc');}
   if(settle>0){settle-=dt;let center=[p.reduce((s,a)=>s+a[0],0)/n,p.reduce((s,a)=>s+a[1],0)/n];c.save();c.globalAlpha=Math.min(1,settle);for(let i=0;i<n;i++)line(c,[p[i],center],'#f1d29835',1);c.restore();if(settle<=0){round++;if(round===total){next=n;finish();}else next=0;}}
   if(error>0){error-=dt;label(c,tr('次の番号の星へ','Follow the next number'),180,265,10,'#ffe4bd');}for(let i=0;i<total;i++)star(c,165+i*30,307,5,i<round?'#f9dc8a':'#7995a6');end(c,dt);
  },pointer(type,x,y){if(won)return;tip=[x,y];if(type==='down'){dragging=true;take(x,y);}else if(type==='move'&&dragging)take(x,y);else if(type==='up'||type==='cancel')dragging=false;},hint(){return tr('1→2→3…と星をなぞる。途中で指を離しても続けられます。','Trace 1 → 2 → 3… You can lift your finger and continue.');},progress(){return Math.min(1,(round+next/n)/total);},solve(){if(settle>0)return[{wait:1.6}];if(round>=total)return[];return[...shapes[round].slice(next).map((p,i)=>({type:i===0?'down':'move',x:p[0],y:p[1]})),{type:'up',x:0,y:0},{wait:1.6}];}}
 }else{
  const nodes=[[74+pick(15),222-pick(16)],[166+pick(22),126+pick(20)],[267+pick(14),220-pick(20)]],source=[22,269],target=[323,91];
  let all=[source,...nodes,target],selected=-1,offset=0,hold=0;
  let prisms=nodes.map((p,i)=>{let a=Math.atan2(p[1]-all[i][1],p[0]-all[i][0]),b=Math.atan2(all[i+2][1]-p[1],all[i+2][0]-p[0]);return{x:p[0],y:p[1],goal:pick(8),step:0,a,b};});
  prisms.forEach(p=>p.step=(p.goal+2+pick(5))%8);
  function reached(){let k=0;while(k<3&&prisms[k].step===prisms[k].goal)k++;return k;}
  game={draw(c,t,dt){base(c,t);heading(c,tr('水晶街のひかり職人','The Crystal Lightwright'),tr('水晶を回し、光を次の水晶へ','Turn the prisms to guide the light onward'));
   panel(c,13,59,180,33);label(c,tr('金色の線を、点線の道へ','Guide gold along the dotted path'),103,76,10);
   c.save();c.setLineDash([3,6]);line(c,all,'#819d9e6b',1.5);c.restore();
   // Floating receiver greenhouse.
   c.save();c.translate(...target);circle(c,0,0,23,'#f9f0d0');c.beginPath();c.moveTo(-14,11);c.lineTo(-14,-8);c.lineTo(0,-23);c.lineTo(14,-8);c.lineTo(14,11);c.closePath();fill(c,won?'#ffed93':'#7babb3');line(c,[[-14,-8],[14,-8]],'#f5db97',2);line(c,[[0,-23],[0,11]],'#f5db97',2);c.restore();
   let k=reached(),path=all.slice(0,k+2);if(k<3){let p=prisms[k],out=p.b+angleDiff(p.step*TAU/8,p.goal*TAU/8),dx=Math.cos(out),dy=Math.sin(out),len=430;path=all.slice(0,k+2);path.push([p.x+dx*len,p.y+dy*len]);}
   c.save();c.beginPath();c.rect(0,50,360,239);c.clip();c.shadowColor='#f9d86e';c.shadowBlur=12;line(c,path,'#ffe79a',5);line(c,path,'#fffbee',1.5);c.restore();
   for(let i=0;i<3;i++){let p=prisms[i],lit=i<=k,ang=(p.step-p.goal)*TAU/8+p.b;circle(c,p.x,p.y+6,29,'#9ba8a35c');circle(c,p.x,p.y,29,'#f8f1d6');c.save();c.translate(p.x,p.y);c.rotate(ang);c.beginPath();c.moveTo(20,0);c.lineTo(-11,-17);c.lineTo(-8,17);c.closePath();fill(c,lit?'#a6d8d0':'#9abcc8');line(c,[[20,0],[-2,0],[-11,-17]],'#e9fff1',1.3);line(c,[[-2,0],[-8,17]],'#6b9caa',1);c.restore();for(let j=0;j<8;j++){let a=j*TAU/8;circle(c,p.x+Math.cos(a)*24,p.y+Math.sin(a)*24,1.5,'#a4a58d');}let x=p.x+Math.cos(ang)*24,y=p.y+Math.sin(ang)*24;brass(c,x,y,4);label(c,String(i+1),p.x,p.y+40,10,'#637f84');if(i<k)star(c,p.x+24,p.y-24,6,'#c69c42');}
   brass(c,...source,10);circle(c,source[0],source[1],4,'#fff4bb');label(c,tr('光源','LAMP'),30,294,9);label(c,tr('灯りの温室','LIGHTHOUSE'),312,130,en?8:10);let allGood=k===3;hold=allGood?hold+dt:0;if(hold>.7)finish();progressDots(c,3,k,308);end(c,dt);
  },pointer(type,x,y){if(won)return;if(type==='down'){selected=prisms.findIndex(p=>dist(p.x,p.y,x,y)<35);if(selected>=0){let p=prisms[selected];offset=Math.atan2(y-p.y,x-p.x);pointerHeld=false;}}else if(type==='move'&&selected>=0){let p=prisms[selected];let a=Math.atan2(y-p.y,x-p.x);if(Math.abs(angleDiff(a,offset))>.24){let steps=Math.round(angleDiff(a,offset)/(TAU/8));p.step=(p.step+steps+16)%8;offset+=steps*TAU/8;pointerHeld=true;}}else if(type==='up'&&selected>=0){if(!pointerHeld){let p=prisms[selected];p.step=(p.step+1)%8;}sound(65+selected*4);selected=-1;}else if(type==='cancel')selected=-1;},hint(){return tr('水晶をタップで回転。1から順に、光を点線へ合わせましょう。','Tap a prism to turn it. Follow the dotted path from prism 1.');},progress(){return reached()/3;},solve(){let out=[];for(let p of prisms){let n=(p.goal-p.step+8)%8;for(let i=0;i<n;i++)out.push({type:'down',x:p.x,y:p.y},{type:'up',x:p.x,y:p.y});}out.push({wait:1});return out;}}
 }
 return {draw(ctx,time,dt){now=time;ctx.save();try{game.draw(ctx,time,clamp(dt,0,.065));}finally{ctx.restore();}},pointer(type,x,y){game.pointer(type,x,y);},hint:()=>game.hint(),progress:()=>clamp(game.progress(),0,1),solve:()=>game.solve()};
}
