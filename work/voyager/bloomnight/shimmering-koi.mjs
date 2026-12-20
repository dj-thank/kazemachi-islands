// A constellation of five hundred envelopes. Three-dimensional fins are sewn in
// strips. The letter addresses and the shader share a spine and the same wave.
import {T,Yard,rng,draw,grp,S,C,V,PI,tau,min,max,abs,pose,glowTex} from './primitives.mjs'
import {clamp,wave,mix,hump} from './route.mjs'
import {dyes} from './hanabi.mjs'
const {sqrt,pow}=Math
const gold=0xffdf83,ivory=0xfff4cb,seal=0xfb4351,verm=0xff6b34,tea=0x942b45,shade=0x102448
const ring=(u,v,r=1)=>{
 const a=clamp(u),q=5.45*sqrt(max(0,S(PI*pow(a,.792))))*(1.11-.57*a)+.77*a
 return [13.642-19.96*a,.77*C(4.38*a)-.16+q*C(v)*r,q*S(v)*r*.87]
}
const ridge=(a,b,side=1)=>[9.21-a*13.66-2.665*b,4.16-4.69*a+S(PI*a)*(2.075+2.611*b),side*.19*b]
const tail=(u,v,side=1)=>{
 const t=.48+.83*v,s=side
 return [-5.76-(6.3+3.9*v+1.06*S(v*PI))*u,-.516+s*(.69*v+u*(5.541*t-.802)+1.54*S(u*PI*1.23+v*.61)*u),s*u*(.64+1.033*S(v*PI))-.31*v]
}
const pectoral=(u,v,s=1)=>[5.75-u*(7.62+1.03*v)+.84*S(v*PI),-.43-u*(6.322-3.621*v)+1.666*u*u*u,s*(3.63+u*2.29+1.46*u*S(v*PI))]
const streamer=(u,v,side)=>[-3.86-u*14.51,.18+side*(4.2*u+1.38*S(u*7.8+.74)*u+u*v*.375),side*(.827+2.13*u)+.48*C(u*9.3)]
const stroke=(b,color,t,n,fn)=>b.path(color,Array.from({length:n+1},(_,i)=>fn(i/n)),t,n,5)
function body(b,c){
 // A coloured silk lantern, with scalloped rows of real wire on the surface.
 for(let i=0;i<36;i++){
   const cols=[tea,seal,verm,0xff9750,gold,ivory]
   const f=.5-.5*C((i+.5)*tau/36),j=clamp(Math.floor(f*5.38),0,5)
   b.sheet(cols[j],65,3,(u,v)=>ring(u,(i+v)*tau/36))
 }
 for(let u of [.239,.292,.823,.886,.932]){
   stroke(c,u===.292||u===.886?ivory:gold,.044,72,f=>ring(u,tau*f,1.01))
 }
 for(let k=0;k<8;k++)for(let j=0;j<16;j++){
   const a=2*PI/16,beta=(j+.5*(k%2))*a,u=.291+k*.0661
   stroke(c,k%3===0?ivory:gold,k%3?.025:.039,9,f=>ring(u+.086*S(PI*f),beta+a*f,1.011))
 }
 for(let s of [-1,1]){
  // Bright, blue-black enamel eye with a double fire reflection. Its
  // orientation is offset around the curved cheek rather than pasted flat.
  const [x,y,z]=ring(.142,s*1.604)
  c.in(x,y,z,.406*s,()=>{
   c.ball(gold,0,0,-s*.05,1.29,1.31,.77,24)
   c.ball(shade,0,0,s*.18,1.122,1.118,.714,25)
   c.ball(0x256289,-.058,-.355,s*.504,.821,.734,.397,17)
   c.ball(0x101732,.059,.069,s*.608,.856,.898,.389,19)
   c.ball(0xffffff,.356,.339,s*.956,.293,.278,.12,11)
   c.ball(0xb0fffe,-.39,-.299,s*.986,.129,.14,.083,9)
   c.ball(gold,-.074,-.69,s*.881,.317,.063,.044,9)
  })
  for(let j=0;j<4;j++)c.ball(ivory,...ring(.23+.004*j,s*(1.74+.145*j),1.024),.095,.13,.083,6)
  // Disc of colour below the eye, four tiny pearls at the gill.
  c.in(...ring(.188,s*2.064,1.028),s*.28,()=>c.ball(0xff6f60,0,0,0,.756,.263,.129,17),0,-s*.37)
  stroke(c,ivory,.053,27,t=>ring(.159-.081*C(t*PI*.845),s*(.81+.28*t),1.017))
  // Two swept feelers and a small, upturned mouth.
  stroke(c,ivory,.044,32,u=>[13.31-2.35*u+1.235*S(u*PI),-.47-4.114*S(u*PI*.72)-.227*u,s*(.873+3.92*u)])
  c.ball(gold,10.976,-3.86,s*4.79,.126,.137,.128,9)
  stroke(c,0x802843,.079,19,t=>ring(.014+.047*t*t,s*(3.142-1.231*t),1.024))
 }
 c.ball(verm,13.294,.496,0,.514,.518,.93,16)
 c.ball(0xffc880,13.2,-.127,0,.47,.229,.735,16)
}
function sew(b,c){
 for(const side of [1,-1]){
  for(const [shape,stops] of [[tail,16],[pectoral,12],[streamer,3]]){
    for(let j=0;j<stops;j++){
      b.sheet([seal,0xff8252,0xffac58,0xffdb86][Math.min(3,(j*4/stops)|0)],26,2,(u,v)=>shape(u,(j+v)/stops,side))
    }
    for(let j=0;j<=stops;j+=2)stroke(c,j%4?gold:ivory,j===stops||!j?.049:.027,29,u=>shape(u,j/stops,side))
    stroke(c,ivory,.039,23,v=>shape(1,v,side))
  }
 }
 b.sheet(0xff8541,43,10,ridge)
 for(let j=0;j<12;j++)stroke(c,j%2?gold:ivory,.03,9,f=>ridge(.08+j*.074,f))
 stroke(c,ivory,.056,40,f=>ridge(f,1))
}
const vs=`
uniform float cloud;
varying vec3 local;
varying vec3 eye;
varying vec3 n;
varying vec3 rgb;
void main(){
 vec3 p=position;
 local=p;rgb=color;
 float u=clamp((13.642-p.x)/30.,0.,1.);
 float a=cloud*2.13-u*6.11;
 p.z+=sin(a)*u*u*3.71;
 p.y+=cos(a*.62+.75)*u*u*1.42;
 vec4 view=modelViewMatrix*vec4(p,1.);
 eye=-view.xyz;
 float bendY=1.42*(.62*6.11*sin(a*.62+.75)*u*u-2.*u*cos(a*.62+.75))/30.;
 float bendZ=3.71*(6.11*cos(a)*u*u-2.*u*sin(a))/30.;
 n=normalMatrix*normalize(vec3(normal.x-bendY*normal.y-bendZ*normal.z,normal.y,normal.z));
 gl_Position=projectionMatrix*view;
}`
const fs=`
uniform float cloud;
uniform float progress;
uniform vec3 warm;
uniform vec3 liner;
uniform vec3 pearl;
uniform float painted;
varying vec3 local;
varying vec3 eye;
varying vec3 n;
varying vec3 rgb;
void main(){
 float p=clamp((13.642-local.x)/32.,0.,1.);
 float gate=progress-p*.49+.031*sin(1.91*local.x+local.z+local.y);
 float appear=smoothstep(-.10,.51,progress);
 if(appear<.002)discard;
 float fringe=(1.-appear)*.34;
 vec3 norm=normalize(n);
 vec3 look=normalize(eye);
 if(dot(norm,look)<0.)norm=-norm;
 float side=abs(dot(look,norm));
 float rim=pow(1.-side,2.6);
 float ribs=sin(4.38*local.x+sin(local.y*.45))*.044+.949;
 vec3 g=mix(liner,warm,min(1.,rgb.g*3.3));
 g=mix(g,pearl,min(1.,rgb.b*2.03));
 float ring=.5+.5*cos(p*18.-cloud*2.);
 vec3 lamp=normalize(vec3(-.51,.71,.64));
 float key=max(0.,dot(norm,lamp));
 float heel=1.-smoothstep(-.73,.13,norm.y);
 vec3 lacquer=g*(.396+.142*ring+.148*ribs+.481*key+.089*side);
 lacquer=mix(lacquer,liner,.145*heel);
 float sheen=pow(max(0.,dot(norm,normalize(lamp+look))),29.);
 lacquer+=vec3(.766,.484,.163)*(rim*.58+pow(ring,4.)*.089)+sheen*vec3(.634,.491,.31);
 float spark=pow(max(0.,sin(11.86*local.x+12.46*local.y+local.z*4.78-.81*cloud)*sin(17.47*local.z-9.69*local.y+local.x*.328)),12.);
 lacquer+=spark*vec3(.154,.114,.076);
 vec3 color=mix(rgb,lacquer,painted);
 gl_FragColor=vec4(mix(vec3(1.,.67,.19),mix(color,vec3(1.,.94,.51),fringe),smoothstep(.1,.9,appear)),appear);
 #include <colorspace_fragment>
}`
function sewLamp(g){
 const params={cloud:{value:0},progress:{value:1},warm:{value:new T.Color()},liner:{value:new T.Color()},pearl:{value:new T.Color()}}
 const paper=new Yard(),thread=new Yard()
 body(paper,thread);sew(paper,thread)
 for(const [rack,painted] of [[paper,1],[thread,0]]){
   const m=draw(g,rack,new T.ShaderMaterial({uniforms:{...params,painted:{value:painted}},side:T.DoubleSide,transparent:true,depthWrite:true,vertexShader:vs,fragmentShader:fs,vertexColors:true}));m.frustumCulled=false
 }
 return params
}


// Give each island a permanent attachment. 280 letter scales, then gills,
// pennants, tail and wake. No copies are spawned during a transformation.
function attachment(index,r){
 // 023 is a real, permanent letter on the near shoulder; swap two moorings.
 const i=index===300?215:index===215?300:index
 let fn,u,v,scale,offset=.16
 if(i<280){
   const j=i%14,k=Math.floor(i/14)
   fn=(u,v)=>ring(u,v,1);u=.299+j*.0434;v=(k+.5*(j%2))*tau/20
   scale=.625-.009*j
 }else{
   const j=i-280,sg=j%2?1:-1
   if(j<100){fn=(u,v)=>tail(u,v,sg);u=.30+((j>>1)%10)*.068;v=(Math.floor(j/20)+.49)/5;scale=.25;offset=.13+.19*(Math.floor(j/20)%2)}
   else if(j<142){fn=(u,v)=>pectoral(u,v,sg);u=.334+(((j-100)>>1)%7)*.093;v=(Math.floor((j-100)/14)+.366)/3;scale=.47;offset=.09}
   else if(j<166){fn=ridge;u=.16+(j-142)%12*.061;v=.53+Math.floor((j-142)/12)*.4;scale=.35;offset=.20}
   else{
    const lane=(j-166)%3,a=Math.floor((j-166)/3)/17
    fn=(u,v)=>[-17.-16.*u,(lane-1)*(4.+4.6*u)+.4*S(8*u)+v,(lane-1)*3.6+1.4*C(u*6.3)]
    u=a;v=0;scale=.42+r()*.06;offset=.12
   }
 }
 const p=V(...fn(u,v));if(i>=422&&i<446)p.y+=.68
 const x=V(...fn(u-.0002,v)).sub(V(...fn(u+.0002,v))).normalize()
 const y=V(...fn(u,v-.0002)).sub(V(...fn(u,v+.0002))).normalize(),normal=V().crossVectors(x,y).normalize()
 if(i<280&&normal.dot(V(0,p.y-.77*C(4.38*u)+.16,p.z))<0)normal.negate()
 if(i>=280&&i<422&&normal.z*((i-280)%2?1:-1)<0)normal.negate()
 if(i>=422&&normal.z<0)normal.negate()
 y.crossVectors(normal,x).normalize()
 p.addScaledVector(normal,offset)
 return {p,x,y,normal,scale}
}
export function koiSky(parent){
 const a=grp(parent);a.name='五百通の金魚';a.userData.letters=500
 const params=sewLamp(a),r=rng(561231),ties=Array.from({length:500},(_,i)=>attachment(i,r))
 let e=0,mt=0,progress=0,dye=-1
 const q=V(),glints=eddies(a)
 const corona=grp(a,1,.12,2.657)
 const dust=new T.Sprite(new T.SpriteMaterial({transparent:true,map:glowTex(),blending:T.AdditiveBlending,depthWrite:false,opacity:.47}))
 dust.scale.set(39,27,1);dust.renderOrder=3;corona.add(dust)
 function tick(frame,path,d){
   e=path.elapse('constellation')
   const playing=e<18.67
   a.visible=playing
   if(!playing)return false
   const {data}=frame,k=data.caught[data.fish]?data.fish:0
   if(dye!==k){
     dye=k
     const [,y,x,p]=dyes[k]
     params.warm.value.setHex(y)
     params.liner.value.setHex(x).multiplyScalar(.844)
     params.pearl.value.setHex(p)
     dust.material.color.setHex(x)
   }
   const lite=frame.player.reduced
   const become=wave(.81,5.01,e),unfold=wave(13.86,17.93,e)
   mt=(lite?.38:1)*e
   progress=hump(.194,4.37,14.02,18.37,e)
   const f=clamp(frame.cam.aspect*1.173,.411,1),R=.933+.093*C(mt*.927+.923)
   a.scale.setScalar(f*R)
   const arc=clamp((e-3.36)/12.68)
   const float=(lite?.33:1)*f
   a.position.set(.22+float*(10.15*(arc-.404)+S(mt*.473)*1.23),10.72+float*(.872*S(mt*1.192-.368)+1.27*S(mt*.35))+4.32*unfold+2.052*(1-become),d+23.95+float*(1.782*S(mt*.736+2.53)+1.612*C(mt*.39+.753)))
   a.rotation.set(-.282+S(mt*.828)*.154,.158+.243*S(mt*.497-2.268),.104*C(mt*.982)+.056+.753*unfold,'YXZ')
   a.updateMatrix()
   params.cloud.value=mt
   params.progress.value=mix(-.318,1,wave(1.73,4.89,e)*wave(17.13,13.829,e))
   dust.material.opacity=.31*progress
   glints(frame,mt,progress,params.pearl.value)
   return true
 }
 const basis=new T.Matrix4(),targetQ=new T.Quaternion(),flightQ=new T.Quaternion(),euler=new T.Euler(),axisX=V(),axisY=V(),axisZ=V()
 function address(i,x,y,z,ry,rz,rx,size,spark,batch){
   const tie=ties[i],{p,scale:s}=tie,dx=p.x,dy=p.y,dz=p.z
   const lag=(13.642-dx)/32
   const m=wave(.34+lag*1.022,2.21+lag*2.26,e)*wave(17.31+lag*.814,13.84+lag*1.77,e)
   batch.userData.mooring[i]=m
   const u=clamp((13.642-dx)/30),t=mt*2.13-u*6.11
   q.set(dx,dy+C(t*.62+.75)*u*u*1.42,dz+S(t)*u*u*3.71).applyMatrix4(a.matrix)
   const swish=3.1*m*(1-m)
   x=mix(x,q.x,m)+swish*.65*S(i*4.72+.927*mt)
   y=mix(y,q.y,m)+swish*(.71*C(i*1.31+mt*.923)+.63)
   z=mix(z,q.z,m)+swish*.39*S(i*3.8+mt)
   const k=mix(size,s*a.scale.x,m)
   const yy=1.42*(.62*6.11*S(t*.62+.75)*u*u-2*u*C(t*.62+.75))/30
   const zz=3.71*(6.11*C(t)*u*u-2*u*S(t))/30
   axisX.copy(tie.x);axisX.y+=yy*tie.x.x;axisX.z+=zz*tie.x.x;axisX.normalize()
   axisY.copy(tie.y);axisY.y+=yy*tie.y.x;axisY.z+=zz*tie.y.x;axisY.normalize()
   axisZ.crossVectors(axisX,axisY).normalize();axisY.crossVectors(axisZ,axisX).normalize()
   basis.makeBasis(axisX,axisY,axisZ);targetQ.setFromRotationMatrix(basis).premultiply(a.quaternion)
   flightQ.setFromEuler(euler.set(rx,ry,rz,'YXZ')).slerp(targetQ,m)
   basis.compose(q.set(x,y,z),flightQ,axisX.setScalar(k));batch.setMatrixAt(i,basis)
   pose(spark,i,x+.437*k,y-.51*k,z-.113,mt+i,.85*i,0,k*.49,k*1.1,k*.49)
 }
 return {tick,address}
}

// Luminous dust follows the shearing water on each side of the tail.
function eddies(a){
 const rng0=rng(6813),g=new T.BufferGeometry(),xyz=[],status=[]
 for(let i=0;i<737;i++){
  xyz.push(rng0(),rng0()*tau,rng0())
  status.push(rng0(),rng0(),rng0())
 }
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('traits',new T.Float32BufferAttribute(status,3))
 const u={cloud:{value:0},amount:{value:0},height:{value:900},pearl:{value:new T.Color()}}
 const points=new T.Points(g,new T.ShaderMaterial({uniforms:u,blending:T.AdditiveBlending,depthWrite:false,transparent:true,
 vertexShader:`uniform float cloud,amount,height;attribute vec3 traits;varying float k; varying float tint;
 void main(){
   float t=cloud;
   float u=fract(position.x+t*(.196+.056*traits.x));
   float a=position.y+u*4.2+t*.22;
   float branch=sign(traits.y-.5);
   float radius=(.26+pow(position.z,3.)*2.)*(.79+u*2.219);
   vec3 p=vec3(11.-u*37.,branch*(6.9-6.87*smoothstep(.02,.39,u)+5.96*smoothstep(.39,.83,u))+1.138+cos(a)*radius+1.68*sin(u*13.+t*.68),sin(a)*radius-2.37+1.83*cos(u*13.-t*.755));
   vec4 v=modelViewMatrix*vec4(p,1.);
   float f=.5+.5*cos(t*2.41+position.y*3.+traits.z*10.);
   float glint=.068+.268*pow(traits.x,7.)+f*.13;
   float size=height*glint*length(modelMatrix[0].xyz)/max(-v.z,.01);
   tint=traits.z;
   k=amount*smoothstep(.0,.28,u)*smoothstep(0.,.21,1.-u)*(.16+f*.7);
   gl_Position=projectionMatrix*v;
   gl_PointSize=clamp(size,1.4,34.);
 }`,fragmentShader:`varying float k; varying float tint;uniform vec3 pearl;
 void main(){
   vec2 p=abs(gl_PointCoord*2.-1.);
   float star=exp(-dot(p,p)*6.2)*.357+exp(-dot(p,p)*49.)+.856*exp(-min(p.x,p.y)*27.-max(p.x,p.y)*2.5);
   gl_FragColor=vec4(mix(vec3(1.,.72,.35),pearl,tint),star*k);
 }`}))
 points.frustumCulled=false;points.renderOrder=5;a.add(points)
 return (frame,time,weight,col)=>{
  u.cloud.value=time;u.amount.value=weight;u.height.value=frame.player.canvas.height*frame.cam.projectionMatrix.elements[5]*.5
  u.pearl.value.copy(col).convertLinearToSRGB()
 }
}