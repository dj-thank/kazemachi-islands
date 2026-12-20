// The boxes are the very same mechanisms available in the 3D collection.
// Coordinates are measured from the pavement; no separate portrait scene.
import {makeTownBox} from '../../../atelier/town-boxes.mjs'
import {T,S,C,PI,tau,Yard,draw,grp,mat,glow,free,tint,pool,texture,board} from './primitives.mjs'
import {serveAt} from './milk-cart.mjs'
import {number} from './air-tracks.mjs'

export function listeningTable(parent,slot,t,night){
 const box=makeTownBox(t),pier=serveAt(slot),s=slot.side
 const u=pier.u,v=slot.v-(slot.k===4?.756:.873)*s,h=pier.h
 const root=grp(parent,u,h,v);root.rotation.y=-s*PI/2
 root.name='音の郵便局 · '+number(t)
 const timber=new Yard(),wires=new Yard(),lights=new Yard()
 const gold=0xd48d35,brass=0xf3bf66,ink=0x102838,wood=0x673226,ivory=0xffefd2
 const enamel=new T.Color(box.info.accent).getHex()
 const ring=(c,y,r,z,n=72)=>timber.cyl(c,0,y,0,r,r,z,n)
 pool(root,0,0,1.49,1.4,0x0b1020,.51,.002,T.NormalBlending)
 // Four turned legs, each meeting both the pavement and the circular bed.
 for(let j=0;j<4;j++){
  const a=tau*(j+.5)/4,x=.333*S(a),z=.333*C(a)
  timber.cyl(ink,x,.013,z,.062,.068,.026,12)
  timber.cyl(brass,x,.032,z,.051,.06,.016,16)
  timber.cyl(wood,x,.136,z,.039,.045,.204,14)
  timber.ball(gold,x,.095,z,.052,.031,.052,14)
  timber.cyl(gold,x,.211,z,.067,.055,.036,16)
  wires.rod(gold,[x,.152,z],[0,.082,0],.016,8)
 }
 timber.ball(ink,0,.082,0,.062,.041,.062,16)
 ring(wood,.234,.453,.056)
 ring(brass,.262,.462,.022)
 ring(ink,.365,.45,.19)
 ring(enamel,.357,.455,.148)
 ring(brass,.289,.461,.012)
 ring(brass,.433,.463,.014)
 ring(wood,.454,.489,.034)
 ring(ink,.477,.503,.014)
 ring(brass,.489,.496,.011)
 ring(ink,.501,.478,.015)
 for(let j=0;j<80;j++){
  const a=tau*j/80
  const x=.456*S(a),z=.456*C(a),size=j%5===0?.085:.041
  if(Math.min(a,tau-a)>.61){
   wires.rod(j%5?gold:ivory,[x,.404-size,z],[x,.413,z],j%5?.004:.008,6)
   if(j%5===0)lights.ball(0xffdc8b,x,.315,z,.012,.012,.012,8)
  }
 }
 // Small ivory dial, knurled knobs and the hand-painted number of the town.
 timber.box(wood,0,.358,.452,.52,.159,.061)
 timber.box(brass,0,.358,.488,.478,.139,.016)
 timber.box(ink,0,.358,.501,.459,.129,.012)
 const label=texture(448,134,(g,w,h)=>{
  g.fillStyle='#fff1c7';g.fillRect(0,0,w,h)
  g.fillStyle='#252846';g.textAlign='center';g.font='bold 86px Georgia'
  g.fillText('KZ  '+number(t),w/2,94)
  g.strokeStyle='#d99241';g.lineWidth=6;g.strokeRect(6,6,w-12,h-12)
 })
 board(root,0,.358,.51,0,.324,.103,label)
 for(let k of [-1,1]){
  for(let i=0;i<2;i++)timber.cyl(i?brass:gold,k*.199,.358,.511+i*.014,i?.027:.034,i?.027:.034,.026,20,0,0,PI/2)
  lights.ball(ivory,k*.199,.371,.54,.006,.01,.002,8)
 }
 draw(root,timber,mat({roughness:.46,metalness:.23}),'Lacquer')
 draw(root,wires,mat({roughness:.39,metalness:.3}),'Inlay')
 draw(root,lights,glow(),'Dial lights')
 const lamps=grp(root,0,.511,0),rim=new Yard()
 for(let j=0;j<36;j++)rim.ball(j%3?0xd8834c:0xffefa2,.46*S(tau*j/36),0,.46*C(tau*j/36),.014,.005,.014,8)
 draw(lamps,rim,glow(),'Clock marks')
 root.add(box.root)
 box.root.position.y=.5085;box.root.scale.setScalar(.49)
 // Give polished brass a local fill even in alleys that have no sky probe.
 box.root.traverse(o=>{if(o.isMesh&&o.material.metalness>.6)o.material.metalness=.48})
 tint(root,.415+night*.64)
 root.updateMatrixWorld(true)
 return {root,u,v,h,s,info:box.info,
  advance(time,still,level){
   box.update(time,still)
   lamps.rotation.y=still?0:time*.27
   lamps.scale.setScalar(still?1:1+.011*level)
  },
  dispose(){box.root.removeFromParent();box.dispose();free(root)}
 }
}
