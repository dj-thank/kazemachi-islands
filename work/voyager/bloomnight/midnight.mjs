// A little night for the east window. One vertex per member of the street
// register, stored at id - 1. Home, hue, orbit and pulse all survive a replay.
// Only the 501 moving beacons are uploaded. Nobody walks a 50k list per frame.
import {T,grp,S,C,PI,tau} from './primitives.mjs'
import {wave} from './route.mjs'

export function census(W){
 const seeds=new Float32Array(W.count*3)
 for(let home=0;home<W.allOf.length;home++){
  for(const person of W.allOf[home]){
   const i=(person-1)*3
   seeds[i]=home
   seeds[i+1]=((Math.imul(person,2654435761)>>>0)/4294967296)
   seeds[i+2]=((Math.imul(person^0x13ceaf,2246822519)>>>0)/4294967296)
  }
 }
 return seeds
}
export function residentsInLight(g,W,marks,bearing){
 const root=grp(g),time={value:0},beat={value:0},height={value:720},night={value:0}
 root.name='五万人の窓'
 const diagram=new Float32Array(501*4*2)
 const atlas=new T.DataTexture(diagram,501,2,T.RGBAFormat,T.FloatType)
 atlas.magFilter=atlas.minFilter=T.NearestFilter;atlas.generateMipmaps=false
 atlas.needsUpdate=true
 for(const m of marks){
   const i=4*(501+m.t)
   m.hue.toArray(diagram,i);diagram[i+3]=m.at
 }
 diagram.set([.96,.69,.264,2.371],501*4)
 const seeds=census(W)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(seeds,3))
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{time,beat,night,height,villages:{value:atlas},sn:{value:S(bearing)},cs:{value:C(bearing)}},
  vertexShader:`
   uniform float time,beat,night,height,sn,cs;
   uniform highp sampler2D villages;
   varying vec3 ink;
   varying float power;
   void main(){
    int city=int(position.x+.1);
    vec4 loc=texelFetch(villages,ivec2(city,0),0);
    vec4 dye=texelFetch(villages,ivec2(city,1),0);
    float k=position.y, n=position.z;
    float hash=fract(sin(k*541.+n*1483.)*932.645);
    float age=time-dye.w;
    float phase=6.283185*k+time*(.143+.51*hash);
    float distanceAlong=fract(n+.063*time);
    vec3 p=loc.xyz;
    vec3 c=vec3(-270.*sn,536.,-270.*cs);
    vec3 gap=p-c;
    vec3 horizontal=vec3(cs,0.,-sn);
    vec3 plane=vec3(dot(horizontal,gap),gap.y,dot(gap,vec3(sn,0.,cs)));
    float pulse=exp(-4.7*abs(beat-length(plane.xy)*.0031-hash*.25));
    float fire=clamp((age+.21-n*.92)*1.9,0.,1.);
    float e=smoothstep(1.9,5.8,age);
    float arc=(6.+38.*hash+14.*cos(6.283185*n))*(.57+e+pulse*.49);
    // A constellation forms as the lamps arrive. A chime wakes it from
    // its centre. The flares continue a short distance past each paper edge.
    float axis=atan(plane.y,plane.x+.001);
    float a=axis+e*(.053+.27*n*n+.021*sin(phase))+sin(phase)*.059;
    float rad=length(plane.xy)+(k-.21)*e*(21.+28.*hash)+pulse*12.;
    float vapour=pow(hash,1.7);
    float tail=pow(n,4.)*vapour;
    rad+=e*tail*(108.+111.*pulse+33.*sin(phase));
    a+=.25*tail*e;
    vec3 ring=vec3(rad*cos(a),rad*sin(a),plane.z-22.-132.*vapour);
    vec3 orbit=c+vec3(cs*ring.x+sn*ring.z,ring.y,-sn*ring.x+cs*ring.z);
    p=mix(p,orbit,e);
    vec3 v=vec3(cos(phase)*arc,(sin(phase)*arc*1.17)-n*n*149.*(1.-e),sin(phase+n)*arc);
    p+=v*(.12+.91*vapour);
    // The port's 878 residents lift a separate spiral from the windvane.
    if(city==0){
      float heightMix=smoothstep(.0,5.81,age-.71*n);
      float lift=fract(n+time*.136);
      float z=sin(phase*1.72)*62.;
      float angle=heightMix*9.+lift*2.767+6.2831*k;
      float r=105.*(1.-heightMix)+22.*heightMix+22.*hash;
      p=mix(vec3(0.,206.,0.),c,heightMix)+vec3(r*cos(angle),sin(phase)*46.,r*sin(angle)+z);
      p=mix(p,c+vec3(73.*cos(angle),73.*sin(angle),-69.),.31*e);
    }
    vec4 view=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*view;
    float size=(.86+2.21*hash*hash+2.43*pow(n,11.))*(1.+.65*pulse);
    float px=size*height*.5*projectionMatrix[1][1]/max(1.,-view.z);
    gl_PointSize=clamp(px,.83,9.);
    float spark=.66+.26*cos(time*(2.+9.*k)+28.*n)+.19*pow(n,7.);
    power=fire*spark*min(1.,px*.77)*(.51+.68*pulse)*smoothstep(86.,343.,-view.z);
    ink=mix(1.323*dye.rgb,vec3(1.36,1.05,.71),.54*k*k+.18*pulse);
   }`,
  fragmentShader:`
   varying vec3 ink; varying float power;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float d=dot(p,p);if(d>1.)discard;
    gl_FragColor=vec4(ink,power*(.21*(1.-d)+.91*exp(-6.*d)));
   }`
 })
 const guests=new T.Points(geo,mat)
 guests.name='一人ひとつの灯';guests.frustumCulled=false;guests.renderOrder=8;root.add(guests)
 const eventide=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,
  uniforms:{time,night,beat},
  vertexShader:`varying vec2 v;void main(){v=(uv-.5)*4.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 v; uniform float night,time,beat;
   void main(){
    float r=length(v),a=atan(v.y,v.x);
    float u=(.29+.71*night),radius=.88*u;
    float d=r-radius;
    float filament=sin(a*57.+13.*sin(a*11.-time*.37)+2.21*sin(24.*a)+14.*d+time*.67);
    float bridge=pow(max(0.,.69+.19*sin(a*9.-time*.18)+.11*sin(51.*a+time*.9)+.05*filament),4.);
    float burn=exp(-14.*abs(d))*(.3+.46*bridge);
    float line=1.-smoothstep(.002,.011,abs(d+filament*.0013));
    float wave=exp(-11.*abs(d-.066-.25*beat))*(1.-smoothstep(.18,2.6,beat));
    float bloom=.17*exp(-5.*max(0.,d))*smoothstep(-.12,.05,d);
    vec3 corona=mix(vec3(.16,.51,1.35),vec3(1.96,1.05,.29),.5+.45*cos(a*3.-time*.37));
    vec3 dark=mix(vec3(.003,.009,.057),vec3(.043,.021,.193),r*r);
    float shadow=1.-smoothstep(-.003,.006,d);
    float light=burn+line*.91+bloom+.199*wave;
    float sky=.916*shadow;
    vec3 c=mix(dark,corona,smoothstep(.01,.88,light));
    c+=corona*(.41*line+.71*light);
    float opacity=max(sky,clamp(light*1.73,0.,.93));
    gl_FragColor=vec4(c,opacity*night);
   }`
 })
 const halo=new T.Mesh(new T.PlaneGeometry(1910,1910),eventide)
 halo.name='夜をしまう輪';halo.rotation.y=bearing
 halo.position.set(-619*S(bearing),575,-619*C(bearing));halo.renderOrder=1
 root.add(halo)
 return {
  tick(age,echo,pixels){
    root.visible=age>2.137
    if(!root.visible)return
    time.value=age;beat.value=echo;height.value=pixels;night.value=wave(6.47,9.89,age)
    for(const m of marks)m.p.toArray(diagram,m.t*4)
    atlas.needsUpdate=true
  },
  dispose(){atlas.dispose()}
 }
}

