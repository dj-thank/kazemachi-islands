import * as T from 'three'
const skies=[
 [0x7ddafc,0xe5f9ff,0xfff9e6,0xebf6ff],
 [0x75bcff,0xffd2bb,0xffeed6,0xfaf2fb],
 [0x18245e,0x4c60b4,0xad9fdc,0xd2dcff],
 [0x36b8ec,0xb8f3ff,0xf7ffff,0xb8e3ff],
 [0x69d4dc,0xc8f7dc,0xfff9d8,0xe5f6fa]
].map(row=>row.map(v=>new T.Color(v)))
const fogNeutral=new T.Color(0xf5fbff)
export function daylight(scene){
 const u={a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()},d:{value:new T.Color()},night:{value:0},fade:{value:0}}
 const material=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,side:T.BackSide,vertexShader:
 'varying vec3 point; void main(){point=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:[
 'varying vec3 point; uniform vec3 a,b,c,d; uniform float night,fade;',
 'float hash(vec2 p){return fract(sin(dot(p,vec2(41.41,271.81)))*43758.545);}',
 'void main(){vec3 p=normalize(point);float h=clamp(.38+p.y*.98,0.,1.);',
 'vec3 rgb=mix(mix(d,c,smoothstep(-.91,-.19,p.y)),mix(b,a,smoothstep(.32,1.,h)),smoothstep(-.23,.12,p.y));',
 'if(night>.1){vec2 uv=vec2(atan(p.z,p.x),asin(p.y))*59.;vec2 k=floor(uv);float hsh=hash(k);',
 'vec2 w=fract(uv)-vec2(hash(k+12.),hash(k-34.))*.72-.14;',
 'float glint=1.-smoothstep(.005,.03+.07*pow(hsh,11.),length(w));',
 'rgb+=vec3(.94,.96,1.)*glint*step(.89,hsh)*smoothstep(-.57,.32,p.y);}',
 'gl_FragColor=vec4(mix(vec3(.975,.994,1.),rgb,fade),1.);',
 '#include <colorspace_fragment>','}'].join('\n')})
 const dome=new T.Mesh(new T.SphereGeometry(45,32,24),material)
 dome.frustumCulled=false;dome.renderOrder=-99;scene.add(dome)
 return (cam,current,fog,amount)=>{
 dome.visible=amount>0&&current.id<50
 fog.color.copy(fogNeutral)
 if(!dome.visible)return
 dome.position.copy(cam.position)
 let palette=skies[current.zone]
 for(let [i,k] of 'abcd'.split('').entries())u[k].value.copy(palette[i])
 u.night.value=Number(current.zone===2);u.fade.value=amount
 fog.color.lerp(palette[1],amount*.95)
 }
}

