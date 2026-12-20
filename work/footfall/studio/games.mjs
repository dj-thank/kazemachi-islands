// All shared actions are recomputed locally from the same small, bounded move log.
// No score or finished flag arrives over the wire.
import {hasGame,stories,voices} from './chapters.mjs'
export const arrow=['↑','→','↓','←'],corners=['┌','┐','┘','└']
export const inks=['#c13859','#ad6600','#017e81','#5054b8']
export const letter=['A','B','C','D','E','F','G','H']
export const instruments=['木琴','小太鼓','ピアノ','ハープ']
const melody=['','012310','2021310','13203102','013212301']
const turns=[
 [[1,0,2,1],[0,0,0,0],[[0],[1],[2],[3]]],
 [[2,1,0,0],[1,1,1,1],[[0,1],[1],[2,3],[3]]],
 [[0,1,2,0],[3,2,1,0],[[0,2],[1,3],[2],[3,0]]],
 [[1,3,2,2],[1,2,3,0],[[0,1,3],[1,2],[2],[3]]],
 [[0,2,0,3],[3,3,3,3],[[0,1],[1,2],[2,3],[3]]]
]
const turnouts=[null,
 [[2,0,3,1],[[0],[1],[2],[3]]],
 [[3,3,1,0],[[0,1],[1],[2,3],[3]]],
 [[0,2,0,1],[[0],[1,0],[2,1],[3,2]]],
 [[2,3,0,0],[[0,1,3],[1,2],[2],[3,1]]]]
const pairs=['','13203201','31023120','20331021','03212031']
const species=[null,['茜','鈴','雫','梅'],['月','蓮','桜','藤'],['芙蓉','椿','菊','蓮'],['蘭','葵','桃','菫']]
const crystals=[
 [0,1,0,0],[0,0,1,1],[1,0,1,0],[1,0,0,0],[0,0,0,0]]
const masks=[
 [[0,1],[1],[2,3],[3]],[[0,1,2],[1,3],[2],[0,3]],
 [[0,1],[1,2],[2,3],[0,2,3]],[[0,2,3],[0,1],[1,2],[2,3]],[[0,1,2],[1,2,3],[0,2,3],[0,1,3]]]
const weights=[
 [[60,90,130,35],3,280,['みかん','桃','林檎','赤い実']],
 [[25,55,115,40],5,275,['苺','杏','白梨','木苺']],
 [[80,45,120,25],4,270,['星梨','葡萄','白葡萄','金柑']],
 [[150,40,95,125],5,480,['椰子','レモン','パイン','マンゴー']],
 [[15,100,25,85],6,345,['野苺','梨','胡桃','林檎']]]
const walks=[
 ['S...','.#1.','2#..','..#G'],
 ['1..#G','.#..2','...#.','S#...'],
 ['..1.G','.#.#.','.#2#.','...#.','S#...'],
 ['1..#S','##...','...#.','.2.#.','.#..G'],
 ['S.##1','.2...','##.#.','...#.','G.#..']]
const shelves=[
 [['小鳥が','青い羽を','本の間に','隠した。'],[2,0,3,1]],
 [['手紙を','書いて、','封をして','投函した。'],[3,2,0,1]],
 [['星が落ち、','紙を照らし、','光が消え、','しおりが残る。'],[2,3,1,0]],
 [['浜で拾い、','瓶を開け、','地図を読み、','船を出す。'],[3,0,1,2]],
 [['種をまき、','芽を育て、','木陰をつくり、','本を開く。'],[1,3,0,2]]]
const reservoirs=[
 [[8,5,3,2],[8,0,0,0],[4,4,0,0]],
 [[9,6,4,3],[9,0,0,0],[2,2,4,1]],
 [[10,7,4,3],[10,0,0,0],[5,5,0,0]],
 [[12,8,5,3],[12,0,0,0],[6,0,3,3]],
 [[15,9,7,4],[15,0,0,0],[5,5,5,0]]]
// Normalised star maps. The order of the dots is unrelated to the answer.
export const skies=[
 [[[9,24],[30,57],[51,34],[73,58],[92,21],[51,83]],[[0,1],[1,2],[2,3],[3,4],[1,5],[5,3],[1,3]]],
 [[[8,58],[24,24],[50,16],[75,29],[92,62],[50,81]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,4]]],
 [[[8,72],[28,53],[50,52],[63,20],[90,32],[86,77]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,2]]],
 [[[51,14],[20,39],[78,40],[49,86],[50,41],[7,74]],[[1,4],[4,2],[0,4],[4,3],[3,2],[0,1],[1,5],[5,3]]],
 [[[13,71],[22,17],[50,39],[79,14],[89,73],[51,85]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,2],[2,4]]]]
export const gameLimit=160
const seq=n=>Array.from({length:n},(_,i)=>i)
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>b[i]===v)
const findPath=(s,key,win,next,choices,max=4000)=>{
 let states=[[s,[]]],seen=new Set([key(s)])
 for(let j=0;j<states.length&&j<max;j++){
 const [v,path]=states[j]
 if(win(v))return path
 for(let i of choices){
 const q=next(v,i)
 if(!q)continue
 const k=key(q)
 if(!seen.has(k)){seen.add(k);states.push([q,[...path,i]])}
 }}
 return null
}
const numKey=v=>v.join(':')
const regular=(s,win,next,n=4,key=numKey)=>findPath(s,key,win,next,seq(n))
function replay(start,next,actions,stop){
 let value=start,error=false
 for(let i of actions){
 if(stop&&stop(value))break
 const q=next(value,i)
 if(!q)error=true
 else{value=q;error=false}
 }
 return [value,error]
}
const common=(labels,done,ratio,bits,info,move,detail={})=>({labels,done,ratio:Math.min(1,ratio),bits,info,move,...detail})
function dial(z,f,log,hint){
 const rail=f===1,stone=f===4
 let [start,goal,links]=rail?[turnouts[z][0],[0,1,3,2],turnouts[z][1]]:stone?[crystals[z],[1,1,1,1],masks[z]]:turns[z]
 const apply=(s,k)=>links[k]?s.map((v,j)=>(v+Number(links[k].includes(j)))%(stone?2:4)):null
 const won=a=>equal(a,goal)
 let [state]=replay(start,apply,log,won)
 const bits=state.map((n,i)=>n===goal[i]),sum=bits.filter(Boolean).length
 const symbols=rail?corners:stone?['○','●']:arrow
 let move=hint?regular(state,won,apply)?.[0]:null
 const linked=links.some(seq=>seq.length>1)
 const info=(rail?'四隅の線路を回し、一つの輪に。':stone?'石を切り替え、4つとも灯そう。':'風見を右に回して見本の向きに。')+(linked?' 下の文字は一緒に動く印。':'')
 const labels=state.map((x,i)=>symbols[x])
 return common(labels,won(state),sum/4,bits,info,move,{state,links,goal,linked,target:goal.map(i=>symbols[i]).join(' '),small:links.map(a=>a.map(k=>letter[k]).join('・')),names:letter.slice(0,4),status:sum+' / 4　'+(rail?'線路をつなぐ':stone?'明かり':'見本　'+goal.map(t=>symbols[t]).join('  '))})
}
function match(z,log,hint){
 const order=[...pairs[z]].map(Number),names=order.map(i=>species[z][i])
 let solved=new Set(),shown=[],seen=new Set()
 for(let k of log){
 if(k>=8||solved.has(k))continue
 if(shown.length===2)shown=[]
 if(k===shown[0])continue
 seen.add(k);shown.push(k)
 if(shown.length===2&&order[shown[0]]===order[k]){for(let i of shown)solved.add(i);shown=[]}
 if(solved.size===8)break
 }
 const visible=order.map((n,i)=>solved.has(i)||shown.includes(i))
 const bits=seq(4).map(i=>solved.has(order.indexOf(i)))
 const labels=names.map((v,i)=>visible[i]?v:'?')
 let move=seq(8).find(i=>!solved.has(i))
 if(shown.length===1)move=order.findIndex((v,i)=>i!==shown[0]&&v===order[shown[0]])
 return common(labels,solved.size===8,solved.size/8,bits,'花札を2枚ずつ開き、同じ花を4組見つけよう。',move,{matched:[...solved],shown,visible,order,small:seq(8).map(i=>''+(i+1)),names:seq(8).map(i=>(i+1)+'番の札'),status:shown.length===2?'別の花です。次の札を選ぼう。':(solved.size/2)+' / 4 組'})
}
function constellation(z,log,hint){
 let [pts,edges]=skies[z]
 let next=(s,k)=>{
 if(!pts[k])return null
 if(s.last===-1)return {last:k,used:[],stars:[k]}
 const e=edges.findIndex(([u,v])=>u===k&&v===s.last||v===k&&u===s.last)
 if(e<0||s.used.includes(e))return null
 return {last:k,used:[...s.used,e],stars:[...s.stars,k]}
 },won=s=>s.used.length===edges.length
 let [state,miss]=replay({last:-1,used:[],stars:[]},next,log,won)
 const path=hint?regular(state,won,next,pts.length,s=>s.last+'|'+s.used.slice().sort().join('.')):null
 let bits=seq(4).map(i=>state.stars.includes(i))
 let status=miss?'その線は通れません。':state.last===-1?'最初の星を選ぼう。':letter[state.last]+' から　'+state.used.length+' / '+edges.length+' 本'
 return common(letter.slice(0,pts.length),won(state),state.used.length/edges.length,bits,'点線を一度ずつ通って、星座を一筆書き。',path?.[0]??-1,{pts,edges,...state,status,names:letter.map(s=>s+'の星')})
}
function echo(z,log,hint){
 let tune=[...melody[z]].map(Number),at=0,miss=false
 for(let k of log){
 if(k>3)continue
 if(k===tune[at]){at++;miss=false}else{at=0;miss=true}
 if(at===tune.length)break
 }
 const bits=seq(4).map(i=>tune.slice(0,at).includes(i))
 return common(instruments,at===tune.length,at/tune.length,bits,'お手本を聴き、同じ順番で楽器を選ぼう。',tune[at],{at,tune,names:instruments,status:miss?'もう一度、最初の音から。':at+' / '+tune.length+' 音'})
}

function weigh(z,log,hint){
 const [g,n,target,names]=weights[z]
 const sum=s=>s.reduce((v,t,i)=>v+t*g[i],0),count=s=>s.reduce((a,b)=>a+b,0)
 const next=(s,k)=>k<4&&count(s)<n?s.map((v,j)=>v+Number(j===k)):null,won=s=>count(s)===n&&sum(s)===target
 const [state]=replay([0,0,0,0],next,log,won),c=count(state),weight=sum(state)
 let path=hint?regular(state,won,next):null
 return common(names,won(state),won(state)?1:c/(n+1),state.map(Boolean),n+'個でぴったり'+target+'gになるように摘もう。',path?.[0]??-1,{state,g,targetGram:target,weight,small:g.map((t,i)=>t+'g ×'+state[i]),names,status:c+'個 / '+weight+'g'+((c===n||weight>=target)&&!won(state)?'　戻して調整':'')})
}
function course(z,log,hint){
 const grid=walks[z],wide=grid[0].length,all=grid.join('')
 const next=({at,bits},k)=>{
 let x=at%wide+[0,1,0,-1][k],y=Math.floor(at/wide)+[-1,0,1,0][k]
 if(!grid[y]?.[x]||grid[y][x]==='#')return null
 let i=x+y*wide,visit=all[i]==='1'?1:all[i]==='2'?2:0
 return {at:i,bits:bits|visit}
 }
 const won=s=>s.at===all.indexOf('G')&&s.bits===3
 let [s,miss]=replay({at:all.indexOf('S'),bits:0},next,log,won)
 let path=hint?regular(s,won,next,4,s=>s.at+':'+s.bits):null
 const visited=[!!(s.bits&1),!!(s.bits&2)]
 const n=visited.filter(Boolean).length
 return common(arrow,won(s),won(s)?1:n/3,[...visited,n===2,won(s)],'岩を避け、①と②を通って旗の港へ。',path?.[0]??-1,{at:s.at,grid,wide,visited,small:['北','東','南','西'],names:['北','東','南','西'],status:miss?'そこは通れません。':n+' / 2 港　'+(n===2?'旗へ進もう':'小島に寄り道')})
}
function books(z,log,hint){
 let [pages,init]=shelves[z]
 let state=init.slice(),first=-1
 const won=()=>state.every((v,i)=>v===i)
 for(let k of log){
 if(k>3)continue
 if(first===-1)first=k
 else{
 ;[state[first],state[k]]=[state[k],state[first]];first=-1
 }
 if(won())break
 }
 const bits=state.map((k,i)=>k===i),i=bits.indexOf(false)
 const move=first<0?i:bits[first]?first:state.indexOf(first)
 const labels=state.map(k=>pages[k])
 return common(labels,won(),bits.filter(Boolean).length/4,bits,'2枚を選んで交換し、お話を順番に。',move,{state,first,small:bits.map((f,i)=>f?'✓ '+(i+1):''+(i+1)),names:labels,status:first<0?'1枚目から順に読みます。':(first+1)+'枚目と交代する紙を選ぼう。'})
}
function water(z,log,hint){
 const [caps,init,goal]=reservoirs[z],start={amount:init,first:-1},won=s=>equal(s.amount,goal)
 const next=({amount,first},k)=>{
 if(k>=4)return null
 if(first<0)return amount[k]?{amount,first:k}:null
 if(first===k)return {amount,first:-1}
 const value=Math.min(amount[first],caps[k]-amount[k])
 if(!value)return null
 const a=amount.slice();a[k]+=value;a[first]-=value
 return {amount:a,first:-1}
 }
 let [s,error]=replay(start,next,log,won)
 const path=hint?regular(s,won,next,4,s=>s.amount.join(',')+'/'+s.first):null
 const labels=s.amount.map((v,i)=>v+' / '+caps[i])
 const names=letter.map(l=>l+'の槽')
 const bits=s.amount.map((a,j)=>a===goal[j])
 return common(labels,won(s),bits.filter(Boolean).length/4,bits,'元と先を選び、空か満水になるまで注ぐ。',path?.[0]??-1,{amount:s.amount,caps,first:s.first,goal,small:goal.map((v,i)=>letter[i]+' → '+v),names,status:error?'水量を見直そう。':s.first<0?'目標　'+goal.join('・'):letter[s.first]+' から注ぐ先は？'})
}
const handlers=[dial,dial,match,constellation,dial,echo,weigh,course,books,water]
export function game(id,history='',hint=false){
 if(!hasGame(id))return null
 const {area:z,family:f}=stories[id]
 const log=typeof history==='string'&&/^[0-7]*$/.test(history)?Array.from(history.slice(0,gameLimit),Number):[]
 const state=[0,1,4].includes(f)?dial(z,f,log,hint):handlers[f](z,log,hint)
 const left=state.bits.filter(Boolean).length
 return {...state,id,f,job:voices[f],status:state.done?'完成':state.status??(left+' / 4　'+state.target)}
}
export function routeToSolve(id,history=''){
 const start=history
 let path=[]
 for(let i=0;i<120;i++){
 let g=game(id,history,true)
 if(!g||g.done)return {history,path}
 if(g.move===null||g.move===undefined||g.move===-1&&!history)throw Error('no solution for '+(id+1)+' from '+start+' at '+history)
 path.push(g.move)
 history=g.move===-1?history.slice(0,-1):history+g.move
 }
 throw Error('stalled at '+(id+1)+' from '+start+' at '+history)
}
