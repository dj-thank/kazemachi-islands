// Inserted only into the festival build. Leave the four sets and the original
// game intact. Keep double precision until the actual upload for skin weights.
export function streamGeometry(key,patch){
 if(key==='sky-traffic')patch('const x=b.xyz[i*3],y=b.xyz[i*3+1]','const x=b.xyz.data[i*3],y=b.xyz.data[i*3+1]')
 if(key==='rail-art')patch('for(let i=0;i<b.xyz.length;i++){thin.xyz.push(b.xyz[i]);thin.norm.push(b.norm[i]);thin.rgb.push(b.rgb[i])}\n  for(let i=0;i<b.idx.length;i++)thin.idx.push(offset+b.idx[i])',`thin.xyz.append(b.xyz);thin.norm.append(b.norm);thin.rgb.append(b.rgb)
  thin.idx.offset(b.idx.data,b.idx.length,offset)
  b.recycle()`)
 if(key!=='dockyard')return
 // These templates are copied into a batch immediately. Limit the number
 // of unusual radii and shop tints held across repeated island visits.
 patch('function cached(key,make){if(!unitMap.has(key))unitMap.set(key,make());return unitMap.get(key)}',`
 function cached(key,make){
   const old=unitMap.get(key)
   if(old)return old
   if(unitMap.size>=(pocket?800:2200))unitMap.delete(unitMap.keys().next().value)
   const g=make();unitMap.set(key,g);return g
 }`)
 patch('function pigment(c){if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}',`
 function pigment(c){
   const old=colors.get(c)
   if(old)return old
   if(colors.size>=(pocket?3072:8192))colors.delete(colors.keys().next().value)
   const value=new T.Color(c);colors.set(c,value);return value
 }`)
 patch('export class Yard{',`
 // A strip of exactly-sized geometry is handed to Three. Reuse scratch
 // capacity only. A previous mesh can be animated or released at any time.
 // Narrow displays and touch devices keep full floating point support positions.
 // Only large batches are packed. Tiny editable characters keep writable float channels.
 const pocket=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse), (max-width:760px)').matches
 const banks=[new Map(),new Map(),new Map()]
 const cap=[0,0,0]
 const arrays=[Float64Array,Float32Array,Uint32Array]
 function stash(kind,a){
   if(!a||a.length<384||a.length>3145728||cap[kind]+a.byteLength>(pocket?4:15)*1024*1024)return
   const b=banks[kind]
   let list=b.get(a.length)
   if(!list){list=[];b.set(a.length,list)}
   if(list.length>=(kind===1?4:2))return
   list.push(a)
   cap[kind]+=a.byteLength
 }
 function scratchArray(kind,n){
   const cached=banks[kind].get(n)
   if(cached?.length){
      const x=cached.pop();cap[kind]-=x.byteLength;return x
   }
   return new arrays[kind](n)
 }
 class ModelBuffer{
   constructor(kind){this.kind=kind;this.length=0;this.data=null;this.size=0}
   grow(end){
     let size=this.size||96
     while(size<end)size*=2
     const f=scratchArray(this.kind,size)
     if(this.data){f.set(this.data);stash(this.kind,this.data)}
     this.data=f;this.size=size
   }
   reserve(add){
     let end=this.length+add
     if(end>this.size)this.grow(end)
     this.length=end
     return this.data
   }
   append(b){
     if(!b.length)return
     const i=this.length
     this.reserve(b.length).set(b.data.subarray(0,b.length),i)
   }
   offset(src,count,delta){
     if(!count)return
     const i=this.length,d=this.reserve(count)
     for(let j=0;j<count;j++)d[i+j]=src[j]+delta
   }
   push(a,b,c,d,e,f,g,h,j){
     const start=this.length,n=arguments.length
     const dest=this.reserve(n)
     if(!n)return start
     dest[start]=a
     if(n>=3){dest[start+1]=b;dest[start+2]=c}
     if(n>=6){dest[start+3]=d;dest[start+4]=e;dest[start+5]=f}
     if(n===9){dest[start+6]=g;dest[start+7]=h;dest[start+8]=j}
     else if(n!==6&&n!==3&&n!==1)for(let i=0;i<n;i++)dest[start+i]=arguments[i]
     return this.length
   }
   normalized(signed){
     const n=this.length,src=this.data
     const dest=signed?new Int8Array(n):new Uint8Array(n)
     if(signed){
      for(let i=0;i<n;i++)dest[i]=Math.round(Math.min(1,Math.max(-1,src[i]))*127)
     }else{
      for(let i=0;i<n;i++){
       if(src[i]>1.000001||src[i]<0)return new T.BufferAttribute(this.finish(Float32Array),3)
       dest[i]=Math.round(src[i]*255)
      }
     }
     return new T.BufferAttribute(dest,3,true)
   }
   finish(type){
     const out=new type(this.length)
     if(this.length)out.set(this.data.subarray(0,this.length))
     return out
   }
   recycle(){stash(this.kind,this.data);this.data=null;this.size=this.length=0}
 }
 function staticBounds(g){
   const p=g.attributes.position.array,box=new T.Box3()
   let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
   for(let j=0;j<p.length;j+=3){
      const x=p[j],y=p[j+1],z=p[j+2]
      x0=Math.min(x0,x);x1=Math.max(x1,x)
      y0=Math.min(y0,y);y1=Math.max(y1,y)
      z0=Math.min(z0,z);z1=Math.max(z1,z)
   }
   box.min.set(x0,y0,z0);box.max.set(x1,y1,z1)
   g.boundingBox=box
   const s=new T.Sphere(),c=box.getCenter(s.center)
   let r2=0
   for(let j=0;j<p.length;j+=3){
     const x=c.x-p[j],y=c.y-p[j+1],z=c.z-p[j+2]
     r2=Math.max(r2,x*x+y*y+z*z)
   }
   s.radius=Math.sqrt(r2);g.boundingSphere=s
 }
 export class Yard{`)
 patch('this.xyz=[];this.rgb=[];this.norm=[];this.idx=[]','this.xyz=new ModelBuffer(0);this.rgb=new ModelBuffer(1);this.norm=new ModelBuffer(1);this.idx=new ModelBuffer(2)')
 patch(` for(let i=0;i<att.position.count;i++){
 vec.fromBufferAttribute(att.position,i).applyMatrix4(mat)
 this.xyz.push(vec.x,vec.y,vec.z)
 vec.fromBufferAttribute(att.normal,i).applyNormalMatrix(normal)
 this.norm.push(vec.x,vec.y,vec.z)
 this.rgb.push(co.r,co.g,co.b)
 }
 if(g.index){const idx=g.index.array;for(let i=0;i<idx.length;i++)this.idx.push(idx[i]+start)}
 else for(let i=0;i<att.position.count;i++)this.idx.push(start+i)`,`
 const count=att.position.count,span=count*3
 const a=this.xyz.reserve(span),b=this.norm.reserve(span),t=this.rgb.reserve(span)
 let j=start*3
 const A=att.position,N=att.normal
 if(!A.normalized&&!N.normalized&&A.itemSize===3&&N.itemSize===3&&!A.isInterleavedBufferAttribute&&!N.isInterleavedBufferAttribute){
   const M=mat.elements,R=normal.elements,P=A.array,H=N.array
   const red=co.r,green=co.g,blue=co.b
   for(let i=0;i<span;i+=3,j+=3){
     const x=P[i],y=P[i+1],z=P[i+2],q=1/(M[3]*x+M[7]*y+M[11]*z+M[15])
     a[j]=(M[0]*x+M[4]*y+M[8]*z+M[12])*q
     a[j+1]=(M[1]*x+M[5]*y+M[9]*z+M[13])*q
     a[j+2]=(M[2]*x+M[6]*y+M[10]*z+M[14])*q
     const u=H[i],v=H[i+1],w=H[i+2]
     const nx=R[0]*u+R[3]*v+R[6]*w,ny=R[1]*u+R[4]*v+R[7]*w,nz=R[2]*u+R[5]*v+R[8]*w
     const inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
     b[j]=nx*inv;b[j+1]=ny*inv;b[j+2]=nz*inv
     t[j]=red;t[j+1]=green;t[j+2]=blue
   }
 }else{
   for(let i=0;i<count;i++,j+=3){
     vec.fromBufferAttribute(A,i).applyMatrix4(mat).toArray(a,j)
     vec.fromBufferAttribute(N,i).applyNormalMatrix(normal).toArray(b,j)
     t[j]=co.r;t[j+1]=co.g;t[j+2]=co.b
   }
 }
 if(g.index){const idx=g.index.array;this.idx.offset(idx,idx.length,start)}
 else{const first=this.idx.length,d=this.idx.reserve(count);for(let i=0;i<count;i++)d[first+i]=start+i}`)
 patch(` mesh(material,name=''){
 const g=new T.BufferGeometry()
 for(const [key,a] of [['position',this.xyz],['normal',this.norm],['color',this.rgb]])g.setAttribute(key,new T.Float32BufferAttribute(a,3))
 g.setIndex(this.idx);g.computeBoundingBox();g.computeBoundingSphere()`,` recycle(){
   this.xyz.recycle();this.norm.recycle();this.rgb.recycle();this.idx.recycle()
 }
 mesh(material,name=''){
 const g=new T.BufferGeometry()
 const slim=pocket&&this.xyz.length>=30000
 g.setAttribute('position',new T.BufferAttribute(this.xyz.finish(Float32Array),3))
 g.setAttribute('normal',slim?this.norm.normalized(true):new T.BufferAttribute(this.norm.finish(Float32Array),3))
 g.setAttribute('color',slim?this.rgb.normalized(false):new T.BufferAttribute(this.rgb.finish(Float32Array),3))
 let index=Uint16Array
 if(this.xyz.length>=65535*3){
   const a=this.idx.data
   for(let i=0;i<this.idx.length;i++)if(a[i]>=65535){index=Uint32Array;break}
 }
 g.setIndex(new T.BufferAttribute(this.idx.finish(index),1))
 this.recycle();staticBounds(g)`)
}
