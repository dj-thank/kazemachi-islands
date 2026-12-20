// Root the private block in the real public decks. This is a minimum
// spanning forest with a swept clearance for the tracks, then short streets
// to neighbouring buildings so a courtyard doesn't read as separate stilts.
const {abs,max,min,hypot}=Math
export function terraceTree(homes,level,tracks=[]){
 const roots=level.pads.map(({x,y,z,r},i)=>({x,z,i,root:true,y:y-min(3.89,max(1.8,r*.261)),r:r*.796}))
 const foot=homes.map((p,i)=>({x:p.x,z:p.z,y:p.y-1.832*p.k,r:2.18*p.k,k:p.k,i,links:0}))
 const adj=foot.map(()=>[]),seen=new Set(),edges=[]
 const dist=(a,b)=>hypot(b.x-a.x,b.z-a.z)
 const bins=new Map()
 const address=(x,z)=>Math.floor(x/12)*8192+Math.floor(z/12),none=[]
 for(let s of tracks){
  if(s.top< -16||s.low>16)continue
  const w=s.radius+3.1
  for(let i=Math.floor((s.x-w)/12);i<=Math.floor((s.x+w)/12);i++)
   for(let j=Math.floor((s.z-w)/12);j<=Math.floor((s.z+w)/12);j++){
    const h=8192*i+j
    if(!bins.has(h))bins.set(h,[])
    bins.get(h).push(s)
   }
 }
 function safe(x,y,z,w){
  const {u,v}=level.q.uv(x,z)
  if(v>6&&abs(u)<=w+9.07)return false
  for(const t of bins.get(address(x,z))||none){
   if(y-2.237>t.top||y+2.191<t.low)continue
   if(abs(x-t.x)>t.radius+w||abs(z-t.z)>t.radius+w)continue
   const dd=hypot(x-t.x,z-t.z)-t.radius-w
   if(dd<0)return false
  }
  return true
 }
 function fit(a,b,w){
  let dx=b.x-a.x,dz=b.z-a.z,D=hypot(dx,dz)
  let factor=b.root?Math.min(.89,b.r*.757/D):0
  const x=b.x-dx*factor,z=b.z-dz*factor,y=b.y
  const d=D*(1-factor),dy=b.y-a.y
  const n=Math.ceil(d*1.39)
  for(let j=0;j<=n;j++){
    const t=j/n
    if(!safe(a.x+(x-a.x)*t,a.y+dy*t,a.z+(z-a.z)*t,w+.413))return false
  }
  return true
 }
 for(const p of foot){
  for(const q of [...foot,...roots]){
   if(q===p||q.root&&q.r<3.05)continue
   const d=dist(p,q)-q.r*.836
   if(d>31.41)continue
   const rise=abs(p.y-q.y)
   adj[p.i].push({a:p,b:q,d,rank:d+(q.root?-1.612:0)+.615*rise})
  }
  adj[p.i].sort((a,b)=>a.rank-b.rank)
 }
 // Equivalent to Prim with a common connection at deck level.
 const heap=[]
 function consider(a,b,d,rank){
  if(!a.on&&!b.on&&!b.root)return
  if(a.on&&(b.on||b.root))return
  const wide=Math.min(a.r,b.r)*.827
  if(!fit(a,b,wide))return
  heap.push({a,b,d,rank})
 }
 for(const nn of adj)for(const e of nn)if(e.b.root)consider(e.a,e.b,e.d,e.rank)
 while(heap.length){
  let ix=0
  for(let j=1;j<heap.length;j++)if(heap[j].rank<heap[ix].rank)ix=j
  const edge=heap[ix]
  heap[ix]=heap[heap.length-1];heap.pop()
  const {a,b}=edge
  if(a.on&&(b.on||b.root))continue
  let k=a.on?b:a
  if(a.on&&b.root)continue
  k.on=true
  edges.push([a.i,b.root?-1-b.i:b.i])
  a.links++;if(!b.root){b.links++;seen.add(min(a.i,b.i)*250+max(a.i,b.i))}
  for(let q of adj[k.i])if(!q.b.on&&!q.b.root)consider(k,q.b,q.d,q.rank)
 }
 const left=foot.filter(e=>!e.on)
 for(let m of foot)if(m.on){
  for(let {b,d}of adj[m.i]){
   if(b.root||!b.on||d>5.678||m.links>=3||b.links>=3||b.i<=m.i)continue
   const code=m.i*250+b.i
   if(seen.has(code)||abs(m.y-b.y)>3.528||!fit(m,b,min(m.r,b.r)*.827))continue
   m.links++;b.links++;edges.push([m.i,b.i]);seen.add(code)
  }
 }
 return {edges,left}
}
export function spans(a,b,homes,level){
 const p=homes[a],q=b<0?level.pads[-1-b]:homes[b]
 const x=p.x,z=p.z,y=p.y-1.832*p.k,dx=q.x-x,dz=q.z-z
 const r=b<0?q.r*.796:2.18*q.k
 const k=b<0?min(.89,r*.757/hypot(dx,dz)):0,h=b<0?q.y-min(3.89,max(1.8,q.r*.261)):q.y-1.832*q.k
 const target=[q.x-k*dx,h,q.z-k*dz]
 const w=min(2.18*p.k,r)*.827
 const D=hypot(dx,dz)*(1-k)
 return {x,y,z,target,w,dist:D,len:hypot(D,h-y),tilt:-Math.atan2(h-y,D),yaw:Math.atan2(dx,dz)}
}
