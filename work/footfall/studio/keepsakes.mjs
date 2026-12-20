// An unlit glass setting for each of the fifty playable islands. These are
// derived from the player's own passport; they never create save records.
import * as T from 'three'
import {object,swatch as p,tau,pi,S,C,polar,rng} from './dockyard.mjs'
const tint=[0xff8034,0xff547c,0x9870ff,0x00ccff,0x2fdb93]
const angle=n=>(n-24.5)*.0836
const pos=(n,r,z)=>[r*S(angle(n)),188+r*C(angle(n)),z]
const v=new T.Vector3(),q=new T.Quaternion(),size=new T.Vector3(),mx=new T.Matrix4()
function instances(parent,g,name,count=50){
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
 const obj=new T.InstancedMesh(g,mat,count)
 obj.name=name;obj.frustumCulled=false;obj.visible=false;obj.count=0
 parent.add(obj)
 return obj
}
function put(m,xyz,w,h,d,color){
 const i=m.count++
 m.setMatrixAt(i,mx.compose(v.fromArray(xyz),q,size.set(w,h,d)))
 m.setColorAt(i,new T.Color(color))
}
function refresh(m){
 m.instanceMatrix.needsUpdate=true
 if(m.instanceColor)m.instanceColor.needsUpdate=true
 m.visible=m.count>0
}
export function keepsakes(port,crown,mat,islands){
 object(crown,mat,'風見帆・旅券の灯台座',b=>{
  b.path(0x6295ad,Array.from({length:50},(_,k)=>pos(k,118.9,18)),.82,160,6)
  for(let i=0;i<50;i++){
   const [x,y,z]=pos(i,118.9,18)
   b.in(x,y,z,0,()=>{
    b.cyl(p.china,0,0,0,3.26,3.26,3.51,10,0,0,pi/2)
    b.tor(i%10?0x6696a5:p.gold,0,0,1.54,3.22,.69,true,16,5)
    b.ball(0x93c3ce,0,0,1.81,2.78,2.78,1.08,10)
    if(i%10===0||i===49)b.rod(p.gold,[0,3,0],[0,8.02,0],.66)
   },-angle(i))
  }
 })
 const stones=instances(crown,new T.DodecahedronGeometry(1,0),'旅券の宝石')
 const cores=instances(crown,new T.SphereGeometry(1,9,6),'帰港の灯')
 const islandRings=instances(port,new T.TorusGeometry(1,.037,5,42).rotateX(pi/2),'島にともる灯')
 const signal=instances(port,new T.OctahedronGeometry(1),'街の星')
 const g=new T.BufferGeometry(),spots=new Float32Array(50*3)
 g.setAttribute('position',new T.BufferAttribute(spots,3));g.setDrawRange(0,0)
 const soft=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{scale:{value:1}},
  vertexShader:`uniform float scale;
   void main(){vec4 pt=modelViewMatrix*vec4(position,1.);
    gl_PointSize=clamp(scale/max(1.,-pt.z),5.,110.);
    gl_Position=projectionMatrix*pt;}`,
  fragmentShader:`void main(){vec2 px=(gl_PointCoord-.5)*2.;float d=dot(px,px);
    float beam=exp(-d*6.)*.62+.93*exp(-d*40.)+.21*exp(-27.*min(abs(px.x),abs(px.y)))*max(0.,1.-d);
    gl_FragColor=vec4(1.,.878,.477,beam);}`})
 const lights=new T.Points(g,soft);lights.name='灯火の光芒';lights.frustumCulled=false;crown.add(lights)
 let flags=[],key=''
 function apply(set){
  const active=[...set].filter(id=>id>=0&&id<50).sort((a,b)=>a-b)
  const next=active.join(',')
  if(next===key)return
  key=next;flags=active
  for(const m of [stones,cores,islandRings,signal])m.count=0
  for(let i=0;i<active.length;i++){
   const n=active[i],town=islands[n],c=tint[Math.floor(n/10)]
   put(stones,pos(n,118.9,21.05),4.74,4.74,3.41,c)
   put(cores,pos(n,118.9,23.46),2.44,2.44,2.56,0xffffcd)
   const r=town.r*1.108
   put(islandRings,[town.x,town.y-.111*r,town.z],r,r,r,0xffbc28)
   put(signal,[town.x,town.y+town.r*2.17,town.z],r*.21,r*.288,r*.21,0xffbe29)
   spots.set(pos(n,118.9,26.38),i*3)
  }
  for(const m of [stones,cores,islandRings,signal])refresh(m)
  g.setDrawRange(0,active.length);g.attributes.position.needsUpdate=true
 }
 return {apply,update(t,cam){
  if(!flags.length)return
  soft.uniforms.scale.value=13.6*(globalThis.innerHeight||830)*cam.projectionMatrix.elements[5]
  for(const [j,n]of flags.entries()){
   const {x,y,z,r}=islands[n],h=2.19+.061*S(t*1.46+j*2.4)
   mx.makeScale(r*.21,r*.318,r*.21).setPosition(x,y+r*h,z)
   signal.setMatrixAt(j,mx)
  }
  signal.instanceMatrix.needsUpdate=true
 }}
}
