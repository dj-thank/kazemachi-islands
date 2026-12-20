// Walkable theatre scenery. Each rigid assembly is batched; repeated moving
// droplets and notes use one instanced draw and the game's deterministic clock.
import {T,Yard,draw,grp,mat,glow,S,C,PI,tau,pose,repeat} from './primitives.mjs'
import {wave,hump,clamp} from './route.mjs'
const ink=0x153e56,gold=0xeac181,cream=0xffebcc,sea=0x187b81
const colours=[0xffbe76,0x7de9df,0xeba7ff]

export function folioCabinet(parent){
 const g=grp(parent,8.28,.382,10.36),b=new Yard(),a=new Yard()
 g.name='星の書架・潮汐の書見台'
 b.cyl(ink,0,.032,0,5.04,5.04,.064,80)
 b.cyl(sea,0,.088,0,4.89,4.94,.048,80)
 for(const r of [4.67,4.91])a.tor(gold,0,.12,0,r,.019,false,80,5)
 // Compass rose is outside the opened page footprint, never through the city.
 for(let i=0;i<24;i++){
  const q=i*tau/24,x=4.78*S(q),z=4.78*C(q)
  b.in(x,.137,z,q,v=>{
   v.box(i%3?gold:cream,0,0,0,.038,.015,i%3?.16:.29)
   if(i%3===0)v.ball(gold,0,.005,.23,.035,.014,.035,6)
  })
 }
 // The inscription is physical gilt tooling on the forward skirt.
 for(let s of [-1,1]){
  b.path(gold,[[s*3.7,-.12,-2.1],[s*4.25,-.12,-1.1],[s*4.4,-.12,0],[s*4.25,-.12,1.1]],.026,28,5)
  for(let j=0;j<5;j++)b.in(s*(4.23-.025*j),-.104,-.8+j*.37,s*.6,v=>v.ball(cream,0,0,0,.055,.025,.13,7))
 }
 draw(g,b,mat());draw(g,a,glow())
}

export function gardenDew(parent){
 const root=grp(parent,-9.7,.185,11.62),b=new Yard(),a=new Yard()
 root.name='ひとしずくの庭・水紋の縁'
 // Small, alternating lotus brackets occupy the edge, leaving the flower clear.
 for(let i=0;i<16;i++){
  const q=i*tau/16,r=6.86
  b.in(r*S(q),0,r*C(q),q,v=>{
   v.cyl(ink,0,.045,0,.12,.18,.09,10)
   for(let s of [-1,0,1])v.sheet(i%2?sea:cream,6,2,(u,w)=>[s*.13*S(PI*u)+(w-.5)*.13*S(PI*u),.06+.28*S(u*PI*.7),.27*u])
   a.ball(colours[i%3],0,.10,.12,.044,.054,.044,8)
  })
 }
 for(const r of [6.72,6.94])b.tor(gold,0,.016,0,r,.014,false,96,5)
 draw(root,b);draw(root,a,glow())
 const drop=grp(root),water=new Yard()
 water.sheet(0xa2fff3,16,16,(u,v)=>{
  const y=u*.58,r=.14*S(PI*u)**.8*(1-.55*u),q=v*tau
  return [r*S(q),y,r*C(q)]
 })
 draw(drop,water,mat({emissive:0x4fd6d0,emissiveIntensity:.65,roughness:.2,metalness:.25}))
 const rings=[]
 for(let i=0;i<3;i++){
  const m=new T.Mesh(new T.RingGeometry(.94,1,64),new T.MeshBasicMaterial({color:colours[i],transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}))
  m.rotation.x=-PI/2;root.add(m);rings.push(m)
 }
 return (t,k,since)=>{
  const q=clamp((since-.12)/1.6),active=since>=0&&since<1.72
  drop.visible=active;drop.position.set(0,5.4-3.5*q*q,0);drop.scale.setScalar((.8+.2*S(q*PI))*(1-wave(.87,1,q)))
  for(let i=0;i<3;i++){
   const age=since-1.68-i*.23,r=clamp(age/2.35)
   rings[i].visible=age>0&&age<2.35
   rings[i].position.y=.05; rings[i].scale.setScalar(.28+6.1*r)
   rings[i].material.opacity=.48*S(PI*r)*(1-r)
  }
  root.userData.dew={growth:k,drop:active,ripple:since>=1.68&&since<4.49}
 }
}

export function musicInlay(parent,x,y,z,r){
 const g=grp(parent,x,y+.009,z),b=new Yard(),a=new Yard()
 g.name='真珠貝の音楽盤'
 b.cyl(ink,0,0,0,r-.075,r-.075,.017,64)
 b.cyl(sea,0,.012,0,r-.20,r-.20,.009,64)
 for(const radius of [r-.16,r-.30])b.tor(gold,0,.024,0,radius,.012,false,64,5)
 for(let i=0;i<24;i++){
  const q=i*tau/24
  b.in(0,.026,0,q,v=>{
   v.path(i%3?gold:cream,[[0,0,.36],[.13,0,r*.55],[0,0,r-.38]],.012,12,4)
  })
  if(i%2===0)a.ball(colours[i%3],(r-.23)*S(q),.027,(r-.23)*C(q),.027,.012,.027,6)
 }
 draw(g,b);draw(g,a,glow())
}

export function bellCoda(stand){
 const root=grp(stand),b=new Yard(),notes=[]
 root.name='三音の帰り道'
 // Five open stave rails arc behind the artist, below her face.
 for(let j=0;j<5;j++)b.path(gold,Array.from({length:33},(_,i)=>{
  const q=(i/32-.5)*1.75
  return [2.02*S(q),.25+j*.105,2.02*C(q)]
 }),.009,40,4)
 draw(root,b)
 const note=new Yard()
 note.ball(cream,-.045,0,0,.095,.066,.026,10)
 note.rod(cream,[.03,0,0],[.03,.34,0],.014,5)
 note.sheet(cream,5,2,(u,v)=>[.03+.16*u,.34-.15*u+.055*v,.015*S(PI*u)])
 const flights=repeat(root,note.mesh(glow()),18)
 for(let i=0;i<18;i++)flights.setColorAt(i,new T.Color(colours[i%3]))
 return (keys,t,smile)=>{
  for(let i=0;i<18;i++){
   const j=i%3,lag=Math.floor(i/3)*.095,age=keys[j]-lag,u=clamp(age/1.75)
   const q=(j-1)*.62+.9*u,scale=hump(0,.13,1.12,1.75,age)*(.7+.25*smile)
   pose(flights,i,(1.3+.8*u)*S(q),.42+1.65*u+.18*S(u*PI),2.05*C(q),PI+.16*S(t+j),.14*S(u*PI),0,scale)
  }
  flights.instanceMatrix.needsUpdate=true
 }
}
