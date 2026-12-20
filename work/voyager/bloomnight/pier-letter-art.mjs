// Five hundred permanent postal marks share one small atlas and one draw call.
import {T,texture} from './primitives.mjs'
export function postalMarks(stream){
 const ids=Float32Array.from({length:500},(_,i)=>((i*213+122)%500))
 stream.geometry.setAttribute('postalMark',new T.InstancedBufferAttribute(ids,1))
 const atlas=texture(1250,1000,(c)=>{
   c.fillStyle='#684b42';c.textAlign='center';c.textBaseline='middle';c.font='bold 23px Georgia'
   for(let i=0;i<500;i++)c.fillText(String(i+1).padStart(3,'0'),i%25*50+25,Math.floor(i/25)*50+25)
 })
 const m=stream.material,base=m.onBeforeCompile,oldKey=m.customProgramCacheKey()
 m.onBeforeCompile=(shader,renderer)=>{
  base.call(m,shader,renderer)
  shader.uniforms.postalAtlas={value:atlas}
  shader.vertexShader='attribute float postalMark;varying float vPostalMark;varying vec3 vPostalPaper;\n'+shader.vertexShader
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPostalMark=postalMark;vPostalPaper=position;')
  shader.fragmentShader='uniform sampler2D postalAtlas;varying float vPostalMark;varying vec3 vPostalPaper;\n'+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 mark=(vPostalPaper.xy-vec2(.19,.08))/vec2(.26,.17);
   if(vPostalPaper.z>.030&&mark.x>0.&&mark.x<1.&&mark.y>0.&&mark.y<1.){
    vec2 cell=vec2(mod(vPostalMark,25.),19.-floor(vPostalMark/25.));
    vec4 ink=texture2D(postalAtlas,(cell+mark)/vec2(25.,20.));
    diffuseColor.rgb=mix(diffuseColor.rgb,ink.rgb,ink.a*.92);
   }
  `)
 }
 m.customProgramCacheKey=()=>oldKey+'-500-permanent-addresses-v1'
 m.needsUpdate=true;stream.userData.postalSlots=Array.from(ids,i=>i+1)
 // The scene owns this atlas just as it owns the envelope's material.
 m.userData.postalAtlas=atlas
}
export function clearPier(x,y,z,r=.45){
 // The light cable is at z=20.39 in the mail rig, crown height 5.93 m.
 // Smooth, positional avoidance applies before fish assembly and at release.
 const smooth=(a,b,v)=>{const q=Math.max(0,Math.min(1,(v-a)/(b-a)));return q*q*(3-2*q)}
 const gate=smooth(4.5,1.7,Math.abs(z-20.39))*smooth(8.2,6.6,Math.abs(x))
 return y+Math.max(0,6.55+r-y)*gate
}

// Soft positional separation for airborne envelopes, with the sewn surface locked.
// Work directly in the existing instance buffers: no extra meshes or draw calls.
export function settleLetters(stream,sparks){
 const a=stream.instanceMatrix.array,b=sparks.instanceMatrix.array,lock=stream.userData.mooring
 if(lock.every(v=>v>.98))return
 const radius=stream.userData.mailRadii??=new Float32Array(500)
 const before=stream.userData.mailBefore??=new Float32Array(1500)
 for(let i=0;i<500;i++){
  const j=i*16;radius[i]=.72*Math.hypot(a[j],a[j+1],a[j+2])
  before[i*3]=a[j+12];before[i*3+1]=a[j+13];before[i*3+2]=a[j+14]
 }
 for(let pass=0;pass<16;pass++){
  let touched=0
  for(let i=0;i<500;i++){
   const q=i*16,wi=(lock[i]>.98?0:1-lock[i])/(radius[i]*radius[i]+.003)
   if(radius[i]<.00001)continue
   for(let k=i+1;k<500;k++){
    const wk=(lock[k]>.98?0:1-lock[k])/(radius[k]*radius[k]+.003);if(wi+wk<.001||radius[k]<.00001)continue
    const j=k*16,r=radius[i]+radius[k]+.012,dx=a[j+12]-a[q+12]
    if(Math.abs(dx)>=r)continue
    const dy=a[j+13]-a[q+13],dz=a[j+14]-a[q+14],d2=dx*dx+dy*dy+dz*dz
    if(d2>=(r-.00005)*(r-.00005))continue
    const d=Math.max(.0001,Math.sqrt(d2)),push=(r-d)/(d*(wi+wk))
    a[q+12]-=dx*push*wi;a[q+13]-=dy*push*wi;a[q+14]-=dz*push*wi
    a[j+12]+=dx*push*wk;a[j+13]+=dy*push*wk;a[j+14]+=dz*push*wk;touched++
   }
  }
  if(!touched)break
 }
 for(let i=0;i<500;i++)for(let j=0;j<3;j++)b[i*16+12+j]+=a[i*16+12+j]-before[i*3+j]
}
