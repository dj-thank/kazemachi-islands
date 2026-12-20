import * as T from 'three';

// Original mesh-only miniature architecture and everyday objects. Front is +Z.
const C={cream:0xffedce,white:0xfffcf1,navy:0x25345e,ink:0x35364f,coral:0xff705b,orange:0xffaa42,gold:0xf8cf65,teal:0x258e97,aqua:0x61ddd0,blue:0x929cf3,green:0x6cbe7c,leaf:0x399b79,brown:0xa46a51,wood:0xd9a078,pink:0xf7a7b5,paper:0xfff6e4};
const materials=new Map();
const mat=(color)=>{const k=C[color]??color;if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({color:k,roughness:0.68,metalness:0.08}));return materials.get(k);};
function indexed(g){if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));return g;}
function mesh(g,c,parent,x=0,y=0,z=0,rx=0,ry=0,rz=0){const m=new T.Mesh(indexed(g),mat(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
const box=(p,c,x,y,z,w,h,d,ry=0)=>mesh(new T.BoxGeometry(w,h,d),c,p,x,y,z,0,ry);
const cyl=(p,c,x,y,z,r,h,rt=r,n=16)=>mesh(new T.CylinderGeometry(rt,r,h,n),c,p,x,y,z);
const ball=(p,c,x,y,z,r,sx=1,sy=1,sz=1)=>{const m=mesh(new T.SphereGeometry(r,18,12),c,p,x,y,z);m.scale.set(sx,sy,sz);return m;};
const ring=(p,c,x,y,z,r,t=.035,rx=0,ry=0)=>mesh(new T.TorusGeometry(r,t,6,24),c,p,x,y,z,rx,ry);
function rod(p,c,a,b,r=.025){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);const m=cyl(p,c,...A.clone().add(B).multiplyScalar(.5).toArray(),r,d.length());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;}
function curve(p,c,points,r=.04){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),24,r,6,false),c,p);}
function shape(p,c,points,depth,x,y,z){const s=new T.Shape();points.forEach((v,i)=>i?s.lineTo(...v):s.moveTo(...v));s.closePath();const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false});return mesh(g,c,p,x,y,z);}
function finished(g){g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g);g.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.updateMatrixWorld(true);return g;}
function feet(p,w,d,h,c='navy',x=0,z=0){for(const a of [-1,1])for(const b of [-1,1])cyl(p,c,x+a*w/2,h/2,z+b*d/2,.045,h);}
function book(p,x,y,z,w=.13,h=.4,color='blue',ry=0){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);box(g,color,0,h/2,0,w,h,.28);box(g,'paper',0,h/2,.018,w*.72,h*.88,.27);box(g,color,0,h/2,.165,w,h,.018);box(g,'gold',0,h*.24,.18,w*.7,.018,.012);return g;}
function pot(p,x,y,z,scale=.4,kind=0){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);p.add(g);cyl(g,kind%2?'teal':'coral',0,.25,0,.32,.5,.43);ring(g,'cream',0,.51,0,.41,.045,Math.PI/2);cyl(g,'brown',0,.51,0,.36,.03);rod(g,'leaf',[0,.5,0],[.05,1.5,0],.025);for(let i=0;i<7;i++){const a=i*2.4;const yy=.68+i*.11;const dx=Math.cos(a)*.28,dz=Math.sin(a)*.28;rod(g,'leaf',[0,yy,0],[dx,yy+.24,dz],.018);const l=ball(g,i%2?'leaf':'green',dx,yy+.27,dz,.23,.65,.4,1.5);l.rotation.y=-a;}return g;}
function sign(p,x,y,z,w,color='navy',symbol='book'){box(p,color,x,y,z,w,.51,.1);for(const s of [-1,1])box(p,'gold',x+s*(w/2-.08),y,z+.065,.035,.35,.04);const g=new T.Group();g.position.set(x,y,z+.09);p.add(g);if(symbol==='book'){shape(g,'cream',[[-.27,-.13],[-.03,-.19],[0,-.13],[.03,-.19],[.27,-.13],[.27,.16],[.04,.11],[0,.16],[-.04,.11],[-.27,.16]],.025,0,0,0);box(g,'gold',0,-.015,.04,.02,.28,.015);}else if(symbol==='fruit'){ball(g,'orange',0,0,0,.17,1,1,.25);rod(g,'green',[0,.12,.01],[.07,.22,.01],.025);ball(g,'green',.1,.19,.01,.08,1.3,.4,.2);}else if(symbol==='music'){rod(g,'cream',[-.09,-.08,0],[-.09,.17,0],.025);rod(g,'cream',[-.09,.17,0],[.15,.22,0],.025);rod(g,'cream',[.15,-.04,0],[.15,.22,0],.025);ball(g,'gold',-.15,-.1,0,.065,1.4,.8,.3);ball(g,'gold',.09,-.06,0,.065,1.4,.8,.3);}else if(symbol==='wear'){shape(g,'cream',[[-.25,.11],[-.11,.2],[-.06,.12],[.06,.12],[.11,.2],[.25,.11],[.16,-.01],[.1,.03],[.13,-.2],[-.13,-.2],[-.1,.03],[-.16,-.01]],.035,0,0,0);}else{box(g,'cream',0,0,0,.48,.29,.03);rod(g,color,[-.23,.13,.035],[0,-.04,.035],.014);rod(g,color,[0,-.04,.035],[.23,.13,.035],.014);}}
function shelf(p,x,y,z,w=1.3,h=1.7){box(p,'wood',x-w/2,y+h/2,z,.07,h,.36);box(p,'wood',x+w/2,y+h/2,z,.07,h,.36);box(p,'cream',x,y+h/2,z-.15,w,h,.045);for(let a=0;a<4;a++)box(p,'wood',x,y+a*h/3,z,w,.055,.38);}
function shell(color,accent){const p=new T.Group();box(p,'navy',0,.12,0,5.32,.24,3.86);box(p,'cream',0,.255,0,5.18,.05,3.72);for(let i=-4;i<=4;i++)box(p,'wood',i*.56,.287,.07,.014,.014,3.5);box(p,color,0,1.99,-1.68,5.12,3.43,.19);for(const s of [-1,1]){box(p,color,s*2.47,1.9,-.65,.2,3.25,2.12);cyl(p,accent,s*2.37,1.92,1.53,.11,3.28);cyl(p,'gold',s*2.37,.46,1.53,.16,.31);box(p,accent,s*2.38,3.53,.05,.22,.18,3.38);}box(p,accent,0,3.52,1.54,4.9,.18,.21);for(let i=0;i<7;i++){box(p,accent,-1.95+i*.65,2.69,-1.54,.025,1.14,.035);}box(p,'cream',0,2.14,-1.53,4.6,.035,.05);
 // finished back wall, exterior shutters, windows, rain gutter, pendant lights
 for(let j of [-1,1]){
 const x=j*1.21
 box(p,accent,x,1.96,-1.79,1.94,1.86,.1);box(p,'ink',x,1.94,-1.849,1.76,1.63,.061)
 for(let k of [-1,1])for(let h of [-1,1])box(p,h>0?'aqua':'teal',x+.419*k,1.94+.39*h,-1.884,.745,.678,.031)
 box(p,'cream',x,1,-1.89,2,.092,.149);box(p,accent,x,2.97,-1.87,2,.124,.16)
 box(p,'navy',j*2.577,1.97,-.78,.045,1.75,1.44);box(p,'aqua',j*2.61,1.97,-.78,.03,1.57,1.3)
 for(let k=-2;k<=2;k++)box(p,'cream',j*2.636,1.97,-.78+k*.298,.044,1.63,.029)
 box(p,accent,j*2.625,1.17,-.78,.064,.18,1.71)
 cyl(p,'navy',j*2.31,1.92,-1.836,.041,3.3)
 rod(p,'navy',[j*1.52,3.54,.743],[j*1.52,3.04,.743],.019);cyl(p,accent,j*1.52,3,.743,.243,.21,.078);ball(p,'gold',j*1.52,2.868,.743,.132)
 }
 box(p,accent,0,.793,-1.83,5.18,.178,.131);box(p,'navy',0,3.43,-1.82,5.18,.126,.13);return p;}
function counter(p,x,y,z,w,c='teal'){box(p,c,x,y+.4,z,w,.8,.75);box(p,'cream',x,y+.835,z+.01,w+.12,.09,.86);for(let i=0;i<Math.ceil(w/.3);i++)box(p,'gold',x-w/2+.14+i*.28,y+.4,z+.39,.035,.52,.022);}
function hanging(p,x,z){rod(p,'gold',[x,3.5,z],[x,3.02,z],.018);cyl(p,'gold',x,2.97,z,.2,.18,.1);ball(p,'cream',x,2.84,z,.11);}
function stripedCanopy(p,colors,x=0,z=1.3,w=5.0){for(let i=0;i<10;i++){const g=new T.Group();g.position.set(x-w/2+w*(i+.5)/10,3.25,z);p.add(g);const m=box(g,colors[i%2],0,0,0,w/10,.12,1.16);m.rotation.x=.17;ball(g,colors[i%2],0,-.16,.56,w/20,.98,.6,.5);}rod(p,'gold',[x-w/2,3.14,z+.59],[x+w/2,3.14,z+.59],.035);}
function shopBooks(){const p=shell('cream','teal');
  // Asymmetric unfurling leaf roof and an oversize open book finial.
  curve(p,'teal',[[-2.61,3.66,-1.87],[-1.2,4.25,-1.83],[.5,4.11,-1.8],[2.57,3.78,-1.82]],.16);
  for(let i=0;i<9;i++){const x=-2.32+i*.58;box(p,i%2?'aqua':'teal',x,3.83+Math.sin((i+1)*.36)*.24,-.1,.59,.2,3.7);}
  shape(p,'coral',[[-.7,0],[-.06,-.12],[0,-.04],[.06,-.12],[.7,0],[.7,.61],[.09,.45],[0,.56],[-.09,.45],[-.7,.61]],.13,0,4.04,-.16);
  box(p,'gold',0,4.3,-.075,.04,.54,.08);sign(p,0,3.5,1.69,1.7,'navy','book');
  for(const x of [-1.65,-.27]){shelf(p,x,.3,-1.3,1.18,1.94);for(let row=0;row<3;row++)for(let i=0;i<6;i++)book(p,x-.46+i*.17,.35+row*.64,-1.18,.13,.33+.07*((i+row)%3),['coral','teal','blue','gold'][(i+row)%4]);}
  shelf(p,1.58,.3,-1.3,1.25,1.94);for(let row=0;row<3;row++){pot(p,1.25,.36+row*.64,-1.25,.32,row);pot(p,1.88,.36+row*.64,-1.25,.35,row+1);}
  counter(p,-.85,.3,.87,2.35,'teal');for(let i=0;i<3;i++){box(p,['coral','blue','gold'][i],-.95,.3+.91+i*.065,.95,.65,.06,.38,-.15+i*.12);}pot(p,1.66,.3,.9,.72);hanging(p,-1.4,.18);hanging(p,1.4,.18);return finished(p);}
function fruit(p,x,y,z,col='orange',r=.11){ball(p,col,x,y+r,z,r);rod(p,'leaf',[x,y+r*1.8,z],[x+.018,y+r*2.3,z],.012);}
function cafe(){const p=shell('coral','orange');
  // Sweeping citrus-shell roof with raised ribs, floating slice crest.
  for(let i=0;i<13;i++){const x=(i-6)*.4;box(p,i%2?'orange':'gold',x,3.75+Math.cos((i-6)/6*Math.PI/2)*.38,-.1,.41,.18,3.66);}
  ring(p,'orange',0,4.34,.04,.48,.08);cyl(p,'gold',0,4.34,.04,.4,.07).rotation.x=Math.PI/2;for(let i=0;i<8;i++){const a=i*Math.PI/4;rod(p,'cream',[0,4.34,.1],[Math.cos(a)*.37,4.34+Math.sin(a)*.37,.1],.018);}stripedCanopy(p,['cream','coral']);sign(p,-.9,3.51,1.57,1.45,'teal','fruit');
  counter(p,-.55,.3,.75,3.2,'coral');for(let t=0;t<3;t++){const x=-1.6+t*.76;box(p,'wood',x,1.2,.75,.65,.14,.55);for(let a=0;a<3;a++)for(let b=0;b<2;b++)fruit(p,x-.2+a*.19,1.28,.58+b*.22,['orange','green','coral'][t],.09);}
  counter(p,1.55,.3,-.85,1.0,'teal');for(let i=0;i<3;i++){cyl(p,['aqua','orange','pink'][i],1.24+i*.3,1.35,-.85,.105,.41);cyl(p,'cream',1.24+i*.3,1.57,-.85,.112,.03);rod(p,'cream',[1.24+i*.3,1.56,-.85],[1.3+i*.3,1.81,-.85],.015);}
  box(p,'navy',-1.15,2.3,-1.53,1.6,.95,.06);for(let i=0;i<5;i++)box(p,'cream',-1.22,2.58-i*.14,-1.48,1.15-i*.12,.025,.015);for(const x of [-1.8,.3])hanging(p,x,.15);pot(p,2,.3,.8,.5);return finished(p);}
function guitar(p,x,y,z,s=.8){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);p.add(g);ball(g,'wood',0,.35,0,.28,1,1.25,.25);ball(g,'wood',0,.63,0,.21,1,1.1,.3);box(g,'navy',0,1.08,0,.09,.77,.08);box(g,'wood',0,1.51,0,.14,.23,.085);ball(g,'navy',0,.58,.085,.075,1,1,.15);for(let i=0;i<4;i++)rod(g,'gold',[-.028+i*.019,.28,.092],[-.028+i*.019,1.56,.055],.004);for(let i=0;i<7;i++)box(g,'gold',0,.83+i*.08,.05,.1,.009,.01);}
function repair(){const p=shell('blue','navy');
  // Split stepped roof echoes an equalizer, with brass acoustic horn.
  for(let i=0;i<7;i++)box(p,['teal','blue','navy'][i%3],(i-3)*.72,3.87+(i%3)*.18,-.08,.74,.3,3.7);
  rod(p,'gold',[1.4,3.98,0],[1.4,4.55,0],.06);mesh(new T.CylinderGeometry(.38,.08,.6,16),'gold',p,1.4,4.63,.27,Math.PI/2);mesh(new T.CylinderGeometry(.32,.32,.012,16),'navy',p,1.4,4.63,.578,Math.PI/2);ring(p,'cream',1.4,4.63,.59,.38,.035);sign(p,-.45,3.55,1.68,2,'navy','music');
  counter(p,0,.3,-.72,4.15,'blue');for(let i=0;i<4;i++)box(p,'navy',-.72+i*.5,.82,-.32,.42,.28,.035);for(let i=0;i<7;i++){box(p,'gold',-.63+i*.21,1.2,-.65,.15,.055,.39);}
  box(p,'navy',1.35,1.3,-.69,.77,.25,.46);for(let i=0;i<4;i++){cyl(p,'gold',1.1+i*.16,1.45,-.63,.025,.03);}
  guitar(p,-1.74,.32,.73,.88);rod(p,'navy',[-2,.33,.9],[-1.75,.56,.8],.035);rod(p,'navy',[-1.5,.33,.9],[-1.75,.56,.8],.035);
  box(p,'cream',0,2.47,-1.52,2.5,1.12,.07);for(let i=0;i<5;i++){const x=-.95+i*.47;rod(p,'gold',[x,2.79,-1.44],[x,2.26,-1.44],.025);ring(p,'teal',x,2.18,-1.44,.095,.025);}ring(p,'gold',1.5,2.6,-1.41,.31,.045);box(p,'navy',1.5,2.13,-1.38,.06,.45,.06);
  const stool=new T.Group();p.add(stool);cyl(stool,'coral',.4,.82,.85,.34,.13);feet(stool,.4,.4,.75,'navy',.4,.85);hanging(p,0,.17);return finished(p);}
function clothing(p,x,y,z,color='coral'){rod(p,'gold',[x,y+.45,z],[x,y+.64,z],.018);rod(p,'gold',[x-.24,y+.37,z],[x,y+.52,z],.015);rod(p,'gold',[x,y+.52,z],[x+.24,y+.37,z],.015);shape(p,color,[[-.33,.31],[-.13,.46],[-.06,.37],[.06,.37],[.13,.46],[.33,.31],[.25,.1],[.13,.16],[.2,-.43],[-.2,-.43],[-.13,.16],[-.25,.1]],.07,x,y,z);box(p,'gold',x,y-.25,z+.09,.31,.025,.02);}
function boutique(){const p=shell('pink','teal');
  // Two soft curled roof wings over a jewel-like center dome.
  for(const s of [-1,1]){curve(p,'teal',[[s*2.46,3.68,-1.7],[s*2.46,4.22,-.7],[s*1.65,4.43,.5],[s*.45,4.05,1.6]],.16);for(let i=0;i<7;i++){const x=s*(.35+i*.32);const m=box(p,i%2?'blue':'aqua',x,3.95+Math.sin(i*.45)*.23,-.08,.34,.16,3.55);m.rotation.z=s*.07;}}
  ball(p,'gold',0,4.22,-.1,.4,1,.65,1);ring(p,'coral',0,4.46,-.1,.31,.045,Math.PI/2);sign(p,0,3.5,1.67,1.75,'teal','wear');
  for(const s of [-1,1]){rod(p,'gold',[s*1.38,.32,-.55],[s*1.38,2.46,-.55],.045);rod(p,'gold',[s*1.38,2.46,-.55],[s*1.38,2.46,.95],.045);for(let i=0;i<4;i++)clothing(p,s*1.38,1.78,-.5+i*.42,['coral','blue','cream','teal'][i]);}
  box(p,'navy',0,.4,-.8,.85,.2,.72);rod(p,'gold',[0,.5,-.8],[0,1.85,-.8],.035);ball(p,'cream',0,2.35,-.8,.18,.7,1,1);shape(p,'coral',[[-.26,.3],[-.15,.51],[.15,.51],[.26,.3],[.16,.05],[.41,-.7],[-.41,-.7],[-.16,.05]],.16,0,1.62,-.89);box(p,'gold',0,1.53,-.68,.38,.045,.04);
  counter(p,0,.3,.97,1.37,'teal');for(let i=0;i<3;i++){box(p,['cream','blue','coral'][i],0,1.22+i*.09,1.02,.64,.08,.38);}pot(p,2.05,.3,1.1,.36);hanging(p,-.8,.45);hanging(p,.8,.45);return finished(p);}
function parcel(p,x,y,z,s=.35,color='wood'){box(p,color,x,y+s*.5,z,s,s,s*.8);box(p,'cream',x,y+s*.51,z,s*.15,s*1.025,s*.81);box(p,'cream',x,y+s*.51,z,s*1.02,s*1.025,s*.12);box(p,'paper',x+s*.2,y+s*.77,z+s*.405,s*.23,s*.15,.014);}
function post(){const p=shell('aqua','teal');
  // Folded envelope roof, and a wind-vane flag with physical tail cutout.
  shape(p,'teal',[[-2.6,0],[0,.9],[2.6,0]],3.76,0,3.6,-1.88);shape(p,'cream',[[-2.3,0],[0,.72],[2.3,0]],.06,0,3.67,1.89);rod(p,'gold',[0,4.4,0],[0,5.12,0],.035);shape(p,'coral',[[0,0],[.86,.08],[.66,-.12],[.86,-.3],[0,-.23]],.06,.03,5.05,0);sign(p,0,3.53,1.7,1.6,'coral','mail');
  counter(p,-.7,.3,.7,2.9,'teal');box(p,'cream',-1.3,1.61,.7,.1,.78,.09);box(p,'cream',-.1,1.61,.7,.1,.78,.09);box(p,'cream',-.7,2.03,.7,1.3,.1,.09);rod(p,'navy',[-1.2,1.45,.76],[-.2,1.45,.76],.015);
  for(let r=0;r<3;r++)for(let c=0;c<7;c++){box(p,'navy',-1.92+c*.5,1.65+r*.35,-1.53,.43,.28,.12);box(p,'gold',-1.81+c*.5,1.65+r*.35,-1.45,.04,.035,.035);box(p,'cream',-1.96+c*.5,1.65+r*.35,-1.45,.14,.035,.015);}
  for(let i=0;i<4;i++)parcel(p,1.35+(i%2)*.48,.3+Math.floor(i/2)*.46,-.8,.43,['wood','orange'][i%2]);box(p,'coral',1.65,.87,.94,.63,1.13,.65);ball(p,'coral',1.65,1.43,.94,.316,1,.5,1);box(p,'navy',1.65,1.33,1.275,.41,.055,.025);box(p,'cream',1.65,.98,1.28,.32,.23,.025);for(let i=0;i<3;i++)box(p,'teal',1.65,.9+i*.06,1.3,.2,.015,.015);hanging(p,-1.4,.1);return finished(p);}

function marimba(){const p=new T.Group();feet(p,1.65,.65,.9);rod(p,'gold',[-.82,.3,-.32],[.82,.3,.32],.035);rod(p,'gold',[.82,.3,-.32],[-.82,.3,.32],.035);box(p,'navy',0,.94,0,2.08,.12,.9);for(let i=0;i<13;i++){const x=-.94+i*.155,l=.8-i*.023;box(p,i%3?'wood':'orange',x,1.045,0,.137,.07,l);for(const z of [-l*.32,l*.32])ball(p,'gold',x,1.09,z,.016);cyl(p,'gold',x,.68,.1,.044,.43-(i*.018));}for(let i=0;i<2;i++){rod(p,'navy',[-.5+i*.4,1.1,.05],[-.2+i*.4,1.14,.45],.014);ball(p,'coral',-.2+i*.4,1.14,.45,.052);}return finished(p);}
function drum(){const p=new T.Group();cyl(p,'wood',0,.66,0,.57,1.05,.57,20);for(const y of [.15,1.17]){cyl(p,'navy',0,y,0,.6,.09,.6,20);cyl(p,'cream',0,y+.055,0,.54,.025,.54,24);ring(p,'gold',0,y+.04,0,.59,.028,Math.PI/2);}for(let i=0;i<12;i++){const a=i*Math.PI/6,b=a+Math.PI/12;rod(p,'gold',[Math.sin(a)*.58,.18,Math.cos(a)*.58],[Math.sin(b)*.58,1.13,Math.cos(b)*.58],.017);box(p,'coral',Math.sin(a)*.575,.66,Math.cos(a)*.575,.05,.52,.06,-a);}for(const x of [-.3,.3]){box(p,'navy',x,.075,0,.14,.15,.72);ball(p,'gold',x,1.27,.1,.04);rod(p,'wood',[x,1.25,-.25],[x+.1,1.28,.3],.017);}return finished(p);}
function piano(){const p=new T.Group();for(let x of [-.204,0,.204]){rod(p,'gold',[x,.205,.151],[x,.131,.408],.032);box(p,'gold',x,.131,.432,.093,.048,.141)}for(let j of [-1,1]){box(p,'wood',j*.246,1.33,.239,.47,.35,.043);box(p,'paper',j*.246,1.33,.268,.445,.321,.027);for(let k=0;k<5;k++){box(p,'navy',j*.246,1.33+(k-2)*.038,.286,.388,.007,.006);ball(p,'navy',j*.246+(k-2)*.076,1.33+(k%3-1)*.039,.287,.019,1,.8,.5)}}box(p,'navy',0,.87,-.16,1.9,1.7,.63);box(p,'teal',0,1.69,-.13,2.02,.12,.76);box(p,'teal',0,.76,.36,1.98,.16,.63);for(const x of [-.86,.86]){box(p,'navy',x,.38,.43,.13,.76,.21);ball(p,'gold',x,.08,.43,.08);}for(let i=0;i<28;i++)box(p,'cream',-.875+i*.065,.87,.43,.06,.07,.39);for(let i=0;i<27;i++)if(![2,6].includes(i%7))box(p,'ink',-.843+i*.065,.926,.31,.035,.065,.22);box(p,'gold',0,1.07,.188,1.72,.018,.025);box(p,'teal',0,1.31,.2,.75,.31,.045);for(const x of [-.14,0,.14])rod(p,'gold',[x,.1,.18],[x,.1,.58],.035);for(let i=0;i<3;i++)box(p,'gold',-.63+i*.63,1.42,.172,.33,.022,.015);return finished(p);}
function harp(){const p=new T.Group();for(let k=0;k<14;k++){let x=-.48+k*.077;ball(p,'gold',x,2.06-(x+.48)*.37,.115,.026);cyl(p,'navy',x,.262,.026,.019,.09)}box(p,'navy',0,.09,0,1.5,.18,.65);curve(p,'teal',[[-.64,.18,0],[-.61,1.25,0],[-.48,2.1,0],[.17,1.94,0],[.65,1.66,0]],.12);rod(p,'wood',[.61,.2,0],[.65,1.66,0],.14);rod(p,'gold',[-.6,.23,0],[.61,.23,0],.055);for(let i=0;i<14;i++){const x=-.48+i*.077;rod(p,i%4?'gold':'coral',[x,.28,.025],[x,2.06-(x+.48)*.37,.025],.006);}for(const y of [.35,.56,.77,.98,1.19,1.4])ball(p,'gold',.66,y,.13,.026);ball(p,'gold',-.48,2.1,0,.13);return finished(p);}
function chime(){const p=new T.Group();for(const x of [-.86,.86]){box(p,'navy',x,.06,0,.25,.12,.74);rod(p,'teal',[x,.1,0],[x,2.05,0],.045);ball(p,'gold',x,2.07,0,.065);}rod(p,'gold',[-.86,2,0],[.86,2,0],.045);for(let i=0;i<11;i++){const x=-.7+i*.14,l=.5+(i%6)*.17;rod(p,'cream',[x,1.99,0],[x,1.82,0],.01);cyl(p,i%2?'gold':'aqua',x,1.82-l/2,0,.035,l);ring(p,'navy',x,1.82-l+.03,0,.035,.008,Math.PI/2);}rod(p,'navy',[.95,.4,0],[.95,1.1,0],.02);ball(p,'coral',.95,1.13,0,.06);return finished(p);}
function bench(){const p=new T.Group();for(let i=0;i<16;i++)box(p,'gold',-.722+i*.096,.94,-.241,.041,.052,.022);for(const x of [-.79,.79]){box(p,'navy',x,.27,0,.1,.54,.65);curve(p,'teal',[[x,.22,-.25],[x,.8,-.3],[x,1.12,-.15]],.045);curve(p,'gold',[[x,.56,.27],[x,.76,.27],[x,.76,-.24]],.035);}for(let i=0;i<4;i++)box(p,i%2?'wood':'cream',0,.55,-.24+i*.16,1.9,.1,.13);for(let i=0;i<3;i++)box(p,i===1?'aqua':'teal',0,.78+i*.16,-.29,1.89,.125,.07);for(const x of [-.79,.79])for(let i=0;i<4;i++)ball(p,'gold',x,.61,-.24+i*.16,.016);return finished(p);}
function chair(p,x,z,rot=0){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;p.add(g);feet(g,.38,.38,.47,'teal');cyl(g,'coral',0,.5,0,.32,.09);curve(g,'teal',[[-.28,.52,-.15],[-.27,.9,-.22],[0,1.03,-.25],[.27,.9,-.22],[.28,.52,-.15]],.035);box(g,'cream',0,.86,-.24,.45,.16,.055);}
function cafeSet(){const p=new T.Group();cyl(p,'gold',0,.07,0,.38,.14);cyl(p,'teal',0,.45,0,.055,.8);cyl(p,'cream',0,.88,0,.63,.09,.63,24);ring(p,'coral',0,.93,0,.59,.02,Math.PI/2);chair(p,-.95,0,Math.PI/2);chair(p,.95,0,-Math.PI/2);cyl(p,'coral',-.17,1.01,.07,.073,.16);ring(p,'coral',-.07,1.02,.07,.05,.015,0,Math.PI/2);cyl(p,'cream',-.17,.944,.07,.12,.015);pot(p,.18,.93,-.1,.14);return finished(p);}
function tree(){const p=new T.Group();cyl(p,'teal',0,.35,0,.57,.7,.72,16);ring(p,'gold',0,.7,0,.69,.045,Math.PI/2);cyl(p,'brown',0,.71,0,.62,.035);rod(p,'wood',[0,.72,0],[.04,2.13,0],.09);for(let i=0;i<7;i++){const a=i*2.4,x=Math.cos(a)*.4,z=Math.sin(a)*.4,y=1.64+(i%3)*.3;rod(p,'wood',[0,1.3,0],[x,y,z],.035);ball(p,i%2?'green':'leaf',x,y+.2,z,.43,1,.85,1);if(i%2===0)fruit(p,x+.16,y+.1,z+.3,'orange',.095);}for(let i=0;i<8;i++){const a=i*Math.PI/4;box(p,'cream',Math.cos(a)*.59,.36,Math.sin(a)*.59,.05,.36,.05);}return finished(p);}
function bookcase(){const p=new T.Group();shelf(p,0,.09,0,1.65,2);for(let r=0;r<3;r++)for(let i=0;i<8;i++)book(p,-.67+i*.19,.14+r*.66,.01,.14,.37+.055*((i+r)%3),['blue','coral','gold','teal'][(i+r)%4]);box(p,'navy',0,.06,0,1.82,.12,.48);box(p,'teal',0,2.16,0,1.79,.14,.49);pot(p,.5,2.23,0,.26);return finished(p);}
function desk(){const p=new T.Group();feet(p,1.52,.66,.76);box(p,'cream',0,.8,0,1.85,.1,.88);box(p,'blue',-.6,.5,-.08,.42,.46,.64);for(let i=0;i<2;i++){box(p,'navy',-.6,.39+i*.22,.25,.28,.025,.02);}box(p,'teal',0,.86,-.22,.43,.045,.27);box(p,'navy',0,1.07,-.23,.07,.4,.07);box(p,'navy',0,1.35,-.22,1.06,.65,.085);box(p,'aqua',0,1.35,-.165,.95,.54,.025);for(let i=0;i<4;i++)box(p,'teal',-.23,1.47-i*.08,-.145,.36+i*.07,.025,.01);ball(p,'gold',.32,1.43,-.13,.085,1,1,.15);box(p,'navy',-.1,.89,.2,.64,.035,.22);for(let r=0;r<3;r++)for(let c=0;c<9;c++)box(p,'cream',-.37+c*.067,.915,.13+r*.06,.05,.012,.04);ball(p,'coral',.49,.9,.21,.08,.7,.35,1);pot(p,.75,.85,-.18,.2);return finished(p);}
function watch(){const p=new T.Group();box(p,'teal',0,.024,0,.13,.048,.52);for(let i=0;i<6;i++)box(p,'aqua',0,.05,-.215+i*.086,.09,.008,.009);cyl(p,'gold',0,.072,0,.117,.053,.117,24);cyl(p,'navy',0,.102,0,.096,.015,.096,24);for(let i=0;i<12;i++){const a=i*Math.PI/6;ball(p,'cream',Math.sin(a)*.08,.114,Math.cos(a)*.08,.006);}rod(p,'cream',[0,.116,0],[.04,.116,.035],.006);rod(p,'coral',[0,.12,0],[-.025,.12,.055],.004);box(p,'gold',.123,.075,0,.025,.025,.035);return finished(p);}
function terminal(){const p=new T.Group();box(p,'navy',0,.06,0,.28,.12,.46);box(p,'gold',0,.124,0,.24,.012,.42);box(p,'aqua',0,.136,-.035,.2,.012,.28);for(let i=0;i<3;i++)box(p,'cream',-.02,.145,-.105+i*.065,.12-i*.02,.009,.013);for(let i=0;i<3;i++)cyl(p,i===1?'coral':'teal',-.07+i*.07,.145,.15,.021,.012);box(p,'teal',.16,.06,-.07,.035,.05,.13);return finished(p);}
function parcelAsset(){const p=new T.Group();parcel(p,0,0,0,.48);for(let k=0;k<3;k++)box(p,'navy',.087,.387-.014*k,.204,.071-k*.012,.006,.006);for(let x of [-.12,.12])cyl(p,'gold',x,.497,0,.037,.028);box(p,'teal',-.126,.147,.197,.133,.084,.013);box(p,'paper',-.127,.157,.209,.097,.018,.005);rod(p,'teal',[-.12,.49,0],[-.12,.58,0],.015);curve(p,'teal',[[-.12,.57,0],[0,.61,0],[.12,.57,0]],.015);rod(p,'teal',[.12,.57,0],[.12,.49,0],.015);return finished(p);}
function kettle(){const p=new T.Group();ball(p,'coral',0,.22,0,.25,1,.8,1);cyl(p,'gold',0,.39,0,.14,.045);ball(p,'teal',0,.45,0,.06,.9,.7,.9);curve(p,'gold',[[-.19,.22,0],[-.38,.28,0],[-.36,.45,0],[-.19,.41,0]],.032);curve(p,'coral',[[.17,.19,0],[.33,.26,0],[.4,.37,0]],.06);ring(p,'gold',.4,.37,0,.06,.013,.3,Math.PI/2);return finished(p);}
function headphones(){const p=new T.Group();curve(p,'navy',[[-.17,.1,0],[-.22,.35,0],[0,.53,0],[.22,.35,0],[.17,.1,0]],.035);curve(p,'teal',[[-.18,.31,0],[0,.48,0],[.18,.31,0]],.04);for(const x of [-.18,.18]){ball(p,'navy',x,.14,0,.1,.7,1.25,1);ball(p,'coral',x,.14,.055,.085,.65,1,.55);ring(p,'gold',x,.14,.09,.05,.012);}return finished(p);}
function lantern(){const p=new T.Group();for(let y of [.13,.228,.401])ring(p,'gold',0,y,0,.153,.009,Math.PI/2);cyl(p,'navy',0,.055,0,.19,.11);cyl(p,'cream',0,.27,0,.145,.36);cyl(p,'teal',0,.48,0,.21,.1,.08);for(let i=0;i<6;i++){const a=i*Math.PI/3;rod(p,'gold',[Math.cos(a)*.15,.1,Math.sin(a)*.15],[Math.cos(a)*.15,.45,Math.sin(a)*.15],.012);}ring(p,'gold',0,.6,0,.1,.017);return finished(p);}
function watering(){const p=new T.Group();for(let y of [.053,.107,.295])ring(p,'cream',0,y,0,.196,.009,Math.PI/2);cyl(p,'aqua',0,.2,0,.2,.37,.19);cyl(p,'teal',0,.392,0,.16,.03);curve(p,'gold',[[-.15,.15,0],[-.35,.2,0],[-.32,.46,0],[-.14,.43,0]],.025);rod(p,'aqua',[.15,.15,0],[.46,.38,0],.045);const m=cyl(p,'gold',.48,.4,0,.085,.04);m.rotation.z=-.95;for(let i=0;i<4;i++)ball(p,'navy',.49+i*.012,.426-i*.014,.035,.006);return finished(p);}
function tote(){const p=new T.Group();for(let j of [-1,1])for(let i=0;i<13;i++)box(p,'wood',j*.149,.028+.029*i,.081,.005,.017,.005);box(p,'cream',0,.2,0,.34,.4,.16);box(p,'teal',0,.2,.086,.23,.24,.015);rod(p,'gold',[.035,.16,.105],[.035,.28,.105],.01);rod(p,'gold',[.035,.28,.105],[.09,.265,.105],.01);ball(p,'cream',.005,.16,.108,.028,1.3,.8,.3);for(const z of [-.055,.055])curve(p,'coral',[[-.12,.39,z],[-.1,.58,z],[.1,.58,z],[.12,.39,z]],.015);return finished(p);}

export const markets=[
  {id:'m_leafbook',name:'葉音書房',category:'市と暮らし',make:shopBooks},
  {id:'m_citruscafe',name:'柑橘茶屋',category:'市と暮らし',make:cafe},
  {id:'m_tunestudio',name:'音の修理舎',category:'市と暮らし',make:repair},
  {id:'m_ribbonwear',name:'風衣洋品店',category:'市と暮らし',make:boutique},
  {id:'m_airpost',name:'風待郵便局',category:'市と暮らし',make:post},
  {id:'m_marimba',name:'港の木琴',category:'市と暮らし',make:marimba},
  {id:'m_drum',name:'結び太鼓',category:'市と暮らし',make:drum},
  {id:'m_piano',name:'青い縦ピアノ',category:'市と暮らし',make:piano},
  {id:'m_harp',name:'帆の竪琴',category:'市と暮らし',make:harp},
  {id:'m_chime',name:'潮風チャイム',category:'市と暮らし',make:chime},
  {id:'m_bench',name:'波縁ベンチ',category:'市と暮らし',make:bench},
  {id:'m_cafeseat',name:'語らいの卓',category:'市と暮らし',make:cafeSet},
  {id:'m_treepot',name:'実りの鉢木',category:'市と暮らし',make:tree},
  {id:'m_bookshelf',name:'街角本棚',category:'市と暮らし',make:bookcase},
  {id:'m_computer',name:'街の案内机',category:'市と暮らし',make:desk},
  {id:'m_watch',name:'潮時腕時計',category:'市と暮らし',make:watch},
  {id:'m_terminal',name:'携帯案内端末',category:'市と暮らし',make:terminal},
  {id:'m_parcel',name:'手提げ小包',category:'市と暮らし',make:parcelAsset},
  {id:'m_kettle',name:'珊瑚の茶瓶',category:'市と暮らし',make:kettle},
  {id:'m_headphones',name:'音歩きヘッドホン',category:'市と暮らし',make:headphones},
  {id:'m_lantern',name:'風見ランタン',category:'市と暮らし',make:lantern},
  {id:'m_watercan',name:'葉育てじょうろ',category:'市と暮らし',make:watering},
  {id:'m_tote',name:'音符トート',category:'市と暮らし',make:tote},
];
