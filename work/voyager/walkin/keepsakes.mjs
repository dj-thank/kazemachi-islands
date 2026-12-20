import * as T from 'three'
import {tool} from './toolshed.mjs'
import {weatherHouse} from './weathervanes.mjs'
import {Yard} from '../../footfall/studio/dockyard.mjs'
const {PI,cos,sin}=Math
const ink=0x133645,milk=0xfff7dd,honey=0xffb231,berry=0xe45145,pool=0x15837c,stem=0x479463,brown=0xad6536,yellow=0xffdd75,navy=0x275772
const lamp=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide})
const soft=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,metalness:.069,side:T.DoubleSide})
function petals(b,x,h,z,c,scale=1){
 b.rod(stem,[x,0,z],[x,h,z],.017,6)
 for(let s of [-1,1])b.rod(stem,[x,h*.61,z],[x+s*.112*scale,h*.844,z+.04],.035,6)
 for(let j=0;j<6;j++){
  const a=2*PI*j/6
  b.ball(j%2?c:milk,x+.078*cos(a)*scale,h+.078*sin(a)*scale,z,.059*scale,.061*scale,.047*scale,8)
 }
 b.ball(honey,x,h,z+.049,.05*scale,.05*scale,.03,8)
}
function plant(b,x,h,z,c,scale=1){
 b.cyl(berry,x,.111,z,.148*scale,.111*scale,.228,10)
 b.cyl(brown,x,.223,z,.146*scale,.151*scale,.019,10)
 petals(b,x,h,z,c,scale)
}
function house(b,x,y,z,c){
 b.box(milk,x,y+.146,z,.388,.294,.257)
 for(const s of [-1,1])b.box(c,x+s*.104,y+.355,z,.295,.053,.327,0,-s*.605)
 b.box(ink,x,y+.096,z+.124,.092,.19,.03)
 b.box(honey,x+.101,y+.19,z+.124,.084,.09,.033)
}
function envelope(b,x,y,z,c){
 b.box(milk,x,y+.124,z,.375,.252,.048)
 for(let s of [-1,1])b.rod(c,[x+s*.18,y+.246,z+.028],[x,y+.094,z+.028],.011,6)
 b.ball(berry,x,y+.096,z+.031,.035,.035,.013,8)
}
function bell(b,x,y,z,color=berry,r=1){
 b.cyl(color,x,y-.049*r,z,.048*r,.083*r,.108*r,10)
 b.cyl(honey,x,y-.101*r,z,.086*r,.083*r,.02*r,10)
 b.ball(honey,x,y-.125*r,z,.029*r,.039*r,.029*r,8)
}
function spoked(b,x,y,z,col){
 b.cyl(honey,x,y,z,.26,.26,.107,24,0,0,PI/2)
 for(let i=0;i<12;i++){
  let a=i*PI/6
  b.box(honey,x+.265*cos(a),y+.265*sin(a),z,.092,.085,.073,0,a)
 }
 b.cyl(col,x,y,z+.031,.194,.194,.087,22,0,0,PI/2)
 b.cyl(ink,x,y,z+.066,.066,.066,.104,10,0,0,PI/2)
}
export const craftNames=['窓明かりの町','足音の鳴りもの','ひと皿ずつ','二枚の写生','手回し歯車','帰りの絵本','夕焼けの標本','帰り道の旗','返ってきた手紙','紙の劇場','二枚目の葉','並んだ小さな空']
// Each house supplies a public counter. The token survives leaving the island.
export function craft(b,code,tint=0,finished=1){
 const warm=tint?0x118e9c:berry,other=tint?0x7edacc:honey
 const n=finished?3:1
 switch(code){
  case 0:for(let i=0;i<n;i++)house(b,(i-1)*.495,0,0,[warm,other,navy][i]);break
  case 1:{
   for(let s of [-1,1])b.cyl(brown,s*.672,.36,0,.035,.045,.728,7)
   b.box(brown,0,.722,0,1.44,.061,.067)
   for(let i=0;i<n+1;i++){
    const x=(i-1.5)*.297,h=.396+i*.077
    b.rod(ink,[x,.71,0],[x,h,0],.012);bell(b,x,h,0,i%2?warm:other,1.397)
   }
   break
  }
  case 2:for(let i=0;i<n;i++){
   const x=(i-1)*.578
   b.cyl(milk,x,.039,0,.275,.209,.073,17)
   for(let j=0;j<5;j++)b.ball([warm,other,stem][(i+j)%3],x+.128*cos(j*2.51),.143+.017*j,j===4?0:.063*sin(j*2.51),.099,.095,.085,8)
  }break
  case 3:case 11:for(let i=0;i<(finished?2:1);i++){
   const x=(i-.5)*.712
   b.box(brown,x,.294,0,.654,.592,.09)
   b.box(code===3?milk:0x83dffa,x,.296,.047,.583,.514,.024)
   b.ball(other,x-.14,.416,.067,.084,.084,.012,9)
   if(code===3)b.box(warm,x,.173,.086,.329,.175,.052)
   b.ball(code===3?stem:milk,x+.063,.256,.08,.167,.068,.032,8)
   if(i)b.ball(milk,x+.14,.325,.082,.091,.083,.029,8)
  }break
  case 4:b.box(ink,0,.061,0,1.29,.139,.143);spoked(b,-.282,.394,0,warm);if(finished)spoked(b,.29,.381,0,other);break
  case 5:for(let i=0;i<(finished?6:3);i++){
   const x=(i-2.5)*.162,h=.38+.18*cos(i*3.743)
   b.box([navy,other,warm][i%3],x,h/2,0,.157,h,.318)
   b.box(milk,x,h-.124,.163,.092,.052,.023)
  }break
  case 6:case 7:{
   b.cyl(brown,-.603,.422,0,.031,.043,.864,10)
   b.ball(yellow,-.603,.881,0,.067)
   for(let i=0;i<(finished?7:3);i++){
    const x=-.528+.152*i,y=.548+.026*sin(i*.933)
    b.box(code===7?warm:[0xff8246,other,berry,0x8170ac,warm,navy,0x48bdc6][i],x,y,0,.159,.413,.047)
    if(code===7)b.box(other,x,y-.143+.052*cos(.791*i),.029,.159,.068,.023)
   }
   if(code===7)b.ball(milk,-.116,.598,.029,.103,.103,.035,12)
   break
  }
  case 8:for(let i=0;i<n;i++)envelope(b,(i-1)*.419,0,0,i%2?other:warm);break
  case 9:b.box(milk,0,.316,0,1.439,.633,.113);b.box(navy,0,.303,.067,1.17,.48,.017)
   for(let i of [-1,1])b.box(warm,i*.603,.305,.089,.226,.618,.111)
   b.box(honey,0,.599,.133,1.439,.086,.185)
   if(finished)house(b,.223,.057,.144,other)
   b.ball(yellow,-.218,.375,.084,.117,.117,.077,13);break
  default:for(let i=0;i<n;i++)plant(b,(i-1)*.478,.48+.109*sin(i*4),0,[berry,warm,other][i])
 }
}
function sign(root,text,x,y,z,width,height,color=ink,back=milk){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=Math.round(1024*height/width)
 const g=cv.getContext('2d'),hex=n=>'#'+n.toString(16).padStart(6,'0')
 g.fillStyle=hex(back);g.fillRect(0,0,cv.width,cv.height)
 g.fillStyle=hex(color);g.textAlign='center';g.textBaseline='middle'
 g.font='800 '+Math.floor(cv.height*.668)+'px "Yu Gothic UI","Meiryo",sans-serif'
 g.fillText(text,512,cv.height*.507,cv.width*.93)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex,toneMapped:false}))
 m.position.set(x,y,z);m.userData.privateInk=true;root.add(m);return m
}
function mesh(b,parent,name,light=false){const m=b.mesh(light?lamp:soft,name);parent.add(m);return m}
function drop(g){
 g.traverse(m=>{if(!m.isMesh)return;m.geometry.dispose();if(m.userData.privateInk){m.material?.map?.dispose();m.material?.dispose()}})
 g.removeFromParent()
}
// The stairs and job addresses all use open storefronts set into the two
// recessed bays on the existing avenue. No decorative part occupies a route.
export function facades(parent,info){
 const nodes=new T.Group();parent.add(nodes);nodes.name='街の窓口 '+info.title
 const color=parseInt(info.accent.slice(1),16)
 const shutters=[],drops=[],lanterns=[],labels=[null,null],houses=[],props=[],roofs=[]
 let prior=0,wanted=0,departed=0,oldMemo='',oldCard='',oldMarks=-1,accent=0
 for(const s of [-1,1]){
  const root=new T.Group(),b=new Yard(),l=new Yard()
  root.position.set(s*6.114,-.00045,19.70);root.rotation.y=-s*PI/2
  houses.push(root);nodes.add(root);roofs.push(weatherHouse(root,info,s))
  b.box(ink,0,.108,0,3.519,.216,1.386)
  b.box(milk,0,1.267,-.477,3.439,2.54,.338)
  b.box(ink,0,.592,.082,3.342,.657,.948)
  b.box(brown,0,.883,.282,3.493,.119,.934)
  b.box(pool,0,.523,.544,3.22,.572,.054)
  for(let x=-1;x<=1;x++){
   b.box(x%2?milk:0xffffc0,x*1.084,.536,.581,.97,.37,.057)
   b.ball(honey,x*1.084,.532,.622,.075,.074,.04,9)
   const pos=x*.976
   b.box(ink,pos,1.746,-.283,.94,1.481,.092)
   b.box(x===1?navy:0x285576,pos,1.746,-.229,.865,1.33,.052)
   for(let k=0;k<7;k++)l.ball(x===1?0xffce6e:milk,pos+.316*sin(4*k),1.69+.52*cos(2.576*k),-.191,.012+.006*(k%2),.017,.013,7)
   l.ball(honey,pos+.143,2.119,-.19,.097,.097,.024,12)
   for(let side of [-1,1])b.box(brown,pos+side*.437,1.738,-.176,.052,1.445,.118)
   b.box(brown,pos,1.787,-.172,.856,.048,.114)
   if(s>0)continue
   const panel=new Yard()
   panel.box(info.t===23?0x0d4c62:0xffebc9,0,0,0,.81,1.294,.054)
   for(let i=0;i<8;i++)panel.box(info.t===23?(i%2?0x176477:0x18576a):i%2?0xf7d896:0xfff0cb,0,-.551+i*.154,.031,.782,.139,.047)
   if(info.t===23)panel.box(0xfdb761,0,-.598,.066,.803,.018,.018)
   const m=mesh(panel,root,'朝のすだれ '+x,true);m.position.set(pos,1.787,-.094)
   shutters.push(m)
   const ch=new Yard()
   ch.rod(honey,[0,0,0],[0,-.814,0],.009,6);bell(ch,0,-.802,0,color)
   const bellMesh=mesh(ch,root,'窓の合図');bellMesh.position.set(pos+.355,2.456,.075);drops.push(bellMesh)
  }
  for(let side of [-1,1]){
   b.box(ink,1.649*side,1.434,-.056,.103,2.841,1.027)
   b.box(brown,1.649*side,2.621,.332,.196,.124,1.502)
   b.rod(ink,[1.654*side,2.42,.485],[1.654*side,2.064,.485],.014)
   b.cyl(ink,1.654*side,2.19,.485,.163,.152,.093,8)
   b.cyl(ink,1.654*side,1.746,.485,.157,.135,.067,8)
   const lantern=new Yard()
   lantern.ball(side>0?yellow:0xff9141,0,0,0,.193,.261,.183,12)
   const glass=mesh(lantern,root,'軒の灯',true);glass.position.set(1.654*side,1.971,.485);lanterns.push(glass)
  }
  b.box(ink,0,2.566,-.067,3.94,.257,1.571)
  for(let j=-4;j<=4;j++)b.box(j%2===0?milk:color,j*.44,2.737,.031,.441,.113,1.832,0,0,.135)
  b.box(ink,0,2.404,.807,3.142,.379,.084)
  b.box(honey,0,2.206,.814,3.204,.04,.091)
  const n=houses.length-1
  mesh(b,root,'駅前通り・小さな店');mesh(l,root,'夜の切れ端',true)
  props.push(new T.Group());root.add(props[n]);props[n].position.set(0,.943,.382)
  if(!n){
   const counter=new Yard(),local=info.kind??10
   if(local===4){
    for(let j=-1;j<=1;j++)plant(counter,.668*j,.417+.041*j,0,[color,berry,honey][j+1],.881)
   }else{
    const code=[2,60,12,19,26,30,74,43,48,58,55][local]
    const parcel=tool(code,color);parcel.scale.setScalar(.883);props[0].add(parcel)
    for(let s of [-1,1])plant(counter,1.029*s,.451+.089*s,0,s<0?color:honey,.806)
   }
   mesh(counter,props[0],'朝の鉢')
  }
 }
 let reward=null
 function update({stage,left,right,theme,tint,complete,count,exhibit=-1,coloring=color}){
  if(stage!==prior){prior=stage;departed=0}
  for(const [i,text]of [left,right].entries()){
   const ct=labels[i];if(ct?.name===text)continue
   if(ct)drop(ct)
   const m=sign(houses[i],text,0,2.417,.853,3.064,.321,milk,ink);m.name=text;labels[i]=m
  }
  const name=[theme,tint,complete,exhibit,coloring].join('/')
  if(oldCard!==name){
   oldCard=name
   for(const g of props[1].children.slice())drop(g)
   if(exhibit>=0){
    const article=tool(exhibit,coloring);props[1].add(article)
   }else{
    const p=new Yard();craft(p,theme,tint,complete)
    mesh(p,props[1],'通りのみんなで作ったもの')
   }
   const leftPot=new Yard();for(let s of [-1,1])plant(leftPot,1.134*s,.507,.028,s===1?honey:color)
   mesh(leftPot,props[1],'両端の小鉢')
  }
  if(count!==oldMarks){
   oldMarks=count
   roofs[0].root.visible=!count
   if(reward)drop(reward)
   reward=null
   if(count){
    const k=new Yard(),l=Math.min(12,count)
    for(let i=0;i<l;i++)k.in(-1.25+(i%6)*.485,2.895+Math.floor(i/6)*.388,-.032,0,()=>{k.box(ink,0,-.034,0,.045,.21,.046);envelope(k,0,.053,0,color)})
    reward=mesh(k,houses[0],'返った便り',true)
   }
  }
 }
 function tick(t,dt,reduced){
  for(const [i,a]of roofs.entries())if(a.root.visible)a.tick(t+i*.51,reduced)
  const goals=prior==='hurt'?[.044,.044,.044]:prior==='complete'?[.132,.978,.345]:prior==='passed'?[.149,.948,.396]:prior==='agree'?[.206,.913,.533]:info.t===23?[.83,.98,.846]:[.12,.043,.082]
  for(let i=0;i<3;i++){
   const m=shutters[i],v=m.userData.current??(info.t===23&&prior==='ask'&&!reduced?.061:goals[i])
   const u=m.userData.current=v+(goals[i]-v)*(reduced?1:1-Math.exp(-dt*3.66))
   m.scale.y=u;m.position.y=2.434-.647*u
   drops[i].visible=['passed','complete'].includes(prior)
   drops[i].rotation.z=reduced?0:.041*sin(2.6*t+i)+.228*Math.exp(-departed*1.8)*sin(14*t)
  }
  departed+=dt
 }
 return {update,tick,dispose:()=>drop(nodes),shutters,labels,roofs,props,nodes}
}

