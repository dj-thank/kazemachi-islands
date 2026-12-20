import * as T from 'three'
import {atWindow} from './windwork.mjs'
import {placard} from './notebook-icon.mjs'
import {Yard,rng} from '../../footfall/studio/dockyard.mjs'
import {person} from '../castbook/islands.mjs'
import {tool} from './toolshed.mjs'
import {dish,heirloom,crockery} from './pantry.mjs'
const {PI:pi,cos:C,sin:S,abs,min,max,sqrt,hypot}=Math,Tau=2*pi
const milk=0xffecc4,mist=0xbce7df,white=0xfff7e4,black=0x182e3e,pine=0x176353,ivy=0x41835a,lime=0x93b845,rose=0xe46368,blue=0x247ba8,red=0xc84b40,metal=0x23404a,maple=0xc68044,deck=0xe4a059,walnut=0x733d29,bark=0x4c2a27,brass=0xe9a335,sun=0xffde68,teal=0x128077
const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
const horizon=glow.clone()
horizon.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 vHomeView;\n'+shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vHomeView = (modelMatrix*vec4(transformed,1.)).xyz;')
 shader.fragmentShader='varying vec3 vHomeView;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nvec3 rayToViewer=vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z);vec2 pointOnWall=vHomeView.xy+rayToViewer.xy*((-1.621-vHomeView.z)/max(.01,rayToViewer.z));if(abs(pointOnWall.x)>1.458||pointOnWall.y<.964||pointOnWall.y>3.018)discard;')
}
horizon.customProgramCacheKey=()=>'bay-background'
const warm=[0xffd99e,0xff9c78,0xffae4c,0xff6279],evening=[0x9edce6,0x76c7ce,0x7ca7d4,0x83ccd4,0xa0c6ce]
const wood=[0x8e4a2d,0xb26b34,0x9e5741,0xb56a46,0x874435],pinewood=[0x176454,0x1c6362,0x236687,0x466574,0x566093,0x69364b,0x9f3f33,0x517755]
const palettes=[
 [0x187170,0xc9e2cb,0xfbd6a5,0xbd7442,0xa25732],
 [0x244878,0xb4ccd8,0xc7d5df,0x155868,0x5889a9],
 [0x4f6330,0xd5e39c,0xffdb82,0xa25527,0xdd833d],
 [0x12536a,0x8aced2,0xffebe6,0x276a80,0x6d93a4],
 [0xad3f48,0xf9cdc1,0xfdd69f,0xa7663e,0xde8051],
 [0x553e6a,0xc4a2d8,0xffe0bd,0x5b354a,0x855774],
 [0x285044,0xbed092,0xfbe3a9,0x62382b,0x9b573c],
 [0x195b64,0x97c6cc,0xcce8d9,0x3d8081,0x7ab6b7],
 [0x3f3877,0x9faddb,0xadbace,0x654494,0x7d80cc],
 [0x0a5966,0x80bbd4,0xdcecea,0x214f5d,0x4b969d],
 [0xb13f23,0xc8b782,0xffdaa8,0x76372a,0xb96a49]
]
const grain=[0xe79e4f,0xeca95d,0xdf934d,0xd98b46,0xe09a57]
const float=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v))
const fade=(c,d,a)=>new T.Color(c).lerp(new T.Color(d),a).getHex()
const hex=s=>parseInt(s.replace('#',''),16)
const tone=(x,k)=>x[Math.abs(k)%x.length]
const tools=g=>({
 X:(...a)=>g.box(...a),O:(...a)=>g.ball(...a),V:(...a)=>g.cyl(...a),R:(...a)=>g.rod(...a),L:(...a)=>g.path(...a),
 at:(x,y,z,ry,fn,rz=0,rx=0,k=1)=>g.in(x,y,z,ry,fn,rz,rx,k),
 H:(c,x,y,z,r,d,n=34)=>g.tor(c,x,y,z,r,d,false,n),
 I:(c,x,y,z,r,d,n=34)=>g.tor(c,x,y,z,r,d,true,n),
 D:(c,x,y,z,r,h,n=32)=>g.cyl(c,x,y,z,r,r,h,n,0,0,pi/2)
})
let soft
function felt(parent,x,y,z,w,d,opacity=.4){
 if(!soft){
  const c=document.createElement('canvas');c.width=c.height=176
  const g=c.getContext('2d'),b=g.createRadialGradient(88,88,0,88,88,88)
  b.addColorStop(0,'#31132aee');b.addColorStop(.38,'#44242dcf');b.addColorStop(.81,'#45211937');b.addColorStop(1,'#38193000')
  g.fillStyle=b;g.fillRect(0,0,176,176);soft=new T.CanvasTexture(c);soft.colorSpace=T.SRGBColorSpace
 }
 const geo=new T.PlaneGeometry(w,d);geo.rotateX(-pi/2)
 const mat=new T.MeshBasicMaterial({transparent:true,opacity,map:soft,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y+.0018,z);mesh.renderOrder=1;mesh.userData.solo=true;parent.add(mesh)
}
function sceneArt(root,cfg){
 // A real view through the opening. Far geometry uses one unlit batch, and
 // the moving parts are local to the prop, never a bend of a rendered image.
 const {seed,town,theme,s,dusk:night}=cfg
 const big=new Yard(),{X,V,O,R,L,D,I,at}=tools(big),rnd=rng(9771+town.t*288)
 const group=new T.Group();group.position.set(-.21*s,0,-2.1);root.add(group)
 const shade=night?0x273c76:tone(evening,town.t+3),apricot=tone(warm,Math.floor(town.t/5))
 for(let i=0;i<84;i++){const t=i/83;X(fade(night?0xefa08f:0xffdd95,shade,float((t-.117)*(night?2.251:2.039))),0,t*4.91-.13,-1.47,5.54,.063,.13)}
 D(0xfff7c5,.785*s,1.763,-1.24,night?.217:.346,.047,60)
 if(night){for(let i=0;i<33;i++)D(i%3?white:sun,rnd()*3.91-1.959,1.228+rnd()*1.617,-1.267,.006+rnd()*.016,.042,8)}
 for(let i=0;i<(night?1:4);i++){
  const x=rnd()*3.15-1.574,y=2.386-rnd()*.9
  O(white,x,y,-1.01,.386,.041,.038,21);O(white,x-.064,y+.037,-1.01,.168,.076,.041);O(white,x+.039,y+.069,-1.01,.101,.074,.034)
 }
 for(let i=0;i<9;i++){
  const x=(i-4)*.493,y=.68+rnd()*.24
  O(fade(shade,0xeabda2,i%3*.26),x,y,-.933,.754,.381,.11)
 }
 for(let i=0;i<20;i++){
  const x=-2.271+i*.23,h=.69+rnd()*.479
  const c=fade(mist,theme,.11+.329*rnd())
  X(c,x,h*.5,-.699,.22,h,.136)
  X(i%2?apricot:milk,x,h+.027,-.68,.237,.054,.149)
  for(let a of [-1,1])X(white,x+.041*a,h-.134,-.623,.053,.128,.021)
 }
 const tower=new Yard(),u=tools(tower),y=.85,pink=0xf08178,leaf=0x4e9481,dusk=0x406987,k=town.kind
 let hz=0,ax='z',angle=0,origin=[0,0,0],shift=0
 const h1=.961
 switch(k){
 case 0:
  V(0xffeac8,0,y+.341,0,.192,.267,.841,19);V(rose,0,y+.802,0,.029,.25,.214,16)
  origin=[0,y+.739,.245]
  for(let i=0;i<4;i++)u.at(0,0,0,0,()=>{u.X(dusk,0,.384,0,.024,.765,.018);u.X(i%2?white:apricot,.083,.456,.027,.144,.55,.023);for(let j=0;j<5;j++)u.X(cream2,.081,.263+j*.097,.046,.141,.011,.016)},i*pi*.5)
  u.O(rose,0,0,.048,.079);hz=.683;break
 case 1:
  X(dusk,0,y+.137,0,.897,.483,.237);O(0x85afcb,0,y+.347,0,.465,.353,.222)
  D(milk,0,y+.397,.182,.256,.068);I(apricot,0,y+.397,.213,.279,.016)
  origin=[0,y+.588,.041]
  u.V(dusk,0,.28,0,.17,.102,.702,19);u.V(apricot,0,.55,0,.181,.18,.069)
  u.V(mist,0,.642,0,.143,.141,.034);u.V(white,0,-.049,0,.127,.107,.094)
  angle=.681;hz=.161;break
 case 2:
  for(let i of [-1,0,1])at(i*.416,y-.026,0,0,()=>{
   const sc=i?.808:1.19
   V(0x82603b,0,.238,0,.061,.091,.521)
   O(leaf,0,.479,0,.373*sc,.322*sc,.198,18)
   for(let j=0;j<6;j++){let a=j*2.4;O(j%2?apricot:0xffd65a,C(a)*.272*sc,.458+S(a)*.224*sc,.151,.066,.081,.07,9)}
  })
  break
 case 3:
  V(milk,0,y+.276,0,.161,.259,.887);V(pink,0,y+.417,0,.193,.221,.191)
  V(dusk,0,y+.747,0,.267,.271,.066)
  for(let i of [-1,1])X(dusk,i*.146,y+.898,0,.031,.312,.056)
  V(pink,0,y+1.063,0,.027,.272,.193);O(0xffdc6f,0,y+.874,0,.121)
  origin=[0,y+.889,.056];u.O(0xfff6cc,0,0,.107,.129,.081,.061);hz=.6;ax='y';break
 case 4:
  for(let j=-3;j<=3;j++){
   let x=.224*j,v=h1+.397+.23*C(j*1.114)
   R(0x599376,[x,.84,.01],[x,v,.01],.022)
   O(leaf,x-.069,1.094,.036,.1,.049,.04)
   for(let m=0;m<6;m++){const a=m*turn6;O([apricot,white,pink,0xffbc75][Math.abs(j)],x+C(a)*.107,v+S(a)*.105,.097,.078,.081,.036)}
   O(0xffcc45,x,v,.132,.076)
  }
  for(let i=0;i<=24;i++){const a=i*pi/24;R(white,[C(a)*.914,.887+.461*S(a),.199],[C(a+pi/24)*.914,.887+.461*S(a+pi/24),.199],.013)}
  break
 case 5:
  for(let j=-5;j<=5;j++){
   const h=h1+.291+.49*(.5+.5*C(j*1.568))
   X(j%2?dusk:apricot,j*.112,(h+y)/2,0,.084,h-y,.097);X(white,j*.112,h,.016,.101,.051,.122)
  }
  for(let j of [0,1]){O(rose,j*.32-.195,1.711+j*.159,.061,.117,.081,.064);X(pink,j*.32-.098,1.904+j*.167,.061,.031,.42,.034)}
  X(pink,.061,2.184,.061,.367,.089,.087,0,.422);break
 case 6:
  for(let i=-4;i<5;i++){
   const h=.311+.365*rnd()
   X([dusk,0x62aea7,apricot,pink][(i+4)%4],i*.113,y+h/2,0,.1,h,.108)
   X(white,i*.113,y+h-.091,.054,.071,.026,.014)
  }
  for(let v of [-1,1])at(0,1.72,.066,0,()=>{X(dusk,v*.22,0,0,.443,.043,.201);X(white,v*.22,.048,.02,.436,.073,.193)},v*.391)
  break
 case 7:
  X(dusk,0,1.031,.049,3.286,.123,.142);X(cream2,0,1.093,.11,3.286,.043,.09)
  for(let j=-7;j<8;j++)X(dusk,j*.364,.801,0,.087,.452,.081)
  origin=[0,1.114,.096];shift=1.342;hz=.517;ax='x'
  for(let i=0;i<3;i++){
   const x=.518*(i-1)
   u.X(rose,x,.167,0,.511,.223,.238);u.X(cream2,x,.19,.109,.461,.143,.039);u.X(apricot,x,.312,0,.516,.055,.253)
   for(let j=-1;j<=1;j++)u.X(dusk,x+j*.146,.204,.139,.1,.09,.047)
   for(let s of [-1,1])u.D(black,x+.151*s,.047,.091,.046,.062)
  }
  break
 case 8:
  for(let i=-3;i<=3;i++){let h=.49+.264*S(i*2.43)
   V(i%2?0xc0bfd8:0x76b3c8,i*.202,y+h/2,0,.13,.14,h,6);V(white,i*.202,y+h+.143,0,.008,.144,.286,6)
   X(milk,i*.202,y+h-.178,.105,.04,.25,.023)
  }
  break
 default:
  X(dusk,0,1.001,0,.063,1.957,.037)
  for(let i of [-1,1])big.sheet(i>0?cream2:pink,7,5,(u,v)=>[i*(.04+.633*u),1.124+(1-u)*v*(i>0?.764:.595),.09*S(pi*v)])
  V(dusk,0,.956,0,.716,.503,.279,11)
  X(apricot,.13,1.919,0,.263,.111,.043)
 }
 if(town.t!==0)for(let i=-8;i<=8;i++){
  const height=.376+rnd()*.572
  X(i%2?milk:mist,i*.195,height*.5,.226,.192,height,.162)
  X(i%3?dusk:apricot,i*.195,height,.225,.192,.072,.17)
 }
 group.add(big.mesh(horizon,'外の街'))
 const mobile=new T.Group();mobile.position.set(...origin);group.add(mobile)
 if(tower.xyz.length)mobile.add(tower.mesh(horizon,'街の動く目印'))
 const birds=new Yard()
 for(let i=0;i<3;i++){
  let x=i*.157,y=i%2*.057
  birds.path(0x3e6776,[[x-.065,y+.023,0],[x-.027,y+.017,0],[x,y-.021,0],[x+.028,y+.017,0],[x+.07,y+.022,0]],.008,8,5)
 }
 const flight=birds.mesh(horizon,'夕空の帰り道');group.add(flight)
 return t=>{
  if(ax==='x')mobile.position.x=shift*S(t*hz+town.t)
  else mobile.rotation[ax]=angle?angle+hz*C(t*.44):hz*t
  flight.position.set(-s*.611+.394*S(t*.211),1.98+.112*C(t*.52),.22)
 }
}
const turn6=pi/3,cream2=0xfff5dc


// The set faces south. East and west neighbours keep the door on opposite sides.
// Props stay on actual shelves and feet on the floor even when the camera changes.
export function planRoom(W,h){
 const {me,g,n,food,keep,tone,habit,town}=h
 const seed=me.seed>>>0,s=me.address.endsWith('東の戸')?1:-1
 const theme=hex(town.accent),alloy=tonePaint(me.look.cloth,theme,W)
 const trim=tonePaint(g.look.cloth,theme,W)
 const cloth=fade(theme,alloy,.34),style=town.kind??10,palette=palettes[style],paint=fade(toneAt(pinewood,seed+tone*7+town.t),palette[0],.453)
 return {s,seed,town,theme,cloth,trim,paint,style,palette,dusk:[1,3,5,8].includes(style)||tone===18&&town.t!==0,window:(style+Math.floor(town.t/10))%4,garland:(habit+tone+town.t)%6,fixture:(style+habit)%4,wood:fade(toneAt(wood,seed+town.t),palette[3],.69),linens:toneAt(warm,tone),caseWidth:1.31,
   food,keep,habit,tool:W.rows[n-1][2],former:W.L.people[n-1][4],
   rows:3+seed%4,age:me.home,pin:me.look.pin,floor:seed%5,hasGuest:h.done||h.tense||h.received,
   hostX:-1.128*s,guestX:1.128*s,z:-.311,tableTop:.674}
}
const toneAt=tone
function tonePaint(index,theme,W){return fade(hex(W.A.clothes[index]),theme,.134)}
function dishes(root,h,cfg){
 const {s,cloth,trim,wood,tableTop:top,food,keep}=cfg
 const mat=new Yard(),{X,V,O,R,L,at,H,I,D}=tools(mat)
 const rugColor=fade(cfg.palette[0],cloth,.296),stool=fade(cfg.palette[3],grain[cfg.floor],.421)
 // Long ellipse rug. A squared, inset centre carries the table's four feet.
 V(0x743f33,0,.003,.206,1.0,1.0,.004,58)
 const rug=(c,y,rx,rz)=>mat.sheet(c,55,2,(u,v)=>[rx*v*C(Tau*u),y,rz*v*S(Tau*u)+.051])
 rug(fade(rugColor,black,.287),.004,2.17,1.483);rug(0xffd691,.0045,2.072,1.396)
 rug(fade(rugColor,brass,.16),.005,2.035,1.36);rug(0xfeab73,.0054,1.924,1.242)
 rug(rugColor,.006,1.901,1.218)
 for(let i=0;i<44;i++){
  let a=i*Tau/44
  X(i%2?0xfdd789:0xfaaf72,1.744*C(a),.0064,1.078*S(a)+.051,.078,.0006,.068,a+.785)
 }
 const z=.853
 for(const a of [-1,1])for(const d of [-1,1]){
  const x=a*.672,f=z+.284*d
  V(walnut,x,.311,f,.061,.032,.608,10);V(brass,x,.064,f,.037,.038,.045,12)
  felt(root,x,.007,f,.327,.268,.51)
 }
 X(wood,0,.574,z,1.493,.136,.673);X(walnut,0,.607,z,1.755,.059,.873)
 X(0xf0ae5c,0,.645,z,1.783,.058,.901)
 for(let i=0;i<4;i++)X(deck,0,.6733,z-.359+i*.213,1.71,.001,.007)
 const link=fade(0x1d7270,cloth,.21),linen=fade(white,cloth,.132)
 X(linen,.14*s,top+.004,z,.998,.008,.921)
 X(linen,.14*s,top-.087,z+.46,.998,.19,.01)
 for(let i=-4;i<=4;i++){
  const x=(.14+i*.114)*s
  X(i%2?link:cloth,x,top+.009,z,i%2?.013:.006,.003,.926)
  X(i%2?link:cloth,x,top-.085,z+.469,i%2?.013:.01,.176,.003)
  X(milk,x,top-.194,z+.469,.011,.041,.011)
 }
 for(let i=0;i<7;i++)X(i%2?link:cloth,.14*s,top+.012,z-.381+.127*i,.998,.002,.008)
 for(let i=0;i<2;i++)X(wood,.14*s,top-.154+i*.029,z+.47,1,.014,.004)
 function teacup(x,z,c){
  const y=top+.003
  V(0xf1c181,x,y+.012,z,.101,.095,.024,27)
  V(c,x,y+.082,z,.093,.063,.131,24)
  H(milk,x,y+.142,z,.091,.006,24);H(milk,x,y+.078,z,.078,.004,24)
  V(0x803d22,x,y+.149,z,.084,.082,.012,24)
  I(c,x+.094*Math.sign(x),y+.102,z,.039,.011,16)
  felt(root,x,y,z,.299,.238,.39)
 }
 teacup(-s*.736,z-.141,pine)
 if(cfg.hasGuest)teacup(s*.751,z-.121,red)
 const place=(m,key,x,y,z,r,ang,shape)=>{
  m.scale.setScalar(r);m.position.set(x,y,z);m.rotation.y=ang;root.add(m)
  const H=m.geometry.boundingBox.max.y*r
  felt(root,x,y,z,shape[0],shape[1],.41)
  return [x,y+H*.49,z,key]
 }
 const handoff=h.done||h.received
 let first=place(dish(food,cloth),'dish',handoff?-.226*s:.118*s,top+.014,z+.064,handoff?.811:.987,s*.151,[.822,.641])
 if(handoff)place(dish(h.small,trim),'guest',.375*s,top+.014,z+.027,.697,-s*.14,[.689,.515])
 // A tied napkin shows that this side of the meal still awaits an answer.
 if(h.offered||h.tense){
  X(milk,-.512*s,.712,z+.151,.198,.058,.284,.155*s)
  X(red,-.512*s,.718,z+.151,.037,.061,.295,.155*s)
  for(let d of [-1,1])O(rose,-.512*s+.042*d,.765,z+.13,.042,.023,.019)
 }
 const kx=-2.492*s,kz=.445
 X(wood,kx,.394,kz,.926,.78,.724)
 X(fade(tan2,cfg.palette[2],.374),kx,.832,kz,1.023,.1,.811)
 for(let i=0;i<2;i++){
  const y=.212+.367*i;X(stool,kx,y,kz+.37,.849,.31,.041)
  X(wood,kx,y-.051,kz+.397,.124,.042,.026)
  O(brass,kx,y+.032,kz+.419,.045,.047,.044)
 }
 const stand=place(heirloom(keep,cloth),'memory',kx,.882,kz,.986,.132*s,[.843,.45])
 felt(root,kx,.003,kz,1.365,.937,.57)
 if(h.both){
  for(let a of [-1,1])at(a*.602,.711,z+.283,.134,()=>{
   X(white,0,0,0,.173,.041,.099);X(a>0?red:teal,0,.012,0,.044,.024,.102)
  })
 }
 root.add(mat.mesh(crockery,'二人分の支度'))
 return {stand,first}
}
const tan2=0xeaa65a
function chest(root,cfg,h){
 const {s,paint,cloth,theme,wood,seed,rows,town,habit}=cfg
 const tot=new Yard(),rnd=rng(seed+17),{X,V,O,H,I,D,at,L,R}=tools(tot)
 const x=-2.39*s,z=-1.419,b=1.299
 const shelfBase=fade(cfg.palette[3],walnut,.182)
 X(shelfBase,x,1.414,z,1.362,2.789,.282)
 X(fade(cfg.palette[4],wood,.419),x,1.505,z+.152,1.264,2.589,.045)
 for(let j of [-1,1])X(wood,x+.66*j,1.409,z+.126,.094,2.814,.483)
 for(let i=0;i<4;i++)X(wood,x,.328+.804*i,z+.179,1.344,.075,.555)
 X(wood,x,2.838,z+.066,1.473,.184,.677);X(0xe88f46,x,2.869,z+.144,1.361,.064,.534)
 for(let i=0;i<7;i++){
  const y=.362,t=.241+.26*rnd()
  const dx=x+(.514-i*.112)*s
  X([red,pine,milk,brass,cloth,0x536190,skyBlue][(i+habit)%7],dx,y+t/2,z+.311,.102,t,.281)
  X(cream2,dx,y+.094,z+.456,.097,.029,.024)
 }
 for(let i of [-1,1]){
  const y=i===1?1.168:1.972,dx=x+.194*s
  const model=tool(i>0?cfg.tool:cfg.former,i>0?cloth:theme)
  const r=Math.min(.719,.582/model.geometry.boundingBox.max.y)
  model.scale.setScalar(r);model.rotation.y=.138*s;model.position.set(dx,y,z+.318)
  root.add(model)
  felt(root,dx,y,z+.296,.802,.345,.522)
  for(let j=-1;j<=1;j++){
   const wx=x-.411*s+.094*j,dy=.17+rnd()*.216
   X([milk,brass,pine,teal,0xc54538][(j+1+i+habit+4)%5],wx,y+dy*.5,z+.308,.084,dy,.224)
   X(cream2,wx,y+dy*.829,z+.426,.075,.021,.013)
  }
 }
 const plant=(x,y,z,c,r=1)=>{
  at(x,y,z,0,()=>{
   V(c,0,.128,0,.175,.114,.257,23);H(milk,0,.228,0,.169,.011)
   V(bark,0,.259,0,.157,.157,.021,21)
   for(let j=0;j<7;j++){
    const a=Tau*j/7
    at(0,.251,0,a,()=>{R(ivy,[0,0,0],[.143,.231,0],.013);O(j%2?lime:ivy,.188,.174+.061*S(j),0,.117,.057,.049);O(j%2?ivy:lime,.133,.252,0,.064,.148,.033)})
   }
  },0,0,r)
 }
 plant(x-.384*s,2.93,z+.21,cloth,.741)
 for(let j=-1;j<=1;j++)X(j%2?brass:red,x+.225*s,3.031+.064*j,z+.184,.493+.119*C(j),.074,.226,j*.14)
 // Tile basin by the jamb and the resident's forward-facing door.
 const entry=2.394*s
 X(walnut,entry,1.313,-1.546,1.439,2.626,.226)
 X(paint,entry,1.227,-1.412,1.217,2.453,.099)
 for(let j of [-1,1])X(milk,entry+.656*j,1.267,-1.366,.073,2.534,.144)
 X(milk,entry,2.511,-1.364,1.424,.087,.139)
 for(let j=-2;j<=2;j++)X(fade(paint,black,.18),entry+j*.219,.744,-1.348,.016,1.362,.017)
 if((cfg.style+cfg.habit)%3===1){
  X(brass,entry,1.863,-1.335,.747,.718,.055);X(0xc0e5e6,entry,1.863,-1.289,.661,.631,.042)
  for(let i of [-1,1]){X(milk,entry+.121*i,1.863,-1.25,.037,.644,.026);X(milk,entry,1.865+i*.121,-1.239,.661,.031,.027)}
 }else{
  D(0x482c30,entry,1.855,-1.342,.411,.057);D(cfg.dusk?0x4982b0:0x90d4dc,entry,1.855,-1.296,.357,.044)
  I(brass,entry,1.855,-1.28,.361,.032)
  if(cfg.habit%2){X(milk,entry,1.855,-1.246,.023,.741,.03);X(milk,entry,1.855,-1.246,.741,.026,.031)}
  else for(let i=0;i<6;i++)at(entry,1.855,-1.231,0,()=>X(milk,.184,0,0,.363,.018,.018),i*pi/3)
 }
 D(brass,entry-s*.457,1.081,-1.304,.083,.101)
 R(brass,[entry-s*.457,1.081,-1.291],[entry-s*.457,1.081,-1.183],.034)
 O(brass,entry-s*.457,1.081,-1.178,.083,.076,.079)
 X(walnut,entry,.018,-1.198,1.272,.035,.354)
 X(copper2,entry,2.875,-1.489,.85,.362,.103)
 X(cream2,entry,2.875,-1.427,.757,.273,.027)
 // Code made of nine nicks in each transom matches the town's number.
 for(let k=0;k<9;k++)X((town.t>>k)&1?theme:0x916133,entry+(k-4)*.075,2.874,-1.404,.039,((town.t>>k)&1)?.166:.061,.026)
 const greenX=2.77*s
 if([1,3,6,8].includes(cfg.style)){
  const k=greenX
  for(let a of [-1,1])for(let b of [-1,1])X(wood,k+.26*a,.308,.671+.19*b,.041,.613,.041)
  X(wood,k,.609,.661,.658,.073,.528);X(walnut,k,.299,.661,.585,.035,.453)
  for(let i=0;i<4;i++)X([cream2,brass,red,pine][i],k,.35+i*.051,.674,.412,.051,.311,.121*C(i*2))
  if(cfg.style===1||cfg.style===8){
   V(paint,k,.681,.661,.221,.245,.064);V(brass,k,.823,.661,.034,.053,.263);D(glassBlue,k,1.048,.664,.193,.317,22)
   O(0x4182a8,k,1.094,.681,.238);I(brass,k,1.095,.68,.286,.018);I(cream2,k,1.089,.743,.216,.018)
   for(let i=0;i<6;i++)O(0xffde9b,k+.169*C(i*2),1.123+.132*S(i*2),.864,.027)
  }else plant(k,.648,.683,paint,1.412)
 }else plant(greenX,0,.693,paint,1.674)
 felt(root,greenX,.003,.693,.941,.938,.62)
 root.add(tot.mesh(crockery,'二つの職場を覚えた戸棚'))
 return [x,1.872,z+.328,'cupboard']
}
const glassBlue=0x245580,skyBlue=0x4f8190,copper2=0xd7883f
function architecture(root,cfg,h){
 const {s,paint,cloth,theme,wood,seed,rows,town}=cfg
 const batch=new Yard(),lights=new Yard(),rnd=rng(seed+53)
 const {X,O,H,I,D,V,L,R,at}=tools(batch)
 const wallpaper=fade(cfg.palette[1],cloth,.107),dark=fade(wood,walnut,.48),beam=fade(wood,deck,.319)
 const back=-1.674,w=3.244,top=3.472,winY=1.999
 X(walnut,0,-.132,.083,6.732,.195,3.814)
 X(0xef9957,0,-.095,1.991,6.676,.1,.023)
 for(let j=0;j<14;j++){
  const z=-1.704+j*.27+.132
  X(fade(grain[(j+cfg.floor)%5],cfg.palette[2],.409),0,-.053,z,w*2+.151,.105,.266)
  X(walnut,-1.387+.491*((j*5+3)%7),-.001,z,.006,.0019,.266)
  for(let m=0;m<3;m++){
   let x=rnd()*6-3
   if(abs(x)<3)X(j%2?0xffc877:0xcc7d47,x,-.0002,z+.065*S(m*2.49),.147+.24*rnd(),.001,.005)
  }
 }
 for(let k of [-1,1]){
  X(wallpaper,k*2.364,top/2,back,1.878,top,.12)
  X(wood,k*3.275,top/2,-.791,.179,top,1.811)
  X(fade(wallpaper,theme,.084),k*3.17,top/2,-.828,.061,top,1.591)
  X(dark,k*3.276,top/2,.114,.181,top,.13)
  X(beam,k*3.276,top-.06,-.842,.228,.13,2.058)
  X(walnut,2.328*k,.1,back+.096,1.848,.196,.083)
  X(wood,2.326*k,1.286,back+.084,1.845,.046,.119)
 }
 X(wallpaper,0,.512,back,3.039,1.024,.12)
 X(wallpaper,0,3.22,back,3.042,.538,.12)
 X(walnut,0,.421,back+.069,3.27,.852,.05)
 for(let i=-8;i<=8;i++)X(dark,.183*i,.423,back+.093,.16,.84,.063)
 X(walnut,0,3.392,-1.52,6.624,.246,.397)
 for(let i of [-1,1])X(beam,3.111*i,1.77,back+.119,.105,3.402,.239)
 // Working casement with thick sills and rails. The back wall really has a hole.
 for(let i of [-1,1]){
  X(walnut,1.426*i,winY,-1.55,.126,2.037,.31)
  X(cream2,1.35*i,winY,-1.504,.051,1.904,.15)
  if(cfg.window!==1)X(milk,(cfg.window===2?.874:.622)*i,winY,-1.532,.067,1.96,.123)
  X(dark,0,winY+i*.991,-1.555,2.978,.104,.27)
  X(cream2,0,winY+i*.962,-1.387,2.804,.067,.157)
 }
 if(cfg.window===0||cfg.window===2)X(cream2,0,2.501,-1.442,2.797,.047,.092)
 if(cfg.window===2||cfg.window===3){
  for(let s of [-1,1])for(let j=0;j<7;j++)X(cfg.palette[4],s*(1.328-.051*j),2.583+.053*j,-1.462,.143,.131,.186)
 }
 if(cfg.window===1||cfg.style===3){
  L(paint,Array.from({length:31},(_,i)=>[1.371*C(pi*i/30),2.193+.714*S(pi*i/30),-1.31]),.034,41,7)
  X(paint,0,2.895,-1.312,2.791,.081,.078)
 }
 if(cfg.style===6||cfg.style===7){
  for(let i=0;i<14;i++){
   const u=(i-6.5)*.189
   X(i%3?paint:brass,u,2.76,-1.366,.176,.271,.056)
   X(milk,u,2.739,-1.331,.069,.124,.022)
  }
 }
 X(beam,0,.938,-1.308,3.025,.105,.686);X(walnut,0,.867,-1.351,3.016,.081,.543)
 // The curtains gather around a stitched tie; folds are actual curved strips.
 R(brass,[-1.62,3.115,-1.192],[1.62,3.115,-1.192],.029)
 for(let k of [-1,1]){
  O(brass,1.606*k,3.115,-1.192,.065)
  for(let i=0;i<4;i++){const x=1.027+i*.119;I(brass,x*k,3.089,-1.193,.061,.012,18)}
  for(let i=0;i<7;i++){
   batch.sheet(i%3===0?fade(white,theme,.198):fade(white,theme,.386),6,17,(u,v)=>{
    const q=(u+i)/7,fold=C(6*pi*q)
    return [k*(1.472-(1-q)*(.187+.419*(v-.333)**2+.108*v)+.033*fold),1.012+2.025*v+.044*fold*(1-v),-1.195+.069*fold+.078*S(v*3*pi)]
   })
  }
  X(paint,k*1.398,1.675,-1.114,.259,.076,.179);O(brass,k*1.355,1.656,-.991,.046)
 }
 function flowers(x,y,z,scale){
  at(x,y,z,0,()=>{
   V(paint,0,.132,0,.123,.181,.265);H(0xffc654,0,.207,0,.137,.013)
   for(let a=-1;a<=1;a++){
    const v=.446+.069*C(a*3)
    R(ivy,[0,.241,0],[a*.144,v,.019],.012)
    for(let i=0;i<6;i++){const u=i*pi/3
     O(a?cream2:rose,a*.144+.061*C(u),v+.061*S(u),.055,.048,.05,.036,9)
    }
    O(brass,.144*a,v,.093,.048)
   }
  },0,0,scale)
 }
 flowers(s*.866,.991,-1.184,.719)
 for(let i=0;i<3;i++)X([red,cream2,paint][i],-.924*s,1.022+i*.062,-1.203,.385,.06,.212,.054*i)
 V(milk,-.936*s,1.282,-1.182,.085,.084,.204,22)
 for(let j of [-1,1,0])R([paint,brass,red][j+1],[-.936*s+j*.037,1.354,-1.173],[-.936*s+j*.085,1.58-.039*abs(j),-1.169],.013)
 // Light fixed to the front of the open roof.
 const lampX=.101*s
 X(beam,lampX,3.413,-.789,.118,.117,1.531)
 R(black,[lampX,3.429,-.13],[lampX,2.927,-.13],.015)
 V(brass,lampX,2.904,-.13,.076,.083,.089)
 if(cfg.fixture===1){
  V(paint,lampX,2.771,-.13,.191,.237,.223);H(brass,lampX,2.673,-.13,.235,.019)
  lights.ball(0xffdb7b,lampX,2.648,-.13,.172,.148,.163)
  for(let i=0;i<7;i++){let x=i*Tau/7;V(paint,lampX+.211*C(x),2.649,-.13+.21*S(x),.056,.056,.082,9)}
 }else if(cfg.fixture===2){
  lights.ball(0xffd67c,lampX,2.711,-.13,.225,.21,.224)
  for(let j=-3;j<=3;j++)H(j%3?0xef9950:paint,lampX,2.712+.059*j,-.13,.23*Math.sqrt(1-(j*.275)**2),.011)
 }else{
  V(paint,lampX,2.753,-.13,.1,.336,.226,cfg.fixture===3?7:38)
  H(brass,lampX,2.639,-.13,.334,.017,38)
  lights.ball(0xffdd84,lampX,2.637,-.13,.103,.116,.103)
  lights.cyl(0xffefb3,lampX,2.637,-.13,.315,.311,.011,32)
 }
 // A string of small paper pennants hung from the beams.
 for(let k of [-1,1]){
  let coords=[]
  for(let i=0;i<17;i++){
   const u=i/16
   coords.push([(.304+2.899*u)*k,3.285-.327*S(pi*u),-.46-.056*S(pi*u)])
  }
  L(walnut,coords,.009,21,6)
  for(let j=0;j<8;j++){
   const [x,y,z]=coords[j*2+1],a=j*.622
   if(cfg.garland===1||cfg.garland===3){V(metal,x,y-.041,z,.019,.034,.101,8);lights.ball(j%2?0xffde7b:0xfff9d0,x,y-.098,z,.047,.061,.046,10)}else if(cfg.garland===2){at(x,y,z,0,()=>{X(milk,0,-.103,0,.145,.193,.019);X([teal,cloth,brass,rose][j%4],0,-.081,.011,.126,.127,.013);X(wood,0,-.021,.028,.029,.062,.021)},.113*S(j*7))}else batch.sheet([cloth,brass,white,paint,red,0xffb581,pine,0xffca65][(j+town.t+(k>0?1:0))%8],5,2,(u,v)=>[x+k*(u-.5)*.232*v,y-.206*(1-v)-.032*C(a)*(u-.5),z+.043*S(u*pi)*v])
  }
 }
 root.add(batch.mesh(crockery,'小さな部屋と出窓'),lights.mesh(glow,'笠の中の灯'))
 return [0,1.981,-1.284,'window']
}
function placePerson(root,n,pos,side,enter){
 const v=new T.Group();root.add(v)
 const a=person(v,n,{lite:false,expressive:true})
 const geo=a.body.geometry,raw=geo.attributes.position.array
 const bounds=new T.Box3().setFromObject(v),h=bounds.max.y,r=raw
 let radius=0
 for(let i=0;i<r.length;i+=3)radius=max(radius,hypot(r[i],r[i+2])*a.g.scale.x)
 const tall=float(1.764/h,.94,1.185),width=min(.698/radius,tall)
 v.scale.set(width,tall,width);v.position.set(pos,.007,enter?-.302:-.311)
 felt(root,pos,.007,v.position.z,1.527,1.164,.698)
 const z=n*.396
 return {n,g:v,radius:width*radius,height:tall*h,act(t,speak,reply,tense,reduce){
  const shy=tense?-.37:0,turn=side*(.399+shy+(reduce?0:.079*C(t*1.362+z)))
  a.act(reduce?.22:t,{yaw:turn,breathe:reduce?0:.739,feel:tense?-.179:.216,say:reduce?0:speak,reply:reduce?0:reply*.341*side,blink:reduce?0:undefined})
 },dispose(){a.dispose()}}
}
export function makeHome(W,narrative){
 const cfg=planRoom(W,narrative),{n,me,g,town}=narrative
 const root=new T.Group();root.name=town.title+'／'+me.address
 architecture(root,cfg,narrative)
 placard(root,cfg.habit,cfg.cloth,cfg.s)
 const hang=atWindow(root,narrative)
 const sky=sceneArt(root,cfg),shelf=chest(root,cfg,narrative),{stand,first}=dishes(root,narrative,cfg)
 const host=placePerson(root,n,cfg.hostX,cfg.s,false),friend=cfg.hasGuest?placePerson(root,g.n,cfg.guestX,-cfg.s,true):null
 const {s}=cfg
 root.traverse(o=>{if(!o.isMesh||o.material!==crockery&&o.material.type!=='MeshStandardMaterial')return;o.castShadow=true;o.receiveShadow=true})
 const distant=cfg.hasGuest?0:-cfg.s*.032
  
 const shots=[
  [0,1.604,.0,7.272,.242,distant+.069*s,.04],
  [first[0],first[1]+.092,first[2],narrative.done||narrative.received?2.241:1.543,.474,.188*s],
  [stand[0],stand[1]+.045,stand[2],1.576,.144,.211*s],
  [0,1.965,-1.401,3.324,.056,.068*s,7.187],
  [shelf[0],1.908,shelf[2],2.824,.081,.122*s,7.23],
  [s*2.394,.828,-1.242,1.27,.115,-.149*s,7.616],...hang.shots
 ]
 if(narrative.done||narrative.received)shots[1][0]=.032*s
 const tick=(t,reduced,who=0,mouth=-1)=>{
  if(reduced)t=0
  sky(t);hang.tick(t,reduced)
  const round=t%8.362,his=round<4.197
  const lively=cfg.hasGuest&&(who?who===n:his)
  const jaw=(x,section)=>who?x===who?(mouth>=0?mouth:0):0:section?(Math.max(0,S(t*9.751)*.61+.174))*.429:0
  host.act(t,jaw(n,lively),cfg.hasGuest&&!lively?Math.max(0,C(t*2.03+.771))**12:0,narrative.tense,reduced)
  friend?.act(t,jaw(g.n,!lively),lively?Math.max(0,S(t*1.88+.28))**14:0,narrative.tense,reduced)
 }
 tick(0,true)
 function dispose(){
  const keep=new Set([host.g,friend?.g])
  function clean(o){
   if(keep.has(o))return
   if(o.isMesh){o.geometry.dispose();if(o.userData.solo)o.material.dispose()}
   for(let ch of o.children)clean(ch)
  }
  clean(root);root.removeFromParent();host.dispose();friend?.dispose()
 }
 return {cfg,root,host,friend,tick,shots,dispose}
}