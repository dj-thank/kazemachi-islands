import * as T from 'three'
// Test physical deck faces directly. The navigation mesh excludes the space
// occupied by a statue or a resident; using that space for a height lookup
// would incorrectly reject a valid floor. Never use a decorative rail or
// an animated ship as a floor.
const supported=/^(atoll|stage|slip|h_stairs|p_bowl|p_board|p_disc[0-4]|p_keys|p_lift|p_pavilion|crown)$/
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.7)
const {hypot,abs,max,min,round,cos,sin,atan2}=Math
const hits=[],mat=new T.Matrix4()
const sampleCache=new Map(),rounded=v=>round(v*5000)
export function floorAt(surfaces,x,y,z,cache=true){
 const key=cache?surfaces.key+','+rounded(x)+','+rounded(y)+','+rounded(z):null
 if(key&&sampleCache.has(key))return sampleCache.get(key)
 ray.ray.origin.set(x,y+.428,z)
 hits.length=0
 let h=null
 for(const m of surfaces.list){
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
  const b=m.geometry.boundingBox,u=m.position
  const d=hypot(x-u.x,z-u.z)
  if(d>max(abs(b.max.x),abs(b.min.x),abs(b.max.z),abs(b.min.z))*max(m.scale.x,m.scale.z)*1.53)continue
  if(m.name==='atoll'&&d>m.scale.x+.006)continue
  if(m.name==='atoll'&&d<m.scale.x*.805){
   if(u.y<y+.428&&u.y>=y-1.262)hits.push({point:u,object:m})
  }else m.raycast(ray,hits)
 }
 for(const hit of hits){
  if(hit.face&&hit.face.normal.y<.43)continue
  const v=hit.point.y
  if(h==null||v>h)h=v
 }
 if(key)sampleCache.set(key,h)
 return h
}
export function supportField(city,kind){
 city.updateMatrixWorld(true)
 return {key:kind,list:city.children.filter(m=>supported.test(m.name))}
}
// Tabletop goods use the surface of their own stall. Keeping the relative
// transform prevents a kettle from lifting when a floor offset is removed.
const furniture=/^(?:m_\w+|p_bed\d|p_signal|p_foot|p_stall\d|p_fountain|p_hall|palm|terrazzo|clock|house|office|organ|totem|pennants|spire|schooner|kiosk|fanlight|pointer|canopy|sofa|car|pulse|buoy|landmark_\d)$/
const tabletop={m_computer:['m_watch','m_terminal'],m_bookshelf:['m_lantern'],m_cafeseat:['m_kettle']}
// A raised strip can be under the middle of a wide base while its legs
// are on plain paving. Read the floor around the feet before seating it.
const bottomRims=new WeakMap(),legPoint=new T.Vector3()
function baseHeight(item,floors,bottom){
 const {geometry:g,position:{x,z}}=item
 if(item.name!=='buoy'&&item.name!=='m_piano')return floorAt(floors,x,bottom,z)
 let rim=bottomRims.get(g)
 if(!rim){
  rim=[]
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
   if(pos.getY(i)>g.boundingBox.min.y+.0005)continue
   const p=new T.Vector3().fromBufferAttribute(pos,i)
   if(!rim.some(o=>o.distanceToSquared(p)<.00001))rim.push(p)
  }
  bottomRims.set(g,rim)
 }
 let low=Infinity
 for(const p of rim){
  const q=legPoint.copy(p).applyMatrix4(item.matrix)
  const h=floorAt(floors,q.x,bottom-.336,q.z)
  if(h!=null&&h>=bottom-.065)low=min(low,h)
 }
 return low<Infinity?low:floorAt(floors,x,bottom,z)
}
function settleFurniture(city,floors,shadows){
 for(const item of city.children){
  if(!furniture.test(item.name)||item.userData.motion)continue
  const {x,y,z}=item.position
  const bottom=y+item.scale.y*item.geometry.boundingBox.min.y
  const deck=baseHeight(item,floors,bottom)
  const gap=deck==null?null:bottom-deck
  // Do not mistake high shelves, overhead signs or parented decorations
  // for free-standing furniture on the ground floor.
  if(gap==null||gap<.003||gap>.134)continue
  const shift=gap+.0008
  // Nested stands (a canopy and a table) share x/z but have separate decals.
  const shadow=shadows.filter(s=>abs(s.position.x-x)<.109&&abs(s.position.z-z)<.13&&abs(s.position.y-y)<.126)
   .sort((a,b)=>abs(a.position.y-y)-abs(b.position.y-y))[0]
  item.position.y-=shift
  item.userData.seated=deck
  if(shadow)shadow.position.y=deck+.006
  const extras=tabletop[item.name]
  if(!extras)continue
  for(const prop of city.children){
   if(!extras.includes(prop.name))continue
   const p=prop.position,h=p.y-y
   if(h>.46&&h<2.21&&hypot(p.x-x,p.z-z)<1.08)p.y-=shift
  }
 }
}
// Model origins often include a tail, a pack or an instrument. Follow
// the actual footprint as the neighbour turns to face a visitor.
const profiles=new WeakMap(),contacts=new WeakMap()
function profile(g){
 if(profiles.has(g))return profiles.get(g)
 const pos=g.attributes.position,cut=g.boundingBox.min.y+.0043
 let left=Infinity,right=-Infinity,front=-Infinity,back=Infinity
 for(let i=0;i<pos.count;i++){
  if(pos.getY(i)>cut)continue
  left=min(left,pos.getX(i));right=max(right,pos.getX(i))
  front=max(front,pos.getZ(i));back=min(back,pos.getZ(i))
 }
 const p={x:(right+left)*.5,z:(front+back)*.5,w:max(.261,(right-left)*.5+.139),d:max(.215,(front-back)*.5+.184)}
 profiles.set(g,p)
 return p
}
// A contact oval cannot span two treads. Limit the area that sweeps
// around the shoes to the supported part of a terraced floor.
function fitPatch(probe,person,surface,p){
 if(!probe)return 1
 const {x,z}=person.position
 const span=(hypot(p.x,p.z)+max(p.w,p.d))*person.scale.x
 for(const f of [1,.88,.74,.62,.5,.4]){
  let ok=true
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8
   const h=probe(x+sin(a)*span*f,z+cos(a)*span*f,surface+.007)
   if(h==null||surface-h>.019||h-surface>.089){ok=false;break}
  }
  if(ok)return f
 }
 return .34
}
export function shadowOf(person){return contacts.get(person)?.shadow}
export function followSoles(person){
 const contact=contacts.get(person)
 if(!contact)return
 const {shadow,x,z}=contact,a=person.rotation.y,c=cos(a),s=sin(a)
 shadow.visible=person.visible
 shadow.position.x=person.position.x+x*c+z*s
 shadow.position.z=person.position.z+z*c-x*s
 shadow.rotation.y=a
}
export function standOnDeck(city,id){
 const key=id>=50||id===0?'standard'+(id*7%10):id
 const floors=supportField(city,key),shadows=city.children.filter(m=>m.name==='ground')
 settleFurniture(city,floors,shadows)
 const tiers=city.children.some(m=>m.name==='p_bowl')?walkingDeck(city):null
 let count=0
 for(const person of city.children){
  if(!/^r_\d\d$/.test(person.name)||person.userData.motion==='commuter')continue
  const {x,y,z}=person.position
  let shadow=shadowOf(person)||shadows.find(s=>abs(s.position.x-x)<.14&&abs(s.position.z-z)<.154&&abs(s.position.y-y)<.12)
  let surface=floorAt(floors,x,y,z)
  if(surface==null){
   // A visitor belongs on nearby paving. A small search covers the narrow
   // end of a stand or a gap between adjacent steps.
   for(let j=1;j<22&&surface==null;j++){
    const r=j*.133
    for(let i=0;i<18;i++){
     const a=i*Math.PI/9,u=x+r*sin(a),v=z+r*cos(a),h=floorAt(floors,u,y,v)
     if(h==null||abs(h-y)>.49)continue
     if([[.146,0],[-.146,0],[0,.146],[0,-.146]].some(([sx,sz])=>{const w=floorAt(floors,u+sx,h,v+sz);return w==null||abs(w-h)>.18}))continue
     person.position.x=u;person.position.z=v;surface=h;break
    }
   }
  }
  if(surface==null)throw Error('Missing resident surface '+id+' '+person.name+' '+[x,y,z].join(','))
  const foot=person.geometry.boundingBox.min.y*person.scale.y
  person.rotation.set(0,person.rotation.y,0,'YXZ')
  person.position.y=surface-foot-.0025
  person.userData.sole=surface
  if(person.origin)person.origin.copy(person.position)
  if(!shadow&&person.userData.outer&&shadows.length){
   // These houses and neighbours are appended after the inner square
   // has been drawn. Reuse a decal from that same village.
   shadow=shadows[0].clone()
   shadow.scale.set(1,1,1)
   shadow.rotation.set(0,person.rotation.y,0)
   shadow.userData.outer=true
   city.add(shadow)
  }
  if(shadow){
   const p=profile(person.geometry),fit=fitPatch(tiers,person,surface,p)
   contacts.set(person,{shadow,x:p.x*person.scale.x*fit,z:p.z*person.scale.z*fit})
   shadow.position.y=surface+.007
   shadow.scale.set(p.w*person.scale.x*fit,1,p.d*person.scale.z*fit)
   followSoles(person)
  }
  count++
 }
 city.updateMatrixWorld(true)
 return city
}
export function inspectFoot(floors,m){
 const bottom=m.position.y+m.scale.y*m.geometry.boundingBox.min.y
 const actual=floorAt(floors,m.position.x,bottom,m.position.z,false)
 return {actual,bottom,gap:actual==null?null:bottom-actual}
}


// A local-space index of the real upper faces, including the arrival jetty.
// It is created for detailed streets only. Followers can then sample a height
// after sidestepping the player without doing any raycasts in the render loop.
export function walkingDeck(city,deck){
 const bins=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),up=new T.Vector3()
 const step=1.62,cell=n=>Math.floor(n/step),key=(i,j)=>i*8192+j
 const meshes=city.children.filter(m=>supported.test(m.name))
 if(deck)meshes.push(deck)
 for(const mesh of meshes){
  mesh.updateMatrix()
  const g=mesh.geometry,p=g.getAttribute('position'),index=g.index
  const read=(v,i)=>v.fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(mesh.matrix)
  for(let i=0,n=index?.count??p.count;i<n;i+=3){
   read(a,i);read(b,i+1).sub(a);read(c,i+2).sub(a)
   up.crossVectors(b,c)
   if(up.y<1e-9||up.y<.43*up.length())continue
   const h=1/up.y,tri=[a.x,a.y,a.z,b.y,c.y,-c.z*h,c.x*h,b.z*h,-b.x*h]
   const x0=cell(a.x+min(0,b.x,c.x)),x1=cell(a.x+max(0,b.x,c.x))
   const z0=cell(a.z+min(0,b.z,c.z)),z1=cell(a.z+max(0,b.z,c.z))
   for(let u=x0;u<=x1;u++)for(let v=z0;v<=z1;v++){
    const k=key(u,v)
    if(bins.has(k))bins.get(k).push(tri)
    else bins.set(k,[tri])
   }
  }
 }
 function at(x,z,y){
  const cellFaces=bins.get(key(cell(x),cell(z)))
  if(!cellFaces)return null
  let best=-Infinity
  for(const f of cellFaces){
   const dx=x-f[0],dz=z-f[2],u=f[5]*dx+f[6]*dz,v=f[7]*dx+f[8]*dz
   if(u< -1e-8||v< -1e-8||u+v>1.00000001)continue
   const h=f[1]+f[3]*u+f[4]*v
   if(h<=y+.428&&h>=y-.46&&h>best)best=h
  }
  return best===-Infinity?null:best
 }
 return at
}
