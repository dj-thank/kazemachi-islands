import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {Yard,rng} from '../footfall/studio/dockyard.mjs'
import {printTex,texture,path,rect,disc,hoop,words,asano,pear,plot,stamp,postmark,serif,roman,ink,cyan,orange} from './press.mjs'
const {sin,cos,PI:pi,max,min,floor}=Math
export const V=(...v)=>new T.Vector3(...v)
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
export function mesh(parent,geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
}
export function shell(parent,col,dims,pos,r=.014,rough=.48){
 return mesh(parent,new RoundedBoxGeometry(...dims,3,r),new T.MeshStandardMaterial({color:col,roughness:rough}),...pos)
}
export function skin(parent,tex,w,h,xyz,unlit=.14,transparent=false){
 const mat=new T.MeshLambertMaterial({map:tex,emissive:new T.Color().setScalar(unlit),emissiveMap:tex,side:T.FrontSide,transparent})
 return mesh(parent,new T.PlaneGeometry(w,h),mat,...xyz)
}
export function paper(parent,kind,w,x,y,z,yaw=0,up=true,energy=.13){
 const h=w*(kind==='ticket'?.37:940/1600)
 const body=group(parent,x,y,z);body.rotation.y=yaw
 const board=group(body);board.rotation.x=up?-pi*.5:0
 const deep=w*.0047
 shell(board,0xfadfb0,[w*1.002,h*1.004,deep],[0,0,0],.0031)
 skin(board,printTex(kind),w,h,[0,0,deep*.57],energy)
 if(kind==='send'||kind==='front'){
  const other=skin(board,printTex('back'),w,h,[0,0,-deep*.57],energy)
  other.rotation.y=pi
 }
 return {body,board}
}
function wing(base,sign){
 const pivot=group(base,.872*sign,0,0),g=group(pivot)
 g.scale.x=sign
 const b=new Yard()
 // Two overlapping layers of folded paper feathers, gilded keel and tips.
 for(let i=0;i<3;i++){
  const L=1.28-.227*i,Y=.315-i*.279
  b.sheet(i===0?0xfffded:i===1?0xfbf7ea:0xe6f1ee,15,5,(u,v)=>[
    u*L,Y*(.77+u*.23)+u*u*(.37-.033*i)+v*.246*(1-u**3),
    -.14*sin(pi*u)+v*.077*(1-u)+i*.01])
  b.sheet(i===1?0x05968c:0xffa41c,16,1,(u,v)=>[
    L*u,Y*(.77+u*.23)+u*u*(.37-.033*i)+v*(1-u**2)*.034,
    -.14*sin(pi*u)+i*.01+.004])
  b.path(i===1?0x0f8697:0xeab43c,Array.from({length:10},(_,j)=>{
   const u=j/9;return [L*u,Y*(.77+u*.23)+u*u*(.37-.033*i),-.14*sin(pi*u)+i*.01-.003]
  }),.01,16,5)
 }
 b.cyl(0xd79a2b,.029,.048,.013,.035,.035,.69,12)
 for(const side of [-1,1])b.ball(0xf1c35f,.029,.048+side*.341,.013,.06,.06,.06,14)
 g.add(b.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.06,roughness:.42,emissive:0x14120f}),'金の縁の羽根'))
 return pivot
}
export function courier(scene,first=true){
 const {body}=paper(scene,first?'front':'send',2,0,0,0,0,false,.25)
 const wings=[wing(body,-1),wing(body,1)]
 body.visible=false;body.name='風待郵便・翼の封書'
 return {body,beat(t){
  const f=sin(t*6.9+.58)*.55+.028
  wings.forEach((p,i)=>{p.rotation.z=(2*i-1)*f;p.rotation.x=.12*sin(t*6.9-1.06)})
 }}
}
function planks(){
 return texture(1920,1920,(g,w,h)=>{
 const random=rng(7772)
 for(let j=0;j<11;j++){
  const y=190*j
  rect(g,0,y,w,190,['#50a7a6','#509f9b','#459399','#4e9c99','#4a9492'][j%5])
  rect(g,0,y,w,2,'#347474');rect(g,0,y+3,w,1.43,'#6ab2a8')
  for(let i=0;i<240;i++){
   const x=random()*w*1.24-280,t=y+random()*179+5,l=50+random()*425
   g.strokeStyle=i%2===1?'#dae7b317':'#14353511';g.lineWidth=random()*1.75+.21
   g.beginPath();g.moveTo(x,t);g.bezierCurveTo(x+l*.23,t-random()*6,x+l*.63,t+random()*4,x+l,t-random()*3);g.stroke()
  }
 }
 })
}
function chart(){
 return texture(1400,1040,(g,w,h)=>{
 const r=rng(3645)
 rect(g,0,0,w,h,'#fff2d7');rect(g,41,33,w-82,h-66,'#c5e3dc')
 for(let j=0;j<17;j++){rect(g,41,j*64,1318,.9,'#84b9b2');rect(g,27+j*85,33,.9,974,'#84b9b2')}
 for(let j=0;j<42;j++){
 const x=96+r()*1192,y=130+741*r(),s=r()*62+13
 plot(g,x,y,1,r(),()=>{
 hoop(g,0,1,s+8,'#7ba4a4',1);disc(g,0,0,s,'#f5f7da');disc(g,0,4,s*.74,'#82bca0')
 disc(g,-.2*s,-.3*s,.16*s,'#ebc866')
 })
 }
 g.setLineDash([18,12])
 path(g,'M99 902 Q546 656 599 817 Q845 966 962 594 T1249 248',orange,5)
 g.setLineDash([])
 for(const [x,y] of [[99,902],[599,817],[962,594],[1249,248]]){disc(g,x,y,22,orange);disc(g,x,y,11,'#fffcea')}
 rect(g,72,74,441,131,'#fff8db')
 words(g,'風待ち群島',293,120,48,serif,ink,700,6)
 words(g,'ARCHIPELAGO',293,174,21,roman,cyan,700,8)
 plot(g,224,674,1,.08,()=>{
 disc(g,0,0,121,'#fef3dc');hoop(g,0,0,108,ink,3);hoop(g,0,0,101,ink,1.2)
 for(let n=0;n<16;n++){path(g,'M-8 8 L0 -87 L8 8Z',n%2?ink:orange);g.rotate(pi/8)}
 disc(g,0,0,14,'#fff7dd')
 })
 })
}
export function desk(scene,night=false){
 const desk=group(scene,0,680,1372)
 desk.name='桟橋の書きもの机';desk.visible=false
 shell(desk,0x42737d,[12,.24,10],[0,-.122,0],.051)
 const top=skin(desk,planks(),9.6,9.6,[0,0,0],.075);top.rotation.x=-pi*.5
 const chartArt=skin(desk,chart(),3.25,2.54,[-1.39,.0031,-.55],.09)
 chartArt.rotation.set(-pi*.5,.283,0,'YXZ')
 const b=new Yard(),metal=0xe8ae3f,milk=0xffefd4
 const cupX=-1.286,cupZ=-.83
 b.in(cupX,.004,cupZ,1.29,()=>{
 b.cyl(milk,0,.024,0,.446,.398,.043,64);b.ring(0x036873,.409,.05,.016,64,9)
 b.cyl(0xfde9c0,0,.067,0,.22,.196,.069,48)
 b.lathe(0xfff8da,[[.151,.05],[.23,.077],[.294,.193],[.304,.399],[.284,.399],[.251,.192],[.19,.159],[.161,.159]],64)
 b.ring(metal,.296,.402,.013,56,9);b.ring(0x00676a,.296,.35,.015,56,9)
 b.cyl(0x6e3114,0,.342,0,.279,.267,.023,64)
 b.cyl(0x994913,0,.354,0,.254,.233,.009,64)
 b.tor(0xf9edc7,.33,.243,0,.124,.037,true,24,8)
 b.path(0xc88642,[[-.19,.366,-.147],[-.222,.365,-.05],[-.188,.365,.068]],.007,18,6)
 })
 // A working fountain pen, cap and brass pencil.
 b.in(1.221,.045,.081,-.282,()=>{
  b.cyl(0x183d5a,0,0,0,.04,.041,1.141,20,0,0,pi*.5)
  b.cyl(metal,0,0,-.642,.009,.042,.138,20,0,0,-pi*.5)
  for(let z of [.562,-.529,.38])b.cyl(metal,0,0,z,.044,.044,.032,18,0,0,-pi*.5)
  b.box(metal,.021,.036,.379,.027,.018,.326)
 })
 b.in(1.43,.04,.087,-.162,()=>{
 b.cyl(0xf5ab24,0,0,0,.038,.038,1.33,8,0,0,pi*.5)
 b.cyl(0xebb278,0,0,-.718,.007,.039,.12,14,0,0,-pi*.5)
 b.cyl(0x193244,0,0,-.786,.001,.013,.052,12,0,0,-pi*.5)
 b.cyl(0xe95e59,0,0,.679,.039,.039,.084,12,0,0,-pi*.5)
 b.cyl(metal,0,0,.629,.04,.04,.081,12,0,0,-pi*.5)
 })
 b.in(1.133,0,-.963,0,()=>{
 b.cyl(0x16425a,0,.152,0,.195,.217,.302,8)
 b.cyl(metal,0,.302,0,.139,.181,.097,16)
 b.cyl(0x0e2c43,0,.352,0,.139,.139,.095,32)
 b.ring(metal,.116,.402,.011,48)
 })
 // Blue, coral and butter yellow pressed flowers.
 for(let j=0;j<4;j++)b.in(-1.419+j*.079,.026+j*.02,.46+j*.097,(j-2)*.46+.35,()=>{
  b.rod(0x35784f,[0,0,0],[.039,.011,.946],.014)
  b.ball(0x79b981,-.053,.009,.398,.094,.019,.15)
  for(let k=0;k<6;k++)b.at(.091,0,k*pi/3,()=>b.ball([0xc0525a,0xf7a819,0xfff8ed,0x41bdda][j],0,0,0,.053,.019,.085,14))
  b.ball(0xffb638,0,.013,0,.067,.041,.067)
 })
 desk.add(b.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.56,metalness:.042}),'朝の用意'))
 const slipTex=texture(640,445,(g,w,h)=>{
  rect(g,0,0,w,h,'#fff6e1')
  stamp(g,157,222,1.06,0);stamp(g,478,222,1.06,0,'wind')
  for(let k=0;k<15;k++)disc(g,325,k*32,6,'#638b8b')
 })
 const slips=skin(desk,slipTex,.815,.558,[.906,.008,1.081],.1);slips.rotation.set(-pi/2,-.21,0,'YXZ')
 const c=paper(desk,night?'send':'front',2,0,.018,0,-.078,true,.16)
 const invitation=paper(desk,night?'reply':'invite',1.97,-.031,.029,.024,.039,true,.17)
 const spot=new T.PointLight(0xffd899,night?1.28:0,5.16,1.7)
 spot.position.set(-1.11,1.3,-.33);desk.add(spot)
 return {desk,invitation:invitation.body,front:c.body}
}
