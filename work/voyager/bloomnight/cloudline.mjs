// Two layers share the same airspace in every address and camera. View rays
// march through a periodic 3D density field below the piers and above the sails.
// The clear corridor in between is the actual corridor the trains fly in.
import {T,rng} from './primitives.mjs'
const skyVolume=`
precision highp sampler3D;
uniform sampler3D grain;
uniform mat4 rays;
uniform vec3 eye,sun;
uniform float t,night,dusk;
varying vec2 st;
float n(vec3 p){return texture(grain,p).r;}
float noise(vec3 p){
 return n(p)*.613+n(p*2.163+6.724)*.247+n(p*4.27+9.48)*.094+n(p*9.8+7.489)*.046;
}
void main(){
 vec3 d=normalize((rays*vec4(st*2.-1.,1.,1.)).xyz);
 // Intersect the ray with the two faces of a cloud bank. Cameras in
 // free flight may be in or above either bank, with a negative near hit.
 bool upper=d.y>0.;
 float y=upper?987.:-648.;
 float r=upper?258.:355.;
 float slope=abs(d.y);
 float safeDir=upper?max(.000001,d.y):min(-.000001,d.y);
 vec2 limits=(vec2(y-r,y+r)-eye.y)/safeDir;
 float l=max(0.,min(limits.x,limits.y)),h=min(8650.,max(limits.x,limits.y));
 if(h<=l||slope<=.001){gl_FragColor=vec4(0.);return;}
 vec3 opal=mix(vec3(1.36,1.471,1.537),vec3(1.97,.923,.477),dusk);
 opal=mix(opal,vec3(.074,.179,.44),night);
 vec3 base=mix(vec3(.143,.399,.761),vec3(.505,.169,.287),dusk);
 base=mix(base,vec3(.006,.014,.063),night);
 vec3 mist=mix(vec3(.732,.891,1.),vec3(1.48,.546,.347),dusk);
 mist=mix(mist,vec3(.042,.037,.144),night);
 float lam=max(0.,dot(d,sun));
 float halfLight=pow(lam,6.)*.46+pow(lam,37.)*1.38;
 float w=(h-l)/float(STEPS),jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583715))));
 float dist=l+w*(.262+.43*jitter);
 vec4 c=vec4(0.);
 for(int i=0;i<STEPS;i++){
  if(c.a>.994)break;
  vec3 x=eye+dist*d;
  vec3 uv=x*vec3(.000051,.00008,.000051)+vec3(t*.00062,0.,t*.00038);
  float b=(x.y-y)/r,ceiling=upper?.532:.422;
  float gross=n(uv)*.613+n(uv*2.163+6.724)*.247;
  float density=gross+.14-ceiling-.376*b*b;
  if(density>.0){
    density+=n(uv*4.27+9.48)*.094+n(uv*9.8+7.489)*.046-.14;
    if(density>0.){
      vec3 lit=uv+sun*.00478;
      float facing=clamp((gross-(n(lit)*.613+n(lit*2.163+6.724)*.247))*4.36+.512+.264*b,.0,1.);
      vec3 v=mix(base,opal,facing*.89+.067);
      v+=opal*(.13+.87*facing)*halfLight;
      v=mix(v,mist,.813*(1.-exp(-.000341*dist)));
      float a=(1.-exp(-w*density*.115))*(1.-smoothstep(4270.,8510.,dist));
      c+=vec4(v,1.)*a*(1.-c.a);
    }
  }
  dist+=w;
 }
 // The integrated volume, not the extinction per ray step, gets the
 // atmospheric fade. This keeps the horizon soft from every height.
 gl_FragColor=c*smoothstep(.002,.135,slope);
}`
export function weatherPlate(studio){
 const rand=rng(94771),side=64,voxels=new Uint8Array(side**3)
 for(let i=0;i<voxels.length;i++)voxels[i]=rand()*256
 const field=new T.Data3DTexture(voxels,side,side,side)
 field.format=T.RedFormat;field.type=T.UnsignedByteType;field.magFilter=field.minFilter=T.LinearFilter
 field.wrapS=field.wrapT=field.wrapR=T.RepeatWrapping;field.needsUpdate=true
 const sky=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const target=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthBuffer:false,stencilBuffer:false})
 const u={grain:{value:field},rays:{value:new T.Matrix4()},eye:{value:new T.Vector3()},sun:{value:new T.Vector3()},t:{value:0},night:{value:0},dusk:{value:0}}
 const g=new T.PlaneGeometry(2,2)
 const m=new T.ShaderMaterial({
    uniforms:u,depthWrite:false,depthTest:false,defines:{STEPS:studio?39:16},
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:skyVolume
 })
 const quad=new T.Mesh(g,m);sky.add(quad);quad.frustumCulled=false
 let light,flat
 function paint(R,scene,camera,w,h){
   if(!light||light!==scene.userData.skyLight){light=scene.userData.skyLight;flat=scene.getObjectByName('雲紋の外壁')}
   if(!light?.mistMix)return
   const N=light.night.value,D=light.dusk.value
   const x=studio?Math.min(.551,1392/w):Math.min(.274,412/w)
   const ww=Math.max(30,Math.floor(w*x)),hh=Math.max(18,Math.floor(h*x))
   if(target.width!==ww||target.height!==hh)target.setSize(ww,hh)
   u.sun.value.set(-.833,.315-.221*D,-.721).normalize()
   u.eye.value.copy(camera.position)
   u.rays.value.extractRotation(camera.matrixWorld).multiply(camera.projectionMatrixInverse)
   u.night.value=N;u.dusk.value=D;u.t.value=light.seconds.value
   R.setRenderTarget(target);R.render(sky,cam)
   light.mistMix.value=1;light.banks.value=target.texture
   light.viewport.value.set(1/w,1/h)
   if(flat)flat.visible=false
 }
 function detach(){
  if(light?.mistMix){light.mistMix.value=0;light.banks.value=null}
  if(flat)flat.visible=true
 }
 return {paint,detach,dispose(){detach();target.dispose();field.dispose();m.dispose();g.dispose()}}
}

