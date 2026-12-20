import {T,Yard,PI,S,C,tau,draw,glow,grp,halos,mat,V,pose,repeat,sparkle,pool,board,tint} from './primitives.mjs'
import {brass,ink,verm,cream,deep} from './deck-art.mjs'
import {rainbow} from './chorus.mjs'
import {wave,clamp,colors,topicFor} from './route.mjs'
import {stalls} from './pier.mjs'
import {contents,paperLamp} from './merchandise.mjs'
import {enamel,seal,pennant} from './signage.mjs'
import {localCitizen} from './cast-pool.mjs'
const bark=0x67323b,copper=0xad5538,wood=0xd48045,navy=0x152f45,rice=0xffefd4
function stand(parent,s,town,index){
 const stage=grp(parent,s.x,0,s.z)
 stage.rotation.y=-PI*.5*s.side;stage.name=s.title
 const b=new Yard(),l=new Yard(),lights=[],col=s.color
 b.box(bark,0,.117,0,5.52,.197,4.47)
 b.box(wood,0,.203,.16,5.407,.136,4.3)
 b.box(ink,0,1.493,-1.935,5.38,2.826,.223)
 b.box(0xd46439,0,1.495,-1.798,5.232,2.612,.091)
 l.box(0xffc782,0,1.672,-1.75,5,1.84,.051)
 for(let j=-8;j<=8;j++)b.box(0x7a3c2f,j*.301,1.684,-1.705,.042,1.877,.068)
 for(let y of [.711,1.066,1.582,2.199,2.595])b.box(bark,0,y,-1.701,5.071,.058,.079)
 b.box(wood,0,.898,-1.422,5.168,.151,.713)
 for(let side of [-1,1]){
   b.box(bark,side*2.593,1.521,-.099,.105,2.956,4.17)
   b.box(col,side*2.542,1.431,-.079,.081,2.466,3.987)
   for(let z of [-1.936,2.032]){
     b.box(bark,2.537*side,1.614,z,.233,3.162,.257)
     b.box(col,2.535*side,.312,z,.256,.435,.286)
     for(let y of [.134,.582,2.522,2.724])b.box(brass,side*2.535,y,z,.273,.07,.294)
   }
   for(let j=0;j<3;j++){
    let x=side*2.446,y=2.029-j*.569
    paperLamp(b,l,x,y,2.296,[0xff972a,0xffdca5,0xff673e][j],1.038)
    lights.push([x,y,2.4,j%2?0xffcb63:0xff8546,1.977])
   }
   b.cyl(ink,side*2.446,1.742,2.296,.022,.022,1.884,6)
   b.box(brass,side*2.605,2.913,.059,.179,.213,4.74)
 }
 b.box(ink,0,.51,1.68,5.12,.863,1.139)
 b.box(col,0,.49,2.26,5.114,.811,.135)
 for(let j=-8;j<=8;j++)b.box(0xa44732,j*.294,.482,2.346,.032,.638,.033)
 b.box(brass,0,.172,2.363,5.231,.083,.045)
 b.box(0x752f2e,0,.832,1.777,5.38,.131,1.313)
 b.box(0xe7a965,0,.918,1.78,5.39,.054,1.28)
 l.box(0xffd682,0,.823,2.426,5.267,.051,.017)
 b.box(ink,0,2.87,.112,5.452,.203,4.887)
 b.box(copper,0,2.784,2.519,5.591,.135,.263)
 l.box(0xffdb84,0,2.741,2.635,5.591,.037,.043)
 for(let j=0;j<7;j++){
   let x=(j-3)*.776
   const d=board(stage,x,2.499,2.592,0,.767,.519,pennant(s.id,col))
   d.rotation.x=-.071
 }
 // Roof bent in two dimensions, with distinct eave tiles and ridge caps.
 for(let sign of [-1,1]){
   const top=(u,v)=>[u,3.745-.69*Math.sin(.5*PI*v)+.248*(u/2.881)**4+.1*v*v,sign*2.644*v]
   b.sheet(col,24,6,(u,v)=>top((u-.5)*5.769,v))
   for(let j=-10;j<=10;j++){
    let x=j*.285
    const c=j%2?col:0xffedbe
    const f=Array.from({length:7},(_,k)=>{let z=top(x,k/6);z[1]+=.033;return z})
    b.path(c,f,.039,9,5)
    const [u,v,w]=top(x,1)
    b.ball(j%2?brass:col,u,v,w,.094,.106,.107,7)
   }
   b.path(ink,Array.from({length:19},(_,i)=>top((i-9)*.32,1)),.128,21,6)
 }
 b.rod(brass,[-2.93,3.976,0],[2.93,3.976,0],.108)
 for(let s of [-1,1]){
   b.ball(verm,s*2.914,3.982,0,.178,.188,.177,9)
   b.box(bark,s*1.78,3.373,2.291,.149,1.156,.165)
 }
 const name=board(stage,0,3.544,2.53,0,4.683,1.214,enamel(s.id,s.title,col))
 b.box(ink,0,3.548,2.416,4.51,1.067,.168)
 backLanterns(stage,b,l,s,lights)
 const anim=contents(stage,b,l,s.id,col,lights)
 const guard=localCitizen([8,11,3,26,2,9][index]+(town===23?0:3*topicFor(town)))
 guard.position.set(s.id==='shell'?.83:0,.271,.382)
 guard.scale.setScalar(.999);stage.add(guard)
 const k=guard.position.x
 const whole=draw(stage,b);draw(stage,l,glow())
 const fx=halos(stage,lights,.68)
 const a=pool(stage,0,3.388,7.59,4.329,s.color,.55)
 const b0=pool(stage,0,3.011,5.32,2.04,0xffc752,.38,.056)
 const emblem=board(stage,0,.494,2.389,0,.654,.654,seal(s.id,col))
 return (t,u,v)=>{
  let glance=wave(13,1.5,Math.hypot(s.x-u,s.z-v))
  const dx=(v-s.z)*s.side
  guard.rotation.y=clamp(Math.atan2(dx,Math.abs(s.x-u)),-1.28,1.28)*.82+.122*S(t*1.31+s.z)
  guard.scale.y=.996+.017*S(2.94*t+index)+.021*glance
  guard.position.x=k+.56*S(.706*t+index*.827)*(s.id==='shell'?.37:.986)
  guard.rotation.x=0
  a.material.opacity=.34+.16*glance+.067*S(t*2.16+index);b0.material.opacity=.382+.106*glance
  anim(t)
 }
}
function welcome(g,b,l,lights,town){
 const guide=grp(g,0,0,43.46)
 for(let side of [-1,1]){
   b.cyl(0x71302e,2.357*side,2.141,43.46,.158,.21,4.23,12)
   for(let y of [.16,1.09,3.174,4.168])b.cyl(brass,2.357*side,y,43.46,.219,.251,.109,10)
   b.box(verm,2.357*side,.42,43.46,.486,.801,.492)
   b.box(brass,2.357*side,.773,43.46,.511,.064,.517)
   b.rod(verm,[2.396*side,2.94,43.46],[1.6*side,3.55,43.46],.129)
   b.box(copper,2.36*side,4.427,43.459,.327,.677,.436)
   l.ball(0xffdd73,2.36*side,4.79,43.455,.255,.266,.254,10)
   lights.push([2.36*side,4.79,43.455,0xffb63a,2.631])
   paperLamp(b,l,2.82*side,3.378,43.345,0xff8243,1.517)
   lights.push([2.82*side,3.378,43.164,0xff9939,3.085])
 }
 b.box(verm,0,3.568,43.459,6.027,.205,.348)
 b.box(0x132f42,0,4.074,43.476,6.561,.21,.574)
 l.box(0xffdd8d,0,3.908,43.481,6.37,.113,.55)
 b.box(verm,0,4.218,43.476,6.742,.15,.609)
 board(guide,0,3.741,-.366,PI,3.532,.915,enamel('light','空に咲く夜市',0xcc4640))
 board(guide,0,3.741,.366,0,3.532,.915,enamel('exit','駅前通り',0x087a86,'RAILWAY STATION'))
 for(let s of [-1,1]){
  let x=s>0?5.74:-6,z=s>0?62.06:62.29,c=s>0?0xae506b:0x267f9f
  b.cyl(ink,x,.95,z,.138,.156,1.861,10)
  b.cyl(brass,x,.167,z,.294,.405,.306,10)
  b.box(bark,x,1.922,z,2.131,.53,.242)
  b.box(verm,x,.708,z,1.134,1.014,.751)
  b.box(brass,x,1.221,z,1.241,.09,.856)
  l.box(0xffffce,x,1.269,z,1.052,.066,.544)
  l.ball(s>0?0xffbc63:0x8ae9ed,x,1.389,z,.161,.17,.161,8)
  const words=s>0?['show','花火桟橋']:['ride','観覧車']
  board(g,x,1.922,z-.138,PI,2.258,.59,enamel(...words,c))
  lights.push([x,1.324,z-.083,0xffc45c,1.372])
 }
}
export function* raiseStalls(parent,town){
 const g=grp(parent),b=new Yard(),l=new Yard(),stars=[]
 const clerks=[]
 for(let i=0;i<stalls.length;i++){
   clerks.push(stand(g,stalls[i],town,i))
   yield
 }
 welcome(g,b,l,stars,town)
 for(let j=0;j<4;j++){
   const z=44.582+5.736*j
   const height=x=>5.094+.051*x*x+(j%2)*.49
   for(let s of [-1,1]){
     let x=7.616*s,y=height(x)
     b.cyl(bark,x,y/2,z,.081,.138,y,8)
     b.cyl(brass,x,y,z,.166,.186,.156,8)
     l.ball(0xffad39,x,y+.16,z,.22,.241,.22,9)
   }
   b.path(bark,Array.from({length:17},(_,i)=>[(i-8)*.953,height((i-8)*.953),z]),.034,26,6)
   for(let i=-9;i<=9;i++){
     const x=i*.788,y=height(x)-.284
     const c=[0xff6032,0xffc057,0xffecac,0xff723e,0xffbf68][(i+10+j+town)%5]
     if((j+i)%3===1){
       l.ball(c,x,y+.132,z,.092,.134,.092,8)
       b.cyl(ink,x,y+.205,z,.023,.023,.169,6)
     }else paperLamp(b,l,x,y,z,c,.911)
     stars.push([x,y,z,c,2.258])
   }
 }
 draw(g,b);draw(g,l,glow());const horizon=halos(g,stars,.656)
 const f=sparkle(g,180,6.63,19)
 g.children.at(-1).position.z=44
 return (t,u,v)=>{for(const x of clerks)x(t,u,v);horizon.material.uniforms.alpha.value=.638+.09*S(t*2.22);f(t,.54)}
}


// A back street of lit timber lattice, visible from the passing gondolas.
function backLanterns(stage,b,l,s,lights){
 const col=s.color
 b.box(bark,0,1.614,-2.065,5.193,2.298,.087)
 for(let sign of [-1,1]){
   let x=sign*1.72
   l.box(0xffcd7e,x,1.713,-2.118,1.264,1.373,.036)
   for(let i=-3;i<=3;i++)b.box(0x6c382c,x+i*.218,1.69,-2.174,i%3?.019:.054,1.441,.045)
   for(let i of [1,1.46,1.97,2.414])b.box(bark,x,i,-2.177,1.356,.053,.044)
   b.box(brass,x,.91,-2.22,1.631,.064,.432)
   b.box(bark,x,.834,-2.208,1.579,.102,.403)
   b.box(col,x,2.578,-2.213,1.689,.105,.412)
   b.box(col,x,.459,-2.122,1.625,.388,.087)
   for(let i=0;i<3;i++){
    const u=x+(i-1)*.42
    b.cyl(verm,u,1.063,-2.296,.16,.109,.243,7)
    b.ball(i===2?0x7fc94b:0x2c9964,u,1.264,-2.281,.189,.156,.127,7)
    b.ball(i===1?0xf7cd4d:0xe4515e,u,1.371,-2.337,.091,.105,.083,7)
   }
   lights.push([x,1.85,-2.268,0xff8742,2.41])
   b.box(brass,2.398*sign,1.66,-2.123,.051,2.241,.048)
   b.box(ink,sign*2.698,1.417,0,.118,2.079,3.821)
   l.box(0xffbe68,2.763*sign,1.663,-.51,.043,1.014,1.761)
   for(let j=-4;j<=4;j++)b.box(bark,2.816*sign,1.645,-.51+j*.221,.075,1.123,.061)
   for(let y of [1.139,1.793,2.2])b.box(copper,2.816*sign,y,-.51,.084,.052,1.872)
 }
 b.box(col,0,1.528,-2.128,1.912,2.544,.051)
 board(stage,0,1.538,-2.176,PI,1.847,1.892,pennant(s.id,col,true))
 for(let side of [-1,1]){
  const x=.947*side
  b.box(copper,x,1.583,-2.182,.084,2.37,.101)
  b.cyl(brass,side*.721,2.448,-2.416,.019,.024,.716,6)
  paperLamp(b,l,side*.717,2.023,-2.402,0xff9239,.831)
  lights.push([side*.717,2.034,-2.49,0xffac44,1.65])
 }
 b.box(copper,0,2.799,-2.421,5.574,.128,.39)
 l.box(0xffba47,0,2.721,-2.525,5.491,.047,.109)
 for(let j=-2;j<=2;j++)b.box(brass,j*1.125,2.89,-2.167,.076,.171,.559)
}