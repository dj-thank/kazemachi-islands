import * as T from 'three'
import {railNetwork} from './railway.mjs'
import {pilotSpace} from './low-flight.mjs'
import {railArt} from './rail-art.mjs'
import {highStreet} from './high-street.mjs'
import {cityLevel} from './settlements.mjs'
import {skyGrid,V,harbour,clamp} from './airchart.mjs'
import {airways} from './airways.mjs'
import {approachDeck} from './landing.mjs'
import {portPaths,townPaths} from './footpaths.mjs'
import {localCity} from './atlas.mjs'
import {animate} from './world.mjs'
import {Yard,swatch as c} from './dockyard.mjs'
import {fairground} from './fairground.mjs'
import {companions} from './sky-friends.mjs'
import {streetLife} from './street-life.mjs'
const {min,max,sin,cos,PI:pi,hypot}=Math
// The far islands are built from the positions of the real atolls and
// gangways. Repeated layouts share one instanced draw, including their
// painted local landmark. The whole island never becomes a flat billboard.
function skyline(site,city,level,material){
 const b=new Yard(),d=site.d,accent=d.accent,second=d.second
 const all=level.pads
 for(let j=0;j<all.length;j++){
  const {x,y,z,r}=all[j]
  // Small landing pads carry the turns of the footbridges as seen
  // from neighbouring cities, including the new market connection.
  const n=r>=10?20:14
  b.cyl(c.milk,x,y-r*.094,z,r,r*.914,r*.188,n)
  b.cyl(j%2?second:accent,x,y-r*.247,z,r*.916,r*.79,r*.14,n)
  b.cyl(c.china,x,y-r*.472,z,r*.79,r*.29,r*.32,n)
  if(j&&r>6.1){
   for(let i=0;i<3;i++){
    const a=i*2.31+j*1.35+d.kind*.47,u=x+.48*r*sin(a),v=z+.48*r*cos(a)
    const h=r*(.36+.17*cos(i+j))
    b.box(c.milk,u,y+h/2,v,r*.36,h,r*.36,a)
    b.cyl(i===1?second:accent,u,y+h+.66,v,.32,r*.324,1.38,4,a)
   }
  }
 }
 for(const {x,y,z,w,l,s,c:cosine,platform,slope} of level.paths){
  const grade=Math.atan(slope),run=Math.hypot(l,l*slope)
  b.box(c.milk,x,y-.314,z,w*1.98,.628,2*run+.37,Math.atan2(s,cosine),0,-grade)
  if(platform)for(const sign of [-1,1])b.cyl(accent,x+sign*w*.533,(y+.37)*.5,z,.511,.661,Math.max(.1,y-.37),7)
 }
 if(d.id===1)for(const sign of [-1,1])b.cyl(c.china,11.32*sign,3.794,13.65,3.53,3.841,7.01,10)
 const [core]=all
 if(core){
  const {x,y,z}=core,r=core.r*.53
  const tall=city.children.filter(m=>/^(h_\d{3}$|landmark_|organ$|rose$|p_heart|p_pavilion|p_fountain)/.test(m.name))
  const height=clamp(max(0,...tall.map(m=>m.position.y+(m.geometry.boundingBox?.max.y||0)*m.scale.y-y))||22,12,45)
  b.cyl(c.china,x,y+1.6,z,r*.96,r*1.38,3.2,12)
  b.cyl(accent,x,y+3.53,z,r,r*1.02,.82,12)
  b.cyl(c.milk,x,y+height*.29,z,r*.51,r*.73,height*.58,9)
  b.cyl(second,x,y+height*.58,z,r*.75,r*.88,1.36,9)
  if([0,1,4,8].includes(d.kind)){
   // A narrow neck joins the globe to the tower even on taller sites.
   b.cyl(c.milk,x,y+height*.664,z,r*.37,r*.485,height*.176,9)
   b.ball(accent,x,y+height*.749,z,r*.84,r*.84,r*.84,7)
   b.tor(c.gold,x,y+height*.749,z,r*1.136,.46,true,14,4)
  }else{
   b.cyl(accent,x,y+height*.737,z,.63,r*.795,height*.392,7)
   b.ball(second,x,y+height*.956,z,1.31,1.31,1.31,6)
  }
 }
 const m=b.mesh(material,'街並み '+site.code)
 return m.geometry
}
function lookFromFar(parent,grid,create,material){
 const groups=new Map(),batches=[],obj=new T.Object3D()
 const frustum=new T.Frustum(),view=new T.Matrix4()
 for(const site of grid.sites){
  const k=site.id<50?site.id:50+site.d.kind
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push(site)
 }
 for(const list of groups.values()){
  const one=list[0],{local,level}=create(one)
  const mesh=new T.InstancedMesh(skyline(one,local,level,material),material,list.length)
  mesh.name='群島の稜線 '+one.code
  const sites=[]
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
  mesh.count=0;mesh.visible=false
  for(const o of list){
   obj.position.copy(o.centre);obj.rotation.y=o.rot;obj.scale.setScalar(o.s);obj.updateMatrix()
   sites.push({id:o.id,matrix:obj.matrix.clone(),bounds:mesh.geometry.boundingSphere.clone().applyMatrix4(obj.matrix)})
  }
  batches.push({mesh,sites,last:[]})
  parent.add(mesh)
 }
 // A shared cluster can span the full sky. Cull per island, preserving the
 // same 3D silhouettes right up to the edge of the real camera frustum.
 return function refresh(cam,near){
  cam.updateWorldMatrix(true,false)
  frustum.setFromProjectionMatrix(view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  for(const {mesh,sites,last} of batches){
   let n=0,dirty=false
   for(const site of sites){
    if(near.has(site.id)||!frustum.intersectsSphere(site.bounds))continue
    if(last[n]!==site.id){
     mesh.setMatrixAt(n,site.matrix);last[n]=site.id;dirty=true
    }
    n++
   }
   mesh.visible=n>0;mesh.count=n
   if(dirty)mesh.instanceMatrix.needsUpdate=true
  }
 }
}
const denseLandmark=m=>/^(atoll|slip|h_stairs|h_\d{3}|crown|organ|rose|gate|prism|ribbon|h_aura\d|landmark_\d|p_fountain|p_board|p_pier|p_pavilion|p_lift|p_bowl|p_arch|p_keys|p_disc\d|p_track\d|p_hall|p_bloom\d|spire|palm|house|p_stall\d|p_clock|m_citruscafe|m_leafbook|p_bee|liner|p_car\d\d|h_wisp\d)$/.test(m.name)
export function skyField(port,lib,base,lookout){
 const grid=skyGrid([...port.world,...port.far]),paving=cityLevel(portPaths())
 const root=new T.Group(),original=[]
 root.name='一つの空';root.visible=false
 port.scene.traverse(m=>{if(m.userData.districtRanges||m.userData.skyCity!=null||m===lookout.slot)original.push(m)})
 port.scene.add(root)
 const maxCities=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse), (max-width:760px)').matches?4:9
 const cache=new Map(),showing=new Map(),siteOf=id=>grid.site(id)
 const make=s=>{
  const local=localCity(lib,base,s.d)
  return {local,level:cityLevel(townPaths(s.d,local))}
 }
 const distantViews=lookFromFar(root,grid,make,port.material)
 const traffic=airways(root,port.material,grid),flock=companions(root,port.material)
 const rail=railNetwork(grid,traffic.services),viaducts=railArt(root,port.material,rail)
 const pier=highStreet(root,siteOf(-1),port.material)
 paving.constrain=pilotSpace(paving.q,pier.houses)
 let home=-1,homeCity=null,clock=0,active=false,mode=null,delivery=null,tour=null
 function get(id){
  if(!cache.has(id)){
   const site=siteOf(id),{local,level}=make(site)
   const tile=new T.Group()
   tile.name='着岸 '+site.code;tile.position.copy(site.centre);tile.rotation.y=site.rot;tile.scale.setScalar(site.s)
   const deck=approachDeck(site.d,port.material)
   if(deck)tile.add(deck)
   const street=new T.Group()
   tile.add(street);tile.add(local)
   local.traverse(o=>{if(o.isMesh)o.material=port.material})
   const subset=local.children.filter(m=>!denseLandmark(m))
   const record={site,local,level,tile,street,subset,life:null,detailed:null,deck}
   record.rig=fairground(record,port.material)
   record.square=highStreet(tile,site,port.material)
   level.constrain=pilotSpace(level.q,record.square.houses,local)
   cache.set(id,record)
  }
  const record=cache.get(id)
  // LRU. Only the private accessory meshes are disposed. Street models
  // share the library's packed geometry and remain in the catalogue.
  cache.delete(id);cache.set(id,record)
  if(cache.size>maxCities)for(const [k,v] of cache){
   if(k===home||k===id||showing.has(k))continue
   v.life?.dispose();v.square.dispose();v.deck?.geometry.dispose();cache.delete(k)
   if(cache.size<=maxCities)break
  }
  return record
 }
 function appearance(v,detail){
  if(v.detailed===detail)return
  v.detailed=detail
  for(const m of v.subset)m.visible=detail
  if(detail&&!v.life)v.life=streetLife(v,lib,port.material)
  v.street.visible=detail
 }
 function bind(id,city){
  home=id;homeCity=city;active=true
  if(id>=0){
   const v=get(id)
   // Use the actual treasure state of the selected street on entry.
   v.sync=true
  }
 }
 function sync(v){
  if(!homeCity||home!==v.site.id)return
  const src=homeCity.children
  // Keep the same figurines and puzzle pieces, including gained stars.
  for(let i=0;i<max(src.length,v.local.children.length);i++){
   const a=src[i],b=v.local.children[i]
   if(!a||!b)continue
   if(a.userData.tag||a.userData.control!=null||a.userData.flower!=null){
    b.geometry=a.geometry;b.scale.copy(a.scale);b.rotation.copy(a.rotation);b.position.copy(a.position)
   }
  }
  v.sync=false
 }
 function step(cam,now,options){
  clock=now;mode=options.flight||options.journey||null;delivery=options.delivery
  const q=cam.position,closest=grid.closest(q),desired=new Map(),lite=options.lite
  const candidates=[]
  for(const s of grid.sites){
   const d=s.centre.distanceToSquared(q)/(s.s*s.s)
   if(d<(lite?325:505)**2||s.id===options.destination&&d<625**2)candidates.push({id:s.id,d})
  }
  candidates.sort((a,b)=>a.d-b.d)
  for(const {id,d} of candidates.slice(0,lite?2:4)){
   desired.set(id,d<(lite?108:163)**2&&id===closest.near.id)
  }
  if(!mode&&home>=0)desired.set(home,true)
  const rail=options.journey
  if(rail){
   for(const st of [rail.hop.from,rail.hop.to]){
    if(st.id<0)continue
    const dist=st.pos.distanceTo(q)/st.s
    if(dist<295)desired.set(st.id,dist<124)
   }
  }
  for(const [id,v] of showing)if(!desired.has(id)){
   root.remove(v.tile);showing.delete(id);viaducts.hideTown(id,false)
  }
  for(const [id,detail] of desired){
   const v=get(id)
   if(!showing.has(id)){viaducts.hideTown(id,true);root.add(v.tile);showing.set(id,v)}
   appearance(v,detail)
   if(v.sync)sync(v)
   animate(v.local,now);v.rig.tick(now,options)
   if(detail&&v.life)v.life.update(now,v.site.local(q),options)
   v.square.update(now,v.site.local(q),options,detail)
  }
  distantViews(cam,showing)
  pier.update(now,q,options,true)
  traffic.tick(now,cam,lite)
  viaducts.tick(now,cam,options)
  flock.update(now,cam,options,siteOf(home).s,closest)
  if(tour)tour.update(now,cam,options)
 }
 function render(renderer,cam,time,options){
  if(!active)return
  const flags=original.map(m=>m.visible)
  for(const m of original)m.visible=false
  root.visible=true
  try{
   step(cam,time,options)
   const shore=port.scene.userData.shore
   if(options.flight||options.journey)shore.set(1000,3100,.12)
   else if(home>=0)shore.set(65,740,.245)
   renderer.render(port.scene,cam)
  }finally{
   root.visible=false;original.forEach((m,i)=>m.visible=flags[i])
  }
 }
 return {grid,rail,viaducts,get,bind,site:siteOf,root,material:port.material,level:id=>id<0?paving:get(id).level,
  actors(){
   if(home<0)return [...paving.actors,...pier.actors]
   const view=showing.get(home)
   return view?[...(view.life?.actors||[]),...view.square.actors]:[]
  },
  changed(){if(home>=0)get(home).sync=true},render,leave(){active=false},
  get time(){return clock},setTour(s){tour=s},traffic,
  get details(){return [...showing.values()].filter(v=>v.detailed)}}
}

