import {person} from '../castbook/islands.mjs'
import {T,Yard,PI,tau,S,C,max,min,abs,grp,draw,glow,mat,pose,halos,repeat,free,tint,pool,V,rng,board,texture} from './primitives.mjs'
import {trinket} from './wind-up.mjs'
import {suite,palette,schemes} from './little-wishes.mjs'
import {wave,clamp,hump,mix,colors,topicFor} from './route.mjs'
import {CX,CZ} from './glass-front.mjs'
import {orchard,portal} from './canopy.mjs'
import {morningNook,hotaruWelcome} from './morning-nook.mjs'
const gold=0xffbd5f,cream=0xfff6de,teal=0x0f9393,soft=0x79e897,ink=0x163153,white=0xffecab
function musicBox(room,town,info){
 const table=grp(room,0,1.019,0),main=new Yard(),rim=new Yard(),red=0xd9633a
 main.cyl(ink,0,.034,0,1.49,1.534,.067,64)
 main.cyl(teal,0,.077,0,1.418,1.441,.039,64)
 for(let j=0;j<3;j++){
   const r=1.483-.05*j
   rim.ring(j===1?cream:gold,r,.096,.008,72,5)
 }
 for(let i=0;i<60;i++){
   const a=i*tau/60,long=i%5===0
   rim.box(long?white:gold,S(a)*1.331,.101,C(a)*1.331,.012,.012,long?.122:.058,a)
   if(long)main.cyl(red,1.46*S(a),.112,1.46*C(a),.033,.041,.046,6)
 }
 main.cyl(ink,0,.144,0,.582,.657,.198,36)
 rim.tor(gold,0,.189,0,.601,.019,false,42,6)
 main.cyl(gold,0,.264,0,.576,.602,.052,36)
 main.cyl(0x243775,0,.312,0,.53,.556,.052,36)
 main.cyl(teal,0,.345,0,.51,.519,.021,36)
 for(let j=0;j<12;j++){
   const a=j*tau/12
   rim.ball(white,.573*S(a),.254,.573*C(a),.029,.027,.029,6)
 }
 draw(table,main)
 draw(table,rim,glow())
 if(town===23){
  const label=texture(512,110,(c,w,h)=>{
   c.fillStyle='#193b50';c.fillRect(0,0,w,h);c.strokeStyle='#efca80';c.lineWidth=5;c.strokeRect(4,4,w-8,h-8)
   c.textAlign='center';c.fillStyle='#ffedc5';c.font='30px "Yu Mincho",serif';c.fillText('朝 に 残 す 夜',w/2,43)
   c.fillStyle='#98e2cf';c.font='18px "Segoe UI",sans-serif';c.fillText('05:05  /  A WINDOW FOR TWO',w/2,84)
  })
  board(table,0,.058,-1.508,PI,.76,.163,label)
 }
 const head=grp(table,0,.355,0)
 const actor=person(head,info.n,{lite:false,expressive:true})
 actor.act(0,{breathe:0})
 head.updateWorldMatrix(true,true)
 // Measure in the plinth frame: world altitude must never become a foot offset.
 const bounds=new T.Box3().setFromObject(actor.g,true).applyMatrix4(head.matrixWorld.clone().invert())
 const size=bounds.getSize(V()),k=min(.92/size.y,.861/max(size.x,size.z),.785)
 head.scale.setScalar(k)
 const porcelain=mat({roughness:.64,metalness:.053})
 actor.acc.material=actor.body.material=porcelain
 actor.acc.geometry=actor.acc.geometry.clone()
 const foot=-bounds.min.y
 const top=pool(table,0,0,1.15,1.09,0x071730,.68,.359,T.NormalBlending)
 const turntable=grp(table)
 const pins=info.items.map((key,i)=>{
   const a=town===23?[-1.24,1.24,0][i]:tau*i/3+.367,r=town===23?1.045:1.023
   const pin=grp(turntable,S(a)*r,.097,C(a)*r)
   const b=new Yard(),decor=new Yard(),kk=palette[i]
   b.cyl(ink,0,.041,0,.396,.321,.083,28)
   b.cyl(kk[0],0,.096,0,.377,.386,.028,30)
   b.cyl(kk[3],0,.113,0,.334,.34,.009,28)
   decor.tor(kk[2],0,.052,0,.394,.011,false,32,5)
   for(let j=0;j<8;j++){
    let a=j*tau/8
    decor.cyl(kk[0],.286*S(a),.121,.286*C(a),.012,.014,.005,5)
   }
   draw(pin,b);draw(pin,decor,glow())
   const pos=grp(pin,0,.118,0)
   const model=trinket(pos,key,i)
   const dot=halos(pin,[[0,.21,0,kk[0],.83],[0,.343,0,kk[2],1.17]])
   return {pin,model,i,a,dot}
 })
 const plates=grp(room,0,1.061,0)
 const beads=[]
 for(let i=0;i<3;i++){
   const band=new Yard(),r=1.322+i*.104
   for(let j=0;j<9;j++){
    const a=j*tau/9
    band.path(j%2?white:palette[i][0],Array.from({length:13},(_,n)=>[r*S(a+n*.049),0,r*C(a+n*.049)]),.0067,12,4)
    band.ball(cream,r*S(a),0,r*C(a),.019,.022,.02,6)
   }
   beads.push(draw(plates,band,glow()))
 }
 const r=rng(34571+town)
 const flares=Array.from({length:125},(_,i)=>({a:i*tau/156+1.87*r(),rate:r(),scale:.39+r()*.91,off:r()}))
 const petals=new Yard()
 petals.box(cream,0,0,0,.013,.077,.012)
 petals.box(0xffdc8c,0,0,0,.052,.014,.012)
 const cluster=repeat(table,petals.mesh(glow(),'星くず'),flares.length)
 tint(table,.47)
 return ({time,order,angle,power,age,active,reduced,session})=>{
   const t=reduced?0:time,settled=order.length===3
   // The keepsakes keep their places; only their own mechanisms move.
   const spin=town===23?0:active?angle:t*.194+.342
   turntable.rotation.y=spin
   const joy=active&&!reduced&&settled?hump(0,.5,1.86,3.13,age):0
   actor.act(t,{y:foot,yaw:PI+.159*S(t*1.77)-.21*joy,reply:joy,feel:.2+joy*.8,say:joy*.72*abs(C(age*10)),breathe:reduced?0:1})
   for(let {pin,model,i,a,dot} of pins){
     const ready=order.includes(String(i)),at=session?.pulses?.[i]??-8
     const pulse=ready?(active&&!reduced?wave(0,.61,session.at-at):1):0
     const q=pulse
     model.root.visible=q>.003
     model.root.rotation.y=-spin+.081*S(t*.667+i)
     const size=q*(.892+.108*S(PI*q))
     model.root.scale.set(size,size+.11*S(q*PI),size)
     if(model.root.visible)model.run(t+.67*i)
     dot.material.uniforms.alpha.value=.148+q*.263+(ready?1.9*S(PI*q):.261+.124*S(t*3))
   }
   for(let [i,mesh]of beads.entries()){
     mesh.visible=power>.012
     if(!mesh.visible)continue
     let a=active?age:t*.33
     const rise=active?wave(.167*i,.167*i+1.85,a):.36
     mesh.position.y=1.58+rise*.52+i*.17+.025*S(t*1.46+2*i)
     mesh.rotation.set(rise*.19*S(.757*t+i),(i-1.21)*t*.634,rise*.182*C(.96*t+i))
     mesh.scale.setScalar(.21+.53*rise+power*.25)
   }
   cluster.visible=power>.019
   if(cluster.visible){
    const ageOn=active&&!reduced?wave(.0,2.151,age):1
    for(let i=0;i<flares.length;i++){
     const {a,scale,rate,off}=flares[i]
     let u=((t*(.087+.146*rate)+off)%1),v=ageOn*u
     const r=.92+v*(2.2+.707*S(7*v+off)),y=.228+v*(3.72+rate*2.06)
     const w=scale*power*hump(0,.13,.744,1,u)
     pose(cluster,i,r*S(a+v*2.83),y,r*C(a+v*2.83),t+off,t*.67,0,w,w,w)
    }
    cluster.instanceMatrix.needsUpdate=true
   }
 }
}
export function glasshouse(parent,town,ctx){
 const group=grp(parent,CX,0,CZ)
 group.name='星の温室　'+town
 const sign=portal(parent,town)
 let leaves,box,fig,dial
 const welcome=hotaruWelcome(ctx,town)
 function update(frame,u,v){
   welcome(frame)
   const active=frame.scene==='glass'
   group.visible=active||u>6&&Math.abs(v-47)<19||u>1.8&&Math.abs(v-41.5)<2.1
   if(!group.visible)return
   if(!leaves){
    fig=suite(town,ctx.W)
    leaves=orchard(group,town)
    dial=morningNook(group,town)
    box=musicBox(group,town,fig)
   }
   const session=active?frame.studio:null,old=frame.data.glass[town],has=Number.isInteger(old)
   const order=active?session.order:has?schemes[old]:''
   const age=active?max(0,session.at-session.done):10
   const {reduced}=frame.player,step=order.length
   const intensity=step===3?(active&&!reduced?wave(.032,1.869,age):1):0
   // At Starfall Flower Market the eastern night hangs over the glass.
   const shade=+(order[0]??2),angle=session?.angle??0
   const params={time:reduced?.01:frame.time,step,age,active,shade,east:-.166,power:intensity,angle,reduced,order,session,opened:step===3}
   leaves(params);box(params);dial?.(params)
 }
 return {update,dispose(){welcome.dispose?.();free(group);free(sign)},get ready(){return !!leaves}}
}
