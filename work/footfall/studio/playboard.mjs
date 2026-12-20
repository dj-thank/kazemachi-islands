import {railAt,railFlow,nextToBoat} from './sky-games.mjs'
const tone=['#ec5b4a','#f4ad21','#009f9d','#4676d7','#af60d9','#f36e9c']
export const colors=['#f44d49','#fd9e2e','#00b085','#42a9f7','#a55ada','#ff73ad','#617cdf','#23c19d','#eb663a','#0d8395']
const veg=['りんご','洋梨','レモン','ぶどう'],petals=['ダリア','ひまわり','ミント','すみれ'],notes=['ド','レ','ミ','ソ','ラ']
const svg=(body,domain='0 0 64 64')=>'<svg viewBox="'+domain+'" aria-hidden="true" fill="none">'+body+'</svg>'
const circle=(x,y,r,col)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>'
const path=(d,col,line='',width=2)=>'<path d="'+d+'" fill="'+col+'" stroke="'+(line||'none')+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>'
const line=(d,col,w=2)=>path(d,'none',col,w)
const middle=(inner,a,x=32,y=32)=>'<g transform="rotate('+a+' '+x+' '+y+')">'+inner+'</g>'
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const white='#fffefa',ink='#143b56',honey='#ffbf32',sea='#008f93'
const disk=path('M4 35 Q4 25 32 25 T60 35 Q60 46 32 46 T4 35Z','#087493')
export const windCoin=svg(circle(32,32,30,'#f5a422')+circle(32,29,26,'#ffcf50')+circle(32,29,21,'#e99416')+circle(32,30,19,'#ffbe34')+path('M17 37L26 23 47 17 37 34 17 37Z',white)+path('M17 37L26 23 33 29Z','#ffe7a0')+circle(32,29,3,'#e48a16'))
const star=path('M32 5L39 23 59 25 43 39 48 58 32 47 15 58 20 39 5 25 24 23Z','#ffd34f','#ffae26',2.5)
const leaf=path('M33 17Q36 2 53 7Q49 20 33 17Z','#16ab80')+line('M32 21Q33 10 26 8','#724636',4)
const birds=[
 path('M8 32Q5 17 22 16L32 18 40 16Q60 16 56 37Q48 63 32 54Q14 63 8 32','#f05e51')+line('M16 35Q14 26 22 23','#ffb399',4),
 path('M31 12Q43 11 44 24C45 32 56 30 55 44Q54 59 32 59Q9 59 9 43C9 32 18 31 19 24Q22 13 31 12Z','#9fc731')+line('M17 45Q14 40 21 35','#e2f178',4),
 path('M5 41Q9 12 48 16L58 18 55 28Q51 57 16 52L6 50Z','#ffbd18')+line('M15 36Q19 26 30 26','#fff19b',5),
 ...[row(8,i=>circle([18,32,46,25,39,32,24,41][i],[26,24,26,38,38,50,32,29][i],10,['#7253bc','#9961de','#6443aa'][i%3]))+circle(21,28,3,'#d4b4ff')]
]
const flower=i=>row(7,k=>middle(path('M32 33Q13 9 32 4Q52 10 32 33Z',tone[i]),k*360/7))+circle(32,32,11,'#ffe87d')+circle(32,32,6,'#fbb43a')
const berry=i=>svg(birds[i]+leaf)
const basket=svg(path('M10 25H54L49 54H15Z','#eaa64c')+path('M11 34L54 34 53 40 12 40Z','#ffdd8c')+line('M21 23Q21 4 32 4Q43 4 43 23','#c68c45',5)+path('M6 21H58V30H6Z','#fac973')+row(3,i=>line('M'+(22+i*10)+' 33v16','#f8d88b',3)))
const ship=svg(disk+path('M6 42Q32 44 58 40L49 54H18Z','#fffcf1',ink)+path('M11 48H53L49 54H18Z','#ed6941')+line('M33 42V6',ink,3)+path('M36 7L55 36H36Z','#ffd23e',ink)+path('M29 13L10 37H29Z','#fffcf1',ink)+path('M33 6L17 11 33 15Z','#ef5747',ink,1.4))
const rocks=svg(disk+path('M5 41L15 22 24 21 33 9 46 13 58 42Z','#527589')+path('M33 9L44 27 57 42 44 42 27 29 20 30 23 20Z','#92adbd')+line('M5 49Q13 45 20 49T35 49T50 49',white,2.3))
const beacon=(i,lit)=>svg(circle(32,16,16,lit?'#ffeb88':'#ffecc5')+path('M18 55L25 21H39L47 55Z',tone[i],ink,2.7)+path('M22 37L41 29 43 38 20 46Z',white)+path('M21 11H43V25H21Z',lit?'#f9b83d':white,ink)+line('M17 26H47',ink,4)+path('M17 11L32 3 47 11Z',tone[i],ink)+line('M11 57H53',ink,4)+circle(32,18,4,lit?'white':tone[i]))
const buoy=svg(disk+path('M20 34L25 20H39L44 34Z',white,ink)+path('M12 34H52L44 47H20Z','#ff5942',ink)+line('M32 19V8',ink,4)+circle(32,8,6,'#fb574e')+line('M8 51Q20 55 32 51T56 51',white,2))
const flag=svg(disk+path('M13 35L33 21 51 35V49H13Z','#fff7df',ink)+path('M8 32L32 17 56 32 51 36 32 25 12 36Z','#fc845c',ink)+line('M33 23V4',ink,3)+path('M33 4L55 9 33 14Z','#ffd42e',ink)+path('M26 49V36H38V49Z',ink))
const wave=svg(line('M6 31q6-6 13 0t13 0t13 0t13 0M14 41q5-5 10 0t10 0t10 0','#e9fcff',3.2))
const wind=(a,ok)=>svg(circle(32,32,29,ok?'#d0f7e6':'#eaf6f8')+
 middle(row(4,i=>middle(path('M32 32Q31 10 44 8L51 14 42 28Z',i?i%2?'#64c9b5':'#09948b':'#ffcc40'),i*90-24))+path('M32 3L41 15 35 15 35 36H29V15H23Z','#ed573a',white,1.7),a*90)+circle(32,32,4.2,ink))
const crystal=lit=>svg(path('M32 3L53 21 50 40 32 61 12 40 11 21Z',lit?'#aefbf1':'#756998',lit?'#f2ffff':'#ad9bd3',2)+path('M32 3L41 23 39 40 32 61 24 40 23 23Z',lit?'#4fd5de':'#493b79')+path('M11 21L23 23 32 3Z',lit?'white':'#a899c7')+path('M41 23L53 21 50 40 32 61 39 40Z',lit?'#1c94cc':'#514586')+(lit?path('M43 6L45 15 54 17 45 19 43 28 41 19 32 17 41 15Z',white):''))
const rail=s=>{
 const {order}=railFlow(s),ends=['32 0','64 32','32 64','0 32']
 return row(9,i=>{
  const [a,b]=railAt(s,i),p='M'+ends[a]+' Q32 32 '+ends[b],on=order.includes(i)
  const marker=i===0?s.entry:i===s.exit?s.outlet:-1
  const icon=svg(line(p,on?'#126970':'#486678',15)+line(p,on?'#51dfbb':'#c5d6de',9)+line(p,on?'#126970':'#486678',3)+(marker<0?'':middle(circle(32,11,10,marker===s.entry&&i===0?'#00a98a':'#e96241')+path(i===0?'M25 9H39L32 16Z':'M25 14H39L32 6Z',white),marker*90)))
  return cell(i,'レール '+(i+1),icon,(on?'lit ':'')+(i===0?'entry':i===s.exit?'exit':''))
 })
}
const cell=(i,label,body,cl='',style='')=>'<button type="button" data-move="'+i+'" aria-label="'+label+'" class="localTile '+cl+'" style="'+style+'">'+body+'</button>'
const strip=items=>'<div class="noteStrip">'+items+'</div>'
export function renderBoard(s){
 const n=s.length,k=s.kind
 let body='',top=''
 if(k===0){
  body=row(n,i=>cell(i,(i+1)+'の風車 '+['上','右','下','左'][s.fans[i]],'<i>見本</i>'+svg(middle(path('M32 3L57 30H41V57H23V30H7Z','#f45e3d'),s.goal[i]*90))+'<u></u>'+wind(s.fans[i],s.fans[i]===s.goal[i]),s.fans[i]===s.goal[i]?'lit':''))
 }else if(k===1){
  body=svg(row(42,i=>circle((i**3+34*i+11)%330,(i*39+i**2+7)%204,.6+i%3*.4,'#caffe9'))+
   (s.cursor>=2?line('M'+s.stars.slice(0,s.cursor).map(([x,y])=>x*3.3+' '+y*2.04).join('L'),'#ffd766',2.4):''),'0 0 330 204').replace('<svg ','<svg class="nightSky" preserveAspectRatio="none" ')+
   row(n,i=>cell(i,'星 '+(i+1),svg(star)+'<b>'+(i+1)+'</b>',i<s.cursor?'lit':'','left:'+s.stars[i][0]+'%;top:'+s.stars[i][1]+'%'))
 }else if(k===2){
  body=row(n,i=>{
   const show=s.face.includes(i)||s.matched.includes(i)
   return cell(i,show?veg[s.fruit[i]]:'かご '+(i+1),show?berry(s.fruit[i]):basket,show?s.matched.includes(i)?'lit':'open':'')
  })
 }else if(k===3){
  top=strip(s.pattern.map((x,i)=>'<span data-step="'+i+'" style="--tone:'+tone[x]+'" class="'+(i<s.cursor?'lit':'')+'">'+(i<s.cursor?x+1:'•')+'</span>').join(''))
  body=row(n,i=>cell(i,(i+1)+' 番の灯台',beacon(i,false)+'<b>'+(i+1)+'</b>','','--tone:'+tone[i]))
 }else if(k===4){
  body=row(n,i=>cell(i,petals[i]+' '+s.picked[i]+'本 注文'+s.order[i]+'本','<i>'+s.order[i]+' 本</i>'+svg(flower(i))+'<b>'+s.picked[i]+'</b>',s.picked[i]===s.order[i]?'lit':'','--tone:'+tone[i]))
 }else if(k===5){
  top=strip(s.pattern.map((x,i)=>'<span data-step="'+i+'" class="'+(i===s.cursor?'next':i<s.cursor?'lit':'')+'" style="--tone:'+tone[x]+'">'+notes[x]+'</span>').join(''))
  body=row(n,i=>cell(i,notes[i],svg(circle(32,32,23,tone[i])+path('M35 15H39V38Q39 47 29 47C16 47 21 31 35 35Z',white))+'<b>'+notes[i]+'</b>','','--tone:'+tone[i]))
 }else if(k===6){
  body=row(n,i=>cell(i,(s.books[i]+1)+' 巻','<i></i><b>'+(s.books[i]+1)+'</b><i></i>',s.open===i?'open':'','--tone:'+tone[s.books[i]]+';height:'+(47+8*s.books[i])+'%'))
 }else if(k===7)body=rail(s)
 else if(k===8)body=row(n,i=>cell(i,'水晶 '+(i+1)+(s.lights&1<<i?' 点灯':' 消灯'),crystal(!!(s.lights&1<<i)),s.lights&1<<i?'lit':''))
 else body=row(n,i=>{
  const pick=s.buoys.indexOf(i),v=s.boat===i?0:s.reef.includes(i)?1:i===4?2:pick<0?3:s.flags&1<<pick?4:5
  const title=['船','岩礁','港','海','通過した浮標','浮標'][v]
  return cell(i,(1+Math.floor(i/5))+'行 '+(1+i%5)+'列 '+title,[ship,rocks,flag,wave,svg(circle(32,32,13,'#087e83')+line('M25 31L31 38 40 26',white,3)),buoy][v],
   (nextToBoat(s,i)?'canGo ':'')+(v===0?'myBoat':v===5?'buoy':''))
 })
 return '<div class="playStage g'+k+'">'+top+'<div class="pieceGrid">'+body+'</div></div>'
}
export const birdIcon=i=>svg(path('M12 35Q-2 14 6 14L29 22 55 7Q66 22 53 35L47 45 37 54 24 52Z',colors[i])+path('M16 27Q37 23 44 43L38 54 18 54 10 46Z',white)+circle(18,34,3.5,ink)+path('M11 35L1 39 11 43Z','#ffbb32')+path('M29 36Q49 18 59 26Q49 48 30 46Z',colors[i])+path('M36 40L52 29Q43 42 36 40Z',white))
export const ticketArt={ship,soda:svg(path('M25 12H39V20Q39 23 45 30Q50 39 47 55Q46 61 32 61Q18 61 17 55Q14 39 19 30Q25 23 25 20Z','#bdf9fc',ink,2.6)+path('M19 33Q25 36 31 32Q38 28 45 33Q48 43 45 54Q44 58 32 58Q20 58 19 54Q16 43 19 33Z','#12b9c7')+path('M23 5H41V13H23Z',honey,ink)+circle(32,43,10,'#fff9ce')+path('M24 46L29 37 40 36 34 45Z','#ff9433')+circle(27,27,3,white)+circle(40,51,2,white)+circle(37,37,1.8,white)+circle(48,15,3,'#38cecc')+circle(53,6,2,'#f6aa32')),ballot:svg(star),shop:svg(flower(0)),post:svg(path('M6 15H58V50H6Z','#f8b849',ink)+path('M7 16L32 37 58 16Z',white,ink)+circle(32,34,6,'#ed694b')),tint:i=>svg(circle(32,32,28,colors[i])+circle(32,32,19,white)+circle(32,32,14,colors[i])+middle(path('M32 4L41 22 32 18 23 22Z','#ffcf4f'),40)),wind:wind(0,false),beacon:beacon(0,true),basket,gem:crystal(true)}
