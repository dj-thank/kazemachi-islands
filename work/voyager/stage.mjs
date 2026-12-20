import {cover} from './cover-stage.mjs'
import {musicHall} from './theatre.mjs'
import {market,ticketHold} from './market.mjs'
import {airWorks} from './flight.mjs'
import {train} from './express.mjs'
import * as T from 'three'
import {V,group,courier,desk,paper} from './stationery.mjs'
import {mix,ramp} from './set.mjs'
const {PI:pi,sin,cos}=Math
export function art(ctx){
 const scene=ctx.port.scene
 return {get:(name,builder)=>{}}
}
function attach(cam,g,x,y,z,s,rz=0,rx=0,ry=0){
 const h=2*z*Math.tan(cam.fov*pi/360)
 g.position.copy(V(x*h*cam.aspect,y*h,-z).applyQuaternion(cam.quaternion).add(cam.position))
 g.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')))
 g.scale.setScalar(s)
}
export function decorate(ctx,r){
 const {ex,cam,scene}=r,{cur:c}=ex,p=ctx.props
 for(const w of [p.front?.body,p.send?.body,p.dayDesk?.desk,p.nightDesk?.desk,p.ticket])if(w)w.visible=false
 if(ctx.opt.cover){cover(ctx,r);return}
 train(ctx,r);market(ctx,r);airWorks(ctx,r);musicHall(ctx,r)
 if(!c)return
 const {lin:u,sec:t,name:n,at}=c
 if(n==='air'||n==='glide'||n==='send'){
  const use=n==='send'?(p.send??=courier(scene,false)):(p.front??=courier(scene))
  use.body.visible=true
  const drift=.052*sin(at*2.33)
  if(n==='air')attach(cam,use.body,-.217+.323*u+.042*sin(t*2),.173-.203*u+drift,79-50*u,4.69,-.148+.307*sin(t*2.2),.189*sin(t*3.24),pi+.376*sin(1.87*t))
  if(n==='glide')attach(cam,use.body,.117-.195*u+.65*u**5,-.023+drift-.34*u**6,29-13*u,4.69,.242*cos(at*2.3),.14+.29*sin(t*3),pi+.98*sin(2.28*t+.15)+u*3)
  if(n==='send')attach(cam,use.body,.03+.22*u+.081*sin(t*2.1),.047+drift+.14*u,12+227*u*u,3.77,.19*sin(t*2.1+.56),.08+.18*sin(t*3),pi-.39*sin(t*3.16))
  use.beat(at)
 }
 if(n==='desk'||n==='invite'||n==='reply'){
  const d=n==='reply'?(p.nightDesk??=desk(scene,true)):(p.dayDesk??=desk(scene))
  d.desk.visible=true;d.invitation.visible=n!=='desk'
  d.front.rotation.y=-.078+.18*(1-ramp(0,.56,t))
  d.front.position.x=.14*(1-ramp(0,.59,t))
  d.front.position.z=.17*(1-ramp(0,.55,t))
  d.front.position.y=.018+.048*(1-ramp(0,.34,t))
  d.invitation.position.x=-.03-.109*(1-ramp(0,.54,t))
  d.invitation.rotation.y=.039+.072*(1-ramp(0,.54,t))
  if(n!=='desk'){d.front.position.y=.016;d.front.position.x=-.155;d.front.position.z=-.134;d.front.rotation.y=-.118}
 }
 if(n==='ticket'){
  const card=p.ticket??=paper(scene,'ticket',1.037,0,0,0,0,false,.28).body
  if(!card.userData.hands){ticketHold(card);card.userData.hands=true}
  card.visible=true
  const enter=1-ramp(0,.176,u),exit=ramp(.82,1,u)
  attach(cam,card,-.013+.028*sin(t*2.19)-.024*exit,-.054-.762*enter-.759*exit,1.04+.021*cos(t*2.14),1,-.105+.052*sin(t*1.52)-.087*enter,.12-.278*enter,-.114+.053*sin(t))
 }
}

