import {T,V,v,u,S,C,pi,tau,abs,min,max,mix,sat,seg,ramp,wave,pulse,frac,step,swing,complex,group,mesh,lock,built,finish,Yard,material,unlit,velvet,brass,lit,cotton,halo,lamp,soft,colour,ink,night,navy,sea,mint,ice,teal,cream,milk,gold,gilt,amber,red,rose,plum,iris,dust,wood,berry,seal,star,disk,wheel,mapEach,tile,brush,rng,curve,lettering,line,view,mshot,setupLook,pointsLight,sparkles,polar,hex,pile,at,ribbon,raw,stars,lantern,moth,outline,arc,trace,lightmap} from './art.mjs'
import {rock,bluestone,iron,black,slate,elm,alabaster,pale,spice,blue,moss,sage,emerald,copper,bronze,clock,peak,together,windowColors,evergreen,lamphouse,roofs,bricks} from './buildings.mjs'
import {observatory} from './observatory.mjs'
import {viaduct,locomotive,express,linePos,turn,railR,railH} from './rail.mjs'
import {neighbours} from './satellites.mjs'
export const irisBlue=0x6745dd,mercury=0x18bde6
export function nightAt(t){return .05+.217*ramp(21,52,t)+.733*ramp(67.72,71.034,t)}
export function sunset(t,area=1){
 const n=nightAt(t),d=1-n*.757
 return {night:n,dusk:d,aurora:.172*n,solar:[.418,.108+.137*n,-.891],cloud:.586,banks:false,cumulus:false,ignite:.26+n*1.041,arrival:.46,nearMist:61*area,farMist:351*area,mist:hex(0xeda89b,0x342e65,n),bay:[11*area,-83*area,-505*area,.436,.304*area],key:[-.41,.721,.481],rim:[.54,.388,-.841],hemi:1.436-.317*n,sun:2.712-.932*n,edge:3.061-.711*n,shadow:64*area,blur:.0019,glow:.224-.041*n,grain:.005,exposure:1.036-.103*n,occl:1.342,vignette:.185}
}
function foundation(g,small){
 const l=new Yard(),d=group(g)
 built(d,b=>{
  // Layers of stone, reservoirs, and fluted brass ribs connect the districts.
  b.cyl(0x393954,0,-7.563,0,60.36,45.227,13,126)
  b.cyl(0x363456,0,-17.434,0,45.494,35.802,6.87,110)
  b.cyl(0x2b2362,0,-25.19,0,32.196,14.71,9.686,108)
  b.cyl(blue,0,-33.913,0,13.034,4.791,11.425,74)
  b.cyl(ink,0,-40.24,0,5.124,.932,8.57,47)
  for(const [r,y,s,c]of [[61.628,-2.48,2.858,moss],[62.139,-1.212,.73,copper],[61.924,-.46,.91,0xe4a06d],[59.114,-4.425,1.75,iron],[58.36,-6.131,1.171,slate],[55.47,-8.33,1.493,0x483064],[51.89,-11.793,.46,gold],[48.326,-14.1,1.985,irisBlue],[46.417,-15.736,1.636,blue],[43.41,-17.76,1.431,teal],[36.61,-20.774,1.181,iron],[29.11,-23.71,1.181,blue],[17.11,-29.74,1.201,copper],[8.111,-36.483,.784,blue],[4.222,-40.13,.592,copper],[1.942,-43.391,.427,amber]]){
   b.cyl(c,0,y,0,r,r,s,154);b.ring(gold,r,y+s*.41,.134,172,5)
   if(r>40)l.ring(y< -9?0xffc85b:mercury,r+.04,y-s*.29,.084,177,5)
  }
  wheel(42,(a,i)=>{
   b.at(60.44,-3.71,a,()=>{
    b.rod(gilt,[0,.25,.697],[0,-7.77,-9.263],.477,8)
    b.rod(iron,[0,.224,.11],[0,-9.006,-9.897],1.056,8)
    b.box(ink,0,.711,1.009,1.51,2.336,1.798)
    b.box(amber,0,.281,1.74,1.17,.828,.811)
   })
   if(i%2===0)b.at(37.119,-20.26,a,()=>{
    b.cyl(blue,0,-.864,0,1.181,.357,7.26,11)
    b.cyl(gilt,0,-5.896,0,.539,.017,3.76,8)
   })
   if(i%3===0)b.path(gilt,[[59.141*S(a),-5,59.141*C(a)],[48*S(a),-15,48*C(a)],[35*S(a),-22.161,35*C(a)],[13.429*S(a),-32.164,13.429*C(a)]],.311,17,6)
  })
  wheel(144,(a,i)=>l.at(61.79,-2.495,a,()=>{l.box(i%7?0xffbe63:0x63e8ff,0,0,0,2.06,1.023,.286)}))
  b.cyl(0xd09166,0,-.287,0,61.27,61.18,.568,148)
  for(const [r,w,h,c]of [[61.377,2.87,.061,0xa36c64],[57.445,2.111,.114,0x87666a],[51.801,1.373,.065,0x734665],[50.21,4.847,.036,0x8fb48b],[43.951,1.153,.074,cream],[42.541,4.02,.037,0x1e9cac],[37.897,.841,.067,cream],[35.057,1.934,.031,0xb0675c],[30.764,2.91,.033,0x946671],[27.513,.621,.022,amber],[23.232,1.488,.016,0x87a378]]){
   b.band(c,r,.002,w,h,194)
   b.ring(c===cream?gilt:alabaster,r,.049,.069,164,5)
  }
  // Clock tower avenues and footbridges across the ring canal.
  wheel(10,(a,i)=>{
   b.at(40.5,0,a,()=>{
    b.box(wood,0,.136,0,3.614,.274,6.541)
    for(let k=0;k<13;k++)b.box(k%2?copper:0xcb8052,0,.284,k*.49-2.91,3.608,.071,.43)
    for(let s of [-1,1]){
     b.box(gilt,s*1.765,1.173,0,.079,.081,6.724)
     for(let j=-3;j<=3;j++)b.box(iron,s*1.771,.616,j*1.07,.111,1.138,.111)
     b.box(wood,0,.136,s*3.674,3.607,.17,1.054,0,0,s*.226)
    }
   })
   b.at(41.12,.046,a,()=>{for(let s of [-1,1])b.box(cream,s*2.24,.011,0,.123,.064,42.16)})
  })
  wheel(92,(a,i)=>b.at(61.329,0,a,()=>{
   b.box(iron,0,.499,0,.142,1.128,.146)
   b.ball(gold,0,1.094,0,.167,.183,.166,7)
  }))
  b.ring(iron,61.329,.506,.057,178,5);b.ring(gilt,61.329,1.063,.071,178,5)
 },{metalness:.167,roughness:.518},'星見の庭の運河と外壁')
 const beacon=finish(l,g,lit(1.898))
 const n=small?121:390
 const coords=mapEach(n,i=>[frac(i*.618)*tau,38.87+3.246*frac(i*.93644),.244+frac(i*.471)*.624])
 const shimmer=pile(g,new T.BoxGeometry(),unlit(0xffda8a),n)
 return (t,u)=>{
  beacon.material.color.setScalar(.319+2.96*u)
  coords.forEach(([a,r,z],j)=>{
   const b=a+t*.012,k=pulse(frac(a*3.721+t*.611)-.53,.269)
   at(shimmer,j,polar(r,.061,b),[z*k,.019,.036],[0,b,0])
  });shimmer.instanceMatrix.needsUpdate=true
 }
}
export function airship(parent,travel=0){
 const root=group(parent),prop=group(root,0,-.619,-2.381)
 const cap=[0x078e9b,0xc23041,0x314fa4,0xde7621,0x5f47a5][travel%5]
 built(root,b=>{
  for(let j=0;j<14;j++){
   b.sheet(j%2===1?alabaster:cap,4,28,(v,u)=>{
    const a=(j+v)*tau/14,r=Math.sqrt(1-(u*2-1)**2)*(1+.031*S(pi*v))
    return [S(a)*r*1.222,C(a)*r*1.103,5.936*(u-.5)]
   })
  }
  for(let s of [-1,1]){
   b.tor(gilt,0,0,1.862*s,.908,.031,true,38)
   b.cyl(cap,0,0,s*2.886,.364,.364,.239,17,0,0,pi/2)
   for(let j of [-1,1])b.rod(copper,[s*.849,-.512,j*1.716],[s*.488,-1.357,j*.771],.033)
  }
  b.box(iron,0,-1.436,0,1.098,.476,2.591);b.box(gilt,0,-1.706,0,1.156,.171,2.669)
  for(let j=0;j<4;j++)b.in(0,0,-2.417,0,()=>b.box(cap,0,.781,0,.076,.768,1.1,0,0,-.338),j*pi/2)
  b.cyl(copper,0,0,-3.116,.109,.109,.451,12,0,0,pi/2)
 },{roughness:.612,metalness:.028})
 built(root,b=>{for(let s of [-1,1])for(let j=0;j<5;j++)b.box(0xffc55a,s*.554,-1.408,j*.428-.856,.061,.263,.318)},lit(2.444))
 prop.position.set(0,0,-3.368)
 built(prop,b=>{wheel(3,a=>b.in(0,0,0,0,()=>b.ball(gold,0,.411,0,.104,.551,.052,9),a))},brass)
 return {root,prop}
}
export function localSky(g,seed=4158,amount=14,scale=1){
 const rand=rng(seed),ships=mapEach(amount,i=>({q:airship(g,i),start:rand()*tau,speed:(.0176+.024*rand())*(i%3===2?-1:1),height:rand()*51-8,r:84+rand()*117,sc:.83+rand()*.734}))
 return t=>{ships.forEach(({q,start,speed,height,r,sc},i)=>{
  const a=start+t*speed
  q.root.scale.setScalar(scale*sc)
  q.root.position.copy(polar(r,height+2.678*S(.152*t+i),a)).multiplyScalar(scale)
  q.root.rotation.set(-.064*S(t+start),a+(speed>0?pi/2:-pi/2),.087*S(t*.617+i),'YXZ')
  q.prop.rotation.z=t*29.133
 })}
}
export function publicGarden(g,slim=false){
 const start=rng(975375),nBlocks=9
 const neighbourhood=mapEach(nBlocks,()=>new Yard()),cones=[],shines=[]
 const b=new Yard()
 // Radial alleys keep sight lines through every row of addresses.
 const blocks=[[24.92,30,5.13,7.783],[33.78,40,5.284,5.061],[47.37,50,5.462,6.684]]
 for(let j=0;j<blocks.length;j++){
  const [r,count,d,h]=blocks[j]
  wheel(count,(a,i)=>{
   if(i%(count/10)===0)return
   if(j===0&&abs(C(2*a))<.192)return
   const w=tau*r/count*(.793+.074*start()),y=0,walls=neighbourhood[Math.floor(start()*nBlocks)]
   const size=h*(.747+start()*.492),k=j*51+i
   together([b,walls],S(a)*r,y,C(a)*r,a,()=>{
    lamphouse([b,walls],{w,h:size,d:d*.912,k,detail:slim?0:1,reverse:1,rand:start})
   })
   for(let side of [-1,1]){
    const p=polar(r+side*d*.496,1.38,a)
    shines.push([...p.toArray(),0xffa349,3.474+start()])
   }
   if(k%3===0)cones.push(polar(r+1,7.15,a))
  })
 }
 for(const [r,n,s]of [[20.316,52,.857],[28.747,64,.718],[37.199,74,.532],[44.31,82,.54],[52.111,84,.641],[58.544,80,1.12]]){
  wheel(n,(a,i)=>{
   if(abs(S(a*5))*.196*r<2.134||(i*7)%13>=10)return
   const p=polar(r+.296*S(i*5.987),.021,a)
   evergreen(b,...p.toArray(),s*(2.198+start()*3.45),i,!slim&&r>57)
  })
 }
 const l=new Yard()
 for(const [r,n]of [[30.213,37],[38.611,48],[42.634,52],[59.884,63]]){
  wheel(n,(a,i)=>{
   const h=n===63?3.447:2.211,p=polar(r,.014,a)
   b.at(r,0,a,()=>{
    b.cyl(iron,0,h*.497,0,.053,.111,h,7)
    b.cyl(gilt,0,h,0,.241,.111,.226,8)
    b.cyl(iron,0,h+.592,0,.072,.321,.224,8)
   })
   l.at(r,h+.318,a,()=>l.cyl(0xffc569,0,0,0,.208,.188,.403,8))
   shines.push([p.x,h+.389,p.z,0xffa43d,3.171])
  })
 }
 finish(b,g,{roughness:.729,metalness:.024},'星降りの横丁と並木')
 const lots=neighbourhood.map(y=>finish(y,g,lit(1.47))),street=finish(l,g,lit(1.728))
 const bokeh=pointsLight(g,shines,2.47,.44)
 const smoke=stars(g,1841,[115,12,110],5611,[0xffcd62,0xff9856,0x39ece8,0xffcc99],.568,.077)
 smoke.position.y=6.81
 // Small commuters and handcarts travel on grade along the avenues.
 const n=slim?196:609
 const folk=mapEach(n,i=>{
  const r=[29.806,30.572,37.942,43.431,51.497,56.871,57.666][i%7]+start()*.441
  const k=start()*tau,step=(1.066+start()*.76)*(i%2?1:-1),s=.812+.399*start()
  return {k,r,step,s}
 })
 const heads=pile(g,new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({roughness:.72}),2*n)
 folk.forEach(({s},i)=>{heads.setColorAt(i*2,raw(roofs[i%13],1.296));heads.setColorAt(i*2+1,raw(bricks[(i+3)%11],1.178))})
 return (t,n,hit=0)=>{
  street.material.color.setScalar(.43+2.537*n)
  lots.forEach((x,i)=>{const q=ramp(67.834+.158*i,68.247+.158*i,t)
   x.material.color.setScalar(.167+(.412+.249*C(i*3.744))*(1-q)+(.177+.988*n)*(i%3?2.045:1.57)*q+1.654*hit)
  })
  bokeh.material.opacity=.067+.59*n+.215*hit;smoke.rotation.y=.016*t;smoke.material.opacity=.27+.59*n
  folk.forEach(({k,r,step,s},i)=>{
   const a=k+t*step/r,x=S(a)*r,z=C(a)*r,bob=Math.abs(S(6.743*t+k))*.081*s
   at(heads,i*2,V(x,.473*s,z),[.271*s,.455*s,.271*s],[.12*S(t*5.364+k),a,0])
   at(heads,i*2+1,V(x,.957*s+bob,z),[.333*s,.337*s,.303*s],[0,a,0])
  })
  heads.instanceMatrix.needsUpdate=true
 }
}
export function starfall(g,opts={}){
 const town=group(g)
 const ground=foundation(town,opts.small),observatoryTick=observatory(town,opts.small)
 const buildings=publicGarden(town,opts.small),rail=viaduct(town,!opts.atlas)
 const jet=locomotive(town,opts.passengers),sky=opts.atlas?()=>{}:localSky(town),outer=opts.atlas?()=>{}:neighbours(town,true)
 const motes=stars(g,3884,[164,75,166],184059,[0xffe6af,0xff9847,0x56c4ff,0xffc468],.722,.164)
 const tick=(t,light=nightAt(t),surge=0)=>{
  ground(t,light);outer(t,light,surge);sky(t);rail(light);observatoryTick(t,light,surge);buildings(t,light,surge)
  jet.align(t,express(t))
  motes.rotation.y=.016*t;motes.position.y=11+.838*S(t*.37)
 }
 return {town,jet,tick}
}
export function train(g){
 const {jet,tick}=starfall(g,{passengers:true,small:true})
 return z=>{
  const {name,t,r}=z,k=swing(r,.492)
  tick(t)
  const front=jet.cars[0].g,car=jet.seat
  const opt=sunset(t)
  let p
  if(name==='track'){
   const v=seg(0,1,r),e=lock(front,[11.998-6.089*k,1.45+3.38*v,2.064+5.171*k])
   const aim=lock(front,[1.192-1.346*r,2.298,.107])
   p=view(e,aim,32.63+4.551*v,9.352-13.433*k,{shadow:13,near:.106,blur:.0034,flash:.937*(1-ramp(.006,.171,r)),solar:[-.882,.167,-.17],night:.043,glow:.174,nearMist:33.1,farMist:204.3})
  }
  if(name==='curve'){
   const u=express(t)
   p=mshot(z,[-60.871,4.42,75.41],[-36.22,11.48,81.217],[u-7,railH+2.776,railR],[u+3.831,railH+2.741,railR-2.61],35.194,39.749,-4.544,2.956,{shadow:34,blur:.0021})
  }
  if(name==='window'){
   const aim=lock(car,[.004,1.873,.671])
   const e=lock(car,[-.671+.996*k,2.157+.06*k,3.967+.163*C(k*pi)])
   p=view(e,aim,25.961-.966*r,-1.648+2.318*k,{shadow:4,blur:.0091,near:.037,glow:.163,nearMist:9.98,farMist:91.14})
  }
  return setupLook(p,opt)
 }
}
export function city(g){
 const {tick,jet}=starfall(g)
 return z=>{
  const {name,t,r}=z,k=swing(r,.42),n=nightAt(t)
  tick(t,n)
  const opt=sunset(t)
  let p
  if(name==='reveal'){
   const theta=-.716+.935*k,d=145.317-31.425*k+4.81*S(pi*r)
   const e=polar(d,12.197+31.529*k,theta)
   p=view(e,[-7.931+8.871*k,15.671-4.43*k,3.916*k],36.374+3.198*k,-6.393+7.423*k,{shadow:72,bright:.237,nearMist:134.12,farMist:486.5,near:.755,solar:[.491,.112,-.824],exposure:1.081})
  }else if(name==='rooftops'){
   const a=-.607+.546*k,e=polar(60.1-5.238*r,14.174-.537*S(t*3.611)+.617*k,a)
   p=view(e,polar(32.163-2.113*k,4.397+4.611*k,a+.331),34.563+1.379*r,4.871-9.62*k,{shadow:27.415,blur:.004,nearMist:52,farMist:201})
  }else if(name==='nightfall'){
   const a=.488-.319*k,e=polar(131+31.171*k,18.571+27.931*k,a)
   p=view(e,[.011,11.98,0],36.832-4.326*k,2.149-3.671*k,{solar:[-.509,.174-.31*k,-.944],shadow:91,nearMist:149,farMist:527,aurora:.216*k,bright:.143*(1-k),near:.718,exposure:1.033})
  }else if(name==='aperture'){
   const a=1.366-1.304*k,e=polar(36.123+18.232*r,64.73-21.293*k,a)
   p=view(e,[0,26.364+3.646*k,0],41.637+5.737*r,12.453-18.289*k,{shadow:41,nearMist:57,farMist:237,bright:.026})
  }else if(name==='vertigo'){
   const a=-1.12+1.921*k,eye=polar(44.86-19.832*k,33.681+48.747*k,a)
   p=view(eye,polar(34.779,19.773-17.22*k,a+.809*(1-k)+.03),44.3+6.191*S(pi*k)-8.873*k,7.71+173.544*k,{shadow:48,bright:.124,rush:.556*S(pi*r),blur:.002})
  }else p=mshot(z,[0,57,119],[-32,12,94],[0,18,0],[0,11,0],42,43)
  return setupLook(p,opt)
 }
}

