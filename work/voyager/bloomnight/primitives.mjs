import {frameSize} from './display-area.mjs'
import * as T from 'three'
import {Yard,rng} from '../../footfall/studio/dockyard.mjs'
export {Yard,rng,T}
export const {PI,sin:S,cos:C,pow,max,min,hypot,abs}=Math,tau=2*PI
export const V=(...a)=>new T.Vector3(...a),unit=new T.Object3D()
export const mat=(opts={})=>new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.68,metalness:.083,...opts})
export const glow=(opts={})=>new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false,...opts})
export const grp=(p,x=0,y=0,z=0,k=1)=>{let q=new T.Group();p.add(q);q.position.set(x,y,z);q.scale.setScalar(k);return q}
export const draw=(p,b,paint=mat(),name='')=>{let g=b.mesh(paint,name);p.add(g);return g}
export const circle=(p,x,y,z,r,h,color,n=48)=>{let m=new T.Mesh(new T.CylinderGeometry(r,r,h,n),new T.MeshBasicMaterial({color}));m.position.set(x,y,z);p.add(m);return m}
export const pose=(ins,i,x,y,z,ry,rz=0,rx=0,w=1,h=w,d=w)=>{
 unit.position.set(x,y,z);unit.rotation.set(rx,ry,rz,'YXZ');unit.scale.set(w,h,d);unit.updateMatrix();ins.setMatrixAt(i,unit.matrix)
}
export const repeat=(g,m,n)=>{let a=new T.InstancedMesh(m.geometry,m.material,n);a.frustumCulled=false;a.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(a);return a}
export function texture(w,h,paint){
 const a=document.createElement('canvas');a.width=w;a.height=h
 paint(a.getContext('2d'),w,h);const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function board(p,x,y,z,yaw,w,h,map){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.035,depthWrite:true,toneMapped:false}))
 m.position.set(x,y,z);m.rotation.y=yaw;p.add(m);return m
}
export function free(parent){
 const gs=new Set(),ms=new Set(),maps=new Set()
 parent.traverse(m=>{if(m.geometry&&!m.isSprite&&!m.geometry.userData.sharedNight)gs.add(m.geometry)
 if(m.isInstancedMesh)m.dispose()
 for(const f of [].concat(m.material||[]))if(!f.userData.sharedNight){ms.add(f);if(f.map&&!f.map.userData.sharedNight)maps.add(f.map)}
 })
 for(const m of [...gs,...ms,...maps])m.dispose()
 parent.removeFromParent()
}
const tinted=new WeakSet()
export function tint(parent,w=.32){
 parent.traverse(o=>{
  const m=o.material
  if(!m||(!m.isMeshStandardMaterial&&!m.isMeshLambertMaterial)||tinted.has(m))return
  const base=m.onBeforeCompile,code=m.customProgramCacheKey()
  m.onBeforeCompile=function(s,r){
   base.call(this,s,r)
   // One program per surface. Colour stays local to this original material.
   s.uniforms.fairWarmth={value:Number(w.toFixed(3))}
   s.fragmentShader='uniform float fairWarmth;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float yofacing=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   vec3 glowNight=diffuseColor.rgb * vec3(1.,.84,.69);
   float edgeNight=pow(1.-abs(yofacing),3.);
   outgoingLight+=glowNight*(.84+.16*normal.y)*fairWarmth;
   outgoingLight+=edgeNight*vec3(.08,.14,.17)*min(1.,dot(diffuseColor.rgb,vec3(.62)));
   #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=>code+'-fair-warm-v2';tinted.add(m);m.needsUpdate=true
 })
}
let smudge
export function glowTex(){
 if(!smudge){smudge=texture(160,160,g=>{
  let a=g.createRadialGradient(80,80,0,80,80,80)
  for(const [u,i] of [[0,1],[.09,.85],[.23,.48],[.5,.14],[.73,.04],[1,0]])a.addColorStop(u,'rgba(255,255,255,'+i+')')
  g.fillStyle=a;g.fillRect(0,0,160,160)
 });smudge.userData.sharedNight=true}
 return smudge
}
export function pool(p,x,z,width,depth,color,opacity=.36,y=.054,blend=T.AdditiveBlending){
 const m=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({map:glowTex(),transparent:true,color,opacity,blending:blend,depthWrite:false}))
 m.rotation.x=-PI/2;m.position.set(x,y,z);m.renderOrder=1;p.add(m);return m
}
export function halos(p,rows,alpha=.71){
 const geometry=new T.BufferGeometry(),pos=[],color=[],size=[],tmp=new T.Color()
 for(const [x,y,z,c,r] of rows){pos.push(x,y,z);color.push(...tmp.set(c).convertLinearToSRGB().toArray());size.push(r)}
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('tint',new T.Float32BufferAttribute(color,3))
 geometry.setAttribute('radius',new T.Float32BufferAttribute(size,1))
 const u={px:{value:900},alpha:{value:alpha}}
 const m=new T.ShaderMaterial({uniforms:u,blending:T.AdditiveBlending,transparent:true,depthWrite:false,
 vertexShader:`attribute vec3 tint;attribute float radius;varying vec3 light;varying float reduction;uniform float px;void main(){
  vec4 q=modelViewMatrix*vec4(position,1.);light=tint;
  float scale=length(modelMatrix[0].xyz);float w=px*scale*radius/max(0.2,-q.z);
  gl_PointSize=clamp(w,1.2,176.);reduction=min(1.,w*.46);
  q.z+=min(radius*.135*scale,-q.z*.11);gl_Position=projectionMatrix*q;}`,
 fragmentShader:`varying vec3 light;varying float reduction;uniform float alpha;void main(){
 vec2 v=2.*gl_PointCoord-1.;float q=dot(v,v);
 float shape=exp(-q*114.)*.85+exp(-q*12.)*.32+exp(-q*5.)*.15;
 gl_FragColor=vec4(light,alpha*shape*reduction);}`})
 const a=new T.Points(geometry,m);a.renderOrder=8;a.frustumCulled=false;p.add(a)
 a.onBeforeRender=(r,_,cam)=>{u.px.value=frameSize(r.domElement).height*cam.projectionMatrix.elements[5]*.5}
 return a
}
export function sparkle(p,N,radius,depth,seed=817){
 let g=new T.BufferGeometry(),arr=[],s=[],r=rng(seed)
 for(let i=0;i<N;i++){arr.push((r()*2-1)*radius,r()*6-.7,r()*depth);s.push(r(),r(),r())}
 g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setAttribute('seed',new T.Float32BufferAttribute(s,3))
 let u={t:{value:0},intensity:{value:1}}
 let o=new T.Points(g,new T.ShaderMaterial({uniforms:u,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:`attribute vec3 seed;uniform float t,intensity;varying vec3 hue;varying float a;void main(){
 vec3 p=position; p.y+=.53*sin(t*.6+seed.z*27.)+.5*seed.y;
 p.x+=.48*sin(t*seed.y+position.z*.41);
 vec4 mv=modelViewMatrix*vec4(p,1.);
 float blink=.52+.48*sin(t*(1.+seed.y)+seed.x*42.);
 a=blink*intensity*smoothstep(.3,2.,-mv.z/length(modelMatrix[0].xyz));
 hue=mix(vec3(.44,1.,1.),vec3(1.,.65,.18),step(.48,seed.z)); gl_PointSize=clamp((35.+seed.y*83.)*length(modelMatrix[0].xyz)/max(-mv.z,.05),1.,26.);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec3 hue;varying float a;void main(){vec2 p=gl_PointCoord-.5;float r=dot(p,p);gl_FragColor=vec4(hue,a*(exp(-r*125.)+.28*exp(-r*17.)));}`}))
 o.renderOrder=6;p.add(o)
 return (t,v=1)=>{u.t.value=t;u.intensity.value=v}
}
