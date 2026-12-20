// Three lighting rigs interpolate in linear colour. The lower sky and high sky
// share the same horizon. The sun, air haze, surface lights and sky use one time.
import * as T from 'three'
import {polar,object,rng,C,S,pi,tau,swatch as p} from './dockyard.mjs'
import {decks} from './port-terraces.mjs'
import {eachShop,streetLamps} from './market-day.mjs'
const palette=[
 // top, sky, horizon, floor, under, fog, key, skylight, bounce, strength
 [0x73c9ed,0xc9efff,0xfffefd,0xe4f4fd,0x9cd4ed,0xf4fbff,0xfff0d7,0xfffcff,0xbdcfee,1.86,2.25],
 [0x494782,0xfe9385,0xffe0ac,0xfaa886,0x9065a2,0xffc4a1,0xffb367,0xffc1b7,0x9284d6,2.71,1.97],
 [0x080b30,0x1b3176,0x674998,0x1c3471,0x081637,0x423d85,0x8edefb,0x79a6ef,0x9764c3,1.82,1.52]
].map(r=>r.map((c,j)=>j<9?new T.Color(c):c))
const common='uniform vec3 zen,highSky,lowSky,below,abyss;uniform float night,dusk,seconds;\n'
const skyFragment=common+`
varying vec3 ray;
void main(){
 vec3 d=normalize(ray);
 float h=d.y+.055;
 float rim=exp(-abs(h)*9.);
 vec3 sky=mix(lowSky,highSky,smoothstep(-.025,.315,h));
 sky=mix(sky,zen,smoothstep(.16,.82,h));
 vec3 sea=mix(abyss,below,smoothstep(-.98,-.21,h));
 vec3 col=mix(sea,sky,smoothstep(-.33,.002,h));
 vec3 sun=normalize(vec3(-.833,.086,-.721));
 float light=max(0.,dot(sun,d));
 float sz=distance(d,sun);
 col+=vec3(1.,.544,.212)*(.68*pow(light,25.)+.23*pow(light,4.))*dusk;
 col+=vec3(1.,.902,.594)*dusk*(1.-smoothstep(.040,.041,sz));
 col+=vec3(.26,.14,.08)*(1.-dusk-night)*pow(light,6.);
 col+=vec3(.11,.072,.13)*rim*dusk;
 vec3 axis=normalize(vec3(.29,.28,-.93));
 float lunar=distance(axis,d);
 float shadowEdge=distance(normalize(axis+vec3(.013,.013,0.0)),d);
 float disk=(1.-smoothstep(.034,.0348,lunar))*smoothstep(.030,.031,shadowEdge);
 col+=night*vec3(.57,.835,1.)*(disk*1.3+.22*exp(-12.*lunar)+.14*exp(-4.*lunar*lunar*96.));
 float ribbon=d.y+.071+.172*sin(d.x*4.7+d.z*2.+seconds*.022);
 float skyBand=exp(-abs(ribbon)*15.)+exp(-abs(ribbon-.133)*24.)*.22;
 col+=vec3(.006,.044,.068)*skyBand*night;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.0058388))))-.5;
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=grain/320.;
}`
function dome(scene,u){
 const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:u,
 vertexShader:`varying vec3 ray;void main(){ray=position;vec4 pos=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=pos.xyww;}`,
 fragmentShader:skyFragment})
 const mesh=new T.Mesh(new T.SphereGeometry(3600,44,24),mat)
 mesh.name='風の空';mesh.frustumCulled=false;mesh.renderOrder=-60;scene.add(mesh)
 return mesh
}
function constellations(scene,u){
 const geometry=new T.BufferGeometry(),pts=[],spans=[],random=rng(42413)
 // Fixed on the sky sphere so that turning and looking up feels continuous.
 for(let i=0;i<4600;i++){
  const a=random()*tau,e=Math.asin(random()*2-1)
  pts.push(...polar(3320*C(e),3320*S(e),a))
  spans.push(random(),random()**8)
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geometry.setAttribute('feature',new T.Float32BufferAttribute(spans,2))
 const material=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`attribute vec2 feature; varying vec2 fx;uniform float seconds;
 void main(){
  fx=vec2(.76+.21*sin(seconds*1.5+feature.x*43.),feature.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  gl_PointSize=2.75+feature.y*9.;
 }`,
 fragmentShader:`uniform float night,dusk;varying vec2 fx;void main(){
  vec2 xy=abs(gl_PointCoord.xy-.5)*2.;
  float r=length(xy),crossL=exp(-min(xy.x,xy.y)*22.)*max(0.,1.-r);
  float value=min(1.,.26*exp(-r*3.)+1.72*exp(-r*r*19.)+fx.y*crossL);
  gl_FragColor=vec4(mix(vec3(.52,.76,1.),vec3(1.,.85,.549),fx.y),value*fx.x*(night+dusk*.127));
 }`})
 const stars=new T.Points(geometry,material)
 stars.frustumCulled=false;stars.name='薄暮の星';stars.renderOrder=-42;scene.add(stars)
 return stars
}
// Small pools of light stay in world space. An opaque lamp uses the usual
// depth buffer; additive halos sit just outside its surface and fade at noon.
function lampGrid(scene,u){
 const points=[],types=[]
 function lamp(pt,r,style){points.push(...pt);types.push(r,style)}
 for(const [i,[r,y]]of decks.entries()){
  if(i===3)continue
  const n=i===4?240:180
  const ext=i===1?6.4:4.2
  for(let j=2;j<n;j+=6){
   const a=tau*j/n
   if(Math.abs(a%(pi/6)-pi/12)*(r+ext)<6.35)continue
   lamp(polar(r+ext-.28,y+4.05,a),3.4,j%4?0:.5)
  }
  for(let j=0;j<96;j++)lamp(polar(r+.91,y-.83,j*tau/96),j%4?2.24:4,i%2?1:0)
 }
 // The twin lamps and string lights follow their actual attachment points.
 for(const {a} of streetLamps){
  for(const x of [-.577,.577])lamp([207*S(a)+x*C(a),15.212,207*C(a)-x*S(a)],1.46,0)
  for(let i=1;i<9;i++){
   const t=i/9,x=.209*S(t*pi),r=207-5.82*t
   lamp([r*S(a)+x*C(a),16.237-.83*S(pi*t),r*C(a)-x*S(a)],.48,0)
  }
 }
 for(let j=0;j<24;j++)lamp(polar(113,67.62,j*tau/24),9,0)
 for(let j=0;j<16;j++)lamp(polar(103,-41,tau*(j+.5)/16),15,1)
 for(let k=0;k<5;k++)for(let j=0;j<8;j++)lamp(polar((37-k*3.25)*1.65,-218-66*k,tau*(j+.1*k)/8),14,j%2?1:0)
 for(let j=0;j<12;j++){
  let a=j*tau/12
  lamp([120*C(a)*C(.248)+7*S(.248),188+120*S(a),7*C(.248)-120*C(a)*S(.248)],12,0)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('spec',new T.Float32BufferAttribute(types,2))
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,
 vertexShader:`attribute vec2 spec;varying float style;uniform float lampScale;
 void main(){
  style=spec.y;vec4 mv=modelViewMatrix*vec4(position,1.);
  gl_PointSize=clamp(spec.x*lampScale/max(.2,-mv.z),2.85,96.);
  mv.z+=min(-mv.z*.035,spec.x*.19);
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`varying float style;uniform float night,dusk;
 void main(){
  vec2 d=(gl_PointCoord-.5)*2.;float r=dot(d,d);
  float power=.84*exp(-r*89.)+.38*exp(-r*14.)+.20*exp(-r*4.);
  vec3 col=mix(vec3(1.,.695,.295),vec3(.27,.859,1.),style);
  gl_FragColor=vec4(col,power*(night+.5*dusk));
 }`})
 const halo=new T.Points(g,mat)
 halo.name='回廊と風車の灯り';halo.renderOrder=5;scene.add(halo)
 return halo
}
const painting=`
 vec3 base=diffuseColor.rgb;
 float br=max(base.r,max(base.g,base.b));
 float saturation=br-min(base.r,min(base.g,base.b));
 float warm=smoothstep(.58,.87,base.r)*smoothstep(.26,.43,base.g)*(1.-smoothstep(.084,.36,base.b));
 float windowPane=smoothstep(.39,.59,base.g)*smoothstep(.48,.64,base.b)*(1.-smoothstep(.15,.37,base.r));
 float band=smoothstep(.27,.6,saturation);
 float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
 
 vec3 N=inverseTransformDirection(normal,viewMatrix);
 float facing=dot(N,normalize(vec3(-.734,.636,.35)));
 float spark=pow(max(0.,dot(reflect(-normalize(vViewPosition),normal),normalize(mat3(viewMatrix)*vec3(-.59,.76,.31)))),19.);
 vec3 gold=vec3(1.,.54,.14);
 vec3 lit=outgoingLight;
 lit*=mix(vec3(.909,.947,1.),vec3(1.017,.998,.985),smoothstep(-.225,.48,facing));
 lit+=spark*br*vec3(.168,.14,.105)*(.2+.8*warm);
 lit+=edge*mix(vec3(.047,.07,.097),vec3(.06,.145,.225),night)*br;
 lit+=night*(base*band*.243+warm*vec3(.88,.277,.068)+windowPane*vec3(.125,.37,.452));
 lit+=dusk*(vec3(.68,.388,.175)*windowPane+vec3(.43,.198,.078)*warm);
 lit+=.025*band*base;
 outgoingLight=lit;
`
function lightShader(mat,u,how){
 const baseCompile=mat.onBeforeCompile,orig=mat.customProgramCacheKey()
 mat.onBeforeCompile=function(shader,renderer){
  baseCompile.call(this,shader,renderer)
  Object.assign(shader.uniforms,u)
  let s=shader.fragmentShader
  if(how==='building')s=s.replace('#include <opaque_fragment>',painting+'\n#include <opaque_fragment>')
  if(how==='clouds')s=s.replace('#include <opaque_fragment>',`
   float pale=smoothstep(.64,.98,outgoingLight.r);
   vec3 duskCloud=mix(vec3(.67,.32,.43),vec3(1.,.73,.539),pale);
   vec3 nightCloud=mix(vec3(.065,.131,.311),vec3(.038,.068,.191),pale);
   outgoingLight=mix(outgoingLight,duskCloud,dusk);
   outgoingLight=mix(outgoingLight,nightCloud,night);
   #include <opaque_fragment>`)
  if(how==='horizon')s=s.replace('#include <opaque_fragment>',`
   outgoingLight=mix(outgoingLight,outgoingLight*vec3(.92,.38,.29)+vec3(.11,.038,.092),dusk);
   outgoingLight=mix(outgoingLight,outgoingLight*vec3(.61,.49,.8)+vec3(.05,.04,.13),night);
   #include <opaque_fragment>`)
  if(how==='air')s=s.replace('gl_FragColor=vec4(pigment,1.);','gl_FragColor=vec4(pigment*(1.+night*.38)+night*vec3(.043,.026,.057),1.);')
  if(how==='building'){
   s='uniform vec3 shore;\n'+s.replace('#include <fog_fragment>',`
    #include <fog_fragment>
    #ifdef USE_FOG
    float mistLayer=shore.z*smoothstep(shore.x,shore.y,vFogDepth);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,mistLayer);
    #endif`)
  }
  shader.fragmentShader=common+s
 }
 mat.customProgramCacheKey=()=>orig+'-sunclock-6-'+how
}
export function sunclock(scene,sun,hemi){
 const u={shore:{value:new T.Vector3(0,1,0)},night:{value:0},dusk:{value:0},seconds:{value:0},lampScale:{value:800}}
 scene.userData.shore=u.shore.value
 const names=['zen','highSky','lowSky','below','abyss']
 for(const k of names)u[k]={value:new T.Color()}
 const materials=new Set()
 scene.traverse(o=>{
  if(!o.isMesh||materials.has(o.material))return
  const m=o.material
  materials.add(m)
  if(m.isMeshLambertMaterial)lightShader(m,u,'building')
  else if(o.name==='雲紋の外壁')lightShader(m,u,'clouds')
  else if(o.name==='水平線を行く大環航路')lightShader(m,u,'horizon')
  else if(o.name==='島と港を結ぶ紙の飛脚')lightShader(m,u,'air')
 })
 const lightPools=quayLighting(scene,u)
 const sky=dome(scene,u),stars=constellations(scene,u),lanterns=lampGrid(scene,u)
 const change=(dusk,night)=>{
  const day=1-dusk-night
  const weight=[day,dusk,night]
  u.dusk.value=dusk;u.night.value=night
  const targets=[...names.map(k=>u[k].value),scene.fog.color,sun.color,hemi.color,hemi.groundColor]
  for(const [j,c]of targets.entries()){
   c.setRGB(0,0,0)
   for(let i=0;i<3;i++)c.add(palette[i][j].clone().multiplyScalar(weight[i]))
  }
  sun.intensity=weight.reduce((a,k,i)=>a+palette[i][9]*k,0)
  hemi.intensity=weight.reduce((a,k,i)=>a+palette[i][10]*k,0)
  sun.position.set(-.59-.45*dusk+.98*night,.76-.53*dusk,.41-.74*dusk-.2*night).normalize()
  scene.fog.near=501+120*night;scene.fog.far=2110+300*night
  scene.background.copy(scene.fog.color)
  stars.visible=lanterns.visible=night+dusk>.002
 }
 change(0,0)
 return {change,update(t,cam){
  u.seconds.value=t;u.shore.value.z=0
  // As the camera retreats, keep the centre of the city in the clear air.
  const pullback=Math.max(0,cam.position.length()-817)
  scene.fog.near=501+120*u.night.value+pullback
  scene.fog.far=2310+300*u.night.value+pullback+Math.min(620,Math.max(0,pullback)*.976)
  lightPools.visible=cam.position.y>11.28&&Math.abs(cam.position.y-11.3)<52&&Math.abs(Math.hypot(cam.position.x,cam.position.z)-204)<88
  sky.position.copy(cam.position);stars.position.copy(cam.position)
  u.lampScale.value=(globalThis.innerHeight||800)*cam.projectionMatrix.elements[5]*.94
 }}
}

// Footprint on the actual market paving. A single instancing-free batch
// carries the gradients, so it does not add dozens of expensive point lights.
function quayLighting(scene,u){
 const xyz=[],uvs=[],kinds=[],index=[]
 function stamp(a,r,w,d,type){
  const base=xyz.length/3
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const R=r+j*d,X=w*i
   xyz.push(R*S(a)+X*C(a),11.286,R*C(a)-X*S(a))
   uvs.push(i,j);kinds.push(type)
  }
  index.push(base,base+2,base+1,base,base+3,base+2)
 }
 eachShop(({q,w,kind})=>stamp(q,202.68,w*.766,1.69,1+kind))
 for(const {a} of streetLamps)stamp(a,204.772,4.42,2.48,0)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 geo.setAttribute('kind',new T.Float32BufferAttribute(kinds,1))
 geo.setIndex(index)
 const material=new T.ShaderMaterial({
  uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`attribute float kind; varying vec2 pane;varying float type,fade;
   void main(){
    pane=uv;type=kind;
    vec4 pt=modelViewMatrix*vec4(position,1.);
    fade=1.-smoothstep(36.,68.,length(pt.xyz));
    gl_Position=projectionMatrix*pt;
   }`,
  fragmentShader:`uniform float night,dusk; varying vec2 pane;varying float type,fade;
   void main(){
    float d=dot(pane,pane);float light=night+.54*dusk;
    float glow=pow(max(0.,1.-d),2.);
    vec3 col=vec3(1.,.784,.43);
    float power=glow*light*.51;
    if(type>.5){
     vec2 q=abs(pane);float window=(1.-smoothstep(.49,1.,q.x))*(1.-smoothstep(.06,1.,q.y));
     vec3 tint=type>3.5?vec3(.93,.72,1.):type>2.5?vec3(1.,.81,.56):type>1.5?vec3(.38,.976,1.):vec3(1.,.65,.59);
     col=mix(vec3(.078,.197,.314),tint,min(1.,light*1.38));
     power=window*(.235+.166*light);
    }
    gl_FragColor=vec4(col,power*fade);
   }`
 })
 const m=new T.Mesh(geo,material);m.name='店先を照らす灯り';m.renderOrder=1;scene.add(m)
 return m
}
