// Small, reusable elements for the three public activities. These are live
// objects in the scene, separate from the exportable, anonymous town models.
import * as T from 'three'
import {group,place,box,plate,ball,cyl,curve,rim,sin,cos,pi,tau} from './structures.mjs'
import {pack} from './world.mjs'
import {RAIL,MARKET,HALL,beatMs,conductor} from './ensemble.mjs'
const deep=0x123851,cream=0xfff9e8,ochre=0xf6b824,teal=0x00877f,apricot=0xe7523a
const notes=[0xf65549,0xf19f16,0x04bba9,0x4471e1,0x9f5bdd],petals=[0xe82c69,0xffac17,0x2d9fdf]
export const order=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0
const ring=(g,c,x,y,z,r,w)=>rim(g,c,x,y,z,r,w,true,28)
function lozenge(g,c,x,y,z,r){
 const s=place(g,group(),x,y,z)
 plate(s,c,[[0,r],[r*.84,0],[0,-r],[-r*.84,0]],0,.044)
 return s
}
function blossom(g,kind,size,z){
 let w=place(g,group(),0,0,z)
 w.scale.setScalar(size)
 const count=[6,10,4][kind]
 for(let j=0;j<count;j++){
 let a=(j+.5)*tau/count,q=place(w,group(),0,0,0,0,a)
 const m=ball(q,petals[kind],0,.56,0,kind===1?.171:.307,.41,.148,10)
 m.rotation.z=kind===1?.18:0
 }
 ball(w,deep,0,0,.13,.42,.42,.093,13)
 ball(w,cream,0,0,.187,.29,.29,.108,13)
}
function note(g,c,x,y,z,s){
 let p=place(g,group(),x,y,z,0,-.09);p.scale.setScalar(s)
 ball(p,c,-.11,-.19,0,.17,.123,.075,12).rotation.z=.32
 box(p,c,.02,.024,0,.075,.477,.081)
 plate(p,c,[[-.016,.25],[.242,.183],[.264,.06],[-.016,.144]],-.045,.09)
}
function ticket(g,kind){
 // A notched ticket. The hole and the two silhouettes identify the routes
 // even when the scene is seen without colour.
 const pts=[[-.76,.46],[.76,.46],[.76,.15],[.64,.078],[.64,-.078],[.76,-.15],[.76,-.46],[-.76,-.46],[-.76,-.15],[-.64,-.078],[-.64,.078],[-.76,.15]]
 const c=kind===MARKET?teal:apricot
 plate(g,deep,pts,-.102,.13,.026)
 plate(g,cream,pts,.046,.044).scale.set(.915,.875,1)
 for(let j=-2;j<=2;j++)box(g,deep,.277,.138*j,.106,.031,.075,.038)
 box(g,c,.454,0,.11,.15,.53,.06)
 const icon=place(g,group(),-.157,0,.119)
 if(kind===MARKET)blossom(icon,0,.34,.005)
 else note(icon,0x7046ae,0,0,.007,1.14)
}
function beatShape(g,k){
 const c=k<0?0x6c8998:notes[k]
 cyl(g,deep,0,0,0,.544,.544,.174,26,0,0,pi/2)
 ring(g,cream,0,0,.096,.459,.034)
 if(k===-1){box(g,0x9cbabd,0,0,.118,.33,.075,.052);return}
 if(k===0){
 for(let i=-1;i<=1;i++)box(g,c,.175*i,-i*.035,.13,.107,.52-i*.09,.065,0,-.16)
 }else if(k===1){ring(g,c,0,0,.136,.227,.083);ball(g,c,0,0,.14,.09,.09,.08,8)}
 else if(k===2){for(let i=0;i<3;i++)box(g,c,(i-1)*.19,.012,.13,.158,.488,.042);for(let k of [-1,1])box(g,deep,k*.09,.128,.19,.075,.25,.03)}
 else if(k===3){plate(g,c,[[-.27,.26],[.29,.26],[-.02,-.31]],.1,.05);box(g,cream,0,.088,.16,.052,.266,.023)}
 else lozenge(g,c,0,0,.11,.35)
}
function makeSign(type,k){
 let g=group()
 if(type==='ticket')ticket(g,k)
 if(type==='blossom'){
 ball(g,deep,0,0,-.072,.849,.849,.086,20)
 ring(g,cream,0,0,.021,.762,.041)
 blossom(g,k,.68,.09)
 for(let i of [-1,1]){
 let a=place(g,group(),i*.182,-.718,-.114,0,i*.147)
 plate(a,i===1?petals[k]:ochre,[[-.172,.07],[.172,.07],[.172,-.64],[0,-.44],[-.172,-.64]],0,.064)
 }
 ring(g,ochre,0,.873,.023,.141,.037)
 }
 if(type==='score')beatShape(g,k)
 if(type==='cursor'){
 ring(g,deep,0,0,0,.654,.088);ring(g,0xffce31,0,0,.05,.654,.060)
 lozenge(g,ochre,0,-.73,.08,.147)
 }
 if(type==='ring'){
 const c=k===1?0xffb621:k===2?0xd75e96:0x009b9e
 cyl(g,deep,0,.04,0,.815,.794,.082,36)
 cyl(g,cream,0,.087,0,.777,.777,.033,36)
 cyl(g,k===1?0xffedb3:0xd2fbfa,0,.11,0,.676,.676,.027,36)
 rim(g,c,0,.12,0,.718,.042,false,36)
 for(let i of [-1,1]){const m=box(g,deep,.741*i,.131,0,.078,.036,.078);m.rotation.y=pi/4}
 }
 if(type==='visitor'){
 const c=k===1?0xffbd2a:0x0bbebc
 lozenge(g,deep,0,0,-.04,.409);lozenge(g,cream,0,0,.014,.324);lozenge(g,c,0,0,.068,.232)
 if(k===1)ball(g,deep,0,0,.147,.078,.078,.034,12)
 else for(let sign of [-1,1])box(g,deep,.039*sign,0,.132,.034,.143,.06)
 }
 if(type==='playing'){
 ball(g,deep,0,0,0,.36,.36,.095,14);ring(g,cream,0,0,.053,.327,.029)
 note(g,ochre,-.016,.02,.139,.89)
 }
 if(type==='puzzle'){
 lozenge(g,deep,0,0,-.04,.484);lozenge(g,cream,0,0,.013,.372);lozenge(g,0x008e89,0,0,.061,.293)
 for(let j=0;j<=k%4;j++)box(g,cream,(j-k%4*.5)*.078,0,.139,.044,.164,.046)
 }
 if(type==='token'){
 for(let i=0;i<4;i++){
 const a=i*pi/2,p=place(g,group(),1.46*sin(a),.046,1.46*cos(a),a)
 box(p,deep,0,0,0,.43,.091,.22)
 box(p,ochre,0,.061,0,.36,.075,.16)
 }
 rim(g,deep,0,.08,0,1.45,.067,false,36)
 rim(g,ochre,0,.16,0,1.45,.046,false,36)
 }
 if(type==='brace'){
 // Deck rails, one suspended lantern for each person on board.
 for(let i of [-1,1]){
 cyl(g,deep,6.19*i,1.376,0,.064,.111,2.74,10)
 ball(g,ochre,6.19*i,2.822,0,.17,.174,.17,10)
 cyl(g,deep,6.19*i,.11,0,.25,.423,.29,12)
 }
 curve(g,deep,[[-6.19,2.64,0],[0,2.21,0],[6.19,2.64,0]],.071)
 curve(g,ochre,[[-6.19,2.7,.064],[0,2.27,.064],[6.19,2.7,.064]],.034)
 }
 if(type==='thread'){cyl(g,deep,0,.502,0,.028,.028,1.004,8)}
 if(type==='hook'){
 curve(g,deep,[[6.81,.60,.01],[7.1,.39,.2],[7.45,.05,.31]],.071,12)
 }
 if(type==='roster'){
 cyl(g,deep,0,0,0,.72,.72,.102,36,0,0,pi/2)
 ring(g,k?0xffb821:0x13c7b6,0,0,.06,.635,.056)
 cyl(g,cream,0,0,.065,.58,.58,.07,36,0,0,pi/2)
 if(k){lozenge(g,deep,0,-.62,.12,.231);lozenge(g,ochre,0,-.62,.17,.166)}
 return g
 }
 if(type==='staff'){
 const pts=[]
 for(let i=0;i<=16;i++){
 const x=(i-8)*.847
 pts.push([x,.013*x*x,.031*x*x])
 }
 curve(g,deep,pts,.079,32);curve(g,ochre,pts.map(([x,y,z])=>[x,y+.026,z+.06]),.034,32)
 for(let s of [-1,1]){
 ball(g,deep,s*6.82,.599,1.442,.207,.207,.207,10)
 ball(g,ochre,s*6.82,.599,1.55,.166,.166,.166,10)
 }
 }
 return g
}
export function makers(){
 const library=new Map()
 const mat=new T.MeshBasicMaterial({vertexColors:true})
 return (kind,k=0)=>{
 const id=kind+'-'+k
 if(!library.has(id)){
 const model=pack({id,category:'旅の合図',name:kind,make:()=>makeSign(kind,k)})
 model.material=mat
 library.set(id,model)
 }
 return library.get(id).clone()
 }
}
export function signals3D(parent,piece,lib){
 const root=group();root.name='みんなの合図';parent.add(root)
 const beats=[]
 const add=(type,k,x,y,z,s=1,a=0)=>{let m=piece(type,k);place(root,m,x,y,z,a);m.scale.setScalar(s);return m}
 const thread=(x,y,z,h)=>{let m=add('thread',0,x,y,z);m.scale.y=Math.max(h,.04)}
 // Include each active route / flower shape before repeating one. At the cap
 // a popular colour cannot hide the presence of every other kind.
 function sample(people,key){
 const byKind=new Map()
 for(const p of people){
 const k=key(p)
 if(!byKind.has(k))byKind.set(k,[])
 byKind.get(k).push(p)
 }
 const out=[]
 for(let i=0;out.length<Math.min(8,people.length);i++){
 for(const part of byKind.values())if(part[i]&&out.length<8)out.push(part[i])
 }
 return out
 }
 function station(people){
 const all=sample(people.filter(p=>p.part?.trip).sort((a,b)=>a.part.to-b.part.to||Number(conductor(b))-Number(conductor(a))||order(a,b)),p=>p.part.to)
 const n=Math.min(8,all.length)
 if(!n)return 0
 add('brace',0,0,11.7,17)
 const step=Math.min(2.56,11.7/n)
 for(let j=0;j<n;j++){
 const p=all[j],x=step*(j-(n-1)*.5),y=13.88+.43*(x/6.2)**2
 const s=Math.min(1.47,step*.587)
 thread(x,y-.65,17,.73)
 const m=add('ticket',p.part.to,x,y-.81,17.12,s)
 m.rotation.z=(j%2?1:-1)*.064
 if(conductor(p))add('visitor',1,x,y+.12,17.19,.61)
 }
 return n
 }
 function gate(people){
 const all=sample(people.filter(p=>p.part?.flower!=null).sort((a,b)=>a.part.flower-b.part.flower||order(a,b)),p=>p.part.flower)
 const n=Math.min(8,all.length)
 for(let j=0;j<n;j++){
 const a=(j-(n-1)*.5)*Math.min(.83,2.46/Math.max(n-1,1))
 const x=2.69*sin(a),y=3.42+1.87*cos(a),height=3.27+Math.sqrt(3.87**2-x*x)-y
 const s=Math.min(1.11,4.08/n)
 add('blossom',all[j].part.flower,x,y,27.02,s,.077)
 thread(x,y+.81*s,27,height-.81*s)
 }
 return n
 }
 function concert(people,quiet,myId){
 const all=people.filter(p=>!!p.part?.score).sort(order)
 if(!all.length||quiet)return 0
 const n=Math.min(4,all.length)
 const s=n<3?1:n===3?.79:.619
 for(let j=0;j<n;j++){
 const h=(n<3?5.44:n===3?5.06:4.61)+j*1.58*s
 add('staff',0,0,h,-1.44)
 // Place the musician's chosen figure at the end of the matching staff.
 // Portraits have no browser names or account data baked into their meshes.
 const person=all[j],face=lib['r_'+String(person.avatar+1).padStart(2,'0')].clone()
 add('hook',0,0,h,0)
 const frame=add('roster',Number(person.id===myId),7.45,h+.045,.31,1.014*s,-.326)
 const box=face.geometry.boundingBox,size=1.04/Math.max(box.max.y-box.min.y,box.max.x-box.min.x)
 face.scale.setScalar(size)
 face.position.set(-.5*(box.max.x+box.min.x)*size,-.5*(box.max.y+box.min.y)*size,.139+.75*(box.max.z-box.min.z)*size)
 frame.add(face)
 for(let b=0;b<8;b++){
 const x=(b-3.5)*1.606,y=h+.013*x*x,z=-1.44+.031*x*x
 const tone=Number(all[j].part.score[b])-1
 add('score',tone,x,y,z+.14,1.21*s,-.046*x)
 const ring=add('cursor',0,x,y,z+.19,1.17*s,-.046*x)
 beats.push({beat:b,ring})
 }
 }
 return n
 }
 function refresh(id,people,quiet,focus,myId){
 root.clear();beats.length=0
 if(id===RAIL)return station(people)
 if(id===MARKET)return gate(people)
 if(id===HALL)return concert(people,quiet,myId)
 if(focus){add('token',0,...focus);return 1}
 return 0
 }
 function update(){
 if(!beats.length)return -1
 const b=Math.floor(Date.now()/beatMs)%8
 for(const entry of beats)entry.ring.visible=entry.beat===b
 return b
 }
 return {refresh,update}
}
