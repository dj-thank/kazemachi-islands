import {T,V,v,S,C,pi,tau,mix,abs,max,min,frac,step,ramp,seg,pulse,swing,wave,group,built,finish,colour,trace,material,unlit,mesh,lamp,halo,rng,mapEach,pile,at,polar,hex,ribbon,stars,line,view,supernova,curve,sat,sqrt} from './rig.mjs'
// The firebird is a flock. Every fleck has a bill, folding wings, its own path,
// and an exact place on one of the large flight feathers.
const saffron=0xff9009,sun=0xffda3e,fire=0xff2604,ember=0xec0401,carmine=0xe40138,
      ivory=0xfffbb4,ice=0x31fffa,lapis=0x1674f3,peony=0xff2072,white=0xffffff
const ref=T.MathUtils
const cnt=[0,0,0,0]
function featherwork(opt){
 const coeff=opt.play?.46:1,gen=rng(586211)
 const anchors=[],col=[],param=[],scatter=[],path=[]
 function dot(p,c,k,scale=1,glow=1,wait=0){
  if(coeff<1&&gen()>coeff)return
  const a=gen()*tau,h=2*gen()-1,r=Math.sqrt(1-h*h)
  const s=gen(),d=.819+1.24*gen()
  const hue=typeof c==='number'?new T.Color(c):c.clone()
  const cloud=(.52+.48*gen())*(k===2?1.14:1)
  anchors.push(p.x,p.y,p.z)
  const gain=glow*(.437+gen()**2*1.173)
  col.push(hue.r*gain,hue.g*gain,hue.b*gain)
  param.push(k,d*scale*(gen()<.71?.977:1.17)/sqrt(coeff),a,wait+.81*s)
  const aim=k===1&&gen()>.26?Math.sign(p.x):S(a)
  scatter.push((aim*94+S(a)*57.38)*cloud,(h*81-23.31)*cloud,(117*C(a)+17.81)*cloud,gen())
  const rr=gen()*tau
  path.push(C(rr)*(32+gen()*47),S(rr)*(28+gen()*54),(gen()-.5)*85)
 }
 // Along a curved skeleton, draw overlapping rows of blade-shaped flight feathers.
 function blade(edge,tail,ctrl,w,pigment,trim,kind,amount,scale=.886,bend=0,weight=1,start=.016){
  const dir=v(tail).sub(v(edge)).normalize()
  let span=V(-dir.z,bend,dir.x).normalize()
  if(abs(dir.y)>.951)span.set(1,.13,0)
  const shape=(t,r)=>v(edge).lerp(v(ctrl),t).lerp(v(ctrl).lerp(v(tail),t),t)
    .addScaledVector(span,w*r*Math.pow(max(.00001,S(pi*t**1.17)),.69)*(.86-.236*r))
  for(let p=0;p<amount;p++){
   const t=gen(),u=gen()>.288?(gen()*2-1):(gen()>.5?1:-1)
   const pt=shape(t,u)
   pt.y+=.381*(gen()-.5)+.213*(1-u*u)
   const j=abs(u)>.948,f=abs(u)<.076
   const rgb=j||f?hex(trim,ivory,t*.249):hex(pigment,trim,ramp(.422,1,t)**2*.71)
   dot(pt,rgb,kind,scale*(j?.784:1.064),(j?1.527:f?1.461:1)*weight,start+.281*t)
  }
  for(let j=0;j<amount*.11;j++)dot(shape(j/(amount*.11),0),trim,kind,scale*.79,1.664*weight,start)
 }
 for(const sign of [-1,1]){
  const h=(x,y,z)=>[sign*x,y,z]
  // Long primaries, strongly separated tips. Their colour runs from carmine at the root to gold.
  for(let j=0;j<11;j++){
   let a=j/10
   const root=h(26-13.7*a,10.31-6.4*a,8.81-7.441*a)
   const tip=h(63.71-34.81*a**1.291+4.37*S(4.718*a),26.3-25.1*a**.93,5.317-32.82*a+.841*S(j))
   const elbow=h(42.11-18.7*a,8.91-13.32*a,10.411-20.14*a)
   blade(root,tip,elbow,2.536-1.147*a,j%4===1?0xff4005:0xff1200,j%2?0xffb316:0xff6509,1,494-11*j,.937,.341,1.18,.223)
  }
  for(let j=0;j<12;j++){
   let a=j/11
   blade(h(19.661-16.35*a,6.143-4.291*a,9.37-4.41*a),h(46.68-36.535*a,10.694-11.471*a,-4.43-15.37*a),h(34.34-27.855*a,5.418-4.911*a,7.36-10.77*a),2.063-.711*a,j%3===0?0xff6b02:0xec1002,j%3===1?0xffca21:0xff7413,1,264-7*j,.813,-.108,1.627,.07)
  }
  for(let j=0;j<14;j++){
   const a=j/13
   blade(h(25.36-22.683*a,8.491-4.663*a,10.813-4.257*a),h(34.41-28.371*a,6.721-5.931*a,-.273-7.83*a),h(26.948-23.39*a,10.711-6.433*a,3.28-6.117*a),1.34, j%2?saffron:fire,sun,1,129,.811,.101,1.749,.12)
  }
  const leading=curve([h(1.918,2.371,5.1),h(12.999,6.174,10.32),h(19,8.561,11.23),h(27.29,9.15,10.77),h(38.914,11.19,10.06),h(52.489,17.813,8.73),h(63.71,26.3,5.317)])
  for(let k=0;k<2400;k++){
   const u=gen(),a=gen()*tau,p=leading.getPoint(u),r=(.193+gen()**2*1.971)*Math.pow(1-u,.68)
   p.x+=.282*S(a);p.y+=r*C(a);p.z+=r*S(a)
   dot(p,k%12?hex(0xff7008,0xffdf57,gen()**2):white,1,.719,1.84,.238*u)
  }
 }
 // Luminous down over the keel, throat and arched neck.
 const keel=curve([[0,-.812,-17.63],[0,-1.227,-9.18],[0,-.015,-3.5],[0,.431,3.926],[0,2.43,9.67],[0,5.213,12.347],[0,7.889,15.231],[0,8.086,17.034]])
 const dims=[.1,3.49,5.036,4.47,2.797,1.951,2.331,.68]
 for(let j=0;j<6084;j++){
  const q=gen(),a=gen()*tau,k=q*7,i=Math.floor(k),r=mix(dims[i],dims[i+1],frac(k))*(.54+.49*gen()**.471)
  const p=keel.getPoint(q),n=keel.getTangent(q),o=V(C(a),n.z*S(a),-n.y*S(a))
  p.addScaledVector(o,r)
  const c=q>.698&&S(a)<-.12?0xffed5c:hex(0xff1805,0xffc01e,(.5+.5*S(4.7*a+k))**2)
  dot(p,c,0,.632,q>.622?1.096:1.27,.019)
 }
 // Hooked beak, dark brows, and long forked crest.
 for(let j=0;j<396;j++){
  const a=gen()*tau,r=gen(),d=(1-r)*1.635*gen()**.357
  dot(V(C(a)*d,8.037+S(a)*d*.608-.83*r*r,16.06+4.681*r),j%3?sun:ivory,0,.523,1.871)
 }
 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   blade([.92*s,9.312,14.37],[(3.916-i*1.78)*s,13.37+i*1.292,6.199-4.446*i],[s*(2.741-i*1.043),10.173-i*.43,9.996-2.762*i],.71,.084*i<.1?fire:saffron,sun,0,193+i*12,.673,-.22,1.7)
  }
  for(let j=0;j<251;j++){
   const u=gen(),p=V(1.87*s+gen()*.22*s,8.61+.71*u+gen()*.221,16.57-4.27*u)
   dot(p,sun,0,.461,1.421)
  }
  // Great plumes flank a longer, winding turquoise streamer.
  for(let i=0;i<4;i++){
   const q=i/3
   blade([s*2.671,-.861,-6.621],[s*(4.76+28.86*q),-16.42+14.224*q,-90.17+43.61*q],[s*(.253+2.875*q),.73-13.31*q,-55.32+29.71*q],2.176+.893*i,i===0?0x0189af:i===1?0xea0229:fire,i===0?ice:i===3?0xff7b07:saffron,2,1174-i*61,1.201,.183,1.22,.317)
  }
 }
 blade([0,-.843,-4.721],[0,-19.84,-108.38],[3.22,6.393,-67],4.83,0xf90509,sun,2,1410,1.284,-.089,1.397,.239)
 return {anchors,col,param,scatter,path}
}
export const flockVS=`
uniform float life,clock,spin,scatterOut,strength;
attribute vec3 perch,hue,vortex;
attribute vec4 bird,start;
varying vec3 c;
varying float f;
void main(){
 vec3 p=perch;
 float h=bird.x,side=sign(p.x);
 float dist=clamp((abs(p.x)-2.54)/59.,0.,1.);
 float rhythm=clock*3.917-1.21*dist;
 float delay=sin(rhythm);
 if(h>.5&&h<1.5){
  float roll=(delay*.281-.061)*pow(dist,.46)+.017*sin(rhythm*2.217);
  float x=(abs(p.x)-3.1)*cos(roll)-p.y*sin(roll);
  p.y=(abs(p.x)-3.1)*sin(roll)+p.y*cos(roll)+2.293*sin(rhythm+1.674)*dist*dist;
  p.x=side*(x+3.1);
  p.z+=3.*dist*sin(rhythm+.47);
 }else if(h>1.5){
  float d=clamp((-perch.z-8.)*.012,0.,1.);
  p.x+=d*(9.212*sin(clock*2.37-d*6.)+2.66*sin(clock*3.47-d*13.-side));
  p.y+=d*(6.1*sin(clock*1.81-d*7.13)+2.161*cos(clock*3.21-d*12.+side));
 }
 float phase=start.w*6.28318;
 float x=life-.337*bird.w;
 float m=smoothstep(.0,.538,x);
 float lit=(.19+.81*smoothstep(.11,.76,life))*(.792+.208*start.w);
 float gather=pow(m,1.23);
 float arc=sin(gather*3.1415926);
 float pulse=sin(rhythm+bird.z)*.5+.5;
 float flutter=sin(17.76*clock+bird.z*1.319+start.w*11.);
 float shunt=(1.-m)*sin(5.2*clock+bird.z);
 vec3 seed=start.xyz;
 float rot=spin*start.w+clock*.427;
 seed.xz=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*seed.xz;
 vec3 base=mix(seed,p,gather);
 base+=vortex*arc;
 base+=.387*vec3(sin(bird.z*7.51+clock*3.2),cos(bird.z*2.881+clock*2.87),cos(phase+clock));
 float go=smoothstep(.0,1.,scatterOut*1.6-bird.w*.391);
 base+=go*(vortex*1.451+start.xyz*.827);
 float size=bird.y*(.463+.288*(1.-m))*(.741+.462*pulse);
 vec3 blip=position;
 blip.y+=abs(blip.x)*flutter*.964;
 blip*=size;
 float ang=bird.z*.216+life*2.+2.7*shunt;
 blip.xz=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*blip.xz;
 vec4 mv=modelViewMatrix*vec4(base+blip,1.);
 gl_Position=projectionMatrix*mv;
 float nearCut=smoothstep(1.74,13.,-mv.z);
 f=lit*nearCut;
 c=mix(mix(hue,vec3(.989,.388,.068),.671*start.w),hue,m)*(.828+.486*flutter)*strength;
 c+=vec3(.161,.019,.001)*pulse*pulse;
 c*=.623+1.631*pow(pulse,4.);
 c+=vec3(.016,.074,.243)*(1.-m)*pulse;
}`
const flockFS=`varying vec3 c;varying float f;void main(){if(f<.01)discard;gl_FragColor=vec4(c,f);}`
export function constellation(parent,{opt}){
 const swarm=featherwork(opt)
 const geo=new T.InstancedBufferGeometry()
 const count=swarm.anchors.length/3
 const raw=[
  0,.074,.329, 0,-.038,-.209, .37,.075,-.09,
  .37,.075,-.09, .794,.117,-.426, .321,.013,.134,
  .37,.075,-.09, .321,.013,.134, 0,.074,.329,
  0,.074,.329, 0,-.038,-.209, 0,.097,-.451,
 ]
 const tri=raw.concat(raw.map((k,i)=>i%3===0?-k:k))
 geo.setAttribute('position',new T.Float32BufferAttribute(tri,3))
 for(const [k,vals,n] of [['perch',swarm.anchors,3],['hue',swarm.col,3],['bird',swarm.param,4],['start',swarm.scatter,4],['vortex',swarm.path,3]])geo.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(vals),n))
 geo.instanceCount=count
 const u={}
 for(const k of ['life','clock','spin','scatterOut','strength'])u[k]={value:0}
 const mat=new T.ShaderMaterial({uniforms:u,vertexShader:flockVS,fragmentShader:flockFS,side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 mat.forceSinglePass=true
 const g=group(parent),m=mesh(g,geo,mat)
 m.frustumCulled=false
 const core=halo(g,[0,4,3],54,0xff450b,.58),face=halo(g,[0,8.465,15.372],19,0xffcb23,.712)
 const eyes=[-1,1].map(s=>{
  const q=group(g,1.893*s,8.013,15.966)
  built(q,b=>{
   b.ball(0x250614,0,0,0,.457,.485,.749,18)
   b.ball(ice,s*.26,.06,.206,.381,.263,.49,15)
  },unlit(white,{vertexColors:true}))
  halo(q,[.531*s,.128,.321],3.118,ice,.836)
  return q
 })
 function tick(t,k,scatter=0,power=1){
  u.life.value=k;u.clock.value=t;u.spin.value=1.3;u.scatterOut.value=scatter;u.strength.value=.279*power
  const flat=ramp(.174,.918,k)*(1-ramp(.042,.526,scatter))
  core.material.opacity=.279*flat;face.material.opacity=.238*flat
  for(const o of eyes)o.scale.setScalar(flat)
 }
 return {g,m,tick,count}
}
