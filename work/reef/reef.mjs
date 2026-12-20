import * as T from 'three';

// A suspended luminous reef. All coordinates are metres, +Y up, travel +Z.
const TAU=Math.PI*2, clamp=T.MathUtils.clamp;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
function random(seed=3911){let s=seed>>>0;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
function merge(parts){
 const p=[],n=[],c=[],ix=[];let off=0;
 for(const [g,m,color=0xffffff] of parts){const nm=new T.Matrix3().getNormalMatrix(m),co=new T.Color(color),v=V();
  for(let i=0;i<g.attributes.position.count;i++){v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m);p.push(v.x,v.y,v.z);v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(nm);n.push(v.x,v.y,v.z);c.push(co.r,co.g,co.b)}
  if(g.index)for(const x of g.index.array)ix.push(x+off);else for(let i=0;i<g.attributes.position.count;i++)ix.push(i+off);off+=g.attributes.position.count;
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g;
}
const mx=(p,s=V(1,1,1),q=new T.Quaternion())=>new T.Matrix4().compose(p,q,s);
function tube(points,r=.025,seg=40){return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>Array.isArray(p)?V(...p):p)),seg,r,5,false)}
function mesh(parent,g,m,name){const o=new T.Mesh(g,m);o.name=name||'';parent.add(o);return o}
function ball(parent,m,p,s){
 const r=Math.max(...s),segments=r>.65?48:r<.11?10:20;
 const o=mesh(parent,new T.SphereGeometry(1,segments,Math.max(6,Math.round(segments*.63))),m);o.applyMatrix4(mx(V(...p),V(...s)));return o;
}

function pose(u){
 u=clamp(u,0,1);
 const p=V(7*Math.sin(u*TAU*.85)-3*Math.sin(u*Math.PI),3*Math.sin(u*Math.PI*1.6),u*112);
 const tangent=V(7*TAU*.85*Math.cos(u*TAU*.85)-3*Math.PI*Math.cos(u*Math.PI),3*Math.PI*1.6*Math.cos(u*Math.PI*1.6),112).normalize();
 let up=V(0,1,0),right=V().crossVectors(up,tangent).normalize();up=V().crossVectors(tangent,right).normalize();
 const bank=.18*Math.sin(u*TAU*1.4);right.applyAxisAngle(tangent,bank);up.applyAxisAngle(tangent,bank);
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,tangent));return {p,q,tangent,up};
}

function wingPoint(side,u,v,t){
 const x=side*(.28+6.45*u);
 const leading=2.2-2.1*u-1.45*u*u;
 const trailing=-2.45+2.8*u-.55*u*u;
 const z=trailing+(leading-trailing)*v;
 const edge=Math.sin(Math.PI*v);
 const y=.08+.27*edge*(1-u)+Math.sin(t*1.65-u*2.2)*1.25*Math.pow(u,1.65)+Math.sin(v*5+t*2-u*4)*.13*u*edge;
 return [x,y,z];
}

function manta(parent,materials){
 const g=new T.Group();g.name='the constellation manta';parent.add(g);
 const {skin,gold,pearl,eye,ink}=materials;
 const body=ball(g,skin,[0,.05,-.15],[.84,.42,2.5]);body.name='soft jade body';
 ball(g,pearl,[0,-.23,.2],[.66,.19,2.09]);
 // Gentle forward curled cephalic fins and paired opal eyes.
 for(const side of [-1,1]){
  mesh(g,tube([[side*.4,.05,1.4],[side*.72,.02,2.05],[side*.84,.02,2.85],[side*.55,.23,3.05],[side*.36,.3,2.7]],.125,38),skin);
  mesh(g,tube([[side*.64,.12,1.7],[side*.73,.14,2.05],[side*.78,.15,2.45]],.028,18),gold);
  ball(g,gold,[side*.66,.28,1.57],[.19,.12,.22]);
  ball(g,eye,[side*.76,.32,1.61],[.115,.083,.14]);
  ball(g,pearl,[side*.785,.36,1.68],[.038,.034,.035]);
  for(let j=0;j<5;j++)mesh(g,tube([[side*.3,-.35,.82-j*.34],[side*.52,-.34,.75-j*.34],[side*.64,-.25,.66-j*.34]],.025,10),ink);
 }
 const wingRecords=[];
 for(const side of [-1,1]){
  const nu=52,nv=26,p=[],uv=[],indices=[],col=[];
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
   const u=i/nu,v=j/nv;p.push(...wingPoint(side,u,v,0));uv.push(u,v);
   const c=new T.Color().setHSL(.48+.095*u+.015*Math.cos(v*5),.72,.35+.18*Math.sin(v*Math.PI));col.push(c.r,c.g,c.b);
  }
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;indices.push(a,b,a+1,b,b+1,a+1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  mesh(g,geo,materials.wing,'sweeping silk fin');
  const ornaments=[];
  function ribbon(fn,width,mat,steps=90){
   const pp=[],uvs=[],idx=[];
   for(let i=0;i<=steps;i++)for(let s=0;s<2;s++){const a=fn(i/steps);const uu=clamp(a[0]+(s?width:-width),0,1);pp.push(...wingPoint(side,uu,a[1],0));uvs.push(uu,a[1]);if(i<steps&&s===0){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3)}}
   const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(pp,3));gg.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));gg.setIndex(idx);gg.computeVertexNormals();mesh(g,gg,mat);ornaments.push(gg);
  }
  // Continuous gold leading edge, scalloped trailing edge, and flowing maki-e veins.
  ribbon(s=>[s,.985],.0035,gold);ribbon(s=>[s,.015],.0035,gold);
  for(let k=0;k<6;k++)ribbon(s=>[.08+s*.86,.14+k*.125+.055*Math.sin(s*9+k)],.0017,k%2?materials.mint:gold,72);
  for(let k=0;k<9;k++)ribbon(s=>[.18+k*.082+.025*Math.sin(s*7+k),.12+s*.76],.0012,materials.mint,38);
  const starSets=[{material:gold,records:[]},{material:pearl,records:[]}];const rr=random(side+92);
  for(let i=0;i<58;i++){
   const u=.12+rr()*.76,v=.16+rr()*.67;starSets[i%4===0?1:0].records.push({u,v,s:V(.025+rr()*.025,.017,.025+rr()*.025)});
  }
  // Five connected constellation jewels read as a deliberate star chart up close.
  const constellation=[[.16,.47],[.29,.65],[.44,.59],[.63,.74],[.82,.49]];
  for(let k=0;k<constellation.length-1;k++){const [a,b]=[constellation[k],constellation[k+1]];ribbon(s=>[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s],.0027,pearl,20)}
  for(const [u,v] of constellation)starSets[1].records.push({u,v,s:V(.085,.035,.085)});
  for(const ss of starSets){ss.inst=new T.InstancedMesh(new T.SphereGeometry(1,10,6),ss.material,ss.records.length);ss.inst.frustumCulled=false;ss.inst.name='inlaid constellation jewels';g.add(ss.inst)}
  wingRecords.push({side,geo,ornaments,starSets});
 }
 const tail=new T.Group();g.add(tail);
 const tailGeo=tube([[0,0,-1.4],[0,-.02,-4],[.4,.2,-6.5],[.9,.6,-9],[.35,.7,-11.5],[0,1,-14]],.065,95);
 // Taper the living tail towards a fine luminous tip.
 const tailAttr=tailGeo.attributes.position;for(let i=0;i<tailAttr.count;i++){const z=tailAttr.getZ(i),f=clamp((z+14)/12,.06,1);tailAttr.setX(i,tailAttr.getX(i)*f);tailAttr.setY(i,tailAttr.getY(i)*f)}tailGeo.computeVertexNormals();
 mesh(tail,tailGeo,skin,'long luminous tail');
 mesh(tail,tube([[0,.08,-2],[.03,.08,-4],[.3,.22,-6.5],[.39,.3,-9],[.05,.16,-11.5],[0,.08,-14]],.018,90),gold);
 const jewel=new T.Mesh(new T.OctahedronGeometry(.22,1),pearl);jewel.position.set(0,.08,-13.8);tail.add(jewel);
 // Spine ornaments sit on the back, never float or intersect the eyes.
 for(let k=0;k<11;k++){const zz=-1.8+k*.35;const y=.05+.42*Math.sqrt(Math.max(0,1-((zz+.15)/2.5)**2));const o=mesh(g,new T.OctahedronGeometry(.095,0),k%3?gold:pearl);o.position.set(0,y+.025,zz);o.scale.set(1,.4,1.8)}
 const starDummy=new T.Object3D();
 return {root:g,tick(t){
  for(const {side,geo,ornaments,starSets} of wingRecords){
   for(const gg of [geo,...ornaments]){const a=gg.attributes.position,uv=gg.attributes.uv;for(let i=0;i<a.count;i++){const p=wingPoint(side,uv.getX(i),uv.getY(i),t);a.setXYZ(i,p[0],p[1]+(gg===geo?0:.028),p[2])}a.needsUpdate=true;gg.computeVertexNormals()}
   for(const ss of starSets){for(let i=0;i<ss.records.length;i++){const {u,v,s}=ss.records[i];starDummy.position.set(...wingPoint(side,u,v,t));starDummy.position.y+=.04;starDummy.scale.copy(s);starDummy.updateMatrix();ss.inst.setMatrixAt(i,starDummy.matrix)}ss.inst.instanceMatrix.needsUpdate=true}
  }
  tail.rotation.z=.09*Math.sin(t*.8);tail.rotation.y=.08*Math.sin(t*.7);
 }};
}

function fishGeometry(){
 const parts=[],white=0xffffff;
 parts.push([new T.SphereGeometry(1,12,7),mx(V(0,0,.03),V(.145,.19,.52)),white]);
 // A forked tail, dorsal fin and two translucent-looking pectoral fins.
 const tri=(coords,color)=>{const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(coords.flat(),3));gg.computeVertexNormals();parts.push([gg,new T.Matrix4(),color])};
 tri([[0,0,-.35],[.02,.35,-.83],[0,0,-.67],[0,0,-.35],[0,0,-.67],[.02,-.35,-.83]],0xb0dce9);
 tri([[0,.1,.25],[0,.42,-.1],[0,.13,-.3]],0xe9faff);
 for(const s of [-1,1]){tri([[s*.09,0,.14],[s*.41,-.1,-.1],[s*.1,-.08,-.2]],0xa7d8df);parts.push([new T.SphereGeometry(1,7,5),mx(V(s*.113,.065,.33),V(.038,.045,.05)),0x071a2f])}
 return merge(parts);
}

function jellyGeometry(){
 const profile=[];for(let k=0;k<=20;k++){const a=k/20*Math.PI*.51;profile.push(new T.Vector2(Math.sin(a)*1.6,Math.cos(a)*1.65))}
 const bell=new T.LatheGeometry(profile,48),pieces=[];
 for(let j=0;j<12;j++){
  const a=j/12*TAU;const points=[];for(let k=0;k<=16;k++){const b=k/16*Math.PI*.51;points.push([Math.sin(b)*1.62*Math.cos(a),Math.cos(b)*1.65,Math.sin(b)*1.62*Math.sin(a)])}pieces.push([tube(points,.018,24),new T.Matrix4()]);
 }
 const ring=[];for(let k=0;k<=96;k++){const a=k/96*TAU;ring.push([1.62*Math.cos(a),-.055+.05*Math.sin(a*12),1.62*Math.sin(a)])}pieces.push([tube(ring,.043,96),new T.Matrix4()]);
 const tendrils=[];
 for(let j=0;j<13;j++){
  const a=j/13*TAU,len=5+(j%4)*1.2,pts=[];for(let k=0;k<=24;k++){const s=k/24;pts.push([Math.cos(a)*(1.1*(1-s)+.35)+Math.sin(s*8+j)*.3*s,-s*len,Math.sin(a)*(1.1*(1-s)+.35)+Math.cos(s*9+j)*.35*s])}tendrils.push([tube(pts,j%3===0?.041:.016,40),new T.Matrix4()]);
 }
 return {bell,ribs:merge(pieces),threads:merge(tendrils)};
}

export function createReef(parent,options={}){
 const root=new T.Group();root.name='Reef of constellations';parent?.add(root);
 const rr=random(options.seed??3911),timeUniform={value:0};
 const glow=(c,intensity=1)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:intensity,roughness:.3,metalness:.25,side:T.DoubleSide});
 const gold=glow(0xfbc85c,.85),mint=glow(0x5fffe0,1.35),pearl=glow(0xe0fff6,1.5);
 const skin=new T.MeshPhysicalMaterial({color:0x32cbb6,emissive:0x086b67,emissiveIntensity:.55,metalness:.28,roughness:.27,clearcoat:1,clearcoatRoughness:.16,transparent:true,opacity:.87,side:T.DoubleSide});
 const wing=skin.clone();wing.vertexColors=true;wing.color.set(0xa4f7e7);wing.opacity=.82;
 const materials={skin,wing,gold,mint,pearl,eye:new T.MeshStandardMaterial({color:0x03213c,roughness:.12,metalness:.4}),ink:glow(0x146b77,.15)};
 const hero=manta(root,materials);
 const companions=[];
 for(let i=0;i<3;i++){
  const m=manta(root,materials),s=.24+i*.085;m.root.scale.setScalar(s);companions.push(m);
 }
 // 1,080 individual fish in four coherent colour shoals, rather than particles.
 const fishGeo=fishGeometry(),shoals=[],dummy=new T.Object3D(),zAxis=V(0,0,1);
 for(let k=0;k<4;k++){
  const color=[0x4fa9ff,0xc6e4ee,0xf58e9b,0xffd06d][k];
  const mat=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.42,metalness:.55,roughness:.25,vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=s=>{s.uniforms.reefTime=timeUniform;s.vertexShader='uniform float reefTime;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat tail = 1.0-smoothstep(-0.75,0.05,position.z); transformed.x += sin(reefTime*7.0+position.z*7.0+instanceMatrix[3].z)*tail*.16;');};
  mat.customProgramCacheKey=()=> 'reef-fish-v1';
  const count=options.fishCount?Math.max(12,Math.floor(options.fishCount/4)):270;
  const inst=new T.InstancedMesh(fishGeo,mat,count);inst.name=['azure shoal','moon silver shoal','rose shoal','sun gold shoal'][k];inst.frustumCulled=false;root.add(inst);
  const seeds=[];for(let j=0;j<count;j++)seeds.push({a:rr()*TAU,z:rr(),r:rr(),size:.44+rr()*.82,phase:rr()*TAU});shoals.push({inst,seeds,k});
 }
 const jelly=jellyGeometry(),jellies=[];
 const bellMats=[0x29a9c8,0x8884ed,0xe5a4cf].map(c=>new T.MeshPhysicalMaterial({color:c,emissive:c,emissiveIntensity:.32,transparent:true,opacity:.2,roughness:.19,metalness:.05,side:T.DoubleSide,depthWrite:false,clearcoat:1}));
 const threadMats=[0x56e9f1,0xb5a0ff,0xffc1dd].map(c=>{
  const m=glow(c,1.1);m.transparent=true;m.opacity=.75;m.depthWrite=false;
  m.onBeforeCompile=s=>{s.uniforms.reefTime=timeUniform;s.vertexShader='uniform float reefTime;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat h = max(0.0,-position.y); transformed.x += sin(reefTime*.85+h*.8+position.z)*h*.07;transformed.z += cos(reefTime*.7+h*.65+position.x)*h*.055;');};m.customProgramCacheKey=()=> 'reef-jelly-v1';return m;
 });
 for(let i=0;i<32;i++){
  const group=new T.Group(),s=.75+rr()*1.35,z=36+rr()*102,route=pose(clamp(z/112,0,1));
  const side=i%2?1:-1;group.position.set(route.p.x+side*(12+rr()*17),3+rr()*17,z);group.scale.setScalar(s);group.rotation.y=rr()*TAU;
  const k=i%3;mesh(group,jelly.bell,bellMats[k],'opal bell');mesh(group,jelly.ribs,threadMats[k],'twelve living ribs');mesh(group,jelly.threads,threadMats[k],'silken tentacles');
  ball(group,pearl,[0,.45,0],[.26,.35,.26]);root.add(group);jellies.push({group,base:group.position.clone(),phase:rr()*TAU,s});
 }
 // Living pearl seeds, arranged in deliberate spirals along the corridor.
 const moteGeo=new T.IcosahedronGeometry(.055,1),motes=new T.InstancedMesh(moteGeo,mint,160);motes.name='pearl spiral';motes.frustumCulled=false;root.add(motes);
 for(let i=0;i<160;i++){const z=i/160*118,a=i*.83,route=pose(z/112);dummy.position.set(route.p.x+Math.cos(a)*(7+i%5),Math.sin(a)*(5+i%3),z);dummy.scale.setScalar(.5+(i%7)*.14);dummy.quaternion.identity();dummy.updateMatrix();motes.setMatrixAt(i,dummy.matrix)}
 function tick(t,energy=.6,flare=0){
  t=Number.isFinite(t)?t:0;energy=clamp(energy,0,1);const u=clamp(flare,0,1);timeUniform.value=t;
  const hp=pose(u);hero.root.position.copy(hp.p);hero.root.quaternion.copy(hp.q);hero.tick(t);
  for(let i=0;i<companions.length;i++){const m=companions[i],pp=pose(clamp(u+.1+i*.055,0,1));m.root.position.copy(pp.p).add(V((i%2?1:-1)*(10+i*3),3+i*2,5+i*2));m.root.quaternion.copy(pp.q);m.tick(t+.7+i)}
  for(const {inst,seeds,k} of shoals){
   for(let j=0;j<seeds.length;j++){
    const s=seeds[j],sector=j%3;let x,y,z,dx,dy,dz;
    if(sector===0){
     // A full, slowly revolving vortex, with a comfortably open eye.
     z=13+s.z*42;const a=s.a+t*.2+z*.12,r=7+s.r*8;const pp=pose(z/112);
     x=pp.p.x+Math.cos(a)*r;y=pp.p.y+Math.sin(a)*r*.73;dx=-Math.sin(a);dy=Math.cos(a)*.73;dz=.65;
    }else if(sector===1){
     // The wall of fish sees the rider and opens into two sweeping wings.
     const nx=Math.cos(s.a)*Math.sqrt(s.r),ny=Math.sin(s.a)*Math.sqrt(s.r),split=smooth(.29,.55,u),side=nx<0?-1:1;
     z=52+s.z*7+Math.cos(t*.5+s.phase)*.7+split*Math.abs(nx)*4;
     const pp=pose(z/112);x=pp.p.x+nx*13+side*split*(12+5*s.z);y=pp.p.y+ny*8+Math.sin(t+s.phase)*.4+split*ny*4;
     dx=side*(.1+split*1.6);dy=ny*.3;dz=-1+split*.7;
    }else{
     z=70+s.z*56;const a=s.a*.45+t*.24+z*.115+k*1.55,r=8+s.r*8,pp=pose(z/112);
     x=pp.p.x+Math.cos(a)*r;y=pp.p.y+Math.sin(a)*r*.7;dx=-Math.sin(a)*.8;dy=Math.cos(a)*.6;dz=1.1;
    }
    dummy.position.set(x,y,z);dummy.quaternion.setFromUnitVectors(zAxis,V(dx,dy,dz).normalize());dummy.rotateZ(.25*Math.sin(t*2+s.phase));dummy.scale.setScalar(s.size*(1+.15*energy));dummy.updateMatrix();inst.setMatrixAt(j,dummy.matrix);
   }inst.instanceMatrix.needsUpdate=true;
  }
  for(const {group,base,phase,s} of jellies){group.position.copy(base);group.position.y+=Math.sin(t*.65+phase)*.7;const pulse=1+.065*Math.sin(t*1.4+phase);group.scale.set(s*pulse,s*(2-pulse),s*pulse)}
  gold.emissiveIntensity=.65+energy*.45;mint.emissiveIntensity=.95+energy*.8;pearl.emissiveIntensity=1.1+energy*.8;
 }
 function guide(u){
  const p=pose(u),local=V(0,1.12,-.42).applyQuaternion(p.q);p.p.add(local);return p;
 }
 tick(0,.6,0);
 root.userData.reef={unit:'metres',duration:9,routeLength:112,fish:shoals.reduce((a,s)=>a+s.seeds.length,0),jellies:jellies.length,mantaSpan:13.46,mantaLength:17.05};
 return {root,tick,guide};
}
