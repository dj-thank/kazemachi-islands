// A gangway on the mail launch. The performers stand in one coordinate
// frame, with space for the traveller's open hand and both sets of bells.
import {T,Yard,grp,draw,V,mat,glow,pool,halos,free,tint,PI,S,C,tau} from './primitives.mjs'
import {lily} from '../encore/cast.mjs'
import {traveler} from '../reply/traveler.mjs'
import {hump,wave,clamp} from './route.mjs'
const brass=0xffb94d,amber=0xffdd86,cream=0xfff7d2,lapis=0x112b51,teal=0x096177
const HUB=.36
const place=(o,x,y,z)=>V(x,y,z).applyMatrix4(o.matrixWorld).toArray()

// Starboard cabins and the postal wind rose beneath the raised promenade.
// A vertical photograph looks over the outside edge of the planks.
function hull(wood,inlay,fire,points){
 const bow=2.221,xa=1.203,batten=0x177283,blue=0x065263
 wood.box(blue,0,-.795,.407,8.56,1.318,3.613)
 wood.box(lapis,0,-1.634,.314,8.217,.423,3.352)
 wood.box(0x17344b,0,-1.945,.197,7.831,.22,3.089)
 for(let [y,d,k]of [[-.069,.075,0xd78d3b],[-.16,.052,brass],[-.234,.084,lapis],[-.318,.028,amber],[-1.209,.031,brass],[-1.302,.062,amber],[-1.391,.105,lapis]]){
   inlay.box(k,0,y,bow,8.653,d,.135)
 }
 for(let j=-12;j<=7;j+=1)wood.box(batten,xa+j*.39,-.768,bow-.004,.015,.852,.019)
 for(let j=-9;j<=5;j++)for(let y of [-.237,-1.393])inlay.ball(brass,xa+j*.557,y,bow+.069,.021,.021,.018,10)
 const disc=(m,col,x,y,z,r,h,n=44)=>m.cyl(col,x,y,bow+z,r,r,h,n,0,0,PI/2)
 const nail=(x,y,r,count,z)=>{for(let j=0;j<count;j++)inlay.ball(cream,x+r*S(tau*j/count),y+r*C(tau*j/count),bow+z,.011,.011,.014,8)}
 for(let j=-4;j<=2;j++){
  if(!j)continue
  let x=xa+1.147*j,y=-.757
  disc(wood,lapis,x,y,.011,.366,.087)
  disc(inlay,brass,x,y,.061,.331,.052)
  disc(wood,0x273852,x,y,.089,.269,.032)
  disc(fire,0xffce78,x,y,.104,.243,.01)
  const z=bow+.126
  for(let u of [-1,1])wood.rod(0xb56041,[x+u*.09,y-.23,z],[x+u*.09,y+.23,z],.012,9)
  wood.rod(0x8f513b,[x-.238,y+.054,z],[x+.238,y+.054,z],.014,9)
  nail(x,y,.306,12,.089)
  points.push([x,y,z+.01,0xffb051,1.093])
 }
 const y=-.75
 disc(wood,lapis,xa,y,.068,.499,.154,64)
 disc(inlay,amber,xa,y,.157,.457,.049,64)
 disc(wood,teal,xa,y,.188,.415,.03,64)
 disc(wood,lapis,xa,y,.209,.372,.024,64)
 nail(xa,y,.393,20,.207)
 for(let j=0;j<7;j++){
   let a=tau*j/7
   inlay.sheet(j%2?0xffd875:cream,18,4,(u,v)=>{
     const phi=a+.24-.507*u+.455*(.5-v)*S(PI*u)
     const r=.08+.254*u
     return [xa+S(phi)*r,y+C(phi)*r,bow+.233+.027*S(PI*u)*S(PI*v)+.012*v]
   })
 }
 disc(inlay,brass,xa,y,.259,.108,.054,29)
 disc(fire,0xffeda5,xa,y,.29,.072,.016,24)
}
function bridge(p){
 const wood=new Yard(),inlay=new Yard(),fire=new Yard(),points=[]
 const z0=-1.154
 wood.box(lapis,0,-.125,.425,8.64,.213,3.592)
 hull(wood,inlay,fire,points)
 // Tongue-and-groove floor. Top of every plank is at exactly y=0.
 for(let i=0;i<17;i++){
   let z=-1.269+.21*i
   wood.box([0x945044,0x935342,0xad624c,0xa05741][i%4],0,-.033,z,8.64,.066,.208)
   for(let j=-4;j<=3;j++)for(let a=-1;a<=1;a+=2)inlay.cyl(0xd69759,j+.25+(i%3)*.235,.00076,z+a*.057,.0065,.0065,.00152,6)
 }
 for(let i of [-1,1]){
  wood.box(teal,i*3.89,.087,.395,.14,.176,3.64)
  inlay.box(brass,i*3.89,.182,.395,.153,.016,3.64)
 }
 for(let i of [-1,1])inlay.box(brass,0,.0008,i*.06+.7,8.6,.0016,.013)
 for(let i=-6;i<=6;i++){
   const x=i*.686
   wood.cyl(teal,x,.262,z0,.025,.039,.524,14)
   inlay.cyl(brass,x,.053,z0,.057,.065,.105,14)
   inlay.cyl(amber,x,.495,z0,.041,.041,.051,14)
   if(i%2){
     fire.ball(0xffdc7e,x,.574,z0,.026,.026,.026,12)
     if(i<6)continue
   }
   if(i===-4||i===4||i===-2){
     const tall=i===4?.459:.243
     wood.cyl(lapis,x,.532+tall*.5,z0,.036,.04,tall,20)
     inlay.cyl(brass,x,.545+tall,z0,.089,.077,.044,16)
     fire.cyl(cream,x,.65+tall,z0,.071,.064,.178,24)
     wood.cyl(0x182235,x,.769+tall,z0,.024,.109,.073,16)
     inlay.ball(brass,x,.823+tall,z0,.031,.054,.031,12)
     for(let j=0;j<6;j++)inlay.cyl(brass,x+.071*S(j*PI/3),.65+tall,z0+.071*C(j*PI/3),.005,.005,.18,7)
     points.push([x,.65+tall,z0,0xffb556,.531])
   }
 }
 for(let [r,y,c] of [[.024,.154,teal],[.012,.324,brass],[.032,.53,teal],[.015,.563,brass]])wood.rod(c,[-4.25,y,z0],[4.25,y,z0],r,14)
 for(let j=-6;j<6;j++)for(let k=0;k<5;k++){
    const a=k/5,b=(k+1)/5
    let point=t=>[.686*(j+t),.458-.125*S(t*PI),z0+.024]
    inlay.rod(0x583018,point(a),point(b),.005,6)
    if(k!==0){
      let [x,y,z]=point(a)
      fire.ball(k%2?0xffbd4b:0x9efffa,x,y-.025,z,.017,.026,.017,10)
      points.push([x,y-.025,z,0xff9f70,.128])
    }
 }
 draw(p,wood,mat({roughness:.695}));draw(p,inlay,mat({metalness:.431,roughness:.36}));draw(p,fire,glow())
 return halos(p,points,.612)
}
export function farewell(parent,reduce=false){
 const launch=grp(parent,0,0,0,4.73),frame=grp(launch)
 launch.name='風見桟橋のふたり・記念船'
 const lights=bridge(frame)
 const a=grp(frame,.426,0,.101,1.068),b=grp(frame,1.982,0,.087,1.143)
 const musician=lily(a),pilot=traveler(b)
 pool(a,0,0,1.27,1.04,0x1d101d,.926,.007,T.NormalBlending)
 pool(b,0,.052,1.119,.956,0x1d101d,.932,.007,T.NormalBlending)
 tint(frame,.366)
 const addSpot=(x,y,z,v,c)=>{
   const u=new T.PointLight(c,v,25,2)
   u.position.set(x,y,z);launch.add(u)
 }
 // Practicals local to the deck. The night sky is still the world's sky.
 addSpot(1.22,2.44,1.846,77,0xffca92)
 addSpot(1.461,1.968,-1.874,82,0x86efff)
 const rhythm=[.38,.7,.93]
 function pose(clock,portrait,tap,offset,ratio,record=false){
  launch.visible=true
  const t=reduce?1.275:clock
  const rise=wave(0,4.31,t)
  const drift=(reduce?0:.087*S(.712*t))+.24*offset
  const r=1538
  const q=HUB+.158+.006*(reduce?0:S(t*.43))
  const height=460+6*(reduce?0:S(.791*t))
  launch.position.set(r*S(q),height,r*C(q))
  launch.rotation.y=q+(record?.203:-.029)+.05*offset
  frame.position.x=record?0:-1.202
  const greet=hump(.1,.74,2.124,3.14,t)
  const strike=hump(0,.173,.487,.996,tap)
  const play=.116+.18*strike
  const joy=.134+.851*hump(1.827,1.985,2.382,2.521,t)
  musician.perform({at:t+12.276,bars:t,play,look:.616+.12*C(t*1.443),wave:.78*greet+.243*strike,lean:-.056+.04*S(t*1.9),smile:joy,turn:.136*(1-rise)},{bass:rhythm[0],left:rhythm[1],right:rhythm[2]})
  musician.root.rotation.y=-.099+.137*S(t*1.267)
  const speak=.014
  pilot.act(t+33,.781+(t%8.88)*.985,speak,.072+strike*.213,.047*strike)
  pilot.root.rotation.y=-.518+.081*C(t*1.784)
  lights.material.uniforms.alpha.value=.623+.093*C(t*4.3)
  launch.updateMatrixWorld(true)
  const short=ratio<1.46
  const d=short?Math.max(1,(portrait?.694:.89)/ratio):1
  const z=(record?6.317-.734*rise:4.958-.311*rise+(ratio>1.92?.382:0))*d
  const x=drift+(record?-.211:0)
  const seen=record?-.196:frame.position.x+1.218
  const lookAt=1.048+(portrait?.113:0)+(record?.144:0)
  return [place(launch,x,1.408+.052*S(t*.53),z),place(launch,seen,lookAt,0),record?36.5:portrait?58:short?49:41]
 }
 return {pose,hide(){launch.visible=false},dispose(){free(launch)},launch,musician,pilot}
}
