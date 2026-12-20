// A real music box on the left-hand planter at each platform. The landing
// and its clear width are unchanged. One mechanism is active near the walker.
import {makeTownBox} from '../../../atelier/town-boxes.mjs'
import {PI,tau,S,C,grp,Yard,mat,glow,draw,free,tint,texture,board} from './primitives.mjs'
import {number,letters} from './air-tracks.mjs'
import {say} from './language.mjs'
const x=-5.96,y=1.5445,z=34.548

export function platformCabinet(ctx){
 let product=null,last=-1,rest=null
 function remove(){
  if(!product)return
  product.figure.root.removeFromParent()
  product.figure.dispose();free(product.root)
  product=null;rest=null;last=-1
 }
 function assemble(t,parent){
  const root=grp(parent,x,y,z)
  root.name='駅のオルゴール　'+number(t)
  root.rotation.y=PI/2
  const brass=new Yard(),dots=new Yard(),figure=makeTownBox(t)
  const stone=0x112438,warm=0xeca641,light=0xffefa3
  brass.cyl(stone,0,.045,0,.89,.94,.09,64)
  brass.cyl(warm,0,.108,0,.874,.874,.036,64)
  brass.cyl(stone,0,.149,0,.847,.854,.046,64)
  for(let i=0;i<64;i++){
   const a=tau*i/64
   dots.ball(i%4?0xe89746:light,.809*S(a),.173,.809*C(a),.018,.008,.018,6)
  }
  brass.box(warm,0,-.702,.964,2.418,.579,.076)
  brass.box(stone,0,-.702,1.002,2.38,.54,.03)
  draw(root,brass,mat({roughness:.32,metalness:.35}),'Plinth')
  draw(root,dots,glow(),'Ticket lights')
  const ink=texture(1024,224,(g,w,h)=>{
   g.fillStyle='#142842';g.fillRect(0,0,w,h)
   g.fillStyle='#90e4cf';g.fillRect(15,12,6,h-24)
   g.fillStyle='#ffdc91';g.font='bold 72px Georgia';g.fillText('KZ '+number(t),50,98)
   g.fillStyle='#fff6d6';g.font='bold 47px "Yu Gothic",Meiryo,serif';g.fillText('音の郵便局  /  SOUND POST',350,92,645)
   g.fillStyle='#bce7e7';g.font='italic 60px Georgia';g.fillText(letters[t].music,50,180,938)
  })
  board(root,0,-.702,1.019,0,2.34,.51,ink)
  figure.root.scale.setScalar(.86);figure.root.position.y=.172
  root.add(figure.root)
  figure.root.traverse(o=>{if(o.isMesh&&o.material.metalness>.6)o.material.metalness=.45})
  tint(root,.52);root.updateMatrixWorld(true)
  product={root,figure};last=t;rest=parent
 }
 function refresh(actual,off,time){
  const {level,runner,air,journey,hunt,trial,reduced}=actual
  if(off||air||journey||hunt||trial||!level?.q||!runner||!ctx.figures()?.root){
   if(product)product.root.visible=false
   return
  }
  const {u,v}=level.q.uv(runner.p.x,runner.p.z)
  const near=Math.hypot(u-x,v-z)
  if(near>22){if(product)product.root.visible=false;return}
  const t=ctx.state.t,parent=ctx.figures().root
  if(product&&(last!==t||rest!==parent))remove()
  if(!product)assemble(t,parent)
  product.root.visible=true
  if(near<12.7||Math.floor(time*6)!==product.step){
   product.step=Math.floor(time*6)
   product.figure.update(time,!!reduced)
  }
 }
 function aim(q,p){
  if(!product?.root.visible)return
  const {u,v}=q.uv(p.x,p.z),a=q.a+p.yaw,d=Math.hypot(u-x,v-z)
  if(d<5.27&&d>0&&((x-u)*S(a)-(z-v)*C(a))/d>.736)return {label:say('駅のオルゴールを聴く','Play the station music box'),night:'radio'}
 }
 function pose(){
  const {level,runner}=ctx.env.state(),q=level.q
  // Leave the brass title clear of the interaction button, including on touch.
  const distance=3.66
  runner.reset({...q.at(x+distance,z-.213,.0255),yaw:Math.atan2(-distance,-.213)-q.a,pitch:-.048})
 }
 return {refresh,aim,pose,remove}
}
