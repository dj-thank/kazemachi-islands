// The tiny travellers are 3D when seen close and dots of colour in the
// distance. Their four control points come from the actual landing sites.
import * as T from 'three'
import {V,polar,S,C,tau,rng,ribbon} from './dockyard.mjs'
// A tiny flock uses the same indexed mesh for every traveller. The rim,
// bib and wings still read at a few pixels. The wingtips move in the
// local flight frame and never face the camera as flat sprites.
function windChick(g){
 const points=[],parts=[],indices=[]
 function p(x,y,z,k=0){points.push(x,y,z);parts.push(k);return parts.length-1}
 function tri(a,b,c){indices.push(a,b,c)}
 const bottom=p(0,-.63,-.1,.41),top=p(0,.88,.035,.17)
 const belt=[],head=[]
 for(let i=0;i<6;i++){
  const a=i*tau/6
  belt.push(p(S(a)*.618,-.297,C(a)*.663,i===0?.66:.02))
  head.push(p(S(a)*.609,.43,C(a)*.628,i===0?.17:.037))
 }
 for(let i=0;i<6;i++){
  const k=(i+1)%6
  tri(bottom,belt[k],belt[i]);tri(belt[i],belt[k],head[k])
  tri(belt[i],head[k],head[i]);tri(head[i],head[k],top)
 }
 for(const s of [-1,1]){
  const lead=p(s*.415,.17,.29,.05),tail=p(s*.437,-.185,-.38,.23)
  const tip=p(1.123*s,.314,-.469,1),fold=p(.76*s,-.043,-.514,.31)
  tri(lead,tail,tip);tri(tip,tail,fold)
  tri(p(.212*s,.33,.56,2),p(.315*s,.132,.501,2),p(.153*s,.145,.599,2))
 }
 tri(p(.127,.132,.647,3),p(-.127,.132,.647,3),p(0,-.025,.884,3))
 tri(p(-.291,-.243,-.326,.1),p(.287,-.197,-.343,.3),p(0,.241,-1.118,.04))
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('wingPart',new T.Float32BufferAttribute(parts,1))
 g.setIndex(indices)
}
function flightMesh(root,rows){
 const g=new T.InstancedBufferGeometry(),tick={value:0}
 windChick(g)
 const names=[['k0',3],['k1',3],['k2',3],['k3',3],['seed',4],['tint',3]]
 const stride=names.reduce((v,k)=>v+k[1],0)
 const data=new T.InstancedInterleavedBuffer(new Float32Array(rows),stride)
 let offset=0
 for(const [key,n] of names){
  g.setAttribute(key,new T.InterleavedBufferAttribute(data,n,offset));offset+=n
 }
 g.instanceCount=rows.length/stride
 const mat=new T.ShaderMaterial({
 uniforms:{clock:tick,skyColor:{value:root.parent.fog?.color||new T.Color(0xf4fbff)}},side:T.DoubleSide,
 vertexShader:`
 attribute vec3 k0,k1,k2,k3,tint;
 attribute float wingPart;
 attribute vec4 seed;
 uniform float clock;
 uniform vec3 skyColor;
 varying vec3 paint;
 void main(){
  float t=fract(seed.x+seed.y*clock);
  float q=1.-t;
  vec3 loc=k0*q*q*q+3.*k1*t*q*q+3.*k2*t*t*q+k3*t*t*t;
  vec3 dir=normalize((k1-k0)*q*q+2.*(k2-k1)*q*t+(k3-k2)*t*t)*sign(seed.y);
  vec3 side=normalize(cross(dir,vec3(0.,1.,.0001)));
  vec3 up=cross(side,dir);
  float a=seed.w+t*25.3;
  loc+=(side*sin(a)+up*cos(1.21*a))*sin(t*3.14159)*seed.z*1.74;
  vec4 pt=modelViewMatrix*vec4(loc,1.);
  float dist=-pt.z;
  float scale=seed.z*smoothstep(0.,.064,min(t,q))*smoothstep(15.,131.,dist);
  float ratio=mod(seed.w*7.,1.);
  float flap=wingPart==1.0?.462*sin(clock*(6.2+ratio)+seed.w):0.;
  vec3 local=side*position.x*(.79+ratio*.26)+dir*position.z*(1.25-ratio*.44)+up*(position.y+flap)*.94;
  gl_Position=projectionMatrix*(pt+modelViewMatrix*vec4(local*scale,0.));
  vec3 dye=wingPart==2.?vec3(.04,.12,.2):wingPart==3.?vec3(1.,.55,.045):mix(tint,vec3(1.),wingPart*.77);
  paint=mix(dye*(.88+.295*position.y),skyColor,smoothstep(390.,2600.,dist)*.95);
 }`,fragmentShader:`varying vec3 paint;void main(){
  gl_FragColor=vec4(paint,1.);
  #include <colorspace_fragment>
 }`})
 const group=new T.Mesh(g,mat)
 group.name='街と大環線を渡る渡り人';group.frustumCulled=false;root.add(group)
 return {count:g.instanceCount,step(t){tick.value=t;mat.uniforms.skyColor.value=root.parent.fog.color}}
}
export function riverTraffic(root,links){
 const rows=[],rand=rng(53435)
 const put=(p,q,r,s,n,k,width,pace,size,mono=.69)=>{
  const color=new T.Color()
  function perturb(l){return V((rand()-.5)*l,(rand()-.5)*l,(rand()-.5)*l)}
  for(let j=0;j<n;j++){
   const bundle=j%9===1?2.36:j%8===0?.57:1.06
   const u=width*bundle
   const off=perturb(u)
   const length=.46+rand()**2*.97
   color.set(rand()<mono?k:ribbon[Math.floor(rand()*12)])
   rows.push(...p.clone().add(perturb(u*.23)).toArray(),...q.clone().add(off).add(perturb(u)).toArray(),
    ...r.clone().add(off).add(perturb(u)).toArray(),...s.clone().add(perturb(u*.43)).toArray(),
    rand(),pace*(.64+rand()*.71)*(rand()<.36?-1:1),size*length,rand()*19,...color.toArray())
  }
 }
 for(const link of links){
  const pts=link.track.points,near=link.dest<50
  const p=pts[0],s=pts.at(-1),q=pts[1],r=pts.at(-2)
  const len=p.distanceTo(s)
  put(p,q,r,s,near?41:len<130?8:20,link.color,near?21:14,Math.min(.126,18/Math.max(42,len)),near?1.33:1.65,.79)
 }
 // Families of avatars drift in deep, loosely braided arcs above the city.
 const groups=[
  [-.967,462,29,-.454,413,280,-1.9,814,305,0x83d90c],
  [.997,452,103,1.22,664,319,2.58,716,181,0xf64679],
  [-1.41,395,143,-.993,517,219,-.685,693,124,0x099edc],
  [.878,651,19,.91,453,-86,2.161,628,-108,0xff9215],
  [1.777,487,71,2.771,562,249,-3.184,610,302,0x5a64ef],
  [-.317,433,-71,-.516,603,-94,-1.71,537,152,0x00c5bd],
  [1.445,391,-13,.942,543,-213,.746,974,-75,0x8943e5],
  [4.021,692,47,4.032,612,-274,2.392,714,-262,0xf5bf0b]
 ]
 for(const [a,r,h,b,w,y,c,v,z,k]of groups){
  const from=V(...polar(r,h,a)),to=V(...polar(v,z,c))
  const centre=V(...polar(w,y,b))
  const A=centre.clone().lerp(from,.17),B=centre.clone().lerp(to,.09)
  for(const u of [A,B])u.y+=.42*(u.y-(h+z)*.5)
  put(from,A,B,to,378,k,80,.018,2.1,.79)
 }
 return flightMesh(root,rows)
}
