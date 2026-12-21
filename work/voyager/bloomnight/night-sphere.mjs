import {frameSize} from './display-area.mjs'
// Physical sky inside the eyepiece. The aperture encloses a complete star
// field, with a separate, close layer of moving warm sparks.
import {T,V,Yard,PI,tau,S,C,grp,draw,mat,glow,rng,halos,glowTex} from './primitives.mjs'
const gold=0xffca71,amber=0xf59943
export function cobaltSky(root){
 const sphere=new T.Mesh(new T.SphereGeometry(41,40,28),new T.ShaderMaterial({
  depthWrite:true,side:T.BackSide,uniforms:{age:{value:0},tint:{value:new T.Color(.11,.57,.63)}},
  vertexShader:`varying vec3 view;
  void main(){view=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 view;uniform float age;uniform vec3 tint;
  float hash(vec2 u){
   vec3 p=fract(vec3(u.xyx)*vec3(.11369,.13787,.09987));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);
  }
  float field(vec2 x){
    vec2 p=floor(x),r=fract(x);r=r*r*(3.-2.*r);
    return mix(mix(hash(p),hash(p+vec2(1.,0.)),r.x),
     mix(hash(p+vec2(0.,1.)),hash(p+vec2(1.)),r.x),r.y);
  }
  void main(){
    vec3 s=normalize(view);vec2 uv=s.xy+vec2(0.,.12);
    float z=uv.y-.16*sin(3.9*uv.x-.68)-.117;
    vec2 u=vec2(uv.x,z);
    float n=field(u*6.+vec2(.005*age,78.));
    mat2 rot=mat2(.79,.61,-.61,.79);
    n+=field(rot*u*17.+12.1)*.47+field(u*40.8+18.)*.19+field(rot*u*105.2)*.118;
    float lane=abs(z+.105*(n-1.04));
    vec3 ink=mix(vec3(.022,.043,.148),vec3(.041,.096,.224),clamp(1.-abs(s.y),0.,1.));
    ink+=vec3(.179,.069,.22)*(1.-smoothstep(.05,.43,lane))*(.26+n*.66);
    ink+=tint*(.047+.4*n)*exp(-lane*11.)*.92;
    ink+=vec3(.28,.181,.225)*smoothstep(.72,1.41,n)*exp(-lane*15.);
    float vv=uv.y-.12*cos(uv.x*4.2+age*.033)-.151;
    float knot=field(vec2(uv.x*63.+age*.9,vv*2.));
    float nlight=exp(-abs(vv)*11.)*(.18+.82*knot)*smoothstep(.1,.92,n);
    ink+=vec3(.026,.222,.181)*nlight;
    ink*=1.-.22*smoothstep(.24,.94,length(uv));
    gl_FragColor=vec4(ink,1.);
  }`
 }))
 sphere.renderOrder=-4
 root.add(sphere)
 const rand=rng(9485),pts=[],scales=[],rgb=[],p=new T.Color()
 const put=(x,y,z,r,c)=>{pts.push(x,y,z);scales.push(r);rgb.push(...p.set(c).convertLinearToSRGB().toArray())}
 const bright=[]
 for(let i=0;i<3450;i++){
  const x=rand()*2-1,z=-(rand()*.52+.239),y=rand()*.94-.56
  const d=30/Math.hypot(x,y,z)
  let radius=.017+.039*rand()**3
  if(i%18===0)radius+=.067
  let color=[0xffdd96,0xbcecff,0xffefdb,0xe4cffa,0xffffff][i%5]
  put(x*d,y*d,z*d,radius,color)
  if(i%18===0)bright.push([x*d,y*d,z*d,color,.78])
 }
 const dust=new T.BufferGeometry()
 dust.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 dust.setAttribute('sizes',new T.Float32BufferAttribute(scales,1))
 dust.setAttribute('rgb',new T.Float32BufferAttribute(rgb,3))
 const stars=new T.Points(dust,new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{depth:{value:1300},age:{value:0}},
  vertexShader:`uniform float depth;uniform float age;attribute float sizes;attribute vec3 rgb;varying float alpha;varying vec3 col;
  void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
   float s=depth*length(modelMatrix[0].xyz)*sizes/(-p.z);gl_PointSize=clamp(s*1.7,1.2,14.);
   col=rgb;alpha=(.72+.27*sin(position.x*772.+position.y*1.62+age*(.65+fract(position.z))))*clamp(s,.18,1.);
  }`,
  fragmentShader:`varying float alpha;varying vec3 col;
   void main(){vec2 p=(gl_PointCoord-.5)*2.;float q=max(0.,1.-dot(p,p));float v=max(0.,1.-5.*min(abs(p.x),abs(p.y)));
   gl_FragColor=vec4(col,(q*q+v*q*.84)*alpha);}`
 }))
 stars.renderOrder=1
 stars.onBeforeRender=(r,_,cam)=>{stars.material.uniforms.depth.value=frameSize(r.domElement).height*.5*cam.projectionMatrix.elements[5]}
 root.add(stars)
 const flares=halos(root,bright,.57),drift=grp(root)
 // Fine wire orbit, crossing behind the station like a globe's ecliptic.
 const orbit=new Yard(),seeds=[]
 for(let j=0;j<3;j++){
  const r=8.8+j*.4
  const point=x=>[r*x,-.7+j*1.2+(j===2?1:-1)*x*3-.82*C(x*1.79),-5.8+1.44*S(x*3)]
  const row=Array.from({length:77},(_,i)=>point(i/38-1))
  orbit.path(j%2?0x96d9e8:gold,row,.009,j===1?112:86,4)
  for(let n=0;n<17;n++){
   const x=-1+n/8,co=point(x)
   orbit.ball(j===2?0x8be5e9:gold,...co,.021,.022,.022,5)
   if(n%3===1)seeds.push([...co,0xffe0a2,.659])
  }
 }
 draw(drift,orbit,glow({transparent:true,opacity:.374,depthWrite:false}));halos(drift,seeds,.47)
 const moons=[]
 for(let i=0;i<3;i++){
  let r=[.596,.316,.155][i],ring=grp(root,...[[-5.13,2.38,-4.68],[5.203,.69,-5.241],[3.81,-1.746,-4.54]][i])
  const o=new Yard(),stars=new Yard()
  o.ball([0xb74f33,0x1a90ab,0xcd7037][i],0,0,0,r,r,r,36)
  for(let n=-3;n<=2;n++){
   let v=n*r/5,rad=Math.sqrt(r*r-v*v)
   o.ring([0xffba74,0xa5e6cb,0xf9af6e][i],rad,v,.009*r+.007,48,6)
  }
  o.ring(gold,r*1.47,0,.024,62,7)
  for(let k=0;k<4;k++)stars.ring(k===0?0x99fff7:0xffd784,r*(1.38+k*.135),0,.0068,64,5)
  stars.ball(0xffdf98,r*1.786,0,0,.064,.064,.064,10)
  draw(ring,o,mat());draw(ring,stars,glow());halos(ring,[[r*1.78,0,0,0xffd974,.715]],.741)
  moons.push(ring)
 }
 const flecks=[]
 for(let i=0;i<114;i++){
   const a=rand()*tau,r=1.73+rand()*3.87
   flecks.push([r*S(a),rand()*6-2.9,-1.74+r*C(a)*.871,i%3===0?0x77e9ff:0xffdf85,.081+rand()*.162])
 }
 const fireflies=halos(root,flecks,.89)
 const pos=fireflies.geometry.getAttribute('position')
 const pose=(time,pulse,colour)=>{
   sphere.material.uniforms.age.value=stars.material.uniforms.age.value=time
   sphere.material.uniforms.tint.value.setRGB(...colour)
   drift.rotation.z=.061*S(.112*time)
   flares.material.uniforms.alpha.value=.425+.147*S(time*1.728)
   for(let i=0;i<moons.length;i++)moons[i].rotation.set(.272+.1*S(.29*time+i),time*.103*(i+1),i%2?.484:-.441,'ZXY')
   for(let i=0;i<flecks.length;i++){
     const [x,y,z]=flecks[i]
     pos.setXYZ(i,x+.083*S(time*.74+y),y+.164*C(time*1.2+x*4.8)+pulse*.045,z)
   }
   pos.needsUpdate=true;fireflies.rotation.y=-.076*time
   fireflies.material.uniforms.alpha.value=.571+.379*pulse
 }
 return {pose}
}
