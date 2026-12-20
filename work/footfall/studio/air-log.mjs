// Local, in-game currency only. Entering a hash, the quick hop and the
// number shortcuts never carry a consignment or award a flight.
import {topic,goods} from './sky-games.mjs'
const integer=(x,max=1e8)=>Number.isInteger(x)&&x>=0&&x<=max?x:0
const valid=x=>Number.isInteger(x)&&x>=-1&&x<500
const list=(a,type=valid)=>Array.isArray(a)?[...new Set(a.filter(type))]:[]
const table=(v,f)=>Object.fromEntries(Object.entries(v&&typeof v==='object'?v:{}).filter(([k,n])=>valid(+k)&&String(+k)===k&&f(n)))
export const birdNames=['夕焼けツバメ','みかんツバメ','若葉ツバメ','青空ツバメ','すみれツバメ','桃色ツバメ','群青ツバメ','青磁ツバメ','朱色ツバメ','潮風ツバメ']
export const product=(id,k)=>{
 const n=topic(id)
 return k==='bird'?{key:k,item:n,cost:12,name:birdNames[n],what:'歩くときも飛ぶときも、そばを飛びます。'}:
 k==='gift'?{key:k,item:id,cost:5,name:goods[n]+'の切手',what:'この街だけの記念切手。旅の記録に残ります。'}:
 {key:'soda',item:n,cost:4,name:'追い風ソーダ',what:'自由飛行で加速したときだけ、60秒間速く飛べます。'}
}
export function travelBook(previous,write=()=>{}){
 const q=previous||{}
 const birds=list(q.birds,x=>integer(x,9)===x)
 const book={
  coins:q.coins===undefined?18:integer(q.coins),visits:list(q.visits),games:table(q.games,n=>integer(n)>0),
  letters:table(q.letters,n=>integer(n)>0),best:table(q.best,n=>Number.isFinite(n)&&n>0&&n<1e7),tickets:integer(q.tickets),
  birds,bird:birds.includes(q.bird)?q.bird:null,gifts:list(q.gifts),boost:integer(q.boost,60),
  flights:integer(q.flights),trains:integer(q.trains),crossings:integer(q.crossings),delivered:integer(q.delivered),metres:integer(q.metres,1e11),job:null
 }
 if(q.job&&[q.job.from,q.job.to,q.job.at].every(valid)&&q.job.from!==q.job.to)
  book.job={from:q.job.from,to:q.job.to,at:q.job.at,started:q.job.started===true}
 function commit(){write(book)}
 const add=(a,i)=>{if(a.includes(i))return;a.push(i);commit()}
 function visit(id){
  if(!valid(id))return
  add(book.visits,id)
 }
 function game(id){
  if(!valid(id))return 0
  const first=!book.games[id],value=first?12:3
  book.games[id]=(book.games[id]||0)+1
  book.coins+=value;commit()
  return value
 }
 function trail(id){
  if(!valid(id))return 0
  const value=book.letters[id]?3:9
  book.letters[id]=(book.letters[id]||0)+1
  book.coins+=value;commit();return value
 }
 function race(id,seconds){
  if(!valid(id)||!Number.isFinite(seconds)||seconds<=0)return null
  const t=Math.max(.01,Math.round(seconds*100)/100),record=book.best[id]
  const value=!record?16:record>t?6:3
  book.best[id]=Math.min(t,record||Infinity)
  book.coins+=value;commit()
  return {value,t,better:!record||record>t}
 }
 function trade(id,key){
  if(!valid(id)||!['gift','bird','soda'].includes(key))return false
  const {item,cost}=product(id,key)
  if(key==='bird'&&birds.includes(item)){
   book.bird=book.bird===item?null:item;commit();return true
  }
  if(book.coins<cost||key==='gift'&&book.gifts.includes(item)||key==='soda'&&book.boost>0)return false
  book.coins-=cost
  if(key==='gift')book.gifts.push(item)
  else if(key==='soda')book.boost=60
  else{birds.push(item);book.bird=item}
  commit()
  return true
 }
 function contract(site,to){
  if(book.job||!site.services?.includes(to)||site.id===to)return false
  book.job={from:site.id,to,at:site.id,started:false};commit();return true
 }
 function abandon(){book.job=null;commit()}
 // A journey may span many bridges. Commit when the far side is reached,
 // even if the traveller takes flight before finishing the itinerary.
 function crossBridge(){book.crossings++;commit()}
 function touchdown(from,id,metres,taxi=false,via=null){
  visit(id)
  if(!valid(from)||!valid(id)||!Number.isFinite(metres)||metres<1)return 0
  if(via==='rail'){
   if(from!==id)book.trains++
  }else if(via!=='walk'){
   book.metres+=Math.round(metres)
   if(from!==id){book.flights++;if(taxi)book.tickets++}
  }
  const j=book.job
  if(j&&j.at===from&&from!==id){
   j.at=id;j.started=true
   if(id===j.to){
    book.job=null;book.delivered++;book.coins+=10;commit();return 10
   }
  }
  commit();return 0
 }
 let used=0
 function boost(dt){
  if(!book.boost)return false
  used+=dt
  if(used>=1){const n=Math.floor(used);used-=n;book.boost=Math.max(0,book.boost-n);commit()}
  return true
 }
 return {book,commit,visit,game,trail,trade,contract,abandon,crossBridge,touchdown,race,boost}
}
