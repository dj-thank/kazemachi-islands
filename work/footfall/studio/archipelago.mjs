// Neighbourhoods along the lower circulation of the wind. The paired curved
// backs are built from the same data as the no-fly margins for small craft.
import * as T from 'three'
import {C,S,V,polar,pi,tau,swatch as p,ribbon,Yard,object,rng} from './dockyard.mjs'
const water=0x08d4d0,shell=0xe8f5ff,petal=0xfefeff
const tones=[0x02cfd7,0xfeb927,0xfb4983,0x40ceb0,0x8bdc2b,0xa56bee,0xff8141,0x13bad8]
const tint=[0x43ede2,0xffe452,0xff8fb4,0x74e1be,0xbef153,0xbd91f7,0xffb654,0x43def1]
const position=(radius,y,a)=>V(...polar(radius,y,a))
const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)
const fields=[
 // azimuth, distance, elevation, footprint, family, roll on the map
 [-.252,546,-217,1.06,0,-.48],[.84,565,-206,.975,2,.44],
 [-.485,896,-327,1.3,4,.141],[1.117,897,-301,1.31,7,-.317],
 [1.944,640,-286,1.47,1,.25],[2.604,954,-302,1.39,2,-.44],
 [3.53,675,-186,1.09,4,.22],[4.23,960,-377,1.54,3,-.06],
 [4.935,668,-261,1.42,5,-.41],[.109,1236,-517,1.62,5,.25],
 [1.545,1347,-449,1.74,0,-.265],[3.049,1455,-403,1.82,6,.55],
 [4.474,1544,-382,1.59,0,.24],[5.503,1304,-489,1.63,1,.11]
]
// Hexagonal spacing with lobed edges. Each crown has its own round bay,
// raised viewing deck and pin of a different colour on the longer branches.
export function gardenPlan(){
 const cells=[],guards=[]
 for(const [i,[a,r,h,s,k,twist]] of fields.entries()){
  const origin=position(r,h,a),yaw=a+twist
  const random=rng(9704+i*97),wide=i<2?8:9
  const patches=[]
  for(let col=-wide;col<=wide;col++){
   const x=col*19.5*s,turn=.53*S(col*.47+i*.198)
   const height=h+S(.39*col+i*.54)*s*8
   let reach=1.7+S(col*.89+i*2.917)*1.09+.83*C(col*.677+i*.11)-.66*Math.abs(col/wide)
   if(Math.abs(col)===wide)reach=.32
   for(let j=-2;j<=3;j++){
    const m=j-(Math.abs(col)%2)*.5
    if(Math.abs(m-turn)>reach+.09&&j!==0)continue
    const z=(m*22.42-16*col*col/70+27*turn)*s
    const rel=V(C(yaw)*x+S(yaw)*z,height-origin.y+1.9*m*s,-S(yaw)*x+C(yaw)*z)
    const center=origin.clone().add(rel)
    const size=(8.4+random()*2.45)*s*(Math.abs(col)===wide?.64:1)
    const tone=(k+(random()>.8?i%2?7:1:0))%8
    const key=col===0&&j===0||Math.abs(col)===6&&j===0&&i%3!==1
    const cell={center,size,tone,key,col,j,arch:i}
    cells.push(cell);patches.push(cell)
    if(Math.hypot(center.x,center.z)<1030)guards.push({x:center.x,y:center.y+size*(key?.49:0),z:center.z,r:size*(key?1.98:1.44)+11})
   }
  }
  // Thin connecting isthmuses sit just below the rounded decks.
  for(const v of patches){
   v.edges=patches.filter(q=>q!==v&&(v.col<q.col||v.col===q.col&&v.j<q.j)&&distance(q.center,v.center)<s*27)
  }
 }
 return {cells,guards}
}
function nacre(sheet,multiple=1){
 const b=new Yard()
 b.lathe(shell,[[0,-.55],[.49,-.49],[.87,-.26],[1,-.054],[1,.022],[.89,.105],[.01,.105]],12)
 b.band(0x99d9e8,.994,-.109,.079,.076,12)
 b.cyl(p.milk,0,.13,0,.772,.884,.105,12)
 b.lathe(sheet,[[.751,.159],[.73,.257],[.53,.503*multiple],[.316,.598*multiple],[.01,.639*multiple]],12)
 b.lathe(petal,[[.459,.538*multiple],[.389,.571*multiple]],6,.25,1.62)
 return b
}
export function lowerGardens(root,material){
 const {cells,guards}=gardenPlan()
 // The geometry is shared by colour. Instance transforms preserve parallax
 // overhead, at water level, and when the pilot passes beneath a garden.
 const matrix=new T.Matrix4()
 for(let k=0;k<tones.length;k++){
  const plots=cells.filter(d=>d.tone===k)
  const geo=nacre(tones[k],k%2?.95:1.04).mesh(material).geometry
  const gardens=new T.InstancedMesh(geo,material,plots.length)
  gardens.name='雲庭の珠屋根 '+(k+1)
  plots.forEach(({center,size},i)=>{
   matrix.makeScale(size,size,size).setPosition(center)
   gardens.setMatrixAt(i,matrix)
  })
  root.add(gardens)
 }
 object(root,material,'雲庭の連絡廊と灯台',b=>{
  for(const {center:q,tone:k,edges,key,size} of cells){
   for(const v of edges){
    b.rod(0xc4e2f2,[q.x,q.y-size*.17,q.z],[v.center.x,v.center.y-size*.17,v.center.z],size*.35,5)
   }
   if(!key)continue
   b.in(q.x,q.y,q.z,0,()=>{
    b.lathe(petal,[[.12,.26],[.36,.48],[.28,.86],[.24,1.16],[.42,1.24],[.43,1.38],[.01,1.4]],14)
    b.band(tones[k],.43,1.28,.073,.099,16)
    b.cyl(0x267794,0,1.52,0,.36,.38,.28,12)
    b.cyl(tint[k],0,1.81,0,.067,.53,.37,14)
    b.rod(p.gold,[0,1.94,0],[0,2.2,0],.053,6)
    b.ball(tones[k],0,2.29,0,.114,.114,.114,7)
   },0,0,size)
  }
 })
 return {guards,cells:cells.length}
}
function swirl(b,c,x,y,z,r,width,drift,direction,start,arc=1.21){
 const edge=(s,t,off=0)=>{
  const twist=start+direction*arc*tau*s
  const size=r*(1-s*.943)+(t-.5)*width*Math.sin(pi*(.012+s*.982))**.52
  return [x+C(twist)*size,y+drift*s+off,z+S(twist)*size*.76]
 }
 b.sheet(c,95,1,edge)
 b.sheet(0xf7fcfe,94,1,(s,t)=>edge(s,t*.128+.846,3.9))
}
// A broad, low-contrast cloud deck. It stays far below the accessible sky,
// so the moving viewpoint sees a true depth cue without a fixed horizon decal.
export function cloudTides(root,mat){
 object(root,mat,'雲海の潮目',b=>{
  for(const [x,y,z,r,w,tilt,spin,origin] of [
   [-357,-943,448,654,121,54,1,-.45],[615,-856,44,529,106,72,-1,2.12],
   [-826,-824,-383,473,143,22,-1,2.78],[12,-916,-780,487,131,38,1,1.76],
   [931,-922,1053,689,119,18,-1,-.46],[-1024,-933,1022,446,77,49,1,2.36],
   [108,-1100,1598,689,171,24,-1,-1.8],[1357,-1037,-749,821,160,71,1,2.52],
   [-1461,-1001,48,504,119,60,-1,-.58],[-749,-1030,-1519,798,127,26,1,.38]
  ]){
   swirl(b,spin>0?0x95cce4:0xa5c9ed,x,y,z,r,w,tilt,spin,origin)
   swirl(b,0xc6f3f4,x+r*.32,y+117,z+r*.257,r*.41,w*.53,11,-spin,origin+2.7,.945)
  }
  for(let j=0;j<12;j++){
   const a=tau*j/12+.3
   b.at(1057+165*C(j*3.51),-757+59*S(.89*j),a,()=>{
    const radius=143+69*S(j*2.981)
    b.lathe(0xb4e2ef,[[radius*.855,0],[radius,0]],53)
    b.lathe(0xfafbff,[[radius*.803,1],[radius*.847,1]],53)
    for(let k=0;k<6;k++)b.cyl(k%3?0xa7dbea:0xeefaff,...polar(radius*1.09,0,.176*k+.531),radius*.06,radius*.06,1,10)
   },.013,-.018)
  }
 })
}
