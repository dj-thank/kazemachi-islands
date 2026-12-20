import * as T from 'three';
import {windbreak,brow,navStripe} from './aurora-express.mjs'
import {cabinCast} from './compartment.mjs'
import {Yard} from './primitives.mjs';

// All positions belong to the supplied parent. Vehicle local +Z is forward.
const PI=Math.PI,TAU=PI*2,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const C={ivory:0xfff1d0,teal:0x08b9b5,deep:0x006a77,gold:0xf3bd57,dark:0x123845,glass:0x133f55,coral:0xf37b5d,light:0xffefac};
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};

function makeRoute(){
 const entry=new T.CubicBezierCurve3(V(0,5,-76),V(0,0,-54),V(0,0,-25),V(0,0,0));
 const exit=new T.CubicBezierCurve3(V(14,0,0),V(14,0,32),V(14,10,59),V(14,20,100));
 const raw=f=>f<.25?entry.getPoint(f/.25):f<.75?(()=>{const a=(f-.25)/.5*TAU;return V(14*(a-Math.sin(a))/TAU,22*(1-Math.cos(a)),22*Math.sin(a))})():exit.getPoint((f-.75)/.25);
 const pts=[],ss=[0],N=2200;let len=0;
 for(let i=0;i<=N;i++){pts.push(raw(i/N));if(i){len+=pts[i].distanceTo(pts[i-1]);ss.push(len)}}
 const point=s=>{
  if(s<0)return pts[0].clone().addScaledVector(pts[1].clone().sub(pts[0]).normalize(),s);
  if(s>len)return pts[N].clone().addScaledVector(pts[N].clone().sub(pts[N-1]).normalize(),s-len);
  let lo=0,hi=N;while(hi-lo>1){const k=(lo+hi)>>1;if(ss[k]<s)lo=k;else hi=k}
  return pts[lo].clone().lerp(pts[hi],(s-ss[lo])/(ss[hi]-ss[lo]||1));
 };
 const frame=s=>{
  const p=point(s),tangent=point(s+.04).sub(point(s-.04)).normalize();
  let right=V(1,0,0),up=tangent.clone().cross(right).normalize();right=up.clone().cross(tangent).normalize();
  // Small purposeful banking on the rising exit, full inversion through the loop.
  const b=-.25*smooth((s-ss[1650])/60)*Math.sin(PI*clamp((s-ss[1650])/(len-ss[1650]),0,1));
  if(b){const r=right.clone(),u=up.clone();right=r.clone().multiplyScalar(Math.cos(b)).addScaledVector(u,Math.sin(b));up=u.clone().multiplyScalar(Math.cos(b)).addScaledVector(r,-Math.sin(b));up.normalize();right.normalize()}
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,tangent));
  return {p,q,tangent,up,right};
 };
 const start=22,travel=len-44;
 return {len,point,frame,start,travel,toS:u=>start+travel*clamp(u,0,1),loopU:[(ss[550]-start)/travel,(ss[1650]-start)/travel],topU:(ss[1100]-start)/travel};
}

function hull(sections){
 const pos=[],idx=[],n=40;
 for(let j=0;j<sections.length;j++){
  const [z,w,cy,h]=sections[j];
  for(let k=0;k<=n;k++){const a=TAU*k/n;pos.push(Math.cos(a)*w,cy+Math.sin(a)*h,z);if(j&&k){const t=j*(n+1)+k;idx.push(t-n-2,t,t-1,t-n-2,t-n-1,t)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function wingGeometry(sign){
 const plan=[[0,-1.40],[1.1,-1.72],[5.9,-3.4],[7.2,-2.65],[6.85,-2.15],[2.0,.85],[0,1.20]],pts=plan.map(([x,z])=>V(sign*x,0,z));
 const shape=new T.Shape(plan.map(([x,z])=>new T.Vector2(x,z)));
 const geo=new T.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.10,bevelThickness:.055,curveSegments:2});
 geo.rotateX(PI/2);geo.scale(sign,1,1);geo.computeVertexNormals();
 return {geo,pts};
}
function makeCar(parent,materials,{rear=false}={}){
 const root=new T.Group();parent.add(root);root.name=rear?'そらいろ線・展望客車':'そらいろ線・飛翔展望特急';
 const add=(geo,mat,p=V())=>{const m=new T.Mesh(geo,mat);m.position.copy(p);root.add(m);return m};
 const solid=new Yard(),metal=new Yard(),glow=new Yard();
 add(hull([[-4.55,.06,1.38,.07],[-4.36,1.12,1.43,.58],[-3.75,1.52,1.45,.73],[2.95,1.52,1.45,.73],[3.95,1.30,1.45,.66],[4.72,.55,1.48,.37],[4.93,.02,1.50,.04]]),materials.teal);
 add(hull([[-4.45,.03,3.46,.04],[-4.1,1.13,3.66,.26],[-3.55,1.48,3.75,.43],[2.75,1.48,3.75,.43],[3.55,1.27,3.65,.35],[4.12,.03,3.36,.05]]),materials.ivory);
 // A generous curved front glass, set between the rounded prow and roof.
 add(hull(brow),materials.wind);
 windbreak(solid,metal,glow,C,rear);
 solid.box(C.deep,0,.94,-.3,2.6,.32,7.7);
 solid.box(C.ivory,0,2.18,-.44,2.93,.14,7.3);
 solid.box(C.dark,0,2.20,-.45,2.62,.07,7.25);
 // Brass shoulder belts and the luminous roof line are continuous, not decals.
 for(const side of [-1,1]){
  metal.rod(C.gold,[side*1.50,2.12,-3.67],[side*1.50,2.12,3.14],.055,10);
  metal.rod(C.gold,[side*1.47,3.50,-3.56],[side*1.47,3.50,2.85],.049,10);
  glow.rod(0x7df8e8,[side*1.50,3.66,-3.45],[side*1.50,3.66,2.85],.024,8);
  for(let j=0;j<5;j++){
   const z=-2.90+j*1.39;
   const win=new T.Mesh(new T.BoxGeometry(.025,1.18,1.17),materials.window);win.position.set(side*1.485,2.85,z);root.add(win);
   for(const dz of [-.66,.66])metal.rod(C.gold,[side*1.50,2.21,z+dz],[side*1.50,3.50,z+dz],.044,8);
   solid.box(C.ivory,side*1.46,2.84,z+.66,.15,1.34,.13);
   // One articulated window guest per seat. Keep all sections of
   // the sill exposed so that the sun can flash along the carriage.
  }
  // Very large fore lamps and substantial gold housings.
  metal.cyl(C.gold,side*.99,1.60,4.18,.31,.31,.19,32,0,0,PI/2);
  glow.ball(C.light,side*.99,1.60,4.30,.245,.245,.065,24);
  solid.cyl(C.deep,side*.99,1.6,4.18,.355,.355,.18,32,0,0,PI/2);
  metal.rod(C.gold,[side*1.00,2.21,3.50],[side*.53,2.28,4.55],.054,9);
  // Three golden feather ornaments at each cheek.
  for(let k=0;k<3;k++)metal.rod(C.gold,[side*.15,1.72+k*.10,4.88],[side*(.65+k*.18),1.72+k*.10,4.45-k*.11],.035,9);
  // Observation balcony door at the tail.
  metal.rod(C.gold,[side*.90,2.16,-4.32],[side*.90,3.29,-4.15],.043,9);
 }
 // Front emblem and a crown of roof vents.
 metal.cyl(C.gold,0,1.84,4.89,.23,.23,.06,32,0,0,PI/2);glow.ball(C.light,0,1.84,4.94,.15,.15,.045,16);
 for(let k=0;k<9;k++)metal.box(C.gold,0,4.17,-2.55+k*.58,.85,.037,.08);
 solid.box(C.deep,0,3.12,-4.22,1.75,.87,.11);
 solid.box(C.teal,0,1.67,-4.25,2.01,.70,.12);
 for(let i=0;i<4;i++)metal.rod(C.gold,[-1.28+i*.85,1.15,-4.43],[-1.28+i*.85,2.17,-4.43],.035,9);
 metal.rod(C.gold,[-1.28,2.17,-4.43],[1.28,2.17,-4.43],.045,10);
 const wheelRoots=[];
 for(const z of [-2.68,2.62]){
  solid.box(C.dark,0,.70,z,2.65,.23,1.62);
  for(const s of [-1,1]){
   const wheels=new T.Group();wheels.position.set(s*1.12,.51,z);wheels.userData.railOffset={x:s*1.12,z};root.add(wheels);wheelRoots.push(wheels);
   const b=new Yard();
   for(const dz of [-.46,.46]){
    b.cyl(C.dark,0,0,dz,.42,.42,.29,26,0,PI/2);
    b.cyl(C.gold,s*.17,0,dz,.29,.29,.06,26,0,PI/2);
    b.cyl(C.deep,s*.205,0,dz,.17,.17,.07,24,0,PI/2);
    b.cyl(C.ivory,s*.25,0,dz,.085,.085,.035,20,0,PI/2);
   }
   b.rod(C.gold,[s*.27,0,-.46],[s*.27,0,.46],.068,10);
   wheels.add(b.mesh(materials.details,'金輪の台車'));
   metal.rod(C.dark,[s*1.05,.90,z-.60],[s*1.05,.90,z+.60],.16,12);
  }
 }
 const play=cabinCast(root,solid,glow,metal,rear);
 root.add(solid.mesh(materials.details,'曲面車体の骨格'));root.add(metal.mesh(materials.metal,'真鍮の縁と紋章'));root.add(glow.mesh(materials.glow,'大灯と宝飾の光'));
 const wings=[];
 for(const sign of [-1,1]){
  const pivot=new T.Group();pivot.position.set(sign*1.34,1.70,-.55);root.add(pivot);wings.push({pivot,sign});
  const {geo,pts}=wingGeometry(sign);pivot.add(new T.Mesh(geo,materials.ivory));
  const wb=new Yard();navStripe(wb,sign);
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];wb.rod(C.gold,[a.x,.12,a.z],[b.x,.12,b.z],.047,10)}
  for(let j=0;j<4;j++)wb.rod(C.teal,[sign*(.6+j*.5),.12,.50-j*.20],[sign*(3.3+j*.8),.12,-2.0-j*.22],.10-j*.014,10);
  wb.rod(C.gold,[0,.18,-.4],[sign*6.6,.18,-2.72],.045,9);
  pivot.add(wb.mesh(materials.metal,'空を撫でる黄金の翼'));
  const tip=new T.Mesh(new T.SphereGeometry(.13,12,8),materials.glow);tip.position.set(sign*6.9,.18,-2.60);pivot.add(tip);
 }
 return {root,wings,wheelRoots,play};
}

export function createRail(parent,options={}){
 const root=new T.Group();root.name='そらいろ線・空へ組み上がる軌道';parent.add(root);
 const route=makeRoute(),materials={
  teal:new T.MeshStandardMaterial({color:C.teal,metalness:.40,roughness:.25}),
  ivory:new T.MeshStandardMaterial({color:C.ivory,metalness:.20,roughness:.30,side:T.DoubleSide}),
  wind:new T.MeshStandardMaterial({color:0x165874,emissive:0x10314a,metalness:.41,roughness:.2}),
  window:new T.MeshPhysicalMaterial({color:0x4bc8da,metalness:.18,roughness:.08,transparent:true,opacity:.147,depthWrite:false,side:T.DoubleSide}),
  details:new T.MeshStandardMaterial({vertexColors:true,metalness:.22,roughness:.42,side:T.DoubleSide}),
  metal:new T.MeshStandardMaterial({vertexColors:true,metalness:.65,roughness:.27,side:T.DoubleSide}),
  glow:new T.MeshBasicMaterial({vertexColors:true}),
 };
 const track=new T.Group();track.name='目前で実体化する複線';root.add(track);
 const railMeshes=[],N=800;
 class RailCurve extends T.Curve{constructor(side){super();this.side=side}getPoint(t,target=new T.Vector3()){const f=route.frame(t*route.len);return target.copy(f.p).addScaledVector(f.right,this.side*.94)}}
 for(const side of [-1,1]){
  const geo=new T.TubeGeometry(new RailCurve(side),N,.11,7,false);
  const main=new T.Mesh(geo,new T.MeshStandardMaterial({color:C.gold,metalness:.6,roughness:.22,emissive:0x7a4b11,emissiveIntensity:.24}));track.add(main);railMeshes.push(main);
  const ghost=new T.Mesh(new T.TubeGeometry(new RailCurve(side),440,.065,5,false),new T.MeshBasicMaterial({color:0x85fff1,transparent:true,opacity:.38,depthWrite:false}));track.add(ghost);
 }
 const sleeperCount=Math.ceil(route.len/1.7),sleepers=new T.InstancedMesh(new T.BoxGeometry(2.76,.20,.37),new T.MeshStandardMaterial({color:0xf3d29a,metalness:.48,roughness:.30}),sleeperCount);
 sleepers.instanceMatrix.setUsage(T.DynamicDrawUsage);sleepers.frustumCulled=false;track.add(sleepers);
 const fasteners=new T.InstancedMesh(new T.BoxGeometry(.30,.16,.50),new T.MeshStandardMaterial({color:C.deep,metalness:.5,roughness:.3}),sleeperCount*2);fasteners.frustumCulled=false;track.add(fasteners);
 // Open, ornamental track ribs clarify the loop without a solid bridge deck.
 const ribs=new Yard();ribs.rod(C.deep,[-1.28,-.18,0],[0,-1.85,0],.075,8);ribs.rod(C.deep,[0,-1.85,0],[1.28,-.18,0],.075,8);ribs.ball(C.gold,0,-1.85,0,.18,.18,.18,10);
 const ribSource=ribs.mesh(materials.metal),ribCount=21;
 const ribmesh=new T.InstancedMesh(ribSource.geometry,materials.metal,ribCount);ribmesh.name='軌道を抱く宝飾のリブ';ribmesh.frustumCulled=false;track.add(ribmesh);
 const train=new T.Group();root.add(train);const hero=makeCar(train,materials),coach=makeCar(train,materials,{rear:true});
 // Flexible short coupler follows the two vehicle origins.
 const coupling=new T.Mesh(new T.CylinderGeometry(.13,.13,1,10),new T.MeshStandardMaterial({color:C.dark,metalness:.55,roughness:.3}));root.add(coupling);
 const beams=[];
 for(const side of [-1,1]){
  const g=new T.Group();hero.root.add(g);g.position.set(side*.99,1.60,4.28);
  const beam=new T.Mesh(new T.ConeGeometry(.32,6.5,24,1,true),new T.MeshBasicMaterial({color:0xffeeb5,transparent:true,opacity:.018,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));beam.rotation.x=-PI/2;beam.position.z=3.25;g.add(beam);beams.push(beam);
 }
 const trailCount=64,trails=new T.InstancedMesh(new T.SphereGeometry(1,8,5),new T.MeshBasicMaterial({color:0x87fff1,transparent:true,opacity:.50,blending:T.AdditiveBlending,depthWrite:false}),trailCount);trails.frustumCulled=false;root.add(trails);
 const rings=[];
 for(let j=0;j<3;j++){
  const ring=new T.Mesh(new T.TorusGeometry(2.65+j*.11,.035,6,96),new T.MeshBasicMaterial({color:j===1?0xffd97b:0x8ef9e7,transparent:true,opacity:.25,depthWrite:false,blending:T.AdditiveBlending}));root.add(ring);rings.push(ring);
 }
 const dummy=new T.Object3D(),tmp=V(),axis=V(0,1,0);
 const pose=u=>{const {p,q,tangent,up}=route.frame(route.toS(u));return {p,q,tangent,up}};
 function tick(t,energy=.6,flare=0){
  const u=clamp(flare,0,1),s=route.toS(u),e=clamp(energy,0,1);
  const deployed=smooth((u-.065)/.17)*(1-.12*smooth((u-.91)/.09));
  for(const [i,car] of [hero,coach].entries()){
   car.play(t,u);
   const cs=s-i*9.65,f=route.frame(cs);car.root.position.copy(f.p);car.root.quaternion.copy(f.q);
   for(const {pivot,sign} of car.wings){pivot.rotation.z=sign*lerp(1.24,.035,deployed);pivot.scale.x=lerp(.42,1,deployed);}
   // Each complete bogie rides its own rail frame; curved track never cuts tyres.
   const inverse=f.q.clone().invert();
   for(const wh of car.wheelRoots){const {x,z}=wh.userData.railOffset,bf=route.frame(cs+z);wh.position.copy(bf.p).addScaledVector(bf.right,x).addScaledVector(bf.up,.51).sub(f.p).applyQuaternion(inverse);wh.quaternion.copy(inverse).multiply(bf.q)}
  }
  const a=V(0,1.14,-4.52).applyQuaternion(hero.root.quaternion).add(hero.root.position),b=V(0,1.14,4.88).applyQuaternion(coach.root.quaternion).add(coach.root.position);
  coupling.position.copy(a).lerp(b,.5);coupling.quaternion.setFromUnitVectors(axis,b.clone().sub(a).normalize());coupling.scale.y=a.distanceTo(b);
  const built=clamp((s+10)/route.len,0,1);
  for(const m of railMeshes)m.geometry.setDrawRange(0,Math.floor(built*N)*7*6);
  for(let i=0;i<sleeperCount;i++){
   const rs=i/(sleeperCount-1)*route.len,f=route.frame(rs),ahead=rs-s;
   let scale=1;
   dummy.position.copy(f.p);dummy.quaternion.copy(f.q);
   if(ahead>9){const a=clamp((ahead-9)/19,0,1);scale=1-a;dummy.position.addScaledVector(f.up,-8*a*a).addScaledVector(f.right,Math.sin(i*2.4)*7*a*a);dummy.quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),(i%2?1:-1)*a*1.3))}
   dummy.position.addScaledVector(f.up,-.10);dummy.scale.setScalar(Math.max(.0001,scale));dummy.updateMatrix();sleepers.setMatrixAt(i,dummy.matrix);
   for(const side of [-1,1]){tmp.set(side*.94*scale,.12*scale,0).applyQuaternion(dummy.quaternion);dummy.position.add(tmp);dummy.updateMatrix();fasteners.setMatrixAt(i*2+(side+1)/2,dummy.matrix);dummy.position.sub(tmp)}
  }
  sleepers.instanceMatrix.needsUpdate=true;fasteners.instanceMatrix.needsUpdate=true;
  for(let i=0;i<ribCount;i++){
   const rs=route.len*(i+1)/(ribCount+1),f=route.frame(rs),scale=1-smooth((rs-s-8)/8);
   dummy.position.copy(f.p);dummy.quaternion.copy(f.q);dummy.scale.setScalar(Math.max(.0001,scale));dummy.updateMatrix();ribmesh.setMatrixAt(i,dummy.matrix);
  }
  ribmesh.instanceMatrix.needsUpdate=true;
  // Thin rear ribbons: ordered, luminous, and tied to absolute travel.
  for(let i=0;i<trailCount;i++){
   const age=i/(trailCount-1),f=route.frame(s-10-age*(22+12*e));
   dummy.position.copy(f.p).addScaledVector(f.up,1.55).addScaledVector(f.right,(i%2?1:-1)*(1.42+age*.5));
   dummy.quaternion.copy(f.q);dummy.scale.set(.045*(1-age)+.008,.045*(1-age)+.008,.65+e*.8);dummy.updateMatrix();trails.setMatrixAt(i,dummy.matrix);
  }
  trails.instanceMatrix.needsUpdate=true;
  for(let j=0;j<rings.length;j++){
   const f=route.frame(s-8.5-j*2.4);rings[j].position.copy(f.p).addScaledVector(f.up,2.1);rings[j].quaternion.copy(f.q);rings[j].scale.setScalar((1+j*.18)*(1+.025*Math.sin(t*2.6-j)));rings[j].material.opacity=(.11+.08*e)*(1-j*.2);
  }
  for(const beam of beams)beam.material.opacity=.010+.012*e;
  root.userData.progress=u;root.userData.wingDeployment=deployed;
 }
 root.userData.rail={length:route.len,travelLength:route.travel,loopU:route.loopU,topU:route.topU,frontLocal:[0,1.84,4.985],firstPersonLocal:[0,3.0,5.42],sideCameraLocal:[16,8,16],carLength:9.535,carSpacing:9.65,maxWingspan:17.5};
 tick(0,.6,0);
 return {root,tick,pose};
}

