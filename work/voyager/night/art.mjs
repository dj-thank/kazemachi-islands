import {T,V,v,u,S,C,pi,tau,mix,abs,max,min,frac,step,ramp,seg,pulse,swing,wave,group,built,finish,colour,trace,material,unlit,mesh,lamp,halo,rng,mapEach,pile,at,polar,hex,ribbon,stars,line,view,supernova,curve,sat,complex,lock,Yard,brush,lightmap} from '../encore/rig.mjs'
export * from '../encore/rig.mjs'
export const ink=0x102342,night=0x16214b,navy=0x1a3a63,sea=0x007c86,teal=0x00858f,mint=0x4ce0c1,ice=0x7befea,cyan=0x33dcff,cream=0xffecbf,milk=0xfffae9,gold=0xffbe45,amber=0xf29121,gilt=0xcc792d,wood=0x904032,dust=0x4e2830,red=0xe43c2b,rose=0xf55c6a,plum=0x672450,iris=0x5148a3,berry=0x333477
export const brass={roughness:.342,metalness:.36},cotton={roughness:.74,metalness:0}
export const raw=(c=0xffffff,a=1)=>(new T.Color(c)).multiplyScalar(a)
export const lit=(a=1,more={})=>unlit(raw(0xffffff,a),{vertexColors:true,side:T.DoubleSide,...more})
export const velvet=(o={})=>{
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.713,metalness:.012,side:T.DoubleSide,...o})
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float velvet=pow(max(0.,1.0-abs(dot(normalize(vViewPosition),normal))),3.6);
   vec3 N=inverseTransformDirection(normal,viewMatrix);
   float edge=max(0.,dot(N,vec3(-.48,.57,-.56)));
   outgoingLight+=.082*diffuseColor.rgb+velvet*(vec3(.038,.124,.151)+vec3(.87,.446,.14)*edge); 
   #include <opaque_fragment>`)
 };return mat
}
export const wheel=(n,fn)=>{for(let i=0;i<n;i++)fn(tau*i/n,i)}
export function disk(b,c,x,y,z,r,w=.012,n=36){b.cyl(c,x,y,z,r,r,w,n,0,0,pi/2)}
export function star(b,c,x,y,z,r,s=.46,n=5,d=.014){
 b.in(x,y,z,0,()=>{
  const points=Array.from({length:n*2+1},(_,i)=>[r*S(i*pi/n)*(i%2?s:1),r*C(i*pi/n)*(i%2?s:1),0])
  for(let i=0;i<n*2;i++)b.sheet(c,1,1,(a,k)=>[a*points[i+k][0],a*points[i+k][1],(1-a)*d])
 })
}
export function lightStar(b,c,x,y,z,r,s=.46,n=5,d=.014){
 b.in(x,y,z,0,()=>{
  for(let j=0;j<n;j++)b.in(0,0,0,0,()=>b.ball(c,0,r*.398,0,r*s*.334,r*.616,d,12),tau*j/n)
  b.ball(c,0,0,0,.36*r,.36*r,d,12)
 })
}
export function seal(b,x,y,z,r,c=navy,d=gold){
 disk(b,d,x,y,z,r,.16*r);disk(b,c,x,y,z+r*.103,.9*r,.123*r);star(b,milk,x,y,z+r*.186,r*.782,.47,5,.12*r)
}
export function arc(b,c,r,w,y,z,a=0,h=pi,n=24){
 b.path(c,mapEach(n+1,j=>[r*C(a+h*j/n),y+r*S(a+h*j/n),z]),w,n+1,7)
}
export const soft=(p,c,x,y,z,w,h,opacity=.5)=>{
 const m=mesh(p,new T.PlaneGeometry(w*2,h*2),unlit(c,{transparent:true,opacity,map:lightmap(.228),depthWrite:false}),x,y,z)
 m.rotation.x=-pi/2;return m
}
export function tile(g,w,h,tex,x=0,y=0,z=0,opt={}){
 const mat=unlit(0xffffff,{map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,...opt})
 return mesh(g,new T.PlaneGeometry(w,h),mat,x,y,z)
}
const paperCache=new Map()
export function lettering(g,str,x,y,z,w,h,col='#ffe69e',face='Georgia',bold=640,opts={}){
 const key=JSON.stringify([str,w/h,col,face,bold]);let tex=paperCache.get(key)
 if(!tex){
  const height=256
  tex=brush(Math.max(220,Math.min(2660,Math.round(height*w/h))),height,(c,a,b)=>{
   c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
   c.font=bold+' '+(b*.78)+'px '+face+', "Noto Sans JP", sans-serif'
   c.fillText(str,a*.5,b*.535,a*.982)
  })
  paperCache.set(key,tex)
 }
 return tile(g,w,h,tex,x,y,z,opts)
}
export function lantern(g,p,s=1,a=1,c=0xffc059){
 const obj=group(g,...p,s)
 built(obj,b=>{
  b.cyl(ink,0,-.174,0,.111,.096,.033,18)
  b.ring(gold,.104,-.159,.008,18)
  b.cyl(gilt,0,.138,0,.065,.123,.091,18)
  b.cyl(ink,0,.191,0,.024,.067,.028,15)
  b.tor(amber,0,.228,0,.034,.008,true,17)
  wheel(4,r=>b.at(.086,-.031,r,()=>b.box(gilt,0,0,0,.011,.25,.012)))
 },brass)
 const glass=built(obj,b=>b.cyl(c,0,-.029,0,.089,.087,.237,16),lit(a*2.56))
 const glow=halo(obj,[0,-.017,0],1.54,c,a*.445)
 return {obj,tick(k){glow.material.opacity=a*.445*k;glass.material.color.setScalar(.102+2.42*a*k)}}
}
export const linear=(a,b,x)=>a+(b-a)*x
export const mshot=(z,a,b,x,y,f,g,d=0,e=0,extras={})=>{
 const k=swing(z.r,.475)
 return view(line(a,b,k),line(x,y,k),mix(f,g,k),mix(d,e,k),extras)
}
export function setupLook(p,settings={}){
 return {bay:false,ignite:1.1,dusk:.431,night:.897,aurora:.17,day:.024,solar:[-.73,.12,-.88],cloud:.479,banks:false,key:[-.571,.857,.548],rim:[.411,.717,-.821],hemi:1.392,sun:1.876,edge:1.942,mist:0x363065,nearMist:6.31,farMist:111,blur:.0086,glow:.204,grain:.0047,vignette:.18,occl:1.051,exposure:1,...settings,...p}
}
export function sparkles(g,seed,n,x,y,z,a=1){
 const dust=stars(g,n,[x,y,z],seed,[0xffeb93,0xffbc65,0xffd2a1,0x95fcff],.69,a)
 return (t,k=1)=>{dust.rotation.y=.062*t;dust.position.y=.192*S(t);dust.material.opacity=k*(.649+.13*C(t*3.7))}
}
export function pointsLight(g,pts,r=.5,k=.83){
 const m=pile(g,new T.PlaneGeometry(1,1),unlit(0xffffff,{map:lightmap(.76),blending:T.AdditiveBlending,transparent:true,opacity:k,depthWrite:false}),pts.length,false)
 m.material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);mvPosition.xy+=position.xy*length((modelViewMatrix*instanceMatrix)[0].xyz);gl_Position=projectionMatrix*mvPosition;`)}
 pts.forEach(([x,y,z,c,size],i)=>{at(m,i,V(x,y,z),size??r);m.setColorAt(i,new T.Color(c))})
 m.frustumCulled=false
 return m
}
export function outline(b,c,path,r,n=36){b.path(c,path,r,n,8,true)}
export function moth(g,seed,n,x,y,z,s=1){
 const rand=rng(seed),fl=mapEach(n,i=>[x*(rand()-.5),y*rand(),z*(rand()-.5),rand()*tau,.6+.4*rand()])
 const p=pile(g,new T.SphereGeometry(1,6,4),unlit(0xffffff),2*n)
 for(let i=0;i<n;i++)for(let j=0;j<2;j++)p.setColorAt(2*i+j,raw([0xffe694,0xff9672,0xffefc7,0xa3f4ff][i%4],1.79))
 return t=>{fl.forEach(([a,b,c,d,l],j)=>{
  const f=S(18*t+d)*1.145,ang=t*.84+d
  const loc=V(a+.627*S(ang),b+.226*C(ang*3)+.022*S(18*t+d),c+.451*C(ang))
  for(let i=0;i<2;i++){
   const h=i*2-1,offset=V(.028*h,0,0).applyEuler(new T.Euler(0,ang,f*h,'YXZ'))
   at(p,2*j+i,loc.clone().addScaledVector(offset,s*l),[.031*s*l,.004*s*l,.021*s*l],[0,ang,f*h])
  }
 });p.instanceMatrix.needsUpdate=true}
}

