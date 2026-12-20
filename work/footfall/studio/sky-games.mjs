// Private, reproducible puzzles. State and solutions use the same legal moves
// as the buttons. A hint is one legal step from the CURRENT position.
const range=n=>Array.from({length:n},(_,i)=>i)
const adjacent=(a,b,w)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w))===1
const count=(x,v)=>x.reduce((n,c)=>n+Number(c===v),0)
export const games=[
 ['風車をつなぐ','風見を押すと右隣も回ります。左から、矢印を見本の向きに合わせよう。'],
 ['星の航路','夜空の星を小さい番号から順に結ぼう。'],
 ['果樹園のかご','かごを二つずつ開けて、同じ果実を探そう。'],
 ['灯台の合図','「合図を見る」で灯る順番を覚えて、同じ順に灯台を押そう。'],
 ['花屋の注文','注文と同じ数だけ花を摘もう。摘みすぎた色はもう一度押すと戻せます。'],
 ['夕空の五線譜','楽譜の左から順に鍵盤を弾こう。「試聴」でお手本が鳴ります。'],
 ['空飛ぶ書架','本を二冊選んで入れ替え、左から背の低い順に並べよう。'],
 ['環状線の復旧','レールを押して回し、入口から出口まで一本の線路をつなごう。'],
 ['水晶の灯り','押した水晶と上下左右の光が反転します。全部を光らせよう。'],
 ['さんご礁の水先案内','隣のマスを押して進もう。二つの浮標を回って、右上の港へ。']
]
export const topic=id=>id===-1?9:id*7%10
export const goods=['風車の部品','星図','摘みたての梨','灯台のレンズ','季節の花束','楽譜','絵本','車掌の帽子','光る水晶','帆布']
const bit=i=>1<<i
function lampMask(i){
 let n=0
 for(let j=0;j<9;j++)if(i===j||adjacent(i,j,3))n|=bit(j)
 return n
}
const crosses=range(9).map(lampMask),answers=new Map()
for(let i=0;i<512;i++){
 let m=0
 for(let k=0;k<9;k++)if(i&bit(k))m^=crosses[k]
 answers.set(m,i)
}
function voyage(x,flags,reef,buoys){
 const todo=[[x,flags,[]]],seen=new Set()
 for(let k=0;k<todo.length;k++){
  const [at,a,path]=todo[k],key=at*4+a
  if(seen.has(key))continue
  seen.add(key)
  if(at===4&&a===3)return path
  for(const j of [at-5,at+1,at-1,at+5]){
   if(j<0||j>=20||!adjacent(j,at,5)||reef.includes(j))continue
   const i=buoys.indexOf(j)
   todo.push([j,i<0?a:a|bit(i),[...path,j]])
  }
 }
 return null
}
const paths=[[0,1,2,5,4,3,6,7,8],[0,3,6,7,4,1,2,5,8],[0,1,2,5,8,7,6,3,4],[0,3,6,7,8,5,2,1,4]]
const dir=(i,j)=>[-3,1,3,-1].indexOf(j-i)
const circle=(v,n)=>((v%n)+n)%n
export const railAt=(s,i)=>s.lines[i].map(x=>(x+s.turn[i])%4)
export function railFlow(s){
 const order=[]
 let index=0,entry=s.entry
 while(order.length<9){
  const pair=railAt(s,index)
  if(!pair.includes(entry))break
  order.push(index)
  const other=pair[0]===entry?pair[1]:pair[0]
  if(index===s.exit&&other===s.outlet)return {order,connected:true}
  const next=index+[-3,1,3,-1][other]
  if(next<0||next>=9||order.includes(next)||!adjacent(index,next,3))break
  entry=(other+2)%4;index=next
 }
 return {order,connected:false}
}
export function makeGame(id,round=0){
 if(!Number.isInteger(id)||id< -1||id>=500)throw Error('district')
 let seed=((id+311)*0x632be5ab^(round+87)*0xb5297a4d)>>>0
 function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
 function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const k=rand(i+1);[a[i],a[k]]=[a[k],a[i]]}return a}
 const kind=topic(id),s={id,kind,round,moves:0,won:false,comment:'',length:0}
 let action,next,won,progress
 const array=(n,m)=>range(n).map(()=>rand(m))
 if(kind===0){
  s.length=4;s.goal=array(4,4);s.fans=s.goal.map(n=>(n+rand(3)+1)%4)
  action=i=>{s.fans[i]=(s.fans[i]+1)%4;if(i<3)s.fans[i+1]=(s.fans[i+1]+1)%4}
  next=()=>s.fans.findIndex((n,i)=>n!==s.goal[i])
  progress=()=>[s.fans.filter((n,i)=>n===s.goal[i]).length,4]
  won=()=>next()<0
 }else if([1,3,5].includes(kind)){
  s.length=kind===1?7:kind===3?4:5
  const len=kind===1?7:kind===3?5+rand(2):7+rand(2)
  s.pattern=kind===1?range(len):array(len,s.length);s.cursor=0
  if(kind===1)s.stars=shuffle(range(12)).slice(0,len).map(i=>[13+24*(i%4)+rand(7)-3,18+32*Math.floor(i/4)+rand(7)-3])
  if(kind===5)s.pattern=s.pattern.map((x,i)=>i===0||i===len-1?0:x)
  action=i=>{
   if(i===next())s.cursor++
   else if(kind===3){s.cursor=0;s.comment='合図が違ったよ。もう一度、最初から。'}
   else s.comment=kind===1?'次は '+(s.cursor+1)+' 番の星です。':'もう一度、光っている音符から。'
  }
  next=()=>s.pattern[s.cursor]
  won=()=>s.cursor===len
  progress=()=>[s.cursor,len]
 }else if(kind===2){
  s.length=8;s.fruit=shuffle([0,1,2,3,0,1,2,3]);s.face=[];s.matched=[]
  action=i=>{
   if(s.matched.includes(i))return false
   if(s.face.length===2)s.face=[]
   if(s.face.includes(i))return false
   s.face.push(i)
   if(s.face.length===2){
    const [u,v]=s.face
    if(s.fruit[u]===s.fruit[v]){s.matched.push(u,v);s.face=[];s.comment='見つけた！'}
    else s.comment='ちがう果実です。次のかごを選ぼう。'
   }
  }
  next=()=>s.fruit.findIndex((x,i)=>!s.matched.includes(i)&&(s.face.length!==1||i!==s.face[0]&&x===s.fruit[s.face[0]]))
  won=()=>s.matched.length===8
  progress=()=>[s.matched.length/2,4]
 }else if(kind===4){
  s.length=4;s.order=array(4,4).map(x=>x+1);s.picked=[0,0,0,0]
  action=i=>{s.picked[i]=(s.picked[i]+1)%5}
  next=()=>s.order.findIndex((v,i)=>v!==s.picked[i])
  won=()=>next()<0
  progress=()=>[s.order.filter((v,i)=>v===s.picked[i]).length,4]
 }else if(kind===6){
  s.length=6;s.books=shuffle(range(6));s.open=-1
  while(s.books.filter((x,i)=>x===i).length>2)s.books=shuffle(s.books)
  action=i=>{
   if(s.open===-1)s.open=i
   else{const k=s.open;[s.books[k],s.books[i]]=[s.books[i],s.books[k]];s.open=-1}
  }
  next=()=>s.open===-1?s.books.findIndex((n,i)=>n!==i):s.books.indexOf(s.open)
  won=()=>s.books.every((n,i)=>n===i)
  progress=()=>[s.books.filter((n,i)=>n===i).length,6]
 }else if(kind===7){
  s.length=9
  const v=paths[rand(4)]
  s.entry=rand(2)===1?3:0
  // At the two spiral termini extend the centre line back to its edge by
  // using a 7-station outer route. Unused cells are decorative switch sidings.
  const path=v.at(-1)===4?v.slice(0,7):v
  s.exit=path.at(-1);s.outlet=s.exit===8?1+rand(2):s.exit===6?2+rand(2):rand(2)
  s.lines=range(9).map(i=>{
   const k=path.indexOf(i)
   if(k===-1)return [0,1+rand(2)]
   return [k?dir(i,path[k-1]):s.entry,i===s.exit?s.outlet:dir(i,path[k+1])]
  })
  s.turn=array(9,4)
  const good=i=>{const z=railAt(s,i);return s.lines[i].every(v=>z.includes(v))}
  next=()=>path.find(i=>!good(i))
  won=()=>railFlow(s).connected
  while(won()||path.filter(i=>!good(i)).length<4)s.turn=array(9,4)
  action=i=>{s.turn[i]=(s.turn[i]+1)%4}
  progress=()=>[Math.min(path.length,railFlow(s).order.length),path.length]
 }else if(kind===8){
  s.length=9
  const goal=511
  s.lights=1+rand(509)
  action=i=>{s.lights^=crosses[i]}
  next=()=>range(9).find(i=>(answers.get(goal^s.lights)&bit(i))!==0)
  won=()=>s.lights===goal
  progress=()=>[count(s.lights.toString(2).split(''),'1'),9]
 }else{
  s.length=20;s.boat=15;s.flags=0
  let path
  do{
   const slots=shuffle(range(20).filter(i=>i!==4&&i!==15))
   s.reef=slots.slice(0,4);s.buoys=slots.slice(4,6)
   path=voyage(15,0,s.reef,s.buoys)
  }while(!path||path.length<9||path.length>15)
  action=i=>{
   if(s.reef.includes(i)||!adjacent(s.boat,i,5)){s.comment='船の上下左右にある海を選ぼう。';return false}
   s.boat=i
   const n=s.buoys.indexOf(i)
   if(n!==-1){s.flags|=bit(n);s.comment=s.flags===3?'二つそろった！ 右上の港へ。':'浮標を通過しました。'}
   else if(i===4&&s.flags!==3)s.comment='まだ浮標が残っています。'
  }
  next=()=>voyage(s.boat,s.flags,s.reef,s.buoys)?.[0]
  won=()=>s.flags===3&&s.boat===4
  progress=()=>[(s.flags&1)+(s.flags>>1)+Number(won()),3]
 }
 function press(i){
  if(s.won||!Number.isInteger(i)||i<0||i>=s.length)return false
  s.comment=''
  if(action(i)===false)return false
  s.moves++
  if(won())s.won=true
  return true
 }
 return {s,press,hint:()=>s.won?null:next(),progress}
}
export const nextToBoat=(s,i)=>adjacent(s.boat,i,5)&&!s.reef.includes(i)
