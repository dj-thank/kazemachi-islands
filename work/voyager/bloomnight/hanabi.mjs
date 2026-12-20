import * as T from 'three'
import {rng} from '../../footfall/studio/dockyard.mjs'
export const forms=['八重菊','しだれ柳','星の輪','風車','ふたつの心','千輪','ひまわり','天の川']
export const dyes=[
 ['花みかん',0xff9e33,0xff405d,0xffe8a8],['碧い潮',0x2bffe7,0x4085ff,0xb3fff9],
 ['山吹',0xffb731,0xff8327,0xfff8c7],['薄紅',0xff548e,0xf94042,0xffd6d4],
 ['藤あかり',0xa965ff,0xfb48ac,0xace6ff],['青りんご',0x83ff87,0x09ccba,0xf7ff99],
 ['乳白',0xacf3ff,0x539aff,0xffffff],['孔雀',0x00eed7,0xf479ff,0xffca5e],
 ['夕凪',0xfc7359,0xfcbd67,0xffeca4],['天の窓',0x76b8ff,0xb578ff,0xfbebbd]
]
export const hex=n=>'#'+n.toString(16).padStart(6,'0')
const {sin:S,cos:C,sqrt,PI,max,min,pow}=Math,tau=2*PI
const frameCache=new Map()
export function makeStarStream(kind,lite){
 const signature=(lite?16:0)+kind
 if(frameCache.has(signature))return frameCache.get(signature)
 // Each particle is one head and a tapered, curved trail. Its tail follows
 // the ballistic path a little later instead of pointing back at the origin.
 const g=new T.InstancedBufferGeometry(),sections=lite?8:13,verts=[],ids=[]
 for(let i=0;i<=sections;i++){
  const t=i/sections
  verts.push(-1,t,0,1,t,0)
  const k=2*i;if(i)ids.push(k-2,k-1,k,k-1,k+1,k)
 }
 const m=verts.length/3
 verts.push(-1,-1,1, 1,-1,1, -1,1,1, 1,1,1)
 ids.push(m,m+1,m+2,m+1,m+3,m+2)
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(ids)
 const f=[],s=[],r=[],rnd=rng(21825+kind*391)
 const push=(x,y,z,scale,c=0,trail=1,spin=0,lag=0,size=1)=>{
  f.push(x*scale,y*scale,z*scale,trail)
  s.push(rnd(),rnd(),rnd(),c)
  r.push(spin,lag,size,rnd())
 }
 const n=lite?96:187
 for(let i=0;i<n;i++){
  const u=(i+.5)/n,a=i*2.3999632297,j=1-2*u,w=sqrt(1-j*j),x=w*C(a),y=j,z=w*S(a)
  if(kind===0){
   push(x,y,z,.91+.119*rnd(),rnd()<.227?1:0,.77+.344*rnd(),.019)
  }else if(kind===1){
   push(x,.24+.88*y,z,.62+rnd()*.55,i%7?0:2,1.45+.22*rnd(),.041,.052*rnd(),1.187)
  }else if(kind===2){
   const c=i%3,v=(i+.3)/n*tau,h=c*.93
   push(C(v),S(v)*C(h)-.214*C(v),S(v)*S(h),.94+.053*rnd(),c,.37,.34,.042*rnd(),1.32)
  }else if(kind===3){
   const k=i%8,a=k*PI*.25+.71*u
   push(C(a),S(a),.25*S(13*u),.25+.79*u,k%2,.97,.98,.035*u)
  }else if(kind===4){
   const v=tau*u,x=S(v)**3,y=(13*C(v)-5*C(2*v)-2*C(3*v)-C(4*v))/16+.147
   push(x,y,.061*S(i),i%3?.95:.6,i%3?0:2,.324,.012,.023*rnd(),1.49)
  }else if(kind===5){
   const k=i%9,a=k*tau/9+.071,h=.48+.22*(k%2)
   push(h*C(a)+.276*x,h*S(a)+.276*y,.29*S(a*4)+.276*z,1.07,k%3,.422,.021,.174+k%3*.046,1.23)
  }else if(kind===6){
   const v=tau*u,a=pow(.5+.5*C(v*12),.48)
   push(C(v),S(v),.196*S(v*12),.526+.49*a,i%4?0:2,.72,.122,.023*rnd(),1.226)
  }else if(kind===7){
   const v=u*13.2,g=.95*sqrt(u)
   push(g*C(v),g*S(v),.477*C(v*1.557),1.03,i%2,.362,.59,.27*u,1.47)
  }else if(kind===8){
   if(i<(lite?7:15))push((rnd()-.5)*.08,rnd()*.082,(rnd()-.5)*.047,1,i%2,.823,.01,.092*rnd(),1.263)
  }
  if(kind<8&&i%3===0)push(x,y,z,.223+.211*rnd(),i%6?2:1,.647,-.24,.012+rnd()*.103,.933)
 }
 g.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(s),4))
 g.setAttribute('ray',new T.InstancedBufferAttribute(new Float32Array(f),4))
 g.setAttribute('trail',new T.InstancedBufferAttribute(new Float32Array(r),4))
 g.instanceCount=s.length/4
 frameCache.set(signature,g)
 return g
}
const common=`uniform float t,pixel,power,k,sky,turn;
uniform vec3 a,b,c;
varying vec3 tint;
varying vec2 uv2d;
varying float fade,head,scale,col,noise;
`
const vertex=common+`attribute vec4 ray,seed,trail;
vec3 fly(float age){
 if(k>7.5){
  float x=clamp(age,0.,1.);float f=(1.-x)*(1.-.42*x);
  return vec3(.06*sin(9.*x)-.16*f,-2.41*f,.07*f)+ray.xyz*.7*max(0.,1.-x);
 }
 float go=(1.-exp(-1.84*age))*1.021;
 vec3 p=ray.xyz*go;
 float curve=age*trail.x;
 p.xy=mat2(cos(curve),sin(curve),-sin(curve),cos(curve))*p.xy;
 if(k==5.)p+=.062*sin(age*4.+seed.xyz*8.)*smoothstep(.21,1.2,age);
 float f=k==1.?.165:.094;
 p.y+=age*.092-age*age*f;
 p.x+=age*age*.034+age*.02*seed.y+.006*sin(age*13.+seed.y*9.)*age;
 return p;
}
void main(){
 float start=t-trail.y;
 float life=k==1.?2.67+seed.b*.69:1.93+.71*seed.b;
 float rise=clamp(start,0.,life);
 head=position.z;float tail=(1.-head)*position.y;
 float length0=k>7.5?.26:.565;
 float len=min(rise,length0*ray.w*(.72+.48*seed.g)*(.57+.51*smoothstep(0.,.63,rise)));
 float time=max(.0,rise-tail*len);
 vec3 center=fly(time);
 vec4 view=modelViewMatrix*vec4(center,1.);
 vec3 dir=mat3(modelViewMatrix)*(fly(time+.012)-center);
 vec2 tangent=normalize(dir.xy+vec2(.0001));
 vec2 perp=vec2(-tangent.y,tangent.x);
 float angle=length(modelMatrix[0].xyz)*pixel/max(.05,-view.z);
 float size=clamp(angle/107.,.421,2.48);
 scale=clamp(angle/9.,0.,1.);
 float lit=smoothstep(1.36,1.63,power)*smoothstep(42.,140.,angle);
 float radius=trail.z*mix(.37,.765,seed.x)*pow(size,.647)*(1.+.49*lit);
 float twinkle=.62+.33*sin(5.3*seed.y+22.*rise)+.14*sin(rise*79.+seed.x*55.);
 float sustain=mix(1.,max(.067,twinkle),smoothstep(.6,1.74,rise));
 float w=max(.66,radius)*(1.-.83*tail);
 if(k>7.5){w*=1.41;radius*=1.51;}
 vec2 offset=perp*position.x*w*1.581;
 if(head>.5)offset=position.xy*max(2.6,radius*8.84);
 view.xy+=offset*max(.03,-view.z)/pixel;
 gl_Position=projectionMatrix*view;
 uv2d=position.xy;
 vec3 base=seed.w<.5?a:(seed.w<1.5?b:c);
 if(k==4.)base=mix(base,b,lit*.44*smoothstep(.26,1.,abs(ray.y)));
 tint=mix(base,c,.068+.167*seed.r);
 if(head>.5)tint=mix(tint,vec3(1.,.93,.7),.14);
 if(k<7.5)tint=mix(c,tint,smoothstep(.06,.52,rise));
 float growth=smoothstep(-.009,.027,start);
 fade=growth*(1.-smoothstep(life*.435,life,rise))*sustain*power;
 if(k>7.5)fade=growth*(1.-smoothstep(.91,1.1,start))*(.43+seed.y*.21);
 if(head<.5)fade*=pow(max(.0,1.-tail),.53)*(.42+.38*seed.g)*(1.+.44*lit);
 if(view.z>-.015||fade<.001)gl_Position=vec4(5.,5.,5.,1.);
 col=seed.w;noise=seed.g;
}`
const fragment=common+`
void main(){
 float u=uv2d.x,v=uv2d.y;
 float strength;
 vec3 pigment=tint;
 if(head>.5){
   float r=dot(uv2d,uv2d);
   strength=.22*exp(-r*5.18)+.437*exp(-r*32.)+1.24*exp(-r*171.);
   strength+=.144*exp(-min(abs(u),abs(v))*33.-r*5.7);
   pigment=mix(pigment,vec3(1.,.994,.788),exp(-r*181.)*.83);
 }else{
   float ripple=.738+.262*sin(v*57.+noise*36.+t*36.);
   float glint=smoothstep(.786,.999,fract(noise*194.37));
   strength=(.131*exp(-u*u*2.3)+.87*exp(-u*u*6.4))*(k==1.?ripple:.93);
   strength*=mix(1.,.245+.99*glint,smoothstep(.37,1.,v));
 }
 gl_FragColor=vec4(pigment,min(1.,scale*fade*strength));
}`
const veilVS=`varying vec2 p;void main(){
 vec4 pos=modelViewMatrix*vec4(0.,0.,0.,1.);
 pos.xy+=position.xy*length(modelMatrix[0].xyz);
 p=2.*position.xy;
 gl_Position=projectionMatrix*pos;
}`
const veilFS=`varying vec2 p;uniform float t,power;uniform vec3 a,b;
void main(){
 float r=dot(p,p);float f=max(0.,t);
 float flash=.48*exp(-f*9.);
 vec3 tint=mix(a,b,.46+.31*p.y);
 float u=.079*exp(-f*1.2);
 gl_FragColor=vec4(tint,power*(flash+u)*max(0.,exp(-r*6.)-.005));
}`
export function display(parent){
 const bag=[],plane=new T.PlaneGeometry(1,1),frustum=new T.Frustum(),sphere=new T.Sphere(),PV=new T.Matrix4()
 const grad=dyes.map(row=>row.slice(1).map(c=>new T.Color(c).convertLinearToSRGB()))
 let use=0,dots=0,eye,px,reduced=false,dim=false
 function slot(){
  const common={transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,blending:T.AdditiveBlending}
  const u=Object.fromEntries(['t','a','b','c','k','power','sky','turn','pixel'].map(k=>[k,{value:null}]))
  const m=new T.Mesh(makeStarStream(0,true),new T.ShaderMaterial({...common,uniforms:u,vertexShader:vertex,fragmentShader:fragment}))
  const n=new T.Mesh(plane,new T.ShaderMaterial({...common,uniforms:u,vertexShader:veilVS,fragmentShader:veilFS}))
  for(const a of [m,n]){a.material.forceSinglePass=true;a.frustumCulled=false;a.renderOrder=a===m?11:9;parent.add(a)}
  const q={u,m,n};bag.push(q);return q
 }
 function begin(cam,height,small,reduce){
  eye=cam.position;px=.5*height*cam.projectionMatrix.elements[5];reduced=reduce;dim=small
  frustum.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  dots=0;use=0
 }
 function bloom(point,r,rotation,age,style,hue,gain=1){
  if(use>=(dim?15:29)||age< -1||age>3.37||age>2.65&&style!==1)return
  const distance=eye.distanceTo(point),span=r*px/max(distance,.1)
  if(span<1.76||distance<.82*r)return
  sphere.center.copy(point);sphere.radius=r*(age<0?2.45:1.36)
  if(!frustum.intersectsSphere(sphere))return
  let k=age<0?8:style,fall=k===8
  const {u,m,n}=bag[use]||slot();use++
  const c=grad[hue]
  u.t.value=age<0?age+1:age;u.pixel.value=px;u.k.value=k
  u.power.value=(reduced?.54:1)*gain*min(1,.19+span/24)
  if(span<10)u.power.value*=.6
  u.a.value=c[0];u.b.value=c[1];u.c.value=c[2]
  m.position.copy(point);m.rotation.y=rotation;m.scale.setScalar(r);m.visible=true
  m.geometry=makeStarStream(k,dim||span<48)
  n.visible=!fall&&age<2.15&&span>16
  if(n.visible){n.position.copy(point);n.scale.setScalar(r*(1.42+min(.91,age)*1.57))}
  dots+=m.geometry.instanceCount
 }
 function finish(){for(let i=use;i<bag.length;i++)bag[i].m.visible=bag[i].n.visible=false}
 return {begin,bloom,finish,get visible(){return use},get sparks(){return dots}}
}
