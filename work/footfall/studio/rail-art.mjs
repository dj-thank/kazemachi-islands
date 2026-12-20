import * as T from 'three'
import {Yard,swatch as c,ribbon} from './dockyard.mjs'
import {V,up,clamp,mix,soften,arc} from './airchart.mjs'
import {drop} from './settlements.mjs'
import {service,bridgeSpans,deckRise,footwayWidth} from './railway.mjs'
import {stockFrames} from './rolling-stock.mjs'
import {runner} from './street-life.mjs'
const {sin,cos,floor,ceil,PI:pi,sqrt,hypot,min,max,abs}=Math
const glass=0x125674,steel=0x285066,brass=0xf3a726,ivory=0xfff8e6,red=0xf15c39,pale=0x94bfc0,algae=0x00877a,green=0x00ad9e
const emissive=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false})
// Strip surfaces are sampled in the train's local frame. Draw very few
// cross-sections over the horizon, but keep the actual rail underfoot.
function beside(yard,frames,col,left,h,right,k,start=0,end=frames.length){
 const base=yard.xyz.length/3,C=new T.Color(col)
 for(let i=start;i<end;i++){
  const {center:p,s,side:v,tangent:a}=frames[i]
  const low=typeof h==='function'?h(frames[i]):h,high=typeof k==='function'?k(frames[i]):k
  const normal=V().crossVectors(a,V(v.x*(right-left),high-low,v.z*(right-left))).normalize().negate()
  for(let j=0;j<2;j++){
   const d=s*(j?right:left)
   yard.xyz.push(p.x+v.x*d,p.y+s*(j?high:low),p.z+v.z*d)
   yard.rgb.push(C.r,C.g,C.b);yard.norm.push(normal.x,normal.y,normal.z)
  }
  const t=base+(i-start)*2
  if(i>start)yard.idx.push(t-2,t-1,t,t,t-1,t+1)
 }
}
function viaduct(line,material,near=false){
 const b=new Yard(),n=bridgeSpans(line,near)
 const f=Array.from({length:n+1},(_,i)=>line.frame(i/n))
 if(!near){
  beside(b,f,0x638da2,-3.32,.207,.062,.207)
  beside(b,f,0xe6d8bb,.062,.207,3.32,.207)
  beside(b,f,algae,-3.32,.207,0,-1.26)
  beside(b,f,c.china,0,-1.26,3.32,.207)
  const mid=V(),box=new T.Box3().setFromPoints(f.map(v=>v.center))
  line.bounds=box;line.samples=f
  return b
 }
 const lo=clamp(ceil(8.8*line.a.s/line.length*n),1,n/3|0),hi=n-clamp(ceil(8.8*line.b.s/line.length*n),1,n/3|0)
 const paint=(color,x,y,a,z,rails=false)=>beside(b,f,color,x,y,a,z,rails?lo:0,rails?hi+1:n+1)
 // The pedestrian deck descends flush to the lift sill at both ends.
 const top=f=>deckRise(line,f),gold=f=>top(f)+.008,mark=f=>top(f)+.007
 paint(0xf2e4cc,0,top,footwayWidth,top)
 paint(c.milk,footwayWidth,top,footwayWidth,-.32)
 paint(algae,footwayWidth,-.32,2.52,-.87)
 paint(steel,2.52,-.87,-2.41,-.87)
 paint(green,-2.41,-.87,-3.36,-.32)
 paint(ivory,-3.36,-.32,-3.36,.102)
 paint(0x669aab,-3.36,.056,0,.056)
 paint(steel,0,.056,0,top)
 paint(brass,.18,gold,.301,gold)
 paint(0xffeb93,.325,mark,.392,mark)
 paint(c.milk,2.94,mark,3.01,mark)
 paint(0x20828f,3.01,gold,3.12,gold)
 for(const side of [-1,1]){
  const rail=-1.57+side*.828
  paint(steel,rail-.081,.097,rail-.081,.207)
  paint(0xdcebea,rail-.081,.207,rail+.081,.207)
  paint(steel,rail+.081,.207,rail+.081,.097)
  paint(c.milk,rail+.081,.136,rail+.081,.116)
 }
 for(const x of [0,3.331,-3.27]){
  const top=x<0?.665:1.224
  paint(x<0?ivory:algae,x-.064,top-.118,x-.064,top,true)
  paint(x<0?ivory:algae,x+.064,top,x+.064,top-.118,true)
  paint(x<0?c.slate:brass,x-.064,top,x+.064,top,true)
  if(x>=0)paint(0x91b9bc,x,.54,x,.599,true)
 }
 const stepCount=clamp(ceil(line.length/(2.42*line.wide)),12,582)
 for(let i=1;i<stepCount;i++){
  const t=i/stepCount,F=line.frame(t),{s,pt,yaw,pitch}=F
  const dist=min(t*line.length/line.a.s,(1-t)*line.length/line.b.s)
  if(dist<9.4)continue
  const p=F.center
  b.in(p.x,p.y,p.z,-yaw,()=>{
   b.box(i%4?0x477688:steel,-1.57,.083,0,2.59,.067,.29,0,0,pitch)
   if(!(i%2)){
    for(const x of [0,3.331,-3.27]){
     const top=x<0?.67:1.22
     b.box(x<0?ivory:steel,x,top*.5,0,.084,top,.129)
    }
    b.box(pale,1.768,.166,0,3.027,.014,.031,0,0,pitch)
   }
   if(i%13===6){
    b.box(steel,3.325,1.618,0,.176,3.236,.178)
    b.box(brass,3.324,3.26,0,.343,.084,.32)
    b.box(0xffffc1,3.324,3.464,0,.242,.364,.241)
    b.box(algae,3.325,3.678,0,.373,.11,.39)
    b.box(line.color,3.908,2.818,0,1.157,.618,.059)
    b.box(ivory,3.92,2.83,.039,.331,.317,.029,0,.785)
    b.box(ivory,3.92,2.83,-.039,.331,.317,.029,0,.785)
   }
   if(i%30===15){
    b.box(steel,0,-.83,0,7.56,.45,.42,0,0,pitch)
    for(const x of [-1,1]){
     b.rod(c.china,[0,-4.16,0],[x*3.6,-.83,0],.147,6)
     b.rod(algae,[0,-5.15,0],[x*2.77,-.86,0],.111,6)
    }
    b.cyl(ivory,0,-3.32,0,.415,.672,4.99,9)
    b.cyl(brass,0,-5.65,0,.803,.439,.73,9)
    b.cyl(steel,0,-6.31,0,.448,.091,.722,9)
   }
  },0,0,s)
 }
 const mesh=b.mesh(material,'そらいろ線　'+line.a.site.code+'／'+line.b.site.code)
 mesh.userData.track=f
 return mesh
}
// Low-resolution links remain connected to the real addresses of the upper
// and lower platforms when the buildings are outside the detail radius.
function distantInterchanges(layer,material,graph){
 const b=new Yard(),ranges=[]
 for(const st of graph.stations){
  if(st.id<0)continue
  const first=b.idx.length
  const {x,y,z}=st.gate,{q,site}=st
  b.in(x,y,z,q.a+site.rot,()=>{
   b.cyl(steel,0,-drop-.711,0,9.77,6.24,1.418,12)
   b.cyl(q.palette,0,-drop*.5,0,.69,.488,drop,6)
   b.box(c.china,0,-.517,-3.831,14.82,1.018,17.182)
   b.box(c.milk,0,-.7,-15.24,26.253,1.395,24.229)
   b.box(q.palette,0,-.414,-31.643,5.08,.816,11.64)
   for(const s of [-1,1]){
    b.rod(steel,[0,-drop,0],[s*10,-2.1,-15.4],.256,5)
    for(let i=0;i<4;i++){
     const u=9.72*s,v=-23.4+i*5.2,h=5+((i+st.id+2*s+4)%3)*1.42
     b.box(ivory,u,h*.5-.009,v,4.156,h,4.814)
     b.box(i%2?algae:q.palette,u,h+.121,v,4.375,.31,4.933)
    }
   }
  },0,0,site.s)
  ranges[st.id]=[first,b.idx.length-first]
 }
 const m=b.mesh(material,'遠い駅の橋脚と町並み');layer.add(m)
 const index=m.geometry.index,orig=index.array.slice()
 return (id,hidden)=>{
  const [a,n]=ranges[id]
  if(hidden)index.array.fill(0,a,a+n)
  else index.array.set(orig.subarray(a,a+n),a)
  index.addUpdateRange(a,n);index.needsUpdate=true
 }
}
function locomotive(c0){
 const b=new Yard()
 b.box(ivory,0,1.398,0,2.68,1.976,4.118)
 b.box(c0,0,2.525,0,2.687,.29,4.179)
 b.box(steel,0,.423,0,2.32,.273,3.871)
 b.box(c0,0,.804,0,2.748,.412,4.127)
 b.box(steel,0,.88,0,.798,.212,4.428)
 for(const side of [-1,1]){
  for(const k of [-1,0,1])b.box(glass,side*1.35,1.728,k*1.273,.053,.928,1.106)
  for(const v of [-1,1])b.cyl(steel,side*.828,.42,v*1.175,.214,.214,.181,8,0,pi*.5)
  b.box(glass,0,1.728,side*2.064,2.36,.996,.099)
  b.box(green,0,1.087,side*2.078,2.732,.161,.104)
  for(const a of [-1,1])b.box(side<0?0xffffd2:c.red,a*.855,.82,side*2.087,.366,.168,.092)
 }
 return b.mesh(null).geometry
}

// In the cab the same travellers sit on the rendered cushions. Their
// knees and shoes swing from the knee joint, not from a standing hip.
const benchY=.537,benchH=.144,cushion=benchY+benchH/2
export function passengerCar(material){
 const node=new T.Group(),paint=new Yard(),bright=new Yard()
 node.name='そらいろ線・展望車'
 paint.box(steel,0,-.23,1.582,2.84,.22,7.48)
 paint.box(0xd7874c,0,-.054,1.572,2.794,.108,7.41)
 for(let j=-5;j<=5;j++)paint.box(0xe8ac71,j*.231,.006,1.55,.223,.018,7.28)
 paint.box(0x147982,0,.025,.96,1.096,.024,5.63)
 paint.box(ivory,0,2.592,1.535,2.804,.151,7.625)
 paint.box(green,0,2.736,1.54,2.841,.155,7.81)
 for(const x of [-1,1]){
  paint.box(steel,1.366*x,.403,1.576,.104,.805,7.44)
  paint.box(0xe4eee4,x*1.314,.466,1.579,.043,.68,7.443)
  paint.box(brass,x*1.323,.892,1.584,.163,.071,7.537)
  paint.box(0x156874,x*1.334,2.422,1.562,.174,.25,7.58)
  for(const z of [-2.087,.236,2.744,5.212]){
   paint.box(algae,1.364*x,1.667,z,.159,1.573,.109)
   paint.box(steel,1.32*x,1.629,z,.079,1.524,.134)
  }
  paint.box(0x1f7084,x*1.048,.27,2.965,.507,.542,4.274)
  paint.box(0xd85336,x*1.031,benchY,2.965,.558,benchH,4.283)
  paint.box(0xff8968,x*1.26,.859,2.973,.122,.674,4.277,0,.049*x)
  for(let k=0;k<5;k++){
   paint.box(0xb8382a,x*1.03,.576,1.329+k*.799,.561,.071,.027)
   const z=k*.918+.739
   paint.rod(brass,[.741*x,2.165,z],[.741*x,2.389,z],.021,6)
   paint.tor(ivory,.741*x,2.059,z,.108,.022,true,13,5)
  }
  for(const z of [.85,4.973])paint.rod(brass,[.709*x,.012,z],[.709*x,2.419,z],.037,8)
  paint.rod(brass,[.74*x,2.387,.192],[.74*x,2.387,5.1],.033,8)
  bright.box(0xfdf6b8,.369*x,2.504,1.567,.145,.054,7.055)
 }
 // Wide front windscreen. The hands-off passenger seat stays in the
 // open part of the cabin, away from the driver's console and the doors.
 paint.box(algae,0,.436,-2.102,2.72,.866,.197)
 paint.box(ivory,0,.452,-1.966,2.717,.707,.136)
 paint.box(steel,0,.906,-1.978,2.795,.129,.362)
 paint.box(brass,0,.988,-1.948,2.695,.034,.254)
 paint.box(steel,0,2.403,-2.103,2.783,.224,.155)
 paint.box(ivory,0,2.484,-2.031,2.784,.158,.061)
 for(const side of [-1,1]){
  paint.box(steel,side*1.23,1.627,-2.057,.06,1.422,.093)
  paint.box(brass,side*1.173,1.602,-2.019,.031,1.412,.054)
 }
 paint.box(0x147880,0,.513,-1.762,2.38,.785,.379)
 paint.box(0x17405a,0,.862,-1.647,2.428,.092,.577,0,0,.269)
 const gauges=[]
 for(const x of [-.818,.818]){
  paint.cyl(ivory,x,.962,-1.643,.225,.249,.056,24,0,0,1.012)
  paint.cyl(steel,x,.977,-1.616,.194,.197,.023,24,0,0,1.012)
  for(let i=-3;i<=3;i++){
   const a=i*.548
   bright.box(i>1?0xffcc4a:0xcaebe5,x+.145*sin(a),.993+.12*cos(a),-1.602-.073*cos(a),.026,.038,.027,0,-a,1.014)
  }
  const dial=new Yard()
  dial.box(c.red,0,.077,0,.024,.151,.018)
  dial.ball(brass,0,0,0,.032,.032,.022,8)
  const hand=dial.mesh(emissive,x<0?'速度計':'次の駅まで')
  hand.position.set(x,.999,-1.582)
  hand.rotation.x=1.012-pi/2
  node.add(hand);gauges.push(hand)
 }
 paint.box(glass,0,.932,-1.66,.945,.242,.271,0,0,-.657)
 bright.box(0x43dfdb,0,.966,-1.526,.844,.14,.046,0,0,-.511)
 for(let j=-2;j<=2;j++)bright.box(ivory,j*.168,.864,-1.36,.093,.034,.097,0,0,.28)
 paint.box(green,0,1.247,5.272,2.739,2.506,.127)
 paint.box(glass,0,1.696,5.2,1.973,1.113,.027)
 paint.box(ivory,0,1.241,5.12,.05,2.457,.056)
 const riders=[],k=.912
 const shin=new Yard(),bend=new Yard()
 shin.cyl(c.marine,0,-.107,0,.071,.061,.214,9)
 shin.ball(c.deep,0,-.222,.037,.088,.079,.129,10)
 shin.cyl(c.china,0,-.141,0,.07,.069,.042,9)
 bend.rod(c.marine,[0,0,0],[0,0,.321],.071,9)
 bend.ball(c.marine,0,0,.321,.072,.071,.074,9)
 const shoe=shin.mesh(material).geometry,thigh=bend.mesh(material).geometry
 for(const [x,z,i] of [[-.826,1.737,10],[.826,2.527,2],[.826,4.125,4]]){
  const a=runner(node,i,material)
  a.root.position.set(x,cushion-.323*k-.002,z)
  a.root.rotation.y=x>0?-pi*.5:pi*.5
  a.root.scale.setScalar(k)
  a.root.name='乗客 '+(riders.length+1)
  a.shade.visible=false
  for(const {leg,arm,s} of a.limbs){
   const hip=new T.Mesh(thigh,material)
   hip.position.set(s*.138,.398,0)
   a.root.add(hip)
   leg.geometry=shoe
   leg.position.set(s*.138,.398,.321)
   arm.rotation.z=s*.115
  }
  paint.ball(0xb43c31,Math.sign(x)*.917,cushion-.001,z,.157,.005,.327,16)
  riders.push(a)
 }
 node.add(paint.mesh(material,'寄せ木の展望室'),bright.mesh(emissive,'運転台'))
 const tick=(t,journey)=>{
  // The speed gauge follows the derivative of the train's trapezoid
  // profile. The second needle travels the line from stop to stop.
  const f=journey.stage==='enroute'?journey.age/journey.hop.line.duration:0
  const speed=clamp(min(f,1-f)/.215)
  gauges[0].rotation.z=1.635-3.27*speed
  gauges[1].rotation.z=1.635-3.27*journey.travel
  for(const [i,a] of riders.entries()){
   for(const {leg,arm,s} of a.limbs){
    leg.rotation.x=-.1+sin(2.42*t+i*2.1+s*.72)*.14
    arm.rotation.x=-.545+.045*sin(t*1.38+i)
   }
   a.body.rotation.y=.135*sin(i*2.3+t*.82)
  }
 }
 return {node,tick,riders,gauges}
}
function elevator(material){
 const group=new T.Group(),b=new Yard(),k=new Yard()
 for(const a of [-1,1]){
  for(const d of [-1,1]){
   const x=2.124*a,z=2.023*d
   b.cyl(steel,x,1.47,z,.096,.119,2.94,10)
   b.cyl(brass,x,.335,z,.166,.193,.669,10)
  }
  b.rod(brass,[a*2.112,1.077,-2.022],[a*2.112,1.077,2.022],.056)
  b.rod(brass,[-2.112,1.077,a*2.022],[2.112,1.077,a*2.022],.056)
  b.box(algae,2.12*a,.198,0,.148,.389,4.052)
  b.box(algae,0,.198,2.02*a,4.252,.389,.148)
 }
 b.box(steel,0,2.924,0,4.378,.164,4.207)
 b.box(c.milk,0,2.822,0,4.256,.076,4.09)
 for(let i=0;i<6;i++)k.box(0xfff3a8,0,2.773,i*.669-1.641,3.96,.036,.167)
 group.add(b.mesh(material,'ガラスの乗降機'),k.mesh(emissive,'乗り場の灯火'))
 return group
}
export function railArt(layer,material,graph){
 const group=new T.Group(),near=new Map(),thin=new Yard(),indices=[],hidden=new Map()
 group.name='そらいろ線と空の散歩道';layer.add(group)
 for(const l of graph.lines){
  const b=viaduct(l,material,false),offset=thin.xyz.length/3
  indices.push([thin.idx.length,b.idx.length])
  for(let i=0;i<b.xyz.length;i++){thin.xyz.push(b.xyz[i]);thin.norm.push(b.norm[i]);thin.rgb.push(b.rgb[i])}
  for(let i=0;i<b.idx.length;i++)thin.idx.push(offset+b.idx[i])
 }
 const coarse=thin.mesh(material,'空をめぐる高架橋')
 const all=coarse.geometry.index,save=all.array.slice()
 group.add(coarse)
 const hideTown=distantInterchanges(group,material,graph)
 function mask(key,hide){
  const [a,n]=indices[key]
  if(hide)all.array.fill(0,a,a+n)
  else all.array.set(save.subarray(a,a+n),a)
  all.addUpdateRange(a,n);all.needsUpdate=true
 }
 const trains=[algae,red,c.blue,c.gold].map((color,i)=>{
  const m=new T.InstancedMesh(locomotive(color),material,2*graph.lines.length)
  m.name='各駅停車 '+i;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(m);return m
 })
 const cab=passengerCar(material),lift=elevator(material)
 group.add(cab.node,lift)
 const render=[]
 function tick(t,camera,options){
  const {journey:j,lite}=options,eye=camera.position
  const cabOn=!!(j?.pose?.cab)
  const line=j?.hop?.line
  const next=new Set(),best=[]
  render.length=0
  for(const m of trains)m.count=0
  for(const l of graph.lines){
   const r=l.bounds.distanceToPoint(eye)
   if(r>(lite?288:476)&&l!==line)continue
   const {samples}=l,N=samples.length-1
   let d=Infinity
   if(r<83||l===line){
    for(const f of samples)d=min(d,f.center.distanceToSquared(eye))
    if(d<(lite?47:79)**2||l===line)best.push({l,d:l===line?-1:d})
   }
   if(l===line&&cabOn)continue
   render.push(l)
  }
  best.sort((a,b)=>a.d-b.d)
  for(const {l} of best.slice(0,lite?4:8)){
   next.add(l)
   if(!near.has(l)){
    const mesh=viaduct(l,material,true)
    near.set(l,mesh);group.add(mesh);mask(l.key,true)
   }
  }
  for(const [l,m] of near)if(!next.has(l)){
   if(m.visible)mask(l.key,false)
   m.visible=false
   if(near.size>13){group.remove(m);m.geometry.dispose();near.delete(l)}
  }else if(!m.visible){mask(l.key,true);m.visible=true}
  // Select the same polyline as the visible viaduct before fitting the
  // two coaches. Do not hide the passing train from the adjacent walkway.
  for(const l of render){
   const schedule=service(l,t),train=trains[l.key%4]
   const frames=near.get(l)?.visible?near.get(l).userData.track:l.samples
   stockFrames(l,frames,schedule.t,schedule.reverse,(matrix,car,s)=>{
    const a=matrix.elements
    if((a[12]-eye.x)**2+(a[13]+1.38*s-eye.y)**2+(a[14]-eye.z)**2<(1.27*s)**2)return
    train.setMatrixAt(train.count++,matrix)
   })
  }
  for(const m of trains){m.visible=m.count!==0;m.instanceMatrix.needsUpdate=true}
  cab.node.visible=cabOn
  if(cabOn){
   const {foot,heading,pitch,s}=j.pose
   cab.node.position.copy(foot)
   cab.node.scale.setScalar(s)
   cab.node.rotation.set(pitch,-heading,0,'YXZ')
   cab.tick(t,j)
  }
  lift.visible=!!(j&&j.depth>.012&&j.liftId!=null)
  if(lift.visible){
   const st=graph.stop(j.liftId)
   lift.position.copy(st.gate);lift.position.y+=st.s*(.093-(drop+.028)*j.depth)
   lift.scale.setScalar(st.s);lift.rotation.y=st.site.rot+st.q.a
  }
 }
 return {group,tick,near,cab,hideTown}
}
