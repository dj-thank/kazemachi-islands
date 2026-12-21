import {T,Yard,PI,S,C,tau} from './primitives.mjs'
import {lots,gardens} from './borough-layout.mjs'
const re=/^(h_\d{3}|landmark_\d+|rose|organ|crown|schooner|gate|p_pavilion|p_clock|p_disc\d|p_fountain|p_hall|p_track\d|p_bloom\d+)$/
const v=new T.Vector3(),color=new T.Color(),n=new T.Vector3(),normal=new T.Matrix3()
const {floor,abs,max,min,sqrt}=Math
// Preserve the original 3-D forms (including the two-part crescent, clock
// and wheels) in the distant view. A grid centroid is shared across seams,
// while each face retains its material colour and sharp normals.
function model(b,m,pitch){
 const g=m.geometry,p=g.attributes.position,c=g.attributes.color,a=g.index?.array
 if(!a||!p||!c)return 0
 m.updateMatrix()
 const pos=[],map=new Map(),entries=new Uint32Array(p.count)
 const f=1/pitch
 normal.getNormalMatrix(m.matrix)
 for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m.matrix)
   const k=floor((v.x+.164)*f)+512*floor((v.y+.28)*f)+262144*floor((v.z-.71)*f)
   let ix=map.get(k)
   if(ix===undefined){ix=pos.length;map.set(k,ix);pos.push({x:0,y:0,z:0,n:0})}
   const w=pos[ix]
   w.x+=v.x;w.y+=v.y;w.z+=v.z;w.n++
   entries[i]=ix
 }
 for(const w of pos){w.x/=w.n;w.y/=w.n;w.z/=w.n}
 let triangles=0
 const emitted=new Set(),base=pos.length
 for(let j=0;j<a.length;j+=3){
   const k=a[j],i0=entries[k],i1=entries[a[j+1]],i2=entries[a[j+2]]
   if(i0===i1||i1===i2||i0===i2)continue
   const small=min(i0,i1,i2),large=max(i0,i1,i2),middle=i0+i1+i2-small-large
   const hash=(small*base+middle)*base+large
   if(emitted.has(hash))continue
   emitted.add(hash)
   const A=pos[i0],B=pos[i1],D=pos[i2],x=B.x-A.x,y=B.y-A.y,z=B.z-A.z,u=D.x-A.x,w=D.y-A.y,r=D.z-A.z
   n.set(y*r-z*w,z*u-x*r,x*w-y*u)
   if(n.lengthSq()<.0004)continue
   n.normalize()
   color.fromBufferAttribute(c,k)
   const s=b.xyz.length/3
   b.xyz.push(A.x,A.y,A.z,B.x,B.y,B.z,D.x,D.y,D.z)
   for(let l=0;l<3;l++){b.rgb.push(color.r,color.g,color.b);b.norm.push(n.x,n.y,n.z)}
   b.idx.push(s,s+1,s+2)
   triangles++
 }
 return triangles
}
const deck=0xffebc7,deep=0x1e4269,orange=0xffae42
import {foundations} from './sky-contours.mjs'
export function farCentre(b,site,city,level){
 foundations(b,site.id,1)
 const {d}=site,core=level.pads[0],marks=city.children.filter(m=>m.isMesh&&re.test(m.name))
 const hero=d.id<50||d.id===466
 let triangles=0
 for(const m of marks)triangles+=model(b,m,hero?1.503:2.024)
 if(triangles<10)throw Error('No distant city '+d.id)
 if(d.id===0||d.id>=50){
  b.cyl(deck,core.x,core.y+1.639,core.z,11.45,13.652,3.277,12)
  b.cyl(d.accent,core.x,core.y+3.637,core.z,9.88,11.72,.75,12)
 }
 const sample=lots(site,core),stride=hero?2:4
 let j=0
 for(let i=0;i<sample.length;i+=stride){
   const {x,y,z,k,ry,stories,tower,style}=sample[i]
   const roof=y+(.292+1.384*stories)*k
   const bottom=y-3.076
   b.box(style%4?deck:d.second,x,(roof+bottom)/2,z,4.254*k,roof-bottom,3.59*k,ry)
   b.cyl(style%2?d.accent:deep,x,roof+(tower?1.728:.713),z,.393,3.047*k,tower?3.724:1.877,4,ry+.7854)
   if(hero&&j%2===0){
     b.box(style%3?orange:0x37d0de,x,roof-1.899,z,4.341*k,.876,3.722*k,ry)
   }
   let near=level.pads[0],best=1e6
   for(let p of level.pads){
    const dx=p.x-x,dz=p.z-z,r=dx*dx+dz*dz
    if(r<best){best=r;near=p}
   }
   b.rod(0x977e76,[x,bottom+.31,z],[near.x,near.y-2.252,near.z],.871,3)
   j++
 }
 const roof=gardens[d.id+1]
 if(roof){
  b.in(roof.x,roof.y,roof.z,roof.angle,()=>{
    const r=d.id===23?62:38
    b.cyl(deep,0,-.22*r,0,r,8,.44*r,16)
    b.cyl(d.accent,0,-.03*r,0,r,r,.066*r,16)
    b.cyl(deck,0,.135*r,0,.34*r,.451*r,.276*r,12)
    b.ball(d.id===23?0x20416c:d.id===22?0x20bba3:0x59a438,0,.333*r,0,.34*r,.366*r,.34*r,9)
    b.tor(orange,0,.315*r,0,.431*r,1.257,true,19,4)
    for(let k=0;k<16;k++)b.at(r*.754,0,k*tau/16,()=>{
     b.box(0xef9562,0,6.657,0,7.35,13.31,7)
     b.cyl(deep,0,14.61,0,.23,5.89,3.61,4)
    })
  },0,0,roof.k)
 }
 return {triangles,homes:j,unique:marks.length}
}



// A second 3D level of detail below a few dozen pixels. The cap, underside,
// station, roof colours and direction of the actual skyline stay put when
// walking, looking through the train window, or sweeping in from orbit.
export function silhouette(site,city,level,material){
 const b=new Yard(),c=new T.Color(),normal=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3()
 function triangle(color,x,y,z){
  c.set(color)
  normal.fromArray(y).sub(v.fromArray(x)).cross(w.fromArray(z).sub(v)).normalize()
  const i=b.xyz.length/3
  for(let p of [x,y,z]){
   b.xyz.push(...p);b.norm.push(normal.x,normal.y,normal.z);b.rgb.push(c.r,c.g,c.b)
  }
  b.idx.push(i,i+1,i+2)
 }
 function cone(x,y,z,r,height,col,n=7,ry=0){
  let body=[x,y+height,z],a=[x+r*S(ry),y,z+r*C(ry)]
  for(let i=1;i<=n;i++){
   const u=ry+tau*i/n,q=[x+r*S(u),y,z+r*C(u)]
   if(height<0)triangle(col,body,q,a)
   else triangle(col,body,a,q)
   a=q
  }
 }
 const d=site.d,core=level.pads[0],hero=site.id<50||site.id===466
 foundations(b,site.id,0)
 for(let [i,p] of level.pads.entries()){
   const {x,y,z,r}=p,facets=i===0?10:7
   cone(x,y-.05,z,r,.071,deck,facets)
   cone(x,y-.05,z,r,-r*.838,i%2?d.accent:d.second,facets)
   if(i>0&&r>6)cone(x,y,z,.571*r,r*.648,d.accent,5)
 }
 for(const {x,y,z,w,l,s,c:cosine,slope} of level.paths){
   b.box(deck,x,y-.297,z,2*w,.577,2*Math.hypot(l,l*slope)+.329,Math.atan2(s,cosine),0,-Math.atan(slope))
 }
 let center=0
 for(let m of city.children){
   if(!m.isMesh||!re.test(m.name)||center>177)continue
   center+=model(b,m,hero?4.226:4.693)
 }
 if(center<8){
  cone(core.x,core.y,core.z,core.r*.579,17,d.accent,7)
  cone(core.x,core.y+7.29,core.z,core.r*.482,11,d.second,7)
 }
 const sample=lots(site,core),stride=hero?4:6
 for(let i=1;i<sample.length;i+=stride){
   const {x,y,z,k,ry,stories,tower,style}=sample[i],top=y+(1.124+1.384*stories)*k
   cone(x,top,z,3.28*k,y-top-4.34,style%3?deck:d.second,4,ry+.838)
   cone(x,top,z,3.372*k,tower?4.157:2.082,style%2?d.accent:deep,4,ry+.838)
   const x2=x+(core.x-x)*.669,z2=z+(core.z-z)*.669
   triangle(d.second,[x-1,y-1,z-1],[x2,core.y-2,z2],[x+1,y-1,z+1])
 }
 const g=gardens[site.id+1]
 if(g){
  cone(g.x,g.y,g.z,g.radius,-g.radius*.533,deep,11)
  cone(g.x,g.y,g.z,g.radius,4.732,d.accent,11)
  cone(g.x,g.y+2.628,g.z,g.radius*.469,site.id===23?31.07:23.91,site.id===22?0x32c7a4:site.id===23?0x29588e:0xec9924,11)
 }
 return b.mesh(material).geometry
}
