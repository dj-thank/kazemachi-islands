// SPDX-License-Identifier: MIT
import {contraption} from './street-puzzle.mjs'
import {english,say as tr} from './language.mjs'
import {hex} from './street-life.mjs'
const instructions=[
 ['丸い駒の隣を押して、壁をよけながら右下の旗へ。','Tap next to your piece to reach the flag at bottom right.'],
 ['全部の窓を灯そう。押すと上下左右の窓も切り替わるよ。','Light every window. Tapping a window flips its neighbours too.'],
 ['移す元と先を順に選ぶと、満杯か空になるまで注げるよ。','Pick a source and a jar. Pour until full or empty.'],
 ['左から順に、輪の絵を上のお手本に。回すと右隣も逆に回るよ。','Match the symbols above, left to right. The next wheel turns backwards.'],
 ['タイルを回して、左の入口から右の出口へ流れをつなげよう。','Rotate the tiles so the stream flows from left to right.'],
 ['二枚ずつめくって、おそろいの絵を四組見つけよう。','Turn over two cards at a time. Find all four pairs.'],
 ['山を選び、移す先を選ぶ。小さな円盤の上には大きなものを置けないよ。','Choose a stack and a destination. Never cover a smaller disc.'],
 ['光った順に四つの音を弾こう。何度でも聴けるよ。','Tap the keys in the order they light up. Replay as often as you like.']
]
const glyphs=['✦','●','▲','◆','✿','☾','♥','♣','♪','☀','✚','⚓']
export function runMachine({t,today,d,content,notes,finish,retry,el,call}){
 const q=contraption(d.rule,t,today),r=d.rule,v=english?d.en:d.ja
 const box=el('section','machine'),brief=el('p','',tr(...instructions[r]))
 const header=el('div','machine-head'),goal=el('b'),status=el('small')
 header.append(goal,status)
 const grid=el('div','machine-grid'),buttons=el('div','lane-choices'),notice=el('div','machine-note')
 box.style.setProperty('--dark',hex(d.paint[0]));box.style.setProperty('--mid',hex(d.paint[1]));box.style.setProperty('--lit',hex(d.paint[2]))
 box.append(brief,header,grid,notice,buttons);content.append(box)
 const N=[25,16,3,3,16,8,3,4][r],cols=[5,4,3,3,4,4,3,2][r]
 grid.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))'
 grid.dataset.type=r
 const glyph=i=>glyphs[(t+i*5+d.motif)%glyphs.length]
 const labels=Array.from({length:N},(_,i)=>call('tile-'+i,'',()=>click(i)))
 grid.append(...labels)
 status.setAttribute('aria-live','polite');notice.setAttribute('aria-live','polite')
 let closed=false,audition=false,timer=0,lit=-1
 const hint=call('nudge',tr('ヒント','Hint'),()=>{
  if(audition||q.won)return
  const h=q.hint()
  if(h>=0)labels[h]?.classList.add('guide-me')
  notice.textContent=h===-1?tr('最初からやり直そう。','Try restarting.'):tr('金色の枠を押してみて。','Try the gold outline.')
 })
 const again=call('new-round',tr('やり直す','Restart'),retry)
 buttons.append(hint,again)
 const playTone=i=>notes.chromatic([([0,2,4,7,9,12,14,16][i%8]+(t%3))],.18,.55)
 function click(i){
  if(audition||closed||q.won)return
  q.play(i);draw()
  if(q.won){
   notes.chromatic([0,4,7,12],.13,.7)
   finish(q.steps);return
  }
  if(q.bad)notice.textContent=tr('もう一度どうぞ。','Try again.')
  if(r===7||!q.bad)playTone(i)
 }
 function demo(){
  if(closed||audition)return
  q.index=0;let n=0;audition=true
  function next(){
   if(closed)return
   if(n===q.score.length){lit=-1;audition=false;draw();return}
   lit=q.score[n++];draw();playTone(lit)
   timer=setTimeout(()=>{lit=-1;draw();timer=setTimeout(next,160)},450)
  }
  next()
 }
 if(r===7)buttons.prepend(call('listen',tr('♫ お手本','♫ Listen'),demo,'lane-main'))
 function draw(){
  goal.textContent=v[4]
  status.textContent=tr('手数 ','Moves ')+q.steps
  notice.textContent=''
  if(r===2)goal.textContent=v[4]+tr('を ',' × ')+q.goal+tr(' だけ量ろう',' units')
  if(r===6)goal.textContent=tr('全部を','Move all to ')+['A','B','C'][q.goal]+tr('へ','')
  if(r===2||r===6)notice.textContent=q.source<0?tr('どこから？','From which one?'):tr('どこへ？','Where to?')
  if(r===4)notice.textContent=tr('左の ▶ から右の ◆ まで','From ▶ to ◆')
  if(r===7)notice.textContent=audition?tr('順番を見てね','Watch closely'):q.index+' / '+q.score.length
  labels.forEach((b,i)=>{
   b.className='';b.replaceChildren();b.disabled=audition
   b.ariaLabel=String(i+1)
   const sub=(s,c='')=>b.append(el('span',c,s))
   if(r===0){
    b.textContent=i===q.exit?'⚑':q.pos===i?glyph(t):q.maze[q.pos].includes(i)?'·':''
    b.classList.toggle('hot',q.pos===i);b.classList.toggle('possible',q.maze[q.pos].includes(i))
    b.classList.toggle('finish',q.exit===i)
    const bounds=[i-5,i%5===4?-1:i+1,i+5,i%5===0?-1:i-1]
    b.style.borderColor=bounds.map(x=>q.maze[i].includes(x)?'transparent':'var(--dark)').join(' ')
    b.ariaLabel=(i===q.pos?v[4]:i===q.exit?tr('出口','Exit'):tr('区画','Cell'))+' '+(i+1)
   }
   if(r===1){
    const lit=!!(q.lamps&(1<<i))
    if(lit)b.classList.add('hot')
    b.textContent=lit?glyph(1):'○';b.setAttribute('aria-pressed',String(lit))
   }
   if(r===2||r===6){
    const tower=el('div','machine-jar')
    if(r===2){
     const fluid=el('div','machine-liquid')
     fluid.style.height=(q.a[i]/q.cap[i]*100)+'%';tower.append(fluid)
     tower.style.height=72+q.cap[i]/q.cap[0]*55+'px'
    }else for(let n=0;n<q.count;n++)if(q.a[i]&(1<<n)){
     const disk=el('div','machine-ring')
     disk.style.width=36+n*19+'%';disk.style.background=['#ffee9a','#fa8856','#45d1b8','#85a4ff'][n];tower.append(disk)
    }
    b.append(tower)
    sub(r===2?q.a[i]+' / '+q.cap[i]:'ABC'[i]+(i===q.goal?' ⚑':''))
    b.ariaLabel='ABC'[i]+' '+(r===2?b.textContent:q.a[i].toString(2).replace(/0/g,'').length)
    if(i===q.source)b.classList.add('hot')
   }
   if(r===3){
    sub(glyph(q.goal[i]));sub(glyph(q.rings[i]),'gear');sub('↻')
    if(q.goal[i]===q.rings[i])b.classList.add('hot')
    b.ariaLabel=glyph(q.rings[i])+' → '+glyph(q.goal[i])
   }
   if(r===4){
    if(q.wet.includes(i))b.classList.add('wet')
    for(let a=0;a<4;a++)if(q.pipes[i]&(1<<a)){
     const arm=el('i','pipe-bend')
     arm.style.transform='rotate('+90*a+'deg)';b.append(arm)
    }
    if(q.start===i||q.exit===i)sub(i===q.start?'▶':'◆','seal')
    b.ariaLabel=(i+1)+' '+['↑','→','↓','←'].filter((x,k)=>q.pipes[i]&(1<<k)).join('')
   }
   if(r===5){
    const found=q.found.includes(i),open=q.open.includes(i)
    b.textContent=open||found?glyph(q.tiles[i]):'？';b.ariaLabel=b.textContent+' '+(i+1)
    if(found||open)b.classList.add(found?'hot':'possible')
   }
   if(r===7){
    b.textContent=glyph(i)+' '+(i+1)
    if(lit===i)b.classList.add('hot')
   }
  })
 }
 draw()
 if(r===7)timer=setTimeout(demo,550)
 return ()=>{closed=true;clearTimeout(timer)}
}
