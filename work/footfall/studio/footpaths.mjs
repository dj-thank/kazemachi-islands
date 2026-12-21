// Metres in the space of the active scene. The district root's transform
// is applied to the camera at the very end, including its heading and scale.
import {walkingDeck} from './footing.mjs'
import {railIntervals,footprint,hallPost} from './street-solids.mjs'
import {landing,quayPoint,addPaving} from './landing.mjs'
import {eachShop,stalls,streetLamps} from './market-day.mjs'
import {newTerrain} from './chapters.mjs'
import {RAIL,MARKET,HALL,shortName,flowerNames,voiceNames} from './places.mjs'
import {decks,transferFloor} from './port-terraces.mjs'
const {cos,sin,atan2,hypot,abs,round,max,min,PI:pi}=Math
const step=pi/6,bridgeAngle=step/2
const clamp=(x,a,b)=>max(a,min(b,x))
const ramp=(x,a,b,c,d)=>c+(d-c)*clamp((x-a)/(b-a),0,1)
const sq=x=>x*x
export const eye=1.63
export const stopsOnFoot=[
 {key:'market',name:'市場通り',note:'第二回廊',a:.37033,r:204.49,yaw:-pi/2-.37033+.126,pitch:.067},
 {key:'bridge',name:'風見橋',note:'時計のアーチ',a:bridgeAngle,r:248.45,yaw:-bridgeAngle,pitch:.225},
 {key:'trains',name:'空中歩廊',note:'列車の上',a:bridgeAngle,r:268.24,yaw:pi/2-bridgeAngle-.16,pitch:-.17},
 {key:'terrace',name:'外の回廊',note:'雲海を見渡す',a:bridgeAngle+.08,r:306.05,yaw:-pi/2-bridgeAngle-.08+.026,pitch:.16}
]
const points=[]
eachShop(({q,k,kind})=>{
 if(k===0||k===5||k===9){
  const a=q-.0095
  points.push({...stalls[kind],x:202.66*sin(a),z:202.66*cos(a),a})
 }
})
const lamps=streetLamps.map(({a},i)=>({s:sin(a),c:cos(a),planter:i%3!==2}))
const mascots=[-.272,-.201,-.117,-.05,-.014,.05,.122,.209].map(h=>[202.03*sin(.318+h),202.03*cos(.318+h)])
export function portPaths(){
 // Open sections of three concentric promenades. The distance in a spoke
 // uses its centre line (not its radial distance, which skews the stairs).
 const rings=[1,2,4].map((i,n)=>({r:decks[i][0],y:decks[i][1]+.26,ext:n?4.2:6.4}))
 const spokes=Array.from({length:12},(_,i)=>{let a=bridgeAngle+step*i;return {a,s:sin(a),c:cos(a)}})
 function ground(x,z){
  const r=hypot(x,z)
  if(r<202.18||r>307.55)return null
  const a=atan2(x,z)
  if(r<206.79){
   if(r<203.61)for(const [u,v] of mascots)if(sq(x-u)+sq(z-v)<1.4)return null
   if(r>205.07&&a>-.28&&a<1.11){
    for(const l of lamps){
     const u=l.c*x-l.s*z
     if(u< -1.85||u>.52)continue
     const v=l.s*x+l.c*z
     if((u*u+sq(v-207)<.24)||(l.planter&&abs(1.24+u)<.535&&v>205.54))return null
    }
   }
   return rings[0].y
  }
  if(r>=236.63&&r<=239.56){
   // The two clocks on the main interchange stand just inside the arc.
   if(abs(a-bridgeAngle)<.036){
    const u=x*spokes[0].c-z*spokes[0].s,v=x*spokes[0].s+z*spokes[0].c
    if(sq(abs(u)-5.73)+sq(v-236.49)<.49**2)return null
   }
   return rings[1].y
  }
  if(r>=304.64&&r<=307.55)return rings[2].y
  const spoke=spokes[(round((a-bridgeAngle)/step)+12)%12]
  const u=abs(x*spoke.c-z*spoke.s),v=x*spoke.s+z*spoke.c
  if(v<206.56||u>5.36)return null
  if(v<220.74)return u>5.11?null:transferFloor(v)
  if(v<236.73){
   if(u>3.03)return null
   return ramp(v,220.74,221.2,2.065,1.97)+ramp(v,228,228.56,0,.298)
  }
  if(v<249.45)return v>=249.157&&u>4.84?null:2.273
  if(u>4.84)return null
  if(v<256)return ramp(v,249.44,256,2.27,5.71)
  if(v<281)return 5.71
  if(v<297.55)return ramp(v,281,297.5,5.71,-11.99)
  if(u>3.48)return null
  return ramp(v,303.75,304.51,-11.99,-11.74)
 }
 function name(x,z){
  const r=hypot(x,z),a=atan2(x,z)
  return r<207.1?(a<-.22||a>1.03?'第二回廊':'市場通り'):r<222?'風見階段':r<240?'第三回廊':r<250?'風見橋':r<297.7?'空中歩廊':'外の回廊'
 }
 function spawn(key){
  const loc=stopsOnFoot.find(p=>p.key===key)||stopsOnFoot[0]
  return {x:loc.r*sin(loc.a),z:loc.r*cos(loc.a),yaw:loc.yaw,pitch:loc.pitch}
 }
 function interact(p){
  let best,rank=1e6
  for(const stand of points){
   const x=stand.x-p.x,z=stand.z-p.z,d=hypot(x,z)
   const facing=(x*sin(p.yaw)-z*cos(p.yaw))/max(.01,d)
   if(d>14||facing<.35&&d>3.6)continue
   const score=d+7*(1-facing)
   if(score<rank){rank=score;best={label:stand.name+'へ',district:stand.id,number:stand.id+1,color:stand.color}}
  }
  return best
 }
 const actors=mascots.map(([x,z],i)=>({id:-1,i,kind:[3,6,1,4,7,2,10,8][i],visible:true,point:{x,y:rings[0].y,z},person:true}))
 return {id:-1,rings,spokes,points,ground,name,spawn,interact,actors}
}

// The supplied atoll mesh has its top at local y=0. A gangway may consist
// of several rotated pieces. Use the same axes as the rendered geometry.
export function townPaths(d,city){
 const id=d.id,pads=[],paths=[],walls=[],points=[],stages=[],places=[],spirals=[],discs=[]
 const place=shortName[id]||d.name
 let market=null,monument=null
 const disc=(x,y,z,r,street)=>pads.push({x,y,z,r,street})
 const circle=(x,z,r,y,high=3)=>walls.push({x,z,r,y,high})
 const box=(x,z,w,l,a,y,h=3)=>walls.push({x,z,w,l,s:sin(a),c:cos(a),y,high:h})
 const target=(m,label,r=4.2)=>points.push({x:m.position.x,z:m.position.z,y:m.position.y,obj:m,label,r})
 city.updateMatrixWorld(true)
 for(const m of city.children){
  const {x,y,z}=m.position,o=m.userData,n=m.name,a=m.rotation.y,k=m.scale.x
  if(n==='atoll'){
   if(!o.outlying)disc(x,y,z,k,o.street)
   if(o.bazaar){
    market=o.bazaar
    for(const w of market.bounds)if(w.y<y+2)box(w.x,w.z,w.hw+.14,w.hd+.14,w.a,w.y,w.h)
   }
   if(o.street==='旅の工芸広場')circle(x,z,3.21,y,9.6)
   continue
  }
  if(n==='ground'||n==='cascade'||n==='ribbon')continue
  if(/^h_\d{3}$/.test(n)&&!o.motion&&o.sculpture!=null&&abs(x)<.01&&abs(z+9)<.01){
   monument=footprint(m.geometry);continue
  }
  if(n==='slip'||n==='h_stairs'||n==='p_board'){
   const stair=n==='h_stairs',platform=n==='p_board'
   const U=m.matrix.elements
   const v=hypot(U[8],U[10]),s=U[8]/v,c=U[10]/v
   const slope=stair?.4*m.scale.y/v:U[9]/v
   if(o.branch&&!stair&&!platform)for(const side of [-1,1])for(const [lo,hi] of railIntervals(o.branch,side)){
    const mid=(lo+hi)*.5*v
    box(x+c*side*1.684*k+s*mid,z-s*side*1.684*k+c*mid,.221,(hi-lo)*.5*v+.115,a,y+slope*mid-.174,1.47)
   }
   if(platform)for(const side of [-1,1])for(const end of [-1,1])circle(x+side*8*k*c+end*1.76*s*v,z+end*1.76*c*v-side*8*k*s,.431*k,y,1.8)
   paths.push({x,y,z,s,c,w:(platform?8.37:1.68)*k,l:v*(stair?1.5:platform?2.425:5),slope,stair,platform,join:o.branch==='branch'||o.branch==='quay',spiral:o.branch==='spiral',edge:!platform&&!o.branch})
   continue
  }
  if(/^p_disc\d$/.test(n))discs.push({x,y,z,k,mesh:m,read:null})
  if(n==='stage'){stages.push({x,y,z,k,h:m.scale.y,mesh:m,read:null});continue}
  if(n==='p_keys'){paths.push({x:0,y:3.534,z:30.68,s:0,c:1,w:2.48,l:4.245,slope:-.209,keys:true});continue}
  if(n==='p_bowl'){
   for(let j of [0,1,-1])paths.push({x:16.82*j,y:2.849,z:j?4:20.82,s:j,c:j?0:1,w:1.44,l:6.22,slope:.24,stair:true,aisle:true})
   continue
  }
  if(Number.isInteger(o.control))target(m,'仕掛けを動かす',4)
  if(o.action==='pick'&&n!=='p_bee')target(m,flowerNames[o.flower]+'を摘む',4.2)
  if(o.action==='wreath')target(m,'花輪を見る',4.7)
  if(Number.isInteger(o.note))target(m,voiceNames[o.note]+'を鳴らす',4.5)
  if(o.action==='platform')target(m,'乗り場へ',5.2)
  if(n==='p_lift'&&id===RAIL){
   target(m,'ホームを移る',5.8)
   spirals.push({x,y,z,turn:o.turn})
  }
  if(/^(m_(citruscafe|leafbook|airpost|tunestudio|ribbonwear)|p_stall\d|kiosk)$/.test(n)){
   const [label,panel]=n==='m_airpost'?['空の便・配達','jobs']:n==='m_tunestudio'?(id===HALL?['楽器店に入る','shop']:['街の遊び','play']):['お店に入る','shop']
   places.push({label,panel,x,y,z,r:n==='kiosk'?3.6:5.7,obj:m})
  }
  if(n==='装いの飾り台')circle(x,z,.813,y,1.92)
  else if(n==='panel')box(x,z,2.466,.342,a,y-1.12,3.8)
  else if(n==='crown')circle(x,z,12.93,y,4.12)
  else if(n==='p_fountain')circle(x,z,3.48*k+.152,y)
  else if(n==='talk')circle(x,z,2.57*k,y,1.41)
  else if(n==='p_foot'||n==='canopy')circle(x,z,(n==='p_foot'?.37:.187)*k+.155,y,2.71)
  else if(n==='pennants')for(const side of [-1,1])circle(x+side*cos(a)*5*k,z-side*sin(a)*5*k,.246,y,3.9)
  else if(n==='p_pavilion'){
   for(let i=0;i<3;i++)for(const side of [-1,1])circle(x+side*k*(9.4+1.65*i),z+k*11*(i/7)**2,1.43*k,y,12)
  }else if(n==='p_hall'){
   if(k<.7)box(x,z,8.501*k+.169,2.76*k+.17,a,y,5*k)
   else for(const i of [-2,-1,1,2])for(const side of [-1,1])circle(x+i*3.4*k,z+hallPost(i,side)*k,.477,y,3.71)
  }else if(n==='totem'||n==='clock'||n==='pointer'){
   circle(x,z,(n==='totem'?.861:.55)*k+.19,y,3.9)
   if(n==='totem')box(x,z,.84*k,.821*k,a,y,2)
   else box(x,z,(n==='clock'?1.88:1.61)*k,.376*k,a,y,2.25)
  }
  else if(n==='gate'||n==='p_arch'){
   for(const sign of [-1,1]){
    const arm=sign*(n==='gate'?2.082:3.87)*k
    circle(x+arm*cos(a),z-arm*sin(a),.59*k+.22,y,5.2)
   }
  }else if(n==='p_lift')circle(x,z,(id===RAIL?1.086:3.993)*abs(k),y,8*abs(k))
  else if(n==='p_pier')circle(x,z,.82*k,y,6.33)
  else if(n==='p_signal'||n==='palm'||n==='fanlight'||n==='buoy')circle(x,z,.46*k+.19,y,4)
  else if(n.startsWith('r_'))circle(x,z,.34*k+.191,y,1.96*k)
  else if(/^landmark_/.test(n))circle(x,z,9.19*k+.28,y,13)
  else if(/^h_(?:core|base|plinth)/.test(n))circle(x,z,1.36*k+.25,y,3)
  else if(/^(?:m_|p_bed|p_stall|kiosk|office|house|spire|terrazzo|schooner|car|sofa)/.test(n)){
   const b=m.geometry.boundingBox
   if(!b||b.max.y*m.scale.y<.26||n==='m_watch')continue
   const w=(b.max.x-b.min.x)*k/2,l=(b.max.z-b.min.z)*m.scale.z/2
   const u=(b.min.x+b.max.x)*k/2,v=(b.min.z+b.max.z)*m.scale.z/2
   if(n!=='office'&&(w>4||l>4)){circle(x,z,min(3.34,(w+l)*.38)+.24,y,9);continue}
   const inset=/^m_(?:citruscafe|airpost|ribbonwear|tunestudio|leafbook)|p_stall/.test(n)?.14:.04
   box(x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a),max(.12,w-inset)+.21,max(.1,l-inset)+.21,a,y,b.max.y*m.scale.y)
  }
 }
 if(newTerrain(id)&&!monument)circle(0,-9,8.81,0,16)
 addPaving(id,pads,paths,walls)
 const cart=landing(id)
 if(cart){
  const [x,z]=quayPoint(cart,-3.48,-.16)
  places.push({x,z,y:0,label:'屋台で買い物',panel:'shop',r:4.4,obj:{name:'fruit_cart'}})
 }
 const ground=(x,z,prior)=>{
  let high=-Infinity,lip=-Infinity,joins=0
  for(const v of pads){
   const a=x-v.x,b=z-v.z
   if(a*a+b*b>sq(v.r)+1e-8||prior!=null&&v.y-prior>=.55)continue
   if(a*a+b*b<=sq(v.r-.225))high=max(high,v.y)
   else{
    // The atolls are 96-sided meshes. Check the real chord at the lip,
    // where an inclined gangway can meet the deck between two vertices.
    const angle=abs(atan2(a,b))%(pi/48)-pi/96
    if(hypot(a,b)*cos(angle)<=v.r*cos(pi/96)+.0000001){lip=max(lip,v.y);joins++}
   }
  }
  if(joins>1)high=max(high,lip)
  // Stairs have two floors at the same x,z. Select a reachable tread
  // using the incoming foot height, including at the wrap between 35 and 0.
  for(const stair of spirals){
   const a=(x-stair.x)*stair.turn,b=z-stair.z,r2=a*a+b*b
   if(r2<1.02||r2>3.85*3.85)continue
   const phase=atan2(a,b)*18/pi
   // Both tread polygons include their radial seam. Pick the upper one.
   const nearest=round(phase+1e-6),n=(36+nearest)%36
   if(r2*sq(cos((phase-nearest)*pi/18))>sq(3.833))continue
   const h=stair.y+.095+.194*n
   if(r2>3.43*3.43&&n>2){if(n<=10&&prior!=null&&prior<stair.y+1.65)return null;continue}
   if(prior==null||abs(h-prior)<=.38){
    high=max(high,h)
   }else if(n===0&&prior>6.83&&b>1.026&&b<3.53){
    high=max(high,stair.y+6.959)
   }
  }
  for(const p of paths){
   const u=x-p.x,v=z-p.z
   const len=u*p.s+v*p.c,lateral=abs(u*p.c-v*p.s)
   // At an open landing, a person may use the very edge of the solid
   // polygon. The normal setback from an unguarded cliff would otherwise
   // cut a narrow impassable strip across the end of a short staircase.
   if(lip!==-Infinity&&!p.platform&&!p.spiral&&lateral<=p.w-.284&&
      abs(len)>=p.l-.044&&abs(len)<p.l+.455&&
      abs(lip-p.y-p.slope*clamp(len,-p.l,p.l))<.474)high=max(high,lip)
   // Allow a tiny overlap between adjacent rail spans only where
   // no other floor exists. At an open end use the landing itself.
   const margin=p.aisle?(len<0?.135:.1805):p.platform?-.191:p.spiral?-.006:p.stair&&!p.aisle&&len<0?p.l*(.0535/1.5):high===-Infinity?.00001:1e-9
   if((p.keys?z<26.338||z>(x>.425?35.024:35.095):abs(len)>p.l+margin)||lateral>p.w+(p.keys?.351:p.aisle?.982:.175))continue
   let h=p.y+p.slope*clamp(len,-p.l,p.l)
   if(p.keys&&lateral>1.74&&z<28)return null
   const clear=p.aisle?min(clamp(1.19+.0914*(len+5.35),1.099,1.78),(16.82+len)*.112):p.spiral&&len>.16?p.w-.018:p.keys&&z<28?1.755:p.w-.284
   if(p.aisle&&lateral>clear&&abs(h-(prior??h))<1.45)return null
   if(lateral>clear){
    // Do not let the path finder enter a bridge sideways through the handrail.
    if((p.edge||p.keys)&&(prior==null||prior>h-1.78&&prior<h+1.08))return null
    // Where open branches share a corner, the higher slab carries it.
    if(p.join&&lateral<=p.w+.02&&abs(h-(prior??h))<.46)lip=max(lip,h)
    continue
   }
   if(p.keys){
    const dz=z-26.71
    h=4.366-.151*clamp(Math.round(dz/.722),0,11)
    // The shorter black keys project above the treads, including the joint.
    const note=clamp(Math.round((dz-.308)/.722),0,11)
    if(x<=.425&&abs(dz-.308-note*.722)<.135&&![1,5,8].includes(note))h=max(h,4.5285-note*.151)
   }
   if(p.stair&&!p.aisle){
    // Six visible horizontal treads. Keep the player's feet on the same
    // tread as the drawn nosing on ascent and descent.
    const index=clamp(Math.floor(3*(len/p.l+1)+.107),0,5)
    h=p.y+(.2*index-.4945)*(p.slope*p.l/.6)
   }
   if(p.aisle)h=1.568+.16*clamp(Math.round((len+5.35)/.667),-1,17)
   if(prior!=null&&h-prior>.61){if(p.keys&&h-prior<2.31)return null;continue}
   if(lip>h&&lip<h+.55)h=lip
   high=max(high,h)
  }
  if(high<lip&&lip<high+.55)high=lip
  if(high===-Infinity||monument&&monument(x,z+9))return null
  // At a split-level join a taller island can occupy the space from the
  // toes to the eyes. The promenade must not run through its outer wall.
  for(const v of pads){
   if(v.y<=high+.694||v.y>high+1.93+v.r*.71)continue
   const rise=max(0,v.y-high-1.93)
   if(sq(x-v.x)+sq(z-v.z)<sq(max(0,v.r+.13-rise*1.014)))return null
  }
  for(const s of stages){
   const v=hypot(x-s.x,z-s.z)/s.k
   // The raised stage consists of a bevel and a second tier. On its
   // outer ring a linear ramp can place a foot above the actual edge.
   if(v<4.92){
    s.read??=walkingDeck({children:[s.mesh]})
    const floor=s.read(x,z,s.y+s.h*.31)
    if(floor!=null)high=max(high,floor)
   }
  }
  for(const s of discs){
   const dx=x-s.x,dz=z-s.z
   if(sq(dx)+sq(dz)>sq(1.526*s.k))continue
   s.read??=walkingDeck({children:[s.mesh]})
   const floor=s.read(x,z,s.y+s.k*.185)
   if(floor!=null)high=max(high,floor)
  }
  for(const w of walls){
   if(w.y>high+1.96||w.y+w.high<high+.235)continue
   const dx=x-w.x,dz=z-w.z
   if(w.r?dx*dx+dz*dz<w.r*w.r:abs(dx*w.c-dz*w.s)<w.w&&abs(dx*w.s+dz*w.c)<w.l)return null
  }
  return high
 }
 function spawn(key){
  let [x,z,yaw,pitch]=id===MARKET?[0,15.14,0,.133]:id===RAIL?[0,26.92,0,.23]:id===HALL?[0,12.35,0,.139]:newTerrain(id)?[0,3.59,0,.21]:[0,25.26,0,.124]
  const pad=landing(id)
  if(pad&&key!=='inside'){x=pad.x+pad.s*.46;z=pad.z+pad.c*.46;yaw=-pad.a;pitch=.182}
  let y=undefined
  if(key==='gate'&&id===MARKET){z=31.25;pitch=.09}
  if(key==='upper'&&id===RAIL){z=17.26;pitch=.045;y=7.45}
  if(key==='lower'&&id===RAIL){z=25.23;y=.431}
  if(ground(x,z,y)!=null)return {x,z,yaw,pitch}
  // Also keep an unblocked start if another district replaces its decor.
  for(const p of pads)for(let i=0;i<24;i++){
   const a=i*step*.5,u=p.x+sin(a)*p.r*.62,v=p.z+cos(a)*p.r*.62
   if(ground(u,v,p.y)!=null)return {x:u,z:v,yaw:-a,pitch:.1}
  }
  throw Error('No open landing in '+place)
 }
 function interact(p){
  let best,rank=1e6
  for(const t of (places.length?allPoints:points)){
   const x=t.x-p.x,z=t.z-p.z,len=hypot(x,z)
   if(len>t.r||abs(t.y-p.floor)>(t.obj.name==='p_lift'?8:2.64))continue
   const aim=(x*sin(p.yaw)-z*cos(p.yaw))/max(.01,len),score=len+(1-aim)*3
   if(aim<.4&&len>1.45)continue
   if((!t.panel||!best||best.panel)&&score<rank){rank=score;best=t}
  }
  return best
 }
 const allPoints=[...points,...places]
 return {id,market,pads,paths,walls,points,places,ground,spawn,name:(x,z)=>pads.find(p=>p.street&&sq(p.x-x)+sq(p.z-z)<p.r**2)?.street||place,interact}
}

export function walker(level,key){
 const p={x:0,z:0,floor:0,height:0,speed:0,up:0,vx:0,vz:0,distance:0,jump:0}
 function reset(pose=level.spawn(key)){
  const g=level.ground(pose.x,pose.z,pose.floor)
  if(g==null)throw Error('Invalid walking surface')
  Object.assign(p,{x:pose.x,z:pose.z,yaw:pose.yaw,pitch:pose.pitch,floor:g,up:0,jump:0,height:g+eye,distance:0})
  stop()
 }
 function stop(){p.vx=p.vz=p.speed=0}
 function turn(x,y){
  p.yaw=(p.yaw+x)%(2*pi)
  p.pitch=clamp(p.pitch+y,-1.48,1.48)
 }
 function jump(){
  if(p.jump>.001||p.up>0)return false
  p.up=4.72;return true
 }
 function slide(dx,dz){
  const h=level.ground(p.x+dx,p.z+dz,p.floor)
  if(h==null||abs(h-p.floor)>.64)return false
  p.x+=dx;p.z+=dz;p.floor=h;return true
 }
 function step(dt,forward,side,rush){
  const rate=(rush?6.94:3.29)/max(1,hypot(forward,side))
  const sn=sin(p.yaw),cs=cos(p.yaw)
  const dx=(forward*sn+side*cs)*rate,dz=(side*sn-forward*cs)*rate
  const startX=p.x,startZ=p.z
  // Substeps also protect against a slow rendering frame tunnelling through
  // the thin handrail between two platforms.
  for(let left=min(.132,dt);left>1e-7;){
   const h=min(1/100,left);left-=h
   const damp=1-Math.exp(-(forward||side?22:36)*h)
   p.vx+=(dx-p.vx)*damp;p.vz+=(dz-p.vz)*damp
   const u=p.vx*h,v=p.vz*h
   if(abs(u)+abs(v)>1e-7&&!slide(u,v)){
    // Project a movement against a curved wall, keeping its tangent.
    let shifted=false
    for(let i=1;i<=5&&!shifted;i++){
     const a=.277*i,c=cos(a),s=sin(a)
     for(const d of [1,-1]){
      if(slide((u*c-v*d*s)*c,(v*c+u*d*s)*c)){shifted=true;break}
     }
    }
   }
   p.jump+=p.up*h-6.35*h*h
   p.up-=12.7*h
   if(p.jump<=0){p.up=0;p.jump=0}
   const target=p.floor+eye
   p.height+=(target-p.height)*(1-Math.exp(-24*h))
  }
  const length=hypot(p.x-startX,p.z-startZ)
  p.speed=length/max(.001,dt);p.distance+=length
 }
 reset()
 return {p,reset,step,turn,jump,stop}
}

