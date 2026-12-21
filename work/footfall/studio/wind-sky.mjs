import * as T from 'three'
import {Yard,object,swatch as p,ribbon,tau,pi,C,S,polar,rng,V} from './dockyard.mjs'
const {milk,china,shade,slate,deep,marine,teal,aqua,mist,gold,sun,red,coral,blue}=p
// All marks below the horizon are geometry too. The camera never carries a
// painted backdrop, so the relative horizon, clouds and flightways move.
function cloudscape(root,mat){
 const random=rng(18247)
 const cloudMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
 object(root,cloudMat,'雲紋の外壁',b=>{
 for(let i=0;i<58;i++){
 const a=i*2.399637
 const y=200+random()*715,r=1710+485*random()
 const k=.65+1.75*random()
 b.at(r,y,a,()=>{
 const h=26+random()*21
 const spans=[[-92,1],[-88,7],[-67,13],[-58,.56*h],[-44,.76*h],[-27,.68*h],[-16,h*1.21],[7,h*1.44],[27,h*1.13],[32,h*.75],[45,h*.84],[57,h*.68],[62,h*.43],[77,h*.45],[92,5],[100,0]]
 const pts=spans.map(([x,y])=>[x,y,.0006*x*x])
 b.path(i%3===0?0xb6d5e8:0xc1deeb,pts,1.06,46,5)
 b.path(0xd3e7ed,[[-91,0,4],[-48,-3,1],[-13,-1,0],[51,-4,1],[99,0,5]],.91,15,5)
 for(let j=1;j<pts.length;j++){
 const x=pts[j-1],z=pts[j]
 b.sheet(0xffffff,1,1,(u,v)=>[x[0]*(1-u)+z[0]*u,v*(x[1]*(1-u)+z[1]*u),1+x[2]*(1-u)+z[2]*u])
 }
 b.box(0xc0dfe9,-45,-11,0,58,1.7,2)
 b.box(0xc9e3eb,11,-11,0,21,1.7,2)
 b.box(0xffffff,63,-19,0,53,3,2)
 },0,0,k)
 }
 for(let i=0;i<40;i++){
 const a=(i+.27)*tau/40,y=-1180+random()*560,r=793+random()*1376
 const w=171+152*random()
 b.in(...polar(r,y,a),a,()=>{
 const q=t=>{let v=t*2.76*pi;return [C(v)*w*(1-t*.88),2*t,-S(v)*w*.56*(1-t*.88)]}
 b.path(i%2?0xc7e6f4:0xd1ebf4,Array.from({length:45},(_,k)=>q(k/44)),7,62,5)
 b.path(0xffffff,Array.from({length:45},(_,k)=>{let x=q(k/44);x[1]+=17;return x}),4,55,5)
 b.tor(0xf7fdff,w*.8,0,w*.24,w*.19,5)
 },.087,-.016)
 }
 })
}
function horizon(root){
 const mat=new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})
 const y=a=>38+25*C(a*3+.74)-12*S(a*8)
 const line=(a,dy=0,r=1604)=>polar(r,y(a)+dy,a)
 object(root,mat,'水平線を行く大環航路',b=>{
 const points=Array.from({length:394},(_,k)=>k*tau/394)
 for(let [c,dy,w,r]of [[0x153c57,0,9.7,1604],[0x00afbc,8.6,2.2,1604],[0xff8f56,-8.9,2.68,1604],[0x9fc7d8,-23,1.48,1611]]){
 b.path(c,points.map(a=>line(a,dy,r)),w,492,5,true)
 }
 // These coloured panels are visible as a single rim from across the sky.
 for(let k=0;k<1440;k++){
 const a=tau*(k+.25)/1440
 if(k%6)b.box(k%46<4?0xffeab9:k%3?0x6dadbb:0x376d94,...line(a,0,1594),3.95,5.1,.9,a)
 }
 for(let i=0;i<384;i++){
 const a=tau*i/384
 b.box(i%6?0x7aa9c2:0xe5836d,...line(a,-9),2.4,i%6?4.7:21,2.5,a)
 if(i%6===0){
 b.ball(0xffaf53,...line(a,10),4.35,4.2,4.35,6)
 b.box(i%12?ribbon[(i/6)%12]:0x85bccf,...line(a+.009,12),27,5.7,2,a)
 }
 }
 })
 const cars=Array.from({length:25},(_,i)=>{
 const m=object(root,mat,'環航便',b=>{
 b.ball(0xffffff,0,0,0,44,6,8,11)
 b.box(i%2?0xef7f76:0x3698a8,0,0,0,73,6.5,14)
 for(let k=0;k<11;k++)b.box(0xfff4ad,k*6-30,.22,-7.1,2.7,2.3,1.1)
 })
 return m
 })
 return t=>cars.forEach((m,i)=>{
 const a=(i+.36+.18*S(i*4.3))*tau/cars.length+t*.016
 m.position.fromArray(line(a,14))
 m.rotation.set(0,a,-.034*S(a*3+.74)-.055*C(a*8))
 })
}
function currents(root,world){
 const random=rng(1201),origins=[],ends=[],props=[],col=[],set=[]
 for(let idx of [0,1,2,3,4,5,7,8,9,11,15,19,25,29,32,37,41,44,47,49]){
 const city=world[idx],a=Math.atan2(city.x,city.z)
 let from=polar(132+random()*91,idx%3===0?70:idx%3===1?35:24,a-.37+random()*.72)
 let to=[city.x,city.y+city.r+3,city.z]
 const high=(idx%3===1?-1:1)*(43+random()*98),color=ribbon[(idx*7+5)%12]
 const n=idx%3===0?156:104
 for(let i=0;i<n;i++){
 const size=.7+random()*1.67,offset=random(),jitter=8+(i%7===0?35:8)*random()
 origins.push(...from);ends.push(...to)
 props.push(offset,(.029+.006*(idx%6))*(idx%2?-1:1),high,size)
 set.push((random()-.5)*jitter,(random()-.5)*jitter,(random()-.5)*jitter)
 col.push(...new T.Color(random()<.78?color:ribbon[(idx+i)%12]).toArray())
 }
 }
 const geo=new T.InstancedBufferGeometry()
 const glider=[0,0,1.3,-.72,.073,-.64,0,.43,-.36,.72,.073,-.64,0,-.24,-.51]
 geo.setAttribute('position',new T.Float32BufferAttribute(glider,3))
 geo.setIndex([0,1,2,0,2,3,0,4,1,0,3,4,1,4,2,2,4,3])
 for(let [attr,vals,n] of [['origin',origins,3],['goal',ends,3],['travel',props,4],['bundle',set,3],['paint',col,3]])geo.setAttribute(attr,new T.InstancedBufferAttribute(new Float32Array(vals),n))
 geo.instanceCount=props.length/4
 const tick={value:0}
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uTime:tick},vertexShader:[
 'attribute vec3 origin,goal,paint,bundle;attribute vec4 travel;uniform float uTime;varying vec3 pigment;',
 'void main(){float f=fract(travel.x+uTime*travel.y);float a=f*3.1415926;float v=sin(a);',
 'vec3 d=goal-origin;vec3 dx=normalize(vec3(d.z,0.,-d.x));',
 'vec3 mid=mix(origin,goal,f)+bundle*v+vec3(0.,travel.z*v,0.)+dx*(sin(2.*a)*21.);',
 'vec3 forward=normalize(d+vec3(0.,3.1415*travel.z*cos(a),0.)+42.*cos(2.*a)*dx)*sign(travel.y);',
 'vec3 offset=(position.z*forward+position.x*dx+cross(forward,dx)*position.y)*travel.w;',
 // These couriers belong to the distant skyline. Keep every vertex of a
 // glider on the same fade curve so the hull never cuts through a street.
 'vec4 centerEye=modelViewMatrix*vec4(mid,1.);',
 'float clearance=smoothstep(28.,92.,-centerEye.z)*smoothstep(38.,100.,distance(mid,goal))*smoothstep(0.,.08,min(f,1.-f));',
 'vec4 eye=centerEye+modelViewMatrix*vec4(offset*clearance,0.);',
 'pigment=mix(paint,vec3(.938,.97,1.),smoothstep(340.,1730.,-eye.z)*.92);',
 'gl_Position=projectionMatrix*eye;}'
 ].join('\n'),fragmentShader:'varying vec3 pigment;void main(){gl_FragColor=vec4(pigment,1.);\n#include <colorspace_fragment>\n}'})
 const gliders=new T.Mesh(geo,mat);gliders.name='島と港を結ぶ紙の飛脚';gliders.frustumCulled=false;root.add(gliders)
 return {count:geo.instanceCount,step(t){tick.value=t}}
}
export function atmosphere(scene,world,material){
 cloudscape(scene,material)
 const rail=horizon(scene),flow=currents(scene,world)
 return {count:flow.count,update(t){rail(t);flow.step(t)}}
}