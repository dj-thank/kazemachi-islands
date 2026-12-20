(function (global) {
'use strict';
function World(A,P,L){
 const rows=A.profiles,count=rows.length;
 const check=n=>{if(!Number.isInteger(n)||n<1||n>count)throw RangeError('住民番号 '+n);return n};
 const num=(v,n=2)=>String(v).padStart(n,'0'),id=n=>'KZ-'+num(check(n),5);
 const time=v=>num(Math.floor(((v%1440)+1440)%1440/60))+':'+num(((v%60)+60)%60);
 const years=m=>(m>=12?Math.floor(m/12)+'年':'')+(m%12?m%12+'か月':'');
 const town=t=>A.towns[t][0],short=t=>town(t).replace(/^\d+ /,'');
 const name=n=>rows[check(n)-1][0],first=n=>name(n).replace(/^[^ァ-ヶー]+/,'');
 const allOf=Array.from({length:501},()=>[]),from=Array.from({length:501},()=>[]);
 rows.forEach((r,i)=>{allOf[r[1]].push(i+1);from[L.people[i][3]].push(i+1)});
 const neighbors=Array.from({length:501},()=>[]);A.edges.forEach(([code,a,b],j)=>{neighbors[a].push([b,j]);neighbors[b].push([a,j])});
 function travel(origin,end){
  if(!town(origin)||!town(end))throw Error('地図の外です');
  let paths=new Map([[origin,[]]]),q=[origin];
  for(let z=0;z<q.length;z++){
   const a=q[z],k=paths.get(a);
   if(a===end)return k;
   for(const [b,j]of neighbors[a])if(!paths.has(b)){q.push(b);paths.set(b,[...k,j])}
  }
  throw Error('到達不能 '+origin+'-'+end)
 }
 function trace(origin,edges){
  const steps=[[origin,null]];
  for(const e of edges){
   const [code,a,b]=A.edges[e],last=steps.at(-1)[0];
   if(![a,b].includes(last))throw Error('乗換え不能 '+code);
   steps.push([last===a?b:a,e]);
  }
  return steps
 }
 function townInfo(t){
  const [title,plaza,store,mail,trade,kind,accent]=A.towns[t],zone=P.zones[Math.ceil(t/10)];
  return {t,title,plaza,store,mail,trade,kind,accent,story:P.notes[t],zone:zone[0],tradition:zone[1],festival:zone[2],members:allOf[t],first:P.first[t],near:neighbors[t],land:P.land[t],coords:L.coords[t]}
 }
 function look(n){
  check(n);
  const code=(n*73129+36121)%109440,shape=code%30,skin=(Math.floor(code/30)+shape*17)%24,cloth=(Math.floor(code/720)+shape*13+skin*5)%19;
  const pin=(Math.floor(code/13680)+cloth*3+skin*5+shape*7)%8;
  let k=n+66513;k=Math.imul(k^k>>>16,0x7feb352d);k=Math.imul(k^k>>>15,0x846ca68b);k=(k^k>>>16)>>>0;
  const side=(k>>>4)&1?1:-1,glasses=(k>>>10)%7<2;
  const desc=[A.familyNames[shape],A.dyeNames[skin]+'色',A.uniformNames[cloth]+'の差し色',(side>0?'左':'右')+'の'+A.pins[pin]+(glasses?'と丸眼鏡':'')];
  return {shape,skin,cloth,pin,side,glasses,desc}
 }
 function atlas(n){const k=check(n)-1;return {sheet:Math.floor(k/256),x:k%16,y:Math.floor(k%256/16),file:'Atlas/'+num(Math.floor(k/256),3)+'.webp'}}
 function coord(n){
  let r=rows[n-1],l=L.people[n-1],t=r[1],tt=townInfo(t),vt=rows[r[11]-1][1],route=A.edges[r[12]];
  let group=L.group[l[13]],ci=L.circles[group[1]],adr=A.streets[r[3]]+' '+l[16]+'番地'+(n%2?'・東の戸':'・西の戸');
  return {r,l,t,tt,vt,route,group,ci,adr}
 }
 function profile(n){
  const {r,l,t,tt,vt,route,group,ci,adr}=coord(check(n));
  const [who,,j,street,,memory,hobby,g,goal,neighbor,bond,away,edge,ritual,start,duration,style,seed]=r;
  const [age,stay,home,origin,old,prev,why,before,keeps,food,topic,mood,way,crew,challenge,path,door,spoken]=l;
  const [job,action,prop,line,eng]=A.jobs[j],selected=A.special[n];
  const [temper,fault,aside,open,limit]=L.temper[mood],quest=L.quests[challenge],past=L.past[old];
  const [relation,memento]=A.bonds[bond],paths=trace(origin,L.paths[path][2]);
  const yearsHere=stay?years(stay):age+'年',workplace=L.works[j];
  const oldAddress=A.streets[prev]+'・'+L.before[before];
  const reason=L.custom[n]||(stay?L.why[why]:L.stayed[why]);
  const originText=stay?short(origin)+'の'+oldAddress+'から、'+yearsHere+'前にこの街へ来た。':short(t)+'で生まれた。以前は同じ街の'+oldAddress+'に住んでいた。';
  const move=stay?paths.map(([s,e])=>(e!=null?A.edges[e][0]+' → ':'')+town(s)).join(' → '):oldAddress+' → '+adr;
  const shift=time(start)+'–'+time(start+duration)+(start+duration>=1440?'（翌日まで）':'');
  const place=tt.title,voice=A.styles[style],awayName=name(away),neighborName=name(neighbor),fav=L.foods[food],subject=L.interests[topic],back=L.keeps[keeps],pass=L.ways[way];
  const task=selected?.jp||line,en=selected?.en||eng,leisure=A.hobbies[hobby],wish=selected?.wish||A.wishes[goal]+'。';
  // A speaker's names, objects, tastes and research feed a second line beyond
  // their shop greeting. Subject is not substituted inside a conjugated verb.
  const near=first(neighbor),peer=first(away);
  const alternatives=[
   ()=>near+'と帰りに、'+fav+'を半分こするんだ。次は'+peer+'にも声を掛けようか。',
   ()=>subject+'ってさ、考えたことある？　'+near+'はすぐ答えたよ。今度は'+peer+'にも聞きたい。',
   ()=>peer+'に見せたいんだ。昔の家から持ってきた、'+back+'。'+near+'も覚えてくれてたよ。',
   ()=>near+'がね、'+short(vt)+'に行くなら、'+peer+'においしい'+fav+'のことを聞いてって。',
   ()=>near+'も'+peer+'も、'+prop+'を見ると私を思い出すって。ちょっとは、顔も思い出してほしいな。',
   ()=>'今度、'+near+'と'+peer+'とで話すんだ。お題はね、'+subject+'。君ならどう思う？',
   ()=>short(vt)+'まで行くときは、'+fav+'をひとつ余計に持つの。'+peer+'が好きか、聞いてみたくて。',
   ()=>near+'となら、'+pass+'をゆっくり行くよ。途中で'+subject+'の話をしたいから。',
   ()=>back+'、見せたっけ。'+near+'と'+peer+'で、どっちが面白い使い方を思いつくかな。',
   ()=>peer+'が来たら、'+pass+'で待とうかな。手に'+prop+'を持ってたらわかるよね。',
   ()=>near+'に、'+subject+'の話をしようとしたらさ。先に'+fav+'を出されて、言いそびれちゃった。',
   ()=>peer+'の街で、'+back+'にそっくりなのを見たんだ。'+near+'にも見せたかったな。'
  ];
  const words=L.extraLines?.[n]||alternatives[spoken](),curio=L.curio[hobby];
  return {n,id:id(n),name:who,age,stay,home,yearsHere,resident:stay?'転入して'+yearsHere:'生まれてから'+age+'年',address:adr,
   t,place,street:A.streets[street],oldAddress,origin,from:town(origin),oldJob:A.jobs[old][0],prior:past,reason,originText,move,paths,
   monthsHere:stay||age*12,keepsake:back,homeTerm:years(home),job,workplace,action,prop,shift,start,duration,
   past:selected?.memory||A.memories[memory]+'。',leisure,gesture:A.gestures[g],wish,
   food:fav,subject,temper,fault,aside,open,limit,pass,neighbor,neighborName,relation,memento,away,awayName,awayTown:town(vt),vt,edge,line:route[0],ritual:A.rituals[ritual],
   crew,crewName:ci[0],crewTask:ci[1],crewClose:ci[2],crewIds:group[2],challenge,quest,words,curio,task,en,voice,seed,scene:selected?.scene||'',
   look:look(n),atlas:atlas(n),selected:!!selected}
 }



 // One circular day. Each stop lasts until the next one. Work can run past
 // midnight. On their shared rest day the two homes alternate as hosts.
 function day(n,mode=0){
  if(![0,1,2].includes(mode))throw RangeError('曜日');
  const {r,l,t,tt,vt,route,group,ci,adr}=coord(check(n));
  const s=r[14],d=r[15],e=s+d,other=r[11],u=r[9],lane=A.streets[r[3]],job=A.jobs[r[2]],here=L.works[r[2]],way=L.ways[l[12]],food=L.foods[l[9]],hobby=A.hobbies[r[6]];
  let all=[];
  const mark=(tm,k,spot,detail,who=[],type='stay',to=null)=>all.push({m:(tm+1440)%1440,t:k,spot,detail,who,type,to});
  if(!mode){
   mark(s-85,t,adr,'目を覚まし、'+food+'のことを考える');
   mark(s-46,t,lane+'の踊り場',n===3266?'夜勤を終えたアサヒと鉢を見る':'階段を下り、通りの気配を確かめる',n===3266?[3265]:[]);
   mark(s-30,t,way,here+'へ向かう',[],'walk');
   mark(s,t,here,job[1],[],'work');
   mark(s+Math.floor(d/30)*15,t,here+'の休憩席',food+'でひと休み');
   mark(s+Math.floor(d/30)*15+20,t,here,job[2]+'を手もとに戻し、残りの仕事を片づける',[],'work');
   mark(e,t,tt.plaza,'帰りの人を見送り、'+tt.store+'の前を通る',[],'walk');
   mark(e+14,t,lane+'の踊り場',n===3265?'早番のホタルと鉢をのぞく':'自分の通りへ帰り、軒先の変化を見る',n===3265?[3266]:[]);
   mark(e+(n===3265?30:32),t,adr,hobby);
   mark(e+128,t,adr,'明日の支度。'+job[2]+'の手入れの順を思い出す');
   mark(s+875,t,adr,'明日の勤務までひと眠り',[],'sleep');
  }else{
   const visit=(n<other)===(mode===1),dest=visit?vt:t,there=townInfo(dest),otherName=first(other);
   const hr=660+(Math.min(n,other)%7)*10;
   const back=hr+200;
   mark(450,t,adr,'のんびり朝の支度。'+hobby);
   mark(hr-65,t,way,visit?otherName+'に渡す手土産を選ぶ':otherName+'を迎えに、待ち合わせの場所へ向かう',[],'walk');
   mark(hr-32,t,'駅の改札前',visit?short(vt)+'までの切符を買う':'届く列車の時刻を確かめる');
   if(visit)mark(hr-17,t,route[0]+'　'+short(t)+' → '+short(vt),'乗車と駅からの徒歩。'+otherName+'が待つ街へ',[],'train',vt);
   mark(hr,dest,there.plaza,otherName+'と待ち合わせ。'+A.rituals[r[13]],[other],'meet');
   mark(hr+85,dest,there.store+'の前',otherName+'と店先で一緒に昼休み',[other],'meet');
   mark(back-25,dest,'駅の改札前',otherName+'と次の休みの相談をする',[other],'meet');
   if(visit)mark(back,dest,route[0]+'　'+short(dest)+' → '+short(t),'乗車と駅からの徒歩。自分の街に戻る',[],'train',t);
   else mark(back,t,'駅の見送り口',otherName+'の帰りを見送る');
   mark(back+17,t,tt.plaza,tt.mail+'を運ぶ人に挨拶する');
   mark(1025,t,adr,'近所の集まりの支度をする');
   mark(1065,t,lane+'の踊り場',first(u)+'と顔を合わせる。'+A.bonds[r[10]][1],[u],'near');
   mark(1110,t,tt.plaza+'・'+ci[0],ci[1],group[2].filter(x=>x!==n),'club');
   mark(1200,t,way,'通りをひと巡り。'+ci[2],[],'walk');
   mark(1260,t,adr,hobby);
   mark(1360,t,adr,'次の朝まで休む',[],'sleep');
  }
  all.sort((a,b)=>a.m-b.m);
  all.forEach((z,i)=>{const end=all[(i+1)%all.length].m;z.end=end;z.stamp=time(z.m);z.length=(end-z.m+1440)%1440});
  return all;
 }
 function current(stops,minute=0){
  minute=((minute%1440)+1440)%1440;
  let i=stops.findLastIndex(s=>s.m<=minute);
  return stops[i<0?stops.length-1:i]
 }
 function where(n,minute,mode){return current(day(n,mode),minute)}
 function shares(n,minutes,mode){
  const here=where(n,minutes,mode),want=here.who;
  const ids=allOf[here.t].filter(k=>k!==n);
  if(mode)for(const k of allOf[here.t])ids.push(rows[k-1][11]);
  const more=ids.filter(i=>i!==n&&!want.includes(i)).filter(k=>{
   const a=where(k,minutes,mode);return a.t===here.t&&a.spot===here.spot&&a.type!=='train'
  });
  return want.concat(more)
 }
 // Event history is local to a reader. Only the current person, their reciprocal
 // ties and a shared circle can receive a state change. No remote accounts.
 const programs=[["どっちの帰り道から灯そうか。","坂の下の一軒目から","一番奥の窓から","あそこからだと、下りてくる人の足もとが先に見える。","あの家の人、待ちきれなくて窓に立ってるよ。","ひとつ目の灯りを渡す","角の先まで見えるようになった。","今夜は誰かが帰る前に、いちばん遠い家に灯りがついた。"],["いま通った足音、聞いてた？","細かく二回たたく","一拍だけ休む","それ！　水たまりをまたいだあとの音。","そこ、石をよけたんだ。次は長い一歩だよ。","みんなの音を重ねる","屋根の上の鳥まで、ちょん、ちょん。","一拍の隙間に、家の中から「ただいま」が入った。"],["大皿を置いたら、あと一品の場所しかないよ。","温かい皿を真ん中に","つめたい果物を先に","湯気をわけてもらおう。こっち、ひと口空いてる。","果汁で手がべたべたになるから、布巾を借りてくる。","最初のひと口を取り分ける","向こうの席まで、湯気で頬が赤くなった。","誰かが果物の種を小皿に並べて、畑の絵にした。"],["窓を描くなら、どっち側からにしよう。","通りを見て描く","部屋の中を描く","そうすると、小さく自分たちも映ってる。","あの鉢、窓の中からよく見えるね。","二枚の絵を重ねる","描いた人の影が、みんな同じ窓で手を振ってる。","絵をめくるたびに、部屋の鉢が少しずつ育ってるよ。"],["この歯車、元の仕事を忘れちゃったみたい。","手で回してみる","布に押しつけてみる","軸をかすめる音が、鈴のかわりになりそう。","歯の跡がきれいに端から端までそろった！","新しい使い方を試す","荷車が止まるたびに、澄んだ音が鳴るようになった。","歯車模様のハンカチ一枚。次は何色にしよう。"],["同じ本を二人が借りに来たんだ。いい分け方、ある？","最初の一行を写す","好きなところを読み合う","どこまでが最初の一行かで、こんなに迷うと思わなかった。","声がちがうと、同じ話なのに別の人みたいだね。","余った紙でしおりを挟む","本が戻ってきた。表紙を開くと小さな書き出しが二つ。","あと一行だけ、と言い合って、二人で終わりまで読んだ。"],["空と同じ色を一つだけ選ぶなら？","沈む手前の金色","夜になる手前の青","見て。結んだそばから、隣の色と混ざって見える。","一番上にしよう。夜になっても探せるから。","夕焼けを紐に結ぶ","夕暮れが過ぎても、通りの真ん中だけ金色。","翌朝、一番薄い青を空が迎えに来た。"],["帰りの列車から、ひと目でわかる旗にしたいんだ。","真ん中に丸い灯りを縫う","すそに波の色を縫う","暗くなっても、うちの灯りを見つけてくれる。","そうか、窓に見えてくるのは旗のすそからなんだ。","最後の一針を渡す","帰ってきた人が丸の真ん中に頬をあてて笑った。","車窓から振る手が、波の続きを描いた。"],["面と向かってお礼を言うの、ちょっと照れるね。","短い手紙を折る","あの日の景色を描く","言いたいこと、一行なら書けると思う。","あの人の立ってたところ、覚えてるよ。","筒にお礼を入れる","手紙の裏に、もっと短い「こちらこそ」が返ってきた。","返ってきた絵には、こちらの姿も描き足してあった。"],["厚紙三枚の劇だよ。どこで幕を開けよう。","はじまりの朝","おしまいの夜","あくびをする役が足りないな。お願いできる？","じゃあ、夜の場面から一枚ずつめくって戻るんだね。","小さな幕を開く","役者があくびをすると、いちばん奥の席であくびが続いた。","暗がりから戻るお話。最後にみんなで朝の挨拶をした。"],["この芽、次はどの鉢がいいかな。","浅くて広い鉢","深くて細い鉢","横にのびた細い根を、折らずに入れられるね。","下にまだ伸びられるよ。底に小石を敷こう。","土をそっとかぶせる","最初の葉の隣に、二つ目の葉を広げる場所ができた。","あくる年、底の小石に小さな根が巻きついていた。"],["小さな鏡に、何を集めておこう。","雲の白い縁","窓辺の青い空","雲の切れ端が、こんな近くまで降りてきた。","みんなの窓をつなぐと、大きな窓が一つできそう。","鏡を一列に向ける","鏡の外まで、光の縁を指で追いかけた。","通りにできた大きな空に、向こうの街が映り込んだ。"]];
 function notebook(saved){
  const ok=x=>Number.isInteger(x)&&x>0&&x<=count;
  const stages=['ask','hurt','agree','passed','complete'];
  const circles=new Map(),events={},marks=new Set(),townGifts=new Map(),listen=new Set();
  if(saved?.version===1){
   for(const [n,v]of Object.entries(saved.events||{}))if(ok(+n)&&stages.includes(v?.stage))events[n]={stage:v.stage,healed:!!v.healed};
   for(const n of Array.isArray(saved.marks)?saved.marks:[])if(ok(n))marks.add(n);
   for(const n of Array.isArray(saved.listen)?saved.listen:[])if(ok(n))listen.add(n);
   for(const r of Array.isArray(saved.circles)?saved.circles:[])if(Array.isArray(r)&&r.length===3){
    const [host,c,guest]=r;
    if(ok(host)&&(c===0||c===1)&&(!guest&&guest===0||ok(guest)&&guest!==host&&L.people[guest-1][13]===L.people[host-1][13]))circles.set(L.people[host-1][13],[host,c,guest])
   }
  }
  const snapshot=()=>({version:1,events,marks:[...marks],listen:[...listen],circles:[...circles.values()]});
  const status=n=>events[check(n)]?.stage||'ask';
  const flag=(n,k)=>{events[n]={stage:k,healed:events[n]?.healed||false}};
  const savedGift=n=>{let r=rows[n-1],s=townGifts.get(r[1])||[];if(!s.includes(n))s.push(n);townGifts.set(r[1],s)};
  for(let [n,v] of Object.entries(events))if(v.stage==='complete')savedGift(+n);
  function act(n,event,actor=n){
   check(actor);check(n);const prev=status(n),r=rows[n-1];
   if(prev==='ask'&&actor===n&&event==='help')flag(n,'agree');
   else if(prev==='ask'&&actor===n&&event==='rush')flag(n,'hurt');
   else if(prev==='hurt'&&actor===n&&event==='repair')events[n]={stage:'agree',healed:true};
   else if(prev==='agree'&&actor===r[9]&&event==='share')flag(n,'passed');
   else if(prev==='passed'&&actor===r[11]&&event==='deliver'){flag(n,'complete');savedGift(n)}
   else if(event==='star'&&actor===n)marks.has(n)?marks.delete(n):marks.add(n);
   else if(event==='listen'&&actor===n)listen.add(n);
   else throw Error('この人の番ではないか、すでに終えた行動です');
   return status(n)
  }
  function visitCircle(n){
   const z=profile(n),crew=z.crew,index=L.group[crew][1],members=z.crewIds,record=circles.get(crew);
   const [host,tint,guest]=record||[0,-1,0],p=programs[index],progress=guest?2:host?1:0;
   const pick=host===n?members[(members.indexOf(n)+1)%members.length]:n;
   return {crew,index,members,progress,host,tint,guest,pick,
    prompt:p[0],options:p.slice(1,3),comment:progress?p[tint+3]:'',task:p[5],result:guest?p[6+tint]:'',choice:progress?p[1+tint]:''}
  }
  function assemble(n,act,code){
   const {crew,progress,host,tint,members}=visitCircle(n);
   if(act==='start'&&!progress&&[0,1].includes(code))circles.set(crew,[n,code,0]);
   else if(act==='finish'&&progress===1&&members.includes(n)&&host!==n)circles.set(crew,[host,tint,n]);
   else throw Error('この寄合では、その役をまだ受け取れません。');
   return visitCircle(n)
  }
  function news(n){
   const z=profile(n),left=profile(z.neighbor),right=profile(z.away),feedback=[];
   const add=(q,body,who,action='',call='')=>feedback.push({owner:q.n,stage:status(q.n),body,who,action,call});
   let i=status(left.n),j=status(right.n);
   if(i==='hurt')add(left,first(left.n)+'から「'+left.quest[0]+'」のことを聞いたよ。もう一度、本人のところへ行ってみない？',z.name,'return','話し直しに行く');
   if(i==='agree')add(left,first(left.n)+'と話してきたの？　'+left.quest[7]+'　'+first(left.away)+'にも知らせようよ。',z.name,'share','二人で知らせを送る');
   if(i==='passed'||i==='complete')add(left,'あの時の「'+left.quest[9]+'」、今もよく話に出るよ。'+z.open,z.name);
   if(j==='passed')add(right,first(right.n)+'から、'+short(right.t)+'での「'+right.quest[0]+'」の便りが来たよ。'+right.quest[8],z.name,'deliver','返事を持ち帰る');
   if(j==='complete')add(right,'あの時はありがとう。'+right.quest[8],z.name);
   const together=z.crewIds.filter(t=>t!==n&&status(t)==='complete');
   if(together.length)add(profile(together[0]),'今日は'+first(together[0])+'も来たよ。'+z.crewClose,z.crewName);
   if(circles.get(z.crew)?.[2]){const u=visitCircle(n);add(profile(u.host),first(u.host)+'と'+first(u.guest)+'が仕上げたよ。'+u.result,z.crewName)}
   if(circles.get(right.crew)?.[2]){const u=visitCircle(right.n);add(right,short(right.t)+'から、寄合の話が届いたよ。'+u.result,right.crewName)}
   return feedback
  }
  function talk(n){
   const z=profile(n),q=z.quest,s=status(n);
   if(s==='ask')return {s,title:q[0],line:q[1],options:[['help',q[2]],['rush',q[3]]]};
   if(s==='hurt')return {s,title:q[0],line:q[5],options:[['repair','「ごめん。もう一度、手伝わせて」'],['friend','近所の人の話を聞く',z.neighbor]]};
   if(s==='agree')return {s,title:q[0],line:(events[n].healed?q[6]:q[4])+'　'+first(z.neighbor)+'も呼んでいい？',options:[['friend',first(z.neighbor)+'を訪ねる',z.neighbor]]};
   if(s==='passed')return {s,title:q[0],line:first(z.neighbor)+'と出した便り、'+first(z.away)+'の所に着いた頃かな。',options:[['friend',z.line+'で'+first(z.away)+'を訪ねる',z.away]]};
   return {s,title:q[9],line:q[8]+'　'+z.crewClose,options:[['meet','次の集まりの時間へ',n]]}
  }
  return {snapshot,status,act,talk,news,events,marks,listen,townGifts,circles,visitCircle,assemble}
 }
 return {A,P,L,rows,count,id,num,name,first,time,years,town,short,allOf,from,neighbors,travel,trace,townInfo,look,atlas,profile,day,current,where,shares,notebook}
}
if(typeof module!=='undefined'&&module.exports)module.exports=World;else global.KazemachiWorld=World;
})(typeof globalThis!=='undefined'?globalThis:this);
