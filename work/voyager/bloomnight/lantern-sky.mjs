// A playable epilogue. Each lantern *is* one of the 500 addresses in the
// correspondence archive. The pulse travels the live shortest-path tree.
import {T,Yard,grp,glow,repeat,pose,V,free,PI,tau,S,C,min,max} from './primitives.mjs'
import {wave,clamp,hump,mix,topicFor} from './route.mjs'
import {palette,schemes} from './little-wishes.mjs'
import {residentsInLight} from './midnight.mjs'
const count=500,steps=12,HUB=.36
const {abs,pow,atan2,sqrt}=Math
const tints=[0xff6840,0xffaa27,0xff447e,0xff7da6,0xc89bff,0x76cfff,0x3ce3f1,0x89ffbb,0xffef91,0xff9050]
const turn=(v,r)=>v.applyAxisAngle(up,r),up=V(0,1,0)
function createLamps(g){
 const b=new Yard(),c=new Yard(),white=0xfffce5,gold=0xffc240
 // Tapered paper jackets, lacquer ribs, a silk tail, and light under the foot.
 b.cyl(0xffe5cc,0,0,0,.498,.498,.716,8)
 for(const s of [-1,1]){
  b.cyl(0xffc9b4,0,.419*s,0,s>0?.302:.499,s>0?.499:.302,.14,8)
  c.cyl(0x7e3447,0,.521*s,0,.315,.315,.088,8)
  c.cyl(gold,0,.563*s,0,.33,.33,.023,8)
  c.cyl(0xffea9e,0,.329*s,0,.513,.513,.031,8)
 }
 for(let i=0;i<4;i++){
   const h=i*PI*.5
   c.rod(white,[.5*S(h),-.341,.5*C(h)],[.5*S(h),.34,.5*C(h)],.016,4)
 }
 c.cyl(white,0,-.616,0,.178,.098,.106,6)
 c.box(0xff7258,.043,-.826,.012,.109,.433,.054,0,-.148)
 c.box(gold,-.037,-.843,.013,.078,.365,.043,0,.197)
 const mat=glow(),paper=repeat(g,b.mesh(mat),count),ribs=repeat(g,c.mesh(mat),count)
 for(const m of [paper,ribs]){m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)}
 return {paper,ribs}
}
function glowDots(parent,n){
 const geom=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(n*3),3),rgb=new T.BufferAttribute(new Float32Array(n*3),3)
 const weights=new T.BufferAttribute(new Float32Array(n*2),2)
 for(const a of [xyz,rgb,weights])a.setUsage(T.DynamicDrawUsage)
 geom.setAttribute('position',xyz);geom.setAttribute('pigment',rgb);geom.setAttribute('rad',weights)
 const pixels={value:720}
 const paint=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{pixels},vertexShader:`
 attribute vec3 pigment;
 attribute vec2 rad;
 varying vec3 ink;
 varying float strength;
 uniform float pixels;
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*p;
  float a=pixels*.5*projectionMatrix[1][1]*rad.x/max(.2,-p.z);
  gl_PointSize=clamp(a,1.5,156.);
  ink=pigment;
  strength=rad.y*min(1.,a*.57);
 }`,fragmentShader:`
 varying vec3 ink;
 varying float strength;
 void main(){
   vec2 p=gl_PointCoord*2.-1.;
   float x=dot(p,p);
   if(x>1.)discard;
   float aura=.32*(1.-x)*(1.-x)+.39*exp(-9.*x);
   float middle=exp(-43.*x);
   gl_FragColor=vec4(ink*1.12+vec3(.83,.68,.59)*middle,(aura+middle)*strength);
 }`})
 const m=new T.Points(geom,paint);m.frustumCulled=false;m.renderOrder=6;parent.add(m)
 let used=0
 return {begin(h){used=0;pixels.value=h},add(v,c,d,intensity){if(intensity<=.002||used>=n)return
   xyz.setXYZ(used,v.x,v.y,v.z);rgb.setXYZ(used,c.r,c.g,c.b);weights.setXY(used,d,intensity);used++},
   draw(){geom.setDrawRange(0,used);xyz.needsUpdate=rgb.needsUpdate=weights.needsUpdate=true}}
}
function buildNetwork(graph,home,sites){
 const {cost,previous}=graph.timetable(home-1),out=[],longest=max(...cost.values())
 for(const [stop,hop] of previous){
   const pts=[]
   for(let i=0;i<=steps;i++){
     const q=hop.line.frame(hop.reverse?1-i/steps:i/steps)
     const t=wave(0,1,i/steps)
     const a=sites[hop.from.id+1],b=sites[hop.to.id+1]
     const p=q.center.clone()
     p.y+=mix(a.y-hop.from.pos.y,b.y-hop.to.pos.y,t)+S(PI*t)*5.36
     const d=V().subVectors(b,hop.to.pos).lerp(V().subVectors(a,hop.from.pos),1-t);d.y=0
     pts.push(p.add(d))
   }
   out.push({from:hop.from.id+1,to:stop.id+1,start:cost.get(hop.from)/longest,end:cost.get(stop)/longest,pts})
 }
 return {out,cost,longest}
}
function lines(g,paths){
 const n=paths.length*steps*2,b=new T.BufferGeometry(),v=new Float32Array(n*3),u=new Float32Array(n)
 const vertex=(idx,m,i)=>{m.pts[i].toArray(v,idx*3);u[idx]=mix(m.start,m.end,i/steps)}
 for(let j=0;j<paths.length;j++)for(let i=0;i<steps;i++){
   const a=(j*steps+i)*2;vertex(a,paths[j],i);vertex(a+1,paths[j],i+1)
 }
 b.setAttribute('position',new T.BufferAttribute(v,3));b.setAttribute('arrival',new T.BufferAttribute(u,1))
 const age={value:0},mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{age},vertexShader:`
 attribute float arrival;
 varying float d;uniform float age;
 void main(){d=age-arrival;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying float d;void main(){
    if(d<=0.||d>.91)discard;
    float v=1.-smoothstep(.0,.27,d);
    gl_FragColor=vec4(mix(vec3(.07,.66,.97),vec3(1.,.72,.3),v),(.37+.63*v)*(1.-smoothstep(.21,.91,d)));
 }`})
 const obj=new T.LineSegments(b,mat)
 obj.renderOrder=4;obj.frustumCulled=false;g.add(obj)
 return t=>{age.value=t;obj.visible=t>0&&t<1.92}
}
const hue=x=>new T.Color(x)
export function bloomOfLights({sky,town,data,reduced,W}){
 const g=grp(sky.root);g.name='五百の灯・ひとつの風車'
 const sites=Array.from({length:501},(_,i)=>{
   const s=sky.site(i-1)
   const v=s.centre.clone()
   v.y+=i?24*s.s+12:222
   return v
 })
 const {out,cost,longest}=buildNetwork(sky.rail,town,sites),setLine=lines(g,out)
 const beads=glowDots(g,11500),{paper,ribs}=createLamps(g)
 const use=schemes[data.glass[town]]||'012',primary=+use[0]||0,dir=+use[1]>+use[2]?-1:1
 const tint=hue(palette[primary][0]),ivory=hue(0xffffd2),blue=hue(0x63faff)
 const marks=[]
 // Each of ten petals holds four rows of eleven lanterns. A double
 // necklace at the centre uses the remaining sixty. No duplicate addresses.
 for(let i=0;i<count;i++){
   const t=i+1,j=(i*183+town*79+13)%500
   const petal=j%10,k=(j-petal)/10,u=k%11/10,v=(k/11|0)-1.5,keel=k>=44
   const start=sites[t],stamp=cost.get(sky.rail.stop(i))/longest
   const hot=use.includes('2')&&k%11===10
   const shade=keel?0xffef75:tints[(petal+primary*3)%10]
   const tone=hue(shade).lerp(tint,.103).lerp(ivory,keel?.29:hot?.61:(v>0?.048:.17))
   const color=tone.clone().lerp(ivory,.24),motif=(petal+topicFor(t))%3
   paper.setColorAt(i,color)
   const m={t,index:i,phase:(i*1.2917)%tau,rise:stamp,at:3.02+stamp*1.53+(i%17)*.034,initial:start,p:V(),keel,motif,u,v,petal,k,
    hue:tone,lit:data.opened.includes(t),met:data.reunions.includes(t),x:0,y:0,visible:false,depth:1}
   marks.push(m)
 }
 const windows=residentsInLight(g,W,marks,HUB)
 const star=V(),spark=V(),work=V(),project=V(),world=V()
 function path(m,age,p){
   const {u,v,k,keel,petal,phase}=m
   const now=reduced?10.57:age
   const h=wave(m.at,m.at+4.62,now),dt=now-8.84
   const time=dt<0?dt*.194:dt*.088
   // Flower lives above and behind the port. The tips pitch and twist
   // independently, so even a side view shows the primaries and the ribs.
   let a=time+dir*.216+tau*petal/10
   let radius=68+239*u+v*2.2
   a+=dir*(.28*u+.079*v*(.41+.91*S(u*PI))+.023*S(.98*dt+u*6.31))
   if(keel){radius=24+6.26*(k-44);a=petal*tau/10-time*.47+(k-44)*.505}
   const z=-270+(keel?61:37*S(PI*u)-39*u*u+13*v+21*S(a*3.1+dt*.74))
   p.set(radius*S(a),536+radius*C(a)+2.8*S(phase+now*1.62),z)
   turn(p,HUB)
   if(h<1){
    const w=S(h*PI)
    const x=p.x,z=p.z
    p.x=mix(m.initial.x,x,h)+w*(dir*121*S(phase+2.3*h)+dir*m.initial.z*.284)
    p.y=mix(m.initial.y,p.y,h)+w*(124+106*S(phase+1.289*h))
    p.z=mix(m.initial.z,z,h)+w*(73*C(phase+2.763*h)-dir*m.initial.x*.293)
   }
   return h
 }
 function tick(age,cam,height,select,chime){
  const stamp=reduced?11:age,spread=(stamp-.18)/3.84
  setLine(spread);beads.begin(height)
  const w=wave(7.9,10.29,stamp),echo=stamp-chime
  let delivered=0
  if(spread<1.16)for(const o of out){
    if(o.start>spread||spread>o.end+.103)continue
    for(let j=0;j<5;j++){
      const n=steps*(spread-o.start-j*.0067)/(o.end-o.start)
      if(n<0||n>=steps)continue
      const i=n|0
      spark.lerpVectors(o.pts[i],o.pts[i+1],n-i)
      beads.add(spark,j?blue:ivory,51-j*5,.88-.11*j)
    }
  }
  const view=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse)
  for(const m of marks){
    const {t,p,hue:h,index:i,rise,phase}=m
    const moving=path(m,stamp,p)
    const f=wave(rise-.009,rise+.053,spread)
    if(rise<=spread)delivered++
    const tide=wave(rise+.14,rise,spread)*f
    const twinkle=.5+.5*S(phase*2.447+stamp*2.86)
    const beat=(reduced?0:hump(-.17,.01,.194,.65,echo-(m.keel?0:m.u)*.93))
    const pick=t===select,r=pick?1.59:m.keel?.86:1
    const amount=(.75+twinkle*.094+beat*.477)*r*f*(m.met?1.31:1)
    const scale=max(.001,(7.73+4.3*w+5.77*tide)*amount)
    pose(paper,i,p.x,p.y,p.z,phase+.38*stamp,.111*S(phase+stamp*2.28),.063*C(phase+.7*stamp),scale)
    ribs.setMatrixAt(i,paperMatrix(paper,i))
    if(f>0){
     beads.add(p,pick?ivory:h,scale*(5.78+beat*2.6)+54*tide,.446+.133*twinkle+.27*tide+beat*.31)
     if(!reduced&&moving>0&&moving<1)for(let j=1;j<=11;j++){
       path(m,stamp-.033*j,spark);const z=1-j/12
       beads.add(spark,h,10.41*z+3.16,.673*z+.094)
     }
     if(w>.01&&m.lit){star.copy(p);star.y+=scale*.866;beads.add(star,ivory,12,.903)}
    }
    project.copy(p).applyMatrix4(view)
    m.x=(project.x+1)*.5;m.y=(1-project.y)*.5;m.depth=cam.position.distanceToSquared(p)
    m.visible=f>.12&&project.z<1&&project.z>-1&&m.x>0&&m.x<1&&m.y>.01&&m.y<.99
  }
  if(w>0){
    // Fine lines of light are drawn between the actual neighbouring lamps.
    for(let i=0;i<marks.length;i++){
      const m=marks[i]
      if(m.keel||m.k%11===10)continue
      const end=marks[(i+470)%500]
      if(end.k!==m.k+1||end.petal!==m.petal)continue
      for(let j=1;j<=3;j++){
       work.lerpVectors(m.p,end.p,j*.25)
       beads.add(work,m.hue,7.23,w*(.36+.127*C(stamp*2.61+i)))
      }
    }
  }
  paper.instanceMatrix.needsUpdate=ribs.instanceMatrix.needsUpdate=true
  windows.tick(stamp,reduced?100:echo,height)
  beads.draw()
  return delivered
 }
 const tmp=new T.Matrix4()
 function paperMatrix(m,i){m.getMatrixAt(i,tmp);return tmp}
 function lens(age,vertical,offset=0){
  const t=reduced?11:age,a=wave(.19,9.933,t),pan=wave(6.77,10.6,t)
  const yaw=HUB+.394*(1-a)+.065*S(t*.316)+offset
  const far=vertical?1.007:1
  const r=(1910-811*wave(.1,8.41,t))*far
  return [[r*S(yaw),705-314*wave(7.15,10.63,t)+21*C(t*.414),r*C(yaw)],[-28*pan,151+239*a,-60-41*pan],vertical?67:54.6-5.86*pan]
 }
 return {marks,tick,lens,lines:out.length,dispose:()=>{windows.dispose();paper.dispose();ribs.dispose();free(g)}}
}

