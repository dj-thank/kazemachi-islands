// A goldfish from the market. Its articulated fins trail the turn rather
// than rotating the whole body as it changes direction.
import {T,Yard,grp,draw,mat,glow,V,S,C,tau,pose,glowTex,PI} from './primitives.mjs'
import {clamp,mix,wave} from './route.mjs'
import {flavor} from './studio-art.mjs'
import {dyes} from './hanabi.mjs'
export function tinyStar(parent){
 const root=grp(parent),body=grp(root),tail=grp(body,0,.028,-.223),fins=[]
 const pearl=new Yard(),gems=new Yard()
 const cloth=new T.MeshStandardMaterial({color:0xff7333,roughness:.35,metalness:.19,emissive:0xffaf73,emissiveIntensity:.31,side:T.DoubleSide})
 const indigo=0x172039
 let surface=new Yard()
 surface.ball(0xffffff,0,0,.043,.152,.182,.262,22)
 surface.ball(0xffffff,0,.016,-.157,.079,.106,.157,13)
 pearl.ball(0xfff1ca,0,-.061,.065,.146,.123,.243,16)
 pearl.ball(0xfff9ed,-.03,.11,.12,.097,.081,.097,12)
 surface.ball(0xffffff,.025,.153,.079,.086,.056,.074,12)
 for(let d of [-1,1]){
  const x=d*.112
  pearl.ball(0xffecce,x,.015,.176,.055,.065,.067,12)
  pearl.ball(indigo,x+d*.012,.018,.199,.046,.055,.059,11)
  gems.ball(0xfffef9,x+d*.039,.036,.218,.015,.019,.018,8)
  pearl.ball(0xffa56a,d*.058,-.079,.248,.029,.017,.027,8)
  for(let j=0;j<5;j++){
   const z=.012-.035*j,h=.035+.017*S(j*1.927)
   pearl.ball(0xfade74,d*(.15-.009*j),h,z,.011,.021,.021,7)
  }
  const f=grp(body,x,-.047,.11),a=new Yard()
  a.ball(0xffffff,0,0,-.098,.056,.020,.11,10)
  draw(f,a,cloth)
  f.rotation.order='YXZ';fins.push([d,f])
 }
 for(let i=-1;i<=1;i+=2){
   const a=grp(tail,0,0,0),l=new Yard(),p=new Yard()
   a.rotation.x=i*.548
   l.ball(0xffffff,0,0,-.118,.025,.058,.162,12)
   p.ball(0xfffbef,0,-i*.012,-.249,.017,.032,.068,10)
   p.ball(0xf8af55,.01,-i*.021,-.168,.018,.013,.079,9)
   draw(a,l,cloth);draw(a,p,glow())
 }
 const top=grp(body,0,.117,-.08),k=new Yard()
 k.ball(0xffffff,0,0,0,.023,.058,.13,10)
 top.rotation.x=.283;draw(top,k,cloth)
 draw(body,surface,cloth);draw(body,pearl,mat());draw(body,gems,glow())
 const spark=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xfffcac,toneMapped:false}),41)
 spark.frustumCulled=false;spark.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(spark)
 const a=new T.Sprite(new T.SpriteMaterial({color:0x42fff5,opacity:.48,transparent:true,blending:T.AdditiveBlending,map:glowTex(),depthWrite:false}))
 a.scale.set(1.8,1.32,1);a.position.z=-.033;body.add(a)
 let dye=-1
 return (t,d,u,path,data,pulse)=>{
  root.visible=data.caught[data.fish]>0&&d> -6&&d<24
  if(!root.visible)return
  if(dye!==data.fish){
   dye=data.fish;cloth.color.setHex(dyes[dye][1]);cloth.emissive.setHex(dyes[dye][2]);a.material.color.copy(cloth.color)
   spark.material.color.setHex(dyes[dye][3])
  }
  const dash=pulse*wave(0,.45,path.elapse('reef')),fade=wave(-5.6,-2,d)*wave(23,18,d)
  const angle=t*(1.12+(dye%3)*.04),q=angle+dash*.85
  // Turn back into the clear lane near either reef wall. The wake
  // follows the same curve, even when the player walks sideways.
  const lane=clamp(u,-2.1,2.1),swim=k=>{
   const dx=.98*S(k)+.32*C(k*1.93)
   const edge=Math.sign(lane)*wave(.51,2.1,Math.abs(lane))
   return dx-edge*Math.max(0,Math.sign(lane)*dx+.52)
  }
  const dir=S(q),x=swim(q),y=1.79+.21*C(q*1.52)+dash*.71
  const z=2.03+.35*C(q*.54)+.29*dash
  root.position.set(lane,0,d)
  body.position.set(x,y,z)
  body.scale.setScalar(fade*(.93+.128*dash))
  body.rotation.order='YXZ'
  body.rotation.set(.16*S(1.52*q),PI*.5+1.26*S(q-.111)+.11*S(t*9.14),.154*dir)
  tail.rotation.y=.67*S(12.674*t)
  top.rotation.z=.46*S(12.674*t+.883)
  for(const [s,fin]of fins){fin.rotation.y=-s*(.73+.25*C(t*10.1));fin.rotation.z=s*(.38+.493*S(t*9.86))}
  for(let i=0;i<spark.count;i++){
   const k=(i*.637+t*.77)%1,b=i*2.421,s=(.006+.008*C(b)**2)*Math.sin(k*PI)*fade,h=q-k*.678
   pose(spark,i,swim(h)+.22*S(b)*k,1.79+.21*C(h*1.52)+dash*.71+.2*C(b)*k+.22*k,z+.22*S(3.87*b)-.219*k,0,b,0,s)
  }
  spark.instanceMatrix.needsUpdate=true
 }
}
export function syrup(plant){
 // Keep rib shadows and gold veins in the original petal mesh. Repaint
 // only the three different petal geometries shared by the crown.
 const shells=new Map(),flowers=new Map(),blend=new T.Color()
 let material,initial,signature=''
 plant.traverse(o=>{
  if(o.name==='silk-corolla'){
    const ch=o.geometry.getAttribute('color')
    if(!shells.has(ch))shells.set(ch,ch.array.slice())
    material=o.material;initial=material.emissive.clone()
  }
  if(o.name==='instanced-wave-petals'&&!flowers.has(o.material))flowers.set(o.material,o.material.color.clone())
 })
 return data=>{
  if(!material)return
  const code=data.cone.join('.')
  if(code===signature||data.cone.length!==3)return
  signature=code
  const pal=data.cone.map(j=>new T.Color(flavor[j][2]))
  material.emissive.copy(pal[2]).multiplyScalar(.443)
  let ix=0
  for(const [ch,raw] of shells){
   const c=pal[2].clone().lerp(pal[1],(ix++%3)*.159)
   for(let i=0;i<ch.count;i++){
    const k=3*i,r=raw[k],g=raw[k+1],b=raw[k+2],bright=r*.72+g*.32+b*.17
    blend.fromArray(raw,k).lerp(c,.93).multiplyScalar(.377+.917*bright)
    blend.lerp(new T.Color(0xffffdf),wave(.32,.73,g)*.74)
    ch.setXYZ(i,blend.r,blend.g,blend.b)
   }
   ch.needsUpdate=true
  }
  ix=0
  for(const [m,source] of flowers)m.color.copy(source).lerp(pal[ix++%3],.795)
 }
}

