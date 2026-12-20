import {T,Yard,V,v,u,pi,tau,S,C,mix,ramp,sat,step,pulse,group,mesh,built,finish,colour,polar,curve,at,pile,rng,hex,complex,line,trace,unlit,halo,lightmap} from './rig.mjs'
const {white,cream,crimson,brass,gold,lemon,aqua,sea}=colour
const ember=0xef4224,lacquer=0xa51f24,sun=0xffb424,ink=0x052940,jade=0x006a72,silk=0xfff1c8
function leaf(b,coords,width,kink,cols,rim=.009){
 function f(x,y,z=0){
  const a=coords(x),w=width(x)
  return [a[0],a[1]+(1-Math.abs(y))*kink*w+z,a[2]+w*y]
 }
 b.sheet(cols[0],14,4,(x,y)=>f(x,y-1));b.sheet(cols[1],14,4,(x,y)=>f(x,y))
 if(cols[2]){
  b.sheet(cols[2],15,1,(x,y)=>f(x,y*.122+(.69-.28*x),.0021))
  for(const j of [-1,1])b.path(cols[2],Array.from({length:12},(_,i)=>f(i/11,j,.001)),rim,15,5)
 }
 b.path(gold,Array.from({length:12},(_,i)=>f(i/11,0,.0042)),.0053,14,5)
}
const sleek={metalness:.323,roughness:.345}
function featherRig(r,s){
 const joint=group(r,s*.174,.064,.036)
 const z=group(joint);z.scale.x=s
 const f=group(z,.552,.061,-.167)
 built(z,b=>{
  leaf(b,t=>[t*.647,.083*S(t*2.28)+.013,-.16*t],t=>.304-.083*t,.24,[lacquer,ember,lemon])
  b.ball(0xc52618,.204,.089,.069,.27,.081,.218,22)
  for(const [i,c]of [ink,brass,lemon,jade,lemon].entries())b.cyl(c,.269,.158+i*.008,.071,.105-i*.019,.105-i*.019,.019,17)
  for(let i=0;i<7;i++){
   const p=i*tau/7
   b.ball(sun,.266+.121*C(p),.157,.069+.121*S(p),.013,.013,.013,9)
  }
 },sleek)
 built(f,b=>{
  for(let j=5;j>=0;j--){
   const extent=.975-j*.059
   const a=j*.159+.023,z=.204-.0841*j
   const fn=x=>[x*extent*C(a)-.046,x*.103+.074*x*x-.017*j,.011+z-.561*x*S(a)+.086*S(pi*x)]
   const width=x=>.093*(.89+.41*S(pi*x))*(1-x**3.47)+.001
   leaf(b,fn,width,.261,j===0?[crimson,ember,lemon]:j===1?[0xfad689,silk,gold]:j===5?[jade,0x189a91,lemon]:j===2?[lacquer,ember,gold]:[0xd53b29,j%2?ember:crimson,gold],.00585)
   function motif(t,s){
    const pt=fn(t),w=width(t)
    return [pt[0],pt[1]+w*.261*(1-Math.abs(s))+.004,pt[2]+w*s]
   }
   b.sheet(j%2?gold:cream,6,2,(x,y)=>motif(.64+.106*(1-Math.abs(y*2-1))+.048*x,(y*2-1)*.953))
  }
 },sleek)
 return {joint,f}
}
function streamer(g,s){
 return trace(g,41,(x,t,fold,dynamics)=>{
  const a=x*x,delay=t*6.31-x*6.51
  const tip=V(s*(.092+x*.463+S(delay*.68)*.119*a),-.052-.212*x+S(delay)*.126*x,-.319-x*(1.321+.263*dynamics))
  let width=(.066-.036*x)*(.076+.924*fold)*(1-ramp(.961,1,x))
  return [tip.clone().add(V(-width*S(delay),width*C(delay),0)),tip.clone().add(V(width*S(delay),-width*C(delay),0))]
 },new T.MeshStandardMaterial({side:T.DoubleSide,color:s<0?0xf04425:0xf6a110,roughness:.54,metalness:.21}))
}
export function swift(parent){
 const root=group(parent),body=group(root),head=group(body,0,.16,.285)
 const feathers=[featherRig(body,-1),featherRig(body,1)]
 const pennons=[streamer(body,-1),streamer(body,1)]
 built(body,b=>{
  b.ball(ember,0,.001,-.054,.252,.232,.521,36)
  b.ball(silk,0,-.073,.01,.232,.191,.413,34)
  b.ball(lacquer,0,.046,-.079,.245,.207,.431,34)
  b.ball(0xe94028,0,.09,-.136,.212,.187,.412,32)
  for(const s of [-1,1]){
   b.in(0,0,0,0,()=>{
    const p=t=>[s*(.026+.452*t+.115*S(pi*t)),.018+.052*t+.109*t*t,-.361-.701*t]
    const f=(t,h,d=0)=>{const [x,y,z]=p(t);return [x+s*h*(.143-.142*t),y+d,z-.011*h]}
    b.sheet(s===1?ember:crimson,18,3,(x,y)=>f(x,y*2-1))
    for(const i of [-1,1])b.path(gold,Array.from({length:13},(_,k)=>f(k/12,i)),.0064,16,6)
    b.sheet(lemon,8,2,(x,y)=>f(.317+.19*y+.065*x,y*2-1,.004))
   })
   b.in(.2*s,.057,-.153,s*.24,()=>{
    for(let j=0;j<3;j++)b.ball(j===1?gold:silk,s*.017,-.03*j,-.064*j,.033,.017,.113,14)
   },s*.47)
  }
  b.cyl(0xf4b642,0,.061,.306,.239,.242,.05,32,0,0,.293)
  b.cyl(jade,0,.078,.286,.246,.237,.048,32,0,0,.279)
 },sleek)
 const eyes=[]
 built(head,b=>{
  b.ball(ember,0,0,0,.239,.217,.266,38)
  b.ball(0xfff1d3,0,-.044,.079,.224,.175,.229,36)
  b.ball(0xf03024,0,.103,-.022,.233,.151,.248,39)
  b.cyl(0xae4e19,0,-.024,.314,.005,.096,.192,8,0,0,pi*.5)
  b.cyl(sun,0,-.008,.32,.003,.097,.211,8,0,0,pi*.5)
  for(const s of [-1,1]){
   b.in(.038*s,.183,-.031,-.312*s,()=>{
    b.path(lacquer,[[0,0,0],[0,.017,-.099],[s*.023,.097,-.192],[s*.031,.138,-.311]],.028,14,8)
    b.ball(gold,.031*s,.142,-.311,.037,.037,.055,20)
   })
   b.ball(0xfc906a,s*.2,-.048,.167,.033,.024,.063,26)
  }
  b.in(0,.169,.192,0,()=>b.box(lemon,0,0,0,.069,.071,.011,0,pi*.25,-.39))
 },{metalness:.121,roughness:.42})
 for(const s of [-1,1]){
  const eye=group(head,s*.184,.041,.17);eye.rotation.y=s*.794
  eyes.push(eye)
  built(eye,b=>{
   b.ball(0x9b311f,0,0,-.019,.084,.087,.041,25)
   b.ball(ink,0,0,0,.069,.077,.031,28)
   b.ball(jade,0,-.023,.015,.051,.043,.018,25)
   b.ball(0x05162c,0,.006,.018,.046,.055,.021,26)
   b.ball(white,-.013,.033,.038,.021,.022,.009,21)
   b.ball(0xfcda8f,.021,-.023,.037,.008,.008,.005,16)
  },{roughness:.214,metalness:.214})
 }
 const bell=group(body,0,-.128,.327)
 built(bell,b=>{
  b.tor(gold,0,-.026,.014,.031,.008,true,20,6)
  b.cyl(brass,0,-.094,0,.029,.07,.087,27)
  b.ball(gold,0,-.081,0,.053,.051,.051,22)
  b.cyl(lemon,0,-.133,0,.068,.077,.016,25)
  b.ball(0xe07e18,0,-.153,0,.024,.031,.024,20)
 },{roughness:.286,metalness:.44})
 const heart=halo(bell,[0,-.126,.059],.435,0xffaf41,.56)
 const brush=group(body)
 const trails=[]
 const tip1=V(-1.687,.256,.121),tip2=V(1.687,.256,.121)
 function beat(t,energy=.62,fold=1,glint=0){
  const phase=t*11.61
  body.rotation.set(.036*S(phase-1.1)-.047,.026*S(t*2.8),.042*C(t*3.87))
  head.rotation.set(.048+.077*C(t*2.91)+.044*S(phase),.169*S(t*2.612),.112*C(t*2.438))
  bell.rotation.set(.27+.27*S(phase+.78),.261*S(t*4.07),.127*C(phase-.276))
  for(let j=0;j<2;j++){
   const s=j*2-1,{joint,f}=feathers[j]
   joint.rotation.set(.081-.138*C(phase),s*(1-fold)*1.139,s*(.094+(.124+.76*energy)*S(phase)))
   f.rotation.set(-.056-.228*energy*C(phase-.5),s*(.12+.179*C(phase+.172)),s*(-.134+(.152+.434*energy)*S(phase-.946)))
   eyes[j].scale.y=.064+.936*(1-pulse((t+1.527)%3.173-.12,.076))
   pennons[j].update(t,fold,energy)
  }
  heart.material.opacity=.25+.147*S(phase)+.971*glint
  heart.scale.setScalar(.481+.48*glint)
 }
 function follow(pos,aim,roll=0,size=1){
  root.position.copy(v(pos));root.up.copy(u);root.lookAt(v(aim));root.rotateZ(roll);root.scale.setScalar(size)
 }
 return {root,body,head,bell,beat,follow,feathers}
}
export function flightpath(parent,curve,size=1,scale=1){
 const bird=swift(parent)
 const paths=[]
 for(const j of [-1,0,1]){
  const m=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,uniforms:{hue:{value:new T.Color(j===0?0xffce60:j<0?0xff7735:0x6fffeb)},weight:{value:.9}},
   vertexShader:`varying vec2 lineuv;void main(){lineuv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform vec3 hue;uniform float weight;varying vec2 lineuv;
   void main(){float k=abs(lineuv.y*2.-1.);
    gl_FragColor=vec4(hue*1.98,weight*(.26*(1.-k)+.63*exp(-k*k*51.))*pow(max(0.,1.-lineuv.x),.81));
   }`})
  paths.push(trace(parent,63,(u,progress,t)=>{
   const f=sat(progress-u*.206)
   const p=curve.getPointAt(f)
   const d=curve.getTangentAt(f)
   const side=V(d.z,0,-d.x).normalize(),up=d.clone().cross(side)
   p.addScaledVector(side,j*size*(.23+.39*S(26*f+u*3.4+1.68*j))).addScaledVector(up,.113*size*C(f*46+1.3*j))
   const w=size*(.057+.111*u)*(f<=0?0:1)
   return [p.clone().addScaledVector(up,-w),p.clone().addScaledVector(up,w)]
  },m))
 }
 function place(t,f,roll=0,energy=.54,amp=1){
  const p=curve.getPointAt(sat(f)),q=curve.getTangentAt(sat(f))
  bird.follow(p,p.clone().add(q),roll,size*scale)
  bird.beat(t,energy,1,amp)
  for(let i=0;i<paths.length;i++){
   const tr=paths[i]
   tr.material.uniforms.weight.value=amp*(i===1?.745:.48);tr.update(f,t)
  }
 }
 return {bird,paths,place}
}

