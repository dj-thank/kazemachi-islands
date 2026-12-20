// A miniature of a letter's home town under a clockwork night sky.
// The timetable, clock, person, name and their letter share a single ID.
import {T,V,S,C,PI,tau,grp,Yard,mat,glow,draw,rng,halos,pool,tint,free,texture,board} from './primitives.mjs'
import {star,disk} from '../night/art.mjs'
import {topicFor,clamp,wave,hump,mix} from './route.mjs'
import {issued} from './editions.mjs'
import {person} from '../castbook/islands.mjs'
const ivory=0xffe7ae,rose=0xdf5f42,brass=0xdb9138,gold=0xffc044,marine=0x085777,deep=0x111d42,ink=0x132d55
const schemes=[
 [0x277692,0x26b2b0,0xff8b67,0x5fc988,0xf8e19c,[.074,.383,.592]],
 [0x16375c,0x326cc1,0xdaa4eb,0x1aaeaa,0xc3f1de,[.236,.336,.74]],
 [0x753449,0xc4493b,0xfeb146,0x6daa73,0xffc379,[.467,.185,.257]],
 [0x652145,0xe15484,0xeaa9bc,0xfc89b5,0xffdfdc,[.54,.174,.297]],
 [0x473774,0xa86fad,0xe18552,0xb387dd,0xffcf5d,[.178,.25,.542]],
 [0x3f415a,0xd67851,0x37aac4,0x55c8db,0xf2da8a,[.075,.486,.498]],
 [0x135359,0x318a7d,0xf78b50,0x87c76c,0xffcf4c,[.084,.471,.164]],
 [0x133e67,0x1d81aa,0x77c7de,0x97deff,0xe6faff,[.122,.356,.587]],
 [0x6d3834,0xb65d37,0xffb336,0xe9834b,0xffc887,[.512,.237,.077]],
 [0x173878,0x5478c8,0xeb6578,0x78bcdc,0xffffc4,[.119,.372,.71]]
]
export const climate=n=>schemes[n===23?3:n===24?9:n===467?6:n===6?4:topicFor(n)]
const face=(b,c,x,y,z,r,d=.026)=>b.cyl(c,x,y,z,r,r,d,28,0,0,PI*.5)
const amber=0xffb843
export function mechanism(root){
 const metal=new Yard(),shine=new Yard(),brights=new Yard(),stars=[]
 const g=grp(root),R=1.981
 for(const [r,y,h,c]of [[2,-.091,.182,ink],[2.018,-.124,.061,gold],[2.087,-.244,.153,marine],[2.096,-.306,.031,gold],[2.039,-.396,.164,deep],[2.071,-.481,.034,brass]]){
  metal.cyl(c,0,y,0,r,r,h,90)
 }
 for(let k=0;k<14;k++)metal.at(2.064,-.21,k*tau/14,b=>{
   b.ball(0x21aba7,0,0,0,.087,.054,.034,10)
   for(let i=-1;i<=1;i+=2)b.ball(brass,.119*i,0,0,.032,.029,.025,7)
 })
 for(let j=0;j<72;j++){
  const a=j*tau/72
  metal.at(1.979,.002,a,b=>b.box(j%3?brass:ivory,0,0,0,.03,.018,j%3?.041:.105))
 }
 metal.lathe(marine,[[.1,-1.772],[.79,-1.602],[1.423,-1.317],[1.82,-.966],[1.994,-.476]],88)
 metal.lathe(deep,[[.061,-2.17],[.176,-2.001],[.414,-1.727],[.681,-1.646]],54)
 for(const [r,y,h]of [[1.95,-.636,.023],[1.829,-.939,.018],[1.43,-1.311,.024],[.921,-1.548,.042],[.684,-1.651,.033],[.498,-1.729,.032],[.176,-1.999,.023]])metal.ring(gold,r,y,h,74,6)
 for(let i=0;i<16;i++){
  const a=tau*i/16
  metal.in(0,0,0,a,b=>b.path(brass,[[0,-.46,2.002],[0,-.977,1.829],[0,-1.321,1.422],[0,-1.605,.797],[0,-1.753,.106]],.022,18,5))
  const u=(i+.5)*tau/16
  shine.ball(0xffcd76,.643*S(u),-1.671,.643*C(u),.033,.043,.033,7)
  stars.push([.661*S(u),-1.662,.661*C(u),gold,.309])
 }
 shine.ball(0xffcb64,0,-2.101,0,.139,.212,.139,18)
 stars.push([0,-2.24,0,gold,1.317])
 // Graceful ironwork; two feet reach the rock instead of a free-hanging arch.
 const o=grp(g,0,.389,-.581),bow=new Yard(),inlay=new Yard(),wire=new Yard()
 for(let j of [-1,1]){
   for(let c of [deep,gold,marine,brass]){const i=[deep,gold,marine,brass].indexOf(c)
    metal.cyl(c,1.622*j,.064+.123*i,-.856,.161-i*.025,.175-i*.024,.133,12)
   }
   metal.rod(ink,[1.622*j,.423,-.856],[2.044*j,.667,-.581],.089)
   metal.rod(brass,[1.605*j,.332,-.766],[2.031*j,.412,-.471],.037)
 }
 const arc=(r,z)=>Array.from({length:77},(_,j)=>[r*S(-1.56+j*3.12/76),r*C(-1.56+j*3.12/76),z])
 bow.path(brass,arc(2.052,.01),.071,78,8)
 bow.path(ink,arc(2.129,-.011),.043,84,8)
 inlay.path(gold,arc(2.049,.078),.009,87,5)
 inlay.path(0xf1ca83,arc(2.271,-.017),.011,87,5)
 const bulbs=[]
 for(let j=0;j<=72;j++){
   const a=(j-36)*.04278,r=2.142
   const mark=j%6===0
   if(j%6&&! (j%3))face(inlay,ivory,S(a)*r,C(a)*r,.069,.021,.018)
   bow.rod(mark?brass:gold,[r*S(a),r*C(a),.008],[(r+(mark?.133:.058))*S(a),(r+(mark?.133:.058))*C(a),.006],mark?.022:.009,5)
   if(!mark)continue
   const x=2.043*S(a),y=2.043*C(a)
   face(bow,brass,x,y,.067,.113)
   face(bow,deep,x,y,.085,.091)
   const piece=new Yard()
   if(j===36)star(piece,ivory,x,y,.112,.096,.413,5)
   else piece.ball(j%12===0?0x64ffd5:0xffd075,x,y,.104,.055,.055,.026,10)
   bulbs.push({x,y,index:j/6,mesh:draw(o,piece,glow()),flare:halos(o,[[x,y,.122,ivory,.741]],.32)})
 }
 for(let s of [-1,1]){
  const x=2.043*s
  bow.rod(gold,[x,.264,0],[x,-.118,0],.035)
  bow.ball(ink,x,0,0,.116,.135,.121,18)
  bow.cyl(gold,x,0,0,.132,.132,.047,16)
  inlay.ball(ivory,x,-.114,0,.048,.108,.053,11)
  const d=1.679*s
  bow.rod(brass,[d,1.19,-.063],[d,.801,-.063],.009)
  star(inlay,gold,d,.697,-.063,.164,.424,5)
 }
 // The station clock is set to the precise time on the letter.
 for(let k=0;k<3;k++)face(bow,[brass,ink,ivory][k],0,2.163,.128+.026*k,.398-.032*k,.061)
 for(let j=0;j<60;j++){
   const a=j*tau/60,r=.305
   bow.box(j%5?brass:deep,r*S(a),2.163+r*C(a),.216,j%5?.009:.018,j%5?.016:.059,.017,0,-a)
 }
 face(bow,rose,0,2.163,.257,.036)
 for(let i=0;i<3;i++)bow.ball([brass,amber,ivory][i],0,2.577+.053*i,0,.067-.017*i,.062,.067-.017*i,11)
 const hands=[.174,.263].map((l,i)=>{
   const a=grp(o,0,2.163,.23+i*.014),u=new Yard()
   u.box(i?rose:deep,0,l*.419,0,i?.021:.031,l*1.127,.013)
   face(u,i?rose:ink,0,l*.841,.008,i?.019:.026)
   draw(a,u,mat());return a
 })
 draw(o,bow,mat({metalness:.155}))
 draw(o,inlay,glow())
 // A turntable of abalone and gold. Its top plane is y = .229.
 metal.cyl(ink,0,.084,.055,1.022,1.09,.17,60)
 metal.cyl(gold,0,.184,.055,1.015,1.04,.03,60)
 metal.cyl(0x1d8490,0,.214,.055,1.003,1.03,.03,60)
 metal.tor(0xffcc6c,0,.231,.055,.961,.011,false,68,5)
 for(let i=0;i<24;i++){let a=i*tau/24;shine.ball(i%2?gold:ivory,1.058*S(a),.096,1.058*C(a)+.055,.017,.025,.017,6)}
 draw(g,metal,mat({roughness:.371,metalness:.291}),'駅の回転盤と琺瑯の時計');draw(g,shine,glow())
 const fire=halos(g,stars,.68)
 pool(g,0,.055,1.833,1.494,0x102435,.84,.234,T.NormalBlending)
 tint(g,.355)
 let previous=0,now=0,beg=-12
 function set(minute,t,first=false){
   previous=first?minute:handTime(t);beg=t
   now=previous+((minute-previous+1080)%720+720)%720-360
 }
 function handTime(t){return mix(previous,now,wave(0,.894,t-beg))}
 function animate(t,index,strength){
   const m=handTime(t)
   hands[0].rotation.z=-m*tau/720;hands[1].rotation.z=-m*tau/60
   for(let b of bulbs){
    const lit=index>=0&&(index===b.index||index===0&&b.index===12)
    b.flare.material.uniforms.alpha.value=lit?.837+.821*strength:.198
    b.mesh.material.color.setScalar(lit?2.4:.73+.125*S(t*1.834+b.index*.7))
   }
   fire.material.uniforms.alpha.value=.678+strength*.314
 }
 return {set,animate,hands,g}
}


// Every town has a distinct seeded silhouette, ranging from glasshouses
// and fruit trees to mill sails, observatory caps and roofs with dormers.
export function village(parent,town,reduced=false){
 const [id,minute,job,wish]=issued[town],skin=climate(town)
 const [base,roof,accent,leaf,sun]=skin,seed=rng(0x5140327+id*311+71*town)
 const root=grp(parent),islet=grp(root),b=new Yard(),l=new Yard(),bulbs=[]
 const n=14,theme=schemes.indexOf(skin)
 const vane=[],lamps=[],wind=[]
 let soles=[]
 const front=(w,h,i,kind)=>{
   const wall=[ivory,0xffdd9e,0xf1d6bc,0x8bd5cc,0xe89b68,0xffecce,0xeebbac][(town+i*3)%7]
   const paint=i%3===1?accent:roof
   b.box(wall,0,h*.5,0,w,h,.347)
   b.box(base,0,.081,0,w+.018,.168,.361)
   b.box(brass,0,.157,0,w+.039,.021,.376)
   for(let x of [-1,1]){
    b.box(0x994d31,.443*x*w,h*.55,.182,.02,h*.9,.018)
    b.box(0x6c392a,.5*x*w,h*.5,-.045,.016,.094,.11)
    l.box(0xffd876,.509*x*w,h*.5,-.045,.014,.069,.079)
   }
   const k=Math.max(1,Math.floor((h-.144)/.138))
   for(let j=0;j<k;j++){
    const y=.15+(h-.124)*(j+.54)/k
    for(let x of [-.211,.211]){
      const t=x*w
      b.box(base,t,y,.18,.1,.114,.023)
      l.box((job+i+j)%3?0xffc769:0xffeb9e,t,y,.195,.077,.088,.01)
      b.box(base,t,y,.203,.01,.096,.008)
      b.box(brass,t,y-.056,.197,.118,.014,.034)
    }
   }
   b.box(base,0,.068,.18,.096,.142,.025)
   l.box(0xffb457,0,.061,.197,.064,.124,.018)
   b.box(brass,0,h,.012,w+.051,.041,.422)
   if(kind===0){
     for(let x of [-1,1]){
       b.box(paint,x*w*.266,h+.083,0,w*.76,.056,.449,0,-x*.567)
       b.box(brass,x*w*.266,h+.082,.208,w*.76,.071,.024,0,-x*.567)
     }
     b.box(0x6f362b,-.097,h+.175,-.075,.053,.176,.058)
     b.box(accent,-.097,h+.273,-.075,.071,.031,.071)
     face(b,base,0,h+.069,.195,.051)
     face(l,0xffca59,0,h+.069,.215,.033)
   }else if(kind===1){
     b.cyl(paint,0,h+.145,0,.03,w*.727,.298,8)
     b.cyl(gold,0,h+.312,0,.008,.032,.146,8)
     b.ball(amber,0,h+.398,0,.032,.035,.032,7)
   }else if(kind===2){
     b.ball(paint,0,h+.029,0,w*.527,w*.523,w*.527,14)
     for(let i=0;i<6;i++){
      const a=tau*i/6
      b.path(brass,Array.from({length:9},(_,j)=>[w*.532*C(j*PI/16)*S(a),h+.029+w*.529*S(j*PI/16),w*.532*C(j*PI/16)*C(a)]),.008,8,4)
     }
     b.cyl(brass,0,h+.06+w*.527,0,.014,.057,.071,10)
     l.ball(0xffdf76,0,h+.132+w*.527,0,.034,.059,.036,7)
   }else{
     b.box(paint,0,h+.056,0,w+.056,.094,.429)
     for(let i=-1;i<2;i++)b.box(base,.154*i,h+.122,-.024,.086,.077,.129)
     for(let i=-2;i<3;i++)b.box(i%2?accent:ivory,i*w*.187,.161,.243,w*.186,.026,.116,0,0,.315)
   }
 }
 const radius=1.634
 const trim=grp(islet)
 let rows=[]
 for(let i=0;i<n;i++){
   // Around the rear and the shoulders. Keep the front clear for the actor.
   const a=(i-(n-1)*.5)*.309+PI
   if(Math.abs(a-PI)>1.89)continue
   const x=radius*S(a),z=radius*C(a)
   const h=.251+.424*seed()+.411*Number(i===9||i===3)
   const grove=town===467||i%5===0||i%7===town%7&&i>1
   const turret=(i===9||i===3)&&(theme===2||theme===0||theme===6||town===1)
   if(grove){
    const m=i%2?leaf:accent
    b.cyl(0x884226,x,.15,z,.042,.06,.3,9)
    if(theme===7||theme===9){
     for(let r=0;r<3;r++)b.cyl(r===2?0xe6f7fc:m,x,.35+.119*r,z,.022,.248-.04*r,.28,10)
    }else{
     for(let j=0;j<3;j++)b.ball(j===2?m:leaf,x+.087*S(j*2.1),.376+.047*j,z+.074*C(2.1*j),.159,.219,.162,9)
     for(let j=0;j<6;j++)b.ball(j%2?sun:0xffbd52,x+.218*S(j),.381+.193*seed(),z+.218*C(j),.052,.065,.053,7)
    }
    rows.push([i,'tree',h]);continue
   }
   const size=.327+.047*seed()
   const kind=turret?1:town===23||town===24?(i%2===0?2:1):(theme+Math.floor(4*seed())+i)%4
   // The orientation is toward the viewer on the far side of the globe.
   const yaw=(a-PI)*.24
   b.in(x,0,z,yaw,()=>l.in(x,0,z,yaw,()=>front(size,h,i,kind)))
   rows.push([i,kind,h])
   if(turret){
    const offset=.326
    const wheel=grp(trim,x+S(yaw)*offset,h+.011,z+C(yaw)*offset)
    wheel.rotation.y=yaw
    const rotor=grp(wheel),mesh=new Yard()
    for(let j=0;j<4;j++){
      mesh.in(0,0,0,0,mb=>{
        mb.box(brass,0,.124,0,.018,.257,.024)
        mb.box(0xffe6bf,.032,.163,0,.073,.156,.014)
        mb.box(rose,.032,.239,0,.079,.023,.023)
      },j*PI*.5)
    }
    disk(mesh,gold,0,0,-.055,.036,.181)
    draw(rotor,mesh,mat());wind.push(rotor)
   }
   if(i%3===1)bulbs.push([x,h-.033,z+.212,0xffbc52,.521])
 }
 // Blossom beds and the low, varnished fence on the train side.
 for(let i=0;i<=15;i++){
   const a=(i/15-.5)*2.392,r=1.813
   b.at(r,.023,a,c=>{
      c.box(base,0,.073,0,.027,.186,.026)
      c.ball(gold,0,.157,0,.036,.032,.036,7)
      c.box(0xb2602d,0,.016,-.226,.239,.071,.277)
   })
   if(i){
     const p=a-2.392/15
     b.rod(gold,[r*S(a),.122,r*C(a)],[r*S(p),.122,r*C(p)],.014,6)
   }
   if(i===7||i===8)continue
   const m=1.481+.106*seed()
   b.ball(leaf,m*S(a),.105,m*C(a),.194,.077+.063*seed(),.173,8)
   for(let j=-1;j<2;j++){
    const x=(m+.076*j)*S(a+j*.054),z=(m+.076*j)*C(a+j*.054)
    const y=.168+.113*seed()
    b.rod(0x528856,[x,.034,z],[x,y,z],.012,5)
    b.ball(i%3===0?sun:i%3===1?accent:ivory,x,y,z,.052,.046,.054,8)
    b.ball(gold,x,y+.023,z+.024,.029,.027,.027,7)
   }
 }
 for(const s of [-1,1]){
   const x=1.27*s,z=.654,y=.666+.12*Number(town%3===0)
   b.cyl(base,x,y/2,z,.031,.067,y,10)
   b.cyl(brass,x,.071,z,.06,.094,.143,10)
   b.cyl(gold,x,y-.089,z,.087,.045,.069,10)
   b.cyl(rose,x,y+.123,z,.023,.158,.108,8)
   b.ball(gold,x,y+.192,z,.028,.031,.028,8)
   l.cyl(0xffdf91,x,y,z,.099,.08,.149,8)
   bulbs.push([x,y,z+.081,0xffcb76,.862])
 }
 const paving=grp(islet)
 b.cyl(base,0,.004,0,1.939,1.939,.008,72)
 b.ring(brass,1.224,.013,.011,56,5)
 b.ring(0xffce83,1.917,.009,.008,62,5)
 const rot=town*tau/500
 for(let i=0;i<12;i++){
  const a=tau*i/12+rot
  l.ball(i%2?0xb9fefd:ivory,1.205*S(a),.025,1.205*C(a),.026,.023,.027,7)
 }
 draw(paving,b,mat({roughness:.629,metalness:.108}),'旅の標本 '+town)
 const glowWindows=draw(paving,l,glow())
 const gleam=halos(paving,bulbs,.631)
 tint(islet,.413)
 // Ground the animated model by its measured, local sole plane. A frame
 // given to a visitor never borrows mutable geometry from another street.
 const stage=grp(root,0,.229,.055),mount=grp(stage)
 const guest=person(mount,id,{lite:false,expressive:true})
 const model=mat({roughness:.541,metalness:.04})
 guest.body.material=guest.acc.material=model
 guest.acc.geometry=guest.acc.geometry.clone()
 tint(guest.g,.533)
 guest.act(.132,{breathe:0})
 model.dispose()
 stage.updateWorldMatrix(true,true)
 const bounds=new T.Box3().setFromObject(guest.g,true).applyMatrix4(stage.matrixWorld.clone().invert())
 const dims=bounds.getSize(V()),center=bounds.getCenter(V())
 const scale=Math.min(1.811/dims.y,1.769/Math.max(dims.x,dims.z),2.91)
 mount.scale.setScalar(scale)
 const offset=-bounds.min.y
 mount.position.set(-center.x*scale,0,-center.z*scale)
 const metrics={id,town,shape:guest.data.shape,h:dims.y*scale,w:dims.x*scale,d:dims.z*scale,offset,scale,minute,stamp:rows}
 function pose(t,elapsed,phase,pulse,interaction,turn,close){
  const tim=reduced?1.139:t
  const hello=reduced?.176:hump(.28,.921,1.61,2.42,elapsed)
  const repeat=reduced?0:hump(0,.241,.592,1.13,interaction)
  const join=Math.max(hello,.74*repeat)
  const reply=.631*join+.241*pulse
  const eye=turn*.746+.155*S(tim*1.616)
  guest.act(tim,{y:offset,yaw:eye-reply*.204,reply,
    task:{look:.691*turn,greet:join},feel:.382+join*.38,
    breathe:reduced?0:1,say:.144*join+.719*pulse})
  const bottom=mount.scale.y*(bounds.min.y*guest.g.scale.y/guest.data.stature+guest.g.position.y)
  guest.g.position.y-=bottom/mount.scale.y
  for(let i=0;i<wind.length;i++)wind[i].rotation.z=tim*.419*(i%2?1:-1)+phase*.09
  glowWindows.material.color.setScalar(.839+.214*pulse+.082*C(tim*.923))
  gleam.material.uniforms.alpha.value=.593+.346*pulse
  islet.rotation.y=.064*S(tim*.397)
 }
 return {root,guest,metrics,pose,dispose(){guest.skeleton?.dispose();free(root)}}
}