// Original procedural artwork for Kazemachi. MIT licensed; no textures or borrowed assets.
import * as T from 'three';

export function starWhale(){
 const group=new T.Group();group.name='Starwhale · flying post office';
 const hull=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.1});
 const brass=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.62});
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide});
 const luminous=new T.MeshStandardMaterial({vertexColors:true,roughness:.4,emissive:0xffd891,emissiveIntensity:.4});
 const glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.25,emissive:0x75c8d3,emissiveIntensity:.25});
 // A soft bounce from the station lamps keeps the lower hull legible at night.
 // Tint the reflected light by the original paint, keeping the eyes and ink dark.
 for(const mat of [hull,brass,cloth]){
  mat.onBeforeCompile=shader=>{
   const include='#include <emissivemap_fragment>';
   shader.fragmentShader=shader.fragmentShader.replace(include,include+'\n totalEmissiveRadiance += diffuseColor.rgb * 0.16;');
  };
 }
 const colours={navy:'#163c68',teal:'#247f89',sea:'#4baba8',cream:'#f5e4b4',gold:'#e6ba64',dark:'#183c48',wood:'#966342',red:'#b74453',white:'#fff7da',ink:'#132b40'};
 const batches=new Map(),ownedGeometries=new Set(),ownedMaterials=new Set([hull,brass,cloth,luminous,glass]);
 const pivot=(parent,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o;};
 function add(parent,g,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,rotation=[0,0,0],material=hull){
  if(g.index){const old=g;g=g.toNonIndexed();old.dispose();}g.deleteAttribute('uv');
  const p=g.getAttribute('position');if(!g.getAttribute('normal'))g.computeVertexNormals();
  if(!g.getAttribute('color')){g.computeBoundingBox();const base=new T.Color(c),a=new Float32Array(p.count*3),span=Math.max(.001,g.boundingBox.max.y-g.boundingBox.min.y);for(let i=0;i<p.count;i++){const light=.91+.12*(p.getY(i)-g.boundingBox.min.y)/span;a[i*3]=base.r*light;a[i*3+1]=base.g*light;a[i*3+2]=base.b*light;}g.setAttribute('color',new T.BufferAttribute(a,3));}
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...rotation)),new T.Vector3(sx,sy,sz)));
  if(!batches.has(parent))batches.set(parent,new Map());const byMaterial=batches.get(parent);if(!byMaterial.has(material))byMaterial.set(material,[]);byMaterial.get(material).push(g);
 }
 const ball=(parent,c,x,y,z,sx,sy,sz,material=hull,detail=12)=>add(parent,new T.SphereGeometry(1,detail,8),c,x,y,z,sx,sy,sz,[0,0,0],material);
 const box=(parent,c,x,y,z,sx,sy,sz,rotation=[0,0,0],material=hull)=>add(parent,new T.BoxGeometry(1,1,1),c,x,y,z,sx,sy,sz,rotation,material);
 function rod(parent,c,a,b,r=.025,material=brass,sides=7){const start=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(start),middle=start.clone().add(end).multiplyScalar(.5);const g=new T.CylinderGeometry(r,r,delta.length(),sides,1,false);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));add(parent,g,c,...middle,1,1,1,[0,0,0],material);}
 const line=(parent,c,points,r=.02,material=brass)=>{for(let i=1;i<points.length;i++)rod(parent,c,points[i-1],points[i],r,material);};
 function bakeFixed(parent,target){parent.updateMatrix();const source=batches.get(parent);if(source){if(!batches.has(target))batches.set(target,new Map());const dest=batches.get(target);for(const [material,parts]of source){if(!dest.has(material))dest.set(material,[]);for(const g of parts){g.applyMatrix4(parent.matrix);dest.get(material).push(g);}}batches.delete(parent);}parent.removeFromParent();}
 function torus(parent,c,x,y,z,r,t=.022,rotation=[0,0,0],material=brass){add(parent,new T.TorusGeometry(r,t,6,20),c,x,y,z,1,1,1,rotation,material);}
 function star(parent,c,x,y,z,r=.12,side=1,material=brass,flat=false){const shape=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=i%2?r*.43:r;i?shape.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):shape.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);}shape.closePath();add(parent,new T.ExtrudeGeometry(shape,{depth:.018,bevelEnabled:false,steps:1}),c,x,y,z,1,1,1,[flat?-Math.PI/2:0,flat?0:side<0?Math.PI:0,0],material);}
 // Broad brow, gentle belly and a narrow tailstock: the silhouette is modelled in rings.
 const stations=[[-3.75,.16,.15],[-3.38,.33,.30],[-2.8,.59,.54],[-2.15,.85,.76],[-1.3,1.08,.97],[-.3,1.23,1.14],[.8,1.26,1.23],[1.75,1.18,1.21],[2.55,.98,1.05],[3.15,.72,.8],[3.6,.39,.45],[3.79,.08,.10]],rings=32,positions=[],indices=[],vertexColours=[];
 const navy=new T.Color(colours.navy),teal=new T.Color(colours.teal),cream=new T.Color(colours.cream);
 for(const [x,ry,rz]of stations)for(let j=0;j<=rings;j++){const angle=j/rings*Math.PI*2,n=Math.cos(angle),c=n<-.18?cream.clone().lerp(teal,T.MathUtils.smoothstep(n,-.3,-.18)):teal.clone().lerp(navy,T.MathUtils.smoothstep(n,.1,.9));positions.push(x,n*ry,Math.sin(angle)*rz);vertexColours.push(c.r,c.g,c.b);}
 for(let i=0;i<stations.length-1;i++)for(let j=0;j<rings;j++){const a=i*(rings+1)+j,b=a+rings+1;indices.push(a,a+1,b,a+1,b+1,b);}
 const hullGeometry=new T.BufferGeometry();hullGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));hullGeometry.setAttribute('color',new T.Float32BufferAttribute(vertexColours,3));hullGeometry.setIndex(indices);hullGeometry.computeVertexNormals();add(group,hullGeometry,colours.teal);
 ball(group,colours.teal,3.74,0,0,.13,.15,.19);
 function surface(x,y,side){let i=stations.findIndex(s=>s[0]>x);if(i<1)i=stations.length-1;const a=stations[i-1],b=stations[i],f=T.MathUtils.clamp((x-a[0])/(b[0]-a[0]),0,1),ry=T.MathUtils.lerp(a[1],b[1],f),rz=T.MathUtils.lerp(a[2],b[2],f);return side*(rz*Math.sqrt(Math.max(0,1-(y/ry)**2))+.045);}
 // Belly seams and tiny brass rivets remain legible against the cream underside.
 for(const side of [-1,1]){
  const seam=stations.slice(1,-1).map(([x,ry])=>[x,-ry*.20,surface(x,-ry*.20,side)]);line(group,colours.gold,seam,.018);
  for(const x of [-2,-1,0,1,2]){const y=-.20;ball(group,colours.gold,x,y,surface(x,y,side)+side*.012,.031,.031,.025,brass,8);}
  // Large glassy eyes: sculpted lid, iris, pupil and two small specular glints.
  const eye=pivot(group,2.60,.32,side*.991);eye.rotation.y=side*.20;
  ball(eye,colours.navy,0,0,0,.30,.255,.075);torus(eye,colours.gold,0,0,side*.06,.208,.018);
  ball(eye,colours.cream,0,0,side*.066,.202,.193,.038);ball(eye,'#2c6b79',.026,-.004,side*.1,.133,.15,.025,glass);
  ball(eye,colours.ink,.035,-.009,side*.126,.081,.113,.017);ball(eye,colours.white,.002,.052,side*.144,.033,.041,.012,luminous,8);ball(eye,colours.white,.075,-.051,side*.141,.015,.019,.008,luminous,8);
  bakeFixed(eye,group);
  const smile=[[1.66,-.34],[2.04,-.44],[2.55,-.43],[2.99,-.29],[3.30,-.11]].map(([x,y])=>[x,y,surface(x,y,side)+side*.025]);line(group,colours.dark,smile,.024,hull);ball(group,'#d59280',2.10,-.12,surface(2.10,-.12,side)+side*.015,.11,.05,.022);
  // A hand-laid constellation, inset stars and a trail of miniature cabin portholes.
  const constellation=[[-1.0,.49],[-.56,.71],[-.07,.57],[.43,.82],[.94,.68],[1.29,.79]].map(([x,y])=>[x,y,surface(x,y,side)]);line(group,colours.gold,constellation,.012);
  constellation.forEach((p,i)=>star(group,i%2?colours.cream:colours.gold,...p,.075,side));
  for(const x of [-2.55,-1.93,-1.28]){const y=.12,z=surface(x,y,side)+side*.015;torus(group,colours.gold,x,y,z,.105,.023);ball(group,'#a4e1d4',x,y,z+side*.017,.079,.079,.02,glass);}
 }
 // Chest fins are thick in section and have a gold outline, not paper planes.
 function fin(parent,points,side=1){const shape=new T.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,z):shape.moveTo(x,z));shape.closePath();const g=new T.ExtrudeGeometry(shape,{depth:.11,bevelEnabled:true,bevelThickness:.025,bevelSize:.035,bevelSegments:1,steps:1});g.rotateX(Math.PI/2);g.translate(0,.055,0);if(side<0){g.scale(1,1,-1);const attr=g.getAttribute('position');for(let i=0;i<attr.count;i+=3)for(let axis=0;axis<3;axis++){const a=(i+1)*3+axis,b=(i+2)*3+axis,tmp=attr.array[a];attr.array[a]=attr.array[b];attr.array[b]=tmp;}g.computeVertexNormals();}add(parent,g,colours.teal);const edge=points.map(([x,z])=>[x,.07,side*z]);edge.push(edge[0]);line(parent,colours.gold,edge,.024);const inner=points.slice(1,-1).map(([x,z])=>[x,.075,side*z]);if(inner.length>1)line(parent,colours.sea,inner,.035,hull);}
 const fins=[];for(const side of [-1,1]){const f=pivot(group,.0,-.30,side*1.08);f.name=side>0?'near-chest-fin':'far-chest-fin';fin(f,[[.25,0],[.12,.44],[-.63,1.47],[-1.65,1.86],[-1.34,.87],[-.6,.10]],side);star(f,colours.gold,-.72,.09,side*1.13,.10,1,brass,true);fins.push({f,side});}
 const tail=pivot(group,-3.64,.0,0);tail.name='tail-flukes';ball(tail,colours.teal,-.28,0,0,.46,.16,.21);
 fin(tail,[[-.15,0],[-.61,.34],[-1.3,1.42],[-2.12,1.95],[-1.92,.72],[-2.02,0],[-1.92,-.72],[-2.12,-1.95],[-1.3,-1.42],[-.61,-.34]],1);
 rod(tail,colours.gold,[-.25,.09,0],[-1.81,.09,0],.026);
 // A weathered airmail satchel on one flank, a sealed parcel on the other.
 for(const side of [-1,1]){
  const x=-1.74,y=.01,z=side*.91;
  box(group,colours.wood,x,y,z,.85,.61,.23,[0,0,-.12]);box(group,'#704b3e',x,.23,z+side*.13,.90,.18,.05,[0,0,-.12]);
  rod(group,colours.gold,[x-.36,-.21,z+side*.13],[x+.36,-.30,z+side*.13],.015);
  box(group,colours.cream,x+.02,-.03,z+side*.14,.43,.26,.017,[0,0,.09]);line(group,colours.gold,[[x-.19,.10,z+side*.156],[x+.02,-.04,z+side*.17],[x+.24,.10,z+side*.156]],.012);
  add(group,new T.CylinderGeometry(.09,.09,.035,12),colours.red,x+.02,-.04,z+side*.18,1,1,1,[Math.PI/2,0,0]);star(group,colours.gold,x+.02,-.04,z+side*.205,.042,side);
  rod(group,colours.wood,[-1.95,.70,side*.71],[x+.30,-.18,z],.035,hull);
 }
 // The post office: real windows, overhanging roof, a little deck and a working helm.
 box(group,colours.wood,-.50,1.20,0,2.20,.13,1.36);
 box(group,colours.cream,-.57,1.73,0,1.55,.98,1.05);
 for(const side of [-1,1]){
  box(group,colours.navy,-.57,2.28,side*.33,1.93,.10,.86,[side*.53,0,0]);
  rod(group,colours.gold,[-1.54,2.09,side*.72],[.40,2.09,side*.72],.025);
  for(const x of [-1.00,-.55,-.10]){box(group,colours.wood,x,1.78,side*.537,.30,.39,.032);box(group,'#77bfc7',x,1.80,side*.56,.23,.28,.027,[0,0,0],glass);rod(group,colours.gold,[x-.135,1.78,side*.582],[x+.135,1.78,side*.582],.012);}
  rod(group,colours.gold,[-1.31,1.27,side*.63],[-1.31,1.58,side*.63],.018);rod(group,colours.gold,[-1.31,1.58,side*.63],[.53,1.58,side*.63],.018);
 }
 rod(group,colours.gold,[-1.54,2.51,0],[.40,2.51,0],.028);
 box(group,colours.teal,.222,1.63,0,.031,.64,.35);box(group,colours.gold,.245,1.77,0,.025,.035,.23);ball(group,colours.gold,.25,1.57,.105,.025,.025,.025,brass,8);
 for(let i=0;i<3;i++)box(group,colours.wood,.40+i*.17,1.26-i*.08,0,.22,.09,.52);
 box(group,colours.wood,1.14,1.23,0,.83,.08,.88);
 const helm=pivot(group,1.29,1.64,0);helm.name='observation-helm';torus(helm,colours.wood,0,0,0,.235,.035,[0,Math.PI/2,0],hull);ball(helm,colours.gold,0,0,0,.07,.07,.07,brass);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;rod(helm,colours.gold,[0,0,0],[0,Math.sin(a)*.30,Math.cos(a)*.30],.017);}rod(group,colours.wood,[1.29,1.23,0],[1.29,1.65,0],.055,hull);
 // A curved triangular sail, edged by physical ropes, carries a raised gold postal star.
 const mast=pivot(group,-.95,2.41,0);rod(mast,colours.wood,[0,-.15,0],[0,1.30,0],.040,hull);ball(mast,colours.gold,0,1.33,0,.07,.07,.07,brass,8);
 const sail=pivot(mast,0,0,0),sailPositions=[],sailIndices=[],N=10;sail.name='postal-sail';
 for(let row=0;row<=N;row++)for(let col=0;col<=N-row;col++){const u=row/N,v=col/N;const x=u*1.88,y=.06+v*1.16,z=.025+Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*.25;sailPositions.push(x,y,z);}
 const at=(r,c)=>r*(N+1)-r*(r-1)/2+c;for(let r=0;r<N;r++)for(let c=0;c<N-r;c++){sailIndices.push(at(r,c),at(r+1,c),at(r,c+1));if(c<N-r-1)sailIndices.push(at(r+1,c),at(r+1,c+1),at(r,c+1));}
 const sailG=new T.BufferGeometry();sailG.setAttribute('position',new T.Float32BufferAttribute(sailPositions,3));sailG.setIndex(sailIndices);sailG.computeVertexNormals();add(sail,sailG,colours.cream,0,0,0,1,1,1,[0,0,0],cloth);
 line(sail,colours.gold,[[0,.06,.025],[1.88,.06,.025],[0,1.22,.025],[0,.06,.025]],.018);star(sail,colours.gold,.53,.43,.20,.17,1);star(sail,colours.gold,.53,.43,-.015,.17,-1);
 rod(group,colours.wood,[-.95,3.65,0],[1.6,1.27,.45],.012,hull,5);rod(group,colours.wood,[-.95,3.65,0],[1.6,1.27,-.45],.012,hull,5);
 // Lanterns hang from solid articulated brackets; their glow reacts to gathered light.
 const lanterns=[];for(const x of [-2.46,1.34]){
  const l=pivot(group,x,-.70,0);l.name='hanging-lantern-'+lanterns.length;rod(l,colours.gold,[0,0,0],[0,-.85,0],.024);torus(l,colours.gold,0,-.74,0,.07,.015);
  ball(l,colours.gold,0,-.79,0,.18,.065,.18,brass);ball(l,colours.gold,0,-1.21,0,.18,.055,.18,brass);ball(l,colours.cream,0,-1.0,0,.14,.20,.14,luminous);
  for(const z of [-.13,.13])rod(l,colours.gold,[0,-.8,z],[0,-1.20,z],.015);lanterns.push(l);
 }
 // Consolidate by rigid part and material without importing a geometry utility.
 for(const [parent,byMaterial]of batches)for(const [material,parts]of byMaterial){const total=parts.reduce((n,g)=>n+g.getAttribute('position').count,0),out=new T.BufferGeometry();for(const attribute of ['position','normal','color']){const data=new Float32Array(total*3);let offset=0;for(const g of parts){const src=g.getAttribute(attribute).array;data.set(src,offset);offset+=src.length;}out.setAttribute(attribute,new T.BufferAttribute(data,3));}out.computeBoundingSphere();const mesh=new T.Mesh(out,material);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);ownedGeometries.add(out);for(const g of parts)g.dispose();}batches.clear();
 const moteGeometry=new T.OctahedronGeometry(.07,0),moteMaterial=new T.MeshStandardMaterial({color:0xffe2a2,emissive:0xffba60,emissiveIntensity:1.3,roughness:.4}),motes=new T.InstancedMesh(moteGeometry,moteMaterial,18);motes.instanceMatrix.setUsage(T.DynamicDrawUsage);motes.frustumCulled=false;group.add(motes);ownedGeometries.add(moteGeometry);ownedMaterials.add(moteMaterial);
 const matrix=new T.Matrix4(),q=new T.Quaternion(),position=new T.Vector3(),scale=new T.Vector3(),up=new T.Vector3(0,1,0);let disposed=false;
 function tick(timeSeconds,level=0,reduced=false){if(disposed)return;const time=Number.isFinite(timeSeconds)?timeSeconds%100000:0,light=T.MathUtils.clamp(Number.isFinite(level)?level:0,0,1),t=reduced?0:time;
  for(const {f,side}of fins){f.rotation.x=side*(.13+Math.sin(t*1.35+side*.25)*.13);f.rotation.y=side*Math.sin(t*.7)*.025;}
  tail.rotation.z=Math.sin(t*1.35-.7)*.075;tail.rotation.x=Math.sin(t*.9)*.045;
  sail.rotation.y=Math.sin(t*.8)*.055;helm.rotation.x=Math.sin(t*.35)*.12;
  lanterns.forEach((l,i)=>{l.rotation.z=Math.sin(t*.9+i)*.06;l.rotation.x=Math.sin(t*.7+i)*.035;});
  luminous.emissiveIntensity=.35+light*1.35+(reduced?0:(.5+.5*Math.sin(time*1.5))*.12);glass.emissiveIntensity=.23+light*.65;moteMaterial.emissiveIntensity=.7+light*1.8;
  for(let i=0;i<18;i++){const a=i*2.399963+t*.14,r=1.25+(i%3)*.18;position.set(-2.7+(i%7)*.78,Math.sin(a)*r*.7+.25,Math.cos(a)*r);const size=(.06+light*.94)*(reduced?1:.78+Math.sin(t*1.1+i)*.22);scale.setScalar(size);q.setFromAxisAngle(up,a);matrix.compose(position,q,scale);motes.setMatrixAt(i,matrix);}motes.instanceMatrix.needsUpdate=true;
 }
 tick(0,0,true);
 return {group,tick,dispose(){if(disposed)return;disposed=true;for(const g of ownedGeometries)g.dispose();for(const m of ownedMaterials)m.dispose();ownedGeometries.clear();ownedMaterials.clear();group.clear();group.removeFromParent();}};
}
