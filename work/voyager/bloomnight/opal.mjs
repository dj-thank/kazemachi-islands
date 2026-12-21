import {frameSize} from './display-area.mjs'
// A lens for the sky-field pass. The lettering and the map remain the HTML
// layer at device resolution. Depth is from the exact visible meshes, including
// skinned / instanced crowds and vehicles, never a second proxy scene.
import * as T from 'three'
import {weatherPlate} from './cloudline.mjs'
const vertexShader=`varying vec2 st;
void main(){st=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`
const common=`
varying vec2 st;
uniform sampler2D plate,zbuf;
uniform vec2 planes,fp,dx;
uniform float night,dusk;
uniform vec4 lens;
float linearDepth(vec2 p){
 float z=texture2D(zbuf,p).x;
 return planes.x/(1.-z*(1.-planes.x/planes.y));
}
float luma(vec3 c){return dot(c,vec3(.24,.65,.11));}
vec3 pt(vec2 p){
 float z=linearDepth(p);
 return vec3((p*2.-1.)*fp,-1.)*z;
}
float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.0058388))));}
`
const filter=`
// Estimate the tangent plane from the two least discontinuous differences.
float exposed(vec2 p,vec3 P){
 vec3 x=pt(p+vec2(dx.x,0.))-P;
 vec3 X=P-pt(p-vec2(dx.x,0.));
 vec3 y=pt(p+vec2(0.,dx.y))-P;
 vec3 Y=P-pt(p-vec2(0.,dx.y));
 vec3 N=normalize(cross(abs(x.z)<abs(X.z)?x:X,abs(y.z)<abs(Y.z)?y:Y));
 if(length(N)<.5)return 0.;
 float limit=-P.z*.096;
 float a=6.283185*grain(gl_FragCoord.xy);
 vec2 v=vec2(cos(a),sin(a));
 float n=0.;
 for(int j=0;j<NS;j++){
   float t=(float(j)+.44)/float(NS);
   vec2 uv=p+dx*v*(1.27+t*t*min(.031/dx.y,96.));
   vec3 d=pt(uv)-P;
   float r=length(d);
   float power=max(0.,dot(N,d)/max(.000001,r)-.081);
   n+=power*(1.-smoothstep(.16,1.,r/limit));
   v=mat2(-.73737,.67549,-.67549,-.73737)*v;
 }
 return min(.384,n*(1.91/float(NS)));
}
float blurRadius(float dist){
 if(lens.y<=0.)return 0.;
 float blur=abs(1.-lens.x/dist);
 return clamp(blur-.176,0.,1.024)*lens.y;
}
void main(){
 vec2 p=(floor(st/dx)+.5)*dx;
 vec3 P=pt(p);
 float z=-P.z;
 float ao=(z>planes.y*.93||z<=planes.x*1.02)?0.:exposed(p,P);
 float g=linearDepth(st);
 gl_FragColor=vec4(ao,log2(z),blurRadius(g),1.);
}`
const flares=`
uniform sampler2D src;
uniform vec2 axis;
uniform float first;
vec3 getLight(vec2 p){
 vec3 c=min(vec3(3.),texture2D(src,p).rgb);
 if(first<.5)return c;
 return c*smoothstep(.51,1.525,luma(c)*.67+.33*max(max(c.r,c.b),c.g));
}
void main(){
 vec3 v=getLight(st)*.227027;
 v+=(getLight(st-axis*1.3846)+getLight(st+axis*1.3846))*.316216;
 v+=(getLight(st-axis*3.23077)+getLight(st+axis*3.23077))*.07027;
 gl_FragColor=vec4(v,1.);
}`
const develop=`
uniform sampler2D shade,halo,veil;
float blurRadius(float dist){
 float blur=abs(1.-lens.x/dist);
 return clamp(blur-.176,0.,1.024)*lens.y;
}
vec3 develop(vec2 uv,float z){
 vec3 sharp=texture2D(plate,uv).rgb;
 #ifdef RACK
 float scale=blurRadius(z);
 float rr=scale/(1080.*dx.y);
 if(rr>.39){
   // Disc of confusion in pixels. Suppress foreground light leakage
   // across a sharp silhouette by rejecting samples outside their own CoC.
   float angle=grain(gl_FragCoord.xy)*.94;
   vec2 v=vec2(cos(angle),sin(angle));
   vec3 total=sharp;
   float w=1.;
   for(int j=0;j<POINTS;j++){
     float d=sqrt((float(j)+.51)/float(POINTS));
     vec2 p=uv+v*dx*rr*d;
     float t=linearDepth(p);
     vec3 col=min(vec3(3.4),texture2D(plate,p).rgb);
     float g=(t<z*.971)?smoothstep(-.42,.38,blurRadius(t)-scale*d):1.;
     float h=g*(1.+min(1.53,luma(col)*.72));
     total+=h*col;w+=h;
     v=mat2(-.73737,.67549,-.67549,-.73737)*v;
   }
   sharp=mix(sharp,total/w,smoothstep(.39,1.491,rr));
 }
 #endif
 return sharp;
}
void main(){
 float z=linearDepth(st);
 vec3 c=develop(st,z);
 vec2 rr=dx*1.24;
 float z0=log2(z);
 float ao=0.,mass=.001;
 for(int i=0;i<9;i++){
    vec2 offset=vec2(float(i%3-1),float(i/3-1));
    vec3 detail=texture2D(shade,st+rr*offset).rgb;
    float t=exp2(-abs(detail.y-z0)*44.)*(i==4?2.:1.);
    mass+=t;ao+=detail.x*t;
 }
 c*=1.-lens.w*ao/mass*vec3(.936,.958,.91);
 vec2 center=(st-.5);
 float r=dot(center,center);
 vec3 mist=texture2D(halo,st).rgb;
 #ifdef HAZE
 vec3 wide=texture2D(veil,st).rgb;
 #else
 vec3 wide=mist*.4;
 #endif
 c+=(mist*.143+wide*.124)*lens.z*mix(.72,1.,night);
 c*=vec3(1.013,.993,1.002);
 float k=luma(c);
 c=mix(vec3(k),c,.984);
 // Roll just the highlights. Leave the indigo of the night sky in the toe.
 vec3 u=max(c-.68,0.);
 c=min(c,vec3(.68))+.32*u/(u+.32);
 c*=1.012-.484*r*r-.111*r;
 c+=vec3(.0009,.0013,.0035)*max(0.,1.-k*2.4);
 gl_FragColor=vec4(max(c,0.),1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(grain(gl_FragCoord.xy+12.)-.5)/296.;
}`
const make=(w,h,linear=false,samples=0)=>new T.WebGLRenderTarget(w,h,{
  type:T.HalfFloatType,magFilter:linear?T.LinearFilter:T.NearestFilter,minFilter:linear?T.LinearFilter:T.NearestFilter,
  depthBuffer:false,stencilBuffer:false,samples
})
function opticalBench(R,studio){
 const size=new T.Vector2(),gl=R.getContext()
 const hdr=R.extensions.has('EXT_color_buffer_float')
 if(!hdr||!R.capabilities.isWebGL2)return null
 const clouds=weatherPlate(studio)
 const plate=make(2,2,true)
 plate.depthBuffer=true
 const counts=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)
 const zCounts=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES)
 const legal=[...counts].filter(n=>n<=4&&zCounts.includes(n))
 plate.samples=legal.length?Math.max(...legal):0
 const makeDepth=()=>{const z=new T.DepthTexture(2,2,T.UnsignedIntType);z.format=T.DepthFormat;return z}
 plate.depthTexture=makeDepth()
 const ao=make(2,2),b1=make(2,2,true),b2=make(2,2,true),b3=studio?make(2,2,true):null,b4=studio?make(2,2,true):null
 const screens=[ao,plate,b1,b2,b3,b4].filter(Boolean)
 const U={plate:{value:plate.texture},zbuf:{value:plate.depthTexture},shade:{value:ao.texture},halo:{value:b2.texture},veil:{value:b4?.texture||null},
  planes:{value:new T.Vector2()},fp:{value:new T.Vector2()},dx:{value:new T.Vector2()},lens:{value:new T.Vector4()},
  src:{value:plate.texture},axis:{value:new T.Vector2()},first:{value:0},night:{value:1},dusk:{value:0}}
 const quad=new T.BufferGeometry()
 quad.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const scene=new T.Scene(),passes=[]
 const pass=(shader,defines={})=>{let m=new T.ShaderMaterial({vertexShader,fragmentShader:common+shader,depthWrite:false,depthTest:false,uniforms:U,defines})
 passes.push(m);return m}
 const ambient=pass(filter,{NS:studio?21:9}),bright=pass(flares)
 const screen=pass(develop,studio?{RACK:1,HAZE:1,POINTS:29}:{})
 const mesh=new T.Mesh(quad,ambient)
 mesh.frustumCulled=false;scene.add(mesh)
 function apply(dst,m){mesh.material=m;R.setRenderTarget(dst);m.uniformsNeedUpdate=true;R.render(scene,flat)}
 function blit(src,dst,x,y,init=0){U.src.value=src.texture;U.axis.value.set(x/dst.width,y/dst.height);U.first.value=init;apply(dst,bright)}
 function run(world,camera,params){
   const visible=frameSize(R.domElement)
   size.set(visible.width,visible.height)
   const w=size.x,h=size.y
   if(w<4||h<4)return false
   if(plate.width!==w||plate.height!==h){
    plate.setSize(w,h)
    ao.setSize(Math.ceil(w/2),Math.ceil(h/2))
    for(const b of [b1,b2])b.setSize(Math.ceil(w/4),Math.ceil(h/4))
    if(studio)for(const b of [b3,b4])b.setSize(Math.ceil(w/9),Math.ceil(h/9))
   }
   U.dx.value.set(1/w,1/h)
   U.planes.value.set(camera.near,camera.far)
   U.fp.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
   U.night.value=world.userData.skyLight?.night.value??1
   U.dusk.value=world.userData.skyLight?.dusk.value??0
   U.lens.value.set(...params)
   try{
    clouds.paint(R,world,camera,w,h)
    R.setRenderTarget(plate);R.render(world,camera)
    const old={...R.info.render}
    apply(ao,ambient)
    blit(plate,b1,.853,0,1)
    blit(b1,b2,0,.853)
    if(studio){blit(b2,b3,1.322,0);blit(b3,b4,0,1.322)}
    apply(null,screen)
    if(studio&&control.inspect)control.inspect({R,plate,camera,world,common,U,pass,apply})
    Object.assign(R.info.render,{calls:old.calls+(studio?6:4),triangles:old.triangles+(studio?6:4),points:old.points,lines:old.lines})
   }finally{clouds.detach();if(R.getRenderTarget())R.setRenderTarget(null)}
   return true
 }
 const control={run,plate,inspect:null,dispose(){clouds.dispose();for(const t of screens)t.dispose();for(const p of passes)p.dispose();quad.dispose()}}
 return control
}
export function projection(){
 let lab=null,quiet=0,since=0,marks=0,lag=0,disabled=false
 const studio=false
 const params=[1,0,.86,1]
 function render(R,world,camera,opts){
   if(disabled||opts.lite||R.xr?.isPresenting||(!studio&&navigator.deviceMemory&&navigator.deviceMemory<4))return false
   if(!lab){
    try{lab=opticalBench(R,studio)}catch{disabled=true;return false}
    if(!lab){disabled=true;return false}
   }
   if(!studio){
     const cur=performance.now()
     const delta=cur-since
     since=cur
     if(marks++<40||document.hidden||delta>190){lag=0}
     else if(delta>39){if(++lag>22){disabled=true;lab.dispose();lab=null;return false}}
     else lag=Math.max(0,lag-1)
   }
   return lab.run(world,camera,params)
 }
 // Compile for the same target and colour space that the camera sees.
 // A second pass targeting the default framebuffer would not warm the
 // linear, offscreen variants used on the parade route.
 function prelight(R,mesh,camera,world){
   if(!R?.compile||!camera||!world||!mesh||R.xr?.isPresenting)return
   const prev=R.getRenderTarget()
   const target=lab&&!disabled?lab.plate:null
   try{
     if(prev!==target)R.setRenderTarget(target)
     // WebGL compiles in parallel where supported. No per-material polling
     // remains when a city or its actors leave before a request is ready.
     R.compile(mesh,camera,world)
   }finally{if(prev!==target)R.setRenderTarget(prev)}
 }
 return {render,prelight}
}

