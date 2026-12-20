import {T,Yard,rng,tau,S,C,PI,grp,draw,mat,glow,tint} from './primitives.mjs'
import {crafts} from './landmark-craft.mjs'
import {gardenBlocks} from './high-site.mjs'
import {highGarden} from './upper-town.mjs'
import {spans} from './terrace-tree.mjs'
import {links,moorings} from './borough-data.mjs'
import {lots} from './borough-layout.mjs'
// A single building surface carries the actual little rooms behind its glazing.
// Columns, floors, a lamp colour and a different curtain time are encoded in
// a second UV. The sills, canopies, cornices and rooftop machinery are geometry.
const ink=0x193b50,bronze=0x965b3d,gold=0xffb038,foam=0xfdf0ca,pepper=0x323c55
const sets=[
 [0xe96643,0x226983,0xfab230,0xffebe3,0x95cfd0],
 [0x24447c,0x326482,0xeaa042,0xedc9aa,0x7bc3e1],
 [0xe79b25,0x207e6b,0xafd05b,0xffdea6,0x8ac7a8],
 [0x007a9b,0x1f5070,0xcc5c4b,0xf8f0d0,0x65d5de],
 [0xc53f58,0x29766d,0xffaa7c,0xffedc9,0xf69da7],
 [0xa63e3a,0x4b4d68,0xe79826,0xffdab2,0xe97e5b],
 [0x925345,0x304873,0xef8541,0xffdea6,0xabbbb0],
 [0x0c776a,0x23394f,0xc27135,0xffd880,0x91c0a0],
 [0x7354b3,0x374471,0x2ebfd3,0xf2dffe,0xafa3da],
 [0xc85030,0x06658a,0xefa443,0xffebda,0x87c0d7]
]
export const palette=k=>sets[k%10]
const loadTime={value:0}
const litState={value:.8}
let fronts
function brick(){
 if(fronts)return fronts
 const m=fronts=mat({roughness:.71,metalness:.016})
 m.onBeforeCompile=s=>{
  s.uniforms.islandHour=litState
  s.uniforms.islandSeconds=loadTime
  s.vertexShader='attribute vec4 homeWindow; varying vec4 vWindow;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWindow=homeWindow;')
  s.fragmentShader='varying vec4 vWindow; uniform float islandHour; uniform float islandSeconds;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 where=vWindow.xy;
   vec2 whole=floor(where);
   vec2 p=fract(where)-.5;
   float film=max(fwidth(where.x),fwidth(where.y));
   float aa=max(.006,min(.26,film*.584));
   float coverage=1.-smoothstep(.18,.83,film);
   float room=fract(52.9821*fract(dot(whole+vWindow.z,vec2(.06711056,.00583715))));
   float old=step(.47,vWindow.w);
   float lintel=mix(.295,.362,old);
   vec2 edge=vec2(abs(p.x)-.284,abs(p.y)-lintel);
   float arch=length(vec2(p.x,max(p.y-.086,0.)))-.287;
   float inside=max(max(edge.x,edge.y),mix(edge.x,arch,old));
   float aperture=1.-smoothstep(-aa,aa,inside);
   float band=1.-smoothstep(-aa,aa,inside-.037);
   float bars=(1.-smoothstep(.026-aa,.027+aa,abs(p.x)))*.56 + .744*(1.-smoothstep(.016-aa,.016+aa,abs(p.y-.087)));
   float awning=1.-smoothstep(.041-aa,.041+aa,abs(p.y+.351));
   float a=room*6.28;
   float hour=sin(a+islandSeconds*(.082+.044*room));
   float on=smoothstep(.26,.37,room+.132*hour+.159*islandHour);
   vec3 lamp=mix(vec3(1.,.234,.033),vec3(1.,.855,.385),fract(11.513*room));
   lamp=mix(lamp,vec3(.146,.831,1.),step(.894,room));
   lamp*=mix(.58,1.873,islandHour)*(1.-.398*p.y);
   vec3 dark=vec3(.011,.038,.099)*(1.06+p.y);
   vec3 inner=mix(dark,lamp,on);
   inner*=1.-clamp(bars,0.,1.)*.79;
   float shutters=1.-smoothstep(.226-aa,.227+aa,abs(p.x));
   inner*=.727+.273*shutters;
   vec3 stone=outgoingLight*vec3(1.32,1.27,1.13)+vec3(.04,.021,.016);
   vec3 wall=mix(outgoingLight,stone,band);
   wall=mix(wall,inner,aperture);
   wall=mix(wall,stone*.884,awning*(1.-step(.368,abs(p.x))));
   outgoingLight=mix(outgoingLight+diffuseColor.rgb*.059*islandHour,wall,coverage);
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=> 'kazemachi-evening-curtains-3'
 return m
}
function panels(g,homes,scheme,r,rank){
 const xyz=[],n=[],rgb=[],id=[],uv=[]
 const v=new T.Color()
 for(const m of homes){
   const {x,y,z,ry,k,stories:h,style}=m
   const yaw=ry
   const radii=[1.518,1.792]
   const num=1.922+r()*21.84
   for(let j=0;j<4;j++){
    const s=S(yaw+j*PI/2),c=C(yaw+j*PI/2),d=radii[j%2]*k,w=radii[(j+1)%2]*k
    const x0=x+s*d,z0=z+c*d
    const start=xyz.length/3
    v.setHex(style===6?0xe88561:style===4?0xffcc84:style===1?0xede5ca:scheme[style%5===0?4:3])
    v.multiplyScalar(.752+.248*r())
    for(const [side,top]of [[-1,0],[1,0],[1,1],[-1,1]]){
     xyz.push(x0+c*w*side,y+k*(.283+top*1.384*h),z0-s*w*side)
     n.push(s,0,c)
     rgb.push(v.r,v.g,v.b)
     uv.push(side===1?(j%2?2:3):0,h*top,num+j*.759,rank)
    }
    id.push(start,start+1,start+2,start,start+2,start+3)
   }
 }
 const b=new T.BufferGeometry()
 for(const [name,data,k]of [['position',xyz,3],['color',rgb,3],['normal',n,3],['homeWindow',uv,4]])b.setAttribute(name,new T.Float32BufferAttribute(data,k))
 b.setIndex(id);b.computeBoundingSphere()
 const o=new T.Mesh(b,brick());o.name='それぞれの窓、灯り';g.add(o)
 return o
}
const truss=(b,c,x,h,y,z=0)=>{
 b.rod(c,[x,h,z],[x,y,z],.054,5)
}
function peak(b,base,y,c,accent,h,x,z){
 b.cyl(c,x,y+h*.5,z,.035,base,h,8)
 b.cyl(accent,x,y+h-.051,z,.159,.164,.166,9)
 b.cyl(gold,x,y+h+.181,z,.023,.046,.461,6)
}
function roof(b,house,style,col,shade,top,detail){
 const {tower}=house,H=1.384*house.stories+.283
 // The shallow eave ties the cut roof to the wall for all ten trade families.
 b.box(shade,0,H+.017,0,3.732,.218,3.27)
 const main=style%6
 if(tower){
  if(main===2||main===4||main===5){
   b.cyl(col,0,H+.518,0,1.53,1.79,.949,10)
   b.cyl(foam,0,H+.993,0,1.728,1.652,.21,10)
   if(main===4){
    b.ball(top,0,H+1.291,0,1.611,1.308,1.611,12)
    peak(b,.614,H+2.273,shade,gold,1.416,0,0)
   }else peak(b,1.871,H+1.098,shade,gold,3.273,0,0)
   if(detail)b.tor(gold,0,H+1.12,0,1.693,.045,false,16,4)
  }else{
   b.box(col,0,H+.592,0,2.681,1.008,2.477)
   b.cyl(shade,0,H+2.414,0,.316,2.316,2.873,4,PI/4)
   b.cyl(gold,0,H+4.266,0,.0,.138,1.106,7)
   if(detail)b.box(top,0,H+1.135,0,3.277,.229,3.021)
  }
 }else if(main===0||main===3){
   for(const s of [-1,1])b.box(col,s*.899,H+.601,0,2.254,.192,3.331,0,-s*.557)
   b.cyl(shade,0,H+.32,0,.029,1.355,.999,4,PI/4)
   for(const d of [-1,1])b.box(top,0,H+.46,d*1.51,1.616,.838,.056)
   if(detail){
     b.rod(top,[0,H+1.172,-1.692],[0,H+1.172,1.692],.089,7)
     b.box(pepper,-.793,H+.794,.161,.418,.973,.487)
   }
 }else if(main===1||main===5){
   b.cyl(col,0,H+.804,0,.197,2.391,1.534,4,PI/4)
   b.cyl(shade,0,H+1.576,0,.324,.373,.14,8)
   if(detail)peak(b,.381,H+1.599,top,gold,.638,0,0)
 }else if(main===4){
   b.cyl(col,0,H+.424,0,1.23,1.813,.724,11)
   b.ball(shade,0,H+.703,0,1.226,.855,1.226,10)
   if(detail)b.cyl(top,0,H+1.528,0,.06,.18,.528,9)
 }else{
   b.box(col,0,H+.341,0,3.42,.439,2.987)
   for(let i=0;i<2;i++)b.box(i?shade:col,i*.968-.797,H+.726,i*.241,.781,.661,1.16)
   if(detail)b.rod(foam,[.64,H+.66,.13],[.64,H+2.38,.13],.048,5)
 }
}


const skin=mat({roughness:.663,metalness:.061}),lamp=glow(),accessory=mat({roughness:.594,metalness:.139})
const flags=mat({roughness:.433,metalness:.081})
function house(b,d,l,palette,m,cnt,theme){
 const {x,y,z,k,ry,style,block,stories}=m
 const h=stories*1.384+.283,s=(style+theme+Math.floor(cnt/4))%6
 const paint=palette[style%3?0:1],shade=palette[s===5?0:1],accent=palette[2]
 b.in(x,y,z,ry,()=>{
   b.cyl(pepper,0,-.804,0,2.519,2.117,1.341,8,PI/8)
   b.cyl(shade,0,-2.34,0,2.157,1.731,1.913,8,PI/8)
   b.cyl(paint,0,-3.919,0,1.746,.418,1.479,8,PI/8)
   b.cyl(ink,0,-5.186,0,.507,.08,1.543,7,PI/8)
   b.box(foam,0,-.053,0,3.966,.473,3.39)
   b.box(shade,0,.22,0,3.731,.179,3.18)
   roof(b,m,s,paint,shade,accent,stories>4)
   if(s%3===0&&!m.tower){
    for(let sign of [1,-1])b.sheet(shade,1,1,(u,v)=>[(u*2-1)*(1-v)*1.762,Hd(v),sign*1.543])
    function Hd(v){return h+.079+v*1.065}
   }
   if((block+style)%3===0)b.box(paint,0,h-1.397,0,3.792,.117,3.248)
 },0,0,k)
 l.in(x,y,z,ry,()=>{
    l.cyl(style%4?0xffc36b:0x62cfde,0,-1.181,0,2.283,2.304,.087,8,PI/8)
    if(m.tower)l.cyl(0xffcf6c,0,h+1.027,0,1.739,1.708,.119,8,PI/8)
 },0,0,k)
 d.in(x,y,z,ry,()=>{
   for(let sign of [1,-1]){
    for(let j of [-1,1]){
     d.box(j<0?bronze:foam,j*1.764,h*.5,1.489*sign,.086,h,.091)
    }
    d.box(ink,0,.871,sign*1.537,.722,1.226,.058)
    d.box(accent,.028,1.181,sign*1.576,.496,.324,.026)
    d.box(style%2?paint:shade,0,1.538,1.687*sign,2.24,.084,.469,0,0,sign*.366)
    if((style+block)%3){
     d.box(foam,0,h-1.36,1.657*sign,2.85,.163,.406)
     d.box(shade,0,h-1.16,1.844*sign,2.741,.368,.056)
     d.box(accent,0,h-1,1.851*sign,2.749,.053,.087)
    }
   }
   if(m.tower&&s!==4)for(let a of [-1,1]){
     d.box(ink,a*.407,h+.557,1.383,.316,.67,.264)
     d.box(0xffcf82,a*.407,h+.557,1.531,.206,.57,.051)
   }
   for(let j=0;j<4;j++){
    const a=(j+.5)*PI/2
    d.rod(bronze,[1.646*S(a),-3.223,1.646*C(a)],[2.566*S(a),-.231,2.566*C(a)],.082,5)
   }
 },0,0,k)
}
// A wind vane, a tiny lighthouse beacon, a chimney cap or a flower opens
// over the private roofs. Only a handful are animated in the near district.
function vanes(root,list,colors,theme){
 const out=[],model=new Yard()
 if([0,2,4,7].includes(theme)){
  for(let j=0;j<6;j++){
   model.in(0,0,0,0,()=>{
    model.rod(gold,[0,0,0],[0,.824,0],.028,5)
    if(theme===0||theme===7)model.box(j%2?colors[0]:foam,.074,.529,.0,.216,.537,.029,0,.114,.23)
    else model.ball(j%2?colors[0]:colors[2],.048,.52,.0,.146,.326,.067,9)
   },tau*j/6)
  }
  model.ball(foam,0,0,.051,.139,.138,.116,8)
 }else{
  model.tor(gold,0,0,0,.54,.05,true,21,5)
  model.ball(colors[0],0,0,0,.373,.371,.374,10)
  model.ball(foam,.496,.147,.043,.094,.093,.073,8)
 }
 const towers=list.filter(o=>o.tower&&o.block>1).slice(0,6)
 if(!towers.length)return null
 const inst=new T.InstancedMesh(model.mesh(flags).geometry,flags,towers.length)
 inst.name='屋根の上の風見';root.add(inst)
 const mast=new Yard(),obj=new T.Object3D()
 for(let m of towers){
  const {x,y,z,k,ry,stories}=m
  const h=y+(1.384*stories+1.685)*k
  const a=ry,r=1.944*k
  const p=[x+S(a)*r,h,z+C(a)*r]
  out.push({p,ry,k})
  mast.rod(ink,[p[0],h-.6*k,p[2]],[x,h-1.744*k,z],.078*k,6)
  mast.rod(bronze,[p[0],h-.68*k,p[2]],p,.087*k,7)
 }
 const posts=draw(root,mast,accessory)
 inst.frustumCulled=false
 return {update(t){
    out.forEach(({p,ry,k},i)=>{
     obj.position.fromArray(p);obj.rotation.set(0,ry,t*(1.141+i*.174)+i*2,'YXZ')
     obj.scale.setScalar(k*.874);obj.updateMatrix()
     inst.setMatrixAt(i,obj.matrix)
    })
    inst.instanceMatrix.needsUpdate=true
 },dispose(){inst.geometry.dispose();posts.geometry.dispose();inst.dispose()}}
}
function streets(b,l,d,plot,level,index,col){
 const access=[]
 for(let j=moorings[index];j<moorings[index+1];j+=2){
  const i=links.charCodeAt(j),key=links.charCodeAt(j+1)-64
  const {x,y,z,target:[u,h,v],yaw,tilt,w,len,dist}=spans(i,key,plot,level)
  const X=(x+u)*.5,Y=(y+h)*.5,Z=(z+v)*.5
  const body=Math.min(1.982,Math.max(.711,dist*.179))
  const swap=(j/2+index)%6
  access.push([X,Y-body-.22,Z,w,dist*.5,body+Math.abs(y-h)+.791,yaw])
  b.box(pepper,X,Y-body*.57,Z,w*1.892,body,len,yaw,0,tilt)
  b.box(col[3],X,Y+.066,Z,w*1.981,.20,len,yaw,0,tilt)
  b.box(swap<4?col[1]:col[0],X,Y-.223,Z,w*1.982,.34,len,yaw,0,tilt)
  b.box(0xc47f51,X,Y+.202,Z,w*1.441,.099,len,yaw,0,tilt)
  l.box(swap<4?0xffc561:0x76e5ff,X,Y-.133,Z,w*2,.082,len,yaw,0,tilt)
  if(dist>7.66||key<0){
   const posts=Math.min(7,Math.floor(dist/2))
   d.in(X,Y,Z,yaw,()=>{
    for(let s of [-1,1]){
      d.box(ink,s*w*.921,.551,0,.071,.104,len)
      for(let j=0;j<posts;j++){
       const iz=len*((j+.5)/posts-.5)
       d.box(ink,s*w*.921,.344,iz,.069,.41,.069)
       d.box(gold,s*w*.921,.604,iz,.082,.086,.082)
      }
      for(let k of [-1,1]){
       d.rod(col[0],[s*w*.94,-.431,k*.09],[s*w*.893,-body*.893,k*(len*.5-1.0)],.129,5)
      }
    }
   },0,tilt)
  }
 }
 return access
}
export function borough(root,site,level,city){
 const land=level.pads[0],town=site.id+1
 const plot=lots(site,land),origin=grp(root),middle=grp(origin)
 const seed=rng(town*4813+7)
 const theme=site.d.kind,colors=palette(theme)
 const b=new Yard(),d=new Yard(),l=new Yard(),members=[]
 origin.name='千の窓・'+site.title;origin.userData.dwellings=plot.length
 plot.forEach((p,i)=>house(b,d,l,colors,p,i,theme))
 const access=streets(b,l,d,plot,level,site.id,colors)
 members.push(panels(origin,plot,colors,seed,seed()))
 members.push(draw(origin,b,skin,'屋根と土台'))
 members.push(draw(origin,l,lamp,'窓の外のガス灯'))
 members.push(draw(middle,d,accessory,'軒下と張り出し窓'))
 const high=highGarden(root,site),showcase=crafts(root,site,level,city,colors)
 const fins=vanes(middle,plot,colors,theme)
 tint(origin,.135)
 let disposed=false
 return {plot:{homes:plot,access},origin,update(now,detailed,options,view){
   const dist=site.centre.distanceTo(view.position)/site.s
   middle.visible=detailed||(dist<158&&!options.lite)
   if(middle.visible&&fins)fins.update(now)
   high?.update(now,view,options);showcase.update(now,view,options)
   loadTime.value=now
 },dispose(){
   if(disposed)return
   disposed=true;origin.removeFromParent()
   for(const a of members)a.geometry.dispose()
   fins?.dispose();high?.dispose();showcase.dispose()
 }}
}
export function boroughHours(v){litState.value=Math.min(1,Math.max(0,v))}
export function secureRoofs(solid,plan,key){
 for(const p of plan.homes){
  solid(p.x,p.y-.29*p.k,p.z,1.951*p.k,1.754*p.k,p.top-p.y+.34*p.k,p.ry)
  solid(p.x,p.low,p.z,2.418*p.k,2.418*p.k,p.y+.144*p.k-p.low,0,10,.078)
 }
 for(const span of plan.access){
  const [x,y,z,w,l,h,a]=span
  solid(x,y-.5*h+.59,z,w,l,h,a)
 }
 gardenBlocks(solid,key)
}