import {keeps} from './districts.mjs'
const ink='#143f45',ochre='#a25032',sea='#0c7266',ivory='#fff9e9'
const face='"Yu Gothic UI","Yu Gothic",Meiryo,sans-serif'
function lines(g,text,w){
 const out=[]
 let line=''
 for(const ch of Array.from(text)){
  if(g.measureText(line+ch).width>w&&line.length>0&&!/^[。、「」！…？]/.test(ch)){out.push(line);line=''}
  line+=ch
 }
 if(line)out.push(line)
 return out
}
export function tableCard(W,rig,views){
 const {d,k,lens,world,t,yaw,tilt}=rig,{me:z,g:guest,town}=d
 const card=document.createElement('canvas'),shot=document.createElement('canvas')
 card.width=1664;card.height=1450;shot.width=1536;shot.height=1024
 lens.photo(shot,world.shots[k],{t,yaw,tilt,still:true,reduced:false})
 const g=card.getContext('2d')
 function label(s,x,y,px,weight,c,align='left',w=1490){
  g.font=weight+' '+px+'px '+face;g.fillStyle=c;g.textAlign=align;g.fillText(s,x,y,w)
 }
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 rect(0,0,card.width,card.height,ivory)
 rect(64,41,34,28,sea)
 g.beginPath();g.moveTo(59,40);g.lineTo(81,21);g.lineTo(103,40);g.fillStyle=ochre;g.closePath();g.fill()
 rect(77,54,9,16,ivory)
 label('風待ち群島　／　お隣の食卓',125,66,30,700,sea)
 label(z.place+'　　'+z.address,1600,66,29,600,ink,'right',878)
 g.save();g.beginPath();g.roundRect(64,95,1536,1024,22);g.clip();g.drawImage(shot,64,95);g.restore()
 const code=views[k]+'   /   '+z.id
 const reply=d.tense||d.done
 const land=k>=6?keeps(W,d.n)[k-6]:null
 const s=land?[z.name+'　／　'+land.ribbon,land.line]:k===1?[z.name,d.detail]:k===2?[z.name,d.memento]:k===3?[town.title,town.story]:k===4?[z.oldJob+' → '+z.job,z.prior]:k===5?[z.name,d.pastime]:reply?[guest.name,d.response]:[z.name,d.ask]
 const sub=land?land.place+'　・　'+land.label:k===1?z.food:k===2?z.keepsake:k===3?town.tradition:k===4?z.prop:k===5?z.leisure:d.both?'同じテーブルで':d.tense?'戸口でひと休み':d.done?'お皿がふたつ':d.offered?'預かった包み':'休日のひと皿'
 label(z.name+'の家',64,1201,53,700,ink,'left',555)
 label(sub,681,1195,31,700,ochre,'left',904)
 rect(65,1234,550,2,'#d4c7ad');rect(680,1234,920,2,'#d4c7ad')
 label(z.age+'歳　・　'+z.resident,65,1292,32,600,ink,'left',535)
 label(z.job+'　／　今の家に'+z.homeTerm,65,1348,27,500,sea,'left',532)
 label(code,65,1405,25,700,ochre)
 label(s[0],681,1285,27,700,sea)
 const body=([3,4].includes(k)?s[1]:'「'+s[1].replaceAll('「','『').replaceAll('」','』')+'」')
 let px=34,data=[]
 do{
  g.font='500 '+px+'px '+face
  data=lines(g,body,906)
  if(data.length<=3)break
  px--
 }while(px>15)
 data.forEach((r,i)=>label(r,681,1330+i*px*1.22,px,500,ink,'left',919))
 return card
}



export function twinCard(ctx,capture,v){
 const {W,kitchen:K,tickets:T}=ctx
 const one=K.describe(v.lead),two=K.describe(one.g.n)
 const out=document.createElement('canvas');out.width=2240;out.height=1460
 const g=out.getContext('2d')
 const label=(s,x,y,px,weight,c,align='left',w=2000)=>{
  g.font=weight+' '+px+'px '+face;g.fillStyle=c;g.textAlign=align;g.fillText(s,x,y,w)
 }
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 rect(0,0,2240,1460,ivory)
 rect(0,0,2240,97,ink)
 label('風待ち群島　／　ふたつの戸',76,62,33,700,'#ffebc2')
 label(one.town.title+'　・　'+one.me.street,2164,62,31,600,'#fff6e2','right',1100)
 label(v.title,74,188,59,700,ink,'left',1135)
 label(v.when+'　　'+one.me.relation,2164,183,31,650,ochre,'right',925)
 for(const [i,d]of [one,two].entries()){
  const x=77+1064*i,z=d.me,frame=capture(d,i)
  g.save();g.beginPath();g.roundRect(x,238,1020,680,20);g.clip();g.drawImage(frame,x,238,1020,680);g.restore()
  label((i?'二　':'一　')+z.name,x,993,45,700,i?ochre:sea,'left',523)
  label(z.address,x+1018,989,29,600,ink,'right',495)
  rect(x,1024,1020,3,i?'#d6b391':'#aacac0')
  let px=36,ss=[]
  do{
   g.font='500 '+px+'px '+face
   ss=lines(g,'「'+((i===0)===(v.role===1)?v.voice:v.other).replaceAll('「','『').replaceAll('」','』')+'」',998)
   if(ss.length<=4)break
   px--
  }while(px>21)
  ss.forEach((s,j)=>label(s,x,1087+j*px*1.46,px,500,ink,'left',1013))
  const day=i?'色':'音'
  label(day+'の印　／　'+T.word(z.t,i?'c':'s'),x,1297,27,650,i?ochre:sea,'left',1020)
 }
 rect(72,1348,2096,2,'#d7cdbb')
 label('隣り合って'+v.term+'。'+v.anchor,76,1414,32,700,ink,'left',1420)
 label(one.me.id+'    /    '+two.me.id,2160,1414,30,650,ochre,'right',610)
 return out
}