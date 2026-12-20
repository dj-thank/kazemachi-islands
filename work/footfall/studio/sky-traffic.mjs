import * as T from 'three'
import {Yard,object,swatch as p,ribbon,tau,pi,C,S,polar,rng} from './dockyard.mjs'
import {decks} from './port-terraces.mjs'
import {addItem} from './port-neighbours.mjs'
const {milk,china,shade,slate,deep,marine,teal,aqua,mist,gold,sun,red,coral,blue}=p
const promenades=[0,1,2,4]
function publicWay(b){
 for(let i of promenades){
 const [r,y]=decks[i],ext=i===1?6.4:4.2
 b.band(0xdce5e9,r+ext,y-.17,ext+.31,.86,384)
 b.band(0xb7cfe5,r+.66,y+.261,.68,.011,384)
 b.band(0xd1e2eb,r+ext-.477,y+.261,.68,.011,384)
 b.band(milk,r+ext-1.28,y+.266,.122,.012,384)
 b.band(i===1?0x4bb0bf:shade,r+.83,y+.267,.09,.013,384)
 if(i===1){
  for(let t=0;t<384;t++){
   const a=t*tau/384
   b.at(r+3.15,y+.268,a,()=>{
    b.box(0xc1d7df,0,0,0,.037,.009,5.91)
    b.box(milk,1.61,.002,0,1.41,.009,.077)
    if(t%3===0)for(let sign of [-1,1]){
     b.box(0x59adbc,.91,.006,-1.033+sign*.139,.56,.009,.116,sign*.53)
     b.box(0xfba029,.91,.006,1.28+sign*.139,.56,.009,.116,-sign*.53)
    }
   })
  }
 }
 b.band(teal,r+ext+.065,y-.33,.29,.38,192)
 for(let j=0;j<12;j++){
  const mid=(j+1)*pi/6,start=mid-pi/12+6.38/(r+ext),end=mid+pi/12-6.38/(r+ext)
  b.band(gold,r+ext-.25,y+1.48,.19,.14,16,start,end)
  b.band(shade,r+ext-.25,y+.94,.11,.087,16,start,end)
 }
 b.band(shade,r+ext-1,y+.286,.1,.056,192)
 const num=i===4?240:180
 for(let j=0;j<num;j++){
 const a=tau*j/num
 if(Math.abs(a%(pi/6)-pi/12)*(r+ext)<6.35)continue
 b.at(r+ext-.28,y,a,()=>{
 b.box(slate,0,.84,0,.141,1.27,.138)
 if(j%6===2){
 b.cyl(marine,0,1.94,0,.091,.16,3.48,6)
 b.cyl(gold,0,3.41,0,.33,.18,.57,6)
 b.ball(milk,0,4.01,0,.389,.625,.389,7)
 b.cyl(teal,0,4.55,0,.066,.42,.44,7)
 b.box(ribbon[(j+i)%12],.703,2.37,.056,1.4,1.61,.14)
 b.box(milk,.727,2.57,.148,.531,.531,.067,0,.77)
 }
 })
 }
 }
 for(let [r,col] of [[261.4,teal],[266.47,coral]]){
 b.band(shade,r+1.96,-5.73,3.94,.548,188)
 b.band(deep,r-1.06,-5.35,.191,.22,188)
 b.band(deep,r+1.22,-5.35,.191,.22,188)
 b.band(col,r+1.84,-5.39,.25,.096,188)
 for(let j=0;j<240;j++)b.at(r,-5.42,j*tau/240,()=>b.box(milk,0,0,0,.54,.11,3.28))
 }
}
// The loop is a set of rigid cars on an annular guideway. Coupler spacing
// is measured on the curve, and the final cab faces away from its consist.
function railway(root,mat,lib,moves){
 for(let side=0;side<2;side++){
 const ring=new T.Group(),d=side?-1:1,r=side?266.47:261.4
 root.add(ring)
 for(let j=0;j<7;j++)for(let k=0;k<5;k++){
 const a=(j+.33)*tau/7-side*.246-d*(k-2)*9.61/r,head=k===0||k===4
 const model=side?'p_car1':'p_car0'
 addItem(ring,mat,lib,model+(head?'0':'1'),...polar(r,-5.215,a),head?9.42:9.085,a+(k===4?pi:0))
 }
 moves.push(t=>{ring.rotation.y=d*(t*(side===1?.0591:.0467)+.022)})
 }
}
// vertex groups carry independent gait and palette data. This also keeps
// colour out of the face, and keeps each contact shadow fixed to the deck.
function actor(material,kind,far=false){
 const b=new Yard(),weights=[],tint=[],lift=[]
 function block(paint,limb,fn){
  const start=b.xyz.length/3
  fn()
  for(let i=start;i<b.xyz.length/3;i++){
   const x=b.xyz[i*3],y=b.xyz[i*3+1]
   weights.push(limb===1?Math.sign(x)*(.54-y):limb===2?-Math.sign(x)*(1.02-y)*.73:0)
   tint.push(paint);lift.push(limb<0?0:limb===1?Math.min(1,Math.max(0,(y-.163)/.32)):1)
  }
 }
 const skin=[0xffe3bf,0xffdcc2,0xffdcac,0xc88763,0xffedcb,0xc47752,0xf6ba96,0xffcd9f][kind]
 if(far){
  block(1,0,()=>b.cyl(milk,0,.77,0,.238,.431,.83,5))
  block(0,0,()=>b.cyl(skin,0,1.398,0,.30,.33,.481,5))
  block(1,0,()=>b.cyl(milk,0,1.67,0,.192,.38,.154,5))
  block(0,1,()=>{for(const side of [-1,1])b.box(deep,side*.136,.23,0,.197,.46,.24)})
 }else{
  block(0,-1,()=>{
   b.cyl(0xc6d7e4,0,.004,.01,.473,.473,.005,12)
   b.cyl(0x9fbad1,0,.009,.01,.313,.313,.005,12)
  })
  block(1,0,()=>{
   b.cyl(milk,0,.744,0,.247,.343,.72,10)
   b.cyl(milk,0,.418,0,.369,.395,.115,10)
   if(!kind){b.cyl(milk,0,1.64,0,.21,.387,.197,12);b.ball(milk,0,1.66,0,.269,.152,.273,10)}
   if(kind===1)for(const d of [-1,1])b.cyl(milk,d*.233,1.702,0,.033,.13,.351,6,0,-d*.26)
   if(kind===2){b.cyl(milk,0,1.621,.052,.297,.377,.152,12);b.cyl(milk,0,1.734,-.06,.255,.259,.23,10)}
   if(kind===3)b.ball(milk,0,1.617,0,.348,.163,.362,10)
   if(kind===4){b.ball(milk,0,1.603,-.06,.358,.218,.354,12);for(let s of [-1,1])b.ball(milk,.172*s,1.893,-.047,.106,.315,.103,9)}
   if(kind===5){b.cyl(milk,0,1.651,-.03,.278,.387,.163,18);b.cyl(milk,0,1.748,-.03,.295,.235,.088,14)}
   if(kind===6){b.ball(milk,0,1.616,-.073,.359,.182,.343,10);b.cyl(milk,0,1.83,-.073,.033,.301,.45,12,0,.09);b.ball(milk,.002,1.02,-.3,.239,.207,.224,10)}
   if(kind===7){b.cyl(milk,0,1.566,0,.373,.43,.118,14);b.cyl(milk,0,1.736,0,.211,.318,.294,12)}
  })
  block(0,0,()=>{
   b.cyl(kind%2?gold:mist,0,1.065,0,.282,.309,.14,9)
   b.box(kind%2?gold:mist,-.124,.988,-.287,.116,.319,.066,.12,.24)
   b.ball(skin,0,1.36,0,.326,.325,.299,17)
   b.ball([0x584249,0xc5783f,0x342640,0x5a282c,0xfce7d6,0x67444a,0x613040,0x344162][kind],0,1.43,-.12,.322,.285,.222,12)
   for(let sign of [-1,1]){
    b.ball(deep,sign*.119,1.374,.269,.033,.052,.021,7)
    b.ball(0xff9b8b,sign*.194,1.298,.236,.053,.025,.014,6)
    b.ball(skin,sign*.312,1.334,0,.044,.076,.067,6)
   }
   b.box(0xab5147,0,1.275,.282,.084,.019,.017)
   for(let s of [-1,1]){
    b.ball(milk,s*.119-.009,1.389,.292,.012,.014,.007,5)
    if(kind===4)b.ball(0xffb5ad,.172*s,1.917,.036,.048,.193,.034,9)
    if(kind===5){b.tor(deep,s*.119,1.377,.285,.088,.014,true,15,5);b.box(gold,s*.027,1.385,.292,.056,.019,.024)}
   }
   if(kind===5){b.cyl(gold,0,1.718,-.028,.302,.32,.066,14);b.box(deep,0,1.612,.291,.372,.048,.259)}
   if(kind===6){b.ball(sun,-.012,2.071,-.074,.079,.083,.082,8);b.cyl(gold,0,1.72,-.069,.213,.257,.066,14)}
   if(kind===7){
    b.cyl(gold,0,1.686,0,.291,.32,.083,14)
    for(const s of [-1,1])b.ball(0x31608c,s*.298,1.38,0,.093,.171,.152,10)
   }
   if(kind===0||kind===4||kind===6){
    const col=kind===0?0xa35b35:kind===4?0xef7d62:0x346399
    b.box(col,0,.776,-.298,.432,.48,.221)
    b.box(0xffc269,0,.895,-.424,.439,.187,.07)
    b.box(gold,0,.804,-.469,.086,.078,.026)
    for(let s of [-1,1])b.rod(col,[.18*s,1.039,-.141],[s*.162,.682,.268],.031,6)
   }
   if(kind===0||kind===3)b.ball(milk,.002,1.802,0,.092,.098,.092,7)
   if(kind===2){b.cyl(sun,0,1.69,-.059,.269,.269,.079,10);b.box(deep,0,1.573,.321,.278,.037,.15)}
   if(kind===1||kind===3){
    b.box(0xa45838,.019,.752,.266,.055,.764,.06,0,.616)
    b.box(0xfdaf3d,.218,.537,.267,.303,.23,.141)
    b.box(0xffcf62,.218,.612,.349,.31,.116,.038)
    b.box(gold,.218,.546,.376,.04,.055,.026)
   }else for(const y of [.709,.846])b.box(milk,0,y,.307,.047,.046,.033)
  })
  for(let sign of [-1,1]){
   block(0,1,()=>{
    b.cyl(deep,sign*.139,.271,0,.103,.087,.451,7)
    b.box(marine,sign*.139,.089,.052,.192,.146,.268)
    b.box(0x122646,sign*.139,.027,.063,.198,.053,.278)
   })
   block(1,2,()=>b.cyl(milk,sign*.319,.82,0,.079,.103,.411,7,0,sign*.229))
   block(0,2,()=>b.ball(skin,sign*.363,.573,.006,.088,.104,.091,7))
  }
 }
 const geo=b.mesh(material).geometry
 for(const [name,values] of [['swing',weights],['uniformTone',tint],['lift',lift]])geo.setAttribute(name,new T.Float32BufferAttribute(values,1))
 return geo
}
// Below the 40 m boundary only nearby travellers switch to the full figures.
// The remaining people keep their identity, coat colour and gait phase.
function pedestrians(root,material,moves,stats){
 const mat=material.clone(),time={value:0}
 mat.onBeforeCompile=shader=>{
  shader.uniforms.parade=time
  shader.vertexShader='attribute float lift;attribute float swing;attribute float uniformTone; attribute float stride;attribute vec3 jacket;uniform float parade;\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\nfloat gait=parade*(6.33+.47*sin(stride))+stride;float liftFoot=lift*.032*abs(cos(gait)); transformed.z+=swing*.59*sin(gait);transformed.y+=liftFoot+max(.0,-swing*cos(gait))*.094;transformed.x+=max(.0,position.y-.54)*.028*cos(gait);')
   .replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb=mix(vColor.rgb,jacket,uniformTone);')
 }
 mat.customProgramCacheKey=()=>'kazemachi-walking-7'
 const rand=rng(7221),dummy=new T.Object3D(),M=new T.Matrix4(),spin=new T.Matrix4()
 const lanes=[],details=[],zero=new T.Matrix4().makeScale(0,0,0)
 const add=(g,n)=>{
  const m=new T.InstancedMesh(g,mat,n)
  for(const [key,size] of [['stride',1],['jacket',3]])g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(size*n),size))
  return m
 }
 for(let k=0;k<8;k++){
  const m=add(actor(mat,k),128)
  m.name='散策する住人・近景 '+k;m.frustumCulled=false;m.count=0
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  details.push(m);root.add(m)
 }
 let total=0
 for(const i of promenades){
  const [r,y]=decks[i]
  for(const side of [0,1]){
   const n=i===1?238:i===2?222:i===4?300:142,direction=side?-1:1
   const far=add(actor(mat,(i+side)%4,true),n),people=[]
   far.name='散策する住人 '+i+'-'+side+'・遠方'
   for(let j=0;j<n;j++){
    const a=tau*(j+rand()*.63)/n
    const radius=r+(i===1?side?4.48:2.55:side?2.92:1.59)+rand()*.54-.27
    dummy.position.set(...polar(radius,y+.259,a));dummy.rotation.set(0,a+direction*pi*.5,0)
    dummy.scale.setScalar(.81+rand()*.44);dummy.updateMatrix();far.setMatrixAt(j,dummy.matrix)
    const paint=new T.Color(ribbon[rand()*ribbon.length|0]),phase=rand()*tau
    far.geometry.attributes.jacket.setXYZ(j,paint.r,paint.g,paint.b)
    far.geometry.attributes.stride.setX(j,phase)
    people.push({x:dummy.position.x,z:dummy.position.z,mat:dummy.matrix.clone(),paint,phase,style:((j*5+i*3+side*2)+Math.floor(j/7))%8,near:false})
   }
   far.computeBoundingSphere();root.add(far)
   lanes.push({r,y,far,people,rate:(1.34+.17*side)/r*direction,near:false})
   total+=n
  }
 }
 stats.walkers=total;stats.localCostumes=details.length
 moves.push((t,cam)=>{
  time.value=t
  const eye=cam.position,rCam=Math.hypot(eye.x,eye.z)
  for(const m of details)m.count=0
  for(let lane of lanes){
   const {far,people,rate,r,y}=lane,a=rate*t
   far.rotation.y=a
   const visible=Math.hypot(rCam-r-3,eye.y-y)<44
   if(!lane.near&&!visible)continue
   lane.near=visible
   const c=C(a),s=S(a),px=eye.x*c-eye.z*s,pz=eye.z*c+eye.x*s,dy=eye.y-(y+1.32)
   spin.makeRotationY(a)
   let dirty=false
   for(let i=0;i<people.length;i++){
    const h=people[i],dist2=(h.x-px)**2+(h.z-pz)**2+dy*dy,near=visible&&dist2<40**2
    if(near!==h.near){far.setMatrixAt(i,near?zero:h.mat);h.near=near;dirty=true}
    if(!near||(!cam.userData.onFoot&&dist2<.19))continue
    const m=details[h.style],attr=m.geometry.attributes
    M.multiplyMatrices(spin,h.mat)
    // On foot, passing pedestrians keep to the side of the player. Fade
    // the lateral correction over a few metres to avoid popping heads.
    if(cam.userData.onFoot&&dist2<8.41&&Math.abs(dy)<2.3){
     const e=M.elements,r0=Math.hypot(e[12],e[14])
     const dr=r0-rCam,u=Math.abs((e[12]*eye.z-e[14]*eye.x)/Math.max(1,rCam))
     const lo=r+1.18,hi=r+(r===201?5.61:3.47)
     // Keep the chosen side throughout the encounter. Against the wall
     // or the outside rail there is only one free side. Do not push
     // people already clear of the player back across the walkway.
     if(!h.yieldTo)h.yieldTo=rCam-lo<.94?1:hi-rCam<.94?-1:Math.abs(dr)>.21?Math.sign(dr):r0-r>(r===201?3.45:2.34)?1:-1
     const sign=h.yieldTo
     const room=Math.max(0,1.02-sign*dr),slip=Math.min(1,Math.max(0,(2.72-u)/2.07))
     const adjust=room*slip*slip*(3-2*slip)*sign
     const out=Math.min(hi,Math.max(lo,r0+adjust))
     e[12]*=out/r0;e[14]*=out/r0
     // A fast strafe or a teleport can put the lens in the middle of a
     // head before the lane has room to clear.
     if((e[12]-eye.x)**2+(e[14]-eye.z)**2<.72**2)continue
    }else h.yieldTo=0
    const index=m.count++
    m.setMatrixAt(index,M)
    attr.jacket.setXYZ(index,h.paint.r,h.paint.g,h.paint.b);attr.stride.setX(index,h.phase)
   }
   if(dirty)far.instanceMatrix.needsUpdate=true
  }
  for(const m of details){
   m.visible=m.count>0
   if(!m.visible)continue
   m.instanceMatrix.needsUpdate=true
   m.geometry.attributes.jacket.needsUpdate=m.geometry.attributes.stride.needsUpdate=true
  }
 })
}
function busyCorner(root,material,lib){
 // Larger local characters at the interchange for eye-level inspection.
 const a=.318
 for(let [j,shift]of [-.272,-.201,-.117,-.05,-.014,.05,.122,.209].entries()){
 const q=a+shift,r=202.03
 addItem(root,material,lib,'r_'+String([3,6,18,11,25,4,15,7][j]).padStart(2,'0'),...polar(r,11.259,q),2.28,q+(j%2?.71:-.62))
 }
}
// Keep a single description of all the moving aircraft and their swept lanes.
export function airLanes(){
 // Radius, altitude and length. The envelopes avoid the continuous camera
 // track, the suspended sails and each other even with different start times.
 const paths=[
  [323,93,16.749],[439,-143,23.5],[379,-87,12.938],[327,149,12.524],
  [471,133,19.478],[499,125,11.237],[443,149,14.904],[327,121,18.192],
  [331,69,11.298],[443,209,17.828],[355,89,24.865],[423,-63,10.949],
  [411,205,22.273],[395,-119,33.796],[407,37,14.558],[391,161,16.097],
  [455,-79,24.311],[483,57,12.63],[407,237,19.516],[331,-23,24.215],
  [375,-155,11.868],[419,181,15.598],[359,141,29.75],[379,21,11.435]
 ]
 const lanes=[]
 for(const [i,[r,h,length]] of paths.entries()){
  const balloon=i%3===0,liner=i%3===1
  const d=i%2?-1:1,phase=tau*i/24+.123
  const model=balloon?'aerostat':liner?'liner':'glider'
  const rate=balloon?.0042:liner?.0252:.069,delta=balloon?1.86:3.84
  lanes.push({i,r,h,d,phase,model,length,rate,balloon,liner,delta})
 }
 return lanes
}
function airTraffic(root,material,lib,moves,stats,crown){
 const flights=[]
 for(const {i,balloon,liner,d,r,h,phase,model,length,rate,delta} of airLanes()){
  const group=new T.Group();group.name='環航便 '+(i+1);root.add(group)
  addItem(group,material,lib,model,0,0,0,length,balloon?phase:liner?(d===1?pi:0):d*pi/2,false)
  flights.push(t=>{
   const a=phase+d*rate*t
   group.position.set(...polar(r,h+S(t*.48+phase*6.2)*delta,a))
   group.rotation.set(balloon?.064*S(t*.5+phase):d*.059,a,.057*C(t*.4-phase),'YXZ')
  })
 }
 // Two small beacons travel on the actual sloping brass tracks at the crown.
 for(let dir of [-1,1]){
 const gondola=object(crown,material,'軌道船',b=>{
 b.ball(milk,0,0,0,6.51,3.47,3.54)
 b.cyl(dir>0?coral:teal,0,0,0,3.64,3.64,7.2,18,0,pi/2)
 for(let i=-2;i<=2;i++)for(let side of [-1,1])b.ball(marine,i*1.43,.43,side*3.61,.48,.68,.16,8)
 b.tor(gold,0,0,0,3.95,.24,true,24)
 })
 flights.push(t=>{
 const a=t*.112*dir+dir*.61+pi*.63
 gondola.position.set(151*C(a),188+39*C(a)*dir+11*S(a),78*S(a))
 const d=new T.Vector3(-151*S(a),11*C(a)-39*S(a)*dir,78*C(a)).normalize()
 gondola.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d)
 })
 }
 moves.push(t=>flights.forEach(f=>f(t)));stats.airships=24;stats.gondolas=2
}
export function traffic(root,material,lib,crown=root){
 const moves=[],stats={trains:14,cars:70}
 object(root,material,'街路灯と駅舎',publicWay)
 railway(root,material,lib,moves)
 pedestrians(root,material,moves,stats)
 airTraffic(root,material,lib,moves,stats,crown)
 busyCorner(root,material,lib)
 return {stats,update(t,cam){for(const m of moves)m(t,cam)}}
}