// A coordinate frame shared by the public square, the shops, and the rail interchange.
// +z points out of town. The ticket office is reached on foot from every arrival quay.
import {landing} from './landing.mjs'
import {topic} from './sky-games.mjs'
const {sin,cos,PI:pi,hypot,abs,min,max}=Math
export const boroughs=[
 ['風車の工房','風読みのパン屋','小麦をひいて、明日のパンを仕込むよ。','朝焼けベーカリー'],
 ['星見台','夜の喫茶室','天気のいい夜は屋上から星がよく見えるよ。','星見の庭'],
 ['青果市場','果実のジュース屋','今朝届いた梨で、ジュースを作ったよ。','木もれび果樹園'],
 ['波止場','港のスープ屋','灯台がともったら、船乗りが戻ってくるよ。','潮風食堂'],
 ['花の温室','広場の花屋','お仕事帰りの人に、小さな花束が人気だよ。','あおぞら温室'],
 ['楽器工房','音楽喫茶','駅の前で演奏が始まるよ。最前列で聴いていってね。','駅前音楽祭'],
 ['図書室','古本と珈琲','読み終えた本は、次の駅の本棚に返してもいいよ。','森の古書店'],
 ['車庫','駅のお弁当屋','お昼の列車に間に合うよう、今お弁当を包んでるの。','鉄道公園'],
 ['ガラス工房','小さな照明店','窓辺に飾るガラスを磨いているところだよ。','工芸横丁'],
 ['帆の修理場','港の雑貨店','次の便が来たら、広場の旗を新しくするよ。','帆布市場']
]
export const lines=[0x027a80,0x8466c7,0x29964a,0x3676dc,0xe14a77,0xd45335,0x4e68a1,0x0879a7,0x8259c7,0xf0613b]
export const front=34.5,drop=32
const layout=new Map()
export function square(id){
 if(layout.has(id))return layout.get(id)
 const pad=landing(id),a=id<0?pi/12:pad?.a||0,s=sin(a),c=cos(a)
 const [x,y,z,r]=id===-1?[307*s,-11.74,307*c,0]:pad?[pad.x,0,pad.z,pad.r]:
  id===1?[0,.37,21.9,11.5]:id===2?[0,-1,27,7.46]:id===5?[0,2.5,34.1,7.4]:[0,-3,31,6.72]
 const ox=x+s*r,oz=z+c*r
 const q={id,a,s,c,x:ox,z:oz,y,r,kind:topic(id),palette:lines[topic(id)],trades:boroughs[topic(id)],
  at:(u,v,h=0)=>({x:ox+c*u+s*v,z:oz-s*u+c*v,floor:y+h}),
  uv:(X,Z)=>({u:c*(X-ox)-s*(Z-oz),v:s*(X-ox)+c*(Z-oz)})}
 q.station={...q.at(0,front,.093),yaw:-a,pitch:.035}
 q.avenue={...q.at(0,9),yaw:pi-a,pitch:.041}
 layout.set(id,q)
 return q
}
// Concourses are an extension of the existing landing, not an alternate level.
// Facades, counters, planters and pillars occupy the same footprints in both spaces.
export function onStreet(id,x,z,prior){
 const q=square(id),{u,v}=q.uv(x,z),w=abs(u)
 if(v< -1.62||v>39.04||prior!=null&&abs(prior-q.y)>.65)return null
 if(v<7.14){
  if(w>2.16)return null
 }else{
  if(w>12.79||v>31.032&&w>4.802)return null
  if(v<7.88&&w>2.154&&w<2.749||v<7.376&&w>6.361)return null
  if(w>7.01&&v>8.42&&v<29.87)return null
  if(w>4.1&&v>11.85&&v<16.64)return null
  if(u< -4.61&&v>21.16&&v<25.88)return null
  if((u-6.39)**2+(v-23.459)**2<2.389**2)return null
  if((w-6.081)**2+(v-9.537)**2<.98**2||(w-6.081)**2+(v-28.815)**2<.98**2)return null
  if(w>4.86&&v>31.32)return null
  if((w-4.37)**2+(v-29.72)**2<.36||(w-4.37)**2+(v-8.79)**2<.36)return null
  if((w-3.63)**2+(v-32.49)**2<.24||(w-3.63)**2+(v-37.72)**2<.24)return null
  if(v>37.28&&w<3.31)return null
 }
 return q.y+(w<=2.245&&abs(v-front)<=2.12?.093:v>7.25&&w<5.025?.0255:0)
}
// The pilot's Y is measured at eye height and can be far above town.
// A walker, on the other hand, supplies the height of the previous step.
export function underCanopy(q,x,z){
 const {u,v}=q.uv(x,z)
 return abs(u)<4.788&&v>30.122&&v<39.065||abs(u)<2.56&&abs(v-1.54)<.44
}
export function stationExit(q,x,z){
 const {u,v}=q.uv(x,z)
 if(v<6)return q.at(max(-1.9,min(1.9,u)),3.14)
 return q.at(max(-2.81,min(2.81,u)),29.429,.0255)
}
// Drop beside the buildings. There is no public footway on their roofs.
// The centre lanes remain open all the way along both rows of shops.
export function aboveShops(q,p){
 if(!q||p.y<q.y+3.09)return null
 const {u,v}=q.uv(p.x,p.z)
 if(abs(u)<3.79||abs(u)>13.74||v<7.48||v>30.33)return null
 return q.at(Math.sign(u)*2.77,v,.0255)
}
export function cityLevel(base){
 const id=base.id,q=square(id),within=p=>abs(p.floor-q.y)<.66
 const ground=(x,z,prior)=>{
  const y=onStreet(id,x,z,prior)
  if(y!=null)return y
  return base.ground(x,z,prior)
 }
 const airGround=(x,z,feet)=>{
  const street=onStreet(id,x,z)
  if(street!=null&&feet>=street-.48)return street
  return base.ground(x,z,feet)
 }
 const name=(x,z)=>{
  if(onStreet(id,x,z)==null)return base.name(x,z)
  const {v}=q.uv(x,z)
  return v>29.3?'そらいろ線　駅前広場':v<6?'駅前通り':q.trades[3]
 }
 const interact=p=>{
  if(within(p)){
   const {u,v}=q.uv(p.x,p.z),side=sin(p.yaw+q.a),along=-cos(p.yaw+q.a)
   if(abs(u)<6.7&&v>28.7&&v<=39.4)return {label:'そらいろ線に乗る',metro:'train'}
   if(v>9&&v<19&&abs(u)>1.3&&side*Math.sign(u)>.27)
    return u>0?{label:q.trades[1]+'に寄る',metro:'store'}:{label:q.trades[0]+'を訪ねる',metro:'work'}
   if(v>=19&&v<27.8&&abs(u)>1.18&&side*Math.sign(u)>.22)
    return u>0?{label:q.kind===5?'演奏を聴く':'広場の演奏を聴く',metro:'live'}:{label:'住人に声をかける',metro:'home'}
   if(v>-.63&&v<8.65&&abs(u)<3.6&&along>.32)return {label:'駅と街の案内',metro:'train'}
  }
  return base.interact(p)
 }
 const spawn=k=>{
  if(k==='lookout'&&(id===0||id>=50))return {x:-6.842,z:5.113,yaw:-.905,pitch:-.228}
  if(k==='band')return {...q.at(1.7,23.52,.0255),yaw:pi/2-q.a,pitch:-.142}
  return k==='station'?q.station:k==='street'?q.avenue:base.spawn(k)
 }
 return {...base,q,ground,airGround,name,spawn,interact}
}
export function atSquare(q,p){
 const {u,v}=q.uv(p.x,p.z)
 return v>=28.5&&v<=39.33&&abs(u)<=5.54&&abs(p.floor-q.y)<1.15
}
// Mark an existing path from a visitor's feet to the concourse. A turn on
// a stair is accepted only if the new height can be reached from this side.
export function routeOnFoot(level,start,goal=level.q.station){
 const h0=level.ground(start.x,start.z,start.floor)
 if(h0==null)return null
 const direct=(a,b)=>{
  const dx=b.x-a.x,dz=b.z-a.z,n=max(1,Math.ceil(hypot(dx,dz)/(level.id===1?.064:.17)))
  let h=a.floor
  for(let i=1;i<=n;i++){
   const y=level.ground(a.x+dx*i/n,a.z+dz*i/n,h)
   if(y==null||abs(y-h)>.57)return null
   h=y
  }
  return h
 }
 const sight=(a,b)=>{const h=direct(a,b);return h!=null&&abs(h-b.floor)<.39}
 const origin={...start,floor:h0}
 if(sight(origin,goal))return [origin,goal]
 function search(span){
  const queue=[],best=new Map()
  const add=(p)=>{
   let i=queue.length
   queue.push(p)
   while(i>0){const j=(i-1)>>1;if(queue[j].key<=p.key)break;queue[i]=queue[j];i=j}
   queue[i]=p
  }
  const get=()=>{
   const p=queue[0],tail=queue.pop();let i=0
   if(queue.length){
    while(2*i+1<queue.length){
     let n=2*i+1
     if(n+1<queue.length&&queue[n+1].key<queue[n].key)n++
     if(tail.key<=queue[n].key)break
     queue[i]=queue[n];i=n
    }
    queue[i]=tail
   }
   return p
  }
  const dist=p=>hypot(p.x-goal.x,p.z-goal.z)
  add({...origin,i:0,j:0,g:0,key:0})
  const cap=level.id<0?43000:15500
  let steps=0
  while(queue.length&&steps++<cap){
   const p=get()
   if((dist(p)<span*4||!(steps%53))&&sight(p,goal)){
    const list=[goal];let t=p
    while(t){list.push(t);t=t.parent}
    list.reverse()
    const out=[list[0]]
    for(let i=0;i<list.length-1;){
     let j=min(list.length-1,i+85)
     while(j>i+1&&!sight(list[i],list[j]))j--
     out.push(list[j]);i=j
    }
    return out
   }
   for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,-1],[-1,1]]){
    const i=u+p.i,j=v+p.j,g=p.g+span*(u&&v?1.414:1)
    let key=i*65536+j
    if(level.id!==1&&(best.get(key)??Infinity)<g+.0001)continue
    const n={i,j,g,parent:p,x:start.x+i*span,z:start.z+j*span}
    const h=direct(p,n)
    if(h==null)continue
    if(level.id===1){
     // The lower apron, helix and upper platform share grid cells.
     key=key*256+Math.round(h*4)
     if((best.get(key)??Infinity)<g+.0001)continue
    }
    best.set(key,g)
    n.floor=h;n.key=g+dist(n)*1.1
    add(n)
   }
  }
 }
 return search(.75)||search(.365)||null
}

