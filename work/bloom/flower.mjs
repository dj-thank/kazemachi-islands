import * as T from 'three';

// The entire garden lives in parent-local coordinates. No timers, random state,
// renderer, lights, camera, textures, or network access. tick can seek backwards.
const PI=Math.PI,TAU=2*PI,S=Math.sin,C=Math.cos;
const sat=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=sat(x);return x*x*(3-2*x)};
const ramp=(a,b,x)=>ease((x-a)/(b-a));
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const palette={cream:0xffefd7,ivory:0xfff4dd,coral:0xf45163,rose:0xb31967,berry:0x671643,gold:0xffc96a,jade:0x154e47,leaf:0x25776a,mint:0x80cfae,soil:0x271d34};

function material(color,extra={}){return new T.MeshStandardMaterial({color,roughness:.48,metalness:.12,...extra})}
function mesh(parent,geo,mat,name){const o=new T.Mesh(geo,mat);o.name=name;parent.add(o);return o}
function group(parent,name){const g=new T.Group();g.name=name;parent.add(g);return g}
function tube(points,r=.05,n=32,rad=6){return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:V(...p))),n,r,rad,false)}
function taperedTube(points,startR,endR,n=32,q=8){
  const curve=new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:V(...p))),g=new T.TubeGeometry(curve,n,1,q,false),a=g.attributes.position,point=V();
  for(let j=0;j<=n;j++){const u=j/n,center=curve.getPointAt(u),radius=startR*(1-u)+endR*u;for(let k=0;k<=q;k++){const i=j*(q+1)+k;point.fromBufferAttribute(a,i).sub(center).multiplyScalar(radius).add(center);a.setXYZ(i,point.x,point.y,point.z)}}
  g.computeVertexNormals();return g;
}
function ring(parent,r,y,width,mat,name){const m=mesh(parent,new T.TorusGeometry(r,width,7,128),mat,name);m.rotation.x=PI/2;m.position.y=y;return m}
function ball(parent,p,r,mat,scale){const m=mesh(parent,new T.SphereGeometry(r,10,7),mat,'pearl');m.position.copy(p);if(scale)m.scale.set(...scale);return m}
function rod(parent,a,b,r,mat,name){const d=b.clone().sub(a),m=mesh(parent,new T.CylinderGeometry(r,r,d.length(),8),mat,name);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}

function mergeMorph(list){
  const pos=[],normal=[],uv=[],idx=[],mp=[],mn=[];let count=0;
  for(const g of list){
    const p=g.attributes.position,n=g.attributes.normal;
    pos.push(...p.array);normal.push(...n.array);
    const target=g.morphAttributes.position?.[0]||p,tn=g.morphAttributes.normal?.[0]||n;
    mp.push(...target.array);mn.push(...tn.array);
    if(g.index)for(const i of g.index.array)idx.push(i+count);else for(let i=0;i<p.count;i++)idx.push(i+count);
    count+=p.count;g.dispose();
  }
  const out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(pos,3));out.setAttribute('normal',new T.Float32BufferAttribute(normal,3));out.setIndex(idx);
  out.morphAttributes.position=[new T.Float32BufferAttribute(mp,3)];out.morphAttributes.normal=[new T.Float32BufferAttribute(mn,3)];
  out.computeBoundingSphere();out.computeBoundingBox();return out;
}
function withMorph(closed,open){closed.morphAttributes.position=[open.attributes.position.clone()];closed.morphAttributes.normal=[open.attributes.normal.clone()];open.dispose();return closed}
function morphTube(closed,open,r,n=24,q=5){return withMorph(tube(closed,r*.24,n,q),tube(open,r,n,q))}

function batchStatic(parent){
  parent.updateWorldMatrix(true,true);const inv=parent.matrixWorld.clone().invert(),buckets=new Map(),remove=[];
  parent.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||o.geometry.morphAttributes.position?.length)return;
    if(o.material.vertexColors)return;
    const g=o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    if(!buckets.has(o.material))buckets.set(o.material,[]);buckets.get(o.material).push(g);remove.push(o);
  });
  for(const o of remove)o.removeFromParent();
  for(const [mat,list] of buckets){
    const positions=[],normals=[],index=[];let offset=0;
    for(const g of list){positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);if(g.index)for(const i of g.index.array)index.push(i+offset);else for(let i=0;i<g.attributes.position.count;i++)index.push(i+offset);offset+=g.attributes.position.count;g.dispose()}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setIndex(index);g.computeBoundingSphere();mesh(parent,g,mat,'batched-'+parent.name);
  }
}

function batchPainted(parent,mat){
  parent.updateWorldMatrix(true,true);const inv=parent.matrixWorld.clone().invert(),positions=[],normals=[],colors=[],index=[],remove=[];let offset=0;
  parent.traverse(o=>{
    if(!o.isMesh)return;const g=o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    const c=o.material.color;positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
    for(let i=0;i<g.attributes.position.count;i++)colors.push(c.r,c.g,c.b);
    if(g.index)for(const i of g.index.array)index.push(i+offset);else for(let i=0;i<g.attributes.position.count;i++)index.push(i+offset);
    offset+=g.attributes.position.count;remove.push(o);g.dispose();
  });
  for(const o of remove)o.removeFromParent();
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(index);g.computeBoundingSphere();mesh(parent,g,mat,'painted-butterfly-wing');
}

function meadowPetal(){
  const pos=[],index=[],nu=14,nv=6;
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
    const u=i/nu,v=j/nv*2-1,b=Math.pow(Math.max(0,S(PI*u)),.65);
    pos.push(v*.29*b,.16*S(PI*u)+.085*v*v*b-.018*u,.80*u);
    if(i&&j){const k=i*(nv+1)+j;index.push(k-nv-2,k-1,k,k-nv-2,k,k-nv-1)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();return g;
}

function bedRibbon(angle){
  const pos=[],index=[];
  for(let i=0;i<=90;i++)for(let j=0;j<=4;j++){
    const u=i/90,v=j/4*2-1,r=3.5+11.6*u,a=angle+u*PI*1.13+.105;
    const w=(.48+1.12*S(PI*u*.75))*v;
    pos.push(S(a)*r+C(a)*w,.018+.11*(1-v*v)*S(PI*u),C(a)*r-S(a)*w);
    if(i&&j){const k=i*5+j;index.push(k-6,k-1,k,k-6,k,k-5)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();return g;
}

function petalPoint(u,v,open,p){
  const belly=Math.pow(Math.max(0,S(PI*u)),.72);
  if(!open){const nested=1-(p.ring||0)*.105,r=(.21+.50*S(PI*u*.91)-.19*u)*nested;return V(v*.275*belly*nested,1.56*u*(1-(p.ring||0)*.025)+.035*v*v*belly,r)}
  const width=p.width*belly*(1-.16*u);
  const ripple=.038*S(PI*u)*C(v*PI*7+u*10);
  const y=p.lift*S(PI*u*.92)-p.drop*Math.pow(u,1.35)+(p.tipCurl||1.25)*Math.pow(u,7)+.46*v*v*belly+ripple;
  return V(v*width,y,.72+p.length*u);
}
function petalShell(p,opened){
  const nu=30,nv=12,pos=[],idx=[],colors=[];
  const stops=p.tones.map(c=>new T.Color(c));
  for(let side=0;side<2;side++)for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
    const u=i/nu,v=2*j/nv-1,point=petalPoint(u,v,opened,p);
    point.y+=(side?-.036:.036)*Math.pow(Math.max(0,S(PI*u)),.6);
    pos.push(...point.toArray());
    let col=stops[0].clone().lerp(stops[1],ramp(.02,.65,u));
    col.lerp(stops[2],ramp(.64,.98,u)*.85+ramp(.72,1,Math.abs(v))*.55);
    if(side)col.multiplyScalar(.82).lerp(new T.Color(0xe94b69),.16);
    colors.push(col.r,col.g,col.b);
    if(i&&j){const k=side*(nu+1)*(nv+1)+i*(nv+1)+j;if(!side)idx.push(k-nv-2,k-1,k,k-nv-2,k,k-nv-1);else idx.push(k-nv-2,k,k-1,k-nv-2,k-nv-1,k)}
  }
  const offset=(nu+1)*(nv+1);
  for(let i=0;i<nu;i++)for(const j of [0,nv]){const a=i*(nv+1)+j,b=a+nv+1;idx.push(a,b,b+offset,a,b+offset,a+offset)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function buildPetal(parent,p,mats){
  const root=group(parent,'sculpted-petal');root.rotation.y=p.angle;const geo=withMorph(petalShell(p,false),petalShell(p,true));
  const shell=mesh(root,geo,mats.petal,'silk-corolla');
  const wires=[];
  // A fine closed golden seam, raised above the silk, and a branching midrib.
  const line=(uv,r=.027,n=22,under=false)=>{
    const samples=new T.CatmullRomCurve3(uv.map(([u,v])=>V(u,v,0))).getPoints(Math.max(32,n));
    const path=opened=>samples.map(a=>{const q=petalPoint(sat(a.x),Math.max(-1,Math.min(1,a.y)),opened,p);q.y+=under?(opened?-.075:-.045):(opened?.065:.045);return q});
    wires.push(morphTube(path(false),path(true),r,n));
  };
  const boundary=[];for(let i=0;i<=36;i++)boundary.push([i/36,-1]);for(let i=36;i>=0;i--)boundary.push([i/36,1]);line(boundary,.043,72);
  line(Array.from({length:22},(_,i)=>[i/21,0]),.031,32);
  for(let k=0;k<5;k++)for(const side of [-1,1]){
    const u=.17+k*.135;
    line([[u,0],[u+.045,.26*side],[u+.105,.63*side],[Math.min(.98,u+.17),.95*side]],.017,12);
  }
  // The underside reads as a luminous fan vault in a ground-level camera.
  line(Array.from({length:25},(_,i)=>[i/24,0]),.048,36,true);
  for(let k=0;k<4;k++)for(const side of [-1,1]){
    const u=.19+k*.17;
    line([[u,0],[u+.05,.28*side],[u+.115,.64*side],[Math.min(.98,u+.175),.95*side]],.022,14,true);
  }
  const vein=mesh(root,mergeMorph(wires),mats.gold,'golden-leaf-veins');
  const dew=[];
  for(let k=0;k<5;k++){
    const u=.23+k*.13,v=(k%2?-.58:.58),a=petalPoint(u,v,false,p),b=petalPoint(u,v,true,p);a.y+=.12;b.y+=.12;
    const r=.075+(k%3)*.025,g=new T.SphereGeometry(r*.22,9,6),h=new T.SphereGeometry(r,9,6);g.translate(...a.toArray());h.translate(...b.toArray());dew.push(withMorph(g,h));
  }
  const drops=mesh(root,mergeMorph(dew),mats.dew,'morning-dew');
  return {root,shell,vein,drops,p};
}

function leafGeometry(length,width,nu=24,nv=10){
  const pos=[],idx=[];
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
    const u=i/nu,v=2*j/nv-1,belly=Math.pow(Math.max(0,S(PI*u)),.8);
    pos.push(v*width*belly,.8*S(PI*u)-.9*u+.25*v*v*belly,length*u);
    if(i&&j){const k=i*(nv+1)+j;idx.push(k-nv-2,k-1,k,k-nv-2,k,k-nv-1)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function butterfly(parent,mats,index){
  const b=group(parent,'pollen-butterfly-'+index);
  const bodyRig=group(b,'butterfly-body'),body=ball(bodyRig,V(),.14,mats.gold,[.5,2.3,.5]);
  const wings=[];
  for(const side of [-1,1]){
    const hinge=group(b,'wing-hinge');hinge.scale.x=side;wings.push(hinge);
    const shape=new T.Shape();shape.moveTo(.025,.10);shape.bezierCurveTo(.20,.48,.7,.92,.93,.78);shape.bezierCurveTo(1.25,.52,.98,.08,.42,-.06);shape.bezierCurveTo(1.00,-.24,.87,-.73,.61,-.74);shape.bezierCurveTo(.18,-.75,.13,-.38,.025,.10);
    const w=mesh(hinge,new T.ShapeGeometry(shape,12),index%3?mats.butterfly:mats.butterflyCream,'luminous-wing');
    const outline=shape.getPoints(45).map(p=>V(p.x,p.y,.015));mesh(hinge,tube(outline,.018,80,4),mats.gold,'wing-gold-tracery');
    for(const face of [-1,1]){
      for(const points of [[[.06,.08,.028],[.38,.39,.028],[.85,.64,.028]],[[.06,.04,.03],[.44,.12,.03],[.97,.35,.03]],[[.08,-.08,.03],[.34,-.33,.03],[.66,-.60,.03]]])mesh(hinge,tube(points.map(p=>[p[0],p[1],p[2]*face]),.013,12,4),mats.gold,'wing-vein');
      ball(hinge,V(.66,.43,.045*face),.14,index%3?mats.cream:mats.coral,[1.2,.75,.15]);
      ball(hinge,V(.66,.43,.072*face),.065,index%3?mats.rose:mats.cream,[1.2,.75,.15]);
      ball(hinge,V(.55,-.43,.045*face),.085,index%3?mats.cream:mats.coral,[1.25,.7,.15]);
    }
    mesh(bodyRig,tube([[side*.03,.23,0],[side*.10,.42,0],[side*.24,.49,0]],.014,12,4),mats.gold,'antenna');
    batchPainted(hinge,mats.wingPaint);
  }
  batchStatic(bodyRig);
  return {root:b,wings};
}

export function createGarden(parent,options={}){
  const root=group(parent,options.name||'The Listening Garden');
  const mats={
    petal:material(0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:.43,metalness:.08,emissive:0xa93355,emissiveIntensity:.32}),
    gold:material(palette.gold,{metalness:.7,roughness:.26,emissive:0xff912b,emissiveIntensity:.28}),
    dew:material(0xffead0,{metalness:.5,roughness:.16,emissive:0xffad5b,emissiveIntensity:.13}),
    cream:material(palette.cream),jade:material(palette.jade),leaf:material(palette.leaf,{side:T.DoubleSide,roughness:.58}),mint:material(palette.mint),
    soil:material(0x143e37),bed:material(0x286348),rose:material(palette.rose,{side:T.DoubleSide}),coral:material(palette.coral,{side:T.DoubleSide,emissive:0xb82240,emissiveIntensity:.12}),
    butterfly:material(0xff6ca5,{side:T.DoubleSide,metalness:.15,roughness:.25,emissive:0xf94184,emissiveIntensity:.75}),
    butterflyCream:material(0xfff0a3,{side:T.DoubleSide,emissive:0xffb340,emissiveIntensity:.65})
  };
  mats.wingPaint=material(0xffffff,{vertexColors:true,side:T.DoubleSide,metalness:.22,roughness:.3,emissive:0xcc416b,emissiveIntensity:.5});
  // Rounded circular podium. Its top is the y=0 reference plane.
  const podium=mesh(root,new T.CylinderGeometry(15.9,15.35,.65,128),mats.jade,'circular-garden-foundation');podium.position.y=-.39;
  const upper=mesh(root,new T.CylinderGeometry(15.65,15.82,.14,128),mats.soil,'planted-ground');upper.position.y=-.065;
  ring(root,15.65,-.03,.14,mats.cream,'ivory-rim');ring(root,15.82,-.35,.10,mats.gold,'foundation-gilding');ring(root,15.45,-.66,.13,mats.cream,'lower-rounded-rim');
  const paths=group(root,'spiral-parterres');
  for(let arm=0;arm<5;arm++){
    const a=arm*TAU/5,pts=[],left=[],right=[];
    mesh(paths,bedRibbon(a),mats.bed,'raised-green-spiral-bed');
    for(let i=0;i<=90;i++){const u=i/90,r=2.0+13.0*u,theta=a+u*PI*1.15;pts.push(V(S(theta)*r,.035,C(theta)*r));left.push(V(S(theta-.014)*r,.075,C(theta-.014)*r));right.push(V(S(theta+.014)*r,.075,C(theta+.014)*r))}
    mesh(paths,tube(pts,.19,100,6),mats.cream,'spiral-walking-ribbon');mesh(paths,tube(left,.035,100,5),mats.gold,'path-gold-edge');mesh(paths,tube(right,.035,100,5),mats.gold,'path-gold-edge');
    for(let j=0;j<12;j++){const u=(j+.5)/12,r=2+13*u,theta=a+u*PI*1.15;ball(paths,V(S(theta)*r,.10,C(theta)*r),.065,mats.gold)}
  }
  ring(root,2.05,.08,.09,mats.gold,'central-rosette');
  // Broad ribbed cup joins stem to ground instead of a needle-like contact.
  const footProfile=[[0,0],[.95,0],[1.18,.06],[1.15,.14],[1.02,.22],[.82,.37],[.66,.53],[.58,.65]].map(([x,y])=>new T.Vector2(x,y));
  mesh(root,new T.LatheGeometry(footProfile,48),mats.jade,'root-crown');
  for(let i=0;i<7;i++){const a=i*TAU/7;mesh(root,taperedTube([[0,.57,0],[S(a)*.7,.23,C(a)*.7],[S(a)*1.85,.02,C(a)*1.85]],.18,.008,24,7),mats.leaf,'root-buttress')}
  batchStatic(root);
  const stemRig=group(root,'growing-stem'),stemPts=[];
  for(let i=0;i<=36;i++){const u=i/36;stemPts.push(V(.32*S(u*TAU),10.0*u,.27*S(u*PI)))}
  mesh(stemRig,tube(stemPts,.33,90,10),mats.jade,'living-stalk');
  for(let k=0;k<3;k++){
    const pts=[];for(let i=0;i<=100;i++){const u=i/100,a=k*TAU/3+u*TAU*1.8;pts.push(V(.32*S(u*TAU)+.335*S(a),10*u,.27*S(u*PI)+.335*C(a)))}
    mesh(stemRig,tube(pts,.035,100,5),mats.gold,'stalk-spiral-filament');
  }
  const leaves=[];
  for(let i=0;i<9;i++){
    const u=.13+i*.081,theta=i*2.39996,leaf=group(root,'spiral-leaf-'+i),length=3.7+(i%3)*.43,width=1.06+(i%2)*.24;
    leaf.rotation.y=theta;leaf.rotation.x=-.16-(i%3)*.06;
    mesh(leaf,leafGeometry(length,width),mats.leaf,'living-leaf');
    const midrib=[];for(let j=0;j<=24;j++){const u=j/24;midrib.push(V(0,.8*S(PI*u)-.9*u+.035,length*u))}
    mesh(leaf,tube(midrib,.035,28,5),mats.gold,'leaf-midrib');
    for(const side of [-1,1]){const edge=[];for(let j=0;j<=30;j++){const v=j/30,b=Math.pow(Math.max(0,S(PI*v)),.8);edge.push(V(side*width*b,.8*S(PI*v)-.9*v+.25*b+.015,length*v))}mesh(leaf,tube(edge,.024,35,5),mats.mint,'leaf-light-edge')}
    batchStatic(leaf);
    leaves.push({root:leaf,u,theta});
  }
  const crown=group(root,'giant-corolla'),calyx=group(crown,'supporting-calyx');
  const cup=mesh(calyx,new T.SphereGeometry(1.08,24,14),mats.jade,'flower-receptacle');cup.scale.set(1,.48,1);cup.position.y=-.12;
  for(let k=0;k<7;k++){
    const s=group(calyx,'sepal');s.rotation.y=k*TAU/7;
    const g=leafGeometry(2.25,.46);mesh(s,g,mats.leaf,'sepal-lance');s.rotation.x=.42;s.position.y=-.25;
  }
  batchStatic(calyx);
  const petals=[];
  const rings=[
    {n:12,length:13.0,width:2.88,lift:4.25,drop:2.55,tipCurl:1.25,tones:[palette.rose,palette.coral,palette.ivory],start:.13,end:.88},
    {n:10,length:10.35,width:2.68,lift:5.65,drop:1.45,tipCurl:2.4,tones:[palette.berry,0xf04b6d,0xffd6b7],start:.23,end:.95},
    {n:7,length:7.4,width:2.2,lift:6.7,drop:.78,tipCurl:4.0,tones:[palette.berry,0xc42070,0xffb668],start:.35,end:1}
  ];
  for(let ringIndex=0;ringIndex<rings.length;ringIndex++){
    const r=rings[ringIndex];
    for(let i=0;i<r.n;i++){
      const p={...r,ring:ringIndex,angle:i*TAU/r.n+ringIndex*.265,length:r.length*(1+.025*S(i*3.7)),index:i};
      const petal=buildPetal(crown,p,mats);petal.root.position.y=ringIndex*.20;petals.push(petal);
    }
  }
  const heart=group(crown,'pollen-lantern');
  const core=ball(heart,V(0,.48,0),1.02,mats.coral,[1,.68,1]);
  ring(heart,1,.31,.07,mats.gold,'heart-gold-necklace');
  for(let i=0;i<48;i++){
    const u=(i+.5)/48,r=.14+1.22*Math.sqrt(u),a=i*2.39996,h=1.20+.95*(1-u),x=S(a)*r,z=C(a)*r;
    const st=group(heart,'pollen-filament');
    mesh(st,tube([[x*.55,.25,z*.55],[x*.9,h*.65,z*.9],[x,h,z]],.028,14,5),mats.gold,'stamen-stem');
    ball(st,V(x,h,z),.11+(i%3)*.025,mats.dew,[1,1.35,1]);
  }
  batchStatic(heart);
  // Surrounding flowers unfold in circular wavefronts; all stems touch the bed.
  const field=[],miniGeo=meadowPetal(),fieldStatic=group(root,'meadow-stalks-and-leaves');
  const flowerColors=[mats.coral,mats.cream,mats.butterfly,mats.rose];
  const nFlowers=140,counts=Array.from({length:4},(_,k)=>Math.floor((nFlowers+3-k)/4));
  const meadowMeshes=flowerColors.map((mat,i)=>{const o=new T.InstancedMesh(miniGeo,mat,counts[i]*5);o.name='instanced-wave-petals';o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(o);return o});
  const centers=new T.InstancedMesh(new T.SphereGeometry(.115,8,6),mats.gold,nFlowers);centers.name='meadow-golden-hearts';centers.frustumCulled=false;root.add(centers);
  const dummy=new T.Object3D(),fieldMatrix=new T.Matrix4(),fieldParent=new T.Object3D();
  for(let i=0;i<nFlowers;i++){
    const a=i*2.39996,r=4.8+10.00*Math.sqrt((i+.5)/nFlowers),x=S(a)*r,z=C(a)*r,h=.36+(i%5)*.11;
    rod(fieldStatic,V(x,.035,z),V(x,.04+h,z),.023,mats.leaf,'meadow-stem');
    const blade=mesh(fieldStatic,leafGeometry(.64,.15,12,4),mats.mint,'meadow-leaf');blade.position.set(x,.04+h*.27,z);blade.rotation.set(-.95,a+.4,0);blade.scale.y=.40;
    field.push({r,a,h,i,x,z,slot:Math.floor(i/4),palette:i%4});
  }
  // Low fern rosettes make the floor lush without a particle-noise carpet.
  const lowLeaves=new T.InstancedMesh(leafGeometry(.86,.19,12,4),mats.mint,210);lowLeaves.name='low-fern-rosettes';root.add(lowLeaves);
  const lowDark=new T.InstancedMesh(leafGeometry(.95,.22,12,4),mats.leaf,210);lowDark.name='low-dark-leaves';root.add(lowDark);
  for(let i=0;i<70;i++){
    const a=i*2.39996+.57,r=3.25+11.5*Math.sqrt((i+.5)/70),x=S(a)*r,z=C(a)*r;
    for(let k=0;k<3;k++){
      dummy.position.set(x,.035,z);dummy.rotation.set(-.25,a+k*TAU/3,0);dummy.scale.set(.65,.28,.68);dummy.updateMatrix();lowLeaves.setMatrixAt(i*3+k,dummy.matrix);
      dummy.rotation.y+=.65;dummy.scale.set(.86,.24,.86);dummy.updateMatrix();lowDark.setMatrixAt(i*3+k,dummy.matrix);
    }
  }
  batchStatic(fieldStatic);
  const butterflies=Array.from({length:18},(_,i)=>butterfly(root,mats,i));
  const motes=new T.InstancedMesh(new T.SphereGeometry(.045,7,5),mats.gold,42);motes.name='pollen-orbits';motes.frustumCulled=false;root.add(motes);
  const anchors={base:V(0,0,0),center:V(),apex:V(),butterflies:butterflies.map(()=>V()),radius:15.9,openRadius:13.9};
  let lastFlare=0;
  function tick(t,energy=.6,flare=0){
    if(!Number.isFinite(t))t=0;energy=sat(Number.isFinite(energy)?energy:.6);flare=sat(Number.isFinite(flare)?flare:0);lastFlare=flare;
    const growth=ramp(.01,.70,flare),stemHeight=.55+9.55*growth;
    stemRig.scale.y=stemHeight/10;stemRig.position.y=.25;
    crown.position.set(0,.25+stemHeight,0);
    const breathe=(.5+.5*S(t*2.5))*energy;
    crown.rotation.y=.015*S(t*.21)*growth;
    crown.scale.setScalar(1+.035*energy*S(t*2.5)*(1-.75*growth));
    for(const leaf of leaves){
      const u=leaf.u,g=ramp(u*.42,.47+u*.5,flare);
      leaf.root.position.set(.32*S(u*TAU),.25+stemHeight*u,.27*S(u*PI));leaf.root.scale.setScalar(.006+.994*g);
      leaf.root.rotation.z=.025*S(t*.9+u*12)*g;
    }
    calyx.scale.setScalar(.32+.68*growth);
    let highest=-Infinity,highestPoint=V();
    for(const petal of petals){
      const {p}=petal,open=ramp(p.start,p.end,flare);
      for(const m of [petal.shell,petal.vein,petal.drops])m.morphTargetInfluences[0]=open;
      petal.root.rotation.x=(.008*S(t*1.1+p.angle*2)+.008*breathe)*open;
      petal.root.position.y=p.ring*.20*growth;
      // Sample the same longitudinal stations as the surface for a useful,
      // moving apex target. This is the geometry's point, not a fixed estimate.
      for(let j=0;j<=30;j++)for(const v of [-1,0,1]){
        const u=j/30,q=petalPoint(u,v,false,p).lerp(petalPoint(u,v,true,p),open);
        q.y+=.036*Math.pow(Math.max(0,S(PI*u)),.6);
        q.applyEuler(petal.root.rotation).add(petal.root.position).multiplyScalar(crown.scale.x).applyEuler(crown.rotation).add(crown.position);
        if(q.y>highest){highest=q.y;highestPoint.copy(q)}
      }
    }
    const hg=.22+.78*ramp(.24,.88,flare);heart.scale.setScalar(hg);heart.rotation.y=.022*S(t*.7);
    for(const f of field){
      const wave=.5+.5*S(t*1.6-f.r*.62+f.a*.45);
      const open=.14+.86*sat(ramp(.18,.94,flare)*(.70+.30*wave)+.06*breathe);
      fieldParent.position.set(f.x,.04+f.h,f.z);fieldParent.rotation.set(0,f.a,.09*S(t*1.1+f.a)*energy);fieldParent.scale.setScalar(.68+.32*open);fieldParent.updateMatrix();
      for(let k=0;k<5;k++){
        dummy.position.set(0,0,0);dummy.rotation.set(-1.32*(1-open)-.10*open,k*TAU/5,0,'YXZ');dummy.scale.setScalar(1);dummy.updateMatrix();fieldMatrix.multiplyMatrices(fieldParent.matrix,dummy.matrix);meadowMeshes[f.palette].setMatrixAt(f.slot*5+k,fieldMatrix);
      }
      dummy.position.set(0,.07,0);dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);dummy.updateMatrix();fieldMatrix.multiplyMatrices(fieldParent.matrix,dummy.matrix);centers.setMatrixAt(f.i,fieldMatrix);
    }
    for(const m of meadowMeshes)m.instanceMatrix.needsUpdate=true;centers.instanceMatrix.needsUpdate=true;
    const flight=ramp(.47,.96,flare);
    for(let i=0;i<butterflies.length;i++){
      const b=butterflies[i],phase=.5+.5*S(t*.13+i*.70),a=i*2.39996+t*.17+.45*S(t*.11+i*.55);
      const r=(1.1+10.5*phase)*flight,yy=crown.position.y+.9+(3.9+7.3*phase)*flight;
      b.root.position.set(S(a)*r,yy+.5*S(t*1.2+i),C(a)*r);
      b.root.rotation.set(.15*S(t*.8+i),a+PI/2,.25*S(t*1.3+i));
      b.root.scale.setScalar((.20+.16*(i%3)/2)*flight);b.root.visible=flight>.003;
      const flap=.26+.95*(.5+.5*S(t*(8+i%3)+i*2));
      b.wings[0].rotation.y=flap;b.wings[1].rotation.y=-flap;
      anchors.butterflies[i].copy(b.root.position);
    }
    motes.visible=flight>.003;
    for(let i=0;i<42;i++){
      const a=i*2.39996+t*.13,r=(.55+(i%11)*.36)*flight,y=.5+((t*.32+i*.173)%4+4)%4;
      dummy.position.set(S(a)*r,crown.position.y+y,C(a)*r);dummy.rotation.set(0,0,0);dummy.scale.setScalar(flight*(.65+.35*S(t*2+i))*S(PI*(y-.5)/4));dummy.updateMatrix();motes.setMatrixAt(i,dummy.matrix);
    }
    motes.instanceMatrix.needsUpdate=true;
    mats.gold.emissiveIntensity=.22+.28*energy+.10*S(t*3.1);
    mats.butterfly.emissiveIntensity=.55+.55*energy;mats.butterflyCream.emissiveIntensity=.55+.55*energy;
    mats.wingPaint.emissiveIntensity=.35+.5*energy;
    anchors.center.set(0,crown.position.y+1.25*heart.scale.x,0);anchors.apex.copy(highestPoint);
    root.userData.flare=flare;root.userData.stemHeight=stemHeight;
    return anchors;
  }
  function getAnchors(world=false){
    const convert=p=>world?root.localToWorld(p.clone()):p.clone();
    root.updateWorldMatrix(true,true);
    return {base:convert(anchors.base),center:convert(anchors.center),apex:convert(anchors.apex),butterflies:anchors.butterflies.map(convert),radius:anchors.radius,openRadius:anchors.openRadius,flare:lastFlare};
  }
  function dispose(){
    const geometries=new Set(),materials=new Set();
    root.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)}});
    for(const g of geometries)g.dispose();for(const m of materials)m.dispose();root.removeFromParent();
  }
  tick(0,.6,0);
  return {root,tick,anchors,getAnchors,dispose};
}
