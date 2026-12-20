// The traveller waiting at the fair is the same one who stood at Windvane
// Pier. Their ticket stock is printed directly from the player's five seals.
import {traveler} from '../reply/traveler.mjs'
import {T,Yard,S,C,PI,tau,grp,draw,glow,tint,texture,board,halos,pool,V,free,mat} from './primitives.mjs'
import {drawTicket} from './ticket-art.mjs'
import {english} from './language.mjs'
import {wave,hump,clamp,isMain} from './route.mjs'
const {atan2,min,max,abs,hypot}=Math
import {counterPoint} from './pier.mjs'
const {x,z}=counterPoint,brass=0xffb953,bronze=0x952c1d,verm=0xd43528,ivory=0xffedba,teal=0x045c67,navy=0x062238
export const ticketCounter=counterPoint
export function willCall(parent,town){
 const stage=grp(parent,x,.0255,z)
 stage.name='空に咲く夜・きっぷの窓口'
 const base=new Yard(),enamel=new Yard(),gold=new Yard()
 const h=.165
 for(const [q,y,d,r]of [[navy,.016,.032,.872],[bronze,.053,.048,.867],[verm,.099,.061,.838],[navy,.144,.038,.838],[teal,.162,.006,.786]])base.cyl(q,0,y,0,r,r,d,72)
 for(const [r,y] of [[.847,.063],[.829,.12],[.796,.161],[.65,.165]])gold.ring(brass,r,y,.012,68,6)
 for(let i=0;i<48;i++)base.at(.747,.165,tau*i/48,()=>base.box(i%6===0?ivory:brass,0,0,0,.025,.003,i%6===0?.132:.052))
 for(let i=0;i<18;i++)enamel.at(.863,.063,tau*i/18,()=>enamel.ball(i%2?0xff8360:0xffe797,0,.029,0,.022,.015,.021,7))
 draw(stage,base);draw(stage,gold,mat({metalness:.44,roughness:.358}));draw(stage,enamel,glow())
 const root=grp(stage);root.rotation.y=-2.359
 const q=grp(root,-.19,h,-.097,.933)
 const a=traveler(q)
 pool(root,-.188,-.087,.959,.93,0x030814,.956,h+.005,T.NormalBlending)
 const face=grp(root,.458,h,.323)
 face.rotation.y=-.13
 const c=new Yard(),d=new Yard(),e=new Yard()
 c.cyl(navy,0,.024,0,.247,.264,.048,30)
 for(let j=0;j<12;j++)c.at(.178,.278,tau*j/12,()=>c.cyl(j%2===0?0xb88843:teal,0,0,0,.034,.026,.46,6))
 c.cyl(teal,0,.272,0,.148,.171,.476,32)
 for(const [y,r,col]of [[.06,.201,brass],[.427,.186,brass],[.497,.207,0x894022]])c.cyl(col,0,y,0,r,r,.037,32)
 c.cyl(navy,0,.562,0,.209,.217,.149,32)
 c.box(0x061929,0,.656,0,.496,.063,.44)
 c.box(brass,0,.682,0,.501,.021,.45)
 c.box(verm,0,.716,-.121,.48,.061,.235)
 c.box(0x741a21,0,.758,-.132,.474,.027,.192)
 c.box(verm,0,.817,-.149,.478,.093,.206)
 c.box(0x751624,0,.752,-.044,.452,.069,.051)
 c.box(navy,0,.748,-.011,.446,.027,.043)
 for(let side of [-1,1]){
   c.box(brass,.239*side,.779,-.145,.021,.179,.222)
   c.ball(0xffcd64,.245*side,.782,-.031,.019,.026,.019,9)
   c.rod(brass,[side*.209,.71,.178],[side*.214,.716,-.062],.012)
   c.cyl(bronze,side*.206,.733,.16,.024,.027,.067,12)
   c.ball(0xffb74a,side*.206,.769,.16,.023,.021,.022,10)
   d.ball(0xffbc61,side*.193,.824,-.041,.015,.015,.013,7)
 }
 c.ball(0x072838,0,.848,-.149,.121,.119,.111,19)
 c.tor(brass,0,.855,-.071,.087,.012,true,36)
 c.cyl(ivory,0,.855,-.062,.076,.076,.015,30,0,0,PI*.5)
 d.ball(0xfff0b4,0,.855,-.055,.076,.076,.009,18)
 for(let i=0;i<12;i++){
   const a=tau*i/12
   c.rod(ink(),[S(a)*.055,.855+C(a)*.055,-.043],[S(a)*.064,.855+C(a)*.064,-.043],.00237,5)
 }
 function ink(){return 0x823215}
 const hand=grp(face,0,.855,-.037)
 e.rod(navy,[0,0,0],[0,.051,0],.0032,6)
 e.rod(0xa62231,[0,0,0],[-.029,.013,0],.0048,6)
 e.ball(brass,0,0,.002,.008,.008,.005,9)
 draw(hand,e)
 draw(face,c);draw(face,d,glow())
 const press=grp(face),lever=new Yard()
 lever.rod(brass,[.248,.81,-.141],[.288,.81,-.141],.023,9)
 lever.rod(brass,[.288,.81,-.141],[.288,.912,-.028],.014,8)
 lever.ball(verm,.288,.92,-.018,.034,.038,.038,16)
 draw(press,lever)
 const map=texture(900,420,()=>{})
 const stub=board(face,0,.714,.08,0,.397,.1853,map)
 stub.rotation.x=-PI/2
 const dust=halos(face,[[.192,.84,-.012,0xff8e37,.18],[-.192,.84,-.012,0xff8e37,.18],[0,1.04,-.13,0xffca71,.27]],.37)
 let last='',angle=0,former=0,cheer=-1e4,requested=-1e4,was=false
 tint(stage,.47)
 function update(frame,u,v){
   const {time:t,player,data}=frame
   const dist=hypot(x-u,z-v)
   stage.visible=!player.journey&&dist<67&&(!frame.scene||frame.scene==='ride'||frame.scene==='cruise'||frame.scene==='tour'||frame.scene==='glass')
   if(!stage.visible)return
   const ticket=data.ticket+'@'+english
   if(last!==ticket){
     const g=map.image.getContext('2d')
     g.save();g.clearRect(0,0,900,420);g.scale(.5,.5);drawTicket(g,data.ticket,english);g.restore()
     map.needsUpdate=true;last=ticket
   }
   const seek=abs(t-former)>1.032
   let dt=clamp(t-former,0,.13);former=t
   const here=dist<6.62&&!player.air
   if(here&&(!was||seek)){cheer=t;angle=0}
   was=here
   const k=atan2(u-x,v-z)+2.359
   let want=here?clamp(atan2(S(k),C(k)),-.77,.84):.025
   angle+=(want-angle)*(1-Math.exp(-4.91*dt))
   const f=Math.min(t-requested,here?t-cheer-.513:1e4),hit=hump(0,.121,.218,.483,f)
   const call=t-cheer
   const respond=here&&!player.reduced&&call<4.04
   const say=respond?hump(.02,.269,2.29,2.63,call)*(.47+.227*S(t*17.65)+.114*S(t*23.544)):0
   a.act(t,respond?1.32+call*1.071:12.2,say,0,hit)
   a.root.rotation.y=angle+.073*S(t*1.97)
   hand.rotation.z=-t*.836
   press.position.set(0,.81,-.141)
   if(!press.userData.aligned){
     press.userData.aligned=true
     press.children[0].position.set(0,-.81,.141)
   }
   press.rotation.x=1.19*hit
   const issue=wave(.14,.52,f)
   stub.position.z=.11+.029*issue
   stub.rotation.x=-PI/2-.108-.04*issue
   dust.material.uniforms.alpha.value=.32+hit*.67
 }
 return {root:stage,update,punch(t){requested=t},aim(q,p){
  if(!stage.visible)return false
  const o=q.uv(p.x,p.z),i=x-o.u,j=z-o.v,d=hypot(i,j),yaw=p.yaw+q.a
  return d<=3.57&&d>.01&&abs(p.floor-q.y)<.384&&(i*S(yaw)-j*C(yaw))/d>.83&&p.pitch<.45
 },dispose(){free(stage)}}
}

