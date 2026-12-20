import {basin} from './basin.mjs'
import {T,Yard,PI,S,C,tau,draw,glow,grp,halos} from './primitives.mjs'
import {brass,ink,cream,verm} from './deck-art.mjs'
import {rainbow} from './chorus.mjs'
const mint=0x1dafaa,pink=0xff5884,skin=0xffbc65,navy=0x252d4f,flax=0xffebd4
export function paperLamp(b,l,x,y,z,c,scale=1){
 b.in(x,y,z,0,()=>{
   for(let s of [-1,1]){
    b.cyl(ink,0,.208*s,0,.15,.15,.078,10)
    b.cyl(brass,0,.173*s,0,.155,.155,.031,10)
   }
   b.cyl(ink,0,.263,0,.02,.02,.081,6)
 },0,0,scale)
 l.in(x,y,z,0,()=>{
    l.cyl(c,0,0,0,.176,.176,.321,12)
    l.ball(c,0,0,0,.19,.202,.19,12)
    for(let i of [-2,0,2])l.cyl(i===0?0xffebaa:0xffcf55,0,.058*i,0,.195-.007*Math.abs(i),.195-.007*Math.abs(i),.012,12)
 },0,0,scale)
}
function dome(b,x,y,z,c){
 b.cyl(ink,x,y+.052,z,.202,.226,.104,12)
 b.ball(c,x,y+.278,z,.246,.227,.246,10)
 b.cyl(brass,x,y+.475,z,.051,.044,.097,9)
 b.cyl(cream,x,y+.272,z,.248,.248,.057,14)
 b.path(0x743229,[[x,y+.49,z],[x+.025,y+.56,z],[x+.1,y+.58,z-.026]],.018,7,4)
 b.box(0xffdf98,x,y+.271,z+.25,.083,.083,.019,0,PI*.25)
}
function shaved(b,x,y,z,c,s){
 b.in(x,y,z,0,()=>{
   b.cyl(0xb6fff5,0,.05,0,.071,.167,.07,14)
   b.cyl(0xcfffea,0,.16,0,.246,.064,.192,14)
   b.cyl(0x36b2ab,0,.255,0,.247,.248,.023,14)
   b.ball(0xfffae6,0,.331,0,.221,.213,.221,11)
   b.ball(c,0,.435,0,.201,.166,.185,11)
   for(let i=0;i<9;i++){
     let a=tau*i/9
     b.ball(c,S(a)*.153,.355,C(a)*.153,.057,.123+.042*S(6.34*i),.059,7)
   }
   b.rod(cream,[.074,.39,-.035],[.244,.716,-.06],.019,6)
   b.ball(verm,-.029,.613,.017,.068,.07,.068,7)
   b.rod(0x42652e,[0,.66,0],[.03,.739,-.035],.009,4)
 },0,0,s)
}
function bottle(b,x,y,z,c){
 b.cyl(c,x,y+.174,z,.09,.108,.335,10)
 b.cyl(c,x,y+.392,z,.042,.089,.104,10)
 b.cyl(c,x,y+.477,z,.042,.042,.096,10)
 b.cyl(brass,x,y+.529,z,.044,.049,.047,8)
 b.cyl(cream,x,y+.23,z,.1,.105,.107,10)
 b.box(verm,x,y+.23,z+.102,.057,.057,.005,0,.785)
}
function letter(b,x,y,z,i,d=1){
 b.in(x,y,z,i*.071,()=>{
  b.box(i%3?0xffeed7:0xffcf95,0,0,0,.535,.038,.336)
  b.box(i%2?verm:mint,-.187,.023,.082,.086,.006,.074)
  for(let j=0;j<2;j++)b.box(0x4f3b42,.056,.023,-.04+j*.052,.218,.004,.011)
 },0,0,d)
}
function festivalBell(b,l,x,y,z,c){
 b.ball(c,x,y,z,.149,.161,.149,12)
 b.cyl(brass,x,y-.079,z,.189,.192,.079,12)
 b.cyl(ink,x,y-.124,z,.159,.159,.012,12)
 b.cyl(0xffe7ab,x,y+.117,z,.108,.108,.029,10)
 b.rod(0x542747,[x,y-.78,z],[x,y+.003,z],.01)
 l.ball(0xffbb36,x,y-.178,z,.038,.043,.038,6)
 b.box(c,x,y-.553,z,.151,.383,.019,0,.115)
 b.box(cream,x,y-.471,z+.01,.059,.059,.009,0,.785)
}
export function contents(g,b,l,id,col,bulbs){
 const live=[],stockCols=[0xfc553e,0xffba42,0xcc3d78,0x158eab,0x29ad77]
 const colors=[0xfe627a,0x7ddff9,0x24cf6b,0x8f4ce0,0xffb128]
 const spin=(p,f)=>live.push({p,f})
 const height=.945
 if(id==='shell'){
  for(let s of [-1,1])for(let i=0;i<3;i++)dome(b,s*(.811+.518*i),height,1.874,stockCols[(i+(s<0?2:0))%5])
  for(let j=0;j<11;j++)dome(b,(j-5)*.45,.974,-1.29,stockCols[(j+2)%5])
  for(let i=-1;i<2;i++){
   b.cyl(0x521d2e,i*.39,1.17,1.75,.148,.157,.44,10)
   b.cyl(brass,i*.39,1.414,1.75,.175,.175,.09,10)
   b.cyl(ink,i*.39,1.461,1.75,.123,.123,.009,10)
  }
  for(let s of [-1,1])for(let j=0;j<5;j++){
    let x=s*(1.63+.16*j),y=1.78+.21*C(j*1.686),z=.469
    b.rod(0x532e26,[x,.74,z],[x,y+.074,z],.019,5)
    b.cyl(colors[j],x,y,z,.052,.057,.25,8)
    b.cyl(verm,x,y+.208,z,0,.09,.172,8)
  }
  for(let i=0;i<13;i++){
    const a=tau*i/13
    l.rod(i%3?0xffbf58:0xffea90,[.15*S(a),1.824+.15*C(a),1.684],[.381*S(a),1.824+.381*C(a),1.684],.012,5)
    l.ball(0xffd277,.444*S(a),1.824+.444*C(a),1.684,.023,.024,.023,5)
  }
  bulbs.push([0,1.824,1.707,0xffae37,1.25])
 }
 if(id==='fish'){
   basin(g,b,l,spin)
   for(let s of [-1,1])for(let i=0;i<3;i++){
     let x=s*(1.227+.445*i),y=2.62-i*.125,z=.08
     b.cyl(ink,x,(2.843+y)/2,z,.01,.01,2.843-y,5)
     b.ball(stockCols[(1+i)%5],x,y-.125,z,.166,.135,.166,10)
     b.cyl(brass,x,y,z,.088,.09,.057,8)
   }
 }
 if(id==='music'){
  for(let i=0;i<11;i++){
   let x=(i-5)*.424,y=2.232-.069*C(i*3.19)-.276*Math.abs(x)/2.1
   if(Math.abs(x)<.75)continue
   const m=new Yard(),a=new Yard(),q=grp(g,x,2.799,1.757)
   m.cyl(ink,0,(y-2.799)/2,0,.011,.011,2.799-y,4)
   festivalBell(m,a,0,y-2.799,0,colors[i%5])
   draw(q,m);draw(q,a,glow())
   spin(q,(t,m)=>{m.rotation.z=.143*S(t*(2.24+.112*i)+i*.738);m.rotation.x=.118*C(2.46*t+x*1.41)})
  }
  for(let i=0;i<9;i++){
   b.box(rainbow[i],(i-4)*.421,1.041,1.816,.356,.155,.821-.041*i)
   for(let s of [-1,1])b.cyl(brass,(i-4)*.421,1.119,1.816+s*(.334-.021*i),.033,.033,.03,8)
  }
 }
 if(id==='ice'){
   for(let i=0;i<5;i++)shaved(b,(i-2)*.607,height,1.874,colors[i],.927)
   for(let j=0;j<11;j++)bottle(b,(j-5)*.43,.974,-1.29,colors[j%5])
   for(let s of [-1,1])for(let y=0;y<7;y++)b.cyl(0xfbe8c8,1.918*s,height+.074+y*.046,1.716,.201,.127,.156,12)
   const x=-1.608
   b.cyl(0x34bbbb,x,.573,.57,.429,.523,.944,19)
   for(let s of [-1,1])b.cyl(0x167b99,x+.34*s,1.497,.57,.052,.069,1.146,10)
   b.cyl(0x68dcdf,x,2.09,.57,.43,.435,.17,21)
   b.box(0x8ee8fa,x,1.707,.57,.515,.452,.416)
   b.cyl(brass,x,1.9,.57,.269,.266,.068,20)
   b.tor(verm,x,1.885,.963,.385,.055,true,21)
   b.rod(brass,[x,1.885,.963],[x+.362,1.885,.963],.044)
 }
 if(id==='post'){
   for(let i=0;i<3;i++)for(let j=0;j<6;j++)letter(b,1.124+(i%2)*.78,.97+j*.04,1.64+.397*(i===2),j,1)
   for(let j=0;j<10;j++)letter(b,-.548+.063*S(j),.969+j*.04,1.66,j*.66,.93)
   b.box(0xc62e26,-1.596,1.481,1.41,.91,1.068,.7)
   b.box(0xf24324,-1.596,2.038,1.41,1.017,.129,.792)
   b.box(ink,-1.596,1.764,1.765,.631,.081,.039)
   for(let y of [1.42,1.546])b.box(cream,-1.596,y,1.775,.358,.038,.022)
   b.box(cream,-1.596,1.3,1.775,.051,.224,.022)
   for(let i=0;i<8;i++){
     let x=(i-3.5)*.521
     b.box(stockCols[i%5],x,1.243,-1.295,.399,.52,.255)
     b.box(cream,x,1.258,-1.152,.252,.106,.025)
   }
 }
 if(id==='lantern'){
   for(let k=0;k<10;k++){
    let x=(k-4.5)*.462,y=1.99+.376*S(k*1.196),z=.19,col=k%2?0xff7738:0xffd895
    if(Math.abs(x)<.7)continue
    b.cyl(ink,x,(2.824+y)/2,z,.011,.011,2.824-y,5)
    paperLamp(b,l,x,y,z,col,1.16)
    bulbs.push([x,y,z,col,1.64])
   }
   for(let k=0;k<7;k++){
     let x=(k-3)*.583,y=1.177
     paperLamp(b,l,x,y,1.815,k%2?0xffcc7a:0xff7946,.914)
     bulbs.push([x,y,1.958,0xff993c,.875])
   }
 }
 return t=>{for(const {p,f}of live)f(t,p)}
}
