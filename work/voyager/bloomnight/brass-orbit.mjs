// The model railway is built on one inclined plane. Wheels, sleepers and
// coach bodies all get their transform from the same track radius and gauge.
import {T,V,PI,tau,S,C,Yard,grp,draw,mat,glow,halos,pool,tint} from './primitives.mjs'
const brass=0xd99031, gold=0xffcd67, cream=0xffebb1,coal=0x17253e,ink=0x09314b,red=0xc9442b,steel=0x38607e
const R=2.745,gauge=.214,axle=.218,wr=.084,rail=.044,wheelY=rail+wr
const disk=(b,c,x,y,z,r,len=0.012)=>b.cyl(c,x,y,z,r,r,len,20,0,0,PI/2)
const barrel=(b,c,x,y,z,r,len)=>b.cyl(c,x,y,z,r,r,len,25,0,PI/2)
const clear=(n,d)=>Array.from({length:n},(_,j)=>j*d)
export function brassOrbit(parent){
 const cradle=grp(parent,0,-.428,0),shelf=new Yard(),fire=new Yard(),trim=new Yard(),bulbs=[]
 cradle.rotation.set(.241,0,.055)
 for(const [r,y,c,w,h]of [[R,-.091,ink,.456,.101],[R,-.037,steel,.439,.03],[R+.225,-.079,brass,.021,.087],[R+.231,-.064,gold,.012,.016],[R-.218,-.111,brass,.016,.036]])shelf.band(c,r+w*.5,y,w,h,176)
 for(const side of [-1,1]){
  shelf.band(coal,R+side*gauge/2+.017,.014,.034,.044,184)
  trim.band(gold,R+side*gauge/2+.0215,.039,.043,.01,184)
 }
 for(const a of clear(140,tau/140))shelf.at(R,-.009,a,b=>b.box(0x8d462a,0,0,0,.053,.022,.346))
 for(const a of clear(20,tau/20)){
   shelf.at(R-.37,-.113,a,b=>{
    b.box(ink,0,0,0,.086,.112,.91)
    b.box(brass,0,.036,0,.097,.026,.92)
    b.rod(brass,[0,-.016,.503],[0,-.28,-.577],.027)
    b.cyl(gold,0,.12,.567,.031,.052,.18,8)
   })
   fire.at(R+.197,.124,a,b=>b.ball(cream,0,0,0,.038,.044,.038,8))
   bulbs.push([(R+.208)*S(a),.135,(R+.208)*C(a),0xffc870,.496])
 }
 draw(cradle,shelf,mat({roughness:.46,metalness:.205}),'天球を走る環状軌道')
 draw(cradle,trim,glow());draw(cradle,fire,glow())
 const sparkle=halos(cradle,bulbs,.66)
 const cars=[]
 function buildCar(i){
   const coupler=grp(cradle),car=grp(coupler,0,0,R),body=new Yard(),windows=new Yard(),bright=new Yard()
   const paint=[red,0x1c8d97,0x2365a1,red][i]
   body.box(coal,0,.195,0,.747,.065,.316)
   body.box(brass,0,.247,0,.745,.049,.331)
   body.box(red,0,.166,0,.913,.051,.057)
   for(let s of [-1,1]){
    body.box(coal,s*.376,.17,0,.043,.092,.34)
    body.box(gold,0,.21,s*.165,.746,.015,.02)
    for(let x of [-axle,axle]){
     const z=s*gauge*.5
     disk(body,coal,x,wheelY,z,.084,.073)
     disk(body,brass,x,wheelY,z+s*.035,.072,.016)
     disk(body,red,x,wheelY,z+s*.043,.059,.016)
     disk(body,ink,x,wheelY,z+s*.058,.028,.022)
     disk(bright,gold,x,wheelY,z+s*.073,.019,.008)
    }
   }
   if(i===0){
    barrel(body,ink,.119,.396,0,.152,.483)
    for(let x of [-.092,.051,.182,.339])barrel(body,brass,x,.396,0,.161,.026)
    barrel(body,coal,.359,.396,0,.139,.024)
    barrel(body,red,.374,.396,0,.111,.018)
    barrel(bright,cream,.39,.396,0,.049,.022)
    body.cyl(red,.215,.572,0,.052,.081,.142,14)
    body.cyl(coal,.215,.672,0,.098,.05,.081,16)
    body.cyl(gold,.215,.711,0,.102,.102,.018,16)
    body.cyl(ink,.215,.723,0,.083,.083,.01,16)
    body.ball(brass,.008,.535,0,.072,.102,.077)
    body.box(red,-.228,.369,0,.289,.203,.34)
    body.box(ink,-.228,.564,0,.278,.201,.31)
    for(let s of [-1,1]){
      windows.box(cream,-.23,.559,s*.156,.198,.142,.016)
      body.box(brass,-.23,.559,s*.168,.017,.15,.012)
      body.rod(gold,[.32,.302,s*.17],[-.09,.302,s*.17],.011)
      windows.box(cream,-.088,.564,s*.087,.006,.123,.09)
    }
    body.box(0x195077,-.229,.698,0,.364,.063,.405)
    body.box(gold,-.229,.666,0,.373,.019,.412)
    body.cyl(brass,-.219,.749,0,.049,.059,.078,12)
    body.ball(gold,-.219,.792,0,.024,.031,.024)
    for(let j=-2;j<=2;j++)body.rod(red,[.367,.263,j*.068],[.46,.085,j*.068],.016)
    halos(car,[[.405,.397,0,0xffc153,.8],[-.223,.558,.169,0xffbe50,.54]],.856)
   }else{
    body.box(paint,0,.417,0,.69,.316,.318)
    body.box(0xffefcb,0,.478,0,.692,.183,.328)
    body.box(ink,0,.609,0,.736,.077,.372)
    body.box(gold,0,.572,0,.739,.025,.377)
    body.box(paint,0,.658,0,.559,.062,.255)
    for(let s of [-1,1]){
     for(let j=-2;j<=2;j++){
      const col=(i+j)%3===1?0xffae63:0xffdd80
      body.box(ink,j*.129,.484,s*.166,.116,.155,.016)
      windows.box(col,j*.129,.488,s*.175,.091,.115,.012)
      if((i+j)%2===0)body.ball(0x683537,j*.129,.456,s*.188,.027,.033,.011,6)
     }
     body.box(gold,0,.346,s*.164,.668,.013,.01)
     body.box(cream,0,.314,s*.165,.343,.021,.009)
     windows.box(0xffcb74,.345*s,.476,0,.021,.138,.12)
     if(i===3)bright.ball(0xff603c,-.366,.299,s*.105,.02,.018,.018,8)
    }
   }
   draw(car,body,mat({metalness:.142,roughness:.36}))
   const lit=draw(car,windows,glow())
   if(bright.xyz.length)draw(car,bright,glow())
   // Cranks drive both wheel centres with a common throw. Each car yaws
   // on the chord between its axles instead of inside a wedge of track.
   const cranks=[]
   for(let side of [-1,1]){
    const m=grp(car,0,wheelY,side*.186),parts=new Yard()
    parts.box(i?brass:cream,0,0,0,.44,.019,.016)
    for(let x of [-axle,axle])disk(parts,gold,x,0,0,.021,.026)
    draw(m,parts,mat());cranks.push(m)
   }
   car.position.z=Math.sqrt(R*R-axle*axle)
   cars.push({coupler,car,cranks,lit})
 }
 for(let i=0;i<4;i++)buildCar(i)
 const wake=grp(cradle),steam=[]
 const cloudGeo=new T.IcosahedronGeometry(1,1)
 for(let j=0;j<11;j++){
   const drop=new T.Mesh(cloudGeo,new T.MeshBasicMaterial({color:0xfff2dc,transparent:true,depthWrite:false,opacity:.65}))
   wake.add(drop);steam.push(drop)
 }
 const spacing=2*Math.atan(.4565/Math.sqrt(R*R-axle*axle))
 tint(cradle,.296)
 function pose(t,bpm,reduced=false){
  let a=reduced?.481:t*.535+.588
  const phase=a*R/wr
  const pulse=.24*bpm
  for(let i=0;i<4;i++){
   const {coupler,cranks,lit}=cars[i]
   coupler.rotation.y=a-spacing*i
   for(let j=0;j<cranks.length;j++){
    const p=phase+PI*.5*j-.22*i
    cranks[j].position.x=.039*S(p);cranks[j].position.y=wheelY+.039*C(p)
   }
   lit.material.color.setScalar(1.071+pulse)
  }
  for(let j=0;j<steam.length;j++){
    const v=(j/steam.length+(reduced?0:t*.963))%1,b=a+.084-.627*v,sm=steam[j]
    sm.position.set(R*S(b)+.043*S(v*9.61),.746+.705*v,R*C(b)+.082*S(v*7.3))
    sm.scale.setScalar(.036+.152*v);sm.material.opacity=.46*(1-v)**1.5
  }
  sparkle.material.uniforms.alpha.value=.564+pulse
 }
 return {pose,cradle,cars,R,gauge,axle,rail}
}
