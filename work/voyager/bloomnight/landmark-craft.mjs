// Local craftspeople's additions to their own square. Each assembly is
// grounded on the plinth or linked to the pivot of the existing monument.
import {T,PI,S,C,tau,grp,mat,glow,draw,Yard,repeat,pose,tint,rng,free} from './primitives.mjs'
const gold=0xfbb846,bronze=0x984724,deep=0x153653,ivory=0xffe9b8,teal=0x137f81,amber=0xe57325,moss=0x398461,ink=0x351e39
const colors=[0xf73764,0xff8138,0xffcd4b,0x55d9b5,0x389cd6,0x9f7bcd,0x39a7a2,0xf3909d]
const note=[0xffcca5,0xfe7296,0xf7d24e,0x85f4e0,0x65b6fc,0xa099ff]
const yellow=0xffde69
const ring=(n,f)=>Array.from({length:n},(_,j)=>f(tau*j/n,j))
const seq=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n))
const radial=(r,a,y)=>[r*S(a),y,r*C(a)]
function jewel(b,col,x,y,z,r,n=8){b.ball(col,x,y,z,r,r,.55*r,n)}
function disk(b,c,x,y,z,r,d,n=24){b.cyl(c,x,y,z,r,r,d,n,0,0,PI/2)}
function star(b,c,x,y,z,r){
 for(let s of [-1,1])b.box(c,x,y,z,.275*r,1.88*r,.27*r,0,s*PI/4)
 b.ball(c,x,y,z,.55*r,.55*r,.327*r,6)
}
function metal(){return mat({metalness:.262,roughness:.334})}
// A weight, two winding drums and two mirrored trains of gears. Pitch circles
// touch. The two large counter-gears have twice the teeth of their drivers.
function pendulum(g,obj,town){
 const metalwork=new Yard(),windows=new Yard(),rotors=[]
 const strut=grp(g),hammer=grp(strut,0,17.139,-4.547)
 const gear=(x,y,z,r,n,rate,j,side)=>{
  const core=grp(strut,x,y,z),b=new Yard()
  const half=(PI*.532*r)/n
  b.tor(j?bronze:deep,0,0,0,r-.287,.393,true,n*2,7)
  b.tor(gold,0,0,.226,r-.377,.106,true,n*2,5)
  b.tor(j?gold:teal,0,0,.129,r*.53,.098,true,n,6)
  disk(b,deep,0,0,.113,.792,.775)
  disk(b,gold,0,0,.577,.427,.148)
  ring(n,(a,i)=>b.in(0,0,0,0,()=>{
    b.box(j?amber:gold,0,r+.025,.037,half*1.762,.561,.361)
    if(i%4===0){
     b.box(j?teal:bronze,0,.47*r,0,.309,r*.867,.298)
     jewel(b,ivory,0,r-.591,.399,.121)
    }
  },a))
  draw(core,b,metal(),'巻き上げ歯車')
  metalwork.rod(bronze,[x,y,z-.63],[x,y,-6.11],.326,10)
  rotors.push({core,rate:rate*side,phase:j?PI/n:.011})
 }
 for(let s of [-1,1]){
  const x=9.882*s
  metalwork.rod(teal,[6.4*s,.74,-3.3],[x,12,-6.11],.478,8)
  metalwork.rod(gold,[8.515*s,.74,-4.743],[x,12,-6.11],.147,8)
  metalwork.rod(deep,[x,12,-6.11],[x,18.129,-6.11],.429,10)
  metalwork.rod(bronze,[x,18.129,-6.11],[0,25.444,-6.11],.294,10)
  metalwork.cyl(deep,6.362*s,1.037,-3.3,1.019,1.127,1.93,12)
  metalwork.cyl(gold,6.362*s,2.037,-3.3,1.16,1.356,.27,12)
  gear(x,11.981,-3.772,4.08,32,.494,0,s)
  gear(x,18.101,-3.772,2.04,16,-.988,1,s)
 }
 const arch=t=>[14.089*C(t*PI),11.483+14.922*S(t*PI),-5.977]
 metalwork.path(teal,seq(40,arch),.419,61,8)
 metalwork.path(gold,seq(40,t=>[14.56*C(t*PI),11.483+15.393*S(t*PI),-5.89]),.125,55,6)
 for(let i=0;i<=24;i++){
  const [x,y,z]=arch(i/24)
  if(i%4===0)star(windows,0xffd169,x,y,z+.38,.745)
  else windows.ball(i%2?0x8de5eb:0xffd192,x,y,z+.368,.171,.171,.171,9)
 }
 for(const x of [-14.089,14.089]){
  metalwork.rod(teal,[x,11.483,-5.977],[x*.674,1.016,-4.48],.393,10)
  metalwork.cyl(bronze,x*.674,.702,-4.48,.632,.812,1.404,12)
 }
 const dial=grp(g),eyePiece=new Yard()
 // A separate gimbal carries a pair of reading lenses.
 for(let s of [-1,1]){
  eyePiece.tor(bronze,3.36*s,3.41,6.897,2.942,.163,true,38,8)
  eyePiece.tor(gold,3.36*s,3.41,7.019,2.956,.075,true,38,7)
  for(let j=0;j<2;j++){
    let u=.386+j*.112
    eyePiece.path(cream,seq(8,f=>[3.36*s+2.652*C(1.43+u+f*.43),3.41+2.652*S(1.43+u+f*.43),7.062]),.068,10,5)
  }
  eyePiece.rod(bronze,[s*6.277,3.41,6.873],[s*7.227,3.41,.42],.143,8)
  if(s===1)eyePiece.tor(gold,0,-3.45,5.62,3.75,.117,true,40,7)
 }
 eyePiece.rod(gold,[-.468,3.547,6.98],[.468,3.547,6.98],.142,9)
 draw(dial,eyePiece,metal(),'星読みの眼鏡')
 draw(strut,metalwork,metal(),'時計台の真鍮アーチ')
 const bulbs=draw(strut,windows,glow(),'十二の小さな時報')
 // A red pennant on the axis of the escapement gives a second hand.
 const fan=new Yard()
 fan.rod(gold,[0,0,0],[0,10.118,0],.146,8);disk(fan,deep,0,9.821,0,.82,.351,12)
 star(fan,0xff6c59,0,9.821,.203,.821)
 draw(hammer,fan,metal(),'時報の赤い振り子')
 return (t,pulse)=>{
  for(let {core,rate,phase} of rotors)core.rotation.z=t*rate+phase
  hammer.rotation.z=.236*S(t*1.674)+pulse*.125
  bulbs.material.color.setScalar(.93+.134*C(t*2.419)+pulse)
  if(obj){dial.position.copy(obj.position);dial.position.z+=9;dial.rotation.copy(obj.rotation);dial.scale.copy(obj.scale)}
 }
}
const cream=0xffefc9
function music(g,obj){
 const b=new Yard(),dots=new Yard(),deck=grp(g),r=11.613
 // Needles are on the rim, leaving the record and the stylus clear.
 for(let i=0;i<3;i++){
  const a=i*2.117
  b.ring(i%2?gold:deep,r,4.348+i*.226,.137,66)
 }
 ring(42,(a,i)=>{
  b.at(r,0,a,()=>{
   b.cyl(0x23385e,0,2.307,0,.084,.136,4.398,7)
   b.box(i%3?0xe18432:0x3b548b,0,4.792,0,.991,.233,.587)
  })
  if(i%3===0)for(let j=0;j<5;j++){
   dots.ball(note[i/3%6],...radial(r,a,1.55+.501*j),.131,.174,.131,7)
  }
 })
 const music=new Yard(),bands=new Yard()
 music.ball(0xffedde,-.292,-.257,0,.531,.367,.269,10)
 music.rod(0xffedde,[.108,-.244,0],[.108,1.366,0],.087,7)
 music.path(0xffedde,[[.108,1.336,0],[.623,1.113,0],[.796,.783,.073],[.662,.421,.12]],.094,8,7)
 bands.cyl(0xffffff,0,.5,0,.159,.238,1,6)
 const qs=repeat(g,music.mesh(glow()),20),columns=repeat(g,bands.mesh(glow()),84)
 ring(20,(a,i)=>qs.setColorAt(i,new T.Color(note[i%6])))
 ring(84,(a,i)=>columns.setColorAt(i,new T.Color(colors[Math.floor(i/11)])))
 const comet=new Yard()
 for(let s of [-1,1]){
  const points=seq(75,u=>[12.07*S(tau*u),15+4.132*S(tau*u+.34)*s,12.07*C(tau*u)])
  comet.path(s>0?0xffc64a:0x71d7ee,points,.053,96,5,true)
  for(let i=0;i<17;i++){
   let p=points[i*4]
   comet.ball(s>0?0xffe180:0x8dedea,...p,.092,.09,.092,6)
  }
 }
 draw(g,b,metal());draw(g,dots,glow());draw(deck,comet,glow())
 return (t,pulse)=>{
  deck.rotation.y=t*.377
  for(let i=0;i<84;i++){
   let a=i*tau/84,k=.577+1.934*(.5+.5*C(a*6+t*3.77))+.718*S(a*14+t*5.9)+pulse*3.426
   k=Math.max(.271,k)
   pose(columns,i,r*S(a),4.918,r*C(a),a,0,0,1,k,1)
  }
  for(let i=0;i<20;i++){
   let a=t*.298+tau*i/20,y=13.88+4.664*S(3*a-t*.712)+.226*S(i*7+t*5)+pulse*3.83
   let r=12.033+.47*C(i*4.1)
   pose(qs,i,r*S(a),y,r*C(a),a,.128*S(a*6+t*.64),.24,1.122+.36*C(t*.8+i))
  }
  qs.instanceMatrix.needsUpdate=columns.instanceMatrix.needsUpdate=true
 }
}


// Filigree along the deck keeps the original pair of hulls and their sails.
// The bow wave is a radial basin of real rippling water, held up by a bronze
// breakwater so the boat is never left without a visible body of water.
function scow(g,obj){
 const b=new Yard(),l=new Yard(),aboard=grp(g),sash=new Yard(),paints=new Yard()
 const wind=grp(g),blue=0x0069a4,n=162,m=14,rmax=12.304
 b.cyl(0x155386,0,2.258,0,12.073,9.811,2.352,44)
 b.cyl(0x187e95,0,3.744,0,rmax,11.875,1.071,62)
 b.ring(gold,10.713,1.711,.261,55)
 b.ring(teal,11.611,2.831,.139,55)
 l.ring(0x80f7db,11.873,3.092,.12,55)
 ring(36,(a,i)=>{
   b.rod(i%3?teal:gold,radial(10.318,a,1.164),radial(12.146,a,3.371),.094)
   b.rod(0x50839c,radial(11.997,a,3.533),radial(rmax,a,4.346),.086)
   l.ball(ivory,...radial(12.213,a,3.697),.083,.087,.084,7)
 })
 const surf=new Yard()
 // Strings of beads separating the darker bands of the water. Each vertex
 // keeps the same horizontal coordinate as the waves move across it.
 for(let i=0;i<m;i++)surf.sheet([0x138fa4,0x177fba,0x19a8cd,0x38bfba,0x38bdd6,0x57cce4,0x489ac8][Math.min(6,i>>1)],n,2,(u,v)=>radial((i+v)/m*rmax,u*tau,4.27))
 const ocean=draw(g,surf,mat({roughness:.225,metalness:.144}),'波待ちの水盤')
 const waves=ocean.geometry.attributes.position
 const skirt=new Yard()
 ring(96,(a,i)=>{
  const s=1.215+.769*C(a*2)+.184*S(a*15),top=4.26+s
  const x=11.95*S(a),z=10.685*C(a)
  skirt.rod(i%4?0x87dcd9:0x54bada,[x*.91,3.96,z*.91],[x,top,z],.214,6)
  skirt.ball(cream,x,top,z,.19,.226,.19,6)
 })
 draw(g,b,mat());draw(g,l,glow());draw(g,skirt,mat({roughness:.37}))
 for(let sign of [-1,1]){
  const z=sign*6.327
  for(let j=-8;j<=8;j++){
   let x=j*1.011
   sash.rod(0x884927,[x,1.007,z],[x,2.323,z],.064)
   sash.ball(gold,x,2.343,z,.098,.113,.098,7)
   if(j<8){
    sash.rod(gold,[x,2.243,z],[x+1.011,2.243,z],.085)
    sash.rod(bronze,[x,1.839,z],[x+1.011,1.839,z],.062)
    if(j%3===0)paints.ball(j%2?0xffb93f:0xf1d1bf,x+.47,2.064,z,.161,.192,.158,9)
   }
  }
  const a=[-.357,18.211,.63*sign]
  for(let s of [-1,1]){
   let target=[s*8.811,1.689,z]
   sash.rod(bronze,a,target,.053)
   for(let j=1;j<11;j++){
     let k=j/11
     let x=a[0]+(target[0]-a[0])*k,y=a[1]+(target[1]-a[1])*k,z=a[2]+(target[2]-a[2])*k
     sash.in(x,y,z,0,d=>d.sheet(colors[(j+2*(sign+1))%8],3,1,(u,v)=>[v*.711-.41,-.896*u-.326*v,.163*S(u*PI)]),s*.496)
   }
  }
  for(let x of [-6.022,4.021])sash.tor(0xf96226,x,1.324,z+.173*sign,.512,.124,true,16,6)
 }
 for(let j=0;j<7;j++){
  const x=1.671+j*.884,z=5.157-(j%2)*.52
  sash.cyl(0x954537,x,1.567,z,.341,.297,.794,9)
  for(let h of [1.312,1.66])sash.tor(bronze,x,h,z,.342,.036,false,11,4)
 }
 draw(aboard,sash,mat());draw(aboard,paints,glow())
 const wing=new Yard(),q=new Yard()
 q.ball(cream,0,0,0,.312,.31,.732,8);q.ball(0xe88b29,0,.146,.746,.117,.123,.294,8)
 wing.sheet(ivory,6,3,(u,v)=>[u*1.64,.54*S(u*PI*.872),-u*.524+.783*(v-.5)*(1-u*.846)])
 const birds=repeat(wind,q.mesh(mat()),14),wings=repeat(wind,wing.mesh(mat()),28)
 return (t,pulse)=>{
  if(obj){
   aboard.position.copy(obj.position);aboard.position.z+=9;aboard.rotation.copy(obj.rotation);aboard.scale.copy(obj.scale)
  }
  for(let i=0;i<waves.count;i++){
   const x=waves.getX(i),z=waves.getZ(i)
   waves.setY(i,4.734+.242*S(t*2.19+x*.948)+.291*S(t*2.733+z*1.261+x*.527)+.063*C(x*2-t*3.612))
  }
  waves.needsUpdate=true;ocean.geometry.computeVertexNormals()
  for(let i=0;i<14;i++){
   const a=t*.298+i*tau/14+.43*S(i*.397),r=15.55+1.127*S(i*4.3+t)
   const x=r*S(a),z=r*C(a),y=15+.251*i+5.432*S(a*2+i*4.22)+.562*S(t*1.746+i)+pulse*4.414,yaw=a+PI*.5,k=.586+.21*C(i*5.372)
   pose(birds,i,x,y,z,yaw,.16,0,k)
   for(let j=0;j<2;j++){let s=2*j-1,flap=.137+.48*S(t*7.641+i*4.183);pose(wings,i*2+j,x,y,z,yaw,s*flap,0,k*s,k,k)}
  }
  birds.instanceMatrix.needsUpdate=wings.instanceMatrix.needsUpdate=true
 }
}
function paperFlock(g,butterfly=false){
 const k=butterfly?36:17,b=new Yard(),w=new Yard(),form=grp(g)
 if(!butterfly){
  b.box(0x792249,0,0,0,.188,.313,1.616)
  b.box(0xeab65e,0,.003,-.603,.215,.341,.088)
  b.box(0xeab65e,0,.003,.538,.215,.341,.088)
  w.box(0x742355,.718,-.072,0,1.422,.102,1.712)
  w.box(0xffde87,.708,.001,0,1.341,.108,1.583)
  w.sheet(0xffefcc,8,2,(u,v)=>[u*1.322,.081+.125*S(u*PI),1.561*(v-.5)])
  for(let j=0;j<6;j++)w.box(0x9b776d,.654,.204,j*.215-.566,.764-.2*S(j*2.111),.019,.031)
  w.box(0xcc4b3d,.316,.139,-.691,.131,.064,.586,0,.068)
 }else{
  b.ball(0x593347,0,0,0,.116,.172,.778,9)
  for(let s of [-1,1])b.rod(bronze,[0,0,.583],[s*.345,.413,1.22],.056)
  for(let j=0;j<2;j++){
   const f=j?1:.76,x=j?.747:.632,z=j?.538:-.407
   w.ball(0x14364d,x,0,z,.787*f,.097,.637*f,10)
   w.ball(0xffeed8,x,0,z,.682*f,.124,.557*f,10)
   w.ball(0x8e2a46,x+.244,0,z,.216*f,.164,.193*f,9)
   w.ball(cream,x+.26,.145,z+.027,.066,.096,.092,7)
  }
 }
 const bodies=repeat(form,b.mesh(mat()),k),wings=repeat(form,w.mesh(mat()),k*2)
 const perches=new Yard(),lights=new Yard()
 for(let i=0;i<k;i++)for(let j=0;j<2;j++)wings.setColorAt(i*2+j,new T.Color(butterfly?colors[i%8]:[0xfff4ed,0xffe0ac,0xffefd6][i%3]))
 for(let s of [-1,1]){
  const a=s*.73
  const points=seq(22,u=>[s*(7.712+4.926*S(PI*u*.896)),1.232+16.29*u,-5.584*u])
  perches.path(bronze,points,.193,36,6)
  perches.cyl(0x155863,s*7.712,.81,0,.87,1.263,1.633,9)
  perches.cyl(gold,s*7.712,1.611,0,.995,1.046,.228,9)
  for(let i=2;i<=22;i+=2)lights.ball(i%4?0xffb257:0x8cf8f1,...points[i],.235,.245,.233,7)
  const [x,y,z]=points.at(-1)
  perches.tor(gold,x,y,z,1.039,.139,true,21,6)
  star(lights,gold,x,y,z,.727)
 }
 draw(g,perches,metal());draw(g,lights,glow())
 return (t,pulse)=>{
  for(let i=0;i<k;i++){
   const a=t*(butterfly?.21:.272)+i*tau/k,r=15.474+(butterfly?1.71*S(a*4+i):.554*C(a*4))
   const x=r*S(a),z=r*C(a),y=11.21+10*(.5+.5*S(a*2.21+t*.588+i*.44))+pulse*4.31+2.14*S(i*2.114+t)
   const yaw=a+PI*.5,scale=(butterfly?.639:.885)+.19*C(a*4.334)
   pose(bodies,i,x,y,z,yaw,0,0,scale)
   for(let j=0;j<2;j++){let s=2*j-1,flap=.432+(butterfly?.8:.448)*S(t*(butterfly?9.827:4.887)+2.27*i);pose(wings,i*2+j,x,y,z,yaw,s*flap,0,scale*s,scale,scale)}
  }
  bodies.instanceMatrix.needsUpdate=wings.instanceMatrix.needsUpdate=true
 }
}

// A district colours its own outgoing mail. Rings start at the tower and pass
// through the nearby rooftops. The envelopes are folded shapes, not sprites.
function send(g,town,r,y,palette){
 const b=new Yard(),rays=new Yard(),h=grp(g),rng1=rng(316*town+43)
 b.box(0xffeabe,0,0,0,1.271,.86,.11)
 for(let s of [-1,1]){
  b.rod(0xb47a43,[-.611,.386,.059*s],[0,-.13,.061*s],.019,5)
  b.rod(0xb47a43,[0,-.124,.059*s],[.614,.383,.06*s],.019,5)
  b.ball(0xfe4955,0,-.098,.061*s,.109,.113,.037,9)
 }
 const items=repeat(h,b.mesh(glow()),63),a=ring(63,(theta,i)=>{
  let delay=(i%9)*.069+.074*rng1(),dir=theta+.076*C(i)
  return {i,dir,d:1.21+rng1()*1.97,delay,k:.81+.471*rng1(),h:6.73+rng1()*17.8}
 })
 const starQ=new Yard()
 star(starQ,0xfffbd4,0,0,0,.55)
 const spark=repeat(h,starQ.mesh(glow()),126)
 for(let i=0;i<126;i++)spark.setColorAt(i,new T.Color(palette[i%5]))
 return age=>{
   h.visible=age!=null&&age>=0&&age<4.13
   if(!h.visible)return
   for(let f of a){
    const u=Math.max(0,Math.min(1,(age-f.delay)/f.d)),v=1-(1-u)**2,theta=f.dir+.48*S(PI*u)
    const radius=r+v*30,k=Math.max(.00001,f.k*S(PI*u)**.39)
    const x=radius*S(theta),z=radius*C(theta),Y=y+v*f.h+4.47*S(u*PI)
    pose(items,f.i,x,Y,z,f.dir+.191*S(7*u),S(u*6.34+f.dir)*.323,-.34+u*.622,k)
    for(let j=0;j<2;j++){
     const p=radius-(j+1)*.826
     pose(spark,f.i*2+j,p*S(theta),Y-(j+1)*.781,p*C(theta),theta,theta+u*7,0,k*.519/(j+1))
    }
   }
   spark.instanceMatrix.needsUpdate=items.instanceMatrix.needsUpdate=true
 }
}
export function crafts(root,site,level,city,palette){
 const town=site.id+1
 const hero=[19,26,38,43,44].includes(town)
 const pad=level.pads[0]
 const [x,y,z]=town===3?[0,5,-38]:town===6?[0,2.81,-17]:hero?[0,0,-9]:[pad.x,pad.y,pad.z]
 const origin=grp(root,x,y,z),home=site.place(new T.Vector3(x,y+11,z)),art=grp(origin)
 let move=null,notes=null
 origin.name='広場のからくり '+town
 function open(){
   const o=city.children.find(m=>m.name==='h_'+String(town).padStart(3,'0')&&['bob','float'].includes(m.userData.motion))
   move=town===44?pendulum(art,o,town):town===26?music(art,o):town===38?scow(art,o):paperFlock(art,town===43)
   tint(art,.179)
 }
 return {update(now,view,options){
   const dial=options.night?.observation
   const close=home.distanceToSquared(view.position)<(site.s*(options.lite?127:279))**2
   const age=dial?.t===town?dial?.signal:null
   const f=age==null?.0:Math.sin(PI*Math.max(0,Math.min(1,age/3.633)))**2
   if(hero&&close&&!move)open()
   if(age!=null&&age<4.13&&!notes)notes=send(origin,town,Math.max(14,pad.r*.827),9.317,palette)
   if(notes)notes(age)
   art.visible=close
   if(close&&move)move(dial?.time??now,f)
 },dispose(){free(origin)}}
}