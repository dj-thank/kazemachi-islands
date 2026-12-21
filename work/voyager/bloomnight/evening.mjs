// Five small, self-contained street games. Logical drawing surface: 360 x 324.
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
function random(seed){let a=seed>>>0;return ()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function rr(c,x,y,w,h,r=8){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function box(c,x,y,w,h,fill,r=8,stroke){rr(c,x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}}
function ellipse(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=fill;c.fill();}
function line(c,pts,color,width=2){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
function txt(c,s,x,y,size=12,color='#315565',align='center'){c.font=`${size>=18?'700':'600'} ${size}px system-ui, sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);}
function star(c,x,y,r,color='#ffe2a1',n=5){c.beginPath();for(let i=0;i<n*2;i++){let a=i*Math.PI/n-Math.PI/2,rr=i%2?r*.45:r;i?c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):c.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}c.closePath();c.fillStyle=color;c.fill();}
function cloud(c,x,y,s=1,a=.65){c.save();c.globalAlpha=a;ellipse(c,x,y,26*s,9*s,'#fff');ellipse(c,x-13*s,y-6*s,13*s,11*s,'#fff');ellipse(c,x+6*s,y-10*s,18*s,15*s,'#fff');c.restore();}
function ship(c,x,y,s=1,color='#f6cf80',angle=0){c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);ellipse(c,1,12,25,6,'#32586a22');c.beginPath();c.moveTo(-25,0);c.lineTo(25,0);c.lineTo(16,11);c.quadraticCurveTo(0,18,-17,9);c.closePath();c.fillStyle=color;c.fill();line(c,[[-21,2],[21,2]],'#755b48',2);line(c,[[0,-37],[0,1]],'#77604c',2);c.beginPath();c.moveTo(-2,-36);c.quadraticCurveTo(-22,-20,-20,-4);c.lineTo(-2,-4);c.closePath();c.fillStyle='#fff9e6';c.fill();c.beginPath();c.moveTo(3,-32);c.quadraticCurveTo(20,-18,17,-6);c.lineTo(3,-6);c.closePath();c.fillStyle='#dcf1ed';c.fill();line(c,[[0,-36],[11,-39],[0,-42]],'#dd765b',2);c.restore();}
function fruit(c,x,y,r,kind=0,ripe=true,shine=true){let colors=ripe?['#ef8461','#edb74c','#a392da']:['#92b68b','#90b68d','#8cac8c'];ellipse(c,x,y+r*.7,r*.85,r*.28,'#4d61551c');ellipse(c,x,y,r,r*.96,colors[kind%3]);if(shine)ellipse(c,x-r*.3,y-r*.3,r*.18,r*.32,'#ffffff70');line(c,[[x,y-r*.75],[x+2,y-r*1.3]],'#735e48',2);ellipse(c,x+6,y-r*1.13,r*.45,r*.2,'#5d9679');}
function icon(c,k,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);if(k===0){star(c,0,0,17,'#ecc064');ellipse(c,-5,-5,2,2,'#fff8d8');}else if(k===1){c.beginPath();c.arc(0,0,16,0,TAU);c.fillStyle='#a19bd2';c.fill();ellipse(c,7,-5,13,12,'#f9edcf');}else if(k===2){ship(c,0,10,.64,'#d68c6d');}else if(k===3){line(c,[[0,15],[0,-12]],'#659d88',3);for(let i=0;i<3;i++){ellipse(c,-7,7-i*10,8,4,'#8eb69a');ellipse(c,7,2-i*10,8,4,'#70a58b');}}else if(k===4){c.beginPath();c.moveTo(-18,1);c.quadraticCurveTo(-7,-12,0,1);c.quadraticCurveTo(8,-12,18,1);c.strokeStyle='#d88969';c.lineWidth=4;c.stroke();}else{box(c,-13,-11,26,23,'#e4b45f',4);line(c,[[0,-17],[0,13]],'#a57d4f',2);ellipse(c,0,0,6,9,'#fff2af');}c.restore();}

export function createGame(g){
  const rng=random(g.seed),en=!!g.en,level=clamp(g.level||0,0,2),colors=g.colors||['#73b7ad','#e8ba73','#858db9'];
  let T=0,won=false,wonAt=0,lastNote=-99;
  const L=(a,b)=>en?b:a;
  const note=n=>{try{g.note?.(n);}catch{}};
  const finish=()=>{if(!won){won=true;wonAt=T;try{g.win();}catch{}}};
  function sky(c,warm=false){c.save();let grad=c.createLinearGradient(0,0,0,324);grad.addColorStop(0,warm?'#cbe4e4':'#c6e7ee');grad.addColorStop(1,'#f9edcf');c.fillStyle=grad;c.fillRect(0,0,360,324);ellipse(c,298,39,27,27,'#fff0bc');ellipse(c,298,39,36,36,'#fff5d529');cloud(c,38+Math.sin(T*.04)*12,54,.9);cloud(c,303,117,.7,.5);cloud(c,155,25,.5,.36);c.restore();}
  function plaque(c,title,sub){box(c,15,12,330,47,'#fff9e8db',12,'#ffffff9c');txt(c,title,180,29,15);txt(c,sub,180,47,10,'#6c817d');}
  function burst(c){if(!won)return;const age=T-wonAt;c.save();for(let i=0;i<28;i++){const a=i*2.399,tt=Math.max(0,age-(i%4)*.06),rad=20+tt*65;const x=180+Math.cos(a)*rad,y=160+Math.sin(a)*rad-tt*21;if(tt<3){c.globalAlpha=clamp(1-tt/3,0,1);c.save();c.translate(x,y);c.rotate(a+tt);box(c,-3,-5,6,10,[colors[0],colors[1],'#fff6d5',colors[2]][i%4],2);c.restore();}}c.restore();}
  let game;
  if(g.kind===5)game=music();else if(g.kind===6)game=orchard();else if(g.kind===7)game=harbor();else if(g.kind===8)game=library();else game=lighthouse();
  return {draw(c,time,dt){T=Number.isFinite(time)?time:T+dt;c.save();game.draw(c,Math.min(dt||0,.065));burst(c);c.restore();},pointer(type,x,y){if(!won)game.pointer(type,x,y);},hint:()=>game.hint(),progress:()=>won?1:clamp(game.progress(),0,1)};

  function music(){
    const names=en?['C','D','E','G','A']:['ド','レ','ミ','ソ','ラ'],midi=[60,62,64,67,69],phrases=[];
    let prev=Math.floor(rng()*5);
    for(let j=0;j<3;j++){let p=[];for(let i=0;i<3+level;i++){prev=(prev+1+Math.floor(rng()*4))%5;p.push(prev);}phrases.push(p);}
    let phase='listen',start=0.8,round=0,input=0,glow=-1,glowUntil=0,wrongUntil=0,played=-1,transition=0;
    const total=phrases.reduce((s,p)=>s+p.length,0);
    function advance(){round++;input=0;if(round===3){phase='done';finish();}else{phase='wait';transition=T+.85;}}
    function draw(c,dt){sky(c,true);const p=phrases[Math.min(round,2)];if(phase==='wait'&&T>=transition){phase='listen';start=T+.3;played=-1;}
      if(phase==='listen'){let k=Math.floor((T-start)/.65);if(k>=0&&k<p.length&&k!==played){played=k;glow=p[k];glowUntil=T+.4;note(midi[glow]);}if(k>=p.length){phase='play';input=0;glow=-1;}}
      plaque(c,L('風の音楽堂','Wind Music Hall'),won?L('空へ届く、あなたのメロディ','Your melody carries into the sky'):phase==='listen'?L('耳をすまして、光る鍵盤を見よう','Listen and watch the glowing keys'):phase==='wait'?L('いい音！ 次の小節へ','Beautiful! Here comes the next phrase'):L('同じ順番で、鍵盤を押そう','Play the keys in the same order'));
      // Brass organ and a striped canopy.
      box(c,37,93,286,103,'#547f80',14,'#d5e4c5');box(c,46,101,268,88,'#325a65',8);
      for(let i=0;i<9;i++){let h=20+Math.sin((i+1)*.55)*10;box(c,66+i*27,103-h,13,h+75,'#ddb976',6);box(c,68+i*27,104-h,3,h+60,'#fff0ba',2);ellipse(c,72+i*27,106-h,5,3,'#96774a');}
      box(c,31,182,298,101,'#be8860',12);box(c,37,181,286,14,'#e2b278',5);box(c,39,271,282,11,'#885f4e',3);
      const active=T<glowUntil?glow:-1;
      for(let i=0;i<5;i++){const x=48+i*54;box(c,x,200,48,60,'#735e50',7);box(c,x,196+(active===i?4:0),48,58,active===i?'#ffe2a0':'#fffae8',7,'#e8cd9f');if(i!==2&&i!==4)box(c,x+37,196,17,28,'#355563',4);txt(c,names[i],x+22,238,13,active===i?'#a36e3a':'#4e6c71');}
      let x=180-p.length*20;for(let i=0;i<p.length;i++){const xx=x+i*40+20,lit=phase==='listen'&&i===played||phase==='play'&&i<input||won;ellipse(c,xx,157,15,15,lit?'#ffdfa1':'#527784');txt(c,phase==='listen'&&i<=played||phase==='play'&&i<input||won?names[p[i]]:'♪',xx,157,11,lit?'#6a5f49':'#d6e7d8');}
      for(let i=0;i<3;i++){ellipse(c,152+i*28,298,5,5,i<round||won?'#d2a54b':'#9eb6ae');}
      if(T<wrongUntil)txt(c,L('ゆっくり、ここからもう一度','Take your time. Try this phrase again'),180,78,11,'#ae6e53');else if(phase==='play')txt(c,L('見本をもう一度 ↻','Replay the phrase ↻'),180,79,11,'#4d7d80');
      if(won)for(let i=0;i<6;i++)txt(c,'♪',60+i*46,135-Math.sin(T*2+i)*12,20,colors[i%3]);
    }
    function pointer(type,x,y){if(type!=='down')return;if(phase==='play'&&y>64&&y<94){phase='listen';start=T+.2;played=-1;input=0;return;}if(phase!=='play'||y<191||y>263)return;let k=Math.floor((x-48)/54);if(k<0||k>4||x>48+k*54+48)return;note(midi[k]);glow=k;glowUntil=T+.25;if(k===phrases[round][input]){input++;if(input===phrases[round].length)advance();}else{input=0;wrongUntil=T+1.2;}}
    return {draw,pointer,hint:()=>won?L('空にメロディが響いている','Your melody fills the sky'):phase==='play'?L('光った順に演奏。上の ↻ でもう一度聴けます','Repeat the lit keys. Tap ↻ above to hear again'):L('まず見本を聴こう。光る鍵盤もヒント','Listen first. The glowing keys are your guide'),progress:()=>((round===3?total:phrases.slice(0,round).reduce((s,p)=>s+p.length,0))+input)/total};
  }

  function orchard(){
    const goal=8+level*2,wind=(rng()-.5)*15,fruits=[];let basket=180,caught=0,spawn=.2,serial=0,drag=false,pop=0,miss=0;
    const lanes=[65,125,185,245,300];for(let i=lanes.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[lanes[i],lanes[j]]=[lanes[j],lanes[i]];}
    function add(){const ripe=serial%4!==3,x=lanes[serial%lanes.length]+(rng()-.5)*25;fruits.push({x,y:93,vy:26+rng()*10+level*3,ripe,kind:Math.floor(rng()*3),spin:rng()*TAU,id:serial++});}
    function draw(c,dt){sky(c);if(!won){spawn-=dt;if(spawn<=0){add();spawn=1.1+level*.05;}}
      plaque(c,L('雲上の果樹園','Cloud Orchard'),L('熟した色の実を集めよう · 緑の実はまだお休み','Catch colorful ripe fruit · leave the green fruit'));
      // The floating terrace.
      ellipse(c,180,307,157,14,'#57796520');box(c,21,279,318,22,'#c59b6d',13);box(c,23,274,314,14,'#8db993',7);for(let i=0;i<8;i++)line(c,[[40+i*40,289],[33+i*40,299]],'#a27a59',1);
      line(c,[[30,278],[40,157],[50,106]],'#927254',16);line(c,[[327,278],[320,152],[300,99]],'#927254',14);line(c,[[44,157],[100,111],[174,89],[250,108],[315,149]],'#927254',9);
      for(let i=0;i<9;i++){let xx=38+i*36,yy=98+Math.sin(i*.75)*11;ellipse(c,xx,yy,37,23,i%2?'#8fba92':'#a8c998');ellipse(c,xx-8,yy-9,22,12,'#bdd5a1');}
      for(let i=0;i<8;i++)fruit(c,53+i*35,104+Math.sin(i*2)*8,6,i%3,false,false);
      if(!won)for(let i=fruits.length-1;i>=0;i--){let f=fruits[i];f.y+=f.vy*dt;f.x+=Math.sin(T*1.2+f.spin)*wind*dt;if(f.y>248&&f.y<274&&Math.abs(f.x-basket)<33){fruits.splice(i,1);if(f.ripe){caught++;pop=T;note([72,76,79][f.kind]);if(caught>=goal){finish();break;}}else miss=T;continue;}if(f.y>287)fruits.splice(i,1);}
      fruits.forEach(f=>fruit(c,f.x,f.y,11,f.kind,f.ripe));
      c.save();c.translate(basket,263);line(c,[[-27,0],[-20,-22],[20,-22],[27,0]],'#8c6c4d',4);box(c,-32,-4,64,24,'#bb8b50',6);box(c,-34,-5,68,7,'#e4bb74',3);for(let i=0;i<5;i++)line(c,[[-25+i*12,3],[-22+i*12,16]],'#e7bd77',2);line(c,[[-28,8],[28,8]],'#956d43',2);for(let i=0;i<Math.min(caught,5);i++)fruit(c,-20+i*10,-6-(i%2)*4,6,i%3);c.restore();
      box(c,99,297,162,17,'#fff8e5d9',8);txt(c,`${caught} / ${goal}`,180,306,11,'#55796d');
      if(T-pop<.65&&caught>0)txt(c,'+1',basket,232-(T-pop)*24,16,'#c28b43');if(T-miss<1&&miss>0)txt(c,L('緑の実は、木へ返そう','Green fruit goes back to the tree'),180,79,11,'#647d64');
      if(won){for(let i=0;i<8;i++)star(c,50+i*38,145+Math.sin(T*2+i)*12,6,'#f7d57e');txt(c,L('収穫祭のはじまり！','Let the harvest festival begin!'),180,209,17,'#477561');}
    }
    function pointer(type,x,y){if(type==='down'){drag=true;basket=clamp(x,52,308);}if(type==='move'&&drag)basket=clamp(x,52,308);if(type==='up'||type==='cancel')drag=false;}
    return {draw,pointer,hint:()=>L('かごを左右にドラッグ。赤・金・紫の実を受け止めよう','Drag the basket sideways. Catch red, gold and purple fruit'),progress:()=>caught/goal};
  }

  function harbor(){
    let side=rng()>.5?1:-1;const route=[{x:180,y:264}];for(let i=0;i<4+level;i++)route.push({x:180+side*(65+rng()*40),y:237-i*(143/(3+level))});route.push({x:180,y:79});for(let i=2;i<route.length-1;i++)route[i].x=180+((i%2?side:-side))*(55+rng()*45);
    let boat={x:180,y:281},target={...boat},vx=0,vy=0,stage=0,drag=false,angle=0,flash=0,trail=[],trailClock=0;
    const obstacles=Array.from({length:3},(_,i)=>({x:80+rng()*200,y:120+i*50,r:19+rng()*8}));
    function draw(c,dt){sky(c);plaque(c,L('白帆の雲港','White Sail Harbor'),won?L('おかえり、風の旅人','Welcome home, sky sailor'):L('船をドラッグ · 光る輪を順番に通ろう','Drag to sail · pass through each glowing ring'));
      c.save();c.globalAlpha=.5;for(let i=0;i<7;i++){let y=93+i*31;line(c,[[20,y],[55,y-3],[89,y]],'#fff5d9',1);}c.restore();
      // Destination, suspended from chains.
      line(c,[[147,60],[147,82]],'#8f9c8d',2);line(c,[[213,60],[213,82]],'#8f9c8d',2);box(c,137,72,86,16,'#bf9166',5);box(c,141,69,78,8,'#e4bd85',3);for(let i=0;i<5;i++)line(c,[[149+i*15,74],[149+i*15,85]],'#957251',1);star(c,180,68,6,'#e9b75c');
      c.save();c.setLineDash([3,8]);line(c,route.map(p=>[p.x,p.y]),'#80aaac99',2);c.restore();
      obstacles.forEach((o,i)=>cloud(c,o.x+Math.sin(T*.4+i)*5,o.y,o.r/23,.68));
      route.forEach((p,i)=>{let current=i===stage;ellipse(c,p.x,p.y,current?18+Math.sin(T*3)*2:12,current?12:8,i<stage?'#d5ba7130':'#ffffff35');c.beginPath();c.ellipse(p.x,p.y,current?19:12,current?13:8,0,0,TAU);c.strokeStyle=i<stage?'#d5b65d':current?'#d6a74b':'#91b1b1';c.lineWidth=current?3:1.5;c.stroke();if(i>=stage)txt(c,String(i+1),p.x,p.y,10,current?'#9b7038':'#7f9a98');else txt(c,'✓',p.x,p.y,10,'#aa8f44');});
      if(!won){let dx=target.x-boat.x,dy=target.y-boat.y,d=Math.hypot(dx,dy),speed=60+level*7;let slow=obstacles.some(o=>Math.hypot(boat.x-o.x,boat.y-o.y)<o.r)? .7:1;let f=Math.min(1,dt*6);vx=mix(vx,d>2?dx/d*Math.min(speed,d*4)*slow:0,f);vy=mix(vy,d>2?dy/d*Math.min(speed,d*4)*slow:0,f);boat.x=clamp(boat.x+vx*dt,25,335);boat.y=clamp(boat.y+vy*dt,72,286);angle=mix(angle,vx*.003,f);let p=route[stage];if(p&&Math.hypot(boat.x-p.x,boat.y-p.y)<19){stage++;flash=T;note(65+stage*2);if(stage===route.length)finish();}trailClock+=dt;if(trailClock>.12){trail.push({x:boat.x,y:boat.y+12,t:T});trailClock=0;}trail=trail.filter(p=>T-p.t<1.6);}
      trail.forEach(p=>ellipse(c,p.x,p.y,3*clamp(1-(T-p.t)/1.6,0,1),2,'#ffffffa0'));ship(c,boat.x,boat.y,.78,colors[1],angle);
      if(drag&&!won){c.save();c.setLineDash([2,5]);line(c,[[boat.x,boat.y],[target.x,target.y]],'#6c999b',1);c.restore();ellipse(c,target.x,target.y,4,4,'#f0d18c');}
      box(c,81,298,198,17,'#fff8e5d9',8);txt(c,won?L('係留完了 · よい航海を！','Docked · a wonderful voyage!'):`${Math.min(stage+1,route.length)} / ${route.length}  ${L('次の航路輪','next ring')}`,180,306,10);
      if(won){cloud(c,40,210+Math.sin(T)*3,.8,.7);for(let i=0;i<5;i++){let x=151+i*15;line(c,[[x,70],[x,57]],'#a08158',1);c.beginPath();c.moveTo(x,57);c.lineTo(x+9,60);c.lineTo(x,63);c.fillStyle=colors[i%3];c.fill();}}
    }
    function pointer(type,x,y){if(type==='down'||type==='move'&&drag){drag=true;target={x:clamp(x,25,335),y:clamp(y,72,286)};}if(type==='up'||type==='cancel')drag=false;}
    return {draw,pointer,hint:()=>L('行き先を押して船を案内。金色の番号の輪から順番に','Press or drag toward your destination. Follow gold numbered rings'),progress:()=>stage/route.length};
  }

  function library(){
    let art=Math.floor(rng()*3),tiles=[],folio=0,turning=-1;
    const folios=2;
    function shuffle(){tiles=[0,1,2,3,4,5];for(let i=5;i>0;i--){let j=Math.floor(rng()*(i+1));[tiles[i],tiles[j]]=[tiles[j],tiles[i]];}if(tiles.every((v,i)=>v===i))[tiles[0],tiles[1]]=[tiles[1],tiles[0]];}
    shuffle();let selected=-1,moves=0;
    const ox=48,oy=118,tw=88,th=73;
    function picture(c,x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();let z=w/264;c.translate(x,y);c.scale(z,z);box(c,0,0,264,146,'#f7e6bd',0);for(let i=0;i<6;i++){cloud(c,22+i*54,22+(i%2)*10,.5,.6);}ellipse(c,215,26,17,17,'#f1c76e');
      if(art===0){line(c,[[0,126],[70,108],[137,115],[214,103],[264,120]],'#88afa0',25);for(let i=0;i<3;i++){let xx=22+i*93;box(c,xx,69-i*8,48,54+i*8,['#daaa7c','#8eaaa2','#b8a2a3'][i],4);c.beginPath();c.moveTo(xx-5,70-i*8);c.lineTo(xx+24,46-i*8);c.lineTo(xx+53,70-i*8);c.closePath();c.fillStyle='#bd8065';c.fill();box(c,xx+18,90,13,29,'#4d737c',6);box(c,xx+6,77-i*8,9,12,'#fff0bd',2);}line(c,[[0,63],[75,44],[177,55],[264,22]],'#9e8c6d',1);for(let i=0;i<8;i++){let xx=i*38;star(c,xx,51-xx*.07,3,'#dbac51');}}
      else if(art===1){line(c,[[25,141],[43,68],[119,80],[151,119],[232,53]],'#a08a64',4);for(let i=0;i<6;i++){let xx=23+i*44,yy=78+Math.sin(i*1.5)*29;ellipse(c,xx,yy,20,20,['#8fae96','#abbd9d','#d7b574'][i%3]);fruit(c,xx+3,yy+3,6,i%3);}box(c,152,99,51,27,'#c49366',5);line(c,[[147,98],[177,78],[209,98]],'#8a9b92',4);}
      else{line(c,[[0,116],[264,116]],'#94b9b0',3);ship(c,69,106,1.1,'#c38e6f');ship(c,199,77,.8,'#d8b467');box(c,124,77,24,54,'#eee3c6',4);box(c,120,73,32,12,'#d09b64',3);box(c,128,62,16,14,'#698e88',3);star(c,136,65,7,'#ffe2a0');}
      // Six unique emblems make every piece identifiable without color.
      for(let i=0;i<6;i++){let xx=(i%3)*88+12,yy=Math.floor(i/3)*73+13;ellipse(c,xx,yy,9,9,'#fff9e9e8');txt(c,String(i+1),xx,yy,10,'#6e7d77');}c.restore();}
    function draw(c,dt){if(turning>=0&&T-turning>1.1&&!won){folio++;art=(art+1)%3;shuffle();turning=-1;}
      sky(c,true);plaque(c,L('空の絵本図書館','Sky Picture Library'),won?L('物語が、ひとつにつながった','The story is whole again'):L('2枚を選んで入れ替え · 上の絵を完成させよう','Tap two pages to swap · restore the picture above'));
      // Bookshelves and compact reference picture.
      for(let side=0;side<2;side++){box(c,side?324:9,74,27,213,'#b48964',4);for(let i=0;i<12;i++){let yy=81+i*16;box(c,side?328:13,yy,19-(i%3)*2,12,colors[i%3],2);line(c,[[side?330:15,yy+4],[side?340:25,yy+4]],'#fff4d477',1);}}
      box(c,131,64,98,49,'#bd9870',5);picture(c,135,67,90,50);box(c,38,112,284,157,'#aa815d',8);box(c,43,116,274,149,'#f5dfb4',5);
      for(let i=0;i<6;i++){let x=ox+(i%3)*tw,y=oy+Math.floor(i/3)*th;box(c,x+1,y+3,tw-3,th-3,'#85694c44',5);c.save();c.beginPath();c.rect(x+1,y+1,tw-3,th-3);c.clip();picture(c,x-(tiles[i]%3)*tw,y-Math.floor(tiles[i]/3)*th,264,146);c.restore();c.strokeStyle=i===selected?'#fff9dd':tiles[i]===i?'#b8c8a4':'#e5d0a4';c.lineWidth=i===selected?4:2;rr(c,x+1,y+1,tw-3,th-3,3);c.stroke();if(i===selected){star(c,x+tw-12,y+12,6,'#dba84f');}if(won){c.save();c.globalAlpha=.1+.08*Math.sin(T*2+i);box(c,x+1,y+1,tw-3,th-3,'#ffe6a3',3);c.restore();}}
      // Numbering is a quiet, reliable accessibility aid.
      txt(c,won?L('絵本の扉がひらいた！','The storybook opens!'):turning>=0?L('きれい！ 次の見開きを開こう','Lovely! Turning to the next spread'):selected<0?L('小さな番号も、並び順のヒント','The small numbers also show the page order'):L('入れ替えたい、もう1枚を選ぼう','Choose another page to swap'),180,285,12,'#58776f');
      txt(c,`${Math.min(folio+1,folios)} / ${folios} ${L('見開き','spreads')}  ·  ${moves} ${L('手','swaps')}`,180,305,10,'#7c8977');
      if(turning>=0&&!won){c.save();c.globalAlpha=Math.sin(clamp((T-turning)/1.1,0,1)*Math.PI)*.35;box(c,43,116,274,149,'#fff6d3',5);c.restore();}
      if(won){for(let i=0;i<6;i++)star(c,50+i*51,94+Math.sin(T*2+i)*8,5,colors[i%3]);}
    }
    function pointer(type,x,y){if(type!=='down'||turning>=0)return;let col=Math.floor((x-ox)/tw),row=Math.floor((y-oy)/th);if(col<0||col>2||row<0||row>1)return;let i=row*3+col;if(selected<0)selected=i;else if(i===selected)selected=-1;else{[tiles[i],tiles[selected]]=[tiles[selected],tiles[i]];moves++;selected=-1;note(67+tiles.filter((t,j)=>t===j).length);if(tiles.every((t,j)=>t===j)){if(folio+1===folios)finish();else turning=T;}}}
    return {draw,pointer,hint:()=>L('2枚をタップして交換。1・2・3／4・5・6の絵を2見開き完成','Tap two pages to swap. Restore two spreads in 1–2–3 / 4–5–6 order'),progress:()=>(folio*6+tiles.filter((t,i)=>t===i).length)/(folios*6)};
  }

  function lighthouse(){
    const patterns=Array.from({length:3+level},()=>{let a=Array.from({length:3},()=>rng()>.5?1:0);if(a.every(x=>x===a[0]))a[1]=1-a[0];return a;});
    let round=0,index=0,holding=false,downAt=0,flash=-10,wrong=-10,depart=-1,shipX=298,entry=0;
    const total=patterns.length*3;
    function draw(c,dt){sky(c,true);plaque(c,L('水灯台の通信室','Waterlight Signal Tower'),won?L('すべての船に、道しるべを','Every ship has found its way'):L('船の合図を光で返信 · ● は短く、━ は長く','Reply with light · ● short, ━ long'));
      const p=patterns[Math.min(round,patterns.length-1)];let bright=holding||T-flash<.38;
      // Layered cloud sea, brass light chamber and tiled tower.
      for(let i=0;i<4;i++)cloud(c,12+i*108,265+(i%2)*14,1.7,.63);
      ellipse(c,95,277,61,13,'#728e8b28');c.beginPath();c.moveTo(76,155);c.lineTo(59,272);c.quadraticCurveTo(94,287,130,272);c.lineTo(111,155);c.closePath();c.fillStyle='#f7e6c5';c.fill();
      for(let i=0;i<4;i++){let yy=174+i*24;line(c,[[74-i*3,yy],[113+i*3,yy+13]],colors[0],11);}
      box(c,53,151,82,12,'#ba9167',5);box(c,64,113,60,39,'#9bb9ac',5);for(let i=0;i<3;i++)line(c,[[71+i*23,115],[71+i*23,150]],'#bf9c69',3);
      box(c,71,103,46,13,'#a7845c',4);c.beginPath();c.moveTo(61,104);c.lineTo(94,82);c.lineTo(127,104);c.closePath();c.fillStyle=colors[2];c.fill();star(c,94,84,4,'#f1d28d');
      if(bright){c.save();let beam=c.createLinearGradient(96,135,350,135);beam.addColorStop(0,'#fff4aeaa');beam.addColorStop(1,'#fff0b900');c.beginPath();c.moveTo(96,133);c.lineTo(358,82);c.lineTo(358,222);c.closePath();c.fillStyle=beam;c.fill();ellipse(c,95,133,22,22,'#fff0aa40');c.restore();}
      ellipse(c,95,133,12,14,bright?'#fff7c0':'#e9c77e');ellipse(c,91,128,3,6,'#fff8d0');box(c,85,238,21,39,'#527981',9);ellipse(c,99,260,2,2,'#e7c784');
      if(depart>=0){shipX+=dt*56;if(T-depart>1.6){depart=-1;shipX=313;entry=T;if(round>=patterns.length)finish();}}else shipX=mix(shipX,272,Math.min(1,dt*1.8));
      ship(c,shipX,188+Math.sin(T*1.5)*3,.95,colors[1]);
      if(!won&&depart<0){box(c,197,80,148,61,'#fffae9ed',11,'#d3c6a0');txt(c,`${round+1} / ${patterns.length}`,271,93,10,'#8b967d');for(let i=0;i<3;i++){let xx=229+i*41,done=i<index;ellipse(c,xx,118,15,14,done?'#e5c37b':'#f0e5cb');if(p[i])box(c,xx-9,115,18,6,done?'#947344':'#5a7b7d',3);else ellipse(c,xx,118,4,4,done?'#947344':'#5a7b7d');if(i===index)line(c,[[xx-8,138],[xx+8,138]],'#cfaa5d',2);}}
      // Broad one-finger telegraph key.
      const y=holding?263:259;ellipse(c,244,290,74,13,'#6c75672b');box(c,169,254,149,40,'#a77c53',11);box(c,176,y-9,135,31,holding?'#edc46c':'#fff2c7',10,'#d4b16e');txt(c,holding?(T-downAt<.48?L('短い光 ●','SHORT ●'):L('長い光 ━ · はなそう','LONG ━ · release')):L('押して、光を送る','Press to send light'),244,y+6,11,'#7e6947');
      if(holding){box(c,181,300,126,5,'#e8dbb9',2);box(c,181,300,Math.max(1,126*clamp((T-downAt)/.85,0,1)),5,T-downAt>=.48?'#d4aa50':'#8bb2a2',2);}
      if(T-wrong<1.3)txt(c,L('大丈夫、同じ合図をもう一度','No rush. Try this signal again'),180,70,10,'#b07e5b');
      if(depart>=0&&!won)txt(c,L('届いた！ 船が進みはじめた','Received! The ship sails on'),237,222,12,'#51796f');
      if(won){for(let i=0;i<5;i++){ship(c,180+i*43,170+Math.sin(T+i)*10,.38,colors[i%3]);}txt(c,L('光の航路がつながった','A safe passage, lit by you'),230,115,15,'#648579');}
      if(!won&&!holding)txt(c,L('長い光は、半秒ほど押してから放す','For a long light, hold about half a second'),180,314,9,'#718779');
    }
    function pointer(type,x,y){if(type==='down'&&depart<0&&y>=240&&x>=158&&x<=327){holding=true;downAt=T;note(67);}if((type==='up'||type==='cancel')&&holding){holding=false;if(type==='cancel')return;let bit=T-downAt>=.48?1:0;flash=T;if(bit===patterns[round][index]){index++;if(index===3){index=0;round++;depart=T;note(79);}}else{wrong=T;index=0;}}}
    return {draw,pointer,hint:()=>L('● はタップ、━ は半秒長押し。船の3つの合図を順に返信','Tap for ●, hold half a second for ━. Reply to the three signals'),progress:()=>(round*3+index)/total};
  }
}
