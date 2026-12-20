import * as T from 'three';

// Original residents of a floating wind-and-music harbour. Front is +Z.
// All geometry is indexed; materials and unit geometries are shared.
const C={navy:0x14264c,ink:0x18213a,cream:0xfff0ce,white:0xfffdf3,coral:0xff6266,orange:0xff912f,gold:0xf4ba39,lemon:0xffe668,aqua:0x58d9de,teal:0x158b96,indigo:0x6057bd,berry:0xba387c,pink:0xffb5bd,green:0x63b98b,mint:0xb9e5b5,brown:0x915c41};
const mats=Object.fromEntries(Object.entries(C).map(([k,v])=>[k,new T.MeshStandardMaterial({color:v,roughness:.62,metalness:['gold'].includes(k)?.28:0})]));
const geo={ball:new T.SphereGeometry(1,18,12),box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,20),cone:new T.ConeGeometry(1,1,20),oct:new T.OctahedronGeometry(1,0)};
// PolyhedronGeometry supplies split flat-shaded vertices; index these corners too.
geo.oct.setIndex(Array.from({length:geo.oct.attributes.position.count},(_,i)=>i));
const rings=new Map();
function mesh(g,shape,col,p,s,rot){const o=new T.Mesh(geo[shape],mats[col]);o.position.set(...p);o.scale.set(...s);if(rot)o.rotation.set(...rot);g.add(o);return o;}
const b=(g,c,p,s,r)=>mesh(g,'ball',c,p,s,r);
const q=(g,c,p,s,r)=>mesh(g,'box',c,p,s,r);
const cy=(g,c,p,s,r)=>mesh(g,'cyl',c,p,s,r);
const co=(g,c,p,s,r)=>mesh(g,'cone',c,p,s,r);
const gem=(g,c,p,s,r)=>mesh(g,'oct',c,p,s,r);
function ring(g,c,p,r,t=.025,rot=[0,0,0],arc=Math.PI*2){const key=`${r}:${t}:${arc}`;if(!rings.has(key))rings.set(key,new T.TorusGeometry(r,t,6,24,arc));const o=new T.Mesh(rings.get(key),mats[c]);o.position.set(...p);o.rotation.set(...rot);g.add(o);return o;}
function rod(g,c,a,z,r=.035){const av=new T.Vector3(...a),bv=new T.Vector3(...z),d=bv.clone().sub(av);const o=cy(g,c,av.clone().add(bv).multiplyScalar(.5).toArray(),[r,d.length(),r]);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;}
// Seat facial details on the surface that is actually present at that
// point. Sample the local model once, before the face is packed. A tilted
// cheek or an eyelid follows the curvature even from a side-on FPS view.
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1))
function skin(g,x,y,z){
 // Keep the ray off the duplicated longitude seam of round primitives.
 ray.ray.origin.set(x+1e-6,y+.0000003,z+.09)
 for(const m of g.children)m.updateMatrixWorld()
 const front=ray.intersectObjects(g.children,false).find(v=>!v.object.userData.detail&&v.point.z>z-.19)
 return front?.point.z??z
}
function blush(g,x,y,z,w=.045,h=.025){
 const d=skin(g,x,y,z),r=w*.37
 const a=skin(g,x-r,y,d),e=skin(g,x+r,y,d)
 const cheek=b(g,'pink',[x,y,d+.002],[w,h,.013],[0,Math.atan2(a-e,2*r),0])
 cheek.userData.detail=true
}
function smile(g,y,z,r=.064,thickness=.012,arc=Math.PI,col='ink'){
 // Each cross-section follows the cheeks. Keep the ring indexed so normal
 // packing and the in-world depth test still apply.
 const start=arc===Math.PI?Math.PI:0,n=24,k=6
 const geo=new T.TorusGeometry(r,thickness,k,n,arc)
 const p=geo.attributes.position
 for(let i=0;i<=n;i++){
  const a=start+arc*i/n,x=Math.cos(a)*r,cy=y+Math.sin(a)*r
  const h=skin(g,x,cy,z)+.002
  for(let j=0;j<=k;j++){
   const index=j*(n+1)+i
   p.setZ(index,p.getZ(index)+h-z)
  }
 }
 geo.computeVertexNormals()
 const m=new T.Mesh(geo,mats[col])
 m.rotation.z=start;m.position.set(0,y,z);m.userData.detail=true;g.add(m)
}
function eye(g,x,y,z,s=.05,look=0){
 const face=g.userData.mood,wink=face===1||(face===3&&x>0)
 const d=skin(g,x,y,z)
 // The optical centre is also used by the accessory fitter.
 z=wink?d:d+s*.21
 ;(g.userData.eyes??=[]).push([x,y,z,s])
 const index=g.children.length
 if(wink){
  const at=i=>{
   const a=x+i*s*.46,b=y+s*(.26-.075*i*i)
   return [a,b,skin(g,a,b,z)+s*.048]
  }
  const ends=Array.from({length:6},(_,i)=>at(i-2.5))
  for(let k=1;k<ends.length;k++)rod(g,'ink',ends[k-1],ends[k],s*.17)
  blush(g,x,y-s*.88,z,s*.67,s*.33)
 }else{
  look+=s*([0,0,-.29,0,.25,.11][face]||0)
  b(g,'navy',[x,y,z-s*.05],[s*1.41,s*1.69,s*.62])
  b(g,'white',[x,y,z],[s*1.3,s*1.6,s*.65])
  b(g,'ink',[x+look,y,z+s*.58],[s*.8,s*1.09,s*.44])
  b(g,'white',[x+look-s*.16,y+s*.38,z+s*1.001],[s*.255,s*.255,s*.17])
  b(g,'aqua',[x+look+s*.19,y-s*.54,z+s*.961],[s*.14,s*.14,s*.089])
 }
 for(const m of g.children.slice(index))m.userData.detail=true
}
function face(g,y,z,spread=.15,s=.045,mouth='smile'){
 eye(g,-spread,y,z,s);eye(g,spread,y,z,s)
 if(mouth==='smile')smile(g,y-.13,z+.012)
 if(mouth==='light')smile(g,y-.111,z+.012,.055,.010,Math.PI,'cream')
 if(mouth==='small')smile(g,y-.108,z+.012,.050,.011)
 if(mouth==='o')smile(g,y-.12,z+.015,.032,.014,Math.PI*2)
 if(mouth==='beak')co(g,'gold',[0,y-.12,z+.06],[.07,.16,.055],[Math.PI/2,0,0])
 for(const sign of [-1,1])blush(g,sign*(spread+.075),y-.09,z)
}
function feet(g,y=.1,x=.19,col='navy',stocking=null){
 for(const j of [-1,1]){
  const a=j*x,l=.08+j*.025
  b(g,col,[a,y,l],[.13,.10,.21])
  b(g,'cream',[a,y-.061,l],[.127,.047,.21])
  b(g,'navy',[a,y-.083,l],[.121,.034,.203])
  for(let k=0;k<2;k++)q(g,'cream',[a,y+.087-k*.009,l+.071+k*.044],[.106,.012,.022])
  if(stocking){
   // Join each heel to the hip, leaving the contact patch, toe and laces
   // untouched. Plant stems fork considerably lower than an animal's legs.
   const root=stocking==='stem'
   rod(g,root?'teal':stocking,[a,y+.024,l-.06],root?[0,.226,0]:[a*.74,.354,0],root?.038:.059)
  }
 }
}
function buttons(g,y,z,n=3,c='gold'){for(let i=0;i<n;i++)b(g,c,[0,y-i*.12,skin(g,0,y-i*.12,z)+.004],[.025,.025,.018]);}
function scarf(g,y,r=.28,col='coral'){ring(g,col,[0,y,0],r,.055,[Math.PI/2,0,0]);q(g,col,[.19,y-.16,.25],[.12,.30,.035],[0,0,-.18]);q(g,'cream',[.21,y-.28,.269],[.105,.025,.012],[0,0,-.18]);}
function sailor(g,y,w=.27){cy(g,'white',[0,y,0],[w,.10,w*.8]);q(g,'navy',[0,y-.04,.19],[w*1.7,.04,.05]);q(g,'gold',[0,y+.01,.212],[.07,.06,.026]);}
function bell(g,p,s=.25,col='gold'){
 const [x,y,z]=p
 const rim=y-s*.6
 rod(g,col,[x,y+s*.39,z],[x,y+s*1.08,z],s*.152)
 co(g,col,[x,y,z],[s,s*1.25,s])
 ring(g,'cream',[x,rim,z],s*.972,s*.122,[Math.PI/2,0,0])
 b(g,'navy',[x,rim-s*.055,z],[s*.23,s*.23,s*.23])
}
// Two short leather braces let a musician lift both hands without leaving
// the instrument suspended from a mallet or the top edge of a single key.
function braces(g,hip,tray,c='brown'){
 for(const side of [-1,1]){
  const a=new T.Vector3(hip[0]*side,hip[1],hip[2]),z=new T.Vector3(tray[0]*side,tray[1],tray[2])
  const direction=z.clone().sub(a)
  const band=q(g,c,a.clone().lerp(z,.5).toArray(),[.043,direction.length(),.018])
  band.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize())
 }
}
function drum(g,p,s=.25){const[x,y,z]=p;cy(g,'coral',[x,y,z],[s,s*.85,s]);cy(g,'cream',[x,y+s*.44,z],[s*1.03,.025,s*1.03]);ring(g,'gold',[x,y-s*.4,z],s,.02,[Math.PI/2,0,0]);for(let i=0;i<6;i++){const a=i*Math.PI/3;rod(g,'gold',[x+Math.sin(a)*s,y-s*.34,z+Math.cos(a)*s],[x+Math.sin(a+.3)*s,y+s*.34,z+Math.cos(a+.3)*s],.012);}}
function accordion(g,p,w=.60){const[x,y,z]=p;q(g,'navy',[x,y,z],[w*.67,.28,.22]);for(let i=0;i<7;i++)q(g,i%2?'gold':'berry',[x-w*.27+i*w*.09,y,z+.025],[.025,.26,.27]);q(g,'cream',[x-w*.45,y,z+.03],[w*.24,.34,.30]);q(g,'teal',[x+w*.45,y,z+.03],[w*.24,.34,.30]);for(let i=0;i<4;i++){q(g,'navy',[x-w*.46,y-.10+i*.065,z+.19],[w*.20,.012,.02]);b(g,'gold',[x+w*.45,y-.08+i*.06,z+.185],[.016,.016,.012]);}}
function flute(g,a,z){rod(g,'gold',a,z,.032);for(let i=1;i<6;i++){const t=i/7;b(g,'ink',[a[0]*(1-t)+z[0]*t,a[1]*(1-t)+z[1]*t,a[2]*(1-t)+z[2]*t+.03],[.014,.014,.012]);}}
function finish(g){g.updateMatrixWorld(true);const bx=new T.Box3().setFromObject(g),size=bx.getSize(new T.Vector3()),mid=bx.getCenter(new T.Vector3()),s=1.6/size.y;g.scale.setScalar(s);g.position.set(-mid.x*s,-bx.min.y*s,-mid.z*s);g.updateMatrixWorld(true);return g;}
function make(fn){const g=new T.Group();g.userData.mood=fn.mood||0;fn(g);return finish(g);}

export const residents = [
 {id:'r_01',name:'潮笛うさぎ',category:'住人',make:()=>make(g=>{g.userData.mood=2;
  feet(g);q(g,'indigo',[0,.51,0],[.47,.63,.33]);q(g,'cream',[0,.65,.18],[.24,.26,.035]);buttons(g,.53,.172,3);b(g,'cream',[0,1.02,0],[.33,.30,.26]);b(g,'cream',[-.17,1.43,-.02],[.09,.33,.08],[0,0,-.14]);b(g,'pink',[-.17,1.45,.052],[.038,.23,.018],[0,0,-.14]);b(g,'cream',[.19,1.34,-.02],[.11,.25,.08],[0,0,-.39]);b(g,'pink',[.20,1.36,.052],[.044,.17,.018],[0,0,-.39]);face(g,1.05,.25,.13,.042,'small');b(g,'coral',[0,.97,.264],[.037,.025,.02]);rod(g,'indigo',[-.22,.72,0],[-.43,.87,.08],.075);rod(g,'indigo',[.22,.72,0],[.40,1.02,.08],.075);b(g,'cream',[-.44,.88,.09],[.075,.065,.065]);b(g,'cream',[.40,1.03,.09],[.065,.065,.065]);rod(g,'navy',[.39,1.02,.09],[.59,1.47,.10],.014);b(g,'gold',[.59,1.47,.10],[.026,.026,.026]);q(g,'coral',[0,.81,.22],[.20,.06,.05]);co(g,'coral',[-.09,.81,.22],[.08,.13,.04],[0,0,Math.PI/2]);co(g,'coral',[.09,.81,.22],[.08,.13,.04],[0,0,-Math.PI/2]);
 })},
 {id:'r_02',name:'帆便ペリコ',category:'住人',make:()=>make(g=>{g.userData.mood=4;
  feet(g,.08,.17,'orange');b(g,'white',[0,.54,0],[.33,.43,.27]);b(g,'teal',[-.28,.61,-.01],[.12,.30,.19],[0,0,-.2]);b(g,'teal',[.28,.61,-.01],[.12,.30,.19],[0,0,.2]);b(g,'white',[0,1.06,.01],[.26,.30,.23]);b(g,'gold',[0,.92,.33],[.18,.12,.36]);q(g,'orange',[0,.99,.36],[.37,.045,.61]);eye(g,-.13,1.12,.20,.043);eye(g,.13,1.12,.20,.043);sailor(g,1.34,.25);rod(g,'brown',[-.24,.88,.23],[.23,.38,.25],.028);q(g,'coral',[.27,.45,.26],[.28,.24,.15],[0,0,-.15]);q(g,'cream',[.27,.49,.345],[.16,.10,.02],[0,0,-.15]);q(g,'navy',[.27,.49,.355],[.08,.012,.008],[0,0,-.15]);
 })},
 {id:'r_03',name:'蛇腹ねこ',category:'住人',make:()=>make(g=>{g.userData.mood=0;
  feet(g,.09,.19,'berry','orange');q(g,'orange',[0,.48,0],[.47,.56,.30]);b(g,'orange',[0,.98,0],[.32,.28,.24]);co(g,'orange',[-.22,1.23,0],[.14,.31,.12],[0,0,.20]);co(g,'orange',[.22,1.23,0],[.14,.31,.12],[0,0,-.20]);co(g,'pink',[-.22,1.23,.08],[.075,.19,.035],[0,0,.20]);co(g,'pink',[.22,1.23,.08],[.075,.19,.035],[0,0,-.20]);face(g,1.02,.235,.13,.044);b(g,'cream',[-.07,.91,.24],[.08,.055,.032]);b(g,'cream',[.07,.91,.24],[.08,.055,.032]);gem(g,'berry',[0,.947,.264],[.035,.025,.034]);for(const x of[-1,1]){rod(g,'navy',[x*.106,.922,.24],[x*.35,.98,.25],.009);rod(g,'navy',[x*.105,.90,.24],[x*.35,.88,.25],.009);}for(const j of [-1,1])rod(g,'orange',[j*.215,.615,.055],[j*.4,.55,.244],.065);accordion(g,[0,.54,.29],.64);b(g,'orange',[-.40,.55,.23],[.08,.11,.08]);b(g,'orange',[.40,.55,.23],[.08,.11,.08]);rod(g,'orange',[.17,.282,-.10],[.33,.18,-.16],.057);b(g,'cream',[.33,.4,-.38],[.057,.064,.057]);ring(g,'orange',[.33,.40,-.16],.22,.055,[0,Math.PI/2,0],Math.PI*1.5);q(g,'teal',[0,1.27,0],[.36,.06,.26]);co(g,'teal',[.06,1.37,0],[.19,.23,.18],[0,0,-.25]);
 })},
 {id:'r_04',name:'蓄音やどかり',category:'住人',make:()=>make(g=>{g.userData.mood=2;
  for(const x of[-1,1])for(let i=0;i<3;i++){rod(g,'coral',[x*.23,.30,-.13+i*.15],[x*(.49+i*.025),.10,-.13+i*.15],.044);b(g,'orange',[x*(.49+i*.025),.06,-.13+i*.15],[.09,.055,.07]);}b(g,'coral',[0,.35,.18],[.35,.22,.27]);b(g,'teal',[0,.68,-.10],[.40,.46,.35]);ring(g,'gold',[0,.72,.23],.27,.055);ring(g,'cream',[0,.72,.25],.15,.038);b(g,'gold',[0,.72,.26],[.05,.05,.025]);for(const x of[-1,1]){rod(g,'coral',[x*.15,.49,.29],[x*.20,.799,.34],.035);b(g,'coral',[x*.20,.79,.322],[.081,.089,.049]);eye(g,x*.20,.79,.36,.06);rod(g,'coral',[x*.30,.37,.27],[x*.47,.51,.36],.05);b(g,'orange',[x*.50,.56,.36],[.13,.12,.075]);co(g,'cream',[x*.50,.69,.36],[.07,.19,.06],[0,0,x*.35]);}ring(g,'navy',[0,.36,.44],.065,.014,[0,0,Math.PI],Math.PI);rod(g,'gold',[.09,.98,-.10],[.28,1.17,-.10],.07);co(g,'gold',[.30,1.25,-.10],[.23,.32,.23],[0,0,Math.PI-.48]);ring(g,'cream',[.37,1.39,-.10],.23,.025).rotation.set(Math.PI/2,0,-.48,'ZYX');
 })},
 {id:'r_05',name:'ラッパいか',category:'住人',make:()=>make(g=>{g.userData.mood=1;
  for(let i=0;i<5;i++){const x=(i-2)*.12;rod(g,'aqua',[x*.79,.527,0],[x*1.55,.12,.08],.046);b(g,'teal',[x*1.55,.09,.10],[.07,.06,.10]);}b(g,'aqua',[0,.74,0],[.29,.39,.25]);co(g,'coral',[0,1.20,-.03],[.33,.55,.12]);co(g,'aqua',[-.32,.88,0],[.19,.40,.07],[0,0,.8]);co(g,'aqua',[.32,.88,0],[.19,.40,.07],[0,0,-.8]);face(g,.87,.235,.12,.047,'o');rod(g,'aqua',[-.23,.65,.10],[-.37,.62,.35],.055);rod(g,'aqua',[.23,.65,.10],[.26,.60,.36],.055);rod(g,'gold',[-.32,.65,.38],[.40,.65,.38],.045);co(g,'gold',[.48,.65,.38],[.15,.30,.15],[0,0,Math.PI/2]);ring(g,'cream',[.63,.65,.38],.15,.018,[0,Math.PI/2,0]);for(let i=0;i<3;i++){rod(g,'gold',[-.12+i*.10,.66,.38],[-.12+i*.10,.76,.38],.018);b(g,'cream',[-.12+i*.10,.77,.38],[.035,.018,.035]);}
 })},
 {id:'r_06',name:'鈴針ハリモ',category:'住人',make:()=>make(g=>{g.userData.mood=0;
  feet(g,.09,.19,'navy');b(g,'berry',[0,.57,-.07],[.43,.51,.32]);for(let i=0;i<9;i++){const a=(i/8)*Math.PI;co(g,i%2?'gold':'coral',[Math.cos(a)*.39,.65+Math.sin(a)*.38,-.08],[.10,.32,.10],[0,0,a-Math.PI/2]);}b(g,'cream',[0,.64,.18],[.30,.33,.21]);face(g,.74,.37,.12,.045);b(g,'navy',[0,.63,.41],[.055,.042,.035]);rod(g,'berry',[-.27,.50,.13],[-.43,.69,.22],.075);rod(g,'berry',[.27,.50,.13],[.44,.70,.22],.075);rod(g,'gold',[-.47,.82,.23],[.48,.82,.23],.024);for(let i=0;i<4;i++){rod(g,'navy',[-.30+i*.20,.82,.23],[-.30+i*.20,.68-(i%2)*.04,.23],.011);bell(g,[-.30+i*.20,.61-(i%2)*.04,.23],.075);}q(g,'teal',[0,.37,.304],[.17,.11,.045],[.56,0,0]);
 })},
 {id:'r_07',name:'波雲くじら',category:'住人',make:()=>make(g=>{g.userData.mood=3;
  feet(g,.08,.20,'navy','indigo');b(g,'indigo',[0,.55,0],[.59,.39,.33]);b(g,'cream',[0,.43,.25],[.44,.21,.12]);b(g,'indigo',[-.49,.43,0],[.24,.09,.15],[0,0,.30]);b(g,'indigo',[.49,.43,0],[.24,.09,.15],[0,0,-.30]);face(g,.65,.30,.22,.05);rod(g,'indigo',[0,.61,-.25],[0,.83,-.60],.10);b(g,'aqua',[-.15,.87,-.63],[.23,.07,.12],[0,0,-.35]);b(g,'aqua',[.15,.87,-.63],[.23,.07,.12],[0,0,.35]);sailor(g,.95,.28);for(let i=-1;i<=1;i++){rod(g,'aqua',[0,.966,0],[i*.11,i?1.16:1.24,0],.035);b(g,'aqua',[i*.129,i?1.19:1.29,0],[.06,.13,.06],[0,0,-i*.44])};q(g,'coral',[.37,.67,.25],[.12,.14,.035],[0,0,-.2]);q(g,'gold',[.37,.67,.267],[.07,.05,.01]);
 })},
 {id:'r_08',name:'太鼓ぽんた',category:'住人',make:()=>make(g=>{g.userData.mood=4;
  feet(g,.09,.22,'brown','brown');b(g,'brown',[0,.59,0],[.36,.44,.28]);b(g,'cream',[0,.54,.22],[.28,.30,.12]);b(g,'brown',[0,1.03,0],[.33,.29,.26]);b(g,'brown',[-.25,1.25,0],[.11,.12,.075]);b(g,'brown',[.25,1.25,0],[.11,.12,.075]);b(g,'cream',[-.25,1.25,.05],[.06,.07,.025]);b(g,'cream',[.25,1.25,.05],[.06,.07,.025]);b(g,'navy',[-.14,1.04,.23],[.12,.095,.04],[0,0,-.15]);b(g,'navy',[.14,1.04,.23],[.12,.095,.04],[0,0,.15]);face(g,1.06,.27,.13,.035);b(g,'navy',[0,.98,.27],[.055,.035,.034]);braces(g,[.18,.758,.138],[.201,.603,.31],'coral');drum(g,[0,.55,.42],.28);rod(g,'brown',[-.29,.78,.06],[-.42,.89,.31],.07);rod(g,'brown',[.29,.78,.06],[.42,.89,.31],.07);rod(g,'cream',[-.43,.89,.31],[-.17,.67,.44],.025);rod(g,'cream',[.43,.89,.31],[.20,.69,.44],.025);q(g,'coral',[0,1.21,.21],[.56,.055,.035]);q(g,'coral',[-.30,1.17,.10],[.12,.24,.04],[0,0,-.45]);
 })},
 {id:'r_09',name:'夕凪きつね',category:'住人',make:()=>make(g=>{g.userData.mood=0;
  feet(g,.09,.17);co(g,'teal',[0,.54,0],[.30,.77,.24]);b(g,'orange',[0,1.04,0],[.28,.27,.23]);co(g,'orange',[-.18,1.29,0],[.12,.38,.09],[0,0,.15]);co(g,'orange',[.18,1.29,0],[.12,.38,.09],[0,0,-.15]);co(g,'cream',[-.18,1.31,.065],[.06,.23,.025],[0,0,.15]);co(g,'cream',[.18,1.31,.065],[.06,.23,.025],[0,0,-.15]);b(g,'cream',[-.10,.97,.20],[.15,.09,.07],[0,0,-.3]);b(g,'cream',[.10,.97,.20],[.15,.09,.07],[0,0,.3]);eye(g,-.12,1.09,.21,.036);eye(g,.12,1.09,.21,.036);gem(g,'navy',[0,.99,.262],[.045,.03,.042]);scarf(g,.84,.24,'berry');b(g,'orange',[.34,.43,-.12],[.20,.37,.18],[0,0,-.7]);b(g,'cream',[.53,.65,-.12],[.13,.18,.15],[0,0,-.7]);rod(g,'orange',[-.24,.73,0],[-.33,.821,.333],.055);rod(g,'orange',[.24,.73,0],[.28,.821,.333],.055);flute(g,[-.40,.83,.34],[.43,.83,.34]);
 })},
 {id:'r_10',name:'蓮拍かえる',category:'住人',make:()=>make(g=>{g.userData.mood=2;
  b(g,'green',[-.30,.14,.05],[.22,.13,.27]);b(g,'green',[.30,.14,.05],[.22,.13,.27]);b(g,'green',[0,.55,0],[.36,.42,.27]);b(g,'lemon',[0,.51,.22],[.25,.28,.09]);b(g,'green',[0,.94,0],[.40,.25,.25]);b(g,'green',[-.25,1.12,.04],[.16,.17,.15]);b(g,'green',[.25,1.12,.04],[.16,.17,.15]);eye(g,-.25,1.14,.17,.075);eye(g,.25,1.14,.17,.075);smile(g,.91,.245,.146,.016);blush(g,-.29,.94,.23,.058,.03);blush(g,.29,.94,.23,.058,.03);cy(g,'teal',[0,1.25,-.02],[.29,.035,.25]);co(g,'pink',[.05,1.35,-.02],[.10,.19,.10]);rod(g,'green',[-.29,.68,.08],[-.458,.55,.305],.06);rod(g,'green',[.29,.68,.08],[.458,.55,.305],.06);cy(g,'gold',[-.47,.55,.31],[.18,.035,.18],[Math.PI/2,0,.3]);cy(g,'gold',[.47,.55,.31],[.18,.035,.18],[Math.PI/2,0,-.3]);b(g,'navy',[-.47,.55,.35],[.045,.045,.035]);b(g,'navy',[.47,.55,.35],[.045,.045,.035]);
 })},
 {id:'r_11',name:'珊瑚ウパ',category:'住人',make:()=>make(g=>{g.userData.mood=3;
  feet(g,.09,.18,'coral','pink');b(g,'pink',[0,.57,0],[.29,.42,.24]);b(g,'cream',[0,.52,.20],[.19,.26,.06]);b(g,'pink',[0,1.02,0],[.38,.25,.25]);for(const side of[-1,1])for(let i=0;i<3;i++){const y=.89+i*.14;rod(g,'coral',[side*.31,y,.02],[side*(.52+(.04*(i%2))),y+(i-1)*.10,.01],.047);b(g,'berry',[side*(.52+(.04*(i%2))),y+(i-1)*.10,.01],[.065,.07,.05]);}face(g,1.06,.24,.16,.044);rod(g,'pink',[-.24,.70,.03],[-.38,.63,.24],.055);rod(g,'pink',[.24,.70,.03],[.38,.63,.24],.055);rod(g,'navy',[-.38,.64,.25],[-.46,.95,.30],.023);rod(g,'navy',[.38,.64,.25],[.48,.96,.30],.023);b(g,'lemon',[-.46,.95,.30],[.08,.08,.08]);b(g,'aqua',[.48,.96,.30],[.08,.08,.08]);braces(g,[.147,.599,.145],[.197,.378,.233],'berry');q(g,'teal',[0,.35,.30],[.49,.13,.21]);for(let i=0;i<5;i++)q(g,['coral','orange','gold','aqua','indigo'][i],[-.20+i*.10,.43,.30],[.083,.025,.22]);b(g,'pink',[0,.30,-.28],[.12,.16,.28],[.8,0,0]);
 })},
 {id:'r_12',name:'星見ふくろう',category:'住人',make:()=>make(g=>{g.userData.mood=1;
  feet(g,.07,.16,'gold','indigo');b(g,'indigo',[0,.65,0],[.37,.52,.29]);b(g,'cream',[0,.57,.22],[.25,.34,.10]);b(g,'indigo',[0,1.04,0],[.36,.30,.26]);co(g,'indigo',[-.27,1.26,0],[.12,.27,.10],[0,0,.28]);co(g,'indigo',[.27,1.26,0],[.12,.27,.10],[0,0,-.28]);b(g,'cream',[-.15,1.05,.22],[.17,.19,.06]);b(g,'cream',[.15,1.05,.22],[.17,.19,.06]);eye(g,-.15,1.07,.28,.065);eye(g,.15,1.07,.28,.065);co(g,'gold',[0,.98,.30],[.065,.14,.05],[Math.PI/2,0,0]);ring(g,'gold',[.15,1.07,.337],.102,.018);rod(g,'gold',[.243,1.039,.337],[.33,.68,.29],.012);b(g,'teal',[-.31,.64,0],[.13,.30,.20],[0,0,-.20]);b(g,'teal',[.31,.64,0],[.13,.30,.20],[0,0,.20]);rod(g,'teal',[.34,.64,.09],[.37,.678,.29],.055);cy(g,'gold',[.37,.68,.31],[.09,.35,.09],[0,0,-.65]);ring(g,'navy',[.47,.82,.31],.09,.02,[0,0,-.65]);for(let i=0;i<3;i++)gem(g,'gold',[(i-1)*.12,.61-i*.09,[.307,.321,.296][i]],[.027,.041,.019]);
 })},
 {id:'r_13',name:'弦花ひまわり',category:'住人',make:()=>make(g=>{g.userData.mood=2;
  feet(g,.07,.15,'teal','stem');rod(g,'teal',[0,.17,0],[0,1.02,0],.065);b(g,'green',[-.17,.42,0],[.23,.08,.09],[0,0,-.50]);b(g,'green',[.17,.63,0],[.23,.08,.09],[0,0,.50]);for(let i=0;i<11;i++){const a=i*Math.PI*2/11;b(g,i%2?'gold':'lemon',[Math.sin(a)*.34,1.10+Math.cos(a)*.34,0],[.095,.20,.055],[0,0,-a]);}b(g,'brown',[0,1.10,.025],[.27,.27,.12]);face(g,1.15,.145,.11,.034);b(g,'green',[-.28,.78,.07],[.13,.055,.07],[0,0,-.6]);b(g,'green',[.28,.76,.07],[.13,.055,.07],[0,0,.6]);rod(g,'green',[-.24,.758,.067],[-.26,.79,.286],.036);rod(g,'green',[.24,.758,.067],[.03,.818,.23],.048);b(g,'orange',[0,.54,.24],[.14,.20,.07]);b(g,'orange',[0,.70,.24],[.11,.12,.07]);q(g,'brown',[0,.83,.25],[.045,.29,.05]);q(g,'cream',[0,.65,.306],[.055,.025,.036]);for(let i=0;i<3;i++)rod(g,'cream',[-.012+i*.012,.42,.315],[-.012+i*.012,.96,.285],.003);rod(g,'brown',[-.30,.80,.29],[.32,.57,.31],.012);rod(g,'cream',[-.30,.81,.30],[.32,.58,.32],.004);
 })},
 {id:'r_14',name:'砂音サボ',category:'住人',make:()=>make(g=>{g.userData.mood=4;
  feet(g,.07,.16,'brown');cy(g,'orange',[0,.26,0],[.27,.32,.24]);ring(g,'cream',[0,.42,0],.28,.035,[Math.PI/2,0,0]);b(g,'green',[0,.79,0],[.25,.49,.21]);rod(g,'green',[-.18,.65,0],[-.40,.65,0],.10);rod(g,'green',[-.40,.65,0],[-.40,.94,0],.10);rod(g,'green',[.18,.79,0],[.40,.79,0],.10);rod(g,'green',[.40,.79,0],[.40,1.09,0],.10);face(g,.94,.205,.095,.038);for(let i=0;i<3;i++){rod(g,'cream',[-.20,.62+i*.18,.05],[-.28,.66+i*.18,.06],.010);rod(g,'cream',[.20,.62+i*.18,.05],[.28,.66+i*.18,.06],.010);}q(g,'berry',[0,.58,.20],[.46,.21,.045]);q(g,'lemon',[0,.59,.221],[.46,.045,.01]);b(g,'coral',[-.40,1.06,0],[.11,.14,.11]);b(g,'gold',[.40,1.21,0],[.11,.14,.11]);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;b(g,'pink',[Math.cos(a)*.09,1.29+Math.sin(a)*.08,0],[.07,.07,.04]);}b(g,'gold',[0,1.29,.04],[.045,.045,.03]);
 })},
 {id:'r_15',name:'鐘傘きのこ',category:'住人',make:()=>make(g=>{g.userData.mood=0;
  feet(g,.08,.14,'berry','cream');cy(g,'cream',[0,.55,0],[.19,.73,.17]);b(g,'cream',[0,.84,0],[.25,.22,.20]);b(g,'coral',[0,1.09,0],[.53,.29,.37]);cy(g,'cream',[0,.98,0],[.50,.05,.35]);for(const p of[[-.29,1.22,.22],[.05,1.34,.10],[.31,1.20,.22],[-.12,1.14,.34]])b(g,'cream',p,[.074,.032,.048]);face(g,.83,.20,.10,.038,'small');rod(g,'cream',[-.17,.60,0],[-.39,.55,.15],.045);rod(g,'cream',[.17,.60,0],[.39,.68,.15],.045);bell(g,[-.39,.44,.15],.13);bell(g,[.39,.55,.15],.13);q(g,'teal',[0,.48,.18],[.32,.09,.035]);q(g,'gold',[0,.48,.205],[.05,.06,.018]);
 })},
 {id:'r_16',name:'根音だいこん',category:'住人',make:()=>make(g=>{g.userData.mood=3;
  b(g,'cream',[0,.58,0],[.30,.47,.24]);co(g,'cream',[0,.19,0],[.17,.37,.15],[0,0,Math.PI]);rod(g,'cream',[-.17,.31,0],[-.27,.09,.05],.05);rod(g,'cream',[.17,.31,0],[.27,.09,.05],.05);b(g,'teal',[-.28,.06,.09],[.12,.06,.15]);b(g,'teal',[.28,.06,.09],[.12,.06,.15]);for(let i=0;i<5;i++)b(g,i%2?'green':'teal',[(i-2)*.095,1.13+(.13-Math.abs(i-2)*.045),0],[.065,.30,.065],[0,0,(2-i)*.27]);face(g,.78,.225,.12,.039);for(const y of[.40,.48,.56])rod(g,'gold',[-.18,y,skin(g,-.18,y,.20)],[-.11,y-.015,skin(g,-.11,y-.015,.23)],.009);rod(g,'cream',[-.24,.66,.02],[-.40,.57,.22],.045);rod(g,'cream',[.24,.66,.02],[.393,.706,.277],.045);q(g,'navy',[.33,.48,.28],[.13,.54,.09],[0,0,-.28]);for(let i=0;i<5;i++)q(g,i%2?'white':'gold',[.28+i*.025,.30+i*.085,.331],[.14,.025,.031],[0,0,-.28]);rod(g,'brown',[.30,.28,.33],[.57,1.15,.23],.025);b(g,'brown',[.56,1.16,.23],[.055,.09,.04]);
 })},
 {id:'r_17',name:'雲鈴そらこ',category:'住人',make:()=>make(g=>{g.userData.mood=4;
  feet(g,.08,.16,'gold');rod(g,'navy',[-.15,.16,0],[-.15,.39,0],.038);rod(g,'navy',[.15,.16,0],[.15,.39,0],.038);b(g,'white',[0,.70,0],[.39,.35,.27]);b(g,'white',[-.30,.72,0],[.23,.24,.23]);b(g,'white',[.31,.74,0],[.24,.23,.23]);b(g,'white',[-.14,.97,0],[.24,.25,.23]);b(g,'white',[.13,1.06,0],[.25,.27,.24]);face(g,.83,.27,.16,.048);ring(g,'gold',[0,1.334,0],.16,.026,[Math.PI/2,0,0]);rod(g,'aqua',[-.47,.70,0],[-.59,.55,.10],.045);rod(g,'aqua',[.47,.70,0],[.59,.76,.10],.045);bell(g,[-.59,.42,.10],.14);rod(g,'navy',[.59,.77,.10],[.64,1.05,.10],.018);gem(g,'lemon',[.64,1.08,.10],[.09,.13,.045]);q(g,'coral',[0,.49,.214],[.25,.08,.04],[.40,0,0]);for(const x of[-.20,0,.20]){rod(g,'gold',[x,.43,.05],[x,.28,.05],.012);gem(g,'aqua',[x,.25,.05],[.035,.07,.035]);}
 })},
 {id:'r_18',name:'歌茶ポット',category:'住人',make:()=>make(g=>{g.userData.mood=0;
  feet(g,.08,.17,'navy');b(g,'teal',[0,.58,0],[.37,.41,.28]);cy(g,'gold',[0,.94,0],[.25,.06,.22]);b(g,'teal',[0,.99,0],[.25,.10,.22]);b(g,'coral',[0,1.10,0],[.07,.07,.07]);ring(g,'gold',[-.40,.62,0],.25,.065,[0,0,0]);rod(g,'teal',[.30,.61,0],[.53,.82,0],.10);co(g,'teal',[.58,.93,0],[.13,.28,.12],[0,0,Math.PI-.30]);ring(g,'cream',[.62,1.06,0],.13,.021).rotation.set(Math.PI/2,0,-.30,'ZYX');face(g,.71,.27,.14,.05,'o');q(g,'coral',[0,.39,.28],[.21,.07,.04]);co(g,'coral',[-.10,.39,.28],[.07,.13,.04],[0,0,Math.PI/2]);co(g,'coral',[.10,.39,.28],[.07,.13,.04],[0,0,-Math.PI/2]);rod(g,'navy',[-.14,.30,.04],[-.14,.17,.04],.025);rod(g,'navy',[.14,.30,.04],[.14,.17,.04],.025);rod(g,'gold',[-.297,.45,.12],[-.49,.48,.29],.035);q(g,'cream',[-.51,.58,.30],[.20,.23,.03],[0,0,-.18]);q(g,'navy',[-.51,.61,.315],[.13,.014,.008],[0,0,-.18]);q(g,'navy',[-.50,.55,.315],[.13,.014,.008],[0,0,-.18]);
 })},
 {id:'r_19',name:'灯りほたる',category:'住人',make:()=>make(g=>{g.userData.mood=2;
  feet(g,.07,.15,'navy','navy');b(g,'navy',[0,.67,0],[.24,.45,.20]);b(g,'gold',[0,.55,.07],[.22,.29,.20]);for(let i=0;i<3;i++)ring(g,'orange',[0,.43+i*.11,.07],.20,.018,[Math.PI/2,0,0]);b(g,'navy',[0,1.03,0],[.24,.23,.21]);face(g,1.07,.20,.10,.040,'light');for(const x of[-1,1]){rod(g,'navy',[x*.105,1.205,0],[x*.21,1.40,0],.018);b(g,'gold',[x*.21,1.41,0],[.055,.055,.055]);b(g,'aqua',[x*.29,.78,-.10],[.18,.35,.055],[0,0,x*-.45]);rod(g,'navy',[x*.20,.85,.08],[x*.39,.73,.22],.04);rod(g,'cream',[x*.39,.75,.24],[x*.28,.59,.42],.018);b(g,'coral',[x*.28,.59,.42],[.04,.04,.04]);}braces(g,[.138,.652,.144],[.151,.453,.252],'gold');drum(g,[0,.42,.36],.20);q(g,'cream',[0,.846,.158],[.22,.055,.05]);
 })},
 {id:'r_20',name:'文鳥しおり',category:'住人',make:()=>make(g=>{g.userData.mood=4;
  feet(g,.07,.16,'gold','indigo');q(g,'indigo',[0,.63,0],[.52,.85,.30]);q(g,'cream',[.02,.63,.175],[.43,.74,.055]);q(g,'coral',[-.25,.63,.02],[.075,.85,.36]);for(let i=0;i<6;i++)q(g,'gold',[.02,.32+i*.11,.202],[.34,.009,.008]);b(g,'white',[0,1.14,.02],[.30,.25,.23]);face(g,1.17,.24,.12,.040,'beak');co(g,'white',[-.29,.86,.01],[.19,.48,.055],[0,0,.8]);co(g,'white',[.29,.86,.01],[.19,.48,.055],[0,0,-.8]);q(g,'teal',[.10,.82,.222],[.10,.52,.025]);co(g,'teal',[.10,.53,.222],[.068,.12,.015],[0,0,Math.PI]);q(g,'gold',[0,1.37,.02],[.38,.045,.25]);q(g,'navy',[0,1.41,.02],[.29,.045,.20]);b(g,'coral',[.04,1.46,.02],[.055,.05,.05]);
 })},
 {id:'r_21',name:'盤巻かたつむり',category:'住人',make:()=>make(g=>{g.userData.mood=1;
  b(g,'mint',[0,.16,.05],[.55,.15,.35]);b(g,'mint',[0,.51,.15],[.24,.42,.22]);b(g,'teal',[0,.63,-.17],[.46,.45,.23]);cy(g,'navy',[0,.65,.08],[.39,.06,.39],[Math.PI/2,0,0]);ring(g,'indigo',[0,.65,.12],.31,.012);ring(g,'indigo',[0,.65,.13],.24,.012);ring(g,'indigo',[0,.65,.14],.17,.012);cy(g,'coral',[0,.65,.15],[.10,.03,.10],[Math.PI/2,0,0]);b(g,'gold',[0,.65,.18],[.027,.027,.018]);for(const x of[-1,1]){rod(g,'mint',[x*.11,.78,.21],[x*.20,1.13,.22],.035);b(g,'mint',[x*.20,1.15,.22],[.095,.10,.075]);eye(g,x*.20,1.16,.29,.052);}smile(g,.77,.365,.06,.013);rod(g,'gold',[.34,.51,.19],[.26,.81,.20],.024);rod(g,'gold',[.26,.81,.20],[.12,.82,.20],.024);q(g,'cream',[.10,.81,.21],[.10,.055,.045]);sailor(g,.94,.16);
 })},
 {id:'r_22',name:'海月リリベル',category:'住人',make:()=>make(g=>{g.userData.mood=2;
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7,x=Math.sin(a)*.24,z=Math.cos(a)*.16;rod(g,i%2?'aqua':'indigo',[x,.79,z],[x*1.25,.31,z],.034);rod(g,i%2?'aqua':'indigo',[x*1.25,.31,z],[x*1.55,.09,z+.08],.034);b(g,'gold',[x*1.55,.07,z+.08],[.06,.06,.065]);}b(g,'aqua',[0,1.03,0],[.48,.31,.34]);cy(g,'teal',[0,.87,0],[.46,.065,.32]);for(let i=0;i<10;i++){const a=i*Math.PI*2/10;b(g,'aqua',[Math.sin(a)*.42,.84,Math.cos(a)*.28],[.09,.09,.085]);}face(g,1.06,.32,.18,.050);b(g,'berry',[.18,1.28,-.05],[.15,.065,.12],[0,0,-.3]);co(g,'berry',[.22,1.37,-.05],[.10,.18,.10],[0,0,-.3]);rod(g,'gold',[-.18,.812,.18],[-.33,.62,.25],.02);bell(g,[-.33,.53,.25],.105);rod(g,'gold',[.18,.812,.18],[.33,.62,.25],.02);bell(g,[.33,.53,.25],.105);
 })},
 {id:'r_23',name:'鍵盤たこ丸',category:'住人',make:()=>make(g=>{g.userData.mood=1;
  for(let i=0;i<8;i++){const a=i*Math.PI*2/8,x=Math.sin(a),z=Math.cos(a);rod(g,'coral',[x*.178,.468,z*.135],[x*.47,.12,z*.32],.08);b(g,'coral',[x*.51,.10,z*.36],[.13,.085,.12]);if(z>-.2)b(g,'cream',[x*.49,.13,z*.36+.07],[.035,.023,.018]);}b(g,'coral',[0,.78,0],[.35,.45,.29]);face(g,.91,.275,.14,.049,'o');braces(g,[.185,.685,.167],[.25,.434,.307],'indigo');q(g,'navy',[0,.42,.41],[.75,.17,.28]);for(let i=0;i<9;i++){q(g,'cream',[-.32+i*.08,.52,.45],[.071,.035,.24]);if(i%3!==0)q(g,'navy',[-.29+i*.08,.55,.39],[.035,.03,.13]);}for(const x of[-1,1]){rod(g,'coral',[x*.27,.65,.08],[x*.43,.58,.37],.055);b(g,'coral',[x*.42,.57,.41],[.10,.06,.10]);}cy(g,'navy',[0,1.21,0],[.32,.05,.25]);co(g,'navy',[.04,1.31,0],[.23,.23,.21],[0,0,-.15]);q(g,'gold',[.04,1.24,.20],[.12,.05,.025]);
 })},
 {id:'r_24',name:'木琴らっこ',category:'住人',make:()=>make(g=>{g.userData.mood=0;
  feet(g,.08,.21,'brown','brown');b(g,'brown',[0,.60,0],[.34,.46,.26]);b(g,'cream',[0,.57,.20],[.23,.31,.10]);b(g,'brown',[0,1.04,0],[.31,.28,.25]);b(g,'brown',[-.25,1.21,0],[.09,.095,.07]);b(g,'brown',[.25,1.21,0],[.09,.095,.07]);face(g,1.08,.235,.13,.042);b(g,'cream',[-.07,.97,.24],[.09,.065,.05]);b(g,'cream',[.07,.97,.24],[.09,.065,.05]);b(g,'navy',[0,1.005,.29],[.04,.026,.02]);b(g,'brown',[.28,.31,-.186],[.11,.27,.14],[0,0,-.6]);scarf(g,.83,.25,'aqua');braces(g,[.197,.719,.137],[.212,.404,.268],'teal');q(g,'navy',[0,.41,.34],[.68,.09,.24]);for(let i=0;i<6;i++){q(g,['coral','orange','gold','lemon','aqua','teal'][i],[-.27+i*.108,.47,.35],[.09,.035,.31-i*.022]);b(g,'navy',[-.27+i*.108,.495,.28],[.012,.008,.012]);}for(const x of[-1,1]){rod(g,'brown',[x*.27,.74,.02],[x*.39,.68,.24],.06);rod(g,'cream',[x*.39,.68,.25],[x*.21,.57,.41],.018);b(g,'coral',[x*.21,.57,.41],[.048,.048,.048]);}
 })},
 {id:'r_25',name:'灯台ペンギン',category:'住人',make:()=>make(g=>{g.userData.mood=2;
  feet(g,.07,.17,'orange','navy');b(g,'navy',[0,.61,0],[.34,.48,.27]);b(g,'cream',[0,.60,.22],[.25,.36,.10]);b(g,'navy',[0,1.05,0],[.28,.27,.24]);b(g,'cream',[-.12,1.07,.21],[.13,.17,.055]);b(g,'cream',[.12,1.07,.21],[.13,.17,.055]);eye(g,-.12,1.09,.26,.042);eye(g,.12,1.09,.26,.042);co(g,'gold',[0,.99,.30],[.075,.15,.06],[Math.PI/2,0,0]);b(g,'navy',[-.32,.66,0],[.11,.29,.13],[0,0,-.35]);b(g,'navy',[.32,.66,0],[.11,.29,.13],[0,0,.35]);cy(g,'white',[0,1.32,0],[.20,.18,.17]);cy(g,'coral',[0,1.43,0],[.20,.06,.17]);cy(g,'gold',[0,1.53,0],[.15,.13,.13]);for(const x of[-.10,.10])rod(g,'navy',[x,1.46,.10],[x,1.60,.10],.012);co(g,'coral',[0,1.65,0],[.24,.16,.21]);b(g,'gold',[0,1.75,0],[.035,.045,.035]);q(g,'coral',[0,.85,.27],[.29,.06,.04]);q(g,'coral',[.11,.76,.28],[.08,.19,.035],[0,0,-.15]);
 })},
 {id:'r_26',name:'潮歌あざらし',category:'住人',make:()=>make(g=>{g.userData.mood=1;
  b(g,'aqua',[0,.33,0],[.43,.30,.31]);b(g,'aqua',[0,.73,.02],[.35,.42,.29]);b(g,'aqua',[-.35,.18,.03],[.22,.08,.20],[0,0,-.15]);b(g,'aqua',[.35,.18,.03],[.22,.08,.20],[0,0,.15]);face(g,.88,.28,.16,.048);b(g,'cream',[-.08,.77,.29],[.11,.08,.055]);b(g,'cream',[.08,.77,.29],[.11,.08,.055]);b(g,'navy',[0,.81,.35],[.044,.03,.025]);for(const x of[-1,1])for(let i=0;i<2;i++)rod(g,'navy',[x*.13,.76+i*.04,.32],[x*.30,.74+i*.07,.32],.007);accordion(g,[0,.45,.31],.62);b(g,'aqua',[-.38,.47,.27],[.10,.13,.10]);b(g,'aqua',[.38,.47,.27],[.10,.13,.10]);ring(g,'berry',[0,1.12,0],.25,.045,[Math.PI/2,0,0]);b(g,'berry',[.04,1.17,-.03],[.25,.08,.22]);q(g,'gold',[.12,1.12,.22],[.08,.04,.02]);
 })},
 {id:'r_27',name:'巻角えび助',category:'住人',make:()=>make(g=>{g.userData.mood=0;
  feet(g,.06,.16,'berry','coral');b(g,'coral',[0,.52,-.04],[.25,.41,.24],[.15,0,0]);b(g,'coral',[0,.95,.06],[.29,.25,.24]);co(g,'orange',[0,.93,.30],[.10,.34,.07],[Math.PI/2,0,0]);for(let i=0;i<4;i++)ring(g,'orange',[0,.33+i*.13,-.04],.235-i*.014,.020,[Math.PI/2,0,0]);eye(g,-.14,1.07,.25,.055);eye(g,.14,1.07,.25,.055);for(const x of[-1,1]){rod(g,'gold',[x*.13,1.15,.05],[x*.29,1.38,.03],.015);rod(g,'gold',[x*.29,1.38,.03],[x*.44,1.32,.03],.015);}b(g,'coral',[0,.25,-.30],[.15,.16,.20],[.7,0,0]);co(g,'orange',[-.12,.29,-.48],[.16,.30,.07],[.6,0,-.6]);co(g,'orange',[.12,.29,-.48],[.16,.30,.07],[.6,0,.6]);ring(g,'gold',[0,.59,.39],.20,.045);ring(g,'gold',[0,.59,.39],.11,.025);rod(g,'gold',[-.085,.673,.39],[-.145,.747,.39],.023);rod(g,'gold',[.18,.51,.39],[.40,.64,.39],.045);co(g,'gold',[.44,.74,.39],[.15,.27,.15],[0,0,Math.PI-.30]);for(const x of[-1,1])rod(g,'coral',[x*.18,.708,.052],[x*.211,.588,.392],.046);
 })},
 {id:'r_28',name:'凧羽ひゅう',category:'住人',make:()=>make(g=>{g.userData.mood=3;
  // A tall faceted kite with a woven cross spar and weighted ribbon legs.
  gem(g,'lemon',[0,.94,0],[.44,.59,.12]);gem(g,'coral',[-.20,.95,.065],[.21,.27,.065]);gem(g,'aqua',[.20,.95,.065],[.21,.27,.065]);rod(g,'cream',[0,.39,.115],[0,1.49,.115],.020);rod(g,'cream',[-.42,.94,.115],[.42,.94,.115],.020);eye(g,-.13,1.05,.14,.045);eye(g,.13,1.05,.14,.045);smile(g,.90,.15,.065,.013);rod(g,'navy',[-.07,.43,0],[-.17,.10,.05],.016);rod(g,'navy',[.07,.43,0],[.20,.07,.06],.016);feet(g,.07,.20,'indigo');for(const x of[-1,1]){q(g,'berry',[x*.13,.28,.06],[.17,.08,.035],[0,0,x*.35]);rod(g,'navy',[x*.34,.93,.05],[x*.55,.74,.10],.02);b(g,'cream',[x*.56,.73,.10],[.06,.06,.05]);}rod(g,'navy',[0,.478,-.009],[.28,.20,-.15],.012);rod(g,'navy',[.28,.20,-.15],[.40,.33,-.18],.012);q(g,'coral',[.35,.29,-.18],[.17,.07,.04],[0,0,.65]);co(g,'teal',[0,1.57,0],[.12,.20,.075]);
 })},
 {id:'r_29',name:'月時計ころん',category:'住人',make:()=>make(g=>{g.userData.mood=4;
  feet(g,.08,.18,'indigo');rod(g,'gold',[-.17,.141,0],[-.17,.44,0],.035);rod(g,'gold',[.17,.141,0],[.17,.44,0],.035);cy(g,'gold',[0,.79,0],[.45,.23,.45],[Math.PI/2,0,0]);cy(g,'cream',[0,.79,.132],[.39,.06,.39],[Math.PI/2,0,0]);ring(g,'indigo',[0,.79,.17],.39,.022);for(let i=0;i<12;i++){const a=i*Math.PI/6;q(g,'gold',[Math.sin(a)*.34,.79+Math.cos(a)*.34,.17],[.023,.06,.013],[0,0,-a]);}eye(g,-.13,.89,.18,.042);eye(g,.13,.89,.18,.042);smile(g,.68,.18,.065,.012);rod(g,'navy',[0,.79,.172],[.02,1.04,.172],.013);rod(g,'coral',[0,.79,.183],[.20,.75,.183],.017);b(g,'gold',[0,.79,.196],[.035,.035,.024]);cy(g,'gold',[0,1.28,0],[.075,.12,.075]);ring(g,'indigo',[0,1.43,0],.10,.025);for(const x of[-1,1]){rod(g,'gold',[x*.43,.78,0],[x*.59,.62,.07],.033);b(g,'indigo',[x*.61,.60,.08],[.07,.07,.07]);}gem(g,'lemon',[.32,1.21,-.02],[.11,.13,.045],[0,0,-.25]);
 })},
 {id:'r_30',name:'風鯉こよみ',category:'住人',make:()=>make(g=>{g.userData.mood=0;
  feet(g,.08,.17,'teal','cream');b(g,'cream',[0,.62,0],[.27,.43,.22]);b(g,'coral',[0,1.02,0],[.34,.28,.25]);b(g,'cream',[0,1.04,.16],[.27,.20,.14]);eye(g,-.14,1.10,.27,.05);eye(g,.14,1.10,.27,.05);ring(g,'gold',[0,.97,.30],.065,.022);co(g,'coral',[-.32,1.01,-.01],[.16,.32,.055],[0,0,.80]);co(g,'coral',[.32,1.01,-.01],[.16,.32,.055],[0,0,-.80]);for(let row=0;row<3;row++)for(const x of[-1,1])b(g,row%2?'aqua':'gold',[x*.14,.44+row*.14,.195],[.075,.05,.025]);q(g,'indigo',[0,.30,.03],[.43,.12,.32]);for(const x of[-1,1]){rod(g,'cream',[x*.23,.75,.02],[x*.41,.78,.18],.05);rod(g,'gold',[x*.42,.78,.18],[x*.46,1.09,.18],.018);for(let i=0;i<5;i++)rod(g,i%2?'coral':'lemon',[x*.46,.87,.18],[x*(.28+i*.09),1.18-Math.abs(i-2)*.025,.18],.023);}rod(g,'teal',[0,.773,-.136],[0,.789,-.265],.075);co(g,'teal',[0,.68,-.37],[.26,.46,.08],[.8,0,Math.PI]);rod(g,'gold',[-.07,1.25,0],[-.12,1.42,0],.016);rod(g,'gold',[.07,1.25,0],[.12,1.42,0],.016);b(g,'lemon',[-.12,1.43,0],[.045,.045,.045]);b(g,'lemon',[.12,1.43,0],[.045,.045,.045]);
 })}
];
