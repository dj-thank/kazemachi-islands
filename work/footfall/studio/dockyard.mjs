// Purpose-built geometry for the floating city. A batch keeps each stationary
// district or single moving assembly in one vertex-coloured draw.
import * as T from 'three'
export const {PI:pi,cos:C,sin:S,min,max,abs,sqrt,hypot}=Math,tau=Math.PI*2
export const V=(...a)=>new T.Vector3(...a)
export const polar=(r,y,a)=>[S(a)*r,y,C(a)*r]
export function rng(seed){let k=seed>>>0;return ()=>{k=(Math.imul(1664525,k)+1013904223)>>>0;return k/4294967296}}
export const swatch={milk:0xfffdfa,china:0xecf5ff,shade:0xb2cfe5,slate:0x6893b3,deep:0x163a5e,marine:0x0e5388,teal:0x008d9c,aqua:0x10cbca,mist:0x9af3e6,gold:0xffad1c,sun:0xffdd53,red:0xff503e,coral:0xf95175,blue:0x2876f6,iris:0x8452ed,leaf:0x75c430,lemon:0xd9ed23}
export const ribbon=[0xfb3159,0xff5d31,0xffa512,0xffd622,0xcadb14,0x85cf26,0x06c882,0x01bdc5,0x0694ed,0x4553f8,0x8852e8,0xee37ad]
const vec=new T.Vector3(),up=V(0,1,0),normal=new T.Matrix3(),scratch=new T.Matrix4(),combined=new T.Matrix4(),quat=new T.Quaternion(),eul=new T.Euler(),p=new T.Vector3(),s=new T.Vector3()
const box=new T.BoxGeometry(),unitMap=new Map(),colors=new Map()
function cached(key,make){if(!unitMap.has(key))unitMap.set(key,make());return unitMap.get(key)}
function pigment(c){if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
function transform(x,y,z,sx=1,sy=1,sz=1,ry=0,rz=0,rx=0){
 return scratch.compose(p.set(x,y,z),quat.setFromEuler(eul.set(rx,ry,rz,'YXZ')),s.set(sx,sy,sz))
}
export class Yard{
 constructor(){this.xyz=[];this.rgb=[];this.norm=[];this.idx=[];this.mx=new T.Matrix4()}
 in(x,y,z,ry,fn,rz=0,rx=0,scale=1){
 const prev=this.mx
 this.mx=new T.Matrix4().multiplyMatrices(prev,transform(x,y,z,scale,scale,scale,ry,rz,rx))
 fn(this)
 this.mx=prev
 }
 at(radius,y,theta,fn,rz=0,rx=0,scale=1){this.in(...polar(radius,y,theta),theta,fn,rz,rx,scale)}
 push(g,c,m){
 const mat=m?combined.multiplyMatrices(this.mx,m):this.mx
 const co=pigment(c),start=this.xyz.length/3,att=g.attributes
 normal.getNormalMatrix(mat)
 for(let i=0;i<att.position.count;i++){
 vec.fromBufferAttribute(att.position,i).applyMatrix4(mat)
 this.xyz.push(vec.x,vec.y,vec.z)
 vec.fromBufferAttribute(att.normal,i).applyNormalMatrix(normal)
 this.norm.push(vec.x,vec.y,vec.z)
 this.rgb.push(co.r,co.g,co.b)
 }
 if(g.index){const idx=g.index.array;for(let i=0;i<idx.length;i++)this.idx.push(idx[i]+start)}
 else for(let i=0;i<att.position.count;i++)this.idx.push(start+i)
 }
 box(c,x,y,z,w,h,d,ry=0,rz=0,rx=0){this.push(box,c,transform(x,y,z,w,h,d,ry,rz,rx))}
 ball(c,x,y,z,r,ry=r,rz=r,n=12){
 const u=cached('s'+n,()=>new T.SphereGeometry(1,n,Math.max(4,n*.67|0)))
 this.push(u,c,transform(x,y,z,r,ry,rz))
 }
 cyl(c,x,y,z,a,b,h,n=24,ry=0,rz=0,rx=0){
 const k=Math.max(a,b)
 const u=cached('c'+[a/k,b/k,n].join(','),()=>new T.CylinderGeometry(a/k,b/k,1,n))
 this.push(u,c,transform(x,y,z,k,h,k,ry,rz,rx))
 }
 rod(c,start,end,r,n=7){
 const d=V(...end).sub(V(...start)),len=d.length()
 if(len<.00001)return
 const g=cached('r'+n,()=>new T.CylinderGeometry(1,1,1,n))
 p.fromArray(start).addScaledVector(d,.5)
 scratch.compose(p,quat.setFromUnitVectors(up,d.normalize()),s.set(r,len,r))
 this.push(g,c,scratch)
 }
 tor(c,x,y,z,r,tube,vertical=false,segments=96,quality=7){
 const tor=cached('t'+[r,tube,quality,segments].join(','),()=>new T.TorusGeometry(r,tube,quality,segments))
 this.push(tor,c,transform(x,y,z,1,1,1,0,0,vertical?0:pi/2))
 }
 ring(c,r,y,t,n=144,q=7){this.tor(c,0,y,0,r,t,false,n,q)}
 path(c,coords,r,n=28,q=7,close=false){
 const path=new T.CatmullRomCurve3(coords.map(e=>V(...e)),close,'centripetal')
 this.push(new T.TubeGeometry(path,n,r,q,close),c)
 }
 sheet(c,m,n,sample){
 const pos=[],index=[]
 for(let u=0;u<=m;u++)for(let v=0;v<=n;v++){
 pos.push(...sample(u/m,v/n))
 let i=u*(n+1)+v
 if(u&&v)index.push(i-n-2,i-1,i,i-n-2,i,i-n-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
 this.push(g,c)
 }
 // Cross-section in r,y; each discontinuity has its own normal.
 lathe(c,profile,n=144,start=0,end=tau){
 const co=pigment(c),m=this.mx
 normal.getNormalMatrix(m)
 for(let i=1;i<profile.length;i++){
 const [r1,y1]=profile[i-1],[r2,y2]=profile[i]
 const length=hypot(r2-r1,y2-y1);if(length<.00001)continue
 const base=this.xyz.length/3
 for(let j=0;j<=n;j++){
 const a=start+j*(end-start)/n,u=S(a),v=C(a)
 for(let k=0;k<2;k++){
 const r=k?r2:r1
 vec.set(u*r,k?y2:y1,v*r).applyMatrix4(m)
 this.xyz.push(vec.x,vec.y,vec.z)
 vec.set((y2-y1)*u/length,(r1-r2)/length,(y2-y1)*v/length).applyNormalMatrix(normal)
 this.norm.push(vec.x,vec.y,vec.z)
 this.rgb.push(co.r,co.g,co.b)
 }
 const h=base+j*2
 if(j)this.idx.push(h-2,h,h+1,h-2,h+1,h-1)
 }
 }
 }
 band(c,r,y,w,h,n=144,a=0,b=tau){
 this.lathe(c,[[r-w,y-h/2],[r,y-h/2],[r,y+h/2],[r-w,y+h/2],[r-w,y-h/2]],n,a,b)
 }
 mesh(material,name=''){
 const g=new T.BufferGeometry()
 for(const [key,a] of [['position',this.xyz],['normal',this.norm],['color',this.rgb]])g.setAttribute(key,new T.Float32BufferAttribute(a,3))
 g.setIndex(this.idx);g.computeBoundingBox();g.computeBoundingSphere()
 const m=new T.Mesh(g,material);m.name=name
 this.xyz=this.norm=this.rgb=this.idx=null
 return m
 }
}
export function citySurface(){return new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})}
export function object(parent,material,name,make){
 const b=new Yard();make(b)
 const m=b.mesh(material,name);parent.add(m);return m
}