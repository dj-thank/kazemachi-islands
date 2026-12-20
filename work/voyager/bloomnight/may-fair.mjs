// The two towns on the old post route still use the same brass shafts.
// One opens a flower lantern. The other carries the harvest over the trees.
import {T,Yard,PI,tau,S,C,grp,draw,mat,glow,rng,repeat,pose} from './primitives.mjs'
const sat=x=>Math.max(0,Math.min(1,x)),ramp=x=>sat(x)**2*(3-2*sat(x))
const cream=0xffedbb,mint=0x71d3b7,indigo=0x183f51,seal=0xd85343,peacock=0x096a72
const amber=0xf29c31,bronze=0x99572e,oak=0x612c28,gold=0xffc456
const pastel=[0xf56491,0xffbb4f,0x85cfa3,0x9da9e3,0x95e5d7,0xf5a66e]
const leaf=[0x277458,0x199174,0x72bf55,0x8ac529,0x239265]
const pol=(r,a,y=0)=>[r*S(a),y,r*C(a)]
const nset=(n,fn)=>Array.from({length:n},(_,i)=>fn(tau*i/n,i))
const guide=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n))
function orbit(b,r,y,a,f){b.in(...pol(r,a,y),a,()=>f(b))}
const shine=()=>mat({metalness:.389,roughness:.397})
function bud(g,pollen){
 const hub=grp(g,0,28.697,-6)
 const cone=new Yard(),seed=new Yard()
 cone.cyl(amber,0,.497,0,1.786,.733,1.471,25)
 cone.ring(gold,1.031,-.184,.147,30)
 cone.cyl(peacock,0,1.193,0,1.748,1.822,.685,24)
 cone.ring(gold,1.784,1.374,.178,36)
 cone.ball(amber,0,2.451,0,1.883,1.593,1.873,18)
 seed.ball(0xffea74,0,2.849,0,1.746,1.364,1.746,21)
 nset(17,(a,i)=>{
   const y=4.761+1.184*S(a*3)
   cone.rod(gold,pol(.71,a,.938),pol(1.604,a,y),.061)
   seed.ball(cream,...pol(1.604,a,y),.216,.299,.213,9)
 })
 draw(hub,cone,shine(),'花市場の蜜壺')
 const light=draw(hub,seed,glow(),'星をまとう蕊')
 const petals=[]
 for(let l=0;l<2;l++){
  const bloom=new Yard(),deco=new Yard()
  const len=l===0?10.941:8.471
  const point=(x,w,off=0)=>{
   const s=S(PI*x)
   return [w*(.37+2.891*s**.77)*(.84+.37*x),len*x,.873*x-1.242*s+.891*w*w*s+.319*S(x*PI*2)+off]
  }
  const colors=l?[0x82bafc,0x689deb,0x5598de,0x5f91ef]:[0x425ea2,0x3f7ddd,0x499fcf,0x4d8eea]
  for(let j=0;j<10;j++){
   const w=j*.2-1
   bloom.sheet(colors[(j>4?9-j:j)%4],16,3,(x,y)=>point(x,w+y*.2))
   if(j%2===0)for(let off of [-.028,.026])bloom.path(0x78c8de,guide(15,t=>point(t,w,off)),.028,16,5)
  }
  for(let s of [-1,1])deco.path(l?0xffd16a:0xffeabc,guide(16,t=>point(t,s)),.068,20,6)
  deco.path(l?0xa5ecff:0x79d5ea,guide(16,t=>point(t,0,-.056)),.062,20,5)
  deco.ball(cream,...point(1,0),.162,.203,.155,9)
  for(let j=1;j<=5;j++)for(let sign of [-1,1]){
    let x=.11*j+.19
    bloom.path(0x7dd4fc,guide(5,t=>point(x+t*.108,sign*t,-.05)),.038,7,5)
  }
  const first=grp(hub)
  draw(first,bloom,mat({metalness:.162,roughness:.334}),'瑠璃の七宝')
  draw(first,deco,glow(),'金の葉脈')
  nset(9,(a,i)=>{
    a+=l*PI/9
    const petal=i?first.clone():first
    hub.add(petal);petal.position.set(...pol(l?1.553:1.756,a,l?1.732:1.299))
    petal.rotation.order='YXZ';petal.rotation.y=a
    petals.push({a,l,petal})
  })
 }
 return (t,v)=>{
  const step=ramp((v-.144)/.856)
  light.material.color.setScalar(.804+.631*step+.062*S(t*3.15))
  hub.rotation.y=.179*step+.036*S(t*.81)
  for(let {a,l,petal} of petals){
    const openness=ramp((v-.063*l+.047*C(3*a)-.103)/.796)
    petal.rotation.x=.119+.149*l+openness*(l?.663:1.291)+.042*openness*S(a*3+t*1.67)
    petal.rotation.z=.021*S(l+a*3+t*1.17)
  }
  pollen(t,step)
 }
}
function petals(g,fruit){
 const b=new Yard(),n=157
 b.sheet(fruit?0xffdd69:0xa0e1ff,5,3,(u,v)=>[.11*S(PI*u)*(v-.5)*2,.224*u-.111,.083*(v-.5)**2+.043*S(u*PI*2)])
 b.rod(cream,[0,-.115,.005],[0,.096,-.009],.011,4)
 const drops=repeat(g,b.mesh(glow()),n)
 drops.name=fruit?'梨の花びら':'花灯りのしずく'
 const seeds=nset(n,(a,j)=>({a,r:3.23+12*((j*.27141)%1),f:j*.61124%1,k:1.39+.51*S(j*8.118)}))
 return (t,v)=>{
  for(let j=0;j<n;j++){
   const q=seeds[j],p=(q.f+t*(.091+.032*C(q.a*6)))%1
   const a=q.a+p*1.48+.12*S(t*.65+p*tau)
   const z=fruit?0:-6,r=q.r+(fruit?8:2)+p*5.44+S(p*PI*3)
   const y=fruit?19.51-11.427*p+v*(2+5*p)+.951*C(a*4):25.043+10*(1-p)+v*4+S(a*3)
   const k=q.k*S(PI*p)**.49*(.332+v*.806)
   pose(drops,j,r*S(a),y,r*C(a)+z,a+t*2,q.a+t*3.6,p*13,k,k,k)
  }
  drops.instanceMatrix.needsUpdate=true
 }
}
// The carriage actually hangs on a rail. The bar stays on the rails as
// the basket banks and oscillates underneath.
function harvest(g,pollen){
 const tower=new Yard(),lit=new Yard(),r=17.627,h=17.63
 for(const y of [h-.131,h+.138])tower.ring(indigo,r,y,.123,114)
 tower.ring(gold,r,h+.313,.066,114)
 lit.ring(0xffe49f,r,h-.389,.059,114)
 nset(80,(a,i)=>orbit(tower,r,h,a,b=>{
  b.box(i%2?amber:bronze,0,0,0,.16,.604,.347)
  if(i%5===0)b.cyl(gold,0,.457,0,.047,.142,.319,7)
 }))
 nset(6,(a,i)=>{
   a+=PI/10
   const p=pol(6.7,a,13.768),q=pol(r,a,h+.372)
   tower.rod(amber,p,q,.182)
   tower.rod(peacock,pol(7.1,a,17.29),pol(r-.171,a,h+.201),.124)
   tower.rod(gold,pol(r-.172,a,h+.347),pol(4.469,a,24.159),.052)
   for(let j=1;j<6;j++){
    const x=7.21+1.53*j
    tower.rod(indigo,pol(x,a,13.977+(x-6.7)*.315),pol(x,a,17.351+(x-7.1)*.047),.081,6)
   }
   lit.ball(0xd4fcee,...pol(r,a,h+.574),.263,.299,.263,9)
 })
 // Belvedere at the foot of the pear. Graded green tile roof.
 for(let q of [7.678,7.891,8.141])tower.ring(gold,q,10.811-(q-7.68)*1.674,.143,53)
 tower.cyl(peacock,0,10.151,0,7.631,8.958,1.563,58)
 tower.ring(indigo,8.914,9.397,.247,47)
 nset(33,(a,j)=>{
   tower.rod(mint,pol(7.687,a,10.913),pol(8.995,a,9.407),.057)
   if(j%3===0){
     tower.cyl(indigo,...pol(7.813,a,4.771),.174,.242,9.522,10)
     tower.cyl(cream,...pol(7.813,a,1.071),.243,.561,2.081,9)
     tower.rod(gold,pol(7.813,a,7.612),pol(8.827,a,9.49),.084,7)
     lit.ball(0xffd662,...pol(8.579,a,8.884),.291,.379,.291,9)
   }
 })
 draw(g,tower,shine(),'天の実 索道')
 const bulbs=draw(g,lit,glow(),'収穫灯')
 const carts=[]
 nset(6,(a,i)=>{
  const frame=grp(g),booth=grp(frame),fixed=new Yard(),w=new Yard(),light=new Yard()
  fixed.box(indigo,0,0,0,1.124,.216,.716)
  for(let s of [-1,1]){
    fixed.cyl(amber,s*.419,-.214,.241,.213,.213,.271,15,0,0,PI/2)
    w.rod(indigo,[s*.419,-.304,0],[s*1.04,-1.964,0],.062)
  }
  const color=[0x0dada0,0xed7b3e,0xda4056,0x3863bb,0x74a446,0xe78732][i]
  w.cyl(color,0,-3.221,0,1.57,1.311,1.48,24)
  w.cyl(cream,0,-3.949,0,1.301,.927,.332,24)
  w.cyl(indigo,0,-4.167,0,.969,.731,.151,21)
  w.cyl(color,0,-1.728,0,1.09,1.731,.529,24)
  w.cyl(gold,0,-1.445,0,.717,1.167,.186,21)
  light.ring(0xffe6aa,1.576,-2.485,.086,24)
  for(let s=0;s<4;s++)w.ring(s===3?gold:cream,1.4+s*.039,-3.715+s*.299,.039,25)
  nset(12,(a,j)=>{
   w.rod(bronze,pol(1.513,a,-2.523),pol(1.293,a,-3.93),.04,5)
   if(j%3===0)w.rod(amber,pol(1.471,a,-1.965),pol(1.471,a,-2.513),.045,7)
   if(j<7){
    const x=j===6?0:1.023*S(j*PI/3),z=j===6?0:1.023*C(j*PI/3),y=j===6?-1.942:-2.321
    w.ball(j%2?0xf8a62b:0xf5d444,x,y,z,.46,.482,.46,10)
    w.rod(leaf[j%5],[x,y+.376,z],[x-.136,y+.614,z],.049)
   }
  })
  light.ball(0xffca71,0,-4.411,0,.19,.326,.19,8)
  draw(frame,fixed,shine());draw(booth,w,mat(),'風かご '+(i+1));draw(booth,light,glow())
  carts.push({frame,booth,a})
 })
 return (t,v,age)=>{
   const strike=age==null?.146+.108*S(t*1.497):v
   const arc=t*.184-.761+(age==null?0:.638*ramp((age-.34)/5.37))
   for(let q of carts){
      const a=q.a+arc
      q.frame.position.set(...pol(r,a,h))
      q.frame.rotation.y=a
      q.booth.rotation.z=.023+.071*S(t*2.817+q.a*3.74)+strike*.118*C(a*2)
      q.booth.rotation.x=-.073-strike*.12
   }
   bulbs.material.color.setScalar(.786+strike*1.061)
   pollen(t,.14+strike*.86)
 }
}


// The houses are double-fronted. Their back street opens onto this parade.
// The two lanes are separate, and each foot is planted through its stance.
function parade(g,fruit,rnd){
 const fowl=new Yard(),foot=new Yard(),flap=new Yard(),coat=new Yard(),shadow=new Yard(),parcel=new Yard()
 const n=42
 const eye=0x113241
 fowl.ball(cream,0,.844,0,.324,.326,.314,9)
 fowl.ball(cream,0,.489,-.018,.249,.294,.231,8)
 coat.cyl(0xfefefe,0,.463,0,.209,.283,.33,9)
 coat.cyl(0xfefefe,0,1.106,0,.176,.251,.151,9)
 fowl.cyl(amber,0,1.034,.031,.316,.337,.041,11)
 fowl.ball(0xfa7e17,0,.807,.302,.109,.045,.083,7)
 for(let s of [-1,1]){
  fowl.ball(eye,.147*s,.879,.281,.031,.049,.031,7)
  fowl.ball(0xf68a72,.2*s,.783,.236,.051,.032,.031,6)
 }
 flap.ball(cream,0,-.141,0,.079,.181,.083,7)
 foot.rod(0xdd7715,[0,.012,-.022],[0,.263,-.025],.044,6)
 foot.ball(0xe57f24,0,.049,.017,.082,.049,.099,7)
 parcel.box(bronze,0,.576,-.288,.36,.294,.13)
 parcel.box(0xffdaad,0,.693,-.356,.371,.12,.042)
 parcel.box(seal,0,.629,-.389,.059,.082,.014)
 shadow.cyl(0x674239,0,0,0,.34,.341,.025,10)
 function make(b,count=n,opt=mat()){
  const m=repeat(g,b.mesh(opt),count);m.name='花と果実の小さな行列';return m
 }
 const body=make(fowl),uniform=make(coat),wings=make(flap,n*2),feet=make(foot,n*2),mail=make(parcel,n/2)
 const shade=make(shadow,n,glow({transparent:true,opacity:.246,depthWrite:false}))
 const pass=nset(n,(a,j)=>{
   uniform.setColorAt(j,new T.Color([0x27588c,0x16946b,0xe8761c,0xd44362,0x9e56ac,0x256887][j%6]))
   const lane=j%2,d=lane?1:-1
   return {a:a+.05*(rnd()-.5),j,d,r:lane?35.51:36.701,k:.878+rnd()*.343}
 })
 return t=>{
  for(let {a,d,r,k,j} of pass){
   const angle=a+d*t*(d===1?.037:.047)+.019*S(t*.797+a*13)
   let [x,_,z]=pol(r,angle),yaw=angle+PI/2*d,phase=t*(d===1?8.1:9.3)+a*7.173
   const y=.104+k*(.016-.026*C(phase*2)),tilt=.061*S(phase),u=.021*C(phase*2)
   pose(body,j,x,y,z,yaw,tilt,u,k)
   pose(uniform,j,x,y,z,yaw,tilt,u,k)
   if(j%2===0)pose(mail,j/2,x,y,z,yaw,tilt,u,k)
   pose(shade,j,x,.047,z,yaw,0,0,k)
   for(let s of [-1,1]){
    const id=j*2+(s===1?1:0)
    function part(m,height,side,long,ang,rot){
     pose(m,id,x+k*(side*C(yaw)+long*S(yaw)),height,z+k*(long*C(yaw)-side*S(yaw)),yaw,ang,rot,k)
    }
    part(wings,y+.611*k,s*.26,.004,s*(.54+.154*C(t*3+a)),-s*S(phase)*.542)
    part(feet,.071+.111*k*Math.max(0,s*S(phase)),s*.093,.157*s*C(phase),0,.071*s*S(phase))
   }
  }
  for(let mesh of [body,uniform,mail,shade,wings,feet])mesh.instanceMatrix.needsUpdate=true
 }
}
function promenade(g,fruit){
 const b=new Yard(),l=new Yard(),rnd=rng(fruit?274433:183953)
 const front=fruit?0x70a07b:0xcd7766
 b.cyl(fruit?0x4c9267:0x995748,0,.014,0,37.778,37.777,.027,112)
 b.cyl(fruit?0x68a558:0xc58968,0,.024,0,33.971,33.97,.027,112)
 // The parade follows a brick-inlaid promenade.
 nset(114,(a,i)=>{
   for(let j=0;j<3;j++){
    const r=34.59+1.215*j
    orbit(b,r,.032,a+PI*(j%2)/114,d=>{
     d.box([0xc7946e,0xe4b88d,0xd69e76,0xd9ad83][(j*11+i)%4],0,0,0,r*tau/114-.023,.036,1.167)
    })
   }
 })
 for(let r of [34.027,35.183,36.384,37.619])b.ring(cream,r,.039,.032,95,5)
 for(let r of fruit?[9.241,14.681,19.747,24.33,27.51]:[22.51,23.1,28.826]){
  b.ring(cream,r,.048,.048,89)
  b.ring(amber,r+.178,.051,.04,89)
 }
 nset(16,(a,i)=>{
   if(!fruit&&[3,4].includes(i))return
   const theta=a+PI/16,col=fruit?[0x17a581,0xffae12,0xe17c1d,0x459f8d][i%4]:pastel[i%6]
   orbit(b,31.863,.033,theta,d=>{
    const top=3.296+.089*S(2.257*i),side=2.264
    d.box(oak,0,.118,0,3.442,.231,2.994)
    d.box(front,0,.526,.721,3.171,.83,1.174)
    d.box(bronze,0,.981,.724,3.34,.151,1.281)
    for(let s of [-1,1]){
      d.cyl(peacock,1.536*s,1.329,-.138,.069,.099,2.86,8)
      d.rod(amber,[1.536*s,1.746,-.138],[1.536*s,side,1.244],.061)
      d.ball(gold,1.536*s,side+.237,-.138,.123,.123,.123,7)
    }
    for(let j=0;j<9;j++){
      let x=(j-4)*.391
      d.box(j%2?cream:col,x,2.752,.109,.393,.166,3.011,0,0,.344)
      d.cyl(j%2?cream:col,x,side,1.541,.197,.197,.097,8,0,0,PI/2)
      d.box(j%2?col:cream,x*.847,.537,1.321,.209,.647,.066)
      let c=fruit?(j%2?0xffcc37:0xf4ba56):pastel[(j+i)%6]
      d.cyl(0xb94f2f,x*.886,1.209,.84,.148,.107,.288,7)
      d.ball(c,x*.886,1.421+.051*S(j*1.744),.84,.162,.178,.173,7)
    }
    d.rod(gold,[-1.83,2.3,1.566],[1.83,2.3,1.566],.047,6)
    d.rod(cream,[-1.791,top,-1.309],[1.791,top,-1.309],.081,6)
    d.cyl(indigo,.275,top+.593,-1.148,.043,.043,1.553,7)
    d.sheet(col,6,2,(u,v)=>[.275+.86*u,top+.976+.478*v-.08*S(u*PI*2),-1.146+.139*S(PI*u)])
   })
   orbit(l,31.863,0,theta,q=>{
    for(let s of [-1,1])q.ball(i%3?0xffc661:0xfa8c94,1.53*s,1.967,1.527,.178,.267,.179,8)
   })
   // Separate garlands are anchored on both sides of the aisles.
   const xx=fruit?26.51:28.62
   if(!fruit&&i===0)return
   orbit(b,xx,.054,theta,q=>{
     q.cyl(oak,0,2.877,0,.074,.097,5.723,7)
     q.cyl(amber,0,5.886,0,.074,.21,.43,8)
   })
   if(!fruit&&[2,15].includes(i))return
   const span=t=>pol(xx-.374*S(PI*t),theta+t*PI/8,5.734-.879*S(PI*t))
   b.path(oak,guide(8,span),.039,11,5)
   for(let j=1;j<9;j++){
    let p=span(j/9)
    l.ball(j%2?cream:col,p[0],p[1]-.133,p[2],.135,.193,.135,6)
   }
 })
 // Two last-mile sorting sheds and a mosaic tracking the post rail.
 if(!fruit){
  for(let j=0;j<42;j++){
    b.box(bronze,14.577+.53*j,.074,0,.16,.066,2.381)
  }
  for(let s of [-1,1]){
    for(let j=0;j<36;j++){
      b.box(0xf3d0a4,17.829+.54*j,.07,1.861*s,.529,.057,.91)
    }
    for(let j=0;j<5;j++){
     let x=24.823+j*1.686
     b.cyl(indigo,x,1.321,s*3.574,.094,.149,2.594,8)
     b.rod(gold,[x,2.544,s*3.574],[x+.936,2.544,s*3.574],.067)
     l.ball(gold,x+.88,2.198,s*3.574,.156,.262,.156,8)
    }
  }
 }
 draw(g,b,mat({roughness:.729}),'屋根つきの花市と石畳')
 const lot=draw(g,l,glow(),'にぎわいの明かり')
 const walkers=parade(g,fruit,rnd)
 return (t,f)=>{lot.material.color.setScalar(.791+.456*f);walkers(t)}
}
export function mayFair(g,town){
 const orchard=town===467
 const light=petals(g,orchard),walk=promenade(g,orchard)
 const event=orchard?harvest(g,light):bud(g,light)
 return (t,night,feature,p)=>{
  walk(t,night);event(t,p,feature)
 }
}