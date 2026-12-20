/* 風待ち群島 — 手仕事の小宇宙 / original geometry, 2026.
 * Forward +Z; metres; centre XZ=0, bottom Y=0. No textures, fetch or globals.
 * Each box owns every GPU resource. update is absolute-time and deterministic.
 */
import * as THREE from 'three';
import {towns} from './town-data.mjs';
export {towns};
const TAU=Math.PI*2, PI=Math.PI;
const C={brass:0xd9aa55,light:0xffe5ad,ink:0x102c43,wood:0x492e40,rose:0xf27a8a,leaf:0x338a71,sea:0x2389a0,white:0xf9eed6,red:0xe75f46};
const names=[['帆を継ぐ港'],['風の粉ひき','ふいごの帆車','三連風速計'],['曲線ホームの環','始発のアーチ駅','車輪修理の転車台'],['夜花の回転温室','花屋の押し花時計','花束の苗かご'],['星の接眼塔','二重の天球儀','月待ち望遠鏡'],['水晶の研磨輪','虹の灯りの炉','吊り水晶の天秤'],['波紋のパイプ楽団','開いた翼のピアノ','階段の竪琴'],['梨の木の回転かご','互い違いの梨棚','果実の選果水車'],['パッチワーク帆船','帆布を干す修理門','港口の浮標クレーン'],['翼の書架塔','頁をめくる大書物','詩の螺旋書架'],['レンズの水灯台','スープを呼ぶ信号塔','波の天秤灯']];
export function townCraftInfo(t){
 if(!Number.isInteger(t)||t<0||t>500)throw new RangeError('Town address must be an integer 0..500');
 const q=towns[t],kind=t===0?0:(t-1)%10+1,variant=t===0?0:Math.floor((t-1)/10)%3;
 return {...q,kind,variant,motif:names[kind][variant],signature:`${kind}.${variant}.${t}`};
}
export function makeTownBox(t){
 const info=townCraftInfo(t),root=new THREE.Group();root.name=`KAZEMACHI_${String(t).padStart(3,'0')}_${info.motif}`;root.userData={town:t,title:info.title,trade:info.trade,story:info.story,tradition:info.tradition,motif:info.motif,license:'Original project geometry; project license applies'};
 const motions=[],resources=new Set(),materials=[],primitives=new Map();let dead=false;
 let seed=(t+1)*19573;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const accent=new THREE.Color(info.accent||'#167c84').getHex(),soft=new THREE.Color(accent).lerp(new THREE.Color(C.white),.45).getHex();
 const mats=[{metalness:.25,roughness:.29},{metalness:.85,roughness:.27},{metalness:.02,roughness:.7},{metalness:.32,roughness:.16,emissive:0x16100b,emissiveIntensity:.3}].map(p=>{const m=new THREE.MeshStandardMaterial({...p,vertexColors:true});materials.push(m);resources.add(m);return m});
 const geo=(key,fn)=>{if(!primitives.has(key))primitives.set(key,fn());return primitives.get(key)};
 const box=()=>geo('box',()=>new THREE.BoxGeometry(1,1,1));
 const cyl=(n=20)=>geo('c'+n,()=>new THREE.CylinderGeometry(1,1,1,n));
 const cone=(n=10)=>geo('p'+n,()=>new THREE.ConeGeometry(1,1,n));
 const ball=(n=10)=>geo('s'+n,()=>new THREE.SphereGeometry(1,n,6));
 const torus=(r=.5,tube=.02)=>new THREE.TorusGeometry(r,tube,5,40);
 const matrix=new THREE.Matrix4(),quat=new THREE.Quaternion(),euler=new THREE.Euler(),pos=new THREE.Vector3(),scale=new THREE.Vector3(),normal=new THREE.Matrix3(),color=new THREE.Color();
 const buckets=new Map();
 function group(parent,name,x=0,y=0,z=0){const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g}
 function piece(parent,g,c,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,finish=0){
  let dict=buckets.get(parent);if(!dict)buckets.set(parent,dict=new Map());let out=dict.get(finish);if(!out)dict.set(finish,out={p:[],n:[],c:[]});
  matrix.compose(pos.set(x,y,z),quat.setFromEuler(euler.set(rx,ry,rz)),scale.set(sx,sy,sz));normal.getNormalMatrix(matrix);color.set(c);
  const pp=g.attributes.position,nn=g.attributes.normal,index=g.index,v=new THREE.Vector3(),n=new THREE.Vector3();
  for(let j=0;j<(index?index.count:pp.count);j++){const i=index?index.getX(j):j;v.fromBufferAttribute(pp,i).applyMatrix4(matrix);n.fromBufferAttribute(nn,i).applyMatrix3(normal).normalize();out.p.push(v.x,v.y,v.z);out.n.push(n.x,n.y,n.z);out.c.push(color.r,color.g,color.b)}
 }
 const B=(p,c,x,y,z,w,h,d,ry=0,rz=0,f=0)=>piece(p,box(),c,x,y,z,w,h,d,0,ry,rz,f);
 const D=(p,c,x,y,z,r,h,n=20,f=0)=>piece(p,cyl(n),c,x,y,z,r,h,r,0,0,0,f);
 const S=(p,c,x,y,z,rx,ry=rx,rz=rx,f=0)=>piece(p,ball(),c,x,y,z,rx,ry,rz,0,0,0,f);
 const P=(p,c,x,y,z,r,h,n=8)=>piece(p,cone(n),c,x,y,z,r,h,r);
 const R=(p,c,x,y,z,r,tube=.018,rx=0,ry=0)=>{const g=torus(r,tube);piece(p,g,c,x,y,z,1,1,1,rx,ry,0,1);g.dispose()};
 function rod(p,c,a,b,r=.018,finish=1){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),vb.clone().sub(va).normalize());euler.setFromQuaternion(q);piece(p,cyl(7),c,...va.add(vb).multiplyScalar(.5).toArray(),r,new THREE.Vector3(...a).distanceTo(new THREE.Vector3(...b)),r,euler.x,euler.y,euler.z,finish)}
 function animate(g,fn){motions.push([g,fn]);return g}
 function wheel(p,x,y,z,r=.22,teeth=12){const w=group(p,'brass escapement',x,y,z);R(w,C.brass,0,0,0,r,.025);D(w,C.brass,0,0,0,.045,.08);for(let i=0;i<teeth;i++){const a=i*TAU/teeth;B(w,C.brass,Math.sin(a)*(r+.02),Math.cos(a)*(r+.02),0,.045,.07,.045,0,-a,1);if(i%3===0)rod(w,C.brass,[0,0,0],[Math.sin(a)*r,Math.cos(a)*r,0],.012)}return w}
 function flower(p,x,y,z,r=.19,petals=7,stem=true){const f=group(p,'enamel bloom',x,y,z);if(stem)rod(p,C.leaf,[x,.29,z],[x,y,z],.018);for(let i=0;i<petals;i++){const a=i*TAU/petals;const g=group(f,'hinged petal',0,0,0);g.rotation.y=a;S(g,i%2?soft:C.rose,0,.015,r*.54,r*.34,r*.16,r*.57);animate(g,(s)=>g.rotation.x=.16*Math.sin(s*.9+i*.15))}S(f,C.brass,0,.035,0,r*.24,.045,r*.24,1);return f}
 function pear(p,x,y,z,r=.075){S(p,0xe8b854,x,y,z,r,r*1.2,r);S(p,0xf4d878,x,y+r*.6,z,r*.52,r*.8,r*.52);rod(p,C.wood,[x,y+r*1.25,z],[x+.017,y+r*1.7,z],.009);S(p,C.leaf,x+.04,y+r*1.35,z,.045,.009,.022)}
 function book(p,x,y,z,w=.17,h=.29,d=.09,ry=0){B(p,soft,x,y,z,w,h,d,ry);for(const v of [-1,1])B(p,accent,x,y,z+v*(d*.5+.008),w+.025,h+.02,.017,ry);B(p,C.brass,x-w*.34,y,z+d*.5+.018,.013,h*.74,.006,ry,0,1)}
 function chair(p,x,y,z){B(p,C.wood,x,y+.12,z,.13,.035,.14);B(p,accent,x,y+.22,z-.06,.14,.19,.024);for(const a of [-1,1])for(const b of [-1,1])rod(p,C.brass,[x+a*.05,y,z+b*.05],[x+a*.045,y+.11,z+b*.045],.01)}
 function cup(p,x,y,z,r=.047){D(p,C.white,x,y,z,r,.07,16);D(p,C.wood,x,y+.038,z,r*.78,.005,16);R(p,C.brass,x+r,y,z,r*.44,.009,0,PI/2)}
 // Watchmaker's plinth: visible winding comb, riveted enamel and unique punched address.
 for(let i=0;i<3;i++){const a=TAU*i/3;S(root,C.brass,Math.sin(a)*.63,.045,Math.cos(a)*.63,.075,.045,.075,1)}
 D(root,C.ink,0,.155,0,.805,.22,64);D(root,accent,0,.18,0,.814,.10,64);D(root,C.brass,0,.265,0,.83,.035,64,1);D(root,C.wood,0,.29,0,.79,.027,64,2);R(root,C.brass,0,.09,0,.805,.013,PI/2);
 for(let i=0;i<36;i++){const a=i*TAU/36;S(root,i%3?C.brass:soft,Math.sin(a)*.815,.185,Math.cos(a)*.815,.014,.023,.014,1)}
 for(let i=0;i<16;i++)B(root,i%3?C.brass:C.light,(i-7.5)*.023,.315,.58,.012,.02,.08+(i%5)*.012,0,0,1);
 B(root,C.ink,0,.19,.815,.42,.11,.028);for(let i=0;i<9;i++)if((t+1)&(1<<i))S(root,C.light,(i-4)*.038,.19,.837,.012,.018,.008,3);
 const crank=animate(group(root,'winding key',.845,.17,0),(s)=>crank.rotation.x=s*.6);rod(crank,C.brass,[-.055,0,0],[.09,0,0],.016);R(crank,C.brass,.09,0,0,.045,.012,0,PI/2);
 // Every town has a different measured architectural rhythm, not just a color.
 const k=info.kind,v=info.variant,level=Math.floor((t-1)/30),detail=rand(), h=.89+rand()*.2, bays=3+(level%4);
 const stage=group(root,'town stage');
 // Different measured proportions per address; keep every foot on the same deck.
 // Industrial family is selected by the ledger, never by random choice.
 const profileY=.86+detail*.28,profileX=.90+rand()*.16,profileZ=.90+rand()*.16;
 stage.scale.set(profileX,profileY,profileZ);stage.position.y=.31*(1-profileY);
 if(k===0||k===8){
  D(stage,C.sea,0,.317,0,.68,.025,48);for(let j=0;j<4;j++){const x=-.5+j*.32;R(stage,C.light,x,.334,.27,.09,.008,PI/2)}
  if(v===0||k===0){
   const ship=animate(group(stage,'sailing hull',0,.46,-.1),(s)=>{ship.rotation.z=.035*Math.sin(s*.7);ship.position.y=.46+.012*Math.sin(s*.7)});
   S(ship,accent,0,0,0,.56,.13,.22);B(ship,C.wood,0,.07,0,.87,.055,.30);rod(ship,C.brass,[0,.08,0],[0,1.14,0],.025);rod(ship,C.brass,[-.45,.95,0],[.42,.95,0],.017);
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){const sail=group(ship,'patched sail',-.31+i*.20,.36+j*.19,.01);B(sail,[C.white,soft,accent,C.rose][(i+j+t)%4],0,0,.018,.195,.18,.025,0,.035*Math.sin(i+j));}
   rod(ship,C.light,[-.45,.1,0],[0,1.14,0],.009);rod(ship,C.light,[.45,.1,0],[0,1.14,0],.009);B(ship,C.red,.10,1.08,0,.20,.10,.025,0,-.18);
   for(let i=-1;i<=1;i++)S(ship,C.brass,i*.22,-.01,.215,.035,.035,.012,1);
  }else if(v===1){
   for(const x of [-.48,.48]){B(stage,accent,x,.80,-.1,.12,.96,.16);P(stage,C.brass,x,1.34,-.1,.14,.16);}
   rod(stage,C.brass,[-.48,1.24,-.1],[.48,1.24,-.1],.025);
   for(let i=0;i<5;i++){const g=animate(group(stage,'drying canvas',-.34+i*.17,1.20,-.1),(s)=>g.rotation.x=.07*Math.sin(s+i*.5));B(g,i%2?soft:C.white,0,-.24,0,.16,.48+.03*(i%2),.025)}
   const w=wheel(stage,0,.65,.12,.24);animate(w,s=>w.rotation.z=s*.3);B(stage,C.wood,0,.36,.15,.58,.10,.37);
  }else{
   B(stage,accent,-.24,.9,-.12,.19,1.16,.20);rod(stage,C.brass,[-.24,1.41,-.12],[.44,1.41,-.12],.025);rod(stage,C.brass,[-.24,1.12,-.12],[.44,1.41,-.12],.018);
   const hoist=animate(group(stage,'floating navigation buoy',.39,.69,-.12),s=>hoist.position.y=.69+.10*Math.sin(s*.65));rod(stage,C.brass,[.39,1.41,-.12],[.39,.95,-.12],.012);S(hoist,C.red,0,0,0,.15,.18,.15);P(hoist,C.brass,0,.25,0,.09,.22);R(hoist,C.brass,0,-.02,0,.19,.015,PI/2);
   for(let i=0;i<3;i++){B(stage,C.wood,-.25,.35+i*.06,.35,.41,.045,.20);}
  }
 }else if(k===1){
  if(v===0){
   D(stage,accent,0,.8,-.10,.25,.99,12);P(stage,C.ink,0,1.38,-.1,.35,.32,10);
   const fan=animate(group(stage,'flour sail windmill',0,1.12,.21),s=>fan.rotation.z=s*(.21+detail*.13));
   for(let i=0;i<4+(level%2);i++){const a=i*TAU/(4+level%2);const b=group(fan,'cloth blade');b.rotation.z=a;rod(b,C.brass,[0,0,0],[0,.64,0],.018);B(b,soft,.07,.43,0,.17,.39,.03);for(let j=0;j<4;j++)B(b,C.brass,.07,.29+j*.09,.018,.19,.009,.009,0,0,1)}S(fan,C.brass,0,0,.02,.07,.07,.06,1);
  }else if(v===1){
   B(stage,C.wood,0,.40,0,.68,.18,.45);const w=wheel(stage,0,.77,.03,.34,16);animate(w,s=>w.rotation.z=-s*.4);
   for(const x of [-.43,.43]){D(stage,accent,x,.7,-.1,.13,.73,12);P(stage,C.ink,x,1.15,-.1,.20,.22);}
   const g=animate(group(stage,'folding bellows',0,1.05,-.05),s=>g.scale.y=1+.13*Math.sin(s*1.2));for(let i=0;i<6;i++)B(g,i%2?soft:C.ink,0,i*.055,0,.36-i*.02,.045,.25-i*.01);
  }else{
   for(let j=0;j<3;j++){const x=(j-1)*.38;rod(stage,C.brass,[x,.32,0],[x,1.0+j*.16,0],.035);const f=animate(group(stage,'cup anemometer',x,1.0+j*.16,0),s=>f.rotation.y=s*(.5+j*.2));for(let i=0;i<3;i++){const a=i*TAU/3;rod(f,C.brass,[0,0,0],[Math.sin(a)*.22,0,Math.cos(a)*.22],.012);S(f,soft,Math.sin(a)*.22,0,Math.cos(a)*.22,.075,.09,.075)}}
  }
  for(let j=0;j<3;j++){const x=-.43+j*.39;D(stage,C.white,x,.40,.31,.09,.17,10);B(stage,C.brass,x,.49,.31,.10,.03,.1)}
 }else if(k===2){
  const rail=.48+detail*.05;for(const r of [rail-.04,rail+.04])R(stage,C.brass,0,.35,0,r,.015,PI/2);
  for(let i=0;i<28;i++){const a=TAU*i/28;B(stage,C.wood,Math.sin(a)*rail,.33,Math.cos(a)*rail,.14,.035,.05,a)}
  const train=animate(group(stage,'travelling train'),s=>train.rotation.y=s*.30);const engine=group(train,'enamel locomotive',0,.43,rail);B(engine,accent,0,.065,0,.26,.15,.14);B(engine,C.ink,-.08,.19,0,.10,.13,.16);D(engine,C.brass,.07,.22,0,.027,.19,10);for(const x of [-.08,.08])for(const z of [-.085,.085])S(engine,C.brass,x,0,z,.045,.045,.018,1);
  if(v===0){for(let i=0;i<bays;i++){const a=PI*.55+i*.25;const x=Math.sin(a)*.42,z=Math.cos(a)*.42;B(stage,accent,x,.72,z,.10,.74,.12,a);P(stage,C.brass,x,1.14,z,.11,.14)}R(stage,C.brass,0,1.11,0,.44,.022,PI/2);}
  else if(v===1){for(const x of [-.36,.36])B(stage,accent,x,.78,-.22,.15,.9,.20);const arch=torus(.36,.09);piece(stage,arch,C.ink,0,1.18,-.22,1,1,.8);arch.dispose();D(stage,C.brass,0,1.33,-.22,.11,.10);}
  else{B(stage,C.ink,0,.48,0,.51,.20,.37);const turn=animate(group(stage,'turntable',0,.61,0),s=>turn.rotation.y=s*.2);B(turn,C.brass,0,0,0,.56,.035,.14);for(const x of [-.22,.22])B(turn,soft,x,.19,-.06,.09,.38,.07);B(turn,C.red,0,.38,-.06,.54,.05,.09)}
  B(stage,C.white,-.26,.43,.23,.21,.08,.14);B(stage,C.red,-.26,.48,.23,.15,.018,.10);
 }else if(k===3){
  if(v===0){
   D(stage,accent,0,.44,-.04,.49,.23,12);for(let i=0;i<8;i++){const a=i*TAU/8;rod(stage,C.brass,[Math.sin(a)*.48,.52,Math.cos(a)*.48-.04],[0,1.38,-.04],.017);}
   for(let i=0;i<3;i++)R(stage,C.brass,0,.68+i*.21,-.04,.42-i*.08,.014,PI/2);
   flower(stage,0,1.22,-.04,.33,9);for(let i=0;i<5;i++){const a=i*TAU/5;flower(stage,Math.sin(a)*.34,.65,Math.cos(a)*.34-.04,.11,5)}
  }else if(v===1){
   const dial=group(stage,'pressed flower clock',0,.9,-.10);dial.rotation.x=.3;const g=torus(.46,.045);piece(dial,g,C.brass,0,0,0);g.dispose();piece(dial,cyl(48),accent,0,0,-.025,.43,.035,.43,PI/2);
   for(let i=0;i<12;i++){const a=i*TAU/12;S(dial,i%3?soft:C.rose,Math.sin(a)*.35,Math.cos(a)*.35,.03,.045,.065,.025)}const hand=animate(group(dial,'clock hand'),s=>hand.rotation.z=-s*.16);B(hand,C.brass,0,.15,.065,.022,.31,.02,0,0,1);B(stage,C.ink,0,.53,-.2,.18,.44,.24);
  }else{
   const n=4+level%3;for(let j=0;j<n;j++){const a=j*TAU/n,x=Math.sin(a)*.34,z=Math.cos(a)*.34;D(stage,C.wood,x,.48,z,.12,.26,10);R(stage,C.brass,x,.60,z,.12,.014,PI/2);flower(stage,x,.80+(j%2)*.23,z,.16,5+j%3)}
   for(const x of [-.45,.45])rod(stage,C.brass,[x,.36,0],[x,1.35,0],.017);R(stage,C.brass,0,1.35,0,.45,.022);flower(stage,0,1.72,0,.14,5,false);
  }
  if(t===23){const p=group(stage,'twelve frame hand projector',.33,.48,.37);B(p,C.ink,0,0,0,.24,.18,.15);for(const x of [-.09,.09]){const w=wheel(p,x,.17,0,.082,12);animate(w,s=>w.rotation.z=-s*.4)}piece(p,cyl(12),C.brass,0,0,.12,.05,.16,.05,PI/2);}
 }else if(k===4){
  if(v===0){D(stage,accent,0,.75,-.06,.28,.88,16);D(stage,C.brass,0,1.16,-.06,.35,.055,24);const sky=animate(group(stage,'split observatory dome',0,1.17,-.06),s=>sky.rotation.y=s*.13);S(sky,C.ink,0,.13,0,.35,.27,.35);R(sky,C.brass,0,.13,0,.35,.016,PI/2);const scope=group(sky,'telescope',0,.25,.10);scope.rotation.x=.65;piece(scope,cyl(16),C.brass,0,0,.14,.075,.46,.075,PI/2);piece(scope,cyl(16),C.sea,0,0,.39,.06,.015,.06,PI/2);}
  else if(v===1){D(stage,accent,0,.6,0,.17,.57,16);const sky=animate(group(stage,'armillary sphere',0,1.17,0),s=>sky.rotation.y=s*.19);for(let j=0;j<3;j++)R(sky,C.brass,0,0,0,.41+j*.025,.015,j*.7,j*.9);S(sky,soft,0,0,0,.12);const planet=animate(group(sky,'orbiting moon'),s=>planet.rotation.z=s*.25);S(planet,C.light,.39,0,0,.06);}
  else{for(const x of [-.31,.31])rod(stage,C.brass,[x,.32,0],[0,.99,0],.035);const g=animate(group(stage,'tilting refractor',0,1.0,0),s=>g.rotation.x=.8+.08*Math.sin(s*.5));piece(g,cyl(20),accent,0,0,0,.12,.89,.12,PI/2);for(const z of [-.44,.44])piece(g,cyl(20),C.brass,0,0,z,.15,.055,.15,PI/2);R(stage,C.brass,0,1.04,0,.50,.025);S(stage,C.light,.43,1.40,0,.08);}
  for(let i=0;i<5;i++)B(stage,C.white,-.39+i*.055,.34+i*.055,.28-i*.04,.26,.06,.13);
  if(t===24){for(let j=0;j<2;j++){const x=j?.40:-.37,y=j?.90:.62;rod(stage,C.brass,[x,.31,.24],[x,y,.24],.018);R(stage,C.brass,x,y,.24,.066,.015);S(stage,C.sea,x,y,.235,.05,.05,.008)}for(const x of [-.38,.38])rod(stage,C.brass,[x,.34,-.18],[x,1.7,-.06],.012);const halo=animate(group(stage,'postal star crown',0,1.7,-.06),s=>halo.rotation.y=-s*.12);R(halo,C.brass,0,0,0,.38,.014,PI/2);for(let i=0;i<5;i++){const a=i*TAU/5;P(halo,C.light,Math.sin(a)*.38,.04,Math.cos(a)*.38,.035,.10,4)}}
 }else if(k===5){
  function crystal(p,x,y,z,r,height){D(p,soft,x,y+height*.32,z,r,height*.64,6,3);P(p,C.light,x,y+height*.82,z,r,height*.36,6)}
  if(v===0){const w=wheel(stage,0,.85,0,.36,18);animate(w,s=>w.rotation.z=-s*.37);for(let i=0;i<5;i++){const a=i*TAU/5;crystal(w,Math.sin(a)*.25,Math.cos(a)*.25-.1,0,.06,.23)}for(const x of [-.38,.38])B(stage,accent,x,.55,0,.13,.47,.22)}
  else if(v===1){D(stage,C.ink,0,.57,0,.38,.49,12);D(stage,accent,0,.84,0,.43,.08,12);const crown=animate(group(stage,'rotating annealing crown'),s=>crown.rotation.y=s*.15);for(let j=0;j<6;j++){const a=j*TAU/6;crystal(crown,Math.sin(a)*.26,.88,Math.cos(a)*.26,.09,.45+rand()*.2)}B(stage,C.red,0,.50,.38,.19,.19,.035);}
  else{rod(stage,C.brass,[0,.32,0],[0,1.49,0],.035);const balance=animate(group(stage,'crystal balance',0,1.39,0),s=>balance.rotation.z=.10*Math.sin(s*.7));rod(balance,C.brass,[-.5,0,0],[.5,0,0],.018);for(const x of [-.43,.43]){rod(balance,C.brass,[x,0,0],[x,-.36,0],.011);R(balance,C.brass,x,-.36,0,.14,.015,PI/2);crystal(balance,x,-.36,0,.09,.26)}S(stage,accent,0,.4,0,.3,.09,.22)}
  for(let j=0;j<3;j++)crystal(stage,-.28+j*.25,.32,.36,.055,.16+j*.04);
 }else if(k===6){
  if(v===0){
   B(stage,C.ink,0,.60,-.05,.76,.53,.29);for(let i=0;i<7+level%3;i++){const x=(i-(6+level%3)/2)*.085,ht=.48+.30*Math.cos(i*.49);D(stage,C.brass,x,.84+ht*.5,-.12,.026,ht,10,1);R(stage,C.brass,x,.84+ht,-.12,.027,.008,PI/2)}
   for(let i=0;i<12;i++){B(stage,C.white,(i-5.5)*.049,.57,.18,.043,.035,.17);if(i%3)B(stage,C.ink,(i-5.5)*.049+.02,.6,.13,.025,.04,.10)}
  }else if(v===1){
   const piano=group(stage,'grand piano',0,.77,0);S(piano,accent,.05,0,-.10,.39,.09,.40);B(piano,C.ink,0,0,.16,.63,.15,.30);for(const x of [-.25,.25])rod(stage,C.brass,[x,.32,.18],[x,.73,.18],.025);rod(stage,C.brass,[0,.32,-.34],[0,.73,-.34],.025);
   const lid=animate(group(piano,'winged piano lid',-.32,.1,-.08),s=>lid.rotation.z=.60+.04*Math.sin(s*.5));B(lid,accent,.31,0,0,.63,.035,.61);for(let i=0;i<12;i++)B(piano,C.white,(i-5.5)*.045,.06,.32,.041,.025,.12);chair(stage,0,.31,.48);
  }else{
   for(const x of [-.36,.36])rod(stage,accent,[x,.33,0],[x,1.40,0],.06);rod(stage,C.brass,[-.36,1.40,0],[.36,1.40,0],.04);for(let i=0;i<10;i++)rod(stage,C.brass,[-.28+i*.061,.43,0],[-.28+i*.061,1.35,0],.006);B(stage,accent,0,.43,0,.81,.18,.22);S(stage,C.brass,0,1.43,0,.13,.055,.08,1);
  }
  D(stage,C.brass,-.42,.352,.25,.035,.10,12,1);rod(stage,C.brass,[-.54,.32,.19],[-.54,.44,.19],.012);const disc=animate(group(stage,'mechanical score roller',-.42,.40,.25),s=>disc.rotation.y=s*.3);D(disc,C.ink,0,0,0,.12,.025,24);D(disc,C.brass,0,.015,0,.035,.01,16);for(let j=0;j<5;j++){const a=j*TAU/5;S(disc,C.light,Math.sin(a)*.085,.02,Math.cos(a)*.085,.011,.008,.011,1)}rod(stage,C.brass,[-.54,.44,.19],[-.40,.44,.30],.009);
  if(t===6){for(let j=0;j<3;j++){const x=-.21+j*.21;chair(stage,x,.31,.43)}R(stage,C.brass,0,1.40,-.12,.34,.017);for(let i=0;i<5;i++)B(stage,C.brass,0,1.25+i*.043,-.2,.75,.007,.007,0,0,1)}
 }else if(k===7){
  if(v===0){
   rod(stage,C.wood,[0,.32,0],[0,1.35,0],.06);for(let i=0;i<6;i++){const a=i*TAU/6,x=Math.sin(a)*.34,z=Math.cos(a)*.34;rod(stage,C.wood,[0,.87,0],[x,1.14,z],.025);S(stage,C.leaf,x,1.19,z,.22,.13,.17);pear(stage,x,1.12,z,.08)}
   const carousel=animate(group(stage,'harvest baskets'),s=>carousel.rotation.y=s*.18);for(let j=0;j<4;j++){const a=j*TAU/4,x=Math.sin(a)*.46,z=Math.cos(a)*.46;rod(carousel,C.brass,[0,1.23,0],[x,.70,z],.012);D(carousel,C.wood,x,.64,z,.115,.13,10);R(carousel,C.brass,x,.71,z,.12,.013,PI/2);pear(carousel,x,.75,z,.055)}
  }else if(v===1){for(let j=0;j<3;j++){const x=-.38+j*.38,y=.68+j*.20;for(const z of [-.2,.2])rod(stage,C.wood,[x,.32,z],[x,y,z],.025);B(stage,C.leaf,x,y,0,.25,.055,.57);for(let i=0;i<3;i++)pear(stage,x,y+.10,-.18+i*.18,.075)}rod(stage,C.brass,[-.5,.34,.4],[.35,1.30,-.3],.018);const basket=animate(group(stage,'swinging harvest basket',.38,.78,0),s=>basket.rotation.z=.10*Math.sin(s*.7));rod(basket,C.brass,[0,0,0],[0,-.29,0],.009);D(basket,C.wood,0,-.34,0,.09,.10,10);R(basket,C.brass,0,-.29,0,.09,.012,PI/2);pear(basket,0,-.25,0,.045);}
  else{B(stage,C.wood,0,.65,0,.66,.12,.43);for(const x of [-.26,.26])rod(stage,C.brass,[x,.32,0],[x,.6,0],.025);const w=wheel(stage,-.38,.65,.05,.24,14);animate(w,s=>w.rotation.z=s*.35);for(let j=0;j<5;j++)pear(stage,-.25+j*.13,.77,0,.055);B(stage,C.white,.18,.42,.38,.25,.12,.16);cup(stage,.20,.53,.38,.035)}
  if(t===467){B(stage,soft,.0,1.58,-.30,.75,.045,.30,0,-.08);for(const x of [-.32,.32])rod(stage,C.brass,[x,.32,-.3],[x,1.58,-.3],.015);B(stage,C.white,-.30,.36,.40,.15,.018,.10);cup(stage,-.14,.38,.40,.037)}
 }else if(k===9){
  if(v===0){
   D(stage,accent,0,.90,0,.23,1.15,10);P(stage,C.ink,0,1.60,0,.33,.29,10);for(let j=0;j<3;j++){const y=.57+j*.30;D(stage,C.brass,0,y,0,.36,.035,20,1);for(let i=0;i<7;i++){const a=i*TAU/7;book(stage,Math.sin(a)*.28,y+.11,Math.cos(a)*.28,.09,.18,.05,a)}}
   const wings=animate(group(stage,'flying pages',0,1.2,0),s=>wings.rotation.y=s*.16);for(const x of [-.45,.45]){const g=group(wings,'book wing',x,0,0);B(g,C.white,0,0,0,.30,.025,.25,0,x*.6);book(g,0,.05,0,.11,.07,.08)}
  }else if(v===1){
   B(stage,C.wood,0,.53,0,.56,.42,.35);for(const x of [-.22,.22])book(stage,x,.86,0,.39,.08,.53,0);rod(stage,C.brass,[0,.66,0],[0,1.12,-.25],.018);const page=animate(group(stage,'turning page',0,.93,0),s=>page.rotation.z=.3+.25*Math.sin(s*.7));B(page,C.white,.18,0,0,.36,.013,.48);for(let i=0;i<7;i++)B(page,C.brass,.18,.009,-.18+i*.05,.25,.004,.006,0,0,1);P(stage,C.brass,-.38,.63,.35,.06,.16);D(stage,C.ink,-.38,.43,.35,.09,.16);
  }else{for(let j=0;j<11;j++){const a=j*.52,x=Math.sin(a)*.31,z=Math.cos(a)*.31,y=.38+j*.105;B(stage,accent,x,y,z,.32,.045,.18,a);book(stage,x,y+.09,z,.11,.14,.06,a)}rod(stage,C.brass,[0,.32,0],[0,1.65,0],.03);P(stage,soft,0,1.74,0,.15,.21);}
 }else if(k===10){
  if(v===0){D(stage,accent,0,.84,-.05,.24,1.04,16);for(let j=0;j<4;j++)D(stage,j%2?C.white:C.brass,0,.43+j*.25,-.05,.25,.045,16,1);D(stage,C.ink,0,1.43,-.05,.34,.10,20);P(stage,accent,0,1.69,-.05,.36,.27,12);const lamp=animate(group(stage,'fresnel beacon',0,1.43,-.05),s=>lamp.rotation.y=s*.6);S(lamp,C.light,0,0,0,.14,.11,.14,3);for(let i=0;i<4;i++){const a=i*PI/2;rod(lamp,C.brass,[Math.sin(a)*.22,-.13,Math.cos(a)*.22],[Math.sin(a)*.22,.12,Math.cos(a)*.22],.017)}R(stage,C.brass,0,1.30,-.05,.32,.018,PI/2);}
  else if(v===1){for(const x of [-.28,.28])B(stage,accent,x,.91,-.12,.15,1.16,.17);const signal=animate(group(stage,'two lamp signal',0,1.42,-.12),s=>signal.rotation.z=.14*Math.sin(s*.8));rod(signal,C.brass,[-.38,0,0],[.38,0,0],.025);for(const x of [-.36,.36])S(signal,x<0?C.red:C.light,x,0,0,.10,.14,.09,3);B(stage,soft,0,.56,.1,.42,.43,.26);cup(stage,0,.83,.1,.06)}
  else{rod(stage,C.brass,[0,.32,0],[0,1.4,0],.04);const balance=animate(group(stage,'tidal light balance',0,1.35,0),s=>balance.rotation.z=.13*Math.sin(s*.65));rod(balance,C.brass,[-.49,0,0],[.49,0,0],.025);for(const x of [-.43,.43]){rod(balance,C.brass,[x,0,0],[x,-.42,0],.009);S(balance,x<0?C.sea:C.light,x,-.48,0,.15,.16,.15,3);R(balance,C.brass,x,-.48,0,.16,.012,PI/2)}D(stage,accent,0,.43,0,.30,.23,12)}
  B(stage,C.wood,.31,.43,.35,.22,.045,.16);cup(stage,.31,.49,.35);chair(stage,-.32,.32,.34);if(t===500)chair(stage,-.32,.32,-.31);
 }
 // A tiny custom left behind by the inhabitants. Select by the actual story text.
 const story=info.story,custom=group(stage,'local custom');
 if(/椅子|席|客席/.test(story)&&k!==6&&k!==10)chair(custom,-.47,.32,.30);
 else if(/紙袋|パン|弁当|窯|粉袋/.test(story)){B(custom,C.white,-.45,.40,.28,.17,.16,.13);B(custom,C.brass,-.45,.49,.28,.17,.015,.13);S(custom,C.light,-.45,.51,.28,.065,.035,.045)}
 else if(/糸|布|帆/.test(story)){for(let j=0;j<3;j++){D(custom,[soft,C.rose,C.white][j],-.45+j*.12,.39,.34,.045,.14,10);D(custom,C.brass,-.45+j*.12,.46,.34,.056,.014,10,1)}}
 else if(/珈琲|スープ|喫茶|グラス|湯|茶/.test(story))cup(custom,-.44,.36,.31);
 else if(/日記|日誌|頁|詩|記録|本|字/.test(story))book(custom,-.44,.40,.30,.13,.14,.06,-.3);
 else if(/鈴|声|口笛|歌|音|調律/.test(story)){rod(custom,C.brass,[-.46,.32,.31],[-.46,.68,.31],.012);P(custom,C.brass,-.46,.63,.31,.075,.10);S(custom,C.ink,-.46,.58,.31,.025)}
 else if(/花|種|苗|葉/.test(story)){D(custom,C.wood,-.46,.37,.31,.07,.11,10);flower(custom,-.46,.58,.31,.09,5)}
 else{B(custom,C.white,-.44,.36,.31,.14,.025,.10,-.25);rod(custom,C.brass,[-.5,.38,.28],[-.38,.38,.35],.007)}
 // Fifty district traditions, each given its own little physical keepsake.
 // Their combination with the ten local trades makes all 500 addresses distinct.
 const charm=group(stage,'district tradition: '+info.tradition,.43,.32,.43);charm.scale.setScalar(.65);
 D(charm,C.brass,0,.018,0,.19,.035,20,1);D(charm,C.ink,0,.041,0,.17,.015,20);
 const tinyBook=()=>book(charm,0,.13,0,.17,.14,.09),tinyChair=()=>chair(charm,0,.06,0),tinyCup=()=>cup(charm,0,.12,0,.065);
 const stick=(a,b,r=.012)=>rod(charm,C.brass,a,b,r);
 const cloth=(c,x=0,y=.20,z=0)=>B(charm,c,x,y,z,.23,.17,.016);
 const flag=(c=C.rose)=>{stick([0,.05,0],[0,.46,0]);B(charm,c,.08,.38,0,.16,.11,.015,0,-.1)};
 const star=(x=0,y=.22,z=0,r=.12)=>{for(let i=0;i<5;i++){const a=i*TAU/5;rod(charm,C.light,[x,y,z],[x+Math.sin(a)*r,y+Math.cos(a)*r,z],.012)}};
 switch(t===0?-1:Math.floor((t-1)/10)){
 case -1:for(let i=0;i<3;i++)cloth([C.white,C.rose,soft][i],-.08+i*.08,.15+i*.03,0);break;
 case 0: // Light shapes on an old station floor: portable sundial.
  D(charm,C.light,0,.07,0,.14,.02);stick([0,.08,0],[.06,.32,-.04]);for(let j=0;j<6;j++){const a=j*PI/3;B(charm,C.brass,Math.sin(a)*.12,.086,Math.cos(a)*.12,.015,.006,.03,a)}break;
 case 1: // The first sound, carved on a wooden tag, beside its bell.
  B(charm,C.wood,-.07,.20,0,.13,.27,.04);for(let i=0;i<3;i++)B(charm,C.light,-.07,.13+i*.055,.024,.08,.01,.008);P(charm,C.brass,.09,.17,.0,.07,.12);break;
 case 2: // Work left for the next shift: a covered bowl and a small clock.
  tinyCup();D(charm,soft,.11,.09,.04,.06,.02);R(charm,C.brass,-.09,.28,0,.08,.012);stick([-.09,.28,0],[-.09,.33,0]);break;
 case 3: // Scent arrives in the wind; herb sprigs in a clay mortar.
  D(charm,C.wood,0,.12,0,.10,.13,10);for(let j=0;j<3;j++){stick([0,.15,0],[-.12+j*.12,.39,.02]);S(charm,C.leaf,-.12+j*.12,.31,.02,.06,.025,.025)}break;
 case 4: // A green thread stays on an apprentice's tool.
  stick([-.10,.07,0],[.1,.34,0],.025);B(charm,C.ink,.11,.35,0,.17,.07,.09);for(let i=0;i<4;i++)R(charm,C.leaf,0,.19+i*.025,0,.032,.008,PI/2);break;
 case 5: // Ring a rooftop bell to lend the sunlight to the next household.
  for(const x of [-.11,.11])stick([x,.06,0],[x,.35,0]);stick([-.11,.35,0],[.11,.35,0]);P(charm,C.brass,0,.27,0,.10,.13);S(charm,C.ink,0,.21,0,.025);break;
 case 6: // A summer casting of the winter's first snowflake.
  for(let j=0;j<6;j++){const a=j*PI/3;const x=Math.sin(a),y=Math.cos(a);rod(charm,C.white,[0,.26,0],[x*.16,.26+y*.16,0],.014);for(const s of [-1,1])rod(charm,C.white,[x*.10,.26+y*.10,0],[x*.13+s*y*.04,.26+y*.13-s*x*.04,0],.009)}stick([0,.05,0],[0,.13,0]);break;
 case 7: // Two hands waiting for the wind, sharing the same coil of rope.
  R(charm,C.light,0,.09,0,.11,.025,PI/2);for(const x of [-.10,.10])S(charm,soft,x,.15,.05,.055,.028,.045);break;
 case 8: // An uncut tree has made a bent path and a waiting seat.
  stick([-.09,.06,0],[-.09,.35,0],.025);S(charm,C.leaf,-.09,.36,0,.12,.07,.10);B(charm,C.wood,.07,.13,.03,.16,.035,.10);break;
 case 9: // An unfinished game, saved until the following solstice.
  B(charm,C.white,0,.08,0,.25,.025,.20);for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2)B(charm,accent,-.09+i*.06,.096,-.06+j*.06,.055,.006,.055);S(charm,C.red,.02,.13,.01,.035);break;
 case 10: // Marks in the old and new windows, joined as a constellation.
  for(const x of [-.10,.10]){B(charm,soft,x,.25,0,.12,.22,.025);S(charm,C.light,x,.29,.02,.025)}stick([-.1,.29,.02],[.1,.29,.02],.007);break;
 case 11: // Ordinary clothes are worn to the holiday of an uneventful day.
  stick([0,.06,0],[0,.42,0]);stick([-.14,.38,0],[.14,.38,0]);cloth(soft,0,.25,0);break;
 case 12: // A sunset dyer's swatch-book, with a borrowed strand of thread.
  tinyBook();for(let i=0;i<4;i++)B(charm,[C.red,C.rose,0xd48a54,soft][i],-.09+i*.06,.22,.05,.05,.07,.018);break;
 case 13: // An unfinished parcel is entrusted to the neighbor until calm.
  B(charm,soft,0,.16,0,.23,.20,.17);B(charm,C.brass,0,.16,.092,.02,.20,.008);B(charm,C.white,0,.27,0,.20,.015,.17);break;
 case 14: // The blue door records a family's mixed paint.
  B(charm,0x2b72a3,0,.25,0,.22,.36,.04);S(charm,C.brass,.065,.23,.028,.016);D(charm,soft,.12,.10,.06,.04,.08,10);break;
 case 15: // A sky puddle is watched until it finally dries.
  S(charm,C.sea,0,.07,0,.14,.016,.11);S(charm,C.white,-.04,.087,.025,.07,.005,.035);stick([.1,.06,-.06],[.1,.31,-.06]);B(charm,C.light,.1,.30,-.06,.09,.07,.015);break;
 case 16: // The comet grows a longer tail at each retelling.
  star(-.06,.32,0,.07);for(let j=0;j<3;j++)rod(charm,C.brass,[-.04,.31+j*.025,0],[.15,.13+j*.035,0],.010);stick([-.06,.06,0],[-.06,.28,0]);break;
 case 17: // The daily weather-reader's visible window and weather vane.
  flag();R(charm,C.brass,0,.24,0,.09,.009);break;
 case 18: // The one-beat market exchanges a single object.
  B(charm,C.wood,0,.18,0,.25,.035,.16);stick([-.08,.06,0],[-.08,.18,0]);stick([.08,.06,0],[.08,.18,0]);S(charm,C.red,0,.23,0,.055);break;
 case 19: // Mismatched halves make an amusing new pair.
  R(charm,C.light,-.065,.23,0,.09,.025);B(charm,accent,.075,.23,0,.15,.15,.05,0,.25);stick([0,.06,0],[0,.15,0]);break;
 case 20: // An empty moving-in box waits for a neighbor's greeting.
  for(const x of [-.11,.11])B(charm,soft,x,.15,0,.025,.19,.21);for(const z of [-.10,.10])B(charm,soft,0,.15,z,.22,.19,.02);B(charm,C.white,0,.07,0,.21,.015,.19);break;
 case 21: // Bottled weather at the market of transparent things.
  for(let i=0;i<3;i++){D(charm,i===1?C.sea:soft,-.10+i*.10,.16,0,.035,.19,10,3);D(charm,C.brass,-.10+i*.10,.27,0,.025,.04,10)}break;
 case 22: // Round tables, with a long spoon reaching a neighbor's dish.
  D(charm,C.wood,0,.19,0,.15,.035);stick([0,.06,0],[0,.19,0],.028);rod(charm,C.brass,[-.15,.22,-.06],[.15,.22,.06],.012);S(charm,C.light,.14,.22,.06,.04,.008,.025);break;
 case 23: // Lost objects return by retracing the wind's route together.
  R(charm,C.brass,0,.13,0,.12,.015,PI/2);for(let j=0;j<3;j++)S(charm,[soft,C.rose,C.white][j],-.10+j*.10,.16,0,.035);break;
 case 24: // Conversations last as long as the white surf.
  for(let i=0;i<3;i++)R(charm,C.white,-.09+i*.09,.10+i*.025,0,.06,.015,PI/2);break;
 case 25: // A speaking trumpet turns toward the answering sea.
  stick([0,.05,0],[0,.27,0]);piece(charm,cone(12),C.brass,0,.30,.05,.11,.20,.11,PI/2);R(charm,C.sea,0,.30,.15,.09,.012);break;
 case 26: // Every first-time guest brings one yellow object.
  flag(0xffd449);S(charm,0xffd449,-.08,.12,.06,.055,.065,.045);break;
 case 27: // The first skylark gives a new height for the morning stories.
  stick([0,.05,0],[0,.36,0]);S(charm,C.white,0,.39,0,.065,.045,.045);P(charm,C.brass,.08,.39,0,.025,.06,4);for(const x of [-.09,.09])S(charm,soft,x,.40,0,.075,.012,.04);break;
 case 28: // Repair tomorrow's wish with a tiny actual workbench.
  B(charm,C.wood,0,.18,0,.25,.045,.17);for(const x of [-.08,.08])stick([x,.05,0],[x,.16,0]);rod(charm,C.brass,[-.1,.23,0],[.07,.23,.04],.02);R(charm,C.ink,.08,.23,.04,.04,.012,PI/2);break;
 case 29: // Cloth darkens in the dye-vat during a very long conversation.
  D(charm,accent,0,.15,0,.12,.17,12);D(charm,C.ink,0,.24,0,.1,.008,12);cloth(soft,.07,.32,0);break;
 case 30: // One bank builds it, the opposite bank finishes the hidden side.
  for(const x of [-.10,.10])B(charm,soft,x,.14,0,.10,.16,.15);stick([-.1,.23,0],[.1,.23,0],.018);for(const x of [-.1,.1])S(charm,C.brass,x,.23,.08,.02);break;
 case 31: // Early blue petals mark the fingers of a late visitor.
  flower(charm,0,.27,0,.10,5,false);stick([0,.05,0],[0,.27,0]);S(charm,C.sea,.10,.10,.03,.055,.02,.035);break;
 case 32:tinyChair();break;
 case 33: // A meal before the night shift, with a portion saved.
  tinyCup();D(charm,C.light,.11,.09,.03,.055,.018);break;
 case 34: // The store that makes palm-sized working scale models.
  B(charm,soft,0,.16,0,.16,.18,.14);P(charm,accent,0,.30,0,.14,.13,4);B(charm,C.ink,0,.13,.075,.05,.10,.01);break;
 case 35: // A sign meant to be read in its reflection.
  D(charm,C.sea,0,.07,0,.15,.018);stick([-.10,.09,0],[-.10,.34,0]);stick([.10,.09,0],[.10,.34,0]);B(charm,soft,0,.29,0,.25,.10,.02);B(charm,C.brass,0,.14,0,.20,.025,.015);break;
 case 36: // A sunflower street passes the direction of a gaze along.
  flower(charm,0,.33,0,.12,8,false);stick([0,.06,0],[0,.33,0]);break;
 case 37: // Count slowly between distant lightning and its sound.
  for(let j=0;j<3;j++)rod(charm,C.light,[j%2?.04:-.04,.40-j*.10,0],[j%2?-.04:.04,.30-j*.10,0],.018);stick([0,.06,0],[0,.12,0]);break;
 case 38: // The evening cloth is folded; a chair arrives for the final red.
  for(let j=0;j<4;j++)B(charm,j===3?C.red:soft,0,.09+j*.035,0,.23,.03,.16);break;
 case 39: // A circular parade lends hands to wheels that won't roll straight.
  R(charm,C.brass,0,.24,0,.14,.025);stick([0,.06,0],[0,.24,0]);for(let j=0;j<4;j++){const a=j*PI/2;stick([0,.24,0],[Math.sin(a)*.14,.24+Math.cos(a)*.14,0],.009)}break;
 case 40: // Matching cloth on distant islands is a morning greeting.
  for(const x of [-.12,.12])stick([x,.06,0],[x,.36,0]);stick([-.12,.35,0],[.12,.35,0],.008);cloth(C.white,-.065,.25,0);cloth(soft,.065,.23,.02);break;
 case 41: // A six-color parade leaves a place for the missing seventh.
  for(let j=0;j<6;j++){const a=j*TAU/7;B(charm,[C.red,C.rose,0xffd449,C.leaf,C.sea,0x836cd0][j],Math.sin(a)*.12,.22,Math.cos(a)*.12,.035,.29,.025,a)}break;
 case 42: // Tell the next shift the most beautiful thing you saw today.
  for(const x of [-.10,.10])S(charm,x<0?C.sea:C.rose,x,.19,0,.065);stick([-.1,.19,0],[.1,.19,0],.012);break;
 case 43: // Anonymous pocket lights make a new constellation together.
  for(let j=0;j<5;j++){const a=j*TAU/5;S(charm,C.light,Math.sin(a)*.12,.13+(j%2)*.07,Math.cos(a)*.12,.025,undefined,undefined,3)}break;
 case 44: // The newest branch becomes the entrance to the summer market.
  for(const x of [-.11,.11]){stick([x,.06,0],[x,.34,0],.02);S(charm,C.leaf,x,.34,0,.09,.045,.04)}stick([-.1,.34,0],[.1,.34,0]);break;
 case 45: // A mirage stitched into cloth, saved for winter recollection.
  R(charm,C.brass,0,.26,0,.14,.015);for(let j=0;j<4;j++)rod(charm,soft,[-.10,.19+j*.045,0],[.10,.20+j*.045,0],.01);stick([0,.06,0],[0,.12,0]);break;
 case 46: // Repeat one sentence after the wave has withdrawn.
  for(const x of [-.08,.08]){R(charm,C.sea,x,.16,0,.075,.018,PI/2);S(charm,C.white,x,.18,.02,.045,.015,.02)}break;
 case 47: // One golden repair thread under festival lanterns.
  cloth(soft,0,.20,0);rod(charm,C.brass,[-.10,.13,.015],[.10,.27,.015],.01);stick([0,.06,0],[0,.38,0]);S(charm,C.light,0,.42,0,.08,.10,.08,3);break;
 case 48: // The same leaf is the invitation for a reunion in autumn.
  B(charm,C.white,0,.10,0,.24,.025,.17);S(charm,C.red,0,.13,0,.09,.012,.055);rod(charm,C.brass,[-.08,.15,-.04],[.08,.15,.04],.006);break;
 case 49:tinyChair();cup(charm,.13,.12,.07,.03);break;
 }
 // Address-specific shell engraving: a constellation punched into the rear rail.
 for(let j=0;j<3+(t%4);j++){const a=PI*.72+j*.17;const rr=.68;S(stage,C.brass,Math.sin(a)*rr,.34+((t>>(j%9))&1)*.025,Math.cos(a)*rr,.009+rand()*.005,.014,.009,1)}
 // Merge once per material and animated pivot. Static geometry uses 4 draw calls.
 for(const [parent,dict] of buckets)for(const [finish,out] of dict){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(out.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(out.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(out.c,3));g.computeBoundingSphere();resources.add(g);const m=new THREE.Mesh(g,mats[finish]);m.name=parent.name+' / '+['lacquer','brass','wood','lit enamel'][finish];m.castShadow=true;m.receiveShadow=true;parent.add(m)}
 for(const g of primitives.values())g.dispose();primitives.clear();buckets.clear();
 function update(seconds,reduced=false){if(dead)return;const s=reduced?0:Number.isFinite(seconds)?seconds:0;for(const [g,fn] of motions)fn(s);root.updateMatrixWorld(true)}
 function dispose(){if(dead)return;dead=true;for(const r of resources)r.dispose();resources.clear();root.clear();motions.length=0}
 update(0);return {root,update,dispose,info};
}
