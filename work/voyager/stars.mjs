import * as T from 'three'
import {V} from './stationery.mjs'
import {rng} from '../footfall/studio/dockyard.mjs'
import {cl,ramp} from './set.mjs'
const {sin,cos,PI:pi,floor,min,max,sqrt,exp}=Math
const colours=[0xffab28,0x2bfff2,0xff887b,0xffdf57,0x5ec4ff,0xff506c,0xffc944]
function lightField(parent){
 const make=rng(35642),data=[],flight=[],rgb=[],born=[]
 const charts=[
 [10.42, -18,19,-17,6.39,0],[11.14,15,25,-19,9,1],[12.21,-9,32,-24,6,3],
 [15.95,23,24,-19,6.5,2],[17.43,-21,24,-27,8,0],[18.87,11,34,-28,10,3],
 [20.1,-16,30,-21,11.9,4],[21.74,15,18,-27,8,6],[21.92,-35,21,-16,8,1],
 [22.46,26,31,-13,10,5],[23.36,-17,37,-10,10,3],[24.36,12,21,-17,8,0],
 [25.87,-12,26,-20,7,1],[26.41,19,29,-27,8,0],[27.0,-29,30,-17,11,5],
 [27.22,27,29,-18,11.9,3],[27.52,-1,42,-22,13.41,1],[28.18,-14,22,-16,7.3,3],
 [28.77,8,39,-24,12,2],[29.66,-24,21,-26,9,0],[30.19,24,19,-19,10,1],
 [30.91,-32,28.7,-12,11.52,0],[31.63,8,39,-25,12.88,3],[31.83,26,29,-21,13.88,2],
 [32.17,-18,34,-16,12.396,1],[32.59,-2,25,-12,7.74,6],[33.11,17,25,-32,9,4],
 [33.22,-31,21,-7,10,3],[33.76,35,20,-16,8.4,6]]
 for(const [b,X,Y,Z,R,k] of charts){
 const count=188,rotation=make()*pi
 for(let i=0;i<count;i++){
  const ring=k%3===0&&i<88
  const m=i<count*.75?1:.5
  const a=i*2.39996323,u=ring?0:make()*2-1,s=sqrt(1-u*u)
  const vx=cos(a)*s,vy=sin(a)*s,h=.81+make()*.315,r=R*m*h
  const len=1.71+make()*.82,col=new T.Color(colours[(k+(make()>.8?3:0))%colours.length])
  const bright=.78+.72*make()
  for(let j=0;j<11;j++){
   data.push(X,Y,Z)
   flight.push(r*(vx*cos(.3)+u*sin(.3)),r*vy,r*(u*cos(.3)-vx*sin(.3)),len)
   rgb.push(col.r*bright,col.g*bright,col.b*bright)
   born.push(b+j*.023-.072,j/11,(make()+i)*3.88,ring?1.27:1)
  }
 }
 }
 const geom=new T.BufferGeometry()
 for(const [k,arr,count] of [['position',data,3],['vector',flight,4],['baseColor',rgb,3],['born',born,4]])geom.setAttribute(k,new T.Float32BufferAttribute(arr,count))
 const mat=new T.ShaderMaterial({uniforms:{t:{value:0},unit:{value:1}},depthWrite:false,blending:T.AdditiveBlending,transparent:true,
 vertexShader:`attribute vec4 vector,born;
 attribute vec3 baseColor;
 uniform float t,unit;
 varying vec4 tint;
 void main(){
 float dt=t-born.x;
 float q=dt/vector.w;
 if(q<=0.||q>=1.){gl_PointSize=1.;gl_Position=vec4(2.,2.,2.,1.);return;}
 float radius=1.-exp(-2.5*dt);
 vec3 p=position+vector.xyz*radius;
 p.y-=dt*dt*1.79;
 p.x+=dt*dt*.67;
 vec4 eye=modelViewMatrix*vec4(p,1.);
 float a=(1.-smoothstep(.21,1.,q))*(1.-born.y*.978);
 a*=.85+.221*sin(dt*22.+born.z);
 float h=mix(.79,.30,smoothstep(.1,1.,q))*born.w*mix(1.,.41,born.y);
 tint=vec4(mix(baseColor,vec3(1.,.88,.59),.44*exp(-dt*4.))*(1.51+1.8*exp(-dt*3.)),a);
 gl_PointSize=clamp(h*unit*projectionMatrix[1][1]/max(.01,-eye.z),1.06,86.);
 gl_Position=projectionMatrix*eye;
 }`,
 fragmentShader:`varying vec4 tint;
 void main(){
 vec2 p=(gl_PointCoord-.5)*2.;
 float r=dot(p,p);if(r>1.)discard;
 float lin=exp(-r*42.)+.25*exp(-r*5.7)+.024*(1.-sqrt(r));
 gl_FragColor=vec4(tint.rgb,lin*tint.a);
 }`})
 const particles=new T.Points(geom,mat)
 particles.frustumCulled=false;particles.renderOrder=15;parent.add(particles)
 return {tick(c,r){
  particles.visible=c.bars>10.3&&c.bars<36.6
  mat.uniforms.t.value=c.bars;mat.uniforms.unit.value=r.s*innerHeight*.78
 }}
}
function dust(parent){
 const rand=rng(48512),geom=new T.BufferGeometry(),data=[],fly=[]
 for(let i=0;i<860;i++){
 data.push((rand()-.5)*41,rand()*21,(rand()-.73)*25)
 fly.push(.031+rand()**3*.103,rand()*213,.4+rand()*.923)
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(data,3))
 geom.setAttribute('spark',new T.Float32BufferAttribute(fly,3))
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},unit:{value:1},level:{value:0}},
 vertexShader:`uniform float t,unit,level;
 attribute vec3 spark;
 varying float alpha;
 void main(){
  vec3 p=position;
  p.x+=.43*sin(t*1.45+spark.y);p.z+=.31*cos(t*1.361+spark.y);
  p.y=1.7+mod(t*spark.z+p.y,17.);
  vec4 eye=modelViewMatrix*vec4(p,1.);
  float amp=.41+.59*pow(.5+.5*sin(t*3.4+spark.y),4.);
  gl_Position=projectionMatrix*eye;
  gl_PointSize=clamp(amp*unit*projectionMatrix[1][1]*spark.x/max(.001,-eye.z),.77,31.);
  alpha=level*amp*smoothstep(unit*.00046,unit*.0026,-eye.z);
 }`,
 fragmentShader:`varying float alpha;void main(){
  vec2 p=abs(gl_PointCoord-.5)*2.;float h=dot(p,p);
  if(h>=1.)discard;
  float k=(.07+1.3*exp(-h*21.)+.27*exp(-min(p.x,p.y)*13.))*(1.-h);
  gl_FragColor=vec4(1.,.76,.31,k*alpha);
 }`})
 const o=new T.Points(geom,mat);o.frustumCulled=false;o.renderOrder=14;parent.add(o)
 return {tick(c,r,note){
  mat.uniforms.t.value=c.at
  mat.uniforms.unit.value=r.s*innerHeight*.63
  mat.uniforms.level.value=.97+.29*note.bass
 }}
}
export function skyshow(parent){
 const stars=lightField(parent),warm=dust(parent)
 const confetti=new T.InstancedMesh(new T.PlaneGeometry(.111,.216),new T.MeshLambertMaterial({side:T.DoubleSide,emissive:0x291c0d}),732)
 confetti.frustumCulled=false;parent.add(confetti)
 const helpers=new T.Object3D(),r=rng(1529),motion=[]
 for(let i=0;i<confetti.count;i++){
  const a=r()*2*pi,rad=3.43+r()*15
  motion.push({x:cos(a)*rad,z:sin(a)*rad,y:12+r()*17,delay:r()*8.37,v:r()*1.42+1.12,r:r()*8.37})
  confetti.setColorAt(i,new T.Color(colours[i%7]))
 }
 return {tick(c,rec,note){
  stars.tick(c,rec);warm.tick(c,rec,note)
  confetti.visible=c.bars>=17.49
  if(!confetti.visible)return
  for(let i=0;i<motion.length;i++){
   const {x,y,z,v,delay,r}=motion[i],t=c.bars-17.49-delay
   let h=y-v*t
   const k=ramp(0,.59,t)*ramp(4.109,6.259,h)
   helpers.position.set(x+sin(1.46*t+r)+.4*cos(r+t*3),h+.41*sin(t*1.88+r),z+1.43*cos(1.166*t+r))
   helpers.rotation.set(5*t+r,t*v,1.451*t+cos(r+t))
   helpers.scale.setScalar(k);helpers.updateMatrix();confetti.setMatrixAt(i,helpers.matrix)
  }
  confetti.instanceMatrix.needsUpdate=true
 }}
}
