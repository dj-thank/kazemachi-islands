import * as T from 'three';
import {makeTern} from './tern.mjs';
import {humanoidRig,motionClips} from './motion.mjs';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const PRESETS=Object.freeze([{id:'courier',ja:'風の郵便屋',en:'Wind courier',color:'#e8ae66'},{id:'cloud',ja:'雲の旅人',en:'Cloud wanderer',color:'#91cbd6'},{id:'star',ja:'星の案内人',en:'Star guide',color:'#b0a1ed'},{id:'fumi',ja:'郵便鳥フミ',en:'Fumi',color:'#18bbb3'},{id:'kohaku',ja:'コハク',en:'Kohaku',color:'#128286'}]);
export function cleanProfile(p={}){return {preset:PRESETS.some(x=>x.id===p.preset)?p.preset:'courier',color:/^#[0-9a-f]{6}$/i.test(p.color||'')?p.color:PRESETS.find(x=>x.id===p.preset)?.color||PRESETS[0].color};}
export function disposeObject(root){const geometries=new Set(),materials=new Set(),textures=new Set(),skeletons=new Set();root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.skeleton)skeletons.add(o.skeleton);for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});for(const s of skeletons)s.dispose();for(const t of textures){t.source?.data?.close?.();t.dispose();}for(const m of materials)m.dispose();for(const g of geometries)g.dispose();root.clear();}
// Collapse all the rigid pieces of a joint into one draw. The local costume,
// the network silhouette and the downloadable GLB use identical pivots.
// Rigid costume parts can be reused by visitors. Mark only the strips of
// jacket fabric, never hair, skin, brass fittings, the letter or the boots.
function joinParts(geos,swatch){
 const merged=mergeGeometries(geos,false)
 if(swatch){
  let offset=0
  const cloth=[]
  for(const g of geos){
   const stop=offset+g.attributes.color.array.length
   if(g.userData.dye)cloth.push(offset,stop)
   offset=stop
  }
  if(cloth.length)merged.userData.cloth=cloth
 }
 return merged
}
function ternShape(p,lightweight,swatch=false){
 const rig=makeTern({colour:parseInt(p.color.slice(1),16),light:lightweight,swatch})
 const batches=new Map(),sources=new Set(),materials=new Set()
 rig.scene.traverse(o=>{
  if(!o.isMesh)return
  sources.add(o.geometry);materials.add(o.material)
  if(!batches.has(o.parent))batches.set(o.parent,[])
  batches.get(o.parent).push(o)
 })
 const material=new T.MeshStandardMaterial({vertexColors:true,metalness:.12,roughness:.7})
 for(const [joint,pieces] of batches){
  const geos=pieces.map(o=>{
   o.updateMatrix()
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   g.deleteAttribute('uv')
   const n=g.attributes.position.count,c=new Float32Array(3*n)
   for(let i=0;i<n;i++)o.material.color.toArray(c,3*i)
   if(swatch&&o.material.userData.dye)g.userData.dye=true
   g.setAttribute('color',new T.BufferAttribute(c,3))
   g.applyMatrix4(o.matrix)
   o.removeFromParent()
   return g
  })
  joint.add(new T.Mesh(joinParts(geos,swatch),material))
  for(const g of geos)g.dispose()
 }
 for(const g of sources)g.dispose()
 for(const m of materials)m.dispose()
 return rig
}
function wearTern(p,rig){
 const actor=wrapImported(rig)
 actor.group.userData.wardrobePreset='fumi';actor.profile=p
 return actor
}
// Origin is at the soles, Y up, +Z forward; only callers own world position/yaw.
export function createPresetAvatar(profile={}, {lightweight=false}={}){
 const p=cleanProfile(profile)
 return p.preset==='fumi'?wearTern(p,ternShape(p,lightweight)):wear(p,shape(p,lightweight))
}
function shape(p,lightweight,swatch=false){
 const group=new T.Group(),body=new T.Group();group.add(body);group.userData.wardrobePreset=p.preset;
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.73,metalness:.12,side:T.DoubleSide});
 const colour=new T.Color(p.color),ink='#254957',cream='#fff0cf',skin='#f5d7b2',gold='#edc779',leather='#8f553e',hair=p.preset==='cloud'?'#d5e7e5':p.preset==='star'?'#354760':'#654633',accent=p.preset==='kohaku'?'#ef4d2a':p.preset==='courier'?'#c85645':p.preset==='cloud'?'#e7ac67':'#77c8ce';
 const cloth=swatch?new Set([colour]):null,batches=new Map()
 const shade=(c,f)=>{
  const result=new T.Color(c).multiplyScalar(f)
  if(cloth?.has(c))cloth.add(result)
  return result
 }
 function pivot(parent,x=0,y=0,z=0){const o=new T.Group();o.position.set(x,y,z);parent.add(o);batches.set(o,[]);return o;}
 batches.set(body,[]);
 function part(parent,geometry,c,x,y,z,sx=1,sy=1,sz=1,rotation=[0,0,0]){
  if(geometry.index){const old=geometry;geometry=geometry.toNonIndexed();old.dispose();}geometry.deleteAttribute('uv');
  if(cloth?.has(c))geometry.userData.dye=true
  const position=geometry.getAttribute('position'),values=new Float32Array(position.count*3),base=new T.Color(c);geometry.computeBoundingBox();const range=Math.max(.001,geometry.boundingBox.max.y-geometry.boundingBox.min.y);
  for(let i=0;i<position.count;i++){const light=.9+.16*(position.getY(i)-geometry.boundingBox.min.y)/range;values[i*3]=base.r*light;values[i*3+1]=base.g*light;values[i*3+2]=base.b*light;}geometry.setAttribute('color',new T.BufferAttribute(values,3));
  geometry.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...rotation)),new T.Vector3(sx,sy,sz)));batches.get(parent).push(geometry);
 }
 const compact=lightweight&&p.preset==='kohaku'
 const ball=(parent,c,x,y,z,sx,sy,sz,large=false)=>part(parent,new T.SphereGeometry(1,lightweight?(large?compact?9:10:compact?5:6):large?20:12,lightweight?(large?compact?5:6:compact?3:4):large?14:8),c,x,y,z,sx,sy,sz);
 const box=(parent,c,x,y,z,sx,sy,sz,rotation)=>part(parent,new T.BoxGeometry(1,1,1),c,x,y,z,sx,sy,sz,rotation);
 function rod(parent,c,a,b,r=.009){const start=new T.Vector3(...a),end=new T.Vector3(...b),d=end.clone().sub(start),mid=end.clone().add(start).multiplyScalar(.5),g=new T.CylinderGeometry(r,r,d.length(),lightweight?4:7,1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));part(parent,g,c,...mid);}
 function star(parent,c,x,y,z,r,rotation=0){const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=i%2?r*.43:r,px=Math.cos(a)*rr,py=Math.sin(a)*rr;i?s.lineTo(px,py):s.moveTo(px,py);}s.closePath();part(parent,new T.ShapeGeometry(s),c,x,y,z,1,1,1,[0,rotation,0]);}
 function ribbon(parent,c,points,width=.022){for(let i=1;i<points.length;i++)rod(parent,c,points[i-1],points[i],width);}
 // Tailored short jackets, collars and piping rather than an unbroken round body.
 ball(body,colour,0,.78,0,.265,.305,.185,true);
 box(body,shade(colour,.65),0,.515,0,.4,.055,.30);
 // The trouser yoke bridges the leg pivots and hem, including when waving or mid-stride.
 ball(body,ink,0,.465,0,.22,.109,.147);
 for(const side of [-1,1]){
  ball(body,ink,side*.115,.432,0,.087,.079,.083)
  ball(body,colour,side*.235,.937,0,.109,.084,.086)
 }
 box(body,cream,0,.89,.173,.12,.265,.025);
 for(const side of [-1,1]){
  box(body,shade(colour,.78),side*.117,.9,.175,.10,.22,.033,[0,0,side*-.27]);
  rod(body,gold,[side*.05,1.02,.205],[side*.17,.8,.201],.009);
  box(body,shade(colour,.72),side*.16,.65,.162,.115,.085,.035);
  rod(body,gold,[side*.21,.685,.187],[side*.11,.685,.187],.006);
 }
 for(const y of [.65,.73,.81])ball(body,gold,.015,y,.201,.012,.012,.01);
 const head=pivot(body,0,1.255,0),neck=pivot(body,0,1.025,0);
 ball(head,skin,0,0,0,.257,.251,.225,true);
 // A sculpted cap of hair covers the back of the head, with locks visible in profile.
 part(head,new T.SphereGeometry(1,lightweight?10:18,lightweight?5:10,0,Math.PI*2,0,Math.PI*.57),hair,0,.035,-.018,.266,.25,.225);
 part(head,new T.SphereGeometry(1,lightweight?8:16,lightweight?5:10,Math.PI,Math.PI,0,Math.PI*.86),hair,0,.012,-.018,.264,.247,.229);
 ball(head,hair,-.13,.15,.16,.10,.085,.085);ball(head,hair,-.035,.179,.167,.075,.061,.078);
 for(const side of [-1,1]){ball(head,skin,side*.25,-.015,0,.045,.065,.044);ball(head,hair,side*.222,.04,.054,.04,.115,.074);}
 for(const x of [-.1,.1]){
  ball(head,cream,x,.025,.209,.052,.063,.022);ball(head,ink,x,.021,.229,.031,.043,.012);ball(head,'#ffffff',x-.009,.038,.239,.009,.012,.005);
  ball(head,'#dd9587',x*1.55,-.068,.192,.038,.019,.009);
  rod(head,hair,[x-.026,.108,.206],[x+.023,.115,.208],.008);
 }
 ball(head,skin,0,-.03,.231,.027,.026,.026);
 ribbon(head,'#985e53',[[-.042,-.097,.213],[0,-.111,.224],[.042,-.097,.213]],.006);
 // The scarf knot and two articulated tails are readable from the chase camera.
 ball(neck,accent,0,0,0,.239,.055,.183);
 ball(neck,cream,.10,-.007,-.177,.055,.05,.034);
 const tails=[];for(const side of [-1,1]){const tail=pivot(body,side*.075,1.017,-.168);box(tail,accent,0,-.16,-.025,.105,.32,.028,[.20,0,side*.10]);box(tail,cream,0,-.268,-.047,.109,.025,.03,[.20,0,side*.10]);for(const tx of [-.032,0,.032])box(tail,gold,tx,-.317,-.057,.012,.05,.023);tails.push({tail,side});}
 // Soft boots, contrasting soles, cuff bands and mitten thumbs retain detail in low LOD.
 const limbs=[];for(const side of [-1,1]){
  const arm=pivot(body,side*.262,.96,0);ball(arm,colour,side*.039,-.14,0,.082,.19,.086);box(arm,gold,side*.06,-.284,.01,.125,.025,.13);ball(arm,cream,side*.063,-.326,.018,.067,.07,.061);ball(arm,skin,side*.029,-.31,.064,.027,.035,.026);
  const leg=pivot(body,side*.115,.43,0);box(leg,ink,0,-.15,0,.13,.29,.135);ball(leg,leather,0,-.35,.05,.102,.075,.15);box(leg,shade(leather,.6),0,-.408,.052,.195,.024,.27);box(leg,gold,0,-.30,.108,.105,.03,.02);rod(leg,cream,[-.035,-.337,.176],[.035,-.337,.176],.005);limbs.push({arm,leg,side});
 }
 if(p.preset==='courier'){
  // Station post cap, brass emblem and rear adjustment strap.
  ball(head,colour,0,.225,-.012,.285,.098,.246,true);box(head,shade(colour,.60),0,.19,0,.52,.038,.405);ball(head,shade(colour,.8),0,.176,.19,.276,.025,.13);
  box(head,gold,0,.233,.237,.096,.064,.016);star(head,cream,0,.232,.249,.025);
  box(head,leather,0,.183,-.25,.22,.027,.014);box(head,gold,.045,.183,-.26,.038,.036,.012);
  // The leather satchel sits prominently on the back, with ivory letter and stitched flap.
  rod(body,leather,[-.20,1.00,-.145],[.20,.59,-.19],.025);
  box(body,leather,.075,.72,-.213,.34,.29,.13);box(body,shade(leather,.77),.075,.81,-.285,.357,.13,.035);
  box(body,cream,.045,.72,-.289,.17,.112,.012,[0,0,-.12]);ribbon(body,accent,[[-.039,.772,-.301],[.043,.712,-.302],[.129,.753,-.301]],.005);
  box(body,gold,.185,.785,-.312,.045,.065,.016);box(body,leather,.185,.759,-.321,.018,.05,.01);
  for(const x of [-.075,.226])rod(body,gold,[x,.60,-.286],[x,.83,-.286],.005);
  // Airmail bars along the lower edge can also be seen from either side.
  for(let i=0;i<5;i++)box(body,i%2?cream:accent,-.055+i*.064,.587,-.251,.032,.025,.024,[0,0,-.28]);
 }else if(p.preset==='kohaku'){
  // A compact counterpart of the weather observer: twin brass eyepieces and
  // a compass pack remain recognisable even when all sixteen seats are taken.
  const navy='#174862',brown='#6b3622',copper='#d48131',brass='#ffcb60'
  const wheel=(parent,c,x,y,z,r,depth)=>part(parent,new T.CylinderGeometry(r,r,depth,lightweight?8:20),c,x,y,z,1,1,1,[Math.PI/2,0,0])
  ball(head,colour,0,.23,-.008,.299,.138,.249,true)
  ball(head,brown,0,.217,.004,.301,.067,.258,true)
  ball(head,copper,0,.164,.154,.282,.03,.151,true)
  ball(head,colour,0,.174,.15,.28,.03,.148,true)
  for(const side of [-1,1]){
   ball(head,copper,side*.257,.106,-.047,.054,.081,.066)
   ball(head,brown,side*.215,-.051,-.105,.073,.141,.097)
   const u=.119*side
   wheel(head,brown,u,.279,.218,.111,.076)
   wheel(head,brass,u,.279,.261,.101,.039)
   wheel(head,navy,u,.279,.287,.083,.022)
   wheel(head,'#12bbb7',u,.279,.303,.066,.016)
   ball(head,'#edfffb',u-.023,.303,.313,.019,.019,.009)
  }
  box(head,copper,0,.279,.225,.077,.031,.039)
  rod(head,brown,[.239,.215,-.003],[.373,.326,.009],.014)
  ball(head,accent,.347,.309,.009,.078,.043,.029)
  box(body,brown,0,.779,-.21,.4,.38,.163)
  box(body,copper,0,.928,-.303,.443,.095,.054)
  wheel(body,brass,0,.767,-.325,.157,.053)
  wheel(body,navy,0,.767,-.359,.128,.033)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   ball(body,cream,.106*Math.sin(a),.767+.106*Math.cos(a),-.385,.009,.009,.008)
  }
  rod(body,accent,[-.037,.687,-.393],[.036,.854,-.393],.016)
  ball(body,brass,0,.767,-.403,.027,.027,.016)
 }else if(p.preset==='cloud'){
  // A pilot's cloud bonnet, wind goggles and tiny brass weather vane.
  for(const x of [-.17,0,.17])ball(head,cream,x,.205,0,.142,.097,.20);
  box(head,shade(colour,.65),0,.155,.02,.50,.037,.41);
  for(const x of [-.095,.095]){ball(head,gold,x,.207,.213,.082,.064,.022);ball(head,'#6296a4',x,.207,.233,.058,.043,.012);}rod(head,leather,[-.18,.205,-.18],[.18,.205,-.18],.016);
  // Wing embroidery and wind spirals on a contrasting back panel.
  box(body,shade(colour,.64),0,.785,-.182,.37,.36,.035);
  for(const side of [-1,1]){ribbon(body,cream,[[0,.86,-.21],[side*.08,.92,-.213],[side*.155,.88,-.207],[side*.11,.80,-.214],[side*.035,.78,-.214]],.011);rod(body,gold,[side*.04,.79,-.22],[side*.13,.85,-.221],.006);}
  ball(body,gold,0,.855,-.23,.032,.04,.018);
  box(body,cream,0,.621,-.212,.24,.025,.014);
  // Small side rolls and copper clasps give the explorer an asymmetric silhouette.
  ball(body,accent,-.25,.72,-.06,.075,.18,.085);box(body,gold,-.29,.75,-.10,.03,.075,.08);
 }else{
  // Midnight beret with gold orbital seam and a genuine five-point star brooch.
  ball(head,colour,-.035,.219,-.01,.292,.105,.249,true);box(head,shade(colour,.62),0,.16,0,.49,.03,.40);
  rod(head,gold,[-.20,.23,-.195],[.14,.28,-.193],.009);star(head,gold,.13,.225,.234,.062);
  ball(head,gold,-.09,.312,-.035,.025,.025,.025);
  // Back: framed celestial chart with a connected constellation and falling stars.
  box(body,shade(colour,.52),0,.77,-.182,.37,.38,.035);
  for(const x of [-.189,.189])rod(body,gold,[x,.59,-.21],[x,.95,-.21],.007);
  for(const y of [.59,.95])rod(body,gold,[-.189,y,-.21],[.189,y,-.21],.007);
  const constellation=[[-.13,.84,-.213],[-.055,.88,-.214],[.025,.77,-.215],[.12,.81,-.214],[.07,.68,-.215]];ribbon(body,'#9cd6dc',constellation,.005);for(const pos of constellation)star(body,gold,...pos,.024,Math.PI);
  for(const side of [-1,1]){star(body,gold,side*.21,.65,-.15,.028,Math.PI);box(body,shade(colour,.66),side*.15,.60,-.15,.13,.18,.05,[0,0,side*.15]);}
  star(body,gold,-.145,.95,.192,.038);
 }
 // One vertex-colour mesh per joint: details cost vertices, not one draw call each.
 for(const [parent,geometries]of batches){if(!geometries.length)continue;const merged=joinParts(geometries,swatch);for(const g of geometries)g.dispose();const mesh=new T.Mesh(merged,material);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);}batches.clear();
 group.updateMatrixWorld(true);const initialBounds=new T.Box3().setFromObject(group),modelScale=1.65/(initialBounds.max.y-initialBounds.min.y);body.scale.setScalar(modelScale);
 return {group,body,head,limbs,tails,material,modelScale}
}
function wear(p,{group,body,head,limbs,tails,material,modelScale}){
 let time=0,blend=0;const groundBoxes=limbs.map(({leg})=>{leg.updateMatrixWorld(true);const mesh=leg.children[0];mesh.geometry.computeBoundingBox();return mesh.geometry.boundingBox.clone();}),footPoint=new T.Vector3();
 function plantedHeight(){let min=Infinity;for(let i=0;i<limbs.length;i++){const leg=limbs[i].leg,b=groundBoxes[i];for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){footPoint.set(x,y,z).applyEuler(leg.rotation).add(leg.position).applyEuler(body.rotation);min=Math.min(min,footPoint.y);}}return -min*modelScale;}
 return {group,profile:p,rewind(t=0){time=t;blend=0},update(dt,{mode='idle',speed=1,emote=null}={}){
  dt=Math.min(Math.max(Number.isFinite(dt)?dt:0,0),.1);time+=dt;speed=T.MathUtils.clamp(Number.isFinite(speed)?speed:0,0,1);const walking=mode==='walk'&&speed>.01,flying=mode==='fly',dancing=emote==='dance',rate=walking?6+speed*4:dancing?7:2,phase=time*rate,stride=walking?.48*speed:dancing?.24:0;blend+=(Number(flying)-blend)*Math.min(1,dt*7);
  body.rotation.x=-blend*.28;body.rotation.z=dancing?Math.sin(phase)*.065:0;body.rotation.y=dancing?Math.sin(phase*.5)*.11:0;
  head.rotation.y=walking?Math.sin(phase*.5)*.025:Math.sin(time*.75)*.045;head.rotation.z=dancing?Math.sin(phase+.6)*.045:0;head.rotation.x=flying?.07:Math.sin(time*1.8)*.012;
  for(const {arm,leg,side}of limbs){leg.rotation.x=Math.sin(phase)*stride*side+blend*.25;leg.rotation.z=dancing?side*.10:0;arm.rotation.x=-Math.sin(phase)*stride*side*.82-blend*.15;arm.rotation.z=side*(.10+blend*1.18);if(emote==='wave'&&side===1){arm.rotation.z=2.27+Math.sin(time*9)*.185;arm.rotation.x=.32;}else if(dancing){arm.rotation.z=side*(.6+Math.sin(phase*.5)*.35);arm.rotation.x=Math.cos(phase)*.25;}}
  for(const {tail,side}of tails){tail.rotation.x=-.12-blend*.85-(walking?.23:0)+Math.sin(time*5+side)*.10;tail.rotation.z=side*.10+Math.sin(time*3+side)*.07;}
  body.position.y=plantedHeight()+blend*(.20+Math.sin(time*3)*.035);
 },dispose(){disposeObject(group);material.dispose();}};
}
// Pick support points once on import. At most eighteen skin evaluations
// per frame then suffice for both soles, without rescanning a detailed model.
function shoeContact(root,motion,feet){
 if(feet.length!==2)return null
 const inverse=new T.Matrix4(),p=new T.Vector3(),sides=new Map()
 feet.forEach((foot,i)=>foot.traverse(b=>sides.set(b,i)))
 const low=Array.from({length:2},()=>Array.from({length:9},(_,i)=>({
  min:Infinity,dx:i===0?0:.38*Math.cos(Math.PI*i/4),dz:i===0?0:.38*Math.sin(Math.PI*i/4)
 })))
 root.updateMatrixWorld(true)
 motion.traverse(mesh=>{
  if(!mesh.isSkinnedMesh||!mesh.skeleton)return
  const {skinIndex:idx,skinWeight:w}=mesh.geometry.attributes
  if(!idx||!w)return
  const map=mesh.skeleton.bones.map(b=>sides.get(b))
  if(!map.some(i=>i!=null))return
  for(let i=0;i<idx.count;i++){
   let side,high=.14
   for(let j=0;j<4;j++){
    const k=map[idx.getComponent(i,j)],weight=w.getComponent(i,j)
    if(k!=null&&weight>high){side=k;high=weight}
   }
   if(side==null)continue
   mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld)
   if(p.y>.18||Math.abs(p.x)>.68||Math.abs(p.z)>.68)continue
   for(const s of low[side]){
    const d=p.y+p.x*s.dx+p.z*s.dz
    if(d<s.min){s.min=d;s.mesh=mesh;s.i=i}
   }
  }
 })
 if(low.some(points=>!points[0].mesh))return null
 const samples=[]
 for(const s of low.flat())if(s.mesh&&!samples.some(o=>o.mesh===s.mesh&&o.i===s.i))samples.push(s)
 return ()=>{
  motion.position.y=0
  root.updateWorldMatrix(true,false)
  motion.updateMatrixWorld(true)
  inverse.copy(root.matrixWorld).invert()
  let floor=Infinity
  for(const s of samples){
   s.mesh.getVertexPosition(s.i,p).applyMatrix4(s.mesh.matrixWorld).applyMatrix4(inverse)
   floor=Math.min(floor,p.y)
  }
  motion.position.y=Number.isFinite(floor)?T.MathUtils.clamp(-floor,-.13,.13):0
 }
}
export function wrapImported(gltf,{turn=0}={}){
 const group=new T.Group(),motion=new T.Group(),fit=new T.Group(),scene=gltf.scene;group.add(motion);motion.add(fit);fit.add(scene);
 scene.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(scene),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());if(!Number.isFinite(size.y)||size.y<1e-5||Math.max(size.x,size.z)>size.y*10){disposeObject(scene);throw new Error('model-bounds');}
 const scale=1.65/size.y
 scene.scale.multiplyScalar(scale)
 scene.position.sub(new T.Vector3(center.x,bounds.min.y,center.z).multiplyScalar(scale))
 const rig=humanoidRig(gltf),clips=motionClips(gltf),mixer=new T.AnimationMixer(scene)
 const plant=shoeContact(group,motion,rig.feet)
 const setTurn=r=>{fit.rotation.y=r+rig.baseTurn}
 setTurn(turn)
 let current=null,time=0,firstPhase=0
 if(!clips.idle)rig.apply(0,0)
 function update(dt,{mode='idle',speed=1,emote=null}={}){
  dt=Math.min(Math.max(dt||0,0),.1);time+=dt
  const desired=clips[emote||mode]||null
  if(desired!==current?.getClip()&&!!(desired||current)){
   if(desired){
    const old=current
    if(!old)rig.reset()
    current=mixer.clipAction(desired).reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play()
    if(firstPhase){current.time=firstPhase%desired.duration;firstPhase=0}
    if(old)old.crossFadeTo(current,.17,false)
   }else{mixer.stopAllAction();current=null}
  }
  if(current)mixer.update(dt)
  else rig.apply(time,dt,{mode,speed,emote})
  const stride=mode==='walk'&&speed>.05
  const lift=mode==='fly'?.12+Math.sin(time*3)*.035:stride?Math.abs(Math.sin(time*8))*.012:0
  const k=1-Math.exp(-dt*14)
  motion.position.y+=(lift-motion.position.y)*k
  motion.rotation.x+=((mode==='fly'?-.15:0)-motion.rotation.x)*k
  const lean=emote==='dance'?Math.sin(time*6)*.086:!current&&!rig.count&&stride?.032*Math.sin(time*8):0
  motion.rotation.z+=(lean-motion.rotation.z)*k
  if(plant&&!current&&mode!=='fly')plant()
 }
 function rewind(at=0){
  mixer.stopAllAction();current=null;firstPhase=time=at;rig.reset()
  motion.position.set(0,0,0);motion.rotation.set(0,0,0)
 }
 return {group,setTurn,update,rewind,dispose(){mixer.stopAllAction();mixer.uncacheRoot(scene);disposeObject(group)}};
}


// Remote travellers use five plain, undressed forms. Never cache a guest file,
// a colour choice, a signal, a ticket or a location in the forms. The forms are
// never mounted. The mixer, clothes and transforms belong to each actor.
export function crowdWardrobe(maxSpare=16){
 const patterns=new Map(),spare=[],inUse=new Set()
 function pattern(preset){
  let base=patterns.get(preset)
  if(!base){
   const white={preset,color:'#ffffff'}
   base=preset==='fumi'?ternShape(white,true,true):shape(white,true,true)
   patterns.set(preset,base)
  }
  return base
 }
 function copy(p){
  const template=pattern(p.preset),replicas=new Map(),cloth=[],materials=new Map()
  function replicate(src){
   const part=src.clone(false)
   replicas.set(src,part)
   if(part.isMesh){
    const g=src.geometry
    part.geometry=g.clone()
    if(!materials.has(src.material))materials.set(src.material,src.material.clone())
    part.material=materials.get(src.material)
    if(g.userData.cloth)cloth.push([part.geometry.attributes.color,g.attributes.color.array,g.userData.cloth])
   }
   for(const child of src.children)part.add(replicate(child))
   return part
  }
  let actor
  if(template.scene)actor=wearTern(p,{scene:replicate(template.scene),animations:template.animations})
  else{
   const group=replicate(template.group)
   const limbs=template.limbs.map(({arm,leg,side})=>({arm:replicas.get(arm),leg:replicas.get(leg),side}))
   const tails=template.tails.map(({tail,side})=>({tail:replicas.get(tail),side}))
   actor=wear(p,{group,body:replicas.get(template.body),head:replicas.get(template.head),
    limbs,tails,material:materials.get(template.material),modelScale:template.modelScale})
  }
  return {actor,cloth,preset:p.preset}
 }
 function take(profile,phase=0){
  const p=cleanProfile(profile)
  const i=spare.findIndex(x=>x.preset===p.preset)
  const item=i<0?copy(p):spare.splice(i,1)[0]
  const {actor,cloth}=item,{group}=actor,c=new T.Color(p.color)
  for(const [dst,base,ranges] of cloth){
   const rgb=dst.array
   for(let k=0;k<ranges.length;k+=2){
    for(let v=ranges[k];v<ranges[k+1];v+=3){
     const light=base[v]
     rgb[v]=light*c.r;rgb[v+1]=light*c.g;rgb[v+2]=light*c.b
    }
   }
   dst.needsUpdate=true
  }
  group.position.set(0,0,0);group.rotation.set(0,0,0);group.scale.setScalar(1)
  group.visible=true
  actor.rewind(phase)
  const handle={group,profile:p,update:actor.update,dispose(){
   if(!inUse.delete(handle))return
   group.removeFromParent()
   spare.push(item)
   if(spare.length>maxSpare)spare.shift().actor.dispose()
  }}
  inUse.add(handle)
  return handle
 }
 function close(){
  for(const h of inUse)h.dispose()
  for(const item of spare)item.actor.dispose()
  spare.length=0
  for(const t of patterns.values())disposeObject(t.scene||t.group)
  patterns.clear()
 }
 function prepare(preset,n=0){
  if(!PRESETS.some(p=>p.id===preset))return
  const form=pattern(preset)
  for(let i=spare.filter(o=>o.preset===preset).length;i<n&&spare.length<maxSpare;i++)spare.push(copy({preset,color:'#ffffff'}))
  return form.scene||form.group
 }
 return {take,close,prepare,
  get size(){return {active:inUse.size,spare:spare.length,forms:patterns.size}}}
}
