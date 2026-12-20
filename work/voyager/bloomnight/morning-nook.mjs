// Two places kept for the early shift. Every solid lies outside the walking ring.
import {porcelain} from './teatime.mjs'
import {midnightDial} from './east-window.mjs'
import {Yard,PI,tau,S,C,grp,draw,glow,mat,board,texture,halos,pool,tint} from './primitives.mjs'
const ink=0x143e50,wood=0x976247,teal=0x238d83,gold=0xeab767,cream=0xffedca,mint=0x9de9cf,rose=0xf48c83
export function morningNook(parent,town){
 if(town!==23)return
 const p=grp(parent),solid=new Yard(),lit=new Yard(),a=-2.27,r=5.98,x=r*S(a),z=-r*C(a)
 solid.in(x,0,z,-a,b=>{
  for(const s of [-1,1]){
   // Face each other, with the window behind the tea. The seat corners
   // clear the brass rim and the chair backs clear the suspended message.
   b.in(.546*s,0,.035,s*1.259,b=>{
    const frame=s<0?teal:0x548897
    for(const u of [-1,1])for(const v of [-1,1]){
     b.box(wood,u*.16,.23,v*.14,.045,.46,.045)
     b.box(gold,u*.16,.064,v*.14,.047,.012,.047)
    }
    for(let j=0;j<4;j++)b.box(frame,0,.478,-.18+j*.12,.41,.055,.107)
    for(let u of [-1,1]){
     b.box(wood,u*.165,.751,.18,.043,.578,.043)
     b.cyl(gold,u*.165,.979,.18,.033,.032,.013,12)
     b.ball(gold,u*.165,1.047,.18,.03,.026,.03,12)
     b.path(wood,[[u*.158,.239,-.135],[u*.158,.229,-.01],[u*.158,.239,.131]],.014,13,6)
    }
    for(let j=0;j<2;j++){
     b.box(frame,0,.79+j*.15,.18,.39,.09,.045)
     for(let u of [-1,1])b.ball(gold,u*.164,.79+j*.15,.152,.011,.011,.006,8)
    }
    b.ball(s<0?rose:cream,0,.532,.015,.182,.032,.15,20)
    if(s>0){
     b.box(0x9c92d4,.022,.577,.018,.19,.026,.19)
     b.box(0xffedce,.026,.58,.017,.184,.018,.181)
     b.box(0x7f78ba,.022,.592,.018,.19,.006,.191)
     b.box(cream,.021,.595,.037,.131,.006,.036)
     b.box(rose,-.027,.578,-.095,.015,.006,.056)
    }else{
     b.box(teal,0,.834,.223,.184,.319,.034)
     b.box(teal,0,.998,.185,.185,.038,.116)
     b.box(rose,0,.706,.242,.181,.014,.009)
     b.box(cream,0,.744,.242,.181,.014,.009)
     for(let i=0;i<7;i++)b.box(teal,-.08+.026*i,.655,.218,.014,.056,.013)
    }
   })
  }
  b.cyl(ink,0,.251,-.105,.032,.058,.5,10)
  b.cyl(wood,0,.522,-.105,.267,.267,.065,24)
  b.tor(gold,0,.559,-.105,.25,.012,false,28,5)
  // The tableware uses a spun profile below.
  b.tor(gold,0,.515,-.105,.268,.005,false,39)
  b.cyl(gold,0,.049,-.105,.067,.135,.063,23)
  b.tor(wood,0,.033,-.105,.114,.011,false,28)
 })
 for(const s of [-1,1]){
  const xx=x+s*.92*C(a),zz=z+s*.92*S(a)
  solid.cyl(teal,xx,.16,zz,.17,.12,.3,12)
  solid.tor(gold,xx,.307,zz,.17,.014,false,20,5)
  for(let j=0;j<3;j++){
   const dx=.09*S(j*2.1),dz=.09*C(j*2.1),h=.68+j*.08
   solid.rod(0x54a77c,[xx,.29,zz],[xx+dx,h,zz+dz],.012,6)
   for(let n=0;n<5;n++){const q=n*tau/5;lit.ball(j%2?mint:cream,xx+dx+.062*S(q),h+.055*C(q),zz+dz,.042,.05,.026,7)}
   lit.ball(gold,xx+dx,h,zz+dz-.02,.03,.033,.027,7)
  }
 }
 // The sign hangs from two hooks on the window, not from the seats.
 solid.in(x,0,z,-a,b=>{
   for(const side of [-1,1]){
     const X=.492*side
     b.rod(gold,[X,1.446,.021],[X,1.446,.142],.021,9)
     b.rod(wood,[X,1.449,.142],[X,1.291,.142],.013,9)
     b.ball(gold,X,1.313,.169,.023,.023,.012,9)
   }
   b.box(ink,0,1.185,.131,1.132,.352,.034)
 })
 draw(p,solid,mat({roughness:.77,metalness:.04}),'ふたりの朝の席')
 draw(p,lit,glow(),'窓辺の夜咲き')
 const map=texture(512,160,(c,w,h)=>{
  c.fillStyle='#124b57';c.fillRect(0,0,w,h);c.strokeStyle='#d8bc7b';c.lineWidth=5;c.strokeRect(5,5,w-10,h-10)
  c.fillStyle='#fff0cf';c.textAlign='center';c.font='27px "Yu Mincho",serif';c.fillText('おかえり。お茶、ふたりぶん。',w/2,64)
  c.fillStyle='#a9e8d3';c.font='16px "Segoe UI",sans-serif';c.fillText('WELCOME HOME. TEA FOR TWO.',w/2,114)
 })
 map.anisotropy=8
 board(p,x+.151*S(-a),1.185,z+.151*C(-a),-a,1.13,.353,map)
 halos(p,[[x,1.85,z,cream,.64],[x-.6,.7,z,mint,.39]],.48)
 pool(p,x,z,1.9,1.2,0xf8ca80,.24,.043)
 tint(p,.28)
 const vapour=porcelain(p,x,z,a),dial=midnightDial(p,x,z,a)
 return motion=>{dial(motion);vapour(motion.time)}
}
export function hotaruWelcome(ctx,town){
 if(town!==23)return ()=>{}
 let last=false,started=-100,state={talking:false,t:0,reduced:true}
 const wrapped=new Map()
 const update=frame=>{
  const who=ctx.state.talking===3266
  if(who&&!last)started=frame.time
  last=who;state={talking:who,t:frame.time-started,reduced:!!frame.player.reduced}
  const rig=ctx.figures()?.get(3266)?.rig
  if(!rig||wrapped.has(rig))return
  const act=rig.act
  // Keep the lowest shoe vertex on the floor during the tiny listening bow.
  const feet=[],positions=rig.body?.geometry.attributes.position
  if(positions)for(let i=0;i<positions.count;i++)if(positions.getY(i)<.1)feet.push(i)
  const animate=(t,args={})=>{
   const s=state,age=s.t
   const greeting=s.talking&&!s.reduced?Math.exp(-Math.pow((age-.72)/.48,2)):0
   const listening=s.talking&&!s.reduced?.014*S(age*1.73)*Math.min(1,age*.6):0
   act(t,{...args,breathe:(args.breathe??1)*.65,feel:Math.max(args.feel??0,s.talking?.64:.16),reply:(args.reply??0)*.48+greeting*.16})
   rig.g.rotation.x=greeting*.035+listening
   if(feet.length){
    const g=rig.g,rx=g.rotation.x,ry=g.rotation.y,sx=S(rx),cx=C(rx),sy=S(ry),cy=C(ry)
    let low=Infinity
    for(const i of feet)low=Math.min(low,cx*positions.getY(i)*g.scale.y+sx*(sy*positions.getX(i)*g.scale.x-cy*positions.getZ(i)*g.scale.z))
    g.position.y-=low
   }
  }
  wrapped.set(rig,{act,animate});rig.act=animate
 }
 update.dispose=()=>{
  for(const [rig,{act,animate}] of wrapped){
   if(rig.act===animate){rig.act=act;rig.g.rotation.x=0}
  }
  wrapped.clear()
 }
 return update
}

