import * as T from 'three'
import {Yard,rng,ribbon} from '../../footfall/studio/dockyard.mjs'
export {T,Yard,rng,ribbon}
export const {sin:S,cos:C,PI:pi,abs,min,max,pow,exp,sqrt,atan2,hypot,acos}=Math, tau=pi*2
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), v=x=>x.isVector3?x.clone():V(...x),u=V(0,1,0)
export const complex=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
export const curve=(a,closed=false)=>new T.CatmullRomCurve3(a.map(v),closed,'centripetal')
export const mix=(x,y,a)=>x+(y-x)*a, sat=x=>min(1,max(0,x)),frac=x=>x-Math.floor(x),sm=x=>sat(x)**2*(3-2*sat(x))
export const seg=(a,b,t)=>sat((t-a)/(b-a)),ramp=(a,b,t)=>sm((t-a)/(b-a)),wave=(a,b,c,d,t)=>ramp(a,b,t)*(1-ramp(c,d,t)),cubic=x=>x*x*x
export const pulse=(x,w=.1)=>exp(-x*x/(w*w)),step=(x,k=1)=>1-pow(1-sat(x),k),swing=(x,w=.7)=>mix(x,sm(x),w)
export const polar=(r,y,t)=>V(S(t)*r,y,C(t)*r)
export const line=(a,b,p)=>v(a).lerp(v(b),p)
export function group(parent,x=0,y=0,z=0,s=1){
 const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);if(parent)parent.add(g);return g
}
export function mesh(parent,geometry,material,x=0,y=0,z=0){
 const g=new T.Mesh(geometry,material);g.position.set(x,y,z);if(parent)parent.add(g);return g
}
export function finish(b,parent,opts={},name=''){
 const material=opts.isMaterial?opts:new T.MeshStandardMaterial({vertexColors:true,roughness:.59,metalness:.071,side:T.DoubleSide,...opts})
 const m=b.mesh(material,name);if(parent)parent.add(m);return m
}
export function built(parent,fn,opts={},name=''){
 const b=new Yard();fn(b);return finish(b,parent,opts,name)
}
export const material=(clr,o={})=>new T.MeshStandardMaterial({color:clr,roughness:.58,...o})
export const unlit=(clr,o={})=>new T.MeshBasicMaterial({color:clr,toneMapped:false,...o})
export const hex=(a,b,c=0)=>new T.Color(a).lerp(new T.Color(b),c)
export function brush(w,h,draw){
 const cv=document.createElement('canvas')
 cv.width=w;cv.height=h
 const c=cv.getContext('2d');draw(c,w,h,cv)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=8;return tex
}
const haloes={}
export function lightmap(k=1){
 return haloes[k]??=brush(192,192,(c,w,h)=>{
  const p=c.createRadialGradient(96,96,0,96,96,96)
  for(const [t,v] of [[0,1],[.048,.95],[.14,.67],[.28,.34],[.51,.111],[.73,.033],[1,0]])p.addColorStop(t,`rgba(255,255,255,${Math.pow(v,k)})`)
  c.fillStyle=p;c.fillRect(0,0,w,h)
 })
}
export function halo(g,point,r,colour=0xffcc73,opacity=.56,k=1,add=true){
 const m=new T.SpriteMaterial({map:lightmap(k),color:colour,opacity,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending})
 const sp=new T.Sprite(m);if(g)g.add(sp);sp.scale.setScalar(r);sp.position.copy(v(point));return sp
}
export function lamp(parent,p,col,intensity=2.5,dist=15){
 const lt=new T.PointLight(col,intensity,dist,1.8);parent.add(lt);lt.position.copy(v(p));return lt
}
const box=new T.Object3D()
export function at(mesh,i,p,s=1,q=null){
 box.position.copy(p);if(typeof s==='number')box.scale.setScalar(s)
 else if(s.isVector3)box.scale.copy(s);else box.scale.fromArray(s)
 if(q?.isQuaternion)box.quaternion.copy(q)
 else if(q)box.rotation.set(...q,'YXZ')
 else box.quaternion.identity()
 box.updateMatrix();mesh.setMatrixAt(i,box.matrix)
}
export function pile(parent,geo,mat,n,move=true){
 const m=new T.InstancedMesh(geo,mat,n)
 if(move){m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)}
 parent.add(m);return m
}
export function mapEach(src,fn){const a=[];for(let j=0;j<src;j++)a.push(fn(j));return a}
export function view(eye,aim,fov,degrees=0,opts={}){
 return {eye:v(eye),aim:v(aim),fov,roll:degrees*pi/180,...opts}
}
export function lock(g,p){return g.localToWorld(v(p))}
export function track(eye,aim,s,fov,tilt=0,opts={}){
 const f=(p,u)=>p.getPointAt?p.getPointAt(u):v(p)
 return view(f(eye,s),f(aim,s),fov,tilt,opts)
}
export const colour={blue:0x1371ae,crimson:0xe93430,red:0xfd5d38,marine:0x03576e,sea:0x0bbbad,ink:0x132c42,milk:0xfff9df,cream:0xffd69b,white:0xfffef8,brass:0xd18237,gold:0xffbb38,lemon:0xffda59,aqua:0x7beed3}
export function trace(parent,n,shaper,material){
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array((n+1)*6),3),uv=[],idx=[]
 for(let i=0;i<=n;i++){
  uv.push(i/n,0,i/n,1);const k=i*2;if(i)idx.push(k-2,k-1,k+1,k-2,k+1,k)
 }
 geo.setAttribute('position',pos);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 const m=mesh(parent,geo,material);m.frustumCulled=false
 return {m,material,update(...a){
  for(let i=0;i<=n;i++){
   const p=shaper(i/n,...a)
   pos.setXYZ(i*2,p[0].x,p[0].y,p[0].z);pos.setXYZ(i*2+1,p[1].x,p[1].y,p[1].z)
  }
  if(material.isMeshStandardMaterial||material.isMeshLambertMaterial)geo.computeVertexNormals()
  pos.needsUpdate=true
 }}
}
export function stars(parent,n,r,seed=1082,pal=[0xffb837,0xffffcf,0x83fff2],a=.55,diam=.17){
 const rand=rng(seed),arr=new Float32Array(n*3),col=new Float32Array(n*3)
 for(let i=0;i<n;i++){
  for(let j=0;j<3;j++)arr[3*i+j]=(rand()-.5)*r[j]
  new T.Color(pal[i%pal.length]).multiplyScalar(.39+rand()**3*1.65).toArray(col,3*i)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(arr,3));geo.setAttribute('color',new T.BufferAttribute(col,3))
 const mat=new T.PointsMaterial({vertexColors:true,transparent:true,opacity:a,size:diam,depthWrite:false,blending:T.AdditiveBlending,map:lightmap(.62),sizeAttenuation:true})
 const dust=new T.Points(geo,mat);parent.add(dust);return dust
}
export function supernova(parent,n,rad,seed=375,opts={}){
 const {pal=[0xffd96b,0xff7123,0x5fdcff,0xffffe5],size=.1}=opts
 const rand=rng(seed),m=pile(parent,new T.OctahedronGeometry(1),unlit(0xffffff,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),n)
 const list=mapEach(n,i=>{
  const a=rand()*tau,lat=rand()*2-1,reach=sqrt(1-lat*lat)
  m.setColorAt(i,new T.Color(pal[i%pal.length]).multiplyScalar(1+2.7*rand()))
  return {scale:size*(.33+rand()**1.91),p:V(C(a)*reach,lat,S(a)*reach).multiplyScalar(rad*(.38+rand()*.68)),age:rand()*.18}
 })
 return (progress,base=V())=>{
  m.visible=progress>0&&progress<1
  if(!m.visible)return
  for(let i=0;i<n;i++){
   const {scale,p,age}=list[i],f=seg(age,1,progress)
   let k=scale*wave(0,.031,.5,1,f)
   let pos=p.clone().multiplyScalar(step(f,2.5)).add(base);pos.y-=f*f*rad*.32
   at(m,i,pos,[k,k*(1.6+f),k],[f*2+i*.62,i+f,1.1])
  }
  m.instanceMatrix.needsUpdate=true
 }
}

