import {group,sin,cos,pi,tau} from './structures.mjs'
import {raiseMonument} from './monuments.mjs'
import {stories,hasGame,newTerrain} from './chapters.mjs'
import {plan,hub} from './itineraries.mjs'
import {fitControl,moveControl} from './control-mounts.mjs'
import {controlKey} from './workshops.mjs'
import {railKey,localTrain} from './transit.mjs'
const pavilions=[
 ['m_airpost','clock','m_tunestudio','gate'],
 ['p_lift','m_airpost','p_hall','clock'],
 ['p_stall0','p_stall1','p_stall2','p_fountain'],
 ['spire','m_leafbook','clock','terrazzo'],
 ['terrazzo','m_ribbonwear','spire','m_airpost'],
 ['m_tunestudio','canopy','p_hall','m_leafbook'],
 ['m_citruscafe','p_stall1','p_stall0','m_leafbook'],
 ['schooner','m_airpost','gate','p_stall2'],
 ['m_leafbook','m_airpost','m_ribbonwear','house'],
 ['p_fountain','terrazzo','m_citruscafe','p_lift']
]
const wares=[
 ['m_terminal','m_bench','m_chime','m_lantern'],
 ['m_bench','m_parcel','m_computer','m_parcel'],
 ['m_watercan','m_treepot','m_tote','m_lantern'],
 ['m_terminal','m_computer','m_bench','m_cafeseat'],
 ['m_lantern','m_terminal','m_tote','m_parcel'],
 ['m_marimba','m_drum','m_piano','m_harp'],
 ['m_kettle','m_treepot','m_cafeseat','m_tote'],
 ['m_bench','m_lantern','m_parcel','m_watch'],
 ['m_bookshelf','m_computer','m_bench','m_bookshelf'],
 ['m_watercan','m_lantern','m_kettle','m_watch']
]
const scales={p_lift:.63,p_hall:.415,spire:.677,schooner:.46,terrazzo:.92,gate:.89,p_fountain:1.14,m_terminal:2.75,m_parcel:2.14,m_watch:3.1,m_lantern:1.88,m_watercan:1.74,m_kettle:1.45,m_tote:1.64}
function create(lib,root,id,x,y,z,s=1,a=0,motion='',tilt=0,lean=0){
 const m=lib[id].clone()
 m.position.set(x,y,z);m.rotation.set(tilt,a,lean,'YXZ')
 if(Array.isArray(s))m.scale.set(...s);else m.scale.setScalar(s)
 if(motion)m.userData.motion=motion
 root.add(m);return m
}
function gangway(add,a,b){
 let [x,y,z,r]=a,[u,v,w,R]=b
 if(v<y)return gangway(add,b,a)
 let angle=Math.atan2(u-x,w-z),h=v-y,span=Math.hypot(u-x,w-z)-r-R
 const inset=h/(span+1.64)>.285?.376:.652
 const L=span+2*inset
 let len=Math.hypot(L,h)
 let stairs=h/L>.285,n=stairs?Math.ceil(h/1.45):Math.ceil(len/11.8)
 for(let j=0;j<n;j++){
 let p=(j+.5)/n,d=r-inset+L*p
 let m=add(stairs?'h_stairs':'slip',x+sin(angle)*d,y+.061+h*p,z+cos(angle)*d,stairs?[.94,h/(1.2*n),L/(3*n)]:[.97,1,len/(10*n)],angle,'',stairs?0:-Math.atan2(h,L))
 m.userData.walkway=true
 }
}
export function tokenPositions(id){
 if(id===0)return [[-6.8,.07,-.11],[-26.1,-1.99,10.74],[22.05,1.62,10.33],[4.87,-2.95,29.118]]
 const {sites}=plan(id),f=id%10
 const row=sites.map(([x,y,z])=>[x-(f===2||f===3?2.34:1.21),y+.042,z+1.33])
 if(f===2||f===3)for(let [x,y,z] of sites.slice(0,f===2?4:2))row.push([x+.52,y+.042,z+1.33])
 return row
}
export function addTokens(lib,city,d,pack){
 const id=d.id,f=id%10
 for(let [i,[x,y,z]] of tokenPositions(id).entries()){
 let base=create(lib,city,'h_plinth',x,y,z,.88)
 base.userData.control=i
 let m=create(lib,city,controlKey(f,i%4),x,y+2.14,z,.87,0,[2,3,4,5,6].includes(f)?'bob':'')
 m.userData.control=i;m.userData.tag=true
 fitControl(pack,base,m,f)
 }
}
export function reflect(city,lib,id,g,won=false){
 if(!g||!hasGame(id)||!city)return
 let f=id%10
 for(let m of city.children.slice()){
 if(m.userData.clearStar){city.remove(m);continue}
 if(!m.userData.tag)continue
 let i=m.userData.control,bit=g.bits[i],z=0
 if(f===0||f===1)z=-g.state[i]*pi/2
 if(f===2){
 bit=g.matched.includes(i)
 const original=lib[controlKey(2,g.order[i])]
 m.geometry=original.geometry;m.name=original.name;m.userData.id=original.name;m.userData.title=original.userData.title
 m.rotation.y=g.visible[i]?0:pi
 }
 if(f===3)bit=g.stars.includes(i)
 if(f===6)m.scale.setScalar(.75+Math.min(g.state[i],3)*.14)
 if(f===4)m.scale.setScalar(bit?1.17:.76)
 if(f===9){
 let h=.155+.87*g.amount[i]/g.caps[i]
 m.scale.y=h
 }
 if(f===7)z=pi/2*-i
 m.rotation.z=z
 moveControl(m)
 if(bit){
 let [x,y,z]=tokenPositions(id)[i]
 let star=create(lib,city,'h_burst',x,y+4.3,z,.56,0,'bob')
 star.userData.clearStar=true;star.userData.control=i
 }
 }
 if(won||g.done)create(lib,city,'h_win',0,stories[id].family===1?23:18.4,-9,1,0,'ring').userData.clearStar=true
 city.updateMatrixWorld(true)
}
export function harbor(lib,base,d,pack){
 const s=stories[d.id],{family:f,area:zone,id}=s
 const {sites,edges}=plan(id),all=[hub,...sites]
 const city=group(),shade=base.children.find(m=>m.name==='ground')
 const add=(...args)=>create(lib,city,...args)
 function sit(k,x,y,z,w=1,a=0,anim=''){
 let mesh=add(k,x,y+.018,z,w,a,anim)
 const b=mesh.geometry.boundingBox,sh=shade.clone()
 sh.position.set(x+.061,y+.012,z-.12);sh.rotation.y=a
 sh.scale.set(Math.max(.18,(b.max.x-b.min.x)*.534*w),1,Math.max(.2,(b.max.z-b.min.z)*.59*w))
 city.add(sh);return mesh
 }
 const land=([x,y,z,r])=>add('atoll',x,y,z,[r,.74*r,r])
 const npc=(j,x,y,z,a,w=1)=>sit('r_'+String((id*7+11*j+zone)%30+1).padStart(2,'0'),x,y,z,w,a,'hello')
 for(let a of all)land(a)
 for(let [a,b] of edges)gangway(add,all[a],all[b])
 raiseMonument(city,id,lib,pack,0,-.001,hub[2])
 const mat=shade.clone();mat.position.set(0,.012,-9);mat.scale.set(11.08,1,10.76);city.add(mat)
 // Keep a continuous colonnade clear in front of the moving centrepiece.
 for(let i of [-1,1]){
 sit('fanlight',i*6.21,0,1.13,.88,-i*.33)
 sit('m_bench',9.25*i,0,-2.68,.91,-i*1.08)
 npc(i+1,i*4.34,0,2.33,-i*.9,1.02)
 npc(i+21,i*8.6,0,-1,-i*.54,.87)
 // Place lanterns along the inner promenade, never in a bridge mouth.
 sit('buoy',i*5.319,0,.376,.96,i*.4)
 }
 if(f===1){
 add(railKey(id),0,0,0)
 for(let k=0;k<2;k++)for(let car=0;car<3;car++){
 let m=add('p_car'+k+(car===1?'1':'0'),0,0,0,1,0,'localTrain')
 Object.assign(m.userData,{route:id,car,phase:.08+k*.5})
 let [x,y,z,r,b]=localTrain(m,0);m.position.set(x,y,z);m.rotation.set(0,r,b,'YXZ')
 }
 }
 for(let [j,[x,y,z,r]] of sites.entries()){
 let d=(j+zone)%4
 const name=pavilions[f][d],item=wares[f][j]
 let size=(scales[name]||1)*(.71+r*.031)
 let k=sit(name,x-.45,y,z-2.87,size,.062*sin(id+j))
 if(name==='gate')k.position.y=y
 k.userData.site=j
 // Each island has its own merchant, produce, counter and a secondary arrangement.
 sit(item,x+3.42,y,z+.13,scales[item]||1,-.4)
 npc(j+4,x+2.02,y,z+2.21,-.5,1.06)
 if(f!==2&&f!==3)npc(j+12,x-3.54,y,z+.8,.65,.95)
 if((id+j)%2){
  // Do not put a banner post directly opposite a west-facing gangway.
  const postX=x-.61-4.75*cos(.08),postZ=z-4.78+4.75*sin(.08)
  const tight=edges.some(([a,b])=>{
   if(a!==j+1&&b!==j+1)return false
   const [u,,v]=all[a===j+1?b:a],t=(r-.652)/Math.hypot(u-x,v-z)
   return Math.hypot(x+(u-x)*t-postX,z+(v-z)*t-postZ)<1
  })
  sit('pennants',x+(tight?.48:-.61),y,z-4.78,.95,.08)
 }
 let green=zone===4?'m_treepot':zone===3?'palm':(['p_bed0','p_bed1','p_bed2','palm','m_treepot'][(id+j)%5])
 let shadeScale=green==='palm'?.81:1
 sit(green,x-4.91,y,z-1.32,shadeScale,.46)
 if(r>8.4){
 sit(zone===4?'p_bed'+(j%3):'m_treepot',x+4.92,y,z-2.35,.88,-.2)
 sit('buoy',x+4.52,y,z+3.54,.94)
 let h=[4,7,9].includes(f)
 if((h||j===zone%4)&&f!==1)add('cascade',x,y-.18,z+r-.48,r*.109,0)
 }
 if(f===2)add('p_bee',x+2.1,y+4.61,z-.15,.69,.35,'float')
 if(f===5)add('p_quaver',x-2.92,y+5.64,z-1.1,.78,0,'bob')
 if(f===8)sit('m_bookshelf',x-4.5,y,z+2.56,.93,.74)
 if(f===1)sit('p_signal',x-4.03,y,z+2.51,.9)
 }
 addTokens(lib,city,d,pack)
 const span=.94+.07*cos(id*2.23)
 if(zone===0)add('ribbon',0,-10.77,-9,[1.55*span,.88,1.55*span],0,'ring',.076)
 else add('h_aura'+zone,0,-10.83,-9,[span,.91,span],0,'ring',.091*sin(id))
 add('h_wisp'+zone,0,2,-9,1.09,0,'drift')
 for(let j=0;j<6;j++){
 let a=1.64+j*.53,r=37+(j%3)*4,z=-9+r*cos(a)
 let k=['liner','aerostat','glider','kite','ray'][(j+id+zone)%5]
 let scale=k==='aerostat'?1.44:k==='ray'?.76:1
 let y=16.4+9.7*sin(j*3.91+id*.56)
 if(!sites.some(([x0,h,z0,r0])=>Math.hypot(r*sin(a)-x0,z-z0)<r0+2&&y-h<12))add(k,r*sin(a),y,z,scale,a+.6,'float')
 }
 city.name=d.name;city.updateMatrixWorld(true)
 return city
}

