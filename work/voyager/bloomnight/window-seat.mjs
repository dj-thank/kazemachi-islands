import {T,Yard,PI,S,C,tau,mat,glow,grp,draw,tint,V} from './primitives.mjs'
// The left and right front bays use the same brass hardware. The wind chime
// hangs by the *side* of the passenger's field of view. Neither panel follows
// the camera. Cords, knots, blown glass, clapper and tail are separate parts.
export function windowSeat(cabin){
 const brass=new Yard(),trim=new Yard(),dots=new Yard(),moving=[]
 const gold=0xe6a853,butter=0xffdc93,cedar=0x7c402a,green=0x166578,ink=0x20384b
 const metal=mat({metalness:.36,roughness:.254}),silk=mat({metalness:.1,roughness:.5}),lamps=glow()
 for(const sign of [-1,1]){
  const side=sign*1.226
  // Sill and upper sash never touch the driver's instruments.
  trim.box(cedar,sign*1.29,.929,-.894,.201,.062,2.259)
  trim.box(0xb16943,sign*1.286,.962,-.899,.176,.012,2.244)
  brass.box(gold,sign*1.19,.942,-.899,.012,.018,2.255)
  for(let d of [-1,1]){
   const end=d>0?.201:-2.0143
   for(let h of [1.003,2.244]){
    const s=h>2?-1:1
    let points=[]
    for(let j=0;j<=10;j++){
     let a=j*PI/20
     points.push([sign*1.264,h+.24*s*(1-C(a)),end-d*.218*(1-S(a))])
    }
    brass.path(gold,points,.014,13,6)
    brass.rod(gold,[sign*1.264,h+s*.037,end-.031*d],[sign*1.264,h,end],.026,8)
    for(let i=0;i<3;i++){
     const x=.018+i*.043
     brass.ball(butter,sign*1.255,h+.018*s,end-x*d,.012,.012,.012,8)
    }
   }
  }
  for(let y of [1.009,2.24])brass.rod(gold,[sign*1.264,y,.21],[sign*1.264,y,-2.014],.011,7)
  for(let j=0;j<6;j++){
   const z=-1.723+j*.327
   brass.rod(0xa25f36,[1.312*sign,2.315,z],[1.24*sign,2.315,z],.021,9)
   dots.ball(butter,1.235*sign,2.315,z,.011,.014,.014,8)
  }
  // Carved star pattern on the luggage side. The blind occupies only the lintel.
  for(let i=0;i<12;i++){
    const z=-1.94+i*.182
    let x=sign*1.234
    trim.box(i%2?0x225368:0x204c5a,x,2.275,z,.054,.108,.182)
    for(let s of [-1,1])brass.rod(gold,[x-sign*.031,2.277+s*.026,z],[x-sign*.031,2.276,z+.062],.004,5)
  }
  const x=sign*1.133,z=-.115
  brass.rod(gold,[sign*1.3,2.349,z],[x,2.349,z],.018,9)
  brass.rod(gold,[x,2.348,z],[x,2.266,z],.013,9)
  const g=grp(cabin,x,2.269,z),cap=new Yard(),sun=new Yard()
  cap.rod(ink,[0,0,0],[0,-.18,0],.0038,6)
  cap.tor(gold,0,-.144,0,.018,.004,true,16,6)
  cap.cyl(0xaa342d,0,-.112,0,.012,.011,.027,12)
  cap.ball(butter,0,-.174,0,.017,.021,.017,9)
  const chime=grp(g,0,-.249,0),enamel=new Yard()
  // Watercolour koi under a glass bell, with paired fins and a forked tail.
  let sideView=grp(chime)
  sideView.rotation.y=-sign*PI*.5
  enamel.ball(0xff6837,.003,.005,.022,.042,.032,.024,17)
  enamel.ball(0xffdf82,.012,-.005,.022,.03,.024,.023,14)
  enamel.ball(0xfef1cb,.018,.014,.024,.019,.018,.024,14)
  for(let s of [-1,1]){
   enamel.in(-.044,.003+s*.011,.019,0,()=>enamel.ball(0xfa3d31,0,0,0,.026,.013,.01,10),-.552*s)
   enamel.ball(0x203542,.027,.01,.022+s*.021,.0077,.0089,.005,11)
   enamel.ball(0xffffef,.028,.013,.022+s*.025,.0023,.0023,.0026,8)
  }
  for(let i=0;i<4;i++){
   enamel.ball(0xffe9a7,-.024+i*.014,.008+.004*S(i),.045,.0036,.0036,.0025,7)
  }
  draw(sideView,enamel,glow())
  cap.rod(gold,[0,-.169,0],[0,-.341,0],.0024,6)
  for(const [h,r] of [[.333,.079],[.322,.084],[.197,.044]])cap.tor(gold,0,-h,0,r,.003,false,30,6)
  for(let i=0;i<14;i++){
   let a=i*tau/14
   sun.ball(i%2?butter:0x96ece8,.085*S(a),-.298,.085*C(a),.0037,.004,.0037,7)
  }
  const shell=new Yard()
  shell.lathe(0x77d4db,[[.0,.078],[.03,.071],[.062,.053],[.079,.021],[.087,-.02],[.084,-.066],[.079,-.083]],30)
  const glass=mat({transparent:true,opacity:.222,depthWrite:false,metalness:.18,roughness:.093})
  glass.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    float fresnel=pow(1.0-abs(dot(normalize(vViewPosition),normal)),3.0);
    diffuseColor.a=.119+.487*fresnel;
    outgoingLight+=vec3(.53,.83,1.)*fresnel;
    #include <opaque_fragment>`)
  }
  glass.customProgramCacheKey=()=> 'window-bell2'
  draw(chime,shell,glass).renderOrder=14
  for(let i=0;i<2;i++)sun.path(i?0xfcfff2:0xb9edf4,[[sign*-.045,-.201,.032],[sign*-.065,-.224,.043],[sign*-.071,-.251,.052]].map(p=>[p[0],p[1]-i*.007,p[2]*(i?-1:1)]),.0026,7,5)
  draw(g,cap,metal);draw(g,sun,lamps)
  const paper=grp(g,0,-.266,0)
  const strips=new Yard(),stripe=new Yard()
  strips.rod(0x982e2b,[0,0,0],[0,-.156,0],.0046,7)
  strips.ball(gold,0,-.103,0,.019,.019,.019,10)
  strips.box(0xffedbd,0,-.278,0,.069,.256,.005)
  strips.box(0xd84036,0,-.395,0,.072,.024,.0056)
  for(let s of [-1,1]){
   stripe.box(0xfb7339,0,-.172,s*.003,.069,.024,.001)
   stripe.ball(0x176982,0,-.192,s*.003,.007,.007,.001,7)
   for(let j=0;j<5;j++){
    const y=-.311+.019*j
    stripe.box(j%2?0x116582:0xc14b36,0,y,s*.003,.016+.016*C(j),.006,.001)
   }
   for(let j=-1;j<=1;j++)stripe.ball(0x138197,j*.017,-.355,s*.003,.006,.014,.001,7)
  }
  draw(paper,strips,silk);draw(paper,stripe,lamps)
  moving.push({g,sign,sideView,paper})
 }
 draw(cabin,trim,silk,'金魚を吊るす天窓');draw(cabin,brass,metal);draw(cabin,dots,lamps)
 const k={time:null,angle:0,rate:0,lag:0,debt:0}
 return (t,j)=>{
  const f=j.travel||0,b=Math.min(1,f*11,(1-f)*11),speed=b*b*(3-2*b)
  const delta=k.time===null?0:Math.min(.17,Math.max(0,t-k.time))
  k.time=t
  // Damped pendulum and a second, lighter pendulum for the paper slip.
  const steps=1+Math.floor(delta*107),dt=delta/steps
  for(let i=0;i<steps;i++){
   let a=t-delta+i*dt
   const accel=(.048+.131*speed)*S(a*3.718+.6)+.034*C(a*6.33)
   k.rate+=(25.93*(accel-k.angle)-2.155*k.rate)*dt
   k.angle+=k.rate*dt
   k.debt+=(43*(k.angle-k.lag)-2.977*k.debt)*dt
   k.lag+=k.debt*dt
  }
  for(const {g,sign,sideView,paper} of moving){
   g.rotation.x=k.angle*.714+.034*S(t*2.369+sign)
   g.rotation.z=.038*C(t*3.641+sign)
   sideView.rotation.y=-sign*PI*.5+.218*S(t*2.8+sign)
   paper.rotation.set(.034+.604*k.lag+.145*speed*S(t*6.119+sign),-sign*PI*.5+.33*S(t*3.54),sign*.06*C(t*2.26),'ZXY')
  }
 }
}
// Aim into the inside of a bend. Keep the gaze near the hub when leaving it.
// Pick the side once, so a cross-track change cannot flip the camera mid ride.
export function atTheSill(j,local,cam,portrait,still){
 const line=j.hop.line
 if(!j.hop.viewSide){
    const p=line.frame(.51),q=p.center,v=p.side
    j.hop.viewSide=(q.x*v.x+q.z*v.z)*(j.hop.reverse?-1:1)>0?-1:1
 }
 const s=j.hop.viewSide,home=j.hop.from.id<0||j.hop.to.id<0
 const f=j.travel||0,t=j.age||0
 const a=still?0:.045*S(f*PI*3.63)
 // Put the windbell and its short strip of paper inside even a 9:19 frame.
 // Stay close while under a station's overhang, then lean away as the view opens.
 if(portrait){
   const q=Math.min(1,Math.max(0,(Math.min(f,1-f)-.027)/.217))
   const reach=still?1:q*q*(3-2*q)
   const y=1.423-.078*reach+.31*a,dx=.452-.462*reach
   const w=Math.max(.314,Math.min(.62,cam.aspect))
   const z=-.115-(1.133-dx)*(.077+.46*w)
   const eye=local(s*dx,y,z)
   const p=local(3.432*s,(home?2.482+.13*C(f*4.63):1.864+.17*S(f*4.03))+.581*(1-reach),z+.325)
   cam.position.copy(eye);cam.lookAt(p);cam.fov=81.7+3.8*reach
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   return
 }
 const eye=local(s*.116,1.302+a*.35,-.844-.044*C(f*PI*3))
 const p=local(3.41*s,home?2.425+.129*C(f*4.63):1.641+.173*S(f*4.03),-.903+.187*S(f*2.29))
 cam.position.copy(eye);cam.lookAt(p);cam.fov=58.332
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}

