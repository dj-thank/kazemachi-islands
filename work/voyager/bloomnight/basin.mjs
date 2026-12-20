// The real stall in 3D. Space the fish by arc length so even at a tight
// turn their swept fins are clear of the rims and of the other swimmers.
import {T,Yard,draw,mat,glow,tint,halos,S,C,PI,tau,V,grp,repeat,pose,pool,rng} from './primitives.mjs'
import {dyes} from './hanabi.mjs'
import {brass,cream,ink,verm} from './deck-art.mjs'
const {atan2,hypot,floor}=Math
const N=13
const points=1024
function track(){
 const p=[],l=[0]
 for(let i=0;i<=points;i++){
  const a=i*tau/points,u=1.919*C(a),v=.241*S(a)
  if(i>0)l.push(l.at(-1)+hypot(p.at(-1)[0]-u,p.at(-1)[1]-v))
  p.push([u,v])
 }
 return s=>{
  const d=(s-floor(s))*l.at(-1)
  let a=0,b=points
  while(b-a>1){const k=(a+b)>>1;if(l[k]<d)a=k;else b=k}
  const t=(a+(d-l[a])/(l[b]-l[a]))*tau/points
  return [1.919*C(t),.241*S(t),atan2(-1.919*S(t),.241*C(t))]
 }
}
const follow=track()
export function basinPath(t,i){
 const [x,z,a]=follow(.0827*t+i/N+.0049*S(.588*t+i*1.665))
 return [x,1.088+.019*S(2.027*t+i*1.971),1.777+z,a+.093*S(11.6*t+i*.814)]
}
export function basin(parent,b,l,spin){
 const g=grp(parent),floor=1.001
 g.name='水槽・星魚十三尾'
 const r=rng(9810)
 b.box(ink,0,.97,1.777,4.478,.05,1.008)
 b.box(0x08717c,0,.997,1.777,4.32,.008,.963)
 for(let s of [-1,1]){
   b.box(0x125064,0,1.076,1.776+s*.474,4.48,.162,.07)
   b.box(brass,0,1.148,1.776+s*.475,4.48,.055,.067)
   b.box(ink,2.201*s,1.076,1.777,.076,.162,.946)
   b.box(brass,2.201*s,1.147,1.777,.083,.074,.996)
   l.box(0x91fff8,0,1.123,1.777+s*.437,4.332,.009,.009)
   l.box(0x50e2e9,2.157*s,1.123,1.777,.009,.009,.864)
   for(let i=0;i<8;i++)b.ball(0xffeeac,s*(.226+i*.261),1.176,2.251,.012,.005,.012,6)
   // The paper scoop handles rest in a slotted rack, right down to the wood.
   b.box(ink,s*2.305,.562,.875,.371,.582,.69)
   b.box(verm,s*2.309,.799,.875,.335,.32,.659)
   b.box(cream,s*2.29,.947,.875,.392,.078,.7)
   for(let i=0;i<4;i++){
    let x=s*(2.33-.022*i),z=.642+i*.158
    b.cyl(ink,x,.988,z,.044,.041,.019,10)
    b.rod(brass,[x,.968,z],[x,1.626,z],.018,9)
    b.tor(s>0?0xff5587:0x7fffbc,x,1.814,z,.189,.019,true,32)
    b.cyl(0xfff6ce,x,1.814,z,.177,.177,.014,22,0,0,PI*.5)
    b.cyl(0x924428,x,1.156,z,.028,.022,.211,7)
   }
 }
 for(let j=0;j<94;j++){
   const x=r()*4.18-2.09,z=(r()-.5)*.81+1.777
   b.ball([0x36868d,0x31abac,0x36c4c6,0x19798d,0xe4b870][j%5],x,floor,z,.014+r()*.032,.006+.004*r(),.022,5)
 }
 for(let j=0;j<7;j++){
   let x=1.44-j*.462
   b.cyl(j%2?0x146554:0x17a278,x,1.142,1.778,.071,.076,.007,16)
   l.box(0x7ec283,x,1.146,1.771,.003,.002,.121,-.334)
   if(j%2)continue
   for(let u=0;u<8;u++)b.in(x,1.149,1.771,tau*u/8,()=>{
     b.ball(u%2?0xffb4a9:0xffebd7,0,.006,.021,.014,.012,.029,8)
   })
   l.ball(brass,x,1.163,1.771,.014,.016,.014,8)
 }
 const school=[],jewels=new Yard(),body=new Yard(),veil=new Yard()
 body.ball(0xffffff,0,0,.012,.052,.061,.085,15)
 body.ball(0xffffff,0,0,-.043,.031,.04,.048,11)
 body.ball(0xffffff,0,.056,-.018,.008,.02,.031,11)
 for(const s of [-1,1]){
  jewels.ball(cream,s*.037,.013,.058,.018,.021,.022,12)
  jewels.ball(ink,s*.042,.016,.067,.015,.018,.017,11)
  jewels.ball(0xffffed,s*.051,.025,.074,.005,.006,.005,8)
  jewels.ball(0xffd06c,s*.048,.016,0,.007,.008,.01,7)
  body.in(.034*s,-.004,.016,s*-.693,()=>body.ball(0xffffff,0,-.002,-.03,.018,.006,.04,7))
  veil.sheet(0xfff4dd,8,5,(u,v)=>[s*u*(.018+.037*v),u*.011*S(v*4.6),-u*(.098-.036*S(PI*v))])
  veil.rod(0xffbd48,[0,0,0],[s*.034,.001,-.063],.004,6)
 }
 jewels.ball(0xfffbd6,-.01,.04,.035,.025,.024,.026,9)
 jewels.ball(0xffaf46,0,-.009,.095,.013,.006,.005,8)
 const skins=repeat(g,body.mesh(mat({roughness:.31,metalness:.18})),N)
 const trim=repeat(g,jewels.mesh(mat()),N),fins=repeat(g,veil.mesh(mat()),N)
 const shade=new Yard();shade.cyl(0x07475e,0,0,0,.054,.053,.001,12)
 const shadow=repeat(g,shade.mesh(glow()),N)
 for(let i=0;i<N;i++){
   const dye=dyes[[0,9,1,2,4,3,7,8,0,5,4,6,2][i]]
   skins.setColorAt(i,new T.Color(dye[1]))
   fins.setColorAt(i,new T.Color(dye[2]).lerp(new T.Color(0xffdeaf),.26))
 }
 const t={value:0}
 const fluid=new T.Mesh(new T.PlaneGeometry(4.331,.875),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t},vertexShader:`
  varying vec2 p;
  void main(){p=uv*vec2(4.331,.875);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
  varying vec2 p;
  uniform float t;
  void main(){
   float phase=sin(18.*p.x+t*1.46)+cos(33.*p.y-t*1.091)+cos(8.*p.x-9.*p.y-t*.87);
   float f=sin(7.*phase+4.*p.y);
   vec3 c=mix(vec3(.028,.545,.704),vec3(.24,.95,.99),smoothstep(-1.,1.9,phase));
   float spec=smoothstep(.961,.9999,f)*smoothstep(-.16,2.2,phase);
   gl_FragColor=vec4(c+vec3(.62,.48,.31)*spec,.139+.171*spec);
  }
 `}))
 fluid.rotation.x=-PI/2;fluid.position.set(0,1.14,1.777);g.add(fluid)
 const ripple=new Yard()
 ripple.tor(0xacffff,0,0,0,.079,.0016,false,23,4)
 const curls=repeat(g,ripple.mesh(glow({transparent:true,opacity:.164,depthWrite:false})),N)
 spin(g,(age)=>{
   t.value=age
   for(let i=0;i<N;i++){
    let [x,y,z,a]=basinPath(age,i)
    for(const k of [skins,trim])pose(k,i,x,y,z,a,0,.054*C(age*2+i))
    pose(shadow,i,x+.005,floor+.003,z-.006,a,0,0,1,1,1.55)
    pose(fins,i,x-.068*S(a),y,z-.068*C(a),a+.413*S(age*12+i),0,-.027)
    pose(curls,i,x,1.141,z,a,0,0,.839+.167*S(5*age+i),1,1.569)
   }
   for(const k of [skins,trim,fins,shadow,curls])k.instanceMatrix.needsUpdate=true
 })
}
