// SPDX-License-Identifier: MIT
// Each machine exposes legal moves and a next move, also used by the accessible hint button.
const sequence=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const adjacent=(p,n)=>[p>=n?p-n:-1,p%n<n-1?p+1:-1,p<n*(n-1)?p+n:-1,p%n?p-1:-1]
function path(start,goal,moves){
 const todo=[[start,null]],seen=new Set([String(start)])
 for(let i=0;i<todo.length;i++){
  const [state,first]=todo[i]
  for(const [button,next] of moves(state)){
   if(seen.has(String(next)))continue
   if(goal(next))return first??button
   seen.add(String(next));todo.push([next,first??button])
  }
 }
 return null
}
export function contraption(rule,t,date){
 let seed=((Math.imul(t,2654435761)^Math.imul(date,2246822519))>>>0)||7
 const pick=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
 const shuffle=a=>{for(let i=a.length-1;i;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 const order=n=>shuffle(sequence(n,i=>i)),q={rule,t,steps:0,won:false,bad:false}
 function init(move,hint){
  q.play=i=>{
   if(q.won||!Number.isInteger(i))return
   q.bad=false
   const result=move(i)
   if(result!=null)q.steps++
   if(result===true)q.won=true
  }
  q.hint=()=>q.won?null:hint()
  return q
 }
 if(rule===0){
  const n=5,maze=sequence(n*n,()=>[]),visited=new Set()
  const visit=p=>{
   visited.add(p)
   for(const k of shuffle(adjacent(p,n)))if(k>=0&&!visited.has(k)){
    maze[p].push(k);maze[k].push(p);visit(k)
   }
  }
  visit(0)
  const exit=24
  Object.assign(q,{maze,pos:0,exit})
  const legal=p=>maze[p].map(i=>[i,i])
  return init(i=>{
   if(!maze[q.pos].includes(i))return
   q.pos=i;return i===exit
  },()=>path(q.pos,p=>p===exit,legal))
 }
 if(rule===1){
  const mask=i=>[i,...adjacent(i,4)].reduce((m,b)=>b<0?m:m|(1<<b),0)
  q.lamps=65535
  let taps=0
  for(const i of order(16).slice(0,3+pick(4))){q.lamps^=mask(i);taps^=1<<i}
  if(q.lamps===65535){q.lamps^=mask(5);taps^=32}
  return init(i=>{
   if(i<0||i>15)return
   q.lamps^=mask(i);taps^=1<<i
   return q.lamps===65535
  },()=>31-Math.clz32(taps))
 }
 // In a pour or a stack move the first tap selects a source.
 function transfer(start,moves,complete){
  q.a=start;q.source=-1
  const solve=()=>path(q.a,complete,moves)
  return init(i=>{
   if(i<0||i>2)return
   if(q.source<0){if(q.a[i])q.source=i;return}
   const j=q.source;q.source=-1
   if(i===j)return
   const move=moves(q.a).find(([op])=>op===3*j+i)
   if(!move){q.bad=true;return}
   q.a=move[1];return complete(q.a)
  },()=>{
    const n=solve()
    if(n==null)return -1
    const from=Math.floor(n/3)
    return q.source<0?from:from===q.source?n%3:q.source
  })
 }
 if(rule===2){
  const a=3+pick(5),b=2*a-1,cap=[a+b,b,a]
  q.cap=cap;q.goal=a+1+pick(a-2)
  const moves=v=>{
   const result=[]
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    if(i===j)continue
    const d=Math.min(v[i],cap[j]-v[j])
    if(d){const y=v.slice();y[i]-=d;y[j]+=d;result.push([i*3+j,y])}
   }
   return result
  }
  return transfer([cap[0],0,0],moves,v=>v.includes(q.goal))
 }
 if(rule===3){
  q.rings=sequence(3,()=>pick(6));q.goal=q.rings.map(v=>(v+1+pick(5))%6)
  const first=()=>q.rings.findIndex((v,i)=>v!==q.goal[i])
  return init(i=>{
   if(i<0||i>2)return
   q.rings[i]=(q.rings[i]+1)%6
   if(i<2)q.rings[i+1]=(q.rings[i+1]+5)%6
   return first()<0
  },first)
 }
 if(rule===4){
  // A guaranteed continuous route, with enough free bends to allow other solutions.
  const turn=v=>((v<<1)&15)|(v>>3)
  const sy=pick(4),ey=pick(4)
  q.start=sy*4;q.exit=ey*4+3
  const route=[q.start]
  let y=sy
  for(let x=0;x<4;x++){
   const yy=x===3?ey:pick(4)
   while(y!==yy){y+=Math.sign(yy-y);route.push(y*4+x)}
   if(x!==3)route.push(y*4+x+1)
  }
  const a=sequence(16,()=>[3,6,12,9,5,10][pick(6)])
  for(const [i,v] of route.entries()){
   const near=adjacent(v,4),f=i===0?3:near.indexOf(route[i-1]),g=i===route.length-1?1:near.indexOf(route[i+1])
   a[v]=(1<<f)|(1<<g)
  }
  q.pipes=a.map(v=>{for(let n=pick(4);n>0;n--)v=turn(v);return v})
  const trace=()=>{
   q.wet=[]
   if(!(q.pipes[q.start]&8))return false
   q.wet.push(q.start)
   for(const v of q.wet)for(const [i,n] of adjacent(v,4).entries()){
    if(n<0||q.wet.includes(n)||!(q.pipes[v]&(1<<i)))continue
    if(q.pipes[n]&(1<<((i+2)%4)))q.wet.push(n)
   }
   return !!(q.wet.includes(q.exit)&&(q.pipes[q.exit]&2))
  }
  if(trace()){q.pipes[q.start]=turn(q.pipes[q.start]);if(trace())q.pipes[q.start]=turn(q.pipes[q.start]);trace()}
  return init(i=>{
   if(i<0||i>15)return
   q.pipes[i]=turn(q.pipes[i]);return trace()
  },()=>route.find(n=>a[n]!==q.pipes[n]))
 }
 if(rule===5){
  q.tiles=shuffle([0,1,2,3,0,1,2,3]);q.found=[];q.open=[]
  return init(i=>{
   if(i<0||i>7||q.found.includes(i))return
   if(q.open.length===2)q.open=[]
   if(q.open.includes(i))return
   q.open.push(i)
   if(q.open.length===2&&q.tiles[q.open[0]]===q.tiles[i]){
    q.found.push(...q.open);q.open=[]
   }
   return q.found.length===8
  },()=>q.tiles.findIndex((v,i)=>!q.found.includes(i)&&(q.open.length!==1||i!==q.open[0]&&q.tiles[q.open[0]]===v)))
 }
 if(rule===6){
  const count=3+pick(2),goal=1+pick(2),mask=(1<<count)-1
  q.goal=goal;q.count=count
  const moves=v=>{
   const result=[]
   for(let i=0;i<3;i++){
    const bit=v[i]&-v[i]
    if(!bit)continue
    for(let j=0;j<3;j++)if(!v[j]||bit<(v[j]&-v[j])){
     const y=v.slice();y[i]-=bit;y[j]+=bit;result.push([i*3+j,y])
    }
   }
   return result
  }
  return transfer([mask,0,0],moves,v=>v[goal]===mask)
 }
 q.score=sequence(5+pick(4),()=>pick(4));q.index=0
 return init(i=>{
  if(i<0||i>3)return
  if(i===q.score[q.index])q.index++
  else{q.index=0;q.bad=true}
  return q.index===q.score.length
 },()=>q.score[q.index])
}
