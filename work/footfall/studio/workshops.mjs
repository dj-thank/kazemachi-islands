import {C,ball,rim,box,rod,cyl,plate,curve,place,group,tau,sin,cos,pi} from './structures.mjs'
import {sculptures,colors} from './monuments.mjs'
import {lineModels} from './transit.mjs'
const {ink,nav,white,ice,lilac,red,blue,teal,gold,mint,coral,green,pink,plum,orange,lemon}=C
export const works=[...sculptures,...lineModels]
const def=(id,name,fn,category='街の仕掛け')=>works.push({id,name,category,make:()=>{const g=group();fn(g);return g}})
def('h_stairs','空へ続く階段',g=>{
 // Six half-metre treads. The lower end is the -Z end.
 for(let j=0;j<6;j++){
 let y=.2*j-.5,z=(j-2.5)*.5
 box(g,white,0,y-.141,z,3.53,.293,.53)
 box(g,teal,0,y-.03,z-.27,3.51,.068,.067)
 }
 for(let i of [-1,1]){
 let x=1.66*i
 for(let j of [-1.5,0,1.5])box(g,nav,x,.4*j+.41,j,.096,1.25,.106)
 for(let h of [-.28,.96])rod(g,h>0?gold:ice,[x,h-.6,-1.5],[x,h+.6,1.5],h>0?.074:.15)
 }
})
def('h_plinth','海路の台座',g=>{
 cyl(g,nav,0,-.042,0,1.393,1.346,.129,18)
 for(let [r,y,c] of [[1.4,.1,nav],[1.31,.26,white],[1.18,.42,ice],[.93,.54,teal]])cyl(g,c,0,y,0,r,r,.19,18)
 rim(g,gold,0,.47,0,1.21,.051,false,20)
})
def('h_burst','旅の灯',g=>{
 let pts=[]
 for(let i=0;i<10;i++){let r=i%2?.38:.89;pts.push([r*sin(i*pi/5),r*cos(i*pi/5)])}
 plate(g,gold,pts,-.16,.32);ball(g,lemon,0,0,.17,.31,.31,.19,9)
 rim(g,gold,0,0,0,1.1,.061,true,18)
})
def('h_win','祝祭の星の輪',g=>{
 for(let i=0;i<48;i++){
 let a=tau*i/48,n=place(g,group(),14.34*sin(a),2.23*sin(a*3),14.34*cos(a),a)
 if(i%4===0){
 let pts=[]
 for(let j=0;j<10;j++){let r=j%2?.47:1.21;pts.push([r*sin(j*pi/5),r*cos(j*pi/5)])}
 plate(n,i%8?gold:lemon,pts,-.16,.32)
 }else box(n,[skyBlue,coral,mint][i%3],0,0,0,.33,.84,.22,.4,a*3)
 }
})
const skyBlue=0x40c7ff
const discs=['風見の矢印','曲がり線路','ペアの花札','星のしるし','水晶スイッチ','音の糸','果物の皿','港の舵','物語の紙','水位計']
export const controlKey=(f,i)=>'h_token'+f+i
for(let f=0;f<10;f++)for(let i=0;i<4;i++){
 const c=[red,orange,teal,plum][i],b=[pink,gold,mint,lilac][i]
 def(controlKey(f,i),discs[f]+' '+('ABCD'[i]),g=>{
 const medallion=()=>{cyl(g,c,0,0,0,1.31,1.31,.33,20,0,0,pi/2);rim(g,white,0,0,.18,1.17,.061,true,24)}
 if(f===0){
 medallion()
 plate(g,white,[[-.26,-.86],[.26,-.86],[.26,.04],[.7,.04],[0,.87],[-.7,.04],[-.26,.04]],.19,.15)
 }else if(f===1){
 box(g,nav,0,0,0,2.5,2.5,.54)
 for(let r of [1.01,1.57])rim(g,white,1.23,-1.22,.29,r,.124,true,12,pi/2,pi/2)
 for(let j=0;j<5;j++){let m=place(g,group(),1.21,-1.21,.25,0,pi/2+(j+.5)*pi/10);box(m,b,1.27,0,0,.98,.16,.1)}
 }else if(f===2){
 box(g,cream,0,0,0,1.96,2.67,.29)
 for(let j of [-1,1])box(g,c,0,j*1.17,.16,1.72,.15,.1)
 for(let j=0;j<5;j++){let m=place(g,group(),0,0,.25,0,j*tau/5);ball(m,c,0,.49,0,.286,.41,.171,9)}
 ball(g,gold,0,0,.44,.33,.33,.17,10)
 }else if(f===3){
 const k=place(g,group(),0,0,0,0,i*.33)
 for(let j=0;j<4;j++){
 let n=place(k,group(),0,0,0,0,pi*j/2)
 plate(n,c,[[-.47,0],[.47,0],[0,1.63]],-.21,.42)
 }
 ball(g,lemon,0,0,.34,.48,.48,.37,10)
 }else if(f===4){
 cyl(g,c,0,0,0,.81,.73,1.57,6);cyl(g,b,0,1.11,0,.04,.81,.69,6);cyl(g,c,0,-1.01,0,.72,.14,.54,6)
 rim(g,gold,0,0,0,1.25,.08,false,20).rotation.x=.67
 }else if(f===5){
 ball(g,c,-.4,-.61,0,.74,.57,.66,12)
 rod(g,c,[.22,-.6,0],[.22,1.43,0],.16)
 plate(g,b,[[.23,1.45],[1.23,.93],[1.13,.17],[.22,.62]],-.17,.34)
 }else if(f===6){
 for(let j of [-1,1])ball(g,c,j*.34,-.21,0,.83,.96,.87,10)
 rod(g,nav,[0,.3,0],[.28,1.21,0],.092)
 ball(g,green,-.41,1.03,0,.66,.28,.42,10).rotation.z=-.53
 }else if(f===7){
 rim(g,c,0,0,0,.94,.21,true,22)
 for(let j=0;j<8;j++){let t=j*tau/8;rod(g,c,[0,0,0],[1.36*sin(t),1.36*cos(t),0],.11)}
 ball(g,gold,0,0,0,.46,.46,.38,12)
 plate(g,white,[[-.21,.25],[0,.96],[.21,.25]],.25,.08)
 }else if(f===8){
 box(g,c,0,0,0,2.21,2.85,.38)
 box(g,cream,0,0,.23,1.78,2.63,.19)
 for(let j=0;j<4;j++)box(g,j?nav:c,0,.78-j*.51,.36,j===3?.81:1.44,.18,.04)
 }else{
 cyl(g,skyBlue,0,0,0,.91,.91,2.48,16)
 rim(g,c,0,1.21,0,.91,.148,false,20)
 for(let j=0;j<4;j++)box(g,white,0,j*.56-.89,.93,.45,.082,.076)
 }
 })
}
const cream=0xfff0be
for(let i=0;i<5;i++){
 const colors4=colors[i]
 def('h_wisp'+i,['空を巡る紙吹雪','東の空の朝焼け','星屑の天の川','沖の白い航跡','森を渡る木の葉'][i],g=>{
 let k=5239+i
 const r=()=>{k=(1664525*k+1013904223)>>>0;return k/4294967296}
 for(let j=0;j<174;j++){
 let a=r()*tau,R=28+17*r(),x=R*sin(a),z=R*cos(a),y=16*sin(a*2.1)+r()*5,c=colors4[j%4],q=place(g,group(),x,y,z,a,j*.82)
 if(i===2&&j%6===0){
 for(let n=0;n<2;n++)box(q,lemon,0,0,0,.22,1.11,.19,0,n*pi/2)
 }else if(i===4&&j%3===0)plate(q,c,[[0,-.7],[-.32,.02],[0,.61],[.32,0]],-.046,.092)
 else box(q,c,0,0,0,.11+r()*.22,.2+r()*.51,.12)
 }
 if(i===3||i===1)for(let j=0;j<5;j++){
 let c=colors4[j%4],a=-1.91+j*.17,y=4+j*.46
 let q=place(g,group(),0,y,-7,.67,.12)
 rim(q,c,0,0,0,42+j*.34,j%2?.051:.11,false,34,3.04,a)
 }
 },'空と航路')
}



// The four outer regions have their own paths under the islands.
// These are viewed from above, from the bridges and from the lower observation point.
const orbit=(g,n,r,fn)=>{
 for(let i=0;i<n;i++){
 const a=tau*i/n
 fn(place(g,group(),r*sin(a),0,r*cos(a),a),i,a)
 }
}
def('h_aura1','日の出の光輪',g=>{
 for(let [r,c,w] of [[17,gold,.19],[20,orange,.31],[30,pink,.28],[31.1,white,.25],[36,coral,.15]])rim(g,c,0,0,0,r,w,false,96)
 orbit(g,44,24.6,(p,i,a)=>{
 const h=5.23+1.6*sin(4*a)
 box(p,[pink,roseColor,gold,orange][i%4],0,0,0,i%2?.51:1.54,.27,h,.13)
 box(p,white,0,.16,0,.11,.12,h*.89,.13)
 if(i%2===0)ball(p,gold,0,.06,9+sin(4*a),.51,.38,.51,9)
 })
 orbit(g,10,33,(p,i)=>{
 const n=place(p,group(),0,0,.12,0,-.09,.91)
 plate(n,i%2?white:cream,[[-2.65,-1.66],[2.65,-1.66],[2.65,1.66],[-2.65,1.66]],-.13,.26)
 for(let s of [-1,1])rod(n,coral,[0,-.67,.21],[s*2.57,1.56,.21],.107)
 })
},'空と航路')
const roseColor=0xff8c82
def('h_aura2','星雲の航海図',g=>{
 for(let [r,c,w] of [[14,lemon,.16],[21,lilac,.24],[21.88,white,.12],[32,lilac,.26],[38,gold,.14]])rim(g,c,0,0,0,r,w,false,100)
 const points=[]
 for(let i=0;i<36;i++){
 const a=tau*i/36,r=26.91+3.44*sin(i*1.48),h=1.3*sin(i*1.62)
 points.push([r*sin(a),h,r*cos(a)])
 }
 for(let [j,v] of points.entries()){
 rod(g,j%2?ice:mint,v,points[(j+1)%points.length],.135)
 ball(g,j%2?gold:lemon,...v,j%4?.68:1.18,.62,j%4?.68:1.18,9)
 }
 orbit(g,12,35,(p,i)=>{
 const u=place(p,group(),0,1.32*sin(i),0,0,i*.11,.96)
 let pts=Array.from({length:10},(_,j)=>{let t=j*pi/5,r=j%2?.96:2.22;return [r*sin(t),r*cos(t)]})
 plate(u,i%3?gold:white,pts,-.24,.48)
 })
 orbit(g,72,19,(p,i)=>box(p,i%6?ice:gold,0,.26,0,.19,.2,i%6?1.02:2.76))
},'空と航路')
def('h_aura3','潮の道と魚群',g=>{
 for(let j=0;j<5;j++){
 let pts=[]
 for(let i=0;i<=108;i++){let a=tau*i/108,r=16+j*4.63+1.91*sin(5*a+.56*j);pts.push([r*sin(a),.57*sin(3*a+j),r*cos(a)])}
 curve(g,[blue,teal,mint,skyBlue,blue][j],pts,j%2?.57:.23,156)
 }
 orbit(g,23,26.41,(k,j,a)=>{
 const q=place(k,group(),0,.65,5.27*sin(3*a),.16,0,1.03)
 const c=[orange,lemon,coral,white][j%4]
 const p=plate(q,c,[[-2.34,-1.09],[-1.24,-.32],[.22,-1.05],[1.68,-.67],[2.37,.02],[1.46,.73],[.19,.97],[-1.24,.21],[-2.26,1.06]],-.23,.48)
 ball(q,nav,1.28,.13,.29,.244,.244,.244,7)
 rod(q,white,[-.1,-.78,.29],[-.1,.78,.29],.154)
 })
},'空と航路')
def('h_aura4','蔦を渡る花冠',g=>{
 for(let [r,w,c] of [[15,.27,gold],[20,.48,green],[30,.31,teal],[36,.18,green]])rim(g,c,0,.2,0,r,w,false,84)
 orbit(g,48,24.2,(p,i,a)=>{
 let m=place(p,group(),0,.14,2.31*sin(5*a),0,-.58*(i%2?1:-1),1.08)
 const c=[mint,green,teal,green][i%4]
 plate(m,c,[[0,-3.45],[-1.26,-.36],[-.97,2.06],[0,3.83],[.98,2.16],[1.26,-.27]],-.19,.38)
 box(m,white,0,.12,.23,.13,5.64,.11)
 })
 orbit(g,14,33,(p,j)=>{
 let h=place(p,group(),0,.2,sin(j*2.43),.08,.19,1.14)
 for(let i=0;i<5;i++){
 let m=place(h,group(),0,0,0,0,tau*i/5)
 ball(m,j%3===0?coral:j%3===1?white:lemon,0,1.44,0,.99,1.5,.51,7)
 }
 ball(h,orange,0,0,.41,.88,.88,.51,8)
 })
},'空と航路')

