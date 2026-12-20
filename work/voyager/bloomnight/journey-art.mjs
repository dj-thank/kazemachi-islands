// The production rigs are attached to the same 3D street as the vehicles.
// There are no video textures or camera cuts on this walk.
import {bellStage} from './little-band.mjs'
import {airBand} from './carillon.mjs'
import {folioCabinet,gardenDew,musicInlay,bellCoda} from './score-scenery.mjs'
import {batchFolio} from './score-book.mjs'
import {tinyStar,syrup} from './swimmer.mjs'
import {createWhale} from './harbour-whale.mjs'
import {loopOrrery,harbourFestival,abyssGarden} from './tide-art.mjs'
import {createRail} from './skyloop-rail.mjs'
import {createGarden} from '../../bloom/flower.mjs'
import {createBook} from '../../folio/book.mjs'
import {createReef} from '../../reef/reef.mjs'
import {constellation} from '../encore/constellation.mjs'
import {keyConcert} from './key-skater.mjs'
import {maestro} from '../encore/maestro.mjs'
import {lily} from '../encore/cast.mjs'
import {swift} from '../encore/swift.mjs'
import {Yard,draw,grp,tint,halos,T,S,C,PI,abs,pow,min,max,tau,mat,glow,V,board,texture,sparkle,pose,repeat,pool} from './primitives.mjs'
import {wave,hump,clamp,mix,colors} from './route.mjs'
import {deep,brass,ink,verm,cream} from './deck-art.mjs'
function terrace(g,x,y,z,r,c){
 const b=new Yard(),a=new Yard()
 b.cyl(cream,x,y-.173,z,r,r-.16,.346,48)
 b.cyl(c,x,y-.49,z,r-.16,r-1.06,.301,48)
 b.cyl(ink,x,y-1.34,z,r-1.06,r*.32,1.44,48)
 b.cyl(brass,x,y-2.28,z,r*.32,.24,.449,36)
 b.box(ink,x*.54,y-1.11,z,abs(x),.51,2.24)
 b.rod(brass,[x*.14,-.71,z-1.06],[x,y-2.24,z-.76],.099)
 b.rod(brass,[x*.14,-.71,z+1.06],[x,y-2.24,z+.76],.099)
 a.tor(0xffc976,x,y-.287,z,r-.077,.069,false,64)
 draw(g,b);draw(g,a,glow())
}
const index=(n)=>((n%1)+1)%1
export function courier(g){
 const f=swift(g)
 const fly=(t,d)=>[1.82*S(t*1.341)+.36,2.25+.43*C(t*2.131),d+5.06+.75*S(t*1.44)]
 const drop=sparkle(g,136,2.67,24)
 return ({t,d,a,path})=>{
  const n=path.elapse('gate'),u=wave(-1,.4,d)*(1-wave(18,25,d)),e=path.effect('gate',3.5)
  const y=1.5*e*S(clamp(n/3.5)*PI)
  const [x,h,z]=fly(t,clamp(d,0,20))
  f.root.position.set(x,h+y,z);f.root.rotation.set(.088*C(t*2.5),PI-.6*C(t*1.14)+e*n*1.82,.288*S(t*1.52))
  f.root.scale.setScalar(.58*u)
  f.beat(t,.53+.42*e,1,.6+.36*u);drop(t,.66+.23*e)
 }
}
export function railway(g){
 const wagon=createRail(g),rail=wagon.root
 rail.rotation.y=PI/2;rail.position.set(-.61,5.2,18.8);rail.scale.setScalar(.322)
 // Scene camera samples this route directly, including both helices.
 g.userData.followRails=([x,z,y,u,v,w,fov],at,bank)=>{
  const a=wagon.pose(clamp(at/5.1)),view=(x,z,y)=>{
    const p=V(x,y,z).applyQuaternion(a.q).add(a.p)
    return rail.localToWorld(p)
  }
  const from=view(x,z,y),to=view(u,v,w)
  const up=bank?view(0,0,1).sub(view(0,0,0)).normalize().toArray():[0,1,0]
  return [from.toArray(),to.toArray(),fov,up]
 }
 const orrery=loopOrrery(rail)
 const magic=sparkle(g,174,8,17)
 return ({t,d,path})=>{
  const replay=path.elapse('rail')
  const u=replay>=0&&replay<6?clamp(replay/5.1): d<1.9?.008+.383*wave(-5.1,1.9,d):.391+.606*wave(1.9,10.96,d)
  wagon.tick(t,.88,u);magic(t,.65);orrery(t)
 }
}
export function whale(g){
 const m=createWhale(g),a=m.root,festival=harbourFestival(a)
 const halo=halos(g,Array.from({length:12},(_,i)=>[i-5,.26,0,i%2?0x65eaca:0xffcb71,1.7]))
 const motes=sparkle(g,210,10.2,22)
 return ({t,d,path})=>{
  const since=path.elapse('whale'),e=hump(0,.634,2.557,4.33,since)
  const pos=-1.76+1.97*wave(-11,6,d)+1.9*wave(5,21,d)
  // The animal passes broadside. The saddle is rigid even when the tail turns.
  a.position.set(-11.834*pos-.743*S(t*.817),10.2+5.8*wave(4,14,d)+.24*S(t*.777)+.84*e,20.54-.44*S(t*.357))
  a.rotation.set(.035*S(.93*t),PI-.034+.133*S(.67*t),.035*S(.756*t)+.035*e)
  a.scale.setScalar(.702);m.tick(t,.65+.34*e,e);festival(t,e)
  halo.position.copy(a.position);halo.rotation.copy(a.rotation);halo.position.y-=.644;halo.position.z-=2.644
  motes(t,.7)
 }
}
export function grotto(g){
 const reef=createReef(g,{fishCount:660}),r=reef.root
 r.position.set(.68,1.28,-4.85);r.scale.setScalar(.214)
 const garden=abyssGarden(g),dummy=new T.Object3D(),fish=[]
 r.traverse(o=>{if(o.isInstancedMesh&&/shoal/.test(o.name))fish.push(o)})
 const mantas=r.children.filter(o=>o.name==='the constellation manta')
 const jellies=r.children.filter(o=>o.children.some(c=>c.name==='opal bell'))
 const arc=new Yard(),lit=new Yard(),pools=[]
 for(let i=0;i<7;i++){
  const z=1+i*2.82
  for(let side of [-1,1]){
   arc.cyl(0x07516a,side*3.49,1.3,z,.106,.22,2.6,9)
   arc.cyl(brass,side*3.49,1.1,z,.16,.16,.143,10)
   lit.cyl(i%2?0x64fffc:0xb5adff,side*3.49,1.67,z,.099,.141,1.88,9)
  }
  const c=Array.from({length:22},(_,j)=>[3.49*C(j*PI/21),2.478+3.49*S(j*PI/21),z])
  arc.path(0x095c78,c,.13,32,6)
  lit.path(i%2?0x2beeec:0xceabfd,c.map(q=>[q[0]*.978,q[1]*.975,q[2]-.048]),.058,32,6)
  pools.push(pool(g,0,z,12,5,i%2?0x43fcff:0x678ef7,.72))
 }
 draw(g,arc);draw(g,lit,glow())
 const shield=new T.Mesh(new T.SphereGeometry(1,55,28),new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.BackSide,uniforms:{t:{value:0},fade:{value:0}},
 vertexShader:`varying vec3 q;void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 q;uniform float t,fade;void main(){
  float h=sin(q.x*17.+q.y*5.+t*.73+q.z*3.7)+sin(q.y*23.+q.z*13.-t*.4+sin(q.x*14.));
  vec3 c=mix(vec3(.006,.051,.17),vec3(.015,.73,.75),pow(max(0.,q.y),2.));
  c+=vec3(.02,.41,.56)*smoothstep(1.68,2.,h);
  gl_FragColor=vec4(c,.96*fade*(1.-smoothstep(.73,.96,abs(q.z))));}`}))
 shield.renderOrder=-18;shield.scale.set(8.7,4.9,15.93);shield.position.set(0,1.36,9.4);g.add(shield)
 const bubbles=sparkle(g,268,4.15,22),friend=tinyStar(g)
 return ({t,d,u,path,frame})=>{
  const pulse=path.effect('reef',4.2),f=wave(-9,16,d)
  shield.material.uniforms.t.value=t;shield.material.uniforms.fade.value=wave(-9,-2,d)
  reef.tick(t,.73+.25*pulse,clamp(mix(.296,.938,f)+.062*S(2.04*t)))
  // Keep animals above the walking/handrail envelope; absolute animation is seekable.
  for(const m of mantas)m.position.y+=12
  for(const m of jellies){
   const x=.68+m.position.x*.214
   if(abs(x)<4.5)m.position.x=((m.position.x<0?-1:1)*4.5-.68)/.214
  }
  for(const m of fish){
   for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,dummy.matrix);dummy.matrix.decompose(dummy.position,dummy.quaternion,dummy.scale)
    let x=.68+dummy.position.x*.214,y=1.28+dummy.position.y*.214,z=-4.85+dummy.position.z*.214
    if(abs(x)<3.8&&y<3.2)y=3.2
    // At the ribs, shoals pass either through the open aperture or outside it.
    const iz=Math.round((z-1)/2.82)
    if(iz>=0&&iz<7&&abs(z-(1+iz*2.82))<.5){
     const h=y-2.478,radius=Math.hypot(x,h)
     if(h>0&&radius>3.08&&radius<3.91){
      const ease=1-wave(.14,.5,abs(z-(1+iz*2.82)))
      const k=mix(1,(radius<3.49?3.04:3.94)/radius,ease);x*=k;y=2.478+h*k
     }
    }
    dummy.position.x=(x-.68)/.214;dummy.position.y=(y-1.28)/.214
    dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)
   }
   m.instanceMatrix.needsUpdate=true
  }
  garden(t,pulse)
  for(let j=0;j<pools.length;j++)pools[j].material.opacity=.58+.24*S(t*1.56+j*.86)
  bubbles(t,.82+.17*pulse)
  friend(t,d,u,path,frame.data,pulse)
 }
}
export function library(g){
 const m=createBook(g),p=m.root
 batchFolio(p)
 p.rotation.y=PI+.58
 p.position.set(8.24,.57,10.36);p.scale.setScalar(.25)
 terrace(g,8.28,.366,10.36,5.27,0xda4c53)
 folioCabinet(g)
 const beams=sparkle(g,152,7.6,15)
 return ({t,d,path})=>{
  const since=path.elapse('folio')
  const f=since<5?mix(wave(.08,3.1,since),wave(-3,5.64,d),wave(4,5,since)):wave(-3,5.64,d)
  m.tick(t,.82,f);beams(t,f)
 }
}
export function flower(g){
 const flower=createGarden(g),bed=flower.root
 bed.position.set(-9.7,.162,11.62);bed.scale.setScalar(.44)
 terrace(g,-9.7,-.157,11.62,7.21,0x389794)
 const dew=gardenDew(g)
 const b=new Yard()
 for(let j=0;j<32;j++){
  let a=j*tau/32,x=-9.7+6.92*S(a),z=11.62+6.92*C(a)
  b.ball(j%4?0xffaa5d:0xffeed5,x,.19,z,.053,.064,.053,6)
 }
 draw(g,b,glow());const dust=sparkle(g,221,11,17),paint=syrup(bed)
 return ({t,d,path,frame})=>{
  paint(frame.data)
  let n=path.elapse('garden')
  const k=n<5.1?mix(wave(1.18,3.05,n),wave(-3.2,5.88,d),wave(4,5.1,n)):wave(-3.2,5.88,d)
  flower.tick(t,.935,k)
  dew(t,k,n)
  dust(t,.37+.63*k)
 }
}
export function goldwing(g){
 const m=constellation(g,{opt:{play:true}})
 // Cut only the tiny birds flying into the eye, in flock coordinates.
 // The movie camera was in metres. Outlying islands have their own scale.
 m.m.material.vertexShader=m.m.material.vertexShader.replace(
  'smoothstep(1.74,13.,-mv.z)',
  'smoothstep(1.74,13.,-mv.z/max(.00001,length(modelMatrix[0].xyz)))'
 )
 // Alpha compositing preserves the coloured miniature birds in dense feathers;
 // additive overlap used to turn the breast and face into a white rectangle.
 m.m.material.blending=T.NormalBlending
 const shimmer=m.m.clone()
 shimmer.material=m.m.material.clone();shimmer.material.blending=T.AdditiveBlending
 shimmer.frustumCulled=false;m.g.add(shimmer)
 m.g.rotation.y=PI
 m.g.scale.setScalar(.184);m.g.position.set(-.46,5.88,19.45)
 return ({t,d,path})=>{
  const since=path.elapse('bird')
  const rise=since<5?mix(wave(.08,1.82,since),wave(-6.2,2.41,d),wave(4,5,since)):wave(-6.2,2.41,d)
  const apart=wave(12.5,18.34,d)*(since>=3.4?1:0)
  m.tick(t,rise,apart,2.15)
  for(const k of ['life','clock','spin','scatterOut'])shimmer.material.uniforms[k].value=m.m.material.uniforms[k].value
  shimmer.material.uniforms.strength.value=.039
  m.g.position.y=7.15+.31*S(t*1.23)+apart*3
  m.g.rotation.y=PI+.38-.063*S(t*.57)
 }
}
export function musician(g){
 // The stage is on the water side, supported directly by the boardwalk.
 const stand=grp(g,4.924,.43,6.47)
 terrace(g,4.924,.43,6.47,2.22,0xe35a41)
 musicInlay(g,4.924,.43,6.47,2.22)
 const star=lily(stand),gong=bellStage(stand,star)
 for(const {h,bell,j} of star.hands){h.name='Wrist '+j;bell.name='Handbell '+j}
 const coda=bellCoda(stand)
 // Cyclic velocity and a second, smaller rebound on the return stroke.
 const stroke=q=>{const r=index(q),p=x=>Math.exp(-x*x/.045)+.108*Math.exp(-((x-.37)**2)/.063)
   return p(r-1)+p(r)+p(r+1)
 }
 star.root.rotation.y=-2.304;star.root.scale.setScalar(1.795)
 const dust=sparkle(g,166,4.9,12)
 const gleam=halos(stand,[[-.43,.85,0,0xffee8d,2.3],[.61,.92,-.05,0x57f7ff,2.3]])
 return ({t,d,path,frame})=>{
  const u=path.entered('lily')-.036,duet=frame.duet,play=.403+.28*hump(-1.2,.43,1.24,2.87,u)
  const keys=duet?.keys||[u,u-.354,u-.708]
  const pre=[u,u-.354,u-.708].map(x=>hump(-.086,.084,.114,.381,x))
  const pull=i=>duet?mix(pre[i],duet.hands[i],wave(0,.167,duet.at)):pre[i]
  const left=pull(1),right=max(pull(0),pull(2))
  const m=duet?.smile||0,engaged=duet?wave(0,.501,duet.at):0
  star.perform({at:t,bars:t*1.031,play,stroke,look:.38+.29*S(t*1.378),wave:mix(.648*hump(-4,0,1.5,4,d)*wave(2.47,.829,u),.287*m,engaged),smile:m,lean:.131*(left-right),tilt:-.08*(right+left)},
   {bass:.52+.26*S(t*4.27),left:.44+.42*C(t*7.7),right:.53+.43*S(t*6.4)})
  for(const {h,bell,j,s} of star.hands){
   const rise=stroke((t*1.031+.012)/.72+j*.5)*play*s
   const hit=(j?right:left)*s
   h.rotation.z+=rise*.276+hit*.641;bell.rotation.z+=rise*.168+hit*.263
   h.rotation.x-=Math.abs(hit)*.137;bell.rotation.x+=.12*S(t*6.89+2.04*j)+.078*Math.abs(hit)
  }
  const angle=mix(Math.atan2(6.47-d,4.9),.093*S((duet?.at||0)*.672)+.38,engaged)
  star.root.rotation.y=-PI/2-angle
  gleam.material.uniforms.alpha.value=.42+.32*play+.19*(left+right);dust(t,play)
  gong(keys,frame.cam)
  coda(keys,t,m)
 }
}
export function orchestra(g){
 const m=maestro(g),band=airBand(g),answer=keyConcert(g)
 const b=new Yard(),l=new Yard(),dots=[]
 let poolLights=[]
 for(let s of [-1,1]){
  let u=s<0?-4.25:6.04,r=s<0?-4.42:4.881
  b.box(ink,r,-.39,6,s<0?2.6:3.54,.736,14.6);b.box(0x038999,r,.008,6,s<0?2.46:3.455,.054,14.42)
  for(let i=0;i<12;i++){
   let z=i+.5
   l.cyl(colors[(i+8)%10],u,.067,z,.217,.24,.083,14)
   b.tor(brass,u,.087,z,.295,.057,false,18,6)
   dots.push([u,.19,z,colors[(i+3)%10],2.22])
  }
 }
 terrace(g,-5.38,.34,6.43,2.193,0x138e8f)
 musicInlay(g,-5.38,.34,6.43,2.193)
 draw(g,b);draw(g,l,glow());halos(g,dots)
 const size=12*2*18
 const geo=new T.IcosahedronGeometry(.067,0),d=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color:0xfff9de}),size)
 d.frustumCulled=false;g.add(d)
 for(let i=0;i<12;i++){
  for(let j=0;j<36;j++)d.setColorAt(i*36+j,new T.Color(colors[(i+3)%10]).lerp(new T.Color(0xffffec),j%3*.18))
  poolLights.push(pool(g,0,i+.5,8,1.62,colors[i%10],.7,.068))
 }
 m.g.scale.setScalar(1.193)
 return args=>{
  band(args);answer(args)
  const {t,d:z,path}=args
  const pulse=path.effect('keys',5.7)
  for(let i=0;i<12;i++){
   const offset=i+.5-z,k=Math.exp(-.49*offset*offset),v=.47+.4*S(4.4*t-.68*i)
   const h=(1.33+v+3.49*k+pulse*1.56)
   poolLights[i].material.opacity=k*.81+v*.24
   for(let j=0;j<36;j++){
    const a=index(t*.842+j/18+i*.23),x=j<18?-(4.25-1.623*a*a+.112*S(6*a)):6.04+.495*S(PI*a)+.109*S(a*6),z=i+.5+.12*C(9*a+6*i)
    let y=.133+4*h*a*(1-a)
    // The left fountain bows above the conductor's sightline instead of
    // sending bright confetti through the eyes during his close-up.
    if(j<18)y+=2.15*Math.exp(-((z-6.43)**2)/7-((y-1.8)**2)/2.4)
    pose(d,i*36+j,x,y,z,.671*i,.736*j,a,1-a*.33,1.717-a*.76,1)
   }
  }
  d.instanceMatrix.needsUpdate=true
  m.g.position.set(-5.38,.375,6.43)
  m.g.rotation.y=PI*.5+Math.atan2(6.43-z,5.38)
  m.dance(t*.638,.11*S(t*.74),.34*Math.max(0,S(t*4.01)),.29*S(t*2.32))
  const y=m.g.getWorldPosition(V()).y
  m.pin(()=>y,0)
 }
}



