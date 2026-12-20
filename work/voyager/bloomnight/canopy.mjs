import {T,Yard,rng,PI,tau,C,S,abs,grp,draw,glow,mat,pool,pose,halos,repeat,sparkle,V,board,texture,tint} from './primitives.mjs'
import {CX,CZ} from './glass-front.mjs'
import {colors,topicFor,clamp,wave,mix} from './route.mjs'
import {palette} from './little-wishes.mjs'
const dark=0x13435b,green=0x087475,peacock=0x29a496,blue=0x327c9f,copper=0xe98547,brass=0xeeb15b,honey=0xffde85,silk=0xffefb9,crimson=0x963039

// A piece of the night is stretched across the glass. The light is attached to
// its curved panes, so you can see the morning through the other half of the dome.
function firmament(p){
 const m=new T.SphereGeometry(1,72,24,0,tau,.152,PI/2-.152)
 const shade=new T.ShaderMaterial({side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false,
 uniforms:{night:{value:0},t:{value:0},hue:{value:new T.Color(0x61dacf)},east:{value:0}},
 vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v;uniform float night,t,east;uniform vec3 hue;
 float hash(vec2 p){return fract(43758.545* sin(dot(p,vec2(13.49,51.23))));}
 void main(){
  vec3 d=normalize(v);float a=atan(d.x,d.z);float g=smoothstep(-.4,.33,sin(a-east+1.48));
  vec2 uv=vec2(a/6.2831853+.5,asin(clamp(d.y,-.9999,.9999))*.38);
  float theta=sin(a*7.+.45*t)+.37*cos(16.*a-1.21*t);
  float f=.62+.138*theta;float delta=d.y-f;
  float curtain=exp(-abs(delta)*6.7)*(.5+.475*sin(a*118.+sin(21.*a+t)*2.+t*.7));
  vec2 coord=uv*vec2(116.,56.);vec2 id=floor(coord);
  float h=hash(id);vec2 q=fract(coord)-vec2(.19+.54*hash(id+1.4),.2+.57*hash(id+29.3));
  float l=step(.63,h)*exp(-dot(q,q)*(307.-206.*h))*(.61+.37*sin(t*2.+h*17.));
  float part=night*g;
  vec3 ink=mix(vec3(.065,.171,.324),vec3(.043,.052,.179),smoothstep(.0,.89,d.y));
  vec3 aur=mix(vec3(.41,.18,.75),sqrt(hue),.4+.35*sin(a*3.-.64*t));
  vec3 color=ink+.19*exp(-abs(d.y-.2)*4.)*vec3(.43,.22,.48)+aur*curtain*(.29+.65*part)+l*vec3(1.,.93,.74);
  float frame=.017*sin(126.*a)+.036*smoothstep(.8,1.,d.y);
  gl_FragColor=vec4(color,clamp(.18+frame+(.82-.21*d.y)*part+.294*curtain+l,.02,.993));
 }`})
 const skin=new T.Mesh(m,shade);skin.position.y=3.606;skin.scale.set(6.603,4.921,6.603)
 skin.renderOrder=-3;p.add(skin)
 let last=-1
 return (t,n,c,sector)=>{
   const u=shade.uniforms
   u.t.value=t;u.night.value=n;u.east.value=sector
   if(last!==c){last=c;u.hue.value.set(palette[c][0])}
 }
}
export function orchard(p,town){
 const q=grp(p),base=new Yard(),spark=new Yard(),rnd=rng(town+712),tintC=colors[topicFor(town)]
 const highlights=[],lights=[]
 function cap(x,y,z,col){
   base.cyl(dark,x,y-.184,z,.136,.171,.139,8)
   spark.cyl(col,x,y,z,.118,.118,.24,8)
   base.cyl(green,x,y+.17,z,.071,.19,.154,8)
   spark.ball(honey,x,y+.284,z,.049,.071,.049,6)
   lights.push([x,y,z,col,2.13])
 }
 for(let i=0;i<18;i++){
  let a=tau*(i+.5)/18,x=6.638*S(a),z=-6.638*C(a)
  const step=tau/18
  let b=(j,r,y)=>[r*S(a+step*j),y,-r*C(a+step*j)]
  for(let side of [0,1]){
    const path=Array.from({length:8},(_,k)=>b(side+(side?-.5:.5)*k/7,6.626,2.392+.971*Math.sqrt(1-(1-k/7)**2)))
    base.path(brass,path,.032,12,4)
  }
  let anchor=b(.5,6.62,2.9)
  spark.ball(i%3===0?tintC:honey,...anchor,.063,.126,.066,6)
  base.rod(green,b(.5,6.62,3.57),anchor,.017,5)
  if(i===17)continue
  base.rod(blue,b(.032,6.603,.96),b(.955,6.603,3.535),.018,5)
  base.rod(blue,b(.968,6.603,.96),b(.045,6.603,3.535),.018,5)
  if(i%3===1&&!(town===23&&i===10)){
    const rad=6.28,top=b(.5,rad,2.57);cap(...top,i%2===0?tintC:honey)
    base.rod(dark,b(.5,rad,3.508),top,.017,5)
  }
  if(town===23&&(i===10||i===11))continue
  const mid=a+.5*step
  base.in(6.006*S(mid),0,-6.006*C(mid),-mid,b=>{
    b.box(dark,0,.286,0,1.957,.525,.744)
    b.box(green,0,.362,0,1.988,.281,.76)
    b.box(brass,0,.564,0,2.003,.062,.793)
    b.box(0x553934,0,.603,0,1.934,.041,.717)
  })
  for(let j=0;j<3;j++){
    let [xx,_,zz]=b(.204+j*.28+(rnd()-.5)*.098,6+.414*(rnd()-.5),0)
    const hi=.539+rnd()*.539
    base.rod(0x327f65,[xx,.61,zz],[xx,hi+.61,zz],.028)
    for(let n=0;n<4;n++){
      const u=rnd()*tau,r=.118+n*.039,y=.738+hi*.168*n,h=r*(1.04-rnd()*.51)
      base.in(xx,y,zz,u,b=>b.in(0,h*.28,r*.44,0,b=>{b.ball([0x107863,0x44ad6d,0x6fab5f,0x47c184][n],0,0,0,.081,.04,r*.79,7)},0,-.524))
    }
    highlights.push({x:xx,y:.605+hi,z:zz,col:(j+3*i)%4,rad:.912+.31*rnd(),phase:rnd()*tau})
  }
 }
 draw(q,base)
 draw(q,spark,glow())
 const stems=grp(q)
 const shapes=[]
 for(let j=0;j<4;j++){
   const c=[0xfff1cd,0xff9772,0xdba0ff,tintC][j],b=new Yard()
   for(let i=0;i<7;i++){
    b.in(0,0,0,tau*i/7,q=>q.in(0,.061,.151,0,v=>v.ball(c,0,0,0,.084,.055,.139,8),0,-.44))
    if(i%2===0)b.in(0,0,0,tau*(i+.36)/7,q=>q.in(0,.043,.106,0,v=>v.ball(silk,0,0,0,.071,.046,.113,7),0,-.52))
   }
   b.ball(j<2?0xffb31a:honey,0,.07,0,.083,.094,.086,7)
   const g=b.mesh(glow(),'夜咲きの花'),m=repeat(stems,g,highlights.filter(v=>v.col===j).length)
   shapes.push(m)
 }
 const sky=firmament(q),dots=halos(q,lights)
 const constellations=grp(q),stars=[]
 let wire=new Yard()
 for(let i=0;i<48;i++){
   const a=i*tau/48,r=3.441+.53*C(a*3),y=4.124+.44*S(a*3)
   if(i%6===1){
      wire.rod(brass,[0,8.45,0],[S(a)*r,y,C(a)*r],.0125,5)
      wire.ball(silk,S(a)*r,y,C(a)*r,.071,.087,.077,7)
   }
   const f=i*tau/48,h=4.124+.44*S(f*3)
   stars.push([S(a)*r,h,C(a)*r,i%3?0xffd585:tintC,1.29])
 }
 const angels=halos(constellations,stars,.78)
 wire.path(0xb9703e,stars.map(a=>a.slice(0,3)),.025,68,5,true)
 wire.tor(brass,0,5.136,0,1.931,.049,false,68,7)
 wire.tor(peacock,0,5.291,0,1.848,.032,false,48,6)
 for(let i=0;i<12;i++){
  let a=i*tau/12
  wire.rod(brass,[0,8.46,0],[1.913*S(a),5.134,1.913*C(a)],.019,5)
  wire.rod(green,[1.914*S(a),5.129,1.914*C(a)],[1.914*S(a),4.721,1.914*C(a)],.008,5)
  wire.ball(honey,1.914*S(a),4.683,1.914*C(a),.081,.148,.083,8)
 }
 draw(constellations,wire,glow())
 const at=grp(q,0,4.458,0),instrument=new Yard()
 instrument.rod(brass,[0,.016,0],[0,4.061,0],.056)
 for(let j=0;j<3;j++)instrument.in(0,0,0,.25+j*1.236,b=>{
   b.tor(j%2?copper:honey,0,0,0,.711+j*.139,.028,true,48)
   b.ball(j%2?0x84e9fb:0xffce71,.711+j*.139,0,0,.109,.109,.109,10)
 },.7,.369*j)
 instrument.ball(honey,0,0,0,.269,.27,.269)
 draw(at,instrument,glow())
 const dust=sparkle(grp(q,0,0,-4),333,4.643,8,633)
 const under=pool(q,0,0,7.6,7.6,0x5bf1c5,.23)
 const bloom=halos(stems,highlights.map(h=>[h.x,h.y+.129,h.z,[0xfff0c1,0xff9766,0xae92ff,tintC][h.col],1.085]))
 tint(q,.414)
 return ({time:t,power,step,day,east,shade,opened})=>{
  let lit=clamp(.19+.139*step+.426*power)
  sky(t,lit,shade,east)
  constellations.rotation.y=.042*t;at.rotation.y=-.433*t
  dust(t,.241+lit*.802);angels.material.uniforms.alpha.value=lit+.433
  bloom.material.uniforms.alpha.value=lit*.764
  under.material.opacity=.149+.2*lit
  const n=[0,0,0,0]
  for(let f of highlights){
    const {x,y,z,col:j,rad:h,phase}=f,off=.246*S(phase+t*1.441)
    const u=opened?wave(-.84,.7,power-.061*j):.06+.048*S(1.22*t+phase)
    const w=h*(.557+.083*step+.448*u)
    pose(shapes[j],n[j]++,x,y,z,phase+off,.626*C(phase)+off,.377*S(t*.812+phase),w,h*(.54+.62*u),w)
  }
  for(let o of shapes)o.instanceMatrix.needsUpdate=true
 }
}
export function portal(parent,town){
 const parts=grp(parent)
 const b=new Yard(),glowLights=new Yard()
 for(const u of [3.34,11.66,19.97]){
   for(let s of [-1,1]){
    const z=41.5+s*1.447
    b.cyl(dark,u,1.255,z,.062,.096,2.5)
    b.cyl(brass,u,1.266,z,.102,.102,.135,9)
    b.cyl(brass,u,2.496,z,.095,.116,.127,9)
    glowLights.ball(honey,u,2.635,z,.138,.151,.141,8)
   }
 }
 for(let i=0;i<2;i++)for(let s of [-1,1]){
  let a=3.34+8.32*i,z=41.5+s*1.447
  b.path(green,[[a,2.46,z],[a+4.16,1.844,z],[a+8.31,2.46,z]],.014,12,5)
  for(let j=1;j<12;j++){
   const t=j/12,xx=a+8.32*t,y=1.851+.597*(2*t-1)**2
   glowLights.ball(j%2?honey:0xa1e9cf,xx,y,z,.052,.073,.054,6)
  }
 }
 const textureLabel=texture(768,210,(c,w,h)=>{
    c.fillStyle='#063c44';c.fillRect(0,0,w,h)
    c.strokeStyle='#ffe5ae';c.lineWidth=4;c.strokeRect(8,8,w-16,h-16)
    c.textAlign='center';c.fillStyle='#fff0c9';c.font='bold 87px "Yu Mincho",serif'
    c.fillText('星 の 温 室',w/2,110)
    c.fillStyle='#8deddb';c.font='bold 36px "Segoe UI", system-ui';c.fillText('S T A R    G L A S S H O U S E',w/2,174)
 })
 board(parts,3.221,2.64,41.5,-PI/2,2.504,.681,textureLabel)
 b.box(dark,3.34,2.641,41.5,.218,.716,2.949)
 b.box(brass,3.34,3.004,41.5,.293,.048,3.111)
 draw(parts,b);draw(parts,glowLights,glow())
 tint(parts,.414)
 return parts
}
