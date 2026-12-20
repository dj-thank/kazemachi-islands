// After the third keepsake, the window behind the two cups keeps a sliver
// of night. Brass pegs support the little town on the inner rim. The rotating
// sky, theatre and panes sit entirely behind the visitor's walking radius.
import {T,grp,Yard,mat,glow,draw,PI,S,C,tau,rng,halos} from './primitives.mjs'
import {twilight,cabin} from './teatime.mjs'
import {wave} from './route.mjs'
const indigo=0x172a4b,teal=0x076577,coral=0xbb4948,gold=0xe8a641,brass=0x93501d,lemon=0xffe690,pale=0xffebc8,glass=0x81e8ed
export function midnightDial(holder,x,z,a){
 const center=grp(holder,x,2.346,z)
 center.rotation.y=-a
 const clock=new Yard(),border=new Yard()
 clock.tor(indigo,0,0,0,1.047,.068,true,96,9)
 clock.tor(brass,0,0,.012,1.061,.052,true,96,9)
 clock.tor(gold,0,0,.049,1.084,.019,true,96,8)
 clock.tor(gold,0,0,.043,.99,.026,true,96,8)
 border.tor(0xffdc8c,0,0,.052,.964,.0066,true,96,5)
 for(let i=0;i<60;i++){
  const h=i*tau/60,d=i%5===0
  clock.in(1.033*S(h),1.033*C(h),.072,0,b=>{
    b.box(gold,0,0,.002,d?.022:.01,d?.065:.03,.018)
    if(d)b.ball(0xffe6a5,0,.029,.022,.018,.02,.023,8)
  },-h)
 }
 for(const d of [-1,1]){
   clock.cyl(indigo,d*.79,-1.435,0,.032,.039,1.83,12)
   clock.cyl(gold,d*.79,-1.457,0,.037,.043,.077,12)
   clock.cyl(indigo,d*.79,-2.288,0,.072,.094,.117,12)
   clock.ball(gold,d*.79,-.649,0,.069,.069,.068,8)
 }
 draw(center,clock,mat({roughness:.33,metalness:.45}),'朝五時五分・時の縁')
 draw(center,border,glow())
 const sky=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:false,depthWrite:true,
  uniforms:{t:{value:0},alive:{value:0}},
  vertexShader:`varying vec2 pt;void main(){pt=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 pt;
   uniform float alive,t;
   float random2(vec2 q){return fract(sin(dot(q,vec2(92.133,31.6531)))*1826.73);}
   void main(){
    vec2 p=pt;
    float r=length(p);
    float yaw=.023*t;
    vec2 around=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*p;
    vec2 uv=around*14.;
    vec2 city=floor(uv);
    float seed=random2(city);
    vec2 star=fract(uv)-.5-.39*(vec2(seed,random2(city+5.))-.5);
    float v=exp(-dot(star,star)*(125.+291.*seed))*(.67+.33*sin(t*2.836+seed*83.))*step(.545,seed);
    float m=p.y+.29+.061*sin(2.61*p.x+.4*t)+.127*sin(5.03*p.x+t*.171);
    vec3 night=mix(vec3(.006,.011,.06),vec3(.034,.109,.28),(1.-smoothstep(-.52,.97,p.y)));
    float aurora=exp(-abs(m-.69)*4.37)*smoothstep(-.62,.1,p.x);
    night+=vec3(.19,.27,.038)*exp(-7.*abs(m));
    night+=mix(vec3(.02,.4,.55),vec3(.53,.11,.49),.41+.36*sin(4.*p.x+.66*t))*aurora*(.86+.14*sin(53.*p.x+1.9*sin(8.*p.x+t)+t*1.72));
    night+=v*vec3(.94,.89,1.);
    night+=vec3(.35,.07,.039)*exp(-14.*abs(r-.93));
    
    vec2 band=vec2(p.x,.76*p.x-p.y+.517);
    float dust=exp(-abs(band.y-.1*sin(6.*band.x+t*.39))*5.73);
    night+=vec3(.113,.086,.157)*dust*(.51+.49*random2(floor((p+.166)*106.)));
    night+=vec3(.021,.039,.084);
    vec3 quiet=mix(vec3(.021,.041,.1),vec3(.56,.313,.217),smoothstep(.0,1.,.41-p.y));
    gl_FragColor=vec4(mix(quiet,night,alive),1.);
   }`
 })
 const pane=new T.Mesh(new T.CircleGeometry(1.027,96),sky)
 pane.position.z=-.018;pane.renderOrder=2;center.add(pane)
 const oldtown=grp(center,0,0,.056),houses=new Yard(),windows=new Yard()
 const random=rng(5537),sparks=[]
 for(let i=-7;i<=7;i++){
   const x=i*.109,base=-Math.sqrt(.995-x*x)+.006
   const h=.249+.347*random()+(i===3?.322:0)
   const col=[indigo,teal,coral,0x334780,0x429567,0x734077][(i+9)%6]
   houses.box(col,x,base+h*.503,.012,.107,h,.089)
   houses.box(gold,x,base+h-.012,.014,.109,.023,.103)
   houses.cyl(i%3?indigo:coral,x,base+h+.033,.015,.006,.086,.089,4,PI*.25)
   if(i===3||i===-5){
     houses.cyl(gold,x,base+h+.122,.015,.003,.007,.111,6)
     windows.ball(pale,x,base+h+.19,.015,.021,.021,.021,8)
   }
   for(let j=0;j<6&&h-j*.084>.098;j++)for(const s of [-1,1]){
      const lit=random()>.364,xx=x+s*.024,yy=base+h-.081-j*.084
      ;(lit?windows:houses).box(!lit?indigo:(j%2?0xffcb6c:0xffedbe),xx,yy,.06,.021,.041,.008)
      if(lit&&j===0)sparks.push([xx,yy,.12,0xffcb7a,.147])
   }
 }
 // The little bridge spans the rooftops, from ring to ring.
 const bridge=(dy,col,r)=>houses.path(col,Array.from({length:37},(_,i)=>{
   const x=.91*(i/18-1)
   return [x,-.137-.299*x*x+dy,.137]
 }),r,48,6)
 bridge(0,brass,.025);bridge(.027,gold,.009)
 for(const side of [-1,1]){
   const x=.617*side,roof=-.137-.299*x*x,h=Math.sqrt(.97-x*x)+roof
   houses.box(teal,x,roof-h*.5,.136,.039,h,.027)
   houses.box(gold,x,roof-.022,.136,.084,.032,.031)
 }
 for(let j=-1;j<2;j++){
   const start=j>0?.617:j<0?-.91:-.617,stop=j>0?.91:j<0?-.617:.617
   const P=Array.from({length:25},(_,i)=>{
     const f=i/24,x=start+(stop-start)*f
     return [x,-.185-.299*x*x-(j?.071:.208)*(1-Math.sqrt(Math.max(0,1-(2*f-1)**2))),.137]
   })
   houses.path(teal,P,.019,35,6)
   houses.path(gold,P.map(([x,y,z])=>[x,y-.003,z+.014]),.007,35,5)
 }
 draw(oldtown,houses,mat({roughness:.514}),'窓の中の終電')
 const bulbs=draw(oldtown,windows,glow())
 const shine=halos(oldtown,sparks,.48)
 const moon=grp(oldtown,-.337,.433,.13)
 const shape=new T.Shape()
 shape.moveTo(-.012,.225);shape.bezierCurveTo(-.31,.17,-.254,-.192,-.045,-.218)
 shape.bezierCurveTo(.137,-.254,.237,-.094,.232,-.023)
 shape.bezierCurveTo(.103,-.105,-.106,-.042,-.012,.225)
 const m=new T.Mesh(new T.ExtrudeGeometry(shape,{steps:1,depth:.027,bevelThickness:.009,bevelSize:.009,bevelSegments:3,curveSegments:28}),new T.MeshBasicMaterial({color:0xffec92}))
 moon.add(m);moon.rotation.z=.3
 const u=halos(moon,[[0,0,.06,0xffbd42,.93],[-.047,-.14,.04,lemon,.42]],.51)
 const wheel=grp(oldtown,.294,.423,.124),rose=new Yard()
 rose.tor(gold,0,0,.007,.136,.006,true,38)
 for(let i=0;i<8;i++)rose.in(0,0,0,0,b=>{
   b.sheet(i%2===0?0xffbd69:glass,9,3,(t,v)=>[.038*S(PI*t)*(1.717*v-.53)+.035*t*t,.135*t,.012*t-.021*t*v])
 },-i*PI/4)
 rose.ball(lemon,0,0,.021,.019,.019,.019)
 draw(wheel,rose,glow())
 const cars=[]
 for(let i=0;i<3;i++){
   const ch=grp(center),shell=new Yard(),lit=new Yard()
   shell.box(i===0?coral:0xffcd56,0,.047,0,.137,.087,.067)
   shell.box(teal,0,.089,.001,.143,.019,.071)
   for(let j=-1;j<=1;j++)lit.box(pale,.041*j,.052,.035,.029,.034,.003)
   for(let s of [-1,1])shell.cyl(indigo,s*.042,.014,.022,.017,.017,.031,9,0,0,PI/2)
   if(!i)lit.ball(lemon,.068,.034,.026,.01,.012,.011)
   cabin(shell,lit,i)
   draw(ch,shell,mat());draw(ch,lit,glow());cars.push(ch)
 }
 const bloom=twilight(center)
 return ({time:t,power:p,reduced})=>{
    bloom(t,p)
    sky.uniforms.t.value=t;sky.uniforms.alive.value=p
    bulbs.visible=p>.006;shine.material.uniforms.alpha.value=.363*p
    moon.scale.setScalar(.0002+p);wheel.scale.setScalar(.0002+p)
    u.material.uniforms.alpha.value=.51*p
    wheel.rotation.z=-t*.853
    moon.rotation.z=.314+.064*S(t*1.584)
    const travel=reduced?.648:((t*.182+.226)%1)
    for(const [i,car]of cars.entries()){
      const x=-.91+travel*2.222-i*.157
      car.visible=x>-.86&&x<.86
      car.position.set(x,-.098-.299*x*x,.194)
      car.rotation.z=Math.atan(-.598*x)
      car.scale.setScalar((.176+.824*p)*wave(.864,.724,Math.abs(x)))
    }

 }
}

