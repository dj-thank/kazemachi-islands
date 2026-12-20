import {moveControl} from './control-mounts.mjs'
import {localTrain} from './transit.mjs'
import {commuterPosition} from './places.mjs'
import * as T from 'three'
import {architecture,tau,pi,cos,sin,C,group,box,ball,cyl,place,rod,hues} from './structures.mjs'
import {air,pierGeometry} from './air.mjs'
import {district} from './district.mjs'
import {markets} from './markets.mjs'
import {residents} from './residents.mjs'
let seed=778
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const extra=[{name:'空を渡る音の粒',id:'seeds',category:'空と航路',make:()=>{
 let g=group();seed=183
 for(let i=0;i<1600;i++){
 let a=rand()*tau,r=23+rand()*16,y=10*sin(3*a)+cos(a*5)*2+rand()**3*7,s=.047+rand()**3*.19
 if(sin(a)<.72&&!(cos(a)>.61&&sin(a)<.01))box(g,hues[i%8],cos(a)*r,y,sin(a)*r,s,s*1.7,s,rand()*3,rand()*pi)
 }
 return g
}}]
export const catalog=[...architecture,...air,...district,...markets,...residents,...extra]
export const views=[
 ['全景',[12,20,77],[0,6,-7],40,'街の中心で回る風車を目印に、空の島々を巡る。'],
 ['風車塔',[14,13,23],[0,14,-11],48,'八枚の羽根の奥には、街全体で鳴らすオルガン。'],
 ['港の市',[-28.06,.66,12.21],[-29.93,-.48,5.49],62,'旅の本と鉢植え、果実のソーダ、楽器の修理屋へ。'],
 ['合奏広場',[22.7,4.2,14.22],[25,2.68,7.74],57,'楽器を選んで鳴らす。重ねると一人でも合奏できる。'],
 ['静かな桟橋',[36,6.35,-10.9],[33,5.8,-18],58,'木陰のテーブルから、航路を渡る小さな翼を探す。'],
 ['出発台',[.13,-.95,37.1],[0,4,-5],62,'門をくぐると正面に風車。先へ進むには W キー。'],
 ['島の下',[36,-20,42],[0,0,-8],50,'空を見上げ、浮島の裏側の灯りと色の帯をたどる。'],
 ['暮らしの道具',[-33.43,-.07,10.31],[-34.59,-.99,7.88],45,'机や荷物は、図鑑でひとつずつ取り出して観察できる。']
,['展示通り',[-47,5.13,-7],[-47,3.17,-17],52,'家と車、家具や装いを一緒に見られる展示通り。'],
 ['仕事と会話',[11,8.27,-31.61],[12,5.93,-43.5],56,'机を囲む会話の島、向こうには仕事の街がある。'],
 ['乗り場',[-17.89,1.38,4.77],[-13.44,-.42,11.15],59,'荷物を積む島の桟橋。ベンチの先に郵便局。'],
 ['雲の上',[-33,36,-31],[0,8,-9],57,'屋根と裏通りを空から眺める。']
]
// collapse static components to a single colored indexed mesh, retaining a reusable asset boundary
const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:0})
export function pack(spec){
 let root=spec.make();root.updateMatrixWorld(true)
 let pos=[],nor=[],col=[],idx=[],v=new T.Vector3(),n=new T.Matrix3()
 root.traverse(m=>{
 if(!m.isMesh)return
 let geo=m.geometry,a=geo.attributes.position,b=geo.attributes.normal,first=pos.length/3
 if(!b){geo.computeVertexNormals();b=geo.attributes.normal}
 n.getNormalMatrix(m.matrixWorld)
 if(Array.isArray(m.material)||!m.material?.color)throw Error(spec.id+' material')
 let color=m.material.color.toArray().map(w=>Math.round(w*65535))
 for(let i=0;i<a.count;i++){
 v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);pos.push(v.x,v.y,v.z)
 v.fromBufferAttribute(b,i).applyNormalMatrix(n);if(v.lengthSq()<.01)v.set(0,1,0);nor.push(v.x,v.y,v.z);col.push(...color)
 }
 let index=geo.index?.array,rev=m.matrixWorld.determinant()<0
 for(let i=0;i<(index?.length||a.count);i+=3){
 let x=first+(index?index[i]:i),y=first+(index?index[i+1]:i+1),z=first+(index?index[i+2]:i+2)
 if(x==y||y==z||z==x)continue
 if((pos[3*x]==pos[3*y]&&pos[3*x+1]==pos[3*y+1]&&pos[3*x+2]==pos[3*y+2])||(pos[3*z]==pos[3*y]&&pos[3*z+1]==pos[3*y+1]&&pos[3*z+2]==pos[3*y+2])||(pos[3*z]==pos[3*x]&&pos[3*z+1]==pos[3*x+1]&&pos[3*z+2]==pos[3*x+2]))continue
 idx.push(x,rev?z:y,rev?y:z)
 }
 })
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 geo.setAttribute('color',new T.Uint16BufferAttribute(col,3,true));geo.setIndex(idx)
 geo.computeBoundingBox();geo.computeBoundingSphere()
 let obj=new T.Mesh(geo,finish);obj.name=spec.id;obj.userData={id:spec.id,title:spec.name,category:spec.category}
 if(root.userData.eyes)obj.userData.eyes=root.userData.eyes.map(([x,y,z,r])=>[...new T.Vector3(x,y,z).applyMatrix4(root.matrixWorld).toArray(),r*root.scale.x]);return obj
}
export function library(){return Object.fromEntries(catalog.map(d=>[d.id,pack(d)]))}
export function solo(m){let b=m.geometry.boundingBox,v=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),r=m.geometry.boundingSphere.radius
 return ['単体',c.clone().addScaledVector((/^p_(track|disc|bowl|keys|foot|board)/.test(m.name)?new T.Vector3(.24,1,.65):new T.Vector3(.39,.25,1)).normalize(),r*3.67).toArray(),c.toArray(),35,'']}
export function town(lib){
 const root=group();const shade=pack({id:'ground',category:'描画補助',name:'接地影',make:()=>{let p=group();for(let j=0;j<3;j++)cyl(p,[0xdce5f3,0xcdd9ef,0xb7c6e0][j],0,j*.002,0,1-j*.245,1-j*.245,.002,18);return p}});root.name='Kazemachi';seed=167
 const add=(id,x,y,z,s=1,ry=0,anim='',rx=0,rz=0)=>{
 const m=place(root,lib[id].clone(),x,y,z,ry,rz,rx)
 if(Array.isArray(s))m.scale.set(...s);else m.scale.setScalar(s)
 if(anim)m.userData.motion=anim
 return m}
 const island=(x,y,z,r)=>add('atoll',x,y,z,[r,r*.76,r])
 const fitting=(name,x,y,z,ry,make)=>{
  const m=pack({id:name,category:'街と建築',name,make:()=>{const g=group();make(g);return g}})
  m.position.set(x,y,z);m.rotation.y=ry;root.add(m);return m
 }
 const citizen=(i,x,y,z,s=1,a=0)=>add(residents[i%residents.length].id,x,y,z,s,a,'hello')
 const shop=(i,...args)=>add(markets[i].id,...args)
 island(0,0,-12,15.68);add('crown',0,0,-12);add('organ',0,4.18,-12)
 add('rose',0,17.2,-6.82,1,0,'spin');add('ribbon',0,-6.42,-12,1,0,'ring',.045,.011)
 add('meridian',0,1,-12);add('seeds',0,4,-12,1,0,'drift')
 for(let d of [-1,1]){
 add('schooner',d*9,4.16,-17,1.04,d<0?pi+.49:-.49)
 add('spire',d*10.45,4.15,-11,.95)
 add('terrazzo',d*6.4,4.16,-4.7,.77,.23)
 add('cascade',d*5,-8,-9,1,d*.4)
 }
 add('prism',0,-11.9,-12,1.41,0,'bob');add('clock',0,4.14,-1.8,1.28)
 for(let i=0;i<22;i++){let a=i*tau/22+(i===0?.139:i===3?-.128:i===19?.128:0);citizen(i,13.6*sin(a),.032,-12+13.6*cos(a),.71,a+.38)}
 island(-29,-2,8,11.7)
 // Three shops face the square across the north side. The other two
 // frame the market, leaving a path from the landing and both bridges.
 const stalls=[-1.685,-.675,-.074,.527,2.674]
 for(const [i,a] of stalls.entries())shop(i,-29+9.285*sin(a),-1.98,8-9.285*cos(a),.834,-a)
 shop(14,-34.74,-1.98,7.92,.95);shop(13,-33.63,-1.97,6.29,.84,.3)
 shop(11,-25,-1.98,9.6);add('canopy',-25,-1.98,9.6)
 shop(12,-30.95,-1.98,5.4,.86);add('kiosk',-23,-1.98,11.46,.87,-.38)
 add('pennants',-29,-1.99,12.6,1.24);add('pointer',-35,-1.98,12)
 shop(15,-35.38,-1.176,8.017,.61,.19);shop(16,-34.22,-1.176,8.051,.69,-.17)
 shop(17,-22.32,-1.98,12.98,1.42,.28);shop(17,-21.43,-1.98,13.21,1.04,-.12)
 shop(18,-24.7,-1.06,9.64,.69,-.43);shop(19,-34.21,-1.98,8.724,.91,.46)
 shop(20,-33.88,-.105,6.29,.68,0);shop(21,-30.39,-1.978,6.16,1.1,.61);shop(22,-34.68,-1.972,8.83,.92,-.11)
 const marketSlip=add('slip',-16.43,-2,9.03,1,pi/2);shop(10,-21.18,-1.978,11.67,1,-.86)
 // The painted arrows on the market pier now continue back to the avenue.
 // Give both lights a whole footprint and keep cargo off the pedestrian line.
 island(-11.97,-2,9.03,2.69)
 add('buoy',-12.52,-1.99,6.98);add('buoy',-12.641,-1.99,11.14);citizen(19,-19.92,-1.97,6.57,.93,-.96)
 add('liner',-12.95,5.24,17.49,.92,-.033,'hello');shop(17,-10.492,-1.979,7.61,1.17)
 citizen(12,-34.58,-1.968,10.19,.94,1.44)
 for(let [i,x,z,a] of [[1,-31,7.89,.99],[22,-29.63,7.73,-.55],[7,-27.72,7.56,-.56],[12,-26,6.2,0],[18,-30,4.51,1],[11,-25.4,12,.7],[27,-22.83,7,-.5],[28,-33.1,11,1.31],[14,-30,14,-1.04],[26,-27.9,14,-.67]])citizen(i,x,-1.974,z,.98,a)
 island(25,1,8,10);add('stage',25,1.015,8,1.18)
 for(let i=0;i<5;i++){let a=(i-2)*.744;let x=25+3.9*sin(a),z=8-3.9*cos(a);shop(i+5,x,1.58,z,1,-a);citizen(i+4,x+1.17*cos(a),1.6,z+1.17*sin(a),.91,-a-.39).rotation.z=(i%3-1)*.104}
 add('pennants',25,1.01,1.56,1.2);add('spire',18.4,1,6,.72);add('spire',31.6,1,6,.72)
 for(let i=0;i<8;i++){let a=(i-3.5)*.377;citizen(i+8,25+6.77*sin(a),1.03,8+6.77*cos(a),.96,pi+a)}
 for(let i of [-1,1]){add('fanlight',25+i*6,1,11);shop(10,25+i*7.7,1.02,8,1,-i*1.57)}
 island(34,4,-19,8.2);add('palm',31,4,-21,1.47);add('palm',29,4,-19,1.08);add('palm',38,4,-20,1.4)
 shop(11,33,4,-19,1.15);shop(10,29.7,4,-16,1.07,.84);add('totem',36,4,-16)
 add('canopy',33,4,-19,1.12);citizen(26,34.8,4,-18.7,1,-.83);citizen(29,31,4,-17.3,1,.9);add('clock',36,4,-23)
 island(0,-3,31,6.72);add('gate',0,-2.998,29.88,1.09);add('pointer',3.9,-2.96,32,.87,-.51);add('kiosk',-3.64,-2.97,32.2,.84,.58);citizen(0,-1.68,-2.98,33.11,.88,.95);citizen(21,2.58,-2.98,33.91,.82,-.73)
 for(let d of [-1,1]){add('fanlight',d*3,-3,27.63);add('buoy',d*4.3,-3,34.7)}
 const junction=(m,mode)=>{
  const spec={id:'slip',category:'街と建築',name:'見晴らし台への分かれ道',make:()=>pierGeometry(group(),mode)}
  m.geometry=pack(spec).geometry;m.userData.branch=mode
 }
 island(-18.36,-2,7.05,3.234)
 junction(marketSlip,'market')
 // A level landing receives the diagonal approach. On a single incline
 // the two corners of its entrance used to differ by almost a full stair.
 const promenade=[[3.15,5.07,.041,-.452,'rise'],[5.07,8.87,-.452,-.452,'branch'],
  [8.87,11.37,-.452,-1,'drop'],[11.37,21.3,-1,-2.04,'quay'],[21.3,24.64,-2.04,-3.01]]
 for(const [z0,z1,y0,y1,opening] of promenade){
  const piece=add('slip',0,(y0+y1)/2,(z0+z1)/2,[1,1,Math.hypot(z1-z0,y1-y0)/10],0,'',Math.atan2(y0-y1,z1-z0))
  if(opening)junction(piece,opening)
 }
 function bridge(x,y,z,X,Y,Z,n){
 let a=Math.atan2(X-x,Z-z),l=Math.hypot(X-x,Z-z,Y-y)
 for(let j=0;j<n;j++){let t=(j+.5)/n;add('slip',x+t*(X-x),y+t*(Y-y),z+t*(Z-z),[.82,1,l/(10*n)],a,'',-Math.asin((Y-y)/l))}
 }
 // A bend and a short level threshold leave an open T junction. Their
 // centre heights match the middle section of the descending promenade.
 const crossing=-1.52+(16.335-14.14)*1.04/9.93
 island(-4.516,crossing,14.14,2.53)
 bridge(-10.636,-1.99,9.946,-5.721,crossing,13.314,1);junction(root.children.at(-1),'bend')
 bridge(-3.246,crossing,14.14,-.816,crossing,14.14,1);junction(root.children.at(-1),'threshold')
 bridge(28.25,1,-.56,32,4,-11.43,2);bridge(-12.92,0,-5.326,-20.3,-2,1.86,2)
 junction(root.children.at(-2),'head')
 bridge(11.6,0,-3.46,17.68,1,2.3,1);junction(root.children.at(-1),'head')
 add('liner',-25,15.8,-3,1.14,-.34,'float');add('tram',7.453,-5.71,9.76,1,.35,'train')
 for(let i=0;i<18;i++){
 let a=tau*i/18,r=48+rand()*36,x=r*sin(a),z=-17+r*cos(a),y=rand()*15-7,s=2+rand()*4.4
 if(z>26||Math.hypot(x+47,z+17)<19||Math.hypot(x-12,z+44)<18)continue
 const firstSky=root.children.length
 island(x,y,z,s).userData.outlying=true;add(i%3?'terrazzo':'spire',x,y,z,s*(i%3?.29:.17),a)
 if(i%2==0)add('cascade',x,y-.53*s,z,.47)
 for(const child of root.children.slice(firstSky))child.userData.legacySky=true
 }
 for(let i=0;i<17;i++){let a=rand()*tau,r=29+rand()*18
 add(i%3?'aerostat':'kite',sin(a)*r,rand()*17+4,cos(a)*r-13,rand()*1.17+.51,a,'bob')}
 for(let i=0;i<21;i++){let a=tau*i/21,r=17+rand()*10;add('glider',r*sin(a),rand()*8+3.4,r*cos(a)-11,rand()*.54+.22,a,'float',.33,-.19)}
 // A lookout over the lower line connects two real footpaths. The original
 // two neighbours keep their horizontal positions on the same new deck.
 island(-12.22,-1.12,.39,3.39)
 bridge(-14.21,-1.115,2.286,-16.395,-1.997,4.998,1);junction(root.children.at(-1),'foot')
 bridge(-10.511,-1.115,2.297,-.92,-.452,7.137,1)
 junction(root.children.at(-1),'cut')
 citizen(12,-13.273,-1.12,-.543,.74,.838)
 citizen(25,-10.701,-1.12,.877,.74,-.33)
 add('fanlight',-14.98,-1.12,.32,.715)
 // Keep the entire lantern and its orange fender in front of the
 // neighbouring atoll's 15.68 m lip, not just its anchor point.
 add('buoy',-12.58,-1.12,-1.815,.83)
 add('buoy',-11.106,-1.12,-.228,.83)
 citizen(0,24.52,1.59,8.36,1.08,.89).rotation.z=-.089;citizen(23,26.2,1.59,8.24,.98,-.91).rotation.x=.14
 island(-47,1,-17,10.8);add('house',-50,1,-20,1.23,.31);add('car',-46,1,-17.82,1,-.68);add('sofa',-43.3,1,-16.6,1,-.61)
 add('palm',-54,1,-19);add('fanlight',-41.8,1,-13.8);shop(3,-42.62,1,-21,1,-.53);add('pointer',-53,1,-14)
 for(let i=0;i<6;i++){
 const x=-51+i*1.48,id=['hat','shades','bow','jersey','locks','tail'][i]
 const h=1.038+.09*(i%2)
 fitting('装いの飾り台',x,1,-13.3,0,g=>{
  cyl(g,C.nav,0,.068,0,.49,.57,.14,14)
  cyl(g,C.teal,0,h*.5,0,.175,.283,h-.029,12)
  cyl(g,C.gold,0,h-.111,0,.63,.458,.135,16)
  cyl(g,C.white,0,h-.045,0,i===0?.781:.674,.673,.09,24)
 })
 add(id,x,1+h-lib[id].geometry.boundingBox.min.y-.003,-13.3)
 }
 citizen(17,-48,1,-15.8);citizen(29,-51.8,1,-15.57)
 island(12,3,-44,12);add('office',14,3,-48.63);add('office',6,3,-49,.73);add('panel',16.74,4.119,-42,1,-.46)
 fitting('共同案内板の脚',16.74,3,-42,-.46,g=>{
  for(const side of [-1,1]){
   cyl(g,C.nav,1.72*side,.61,0,.065,.106,1.233,9)
   cyl(g,C.white,1.72*side,.106,0,.184,.274,.212,9)
  }
  box(g,C.teal,0,1.092,0,4.51,.115,.247)
 })
 add('talk',10.43,3,-41.7);add('bubble',10.43,5.31,-41.7,.85,0,'hello');add('pulse',18.4,3,-40,.64)
 citizen(8,7.58,3,-40.28,.9,.57);citizen(21,13.47,3,-40,.99,-.66)
 // The residential lane and the office island used to be reachable by air
 // only. The outer promenade now closes the loop around the main street.
 bridge(-38.54,-1.99,3.21,-43.91,1,-7.33,2)
 island(-24.88,2.32,-36.57,4.83)
 bridge(-40.28,1,-24.73,-28.37,2.32,-33.88,2)
 bridge(-20.82,2.32,-37.656,.79,3,-41.776,3)
 bridge(19.59,3,-35.432,28.38,4,-24.23,2)
 add('fanlight',-25.87,2.32,-39.53,.84)
 shop(10,-24.55,2.32,-38.53,.92,.154)
 add('palm',-22.89,2.32,-34.27,.98)
 add('ray',29,15.9,-22.7,1.6,-.56,'float',.12,.31)
 for(let i=0;i<16;i++){let a=i*tau/16
 add('cube',19*sin(a),-1.05+2.37*sin(a*3.0),-12+19*cos(a),.76,a,'bob',.41,.44)
 add('stack',70*sin(a),-15.88+6.17*sin(a*3.0),-21+64*cos(a),1.29+.84*sin(i*3)**2)
 }
 add('rail',0,-6.78,-12);add('glider',-11,10.61,29,1.2,-.5,'float',.32,-.42)
 for(let m of [...root.children]){
 let {id,category}=m.userData,x=m.position.x,y=m.position.y,z=m.position.z
 if(!(category==='住人'||id.startsWith('m_')||['palm','house','sofa','car','spire','clock','totem','pointer','kiosk','office','gate'].includes(id)))continue
 let h=Math.min(...[[0,-12,15,0],[-12.22,.39,3.39,-1.12],[-29,8,11.7,-2],[25,8,10,1],[34,-19,8.2,4],[0,31,6.72,-3],[-11.97,9.03,2.69,-2],[-47,-17,10.8,1],[12,-44,12,3],[25,8,5.24,1.555],[0,-12,12,4.13]].filter(([a,b,r])=>Math.hypot(x-a,z-b)<r).map(t=>Math.abs(t[3]-y)))
 if(!(h<.19))continue
 let size=m.geometry.boundingBox.getSize(new T.Vector3()).multiply(m.scale)
 let shadow=place(root,shade.clone(),x+.071,y+.006,z-.076,m.rotation.y)
 shadow.scale.set(Math.min(size.x*.61,3.1),1,Math.min(size.z*.62+.06,2.8))
 }
 // Thin enamel inlay on the lookout, flush with the two approach ramps.
 // The motif gives a depth reference under the neighbours' feet even
 // against a white cloud. Keep the existing supporting atoll unchanged.
 fitting('見晴らし台の風配図',-12.22,-1.12,.39,0,g=>{
  cyl(g,0xadcedd,0,-.002,0,2.842,2.842,.008,80)
  cyl(g,0xd9eeef,0,-.001,0,2.798,2.798,.008,80)
  const surface=(color,x,z,w,d,a)=>box(g,color,x,0,z,w,.009,d,a)
  for(let i=0;i<32;i++){
   const a=tau*i/32+.104
   surface(i%8===0?0xe38b39:i%4?0x7cbfc5:0x258d9c,2.651*sin(a),2.651*cos(a),i%4?.047:.079,i%4?.109:.259,a)
   if(i%4)continue
   surface(0xb1d6dd,1.776*sin(a),1.776*cos(a),.018,1.32,a)
   const len=i%8?.344:.556
   for(const side of [-1,1]){
    const start=.929-len/2
    surface(side<0?0x8acad1:0xf1faf5,start*sin(a)+side*.05*cos(a),start*cos(a)-side*.05*sin(a),.067,len,a-side*.157)
   }
  }
  cyl(g,0x5bb6bd,0,-.001,0,.292,.292,.011,24)
  cyl(g,0xfffaf1,0,0,0,.231,.231,.012,24)
  cyl(g,0xffb240,0,0,0,.128,.128,.014,20)
 })
 root.updateMatrixWorld(true);return root
}
export function animate(root,t){
 root.children.forEach((m,i)=>{
 const a=m.userData.motion;if(!a)return
 if(m.userData.tag&&a==='bob'){moveControl(m,Math.sin(t*.81+i));return}
 if(a==='localTrain'){const [x,y,z,r,b]=localTrain(m,t);m.position.set(x,y,z);m.rotation.set(0,r,b,'YXZ');return}
 if(a==='commuter'){let [x,y,z,r]=commuterPosition(m,t);m.position.set(x,y,z);m.rotation.y=r;return}
 if(!m.origin)m.origin=m.position.clone()
 if(a==='spin'||a==='counter')m.rotation.z=t*tau/52*(a==='spin'?-1:1.8)
 if(a==='ring'||a==='drift')m.rotation.y=t*(a==='ring'?.029:-.042)
 if(a==='train')m.position.x=23*Math.sin(.33+.65*Math.sin(t*.17));if(a==='train'){let angle=.33+.65*Math.sin(t*.17);m.position.z=-12+23*Math.cos(angle);m.rotation.y=angle}
 let h=a==='hello'?.033:a==='float'?.59:a==='bob'?.31:0
 if(h&&m.name.startsWith('r_')){m.position.y=m.origin.y;return}
 if(h)m.position.y=m.origin.y+h*(Math.sin(t*(a==='hello'?2.21:.81)+i)+Number(a==='hello'))
 })
}
