/** Kazemachi / The Harbour Whale. All geometry is original and procedural.
 * +X nose, -X tail, +Y up. createWhale(parent).tick(absoluteSeconds,energy,flare).
 * Designed for a 40 m subject; nautical city is carried on a supported saddle.
 */
import * as T from 'three';
import {outfit,portraits,rigging} from './harbour-crew.mjs';
import {Yard} from './primitives.mjs';

const PI=Math.PI,TAU=PI*2,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
const C={navy:0x073c55,deep:0x052c43,blue:0x137f9b,teal:0x138b91,
  jade:0x36b6a3,ivory:0xfff1d4,white:0xf3f7e8,wood:0x8c5141,
  woodLight:0xcf9260,gold:0xe9ae4d,brass:0xb17c35,amber:0xffcf72,
  coral:0xe66c51,red:0xb64244,roof:0x167b88,roofLight:0x5cb4ac,
  wall:0xf4d9aa,shadow:0x7b503f,glass:0x76d8d3,black:0x081f34};

function mat(color,roughness=.52,metalness=.0,extra={}){
  return new T.MeshStandardMaterial({color,roughness,metalness,...extra});
}
function attachBatch(parent,yard,material,name){const m=yard.mesh(material,name);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function rod(y,c,a,b,r=.035,n=9){y.rod(c,a,b,r,n);}
function path(y,c,p,r=.035,n=36){y.path(c,p,r,n,7);}
function ball(parent,material,p,s,name){const m=new T.Mesh(new T.SphereGeometry(1,40,24),material);m.position.set(...p);m.scale.set(...s);m.name=name;parent.add(m);m.castShadow=true;m.receiveShadow=true;return m;}
function tube(parent,material,p,r,name,n=80){const curve=new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a)));const m=new T.Mesh(new T.TubeGeometry(curve,n,r,8,false),material);m.name=name;parent.add(m);return m;}
function colorMix(a,b,t){return new T.Color(a).lerp(new T.Color(b),clamp(t,0,1));}
const sections=[[-17.0,.23,.35,-.10],[-15.4,.53,.67,-.05],[-13,1.0,1.10,.0],[-10,1.80,1.90,.16],[-7,2.85,2.95,.22],[-4,3.66,3.85,.15],[0,4.10,4.55,.05],[4,4.20,4.80,.02],[8,4.0,4.72,-.02],[11.5,3.70,4.38,-.08],[14,3.40,4.04,-.17],[16.1,2.90,3.46,-.26],[17.15,1.82,2.37,-.28],[17.75,.01,.02,-.28]];
function profile(x){
 let k=0;while(k<sections.length-2&&x>sections[k+1][0])k++;
 const a=sections[k],b=sections[k+1],p=sections[Math.max(0,k-1)],q=sections[Math.min(sections.length-1,k+2)];
 const u=clamp((x-a[0])/(b[0]-a[0]),0,1),out=[];
 for(let j=1;j<4;j++){
  const m0=(b[j]-p[j])/(b[0]-p[0])*(b[0]-a[0]);
  const m1=(q[j]-a[j])/(q[0]-a[0])*(b[0]-a[0]);
  out.push((2*u*u*u-3*u*u+1)*a[j]+(u*u*u-2*u*u+u)*m0+(-2*u*u*u+3*u*u)*b[j]+(u*u*u-u*u)*m1);
 }return out;
}
function surface(x,a,offset=0){const [ry,rz,cy]=profile(x);return [x,cy+(ry+offset)*Math.cos(a),(rz+offset)*Math.sin(a)];}
function bodyGeometry(){
 const N=96,R=56,pos=[],col=[],idx=[];
 for(let i=0;i<=N;i++){
  const x=lerp(-17,17.75,i/N),[ry,rz,cy]=profile(x);
  for(let j=0;j<=R;j++){
   const a=j/R*TAU,c=Math.cos(a),s=Math.sin(a),yy=cy+ry*c;
   pos.push(x,yy,rz*s);
   let co=colorMix(C.navy,C.teal,Math.pow(clamp(1-c,0,1),.7)*.72);
   if(c<-.18)co=colorMix(C.teal,C.white,T.MathUtils.smoothstep(-c,.18,.43));
   // Soft, intentional light along the broad cheek; no texture noise.
   if(c>-.18&&c<.58)co.lerp(new T.Color(C.blue),.20*Math.sin(i/N*PI));
   col.push(co.r,co.g,co.b);
   const k=i*(R+1)+j;if(i&&j)idx.push(k-R-2,k,k-1,k-R-2,k-R-1,k);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function leafGeometry(points,thickness=.20,segments=48,rings=12){
 // Parametric hydrofoil, with a rounded lens cross-section and coherent normals.
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(p[0],p[1],p[2])));
 const positions=[],colors=[],ix=[];
 for(let i=0;i<=segments;i++){
  const u=i/segments,p=curve.getPoint(u),w=lerp(points[0][3],points[points.length-1][3],u);
  let kk=0;while(kk<points.length-2&&u>(kk+1)/(points.length-1))kk++;
  const a=points[kk][3],b=points[kk+1][3],ww=lerp(a,b,(u-kk/(points.length-1))*(points.length-1));
  const tangent=curve.getTangent(u),across=new T.Vector3(-tangent.z,0,tangent.x).normalize();
  for(let j=0;j<=rings;j++){
   const theta=j/rings*TAU,s=Math.sin(theta),c=Math.cos(theta);
   positions.push(p.x+across.x*ww*s,p.y+thickness*Math.pow(Math.sin(PI*u),.5)*c,p.z+across.z*ww*s);
   const co=colorMix(c<0?C.ivory:C.navy,c<0?C.white:C.teal,u*.7);colors.push(co.r,co.g,co.b);
   const k=i*(rings+1)+j;if(i&&j)ix.push(k-rings-2,k,k-1,k-rings-2,k-rings-1,k);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
function addHydrofoil(parent,points,material,name,thickness=.20){const m=new T.Mesh(leafGeometry(points,thickness),material);m.name=name;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function roof(y,x,z,baseY,w,d,h,color=C.roof){
 // Four-planed hip roof with a slightly upturned copper ridge.
 const p=[x-w/2,baseY,z-d/2,x+w/2,baseY,z-d/2,x+w/2,baseY,z+d/2,x-w/2,baseY,z+d/2,x,baseY+h,z-d*.24,x,baseY+h,z+d*.24];
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex([0,1,4,1,2,5,1,5,4,2,3,5,3,0,4,3,4,5]);g.computeVertexNormals();y.push(g,color);
 y.box(C.gold,x,baseY+.03,z,w+.08,.08,d+.08);rod(y,C.gold,[x,baseY+h,z-d*.26],[x,baseY+h,z+d*.26],.035);
}
function railing(y,a,b,height=.48){
 const v=new T.Vector3(...b).sub(new T.Vector3(...a)),len=v.length(),n=Math.max(1,Math.ceil(len/.6));
 for(let i=0;i<=n;i++){const t=i/n,p=a.map((x,j)=>lerp(x,b[j],t));rod(y,C.brass,p,[p[0],p[1]+height,p[2]],.025);}
 rod(y,C.gold,[a[0],a[1]+height,a[2]],[b[0],b[1]+height,b[2]],.030);
 rod(y,C.brass,[a[0],a[1]+height*.48,a[2]],[b[0],b[1]+height*.48,b[2]],.018);
}

export function createWhale(parent,options={}){
 const root=new T.Group();root.name='Kazemachi | Harbour Whale';parent.add(root);
 const bodyMat=mat(0xffffff,.34,.12,{vertexColors:true}),townMat=mat(0xffffff,.54,.16,{vertexColors:true,side:T.DoubleSide});
 const goldMat=mat(C.gold,.30,.65),darkMat=mat(C.deep,.42,.08),ivoryMat=mat(C.white,.32,.02);
 const glowMat=mat(C.amber,.28,.3,{emissive:C.amber,emissiveIntensity:.35});
 const aquaGlow=mat(C.jade,.27,.12,{emissive:C.jade,emissiveIntensity:.18});
 const body=new T.Mesh(bodyGeometry(),bodyMat);body.name='Continuous variable-section whale body';body.castShadow=true;body.receiveShadow=true;root.add(body);
 const rest=new Float32Array(body.geometry.attributes.position.array),bodyPos=body.geometry.attributes.position;
 const flexible=[];
 // Rear caudal joint follows the analytic body deformation; lobes have their own hinges.
 const tailJoint=new T.Group();tailJoint.position.set(-16.5,-.1,0);root.add(tailJoint);
 const tailLobes=[];
 for(const side of [-1,1]){
  const joint=new T.Group();joint.name=side>0?'Near tail fluke hinge':'Far tail fluke hinge';tailJoint.add(joint);tailLobes.push(joint);
  addHydrofoil(joint,[[0,0,0,.35],[-1.1,.15,side*1.8,1.20],[-2.8,.35,side*4.6,1.65],[-4.8,.50,side*7.0,.95],[-5.4,.65,side*7.95,.015]],bodyMat,'Sculpted bifurcated tail fluke',.25);
  const y=new Yard();path(y,C.gold,[[.05,.21,0],[-1.2,.39,side*1.8],[-2.8,.57,side*4.5],[-4.8,.66,side*7.0]],.065,42);
  path(y,C.jade,[[-.8,.26,side*.7],[-2,.45,side*2.4],[-4.1,.55,side*4.5],[-5.2,.58,side*6.8]],.055,40);
  attachBatch(joint,y,townMat,'Tail gilded tide lines');
 }
 const fins=[];
 for(const side of [-1,1]){
  const fin=new T.Group();fin.name=side>0?'Near pectoral shoulder':'Far pectoral shoulder';fin.position.set(4.1,-1.05,side*3.7);root.add(fin);fins.push({root:fin,side});
  addHydrofoil(fin,[[.3,0,0,.55],[-.6,-.45,side*1.8,1.25],[-2.6,-.95,side*4.5,1.30],[-5.0,-1.0,side*7.2,.75],[-6.4,-.55,side*8.1,.015]],bodyMat,'Long elegant pectoral fin',.25);
  const y=new Yard();path(y,C.gold,[[.2,.15,0],[-.6,-.18,side*1.9],[-2.5,-.68,side*4.4],[-4.9,-.76,side*7.2]],.060,44);
  path(y,C.ivory,[[-.5,-.40,side*1.0],[-2.5,-.80,side*2.8],[-4.9,-.98,side*5.4],[-6.1,-.57,side*7.8]],.075,42);
  attachBatch(fin,y,townMat,'Pectoral navigation inlay');
 }
 // The dorsal fin is deliberately low enough that its root remains under the saddle.
 const dorsal=new T.Group();dorsal.position.set(-8.5,2.25,0);root.add(dorsal);
 addHydrofoil(dorsal,[[1,0,0,.42],[-.2,1.1,0,.5],[-1.5,2.6,0,.28],[-2.6,3.1,0,.015]],bodyMat,'Swept dorsal crest',.18);
 flexible.push({root:dorsal,x:-8.5,y:2.25,z:0});

 // Smiling cheek seams and broad pleated ivory throat, placed on the actual body.
 const smileYard=new Yard();
 for(const side of [-1,1]){
  const lip=[];for(let j=0;j<=44;j++){const x=lerp(7.0,17.58,j/44),a=side*(1.98-.10*Math.sin(j/44*PI));lip.push(surface(x,a,.065));}
  path(smileYard,C.deep,lip,.088,84);
  const lowerLip=[];for(let j=0;j<=40;j++){const x=lerp(8.1,17.20,j/40),a=side*(2.07-.10*Math.sin(j/40*PI));lowerLip.push(surface(x,a,.072));}
  path(smileYard,C.gold,lowerLip,.042,76);
  // cheek compass ornament, anchored in the upper-side skin.
  const cx=7.65,cy=.1,cz=side*4.68;
  const diamond=[[cx-.65,cy,cz],[cx,cy+.9,cz-.01*side],[cx+.65,cy,cz],[cx,cy-.9,cz-.01*side],[cx-.65,cy,cz]];
  path(smileYard,C.gold,diamond,.045,48);
  rod(smileYard,C.gold,[cx-1.1,cy,cz],[cx+1.1,cy,cz],.025);
  smileYard.ball(C.amber,cx,cy,cz+side*.025,.13,.13,.07,16);
 }
 for(let k=-4;k<=4;k++){
  const z=k*.54,p=[];
  for(let j=0;j<=24;j++){const x=lerp(1.4,16.7,j/24),[ry,rz,cy]=profile(x),zz=z*Math.sin((x-1.4)/15.3*PI*.78);const y=cy-ry*Math.sqrt(Math.max(0,1-(zz/rz)**2))-.026;p.push([x,y,zz]);}
  path(smileYard,k%2?0xc3d8cb:0xd3e3d3,p,.036,48);
 }
 attachBatch(root,smileYard,townMat,'Mouth, throat pleats and cheek compasses');

 const eyes=[];
 const blow=surface(10.5,0,0)[1],gill=new Yard()
 gill.ball(C.navy,10.5,blow-.047,0,.394,.188,.421,15)
 gill.tor(C.gold,10.5,blow+.041,0,.34,.047,false,26,7)
 gill.cyl(C.deep,10.5,blow+.083,0,.276,.321,.127,19)
 attachBatch(root,gill,townMat,'Fountain mouth')
 root.userData.vent=blow+.107
 for(const side of [-1,1]){
  const eg=new T.Group();eg.name=side>0?'Near expressive eye':'Far expressive eye';eg.position.set(12.45,.70,side*4.25);eg.scale.set(1.30,1.30,1);
  eg.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(.43,.06,side*.90).normalize());root.add(eg);
  ball(eg,darkMat,[0,0,0],[1.13,.94,.27],'Soft dark eye surround');
  ball(eg,ivoryMat,[0,.005,.14],[.92,.76,.28],'Warm ivory sclera');
  const iris=ball(eg,mat(C.teal,.20,.22),[.22,.02,.36],[.57,.60,.115],'Sea-green iris');
  const ir=new T.Mesh(new T.TorusGeometry(.48,.033,10,64),goldMat);ir.position.set(.22,.02,.455);ir.scale.y=1.03;eg.add(ir);
  ball(eg,darkMat,[.255,.035,.45],[.32,.40,.075],'Large friendly pupil');
  ball(eg,mat(0xffffff,.1),[.09,.24,.507],[.14,.17,.045],'Large eye catchlight');
  ball(eg,mat(0xffffff,.1),[.38,-.13,.514],[.057,.065,.025],'Small eye catchlight');
  tube(eg,mat(C.teal,.40),[[-.94,.22,.19],[-.62,.78,.18],[0,.94,.12],[.64,.74,.13],[1.0,.27,.12]],.13,'Sweeping eyebrow',42);
  const lid=new T.Group();eg.add(lid); // Upper lid scales for a calm, deterministic blink.
  const lidMesh=ball(lid,mat(C.teal,.38),[0,.57,.20],[.98,.18,.30],'Upper eyelid');
  const gaze=new T.Group(),pupil=eg.children.slice(2,7)
  eg.add(gaze);for(const p of pupil)gaze.add(p)
  eyes.push({root:eg,lid:lidMesh,gaze});
 }
 // Smooth amber inlays, individually following the bending waist.
 const lightMeshes=[];
 for(const side of [-1,1]){
  for(let stripe=0;stripe<3;stripe++){
   const p=[];for(let j=0;j<=72;j++){const x=lerp(-13.8,5.8,j/72),a=side*(1.05+stripe*.22+.10*Math.sin((x+10)*.28));p.push(surface(x,a,.038));}
   const m=tube(root,stripe===1?glowMat:goldMat,p,stripe===1?.055:.038,'Long flowing navigation inlay');m.userData.rest=new Float32Array(m.geometry.attributes.position.array);lightMeshes.push(m);
  }
  for(let j=0;j<11;j++){
   const x=-12+j*1.24,a=side*(1.52+.05*Math.sin(j)),p=surface(x,a,.085);
   const m=ball(root,glowMat,p,[.13,.13,.13],'Amber bioluminescent waymark');flexible.push({root:m,x:p[0],y:p[1],z:p[2]});
  }
 }

 // Saddlery: broad leather pads, brass ribs, and curved braces physically carry the town.
 const harness=new Yard(),deck=new Yard();
 for(const x of [-5.1,4.9]){
  const p=[];for(let j=0;j<=64;j++)p.push(surface(x,lerp(-2.18,2.18,j/64),.10));
  path(harness,C.wood,p,.19,84);
  const a=[];for(let j=0;j<=64;j++)a.push(surface(x,lerp(-2.20,2.20,j/64),.26));path(harness,C.gold,a,.048,84);
  for(const side of [-1,1]){
   rod(harness,C.brass,[x,3.15,side*2.75],[x,4.8,side*2.35],.13,12);
   rod(harness,C.gold,[x,2.0,side*3.50],[x,4.70,side*3.0],.07,10);
   harness.box(C.gold,x,3.03,side*3.0,.70,.56,.15);
   harness.box(C.deep,x,3.04,side*3.105,.36,.27,.04);
  }
 }
 // An elongated octagonal deck; planked rather than a floating slab.
 deck.cyl(C.brass,0,4.57,0,1,1,.26,64,0,0,0); // overwritten by a broad ellipse via matrix scope below
 deck.in(0,0,0,0,y=>{y.cyl(C.wood,0,4.68,0,1,1,.26,96);},0,0,1);
 // Main planks make an organic elliptical shipyard footprint.
 for(let k=-19;k<=19;k++){
  const z=k*.17,w=14.2*Math.sqrt(Math.max(0,1-(z/3.40)**2));
  deck.box(k%3?C.woodLight:0xbc8157,0,4.82,z,w,.16,.155);
 }
 for(const side of [-1,1]){
  const arc=[];for(let j=0;j<=48;j++){const a=lerp(0,PI,j/48);arc.push([7.12*Math.cos(a),4.86,side*3.41*Math.sin(a)]);}path(deck,C.gold,arc,.12,80);
  for(let j=1;j<15;j++){const a=PI*j/15,x=7.05*Math.cos(a),z=side*3.34*Math.sin(a);rod(deck,C.brass,[x,4.88,z],[x,5.45,z],.03);}
  const upper=arc.map(p=>[p[0],5.45,p[2]]);path(deck,C.gold,upper,.035,80);
  // Arched outboard braces below each projecting quay.
  for(const x of [-3.8,0,3.8]){const [ry,rz,cy]=profile(x),anchorY=cy+ry*Math.sqrt(Math.max(0,1-(3.25/rz)**2));path(harness,C.brass,[[x,anchorY-.04,side*3.25],[x,3.8,side*3.7],[x,4.65,side>0?4.1:-3.35]],.09,24);}
 }
 attachBatch(root,harness,townMat,'Leather saddle and structural brass ribs');
 attachBatch(root,deck,townMat,'Elliptical planked town deck');

 const city=new T.Group();city.name='Living harbour on the whale back';root.add(city);
 const buildings=new Yard(),details=new Yard(),windowLight=new Yard();
 const lamps=[];
 function house(x,z,w,d,h,roofColor,turn=0){
  const y0=4.94;
  buildings.in(x,y0,z,turn,y=>{
   y.box(C.brass,0,.041,0,w+.15,.239,d+.15);
   y.box(C.wall,0,h/2,0,w,h,d);
   for(const sx of [-1,1])for(const sz of [-1,1])y.box(C.wood,sx*(w/2-.035),h/2,sz*(d/2-.035),.08,h,.08);
   y.box(C.wood,0,h*.62,0,w+.05,.08,d+.05);
   roof(y,0,0,h,w+.34,d+.34,.66,roofColor);
   // Door faces the visible +Z quay.
   y.box(C.deep,0,.41,d/2+.018,.34,.76,.045);y.box(C.gold,.12,.40,d/2+.05,.04,.05,.04);
   for(const side of [-1,1]){
    y.box(C.wood,side*w*.28,h*.69,d/2+.025,.36,.42,.05);
    y.box(C.glass,side*w*.28,h*.69,d/2+.055,.27,.33,.025);
    y.box(C.gold,side*w*.28,h*.69,d/2+.076,.022,.35,.02);y.box(C.gold,side*w*.28,h*.69,d/2+.076,.28,.022,.02);
    y.box(C.wood,side*w*.28,h*.69-.28,d/2+.16,.44,.12,.30);
    for(let j=0;j<4;j++)y.ball(j%2?C.coral:0x83b96e,side*w*.28+(j-1.5)*.09,h*.69-.17,d/2+.19,.065,.06,.065,8);
   }
   y.cyl(C.wood,w*.30,h+.52,-d*.2,.12,.15,.65,10);y.cyl(C.gold,w*.30,h+.86,-d*.2,.19,.19,.07,10);
  });
 }
 const houseGlow=(x,z,w,d,h,turn=0)=>windowLight.in(x,4.94,z,turn,y=>{for(const side of [-1,1])y.box(0xffd28b,side*w*.28,h*.69,d/2+.093,.25,.31,.018)});
 houseGlow(-4.6,.7,1.85,1.55,1.75,-.12);houseGlow(-2.6,-1.25,1.65,1.55,2.30,.1);houseGlow(2,1.35,1.65,1.45,1.85,.08);houseGlow(4.1,.35,1.7,1.7,2.35,-.14);houseGlow(2.95,-1.65,1.35,1.2,1.55,.06);
 house(-4.6,.7,1.85,1.55,1.75,C.coral,-.12);
 house(-2.6,-1.25,1.65,1.55,2.30,C.roof,.1);
 // Open arrival plaza: the observatory stair and roof now have clearance.
 house(2.0,1.35,1.65,1.45,1.85,C.coral,.08);
 house(4.1,.35,1.7,1.7,2.35,C.roof,-.14);
 house(2.95,-1.65,1.35,1.2,1.55,C.woodLight,.06);
 // Long harbour balcony in front of the houses.
 buildings.box(C.wood,-.1,4.99,3.62,9.2,.22,1.2);
 for(let i=-8;i<=8;i++)buildings.box(i%2?C.woodLight:0xb4774b,i*.51,5.13,3.62,.48,.08,1.2);
 railing(buildings,[-4.6,5.15,4.2],[4.5,5.15,4.2],.55);
 for(const x of [-4.2,0,4.2]){
  rod(buildings,C.brass,[x,3.8,3.60],[x,4.98,4.12],.08);
  rod(buildings,C.brass,[x,4.98,2.9],[x,4.98,4.12],.08);
 }
 // Two suspended footbridge towers, firmly on the deck, carry the sagging walk.
 const bridgeZ=-3.1,bridgeA=-4.0,bridgeB=3.8;
 for(const x of [bridgeA,bridgeB]){
  for(const z of [bridgeZ-.43,bridgeZ+.43]){
   buildings.box(C.brass,x,6.13,z,.14,2.55,.14);buildings.ball(C.gold,x,7.45,z,.16,.16,.16,12);
   rod(buildings,C.brass,[x,4.94,z],[x+(x<0?.7:-.7),5.55,z],.065);
  }
  rod(buildings,C.gold,[x,7.2,bridgeZ-.53],[x,7.2,bridgeZ+.53],.065);
 }
 for(let j=0;j<30;j++){
  const u=j/29,x=lerp(bridgeA,bridgeB,u),by=6.05-.62*Math.sin(PI*u);
  buildings.box(j%3?C.woodLight:C.wood,x,by,bridgeZ,.245,.09,.80,0,Math.cos(PI*u)*-.075);
  for(const side of [-1,1]){
   if(j%2===0)rod(buildings,C.brass,[x,by,bridgeZ+side*.40],[x,by+.70,bridgeZ+side*.40],.016,6);
   if(j%3===0)rod(buildings,C.gold,[x,by+.7,bridgeZ+side*.40],[x,7.25-.56*Math.sin(PI*u),bridgeZ+side*.40],.014,6);
  }
 }
 for(const side of [-1,1]){
  path(buildings,C.gold,Array.from({length:40},(_,j)=>{const u=j/39;return [lerp(bridgeA,bridgeB,u),7.25-.56*Math.sin(PI*u),bridgeZ+side*.40];}),.028,64);
  path(buildings,C.wood,Array.from({length:40},(_,j)=>{const u=j/39;return [lerp(bridgeA,bridgeB,u),6.75-.62*Math.sin(PI*u),bridgeZ+side*.40];}),.021,64);
 }
 // Observatory is a small brass dome on a legged pier, with real stairs.
 const ox=.2,oz=-.65;
 for(const a of [0,PI/2,PI,PI*1.5])rod(buildings,C.brass,[ox+Math.cos(a)*1.18,4.83,oz+Math.sin(a)*1.18],[ox+Math.cos(a)*1.18,7.15,oz+Math.sin(a)*1.18],.10,12);
 buildings.cyl(C.brass,ox,7.15,oz,1.55,1.55,.18,64);buildings.cyl(C.ivory,ox,7.68,oz,1.30,1.35,1.02,48);
 buildings.cyl(C.roof,ox,8.23,oz,1.45,1.45,.12,64);buildings.ball(C.brass,ox,8.27,oz,1.39,1.3,1.39,48);
 // equatorial dome seam, windows and balcony
 buildings.tor(C.gold,ox,8.25,oz,1.4,.045,false,72,8);
 for(let j=0;j<8;j++){
  const a=TAU*j/8;buildings.in(ox+1.31*Math.sin(a),7.77,oz+1.31*Math.cos(a),a,y=>{y.box(C.deep,0,0,0,.32,.47,.08);y.box(C.glass,0,0,.05,.24,.37,.02);});
 }
 for(let j=0;j<13;j++){
  const u=j/12,x=lerp(-2.6,-.4,u),yy=lerp(5.0,7.15,u);buildings.box(C.woodLight,x,yy,oz+1.9,.24,.12,.7);
 }
 for(const side of [-1,1])rod(buildings,C.brass,[-2.7,5.60,oz+1.9+side*.38],[-.35,7.80,oz+1.9+side*.38],.035);
 // Crescent astrolabe above the dome.
 buildings.rod(C.brass,[ox,9.35,oz],[ox,10.2,oz],.045,10);buildings.tor(C.gold,ox,10.14,oz,.42,.045,true,64,8);
 buildings.ball(C.amber,ox,10.14,oz,.12,.12,.12,16);
 rod(buildings,C.brass,[ox-.22,9.38,oz+.55],[ox,9.8,oz+.55],.055,10);rod(buildings,C.brass,[ox+.22,9.38,oz+.55],[ox,9.8,oz+.55],.055,10);
 const telescope=new T.Group();telescope.position.set(ox,9.8,oz+.55);city.add(telescope);
 const tel=new Yard();tel.rod(C.brass,[0,0,.6],[0,.65,2.0],.20,20);tel.rod(C.navy,[0,.60,1.91],[0,.68,2.12],.235,24);tel.ball(C.glass,0,.68,2.13,.20,.20,.08,24);tel.rod(C.gold,[0,0,0],[0,.1,.8],.08,12);attachBatch(telescope,tel,townMat,'Slowly tracking observatory telescope');
 // Front light keeper's gallery carries the tide marker. Trim follows
 // the rail rather than crossing a face or being fixed to the lens.
 for(let k=-8;k<=8;k++){
  const x=k*.51
  buildings.box(k%2?C.roof:C.coral,x,5.053,4.243,.501,.241,.129)
  buildings.ball(C.gold,x,5.047,4.313,.031,.033,.022,7)
 }
 for(let i=0;i<15;i++){
  const x=(i-7)*.597
  buildings.rod(C.brass,[x,4.88,4.185],[x,5.074,4.261],.026,7)
  windowLight.ball(i%3===0?0x91ece1:0xffc35a,x,4.817,4.194,.055,.074,.055,9)
 }
 // Forward lightkeeper tower and a striped lantern roof.
 const lx=5.45,lz=-1.42;
 buildings.cyl(C.brass,lx,5.053,lz,.68,.85,.437,24);
 buildings.cyl(C.wall,lx,6.70,lz,.45,.63,3.05,24);
 for(let i=0;i<4;i++)buildings.cyl(C.teal,lx,5.6+i*.66,lz,.63-i*.036,.64-i*.036,.18,24);
 buildings.cyl(C.gold,lx,8.28,lz,.82,.82,.16,24);
 buildings.cyl(C.deep,lx,8.75,lz,.48,.48,.80,20);
 for(let j=0;j<8;j++){const a=j/8*TAU;rod(buildings,C.gold,[lx+.5*Math.sin(a),8.35,lz+.5*Math.cos(a)],[lx+.5*Math.sin(a),9.13,lz+.5*Math.cos(a)],.025);}
 buildings.cyl(C.coral,lx,9.38,lz,.0,.88,.70,24);buildings.ball(C.gold,lx,9.80,lz,.13,.17,.13,16);
 const lantern=ball(city,glowMat,[lx,8.75,lz],[.33,.35,.33],'Lighthouse illuminated heart');lamps.push(lantern);

 // Rotating four-sail windmill, mast has diagonal guy braces and a broad base.
 rod(buildings,C.brass,[-4.8,8.32,-1.34],[-4.8,8.32,-2.5],.13,12);
 const wind=new T.Group();wind.position.set(-4.8,8.32,-2.5);city.add(wind);
 buildings.cyl(C.wall,-4.8,6.5,-1.34,.52,.88,3.1,32);buildings.cyl(C.brass,-4.8,5.03,-1.34,.98,.98,.20,32);
 buildings.cyl(C.roof,-4.8,8.18,-1.34,.0,.75,.95,32);
 for(const side of [-1,1])rod(buildings,C.brass,[-4.8+side*.58,5.10,-1.4],[-4.8+side*.2,7.8,-1.4],.05);
 const sails=new Yard();
 for(let k=0;k<4;k++){
  const a=k*PI/2,ca=Math.cos(a),sa=Math.sin(a);
  const tr=(r,w,z)=>[ca*r-sa*w,sa*r+ca*w,z];
  rod(sails,C.brass,[0,0,.12],tr(2.38,0,.12),.045,10);
  const g=new T.BufferGeometry(),p=[...tr(.6,-.12,.13),...tr(2.24,-.12,.13),...tr(2.34,.53,.13),...tr(.82,.34,.13)];g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();sails.push(g,C.ivory);
  path(sails,C.gold,[tr(.6,-.12,.16),tr(2.24,-.12,.16),tr(2.34,.53,.16),tr(.82,.34,.16),tr(.6,-.12,.16)],.025,20);
  for(let j=1;j<5;j++)rod(sails,C.wood,tr(.65+j*.31,-.10,.17),tr(.78+j*.31,.36+j*.035,.17),.012,5);
 }
 sails.ball(C.gold,0,0,.2,.20,.20,.18,24);attachBatch(wind,sails,townMat,'Four cloth windmill sails');
 attachBatch(city,buildings,townMat,'Harbour buildings, bridge, observatory and supported structures');

 // Small legible everyday details: market awnings, crates, benches and a moored dinghy.
 for(const [x,z] of [[-3.0,2.60],[2.6,2.58]]){
  for(const sx of [-1,1])for(const sz of [-1,1])rod(details,C.wood,[x+sx*.5,4.95,z+sz*.35],[x+sx*.5,6.17,z+sz*.35],.035);
  for(let k=0;k<6;k++)details.box(k%2?C.ivory:C.coral,x+(k-2.5)*.20,6.20,z, .20,.10,1.02,0,0,.07);
  details.box(C.wood,x,5.35,z,1.08,.12,.62);
  for(let j=0;j<7;j++)details.ball(j%3?C.amber:C.coral,x+(j-3)*.12,5.48,z,.065,.065,.065,8);
 }
 for(const x of [-5.9,-2.8,2.9,5.9]){
  details.box(C.wood,x,5.17,2.7,.42,.52,.42);details.box(C.brass,x,5.30,2.7,.44,.055,.44);
  details.cyl(C.wood,x+.30,5.17,2.9,.16,.16,.46,12);details.tor(C.brass,x+.30,5.19,2.9,.167,.018,false,20,5);
 }
 for(const x of [-3.029,1.115,4.2]){
  rod(details,C.brass,[x,5.12,4.03],[x,6.25,4.03],.035);path(details,C.brass,[[x,6.2,4.03],[x,6.5,4.03],[x+.24,6.52,4.03],[x+.34,6.32,4.03]],.025,20);
  details.box(C.deep,x+.34,6.18,4.03,.19,.27,.19);details.box(C.amber,x+.34,6.19,4.03,.12,.19,.20);
 }
 // Docked boat: open cream hull, two seats, keel, and tied ropes.
 const tender=new T.Group();tender.position.set(-1.5,4.15,5.40);city.add(tender);
 const tb=new Yard();tb.ball(C.navy,0,0,0,1.1,.32,.43,28);tb.ball(C.ivory,0,.12,0,1.02,.20,.40,28);tb.box(C.woodLight,-.35,.28,0,.20,.06,.66);tb.box(C.woodLight,.42,.28,0,.20,.06,.66);path(tb,C.gold,[[-1,.20,0],[-.6,.28,.40],[.6,.28,.40],[1,.20,0],[.6,.28,-.40],[-.6,.28,-.40],[-1,.20,0]],.035,40);attachBatch(tender,tb,townMat,'Tethered harbour tender');
 path(details,C.wood,[[-2.3,5.20,4.1],[-2.4,4.7,4.7],[-2.2,4.45,5.4]],.025,24);path(details,C.wood,[[-.7,5.20,4.1],[-.5,4.6,4.6],[-.6,4.4,5.4]],.025,24);
 // A few residents with original cloth silhouettes, firmly on walkways.
 const residents=[];
 // The original planks are 0.48 m long. Every shoe sole sits on a
 // plank top, both when waiting and during the shoulder wave.
 for(const [i,x,z] of [[0,-3.57,3.47],[1,-2.55,3.67],[2,-1.02,3.55],[3,.51,3.68],[4,1.53,3.5],[5,2.55,3.61],[6,3.57,3.65]]){
  const g=new T.Group();g.position.set(x,5.17,z);city.add(g)
  const p=new Yard(),upper=new T.Group(),h=new T.Group(),right=new T.Group(),left=new T.Group()
  g.add(upper);upper.position.y=.136;upper.add(h,right,left)
  h.position.y=.396;right.position.set(.104,.226,0);left.position.set(-.104,.223,0)
  const [coat,hat]=portraits[i]
  for(let s of [-1,1]){
   p.ball(0x77533a,.067*s,.002,.015,.062,.004,.084,10)
   p.ball(C.deep,.067*s,.029,.013,.047,.029,.067,8)
   rod(p,C.deep,[s*.067,.032,0],[s*.063,.205,0],.033,7)
  }
  attachBatch(g,p,townMat,'Harbour shoes '+i)
  const suit=new Yard(),face=new Yard()
  suit.cyl(coat,0,.123,0,.103,.146,.277,13)
  suit.cyl(C.ivory,0,.241,0,.113,.126,.046,12)
  for(let j=0;j<3;j++)suit.ball(C.gold,.021,.065+.057*j,.127,.012,.012,.013,7)
  const eyes=outfit(C,i,h,suit,face,coat,hat,townMat)
  attachBatch(upper,suit,townMat,'Festival coat '+i)
  for(let arm of [right,left]){
   let sleeve=new Yard()
   sleeve.cyl(coat,0,-.085,0,.049,.037,.173,9)
   sleeve.ball(C.ivory,0,-.193,0,.046,.057,.046,10)
   sleeve.cyl(C.gold,0,-.141,0,.043,.042,.019,11)
   sleeve.ball(C.ivory,arm===right?.033:-.033,-.177,.022,.021,.032,.018,8)
   attachBatch(arm,sleeve,townMat,'Waving sleeve')
  }
  if(i%2===0){
   const pole=new Yard()
   pole.rod(C.brass,[0,-.181,0],[0,-.44,0],.011,6)
   const flagColor=i===2?C.roof:i===4?C.navy:coat
   pole.box(flagColor,-.092,-.37,0,.183,.12,.011)
   pole.box(C.ivory,-.092,-.37,.007,.033,.113,.006)
   pole.box(C.ivory,-.092,-.37,.011,.17,.025,.007)
   pole.ball(C.gold,0,-.448,0,.018,.018,.018,6)
   attachBatch(right,pole,townMat,'Signal flag')
  }
  attachBatch(h,face,townMat,'Greeting eyes '+i)
  g.scale.setScalar(1.188+.121*Math.cos(i*1.973))
  residents.push({g,upper,h,right,left,i,eyes})
 }
 rigging(details,windowLight,C)
 attachBatch(city,details,townMat,'Market awnings, provisions, rail lanterns and mooring ropes');
 attachBatch(city,windowLight,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),'Warm windows looking onto the quay');

 // Fabric flags are light meshes whose vertices billow, supported by attached masts.
 const flagMasts=new Yard(),flags=[];
 for(const [i,x,y,z,scale] of [[0,6.25,5.0,1.5,1],[1,-6.4,4.95,.2,.8],[2,1.5,7.15,-1.6,.65],[3,4.8,7.8,0,.55]]){
  rod(flagMasts,C.brass,[x,y,z],[x,y+2.5*scale,z],.035*scale);flagMasts.ball(C.gold,x,y+2.5*scale,z,.09*scale,.09*scale,.09*scale,12);
  const g=new T.PlaneGeometry(1.25*scale,.55*scale,14,5);g.translate(-.625*scale,0,0);
  const m=new T.Mesh(g,mat(i%2?C.ivory:C.coral,.62,0,{side:T.DoubleSide}));m.position.set(x,y+2.15*scale,z);m.name='Billowing supported pennant';city.add(m);flags.push({mesh:m,rest:new Float32Array(g.attributes.position.array),i,scale});
 }
 attachBatch(city,flagMasts,townMat,'Flag masts with finials');

 // A restrained constellation on each flank turns into a coherent flare event.
 const constellations=[];
 for(const side of [-1,1]){
  const points=[[-4.2,.58],[-2.5,.95],[-.7,.72],[1.1,1.12],[3.2,.78],[5.1,1.2]];
  const pp=points.map(([x,a])=>surface(x,side*(a+.60),.11));
  const m=tube(root,aquaGlow,pp,.040,'Celestial flank constellation',52);m.userData.rest=new Float32Array(m.geometry.attributes.position.array);lightMeshes.push(m);
  for(const p of pp){const m=ball(root,glowMat,p,[.14,.14,.14],'Constellation pearl');flexible.push({root:m,x:p[0],y:p[1],z:p[2]});constellations.push(m);}
 }

 function bend(x,y,z,t,energy,flare){
  const f=clamp((-x-3)/14,0,1),s=Math.sin(t*.883+f*2.8+.188*(energy-.65));
  return [x,y+f*f*s*(.60+energy*.85+flare*.35),z+f*f*Math.sin(t*.43+f*2)*(.20+energy*.40)];
 }
 let lastT=NaN,lastE=NaN,lastF=NaN;
 function tick(t,energy=.55,flare=0){
  t=Number.isFinite(t)?t:0;energy=clamp(Number.isFinite(energy)?energy:.55,0,1);flare=clamp(Number.isFinite(flare)?flare:0,0,1);
  if(t===lastT&&energy===lastE&&flare===lastF)return;lastT=t;lastE=energy;lastF=flare;
  // Body only bends behind the town's rigid support zone; the complete subject is seekable.
  for(let i=0;i<bodyPos.count;i++){const k=i*3,p=bend(rest[k],rest[k+1],rest[k+2],t,energy,flare);bodyPos.setXYZ(i,...p);}
  bodyPos.needsUpdate=true;body.geometry.computeVertexNormals();body.geometry.computeBoundingSphere();
  for(const m of lightMeshes){const p=m.geometry.attributes.position,r=m.userData.rest;for(let i=0;i<p.count;i++){const k=i*3;p.setXYZ(i,...bend(r[k],r[k+1],r[k+2],t,energy,flare));}p.needsUpdate=true;m.geometry.computeVertexNormals();}
  for(const f of flexible){f.root.position.set(...bend(f.x,f.y,f.z,t,energy,flare));}
  tailJoint.position.set(...bend(-16.5,-.1,0,t,energy,flare));
  tailJoint.rotation.z=Math.cos(t*.883+2.7+.188*(energy-.65))*(.12+energy*.12);
  tailJoint.rotation.y=Math.cos(t*.43+2)*.065;
  tailLobes.forEach((g,i)=>{g.rotation.x=(i===0?-1:1)*(.06+Math.sin(t*.90+1.0)*(.05+energy*.07)+flare*.12);g.rotation.z=Math.sin(t*.9+1.3)*.09;});
  for(const {root:g,side} of fins){g.rotation.x=side*(.043+Math.sin(t*.81+side*.36)*(.14+energy*.193)-flare*.338);g.rotation.y=side*(.05+Math.sin(t*.55)*.045);g.rotation.z=Math.sin(t*.81+side*.36)*.10;}
  dorsal.rotation.z=Math.sin(t*.76)*.04;
  wind.rotation.z=t*.635+.109*(energy-.65)+Math.sin(t*.14)*.07;
  telescope.rotation.y=Math.sin(t*.15)*.38;telescope.rotation.x=Math.sin(t*.19)*.08;
  flags.forEach(({mesh:m,rest:r,i,scale})=>{const p=m.geometry.attributes.position;for(let j=0;j<p.count;j++){const k=j*3,u=clamp(-r[k]/(1.25*scale),0,1);p.setXYZ(j,r[k],r[k+1]+Math.sin(t*2.1-u*5+i)*.07*u*scale,Math.sin(t*3.05+.28*(energy-.65)-u*5.5+i*.8)*.18*u*scale);}p.needsUpdate=true;m.geometry.computeVertexNormals();});
  const blinkPhase=((t+1.67)%7.83+7.83)%7.83,blink=Math.exp(-Math.pow((blinkPhase-.17)/.085,2));
  eyes.forEach(({root:eye,lid,gaze},i)=>{
    const look=Math.sin(t*.625+i*.087)
    gaze.position.set((.112*look-.147*flare)*(i?1:-1),-.062+.068*Math.sin(t*1.114)-.094*flare,.007)
    eye.scale.y=1.3*(1-.762*blink)
    lid.scale.y=.38+blink*.98;lid.position.y=.628-blink*.45
    gaze.scale.y=1-.377*blink
  });
  glowMat.emissiveIntensity=.22+energy*.25+flare*3.2;
  aquaGlow.emissiveIntensity=.12+flare*2.2;
  constellations.forEach((m,i)=>{const pulse=1+flare*(.32+.20*Math.sin(t*2.0-i*.50));m.scale.setScalar(.14*pulse);});
  tender.rotation.x=Math.sin(t*.8)*.035;tender.rotation.z=Math.sin(t*.7)*.045;
  residents.forEach(({g,upper,h,right,left,i,eyes})=>{
    const a=i*2.103,b=t*(2.14+i*.033)+a,k=.5+.5*Math.sin(t*1.517-a*.176)
    const salute=.21+.59*k+.188*flare
    const call=.5+.5*Math.sin(t*(1.7+i*.069)+.98*a)
    const blinkTime=(t+.847*i)%(3.837+i*.241)
    eyes.scale.y=1-.962*Math.exp(-(((blinkTime-.234)/.071)**2))
    eyes.position.x=.007*Math.sin(.543*t+a)
    const bow=i===2?.247*call**4:i===0?.131*call:0
    upper.rotation.y=.23*Math.sin(t*1.069+a)+.073*flare
    upper.rotation.z=.094*Math.sin(b)
    upper.rotation.x=.032+.051*Math.sin(b*.55)+bow
    h.rotation.set(.126*Math.cos(b*.72)+bow*.4,.342*Math.sin(.817*t+a*2),.122*Math.sin(b*1.4))
    const signal=i===2||i===6
    right.rotation.set(-.431-.392*call,0,(signal?.417:.52)+salute*((signal?1.73:1.987)+.326*Math.sin(b*2.211)))
    left.rotation.set(-.456-.493*call,0,-.429-.137*Math.cos(b)-(i===1||i===5?1.966*call**2.3:.806*flare*(i%2)))
  });
 }
 root.userData={...root.userData,design:'Original Kazemachi harbour whale',length:40.1,nose:[17.75,-.28,0],tail:[-21.9,.5,0],cityFocus:[0,7,0],eyeNear:[12.45,.7,4.25],previewAngles:{portrait:[33,16,45],belly:[23,-14,27],town:[16,19,24]},seekable:true};
 tick(0);
 return {root,tick};
}





