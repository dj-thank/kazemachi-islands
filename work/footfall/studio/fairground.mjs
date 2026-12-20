// Keep the catalogue and normal-view meshes compact. In flight the active
// island gets a hierarchy of pivots for real motion on the same geometry.
import * as T from 'three'
import {pack} from './world.mjs'
import {monument} from './atlas.mjs'
import {makeMonument} from './monuments.mjs'
import {Yard,swatch as c} from './dockyard.mjs'
const {PI:pi,sin,cos,pow,max,min}=Math
const kinetic=new Map(),custom=new Set([6,7,10,11,15,21,31,41,43])
function geometry(m){return pack({id:'joint',name:'可動部',category:'地区',make:()=>m}).geometry}
function separate(root){
 root.updateMatrixWorld(true)
 const joints=[]
 root.traverse(g=>{if(g.userData.joint)joints.push(g)})
 if(!joints.length)return null
 const moving=joints.map(m=>{
  const pose=m.matrixWorld.clone()
  m.removeFromParent();m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.setScalar(1)
  return {...m.userData.joint,pose,geometry:geometry(m)}
 })
 return {static:geometry(root),moving}
}
let beamGeo,beamMat
function beam(){
 if(!beamGeo){
  beamGeo=new T.CylinderGeometry(5.1,1.03,24,28,1,true)
  beamGeo.translate(0,12,0);beamGeo.rotateX(pi/2)
  const attr=beamGeo.attributes.position,colors=[]
  for(let i=0;i<attr.count;i++)colors.push(1,.96,.45,.45*(1-attr.getZ(i)/24))
  beamGeo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
  beamMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
 }
 const m=new T.Mesh(beamGeo,beamMat);m.position.z=2.57;return m
}
function makeRig(district,city,material){
 const {id,kind}=district
 let models,key
 if(id>=50&&kind){
  models=city.children.filter(m=>m.name==='landmark_'+kind)
  key='islet'+kind
  if(!kinetic.has(key))kinetic.set(key,[separate(monument(kind))])
 }else if(custom.has(id)){
  models=city.children.filter(m=>m.userData.sculpture===id)
  key='harbor'+id
  if(!kinetic.has(key)){
   const parts=[],base=makeMonument(id,parts)
   kinetic.set(key,[base,...parts.map(p=>p.body)].map(separate))
  }
 }else return []
 const slots=kinetic.get(key),pivots=[]
 for(const [j,model] of models.entries()){
  const slot=slots[j]
  if(!slot)continue
  model.geometry=slot.static
  for(const {name,i,pose,geometry} of slot.moving){
   const pivot=new T.Group()
   pivot.matrixAutoUpdate=false;pivot.matrix.copy(pose)
   const arm=new T.Mesh(geometry,material)
   arm.name='可動部 '+name
   pivot.add(arm);model.add(pivot)
   if(name==='lantern')arm.add(beam())
   pivots.push({name,i,arm})
  }
 }
 return pivots
}
let stars
function starBadge(material){
 if(!stars){
  const b=new Yard()
  b.tor(c.gold,0,0,0,1.5,.12,true,28,5)
  for(let k=0;k<5;k++)b.in(0,0,0,0,h=>{
   h.ball(c.sun,0,.489,0,.328,.761,.242,8)
   h.ball(c.milk,0,1.48,0,.137,.14,.13,6)
  },k*pi*.4)
  b.ball(c.sun,0,0,0,.54,.55,.39,10)
  stars=b.mesh(material).geometry
 }
 return new T.Mesh(stars,material)
}
export function fairground(rec,material){
 const {local,site,street}=rec,d=site.d
 const pivots=makeRig(d,local,material)
 const fish=site.id===7&&local.children.find(m=>m.userData.sculpture===7&&m.userData.motion==='float')
 const extras=local.children.filter(m=>/^(pennants|p_bee|p_quaver|m_lantern|p_bloom\d|p_mist|buoy|kite|p_bell|p_signal|palm|cascade)$/.test(m.name)).map((m,i)=>({m,i,origin:m.position.clone(),tilt:m.rotation.z,scale:m.scale.y}))
 const seal=starBadge(material)
 seal.name='達成の印';seal.visible=false
 const origin=rec.level.spawn()
 seal.position.set(origin.x+3.7*cos(origin.yaw),4,origin.z+3.7*sin(origin.yaw))
 street.add(seal)
 function tick(t,options){
  const u=t*1.08+site.id*.7824
  if(fish){
   fish.rotation.y=.19*sin(.73*t)
   fish.rotation.z=.049*sin(1.15*t)
   fish.position.y=fish.origin.y+1.07*sin(1.22*t+.63)
   fish.position.z=fish.origin.z+.47*cos(.73*t)
  }
  for(const {name,i,arm:m} of pivots){
   const r=m.rotation
   switch(name){
    case 'tail':r.y=.36*sin(u*3.67);r.x=.052*cos(u*1.77);break
    case 'fin':r.x=i*(.215+.24*sin(u*3.67-.8));r.z=.138*sin(u*1.94);break
    case 'armillary':r.y=t*(.18+i*.056)*(i%2?1:-1);r.z=.29*sin(u*.7+i);break
    case 'hour':r.z=-t*pi/360;break
    case 'minute':r.z=-t*pi/30;break
    case 'branch':r.z=.105*sin(u*1.7+i*1.1);r.y=.064*cos(u+i*.7);break
    case 'lantern':r.y=u*.94;break
    case 'petal':r.z=(i%2?-1:1)*u*(.12+i*.066);break
    case 'harp':m.position.y=sin(u*2.7+i*.45)*1.9;m.scale.setScalar(.83+.62*pow(.5+.5*cos(u*3.3+i*.71),3));break
    case 'folio':r.y=(i+2)*.038*sin(u*.735+i*.48);break
    case 'rail':r.y=(i===1?-1:1)*(u*(.54+.073*i)+i*1.7);break
    case 'prism':r.y=(i===1?-1:1)*(t*.46+i*.91);r.z=.176*cos(u+i);break
    case 'sails':r.z=.049*sin(u*.87);r.x=.085*cos(u*1.4);m.position.y=.21+.31*sin(u*1.37);break
   }
  }
  for(const {m,i,origin,tilt,scale} of extras){
   const a=u+i*1.745
   if(m.name==='p_bee'){m.position.x=origin.x+1.57*cos(a*1.5);m.position.z=origin.z+1.08*sin(a*1.5);m.rotation.y=-a*1.5}
   if(m.name==='p_quaver'){m.rotation.z=tilt+.26*sin(a*2.83);m.position.y=origin.y+.62*sin(a*2.25)}
   if(m.name==='m_lantern'||m.name==='pennants')m.rotation.z=tilt+.072*sin(a*2.39)
   if(m.name==='palm')m.rotation.z=tilt+.048*sin(a*.86)
   if(m.name==='cascade')m.scale.y=scale*(1+.056*sin(4.6*a)+.024*sin(7.92*a))
  }
  seal.visible=!!options.book?.games[d.id]
  if(seal.visible){seal.rotation.y=t*.98;seal.rotation.z=.12*cos(t);seal.position.y=4.5+.33*cos(t*2.75)}
 }
 return {tick,pivots,extras}
}
