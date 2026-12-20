// KAZEMACHI • 004–050. All geometry is made here, in metres, with +Z towards the visitor.
// The atlas displays the entire sculpture. In town we separate only its working parts.
import {C,group,box,ball,cyl,rim,place,plate,rod,curve,pi,tau,sin,cos} from './structures.mjs'
import {stories,newTerrain,codex} from './chapters.mjs'
const {ink,nav,white,pearl,ice,lilac,red,coral,orange,gold,lemon,blue,teal,mint,green,pink,plum}=C
const bark=0x874338, pine=0x08766a, rose=0xff8799, grape=0x5843c4,sky=0x4ad9f9,cream=0xffefbf
export const colors=[[orange,gold,coral,teal],[pink,coral,orange,blue],[grape,blue,sky,gold],[teal,blue,coral,gold],[pine,green,teal,gold]]
const sides=[-1,1]
const child=(g,...a)=>place(g,group(),...a)
function wheel(g,n,fn,offset=0){for(let i=0;i<n;i++)fn(child(g,0,0,0,0,offset+i*tau/n),i)}
function round(g,n,r,y,fn,offset=0){for(let i=0;i<n;i++){let a=offset+i*tau/n;fn(child(g,r*sin(a),y,r*cos(a),a),i,a)}}
function star(g,c,x,y,z,r,n=5){let p=Array.from({length:2*n},(_,i)=>{let a=i*pi/n,s=i%2?r*.45:r;return [x+s*sin(a),y+s*cos(a)]});return plate(g,c,p,z,r*.26)}
function disk(g,c,x,y,z,r,d=.3,n=32){return cyl(g,c,x,y,z,r,r,d,n,0,0,pi/2)}
function bead(g,c,x,y,z,r){return ball(g,c,x,y,z,r,r,r,10)}
function gem(g,c,x,y,z,r,h,angle=0){
 const k=child(g,x,y,z,0,angle)
 cyl(k,c,0,h*.4,0,r,r*.65,h*.8,6);cyl(k,c,0,h*.9,0,.015,r,h*.2,6)
 cyl(k,white,0,h*.14,0,r*.83,r*.8,h*.03,6)
 return k
}
function leaf(g,x,y,z,a,r,c=green,ry=0){
 const k=child(g,x,y,z,ry,a)
 plate(k,c,[[0,0],[-.23*r,.28*r],[-.27*r,.58*r],[0,r],[.26*r,.58*r],[.21*r,.27*r]],-r*.058,.116*r)
 rod(k,mint,[0,0,r*.07],[0,r*.84,r*.07],r*.022,.018,5)
 return k
}
function plume(g,x,y,z,a,r,c=white){
 const p=child(g,x,y,z,0,a);p.scale.setScalar(r)
 plate(p,c,[[0,0],[-.26,.3],[-.3,.48],[-.12,.5],[-.28,.58],[-.23,.74],[0,1],[.16,.85],[.26,.61],[.14,.52],[.26,.54],[.23,.28]],-.05,.1)
 rod(p,gold,[0,-.23,.06],[0,.87,.06],.025,.006)
}
function clock(g,x,y,z,r,c=red){
 const p=child(g,x,y,z)
 disk(p,nav,0,0,0,r,.6)
 disk(p,white,0,0,.33,r*.91,.15)
 rim(p,c,0,0,.43,r*.91,.065*r,true,32)
 wheel(p,12,(h,i)=>box(h,i%3?nav:c,0,.725*r,.46,r*(i%3?.045:.085),r*(i%3?.11:.19),.07))
 for(let [a,l] of [[-.94,.6],[.6,.42]]){
  const pivot=child(p);pivot.userData.joint={name:l>.5?'minute':'hour',i:0}
  rod(pivot,ink,[0,0,.56],[r*l*sin(a),r*l*cos(a),.56],.053*r,.035*r)
 }
 bead(p,c,0,0,.61,r*.09)
}
function crescent(g,x,y,z,r,c=gold,a=0){
 const p=child(g,x,y,z,0,a),pts=[]
 for(let j=0;j<=32;j++){let t=.97+4.343*j/32;pts.push([cos(t)*r,sin(t)*r])}
 for(let j=0;j<=26;j++){let t=4.82-3.357*j/26;pts.push([r*(.47+.831*cos(t)),r*.831*sin(t)])}
 plate(p,c,pts,-r*.09,.18*r)
}
function cog(g,x,y,z,r,c=gold,n=14){
 const p=child(g,x,y,z)
 rim(p,c,0,0,0,r*.81,r*.128,true,42)
 wheel(p,n,h=>box(h,c,0,r*.952,0,.215*r,.234*r,.2*r))
 wheel(p,6,h=>box(h,c,0,r*.43,0,r*.109,.79*r,r*.12))
 disk(p,nav,0,0,0,.26*r,.39*r,12);disk(p,white,0,0,.2*r,.15*r,.14*r,12)
}
function tower(g,x,z,r,h,A,B,roof=true){
 const p=child(g,x,0,z)
 cyl(p,white,0,h*.5,0,.68*r,r,h,20)
 for(let [q,s,c] of [[.08,1,nav],[.13,.99,A],[.76,.8,B],[.89,.79,nav],[.94,.83,white]])cyl(p,c,0,h*q,0,r*s,r*s,.045*h,24)
 if(roof){cyl(p,A,0,h*1.068,0,.09*r,.95*r,.25*h,16);bead(p,gold,0,h*1.218,0,r*.14)}
 round(p,8,r*.84,h*.5,(k,i)=>{
 box(k,i%2?A:ink,0,0,0,.27*r,.18*h,.16*r,0,0,-.072)
 box(k,sky,0,.047*h,.092*r,.19*r,.035*h,.064*r)
 })
 return p
}
function wash(g,x,y,z,r,c=sky){cyl(g,c,x,y,z,r,r,.2,32);rim(g,white,x,y+.1,z,r,.18,false,36);rim(g,ice,x,y+.11,z,r*.85,.055,false,32)}
function dew(g,x,y,z,r,c=sky){bead(g,c,x,y,z,r);cyl(g,c,x,y+r*.89,z,.015,r*.955,1.3*r,9)}
function rainbow(g,x,y,z,r,cs=[coral,gold,mint,sky,grape],w=.42){
 cs.forEach((c,i)=>rim(g,c,x,y,z,r-2*w*i,w*1.013,true,32,pi))
}
function jets(g,x,y,z,r,c=sky,n=6){
 const p=child(g,x,y,z)
 round(p,n,.04,0,(k,i)=>{
 curve(k,i%2?c:mint,[[0,0,0],[0,.45*r,.17*r],[0,r*.55,r*.5],[0,r*.33,r*.78],[0,0,r]],r*.028,12)
 bead(k,c,0,r*.54,r*.62,r*.064)
 })
}
function facade(g,A,B,z=0,r=7,h=3.6){
 const p=child(g,0,0,z)
 cyl(p,white,0,h/2,0,r*.95,r,h,24)
 cyl(p,A,0,.47,0,r*1.035,r*1.06,.52,24)
 cyl(p,B,0,h-.42,0,r*1.055,r*1.02,.32,24)
 cyl(p,pearl,0,h,0,r*1.06,r*1.07,.35,24)
 rim(p,ink,0,h-.12,0,r*1.066,.074,false,34)
 round(p,16,r*.969,.7,(k,i)=>{
 let a=i%4?A:ink
 box(k,a,0,h*.25,0,.163*r,h*.49,.32)
 disk(k,a,0,h*.49,.016,.081*r,.34,12)
 box(k,sky,0,h*.29,.17,.118*r,.246*h,.09)
 box(k,cream,0,h*.3,.235,.019*r,.28*h,.08)
 },0)
}
function spire(g,x,y,z,h,A){
 rod(g,nav,[x,y,z],[x,y+h,z],.102,.065)
 plate(g,A,[[x,y+h],[x+h*.52,y+h*.87],[x+.03,y+h*.68]],z,.11)
 bead(g,gold,x,y+h,z,.21)
}
function sails(g,x,y,z,r,c,p=0){
 const m=child(g,x,y,z,0,p)
 m.scale.setScalar(r)
 plate(m,c,[[.11,0],[.37,.05],[.52,.11],[.54,.27],[.12,1],[.2,.48]],0,.087)
 plate(m,white,[[.11,.15],[.07,.97],[-.43,.24],[-.42,.11]],.04,.08)
 plate(m,c,[[.07,.18],[.066,.29],[-.39,.24],[-.42,.15]],.126,.035)
 rod(m,ink,[.073,-.11,.04],[.073,1.04,.04],.024,.014)
 plate(m,gold,[[.09,1.13],[.38,1.08],[.08,1.0]],.04,.03)
}
function arch(g,x,y,z,r,c,h=.46){
 for(let i of sides)rod(g,c,[x+i*r,0,z],[x+i*r,y,z],h*1.45,h)
 rim(g,c,x,y,z,r,h,true,32,pi)
}
function foot(g,A,B,id){
 let r=9+(id%3)*.54
 cyl(g,ice,0,.17,0,r,r+.32,.34,36)
 cyl(g,white,0,.45,0,r-.19,r,.28,36)
 rim(g,A,0,.47,0,r-.066,.125,false,36)
 rim(g,B,0,.6,0,r-.69,.09,false,36)
 round(g,24,r-.35,.59,(k,i)=>box(k,i%4?A:ink,0,.034,0,.13,.07,i%4?.26:.5))
}
export function makeMonument(id,parts=null){
 const {area:z,family:f}=stories[id]
 const [A,B,D,E]=colors[z],g=group(),p=child(g,0,.63,0)
 foot(g,A,B,id)
 // All articulated sections are in the same local axes as the GLB root.
 const pivot=(x,y,z,motion='spin')=>{
 if(!parts)return child(p,x,y,z)
 let body=group();parts.push({body,x,y:y+.63,z,motion});return body
 }


 if(f===0){
 if(z===1){
 // Windmills on a common stone bridge. The second fan clears the first in depth.
 for(let i of sides){
 let x=i*5,h=i===1?12.6:17,r=i===1?5.8:7.7
 tower(p,x,-1.8,3.55,h,i>0?pink:coral,gold)
 const rotor=pivot(x,h*.84,i===1?3.3:1.6)
 rod(p,nav,[x,h*.84,-.92],[x,h*.84,i===1?3.4:1.65],.35)
 wheel(rotor,6,(k,j)=>{
 rod(k,ink,[0,.3,0],[0,r*.95,0],.11)
 let m=child(k);m.scale.setScalar(r)
 plate(m,j%2?white:A,[[0,.18],[-.1,.28],[-.22,.89],[-.12,1],[.04,.92]],.015,.038)
 plate(m,j%2?orange:gold,[[-.184,.76],[-.223,.89],[-.123,.995],[.035,.922],[.03,.79]],.055,.01)
 })
 disk(rotor,nav,0,0,0,1.16,.75);star(rotor,lemon,0,0,.4,.85)
 }
 arch(p,0,2.8,1.9,3.3,teal,.44);clock(p,0,5.5,2.5,1.52,coral)
 }else if(z===2){
 facade(p,grape,gold,0,6.2,3)
 tower(p,0,-1,3,8,grape,gold,false)
 const ship=pivot(0,12,.6,'bob')
 crescent(ship,0,1,.36,9.85,gold,1.45)
 sails(ship,-.68,-4.7,-.36,13.25,blue,-.1)
 for(let i=0;i<7;i++)star(ship,i%2?white:plum,-7.55+i*2.43,-7.2+((i-3)**2)*.4,1.37,.57)
 let m=pivot(0,16.4,0,'drift')
 round(m,5,10,0,(k,j)=>star(k,j%2?gold:mint,0,sin(j*7.3)*3.5,0,.78))
 }else if(z===3){
 tower(p,0,0,5.7,16.8,blue,lemon,true)
 for(let i of sides){
 curve(p,teal,[[i*3,0,1],[i*6,4,0],[i*7,8,-1],[i*6,10,-2]],.47,13)
 spire(p,i*6,10,-2,4.2,coral)
 }
 const m=pivot(0,15,4.8)
 wheel(m,4,(k,i)=>{
 let q=child(k,0,1.44,0,.06,-.41)
 plate(q,i%2?white:teal,[[-1.1,1],[-3,4],[-2.6,7.8],[-1.8,5.9],[.1,4.4],[1.17,6.23],[1.72,8.23],[2.03,5.16],[1.4,2.5],[.6,1],[1,-.8],[-.1,-.05],[-1.35,-1.04]],-.24,.48)
 plate(q,blue,[[-1,1.3],[0,3.37],[.63,1.34],[-.02,0]],.25,.13)
 })
 disk(m,gold,0,0,.4,1.42,.68);star(m,red,0,0,.78,1.1)
 }else{
 // Loom with an open rim, thread and two spools.
 for(let i of sides){
 let x=i*5.7
 rod(p,bark,[x*1.31,0,0],[x*.34,14,-1.67],.96,.6)
 let k=child(p,x+1.8*i,0,3)
 cyl(k,i<0?mint:gold,0,2.8,0,1.5,1.5,4.8,12)
 for(let y of [.4,5.2])cyl(k,bark,0,y,0,1.96,1.96,.44,16)
 for(let j=0;j<5;j++)rim(k,white,0,1.3+j*.73,0,1.5,.045,false,16)
 }
 let h=pivot(0,13,1.2)
 rim(h,pine,0,0,0,9.1,.62,true,54);rim(h,gold,0,0,.31,8.77,.16,true,52)
 wheel(h,12,(q,i)=>{rod(q,bark,[0,0,0],[0,9,0],.13);leaf(q,0,2.4,.4,.14,5.5,i%2?green:mint);bead(q,white,0,9,.52,.34)})
 disk(h,gold,0,0,.44,1.7,1);star(h,green,0,0,1,1.35)
 curve(p,gold,[[-7.6,4.3,4],[-4,8,3.5],[0,13,3.5],[4,6,3.4],[7.6,4.5,4]],.135)
 }
 }else if(f===1){
 // The operational line is a separate, district-specific track in layout.mjs.
 if(z===1){
 facade(p,coral,orange,0,7.57,4.1)
 for(let i of sides){tower(p,6*i,-1.9,2.35,10,pink,gold);spire(p,6*i,12,-1.9,3.35,red)}
 box(p,red,0,10,0,9,14,6.6)
 box(p,coral,0,16,0,10,1.22,7.5)
 cyl(p,red,0,17.6,0,.85,5.75,2.4,8)
 spire(p,0,18.9,0,4.1,lemon)
 box(p,white,0,10,3.45,7.55,5.13,.41)
 for(let i of sides){rod(p,red,[0,9,3.72],[i*3.7,12.5,3.72],.135)}
 box(p,ink,0,13.8,3.46,6.3,.94,.32)
 clock(p,0,5.87,3.9,1.68,orange)
 const letters=pivot(0,15,0,'ring')
 round(letters,6,9,0,(m,j)=>{box(m,cream,0,sin(j*2)*3,0,2.36,1.42,.23);for(let i of sides)rod(m,coral,[0,sin(j*2)*3,.15],[1.14*i,sin(j*2)*3+.65,.15],.058)})
 }else if(z===2){
 facade(p,nav,gold,0,7.4,3.8)
 for(let i of sides){
 let g=child(p,i*4.8,11,-i*1.3,0,i*-.38)
 for(let [r,c,w] of [[5.9,grape,.81],[5.71,white,.29],[5.24,gold,.14]])rim(g,c,0,0,c===grape?0:.67,r,w,true,46)
 wheel(g,18,(m,j)=>box(m,j%3?sky:lemon,0,5.8,.94,.51,.21,.17))
 rod(p,white,[8*i,1,-i*1.3],[8*i,6,-i*1.3],1,.65)
 }
 clock(p,0,11,2.46,2.35,grape)
 let o=pivot(0,12,0,'drift')
 star(o,lemon,8.4,6.4,.52,2.1)
 for(let i=0;i<3;i++)curve(o,[blue,mint,white][i],[[8,6.4,.5],[4,8+i*.46,.3],[-1,8.9+i*.79,-.7],[-5,9+i*1.12,-1.5]],.21,14)
 }else if(z===3){
 for(let i=-1;i<=1;i++){
 arch(p,i*7.2,4,0,3.52,white,.86)
 arch(p,i*7.2,4,.72,3.43,blue,.25)
 }
 box(p,teal,0,8.5,0,23,1.8,5.1)
 box(p,white,0,9.42,0,23.6,.48,5.75)
 for(let i of sides)for(let j=0;j<3;j++){
 let h=4.5+(2-j)*2.36,x=(4.4+j*2.43)*i,k=child(p,x,9.5,0,0,-i*(.06+j*.2))
 rod(k,coral,[0,0,0],[0,h,0],.85,.4);bead(k,coral,0,h,0,.51)
 curve(k,pink,[[0,1,0],[i*1.2,h*.34,0],[i*1.4,h*.77,0]],.34,9)
 bead(k,pink,i*1.4,h*.77,0,.4)
 }
 let m=pivot(0,14.3,1.6,'bob');clock(m,0,0,0,4.1,teal)
 }else{
 tower(p,0,0,4.2,9,pine,gold,false)
 for(let i of sides)for(let j of [1,-1]){
 rod(p,bark,[0,2,0],[i*6.4,10,j*4.6],1.4,.65)
 leaf(p,i*5.21,7,j*3.2,-i*.99,7.3,j>0?green:mint,j*.21)
 }
 for(let j=0;j<6;j++){let r=5.34+j*.63,k=child(p,0,9+j*.84,0,j*.75,.09);rim(k,j%2?bark:orange,0,0,0,r,.69,false,24)}
 for(let i of [-1,0,1]){let m=pivot(i*4,14.25,-1.3+2.5*(1-i*i),'bob');ball(m,i===0?cream:ice,0,0,0,2.21,i?3.85:4.54,2.32,14);bead(m,teal,0,1.22,2.03,.42)}
 clock(p,0,10.3,7.42,2.53,pine)
 }


 }else if(f===2){
 wash(p,0,.4,0,8.1)
 if(z===1){
 for(let i of [-1,0,1]){
 let x=i*6,y=i===0?18:i<0?11.7:13.7,Z=i===0?-2:1.9
 curve(p,pine,[[i*3,.1,Z],[i*4.4,y*.5,Z-.6],[x,y-4,Z]],.46,13)
 for(let j of sides)leaf(p,i*4,2,Z,-j*.77,6.4,i?green:mint)
 let k=pivot(x,y,Z,'bob'),c=i>0?orange:i===0?pink:coral
 if(i!==0)k=place(k,group(),0,0,0,0,-i*.2)
 cyl(k,c,0,-1.12,0,3.91,1.86,5.19,10)
 rim(k,white,0,1.37,0,3.91,.16,false,24)
 round(k,6,2.64,.26,(q,j)=>{let b=ball(q,j%2?c:rose,0,0,0,1.91,3.74,1.14,10);b.rotation.x=.32})
 rod(k,gold,[0,-3,0],[0,-5.6,0],.145);bead(k,gold,0,-5.51,0,.72)
 }
 }else if(z===2){
 for(let i=0;i<6;i++){let t=tau*i/6;ball(p,pine,5*cos(t),.76,5*sin(t),4.28,.43,3.7,12)}
 let h=pivot(0,2.36,0,'ring')
 for(let j=0;j<3;j++)round(h,[12,8,6][j],5.9-j*1.83,j*2,(k,i)=>{
 let u=child(k,0,1.2,0,0,0,.98-j*.31)
 ball(u,[blue,sky,ice][j],0,0,0,1.94,4.82,1.2,12)
 rod(u,j===0?nav:mint,[0,-2,1.24],[0,4.5,.5],.078,.015)
 },j*.36)
 bead(h,gold,0,7.78,0,2.13)
 let s=pivot(0,16,.56,'bob')
 star(s,lemon,0,0,0,4.91);star(s,white,0,.12,1.29,2.72)
 for(let i of sides)star(s,sky,i*6.12,-1.42,0,1.1)
 }else if(z===3){
 jets(p,0,.4,0,7.9,teal,9)
 cyl(p,sky,0,4.73,0,1.7,2.4,9.6,18)
 wash(p,0,5.7,0,5.4);jets(p,0,5.71,0,5.05)
 const m=pivot(0,14.13,0,'bob')
 wheel(m,5,(k,i)=>{
 const b=ball(k,i%2?red:coral,0,4.33,0,4.26,4.67,1.39,13);b.rotation.z=.12
 for(let j=-1;j<2;j++)rod(k,orange,[0,0,1.06],[j*2,6.67,1.28],.12,.05)
 })
 disk(m,gold,0,0,.7,2.22,2.28)
 curve(m,lemon,[[0,0,2],[1,1,4],[3,2.7,6]],.44,12)
 for(let i=0;i<5;i++)bead(m,orange,3+cos(i*tau/5),2.7+sin(i*tau/5),5.95,.64)
 for(let i of sides)leaf(p,i*2.37,5,-.91,-i*1,10,i<0?pine:green)
 }else{
 facade(p,pine,green,0,8.2,2.4)
 for(let j=-3;j<=3;j++){let x=j*2.45,r=Math.sqrt(8.25**2-x*x);let m=child(p,x,2.45,0,pi/2);rim(m,white,0,.91,0,r,.17,true,22,pi)}
 // Curved glazing ribs seen through the butterfly's body.
 for(let i=0;i<6;i++)rim(p,i%2?green:pine,0,3.41,0,7.8,.173,true,28,pi).rotation.y=i*pi/6
 for(let h of [3.5,6.4,8.4])rim(p,teal,0,h,0,Math.sqrt(7.8**2-(h-3.4)**2),.14,false,36)
 for(let i of sides){leaf(p,i*2,1,3,-i*.67,6);leaf(p,i*2,1,2,-i*.13,6,mint)}
 let m=pivot(0,16.13,1,'float')
 for(let i of sides){
 for(let j of [0,1]){
 let k=child(m,0,0,0,i*.27,-i*(j?.43+.6:2.13)),w=j?9:7
 ball(k,ink,0,w*.51,0,j?3.81:2.65,w*.62,.66,14)
 ball(k,j?gold:mint,0,w*.55,.28,j?3.23:2.26,w*.52,.59,12)
 bead(k,j?coral:teal,0,w*.72,.85,j?1.31:.85);bead(k,white,.53,w*.8,1.69,.36)
 }
 curve(m,ink,[[0,2,.61],[i*1.1,4,.63],[i*2.65,5.1,.71]],.12,8)
 bead(m,gold,2.65*i,5.1,.71,.42)
 }
 ball(m,nav,0,.3,1,.84,4.1,.82,12);bead(m,ink,0,3.5,1,1.11)
 }
 }else if(f===3){
 facade(p,A,E,0,7.31,3.8)
 if(z===0){
 for(let i of sides){
 let h=child(p,i*6,5,-.8,0,-i*.32)
 rod(h,nav,[0,-2,0],[0,5.52,0],.46,.18)
 plume(h,-i*.4,.2,.5,-i*.56,6.88,white)
 }
 let s=pivot(0,13,0)
 wheel(s,16,(q,i)=>{
 plate(q,i%2?gold:orange,[[-.94,5.76],[.16,i%2?9.3:10.52],[.94,5.76]],-.51,1)
 })
 ball(s,orange,0,0,0,6.36,6.36,4.71,22)
 rim(s,lemon,0,0,.5,6.32,.22,true,52)
 for(let i=0;i<3;i++){
 const k=child(p,0,13,0,.29+i*.57,.16*i,.76+i*.52)
 rim(k,i===1?nav:gold,0,0,0,8.6+i*.99,.15,true,52)
 bead(k,[teal,blue,coral][i],8.6+i*.99,0,0,1.02)
 }
 const b=pivot(0,13.52,5.4,'bob')
 for(let i of sides){
 plate(b,white,[[0,-1],[i*1.85,.51],[i*6.87,2.32],[i*4.22,-.52],[i*1.1,-1.61]],-.36,.66)
 }
 bead(b,white,0,.11,.03,.88);rod(b,nav,[0,.1,.35],[.06,.11,1.88],.45,.076)
 }else if(z===1){
 for(let i of sides)for(let j of sides)rod(p,nav,[i*5.12,3.66,j*4],[.9*i,11,j],.51,.43)
 let t=child(p,0,13,0,.86,.89,0)
 for(let [y,r,h,c] of [[-9.44,1.03,2.31,ink],[-7.8,1.87,1.1,gold],[-5.91,2.09,3.2,white],[-3,2.71,3.55,pink],[1,3.16,5.12,white],[3.52,3.36,.61,gold],[5.54,3.94,3.96,coral],[7.83,4.24,1.23,nav],[8.5,3.76,.4,blue],[8.71,2.91,.32,sky]]){
 cyl(t,c,0,y,0,r,r,h,32)}
 bead(t,white,1.26,8.88,.4,.62)
 for(let i of sides)disk(p,gold,0,11.9,4.06*i,2.12,1.54)
 let k=pivot(0,11.93,4.91);cog(k,0,0,0,2.78,red,12)
 let n=pivot(0,14,0,'drift');round(n,4,10,0,(q,i)=>star(q,i%2?sky:gold,0,i*3-2,0,1.3))
 }else if(z===2){
 for(let i of sides)rod(p,white,[5*i,3,0],[10.13*i,13.1,0],1.18,.43)
 let orb=pivot(0,13.94,0,'ring')
 for(let [a,b,c,r] of [[.17,.12,gold,10.28],[-.4,.65,mint,9.85],[.95,-.5,grape,8.96],[.66,1.16,white,8]]){
 let k=child(orb,0,0,0,a,0,b)
 rim(k,c,0,0,0,r,.28,true,52);wheel(k,16,(q,j)=>box(q,j%4?gold:lemon,0,r,.31,.12,j%4?.41:1.28,.19))
 bead(k,c,0,r,0,1.21)
 }
 crescent(p,0,14,0,6.85,lemon,.32)
 star(p,white,2.25,14,1.1,2.71)
 }else if(z===3){
 let k=child(p,0,12.93,0)
 disk(k,nav,0,0,-.3,9.46,2.02)
 disk(k,white,0,0,.73,8.78,.32)
 for(let [r,c,h] of [[9.08,gold,.27],[7.3,teal,.14],[4.31,blue,.11]])rim(k,c,0,0,1,r,h,true,56)
 wheel(k,32,(m,i)=>box(m,i%4?nav:red,0,8.11,1.22,.176,i%4?.66:1.46,.24))
 wheel(k,8,(m,i)=>plate(m,i%2?ice:teal,[[0,i%2?4.42:6.75],[-1.36,1],[0,.24],[1.36,1]],1.08,.3))
 let h=pivot(0,12.93,1.47)
 for(let j of sides)plate(h,j>0?red:blue,[[0,8.1*j],[-1.7,0],[0,-.61*j],[1.7,0]],.13,.56)
 disk(h,gold,0,0,.8,1.28,.45)
 for(let i of sides){rod(p,gold,[i*6,3.8,-1],[i*9.31,13,-1],.82,.77);bead(p,gold,i*9.38,13,-.83,1.04)}
 }else{
 let owl=pivot(0,11.9,0,'bob')
 ball(owl,bark,0,0,0,7.92,8.64,5.58,18)
 for(let i of sides){
 let m=child(owl,3.36*i,3.41,3.57)
 plate(m,bark,[[-2.71,-1.2],[i*3.82,6.68],[2.54,0]],-3,2.66)
 disk(m,cream,0,0,0,3.76,2.73);disk(m,ink,0,0,1.4,2.32,.81);disk(m,gold,0,.02,1.81,1.89,.47)
 bead(m,ink,0,0,2,1.24);bead(m,white,-.44,.46,3.12,.31)
 leaf(owl,6.1*i,-.6,2.24,i*2.7,7,green)
 }
 plate(owl,orange,[[-1.43,1.4],[0,-1.35],[1.43,1.4]],5.39,1.42)
 clock(owl,0,-3.45,5.1,3.72,pine)
 for(let i of sides)leaf(p,1.6*i,4.1,-1,-1.2*i,9,green)
 }


 }else if(f===4){
 if(z===0){
 facade(p,orange,gold,0,8.25,3.62)
 for(let i of sides){
 tower(p,i*6,-2,2.95,i===1?11:14,red,gold)
 gem(p,lemon,i*6,i===1?12.9:16.3,-2,1.44,4.81)
 }
 gem(p,orange,0,3.26,0,4.74,20)
 let w=pivot(-1.63,12.55,5.24)
 cog(w,0,0,0,5.81,gold,15)
 let q=pivot(5.62,8.55,5.28,"counter")
 cog(q,0,0,0,3.16,teal,9)
 let u=pivot(4.31,18.21,3.71,"counter")
 cog(u,0,0,0,2.58,nav,10)
 star(p,lemon,-1.66,12.64,6.84,1.12)
 }else if(z===1){
 wash(p,0,.8,0,7.68,ice)
 for(let i=-4;i<=4;i++){
 let a=i*.268,h=21-Math.abs(i)*1.82
 let k=gem(p,[blue,sky,mint,ice,sky,ice,mint,sky,blue][4+i],-i*.56,1.04,-.84,2.43,h,a)
 for(let j=0;j<4;j++)rod(k,j%2?white:nav,[0,1.6,1.65],[0,h*.79,2.13],.049,.029).position.x+=.73*(j-1.5)
 star(k,white,0,h*.76,2.24,.82,4)
 }
 let m=pivot(0,5.56,3.3)
 disk(m,blue,0,0,0,3.93,.76)
 wheel(m,6,k=>{rod(k,white,[0,0,.6],[0,4.12,.6],.27);for(let i of sides)rod(k,white,[0,2.52,.6],[i*.91,3.51,.6],.18)})
 bead(m,mint,0,0,.65,.93)
 }else if(z===2){
 facade(p,grape,sky,0,7.7,4.51)
 let h=pivot(0,5,0,'ring')
 round(h,10,7.4,0,(q,j)=>{
 let r=j%2?5.4:(j%4?9.3:12)
 plate(q,gold,[[-2.56,.1],[-1.44,3.3],[0,r*.86],[1.44,3.3],[2.56,.1]],-.27,.92)
 gem(q,j%2?mint:plum,0,1.3,.64,1.8,r)
 star(q,j%2?sky:lemon,0,r+1.55,.62,j%2?.86:1.5)
 })
 rim(h,gold,0,1,0,7.62,.68,false,42)
 let j=pivot(0,20.11,0,'float')
 star(j,lemon,2,.11,.63,4.12)
 for(let i=-1;i<=1;i++)curve(j,[blue,sky,mint][1+i],[[1,0,1],[-2,1+i*.93,.1],[-5,.5+i*1.36,0],[-9,-2+i*1.7,-1]],.37,12)
 }else if(z===3){
 wash(p,0,.3,0,8.86)
 for(let i of sides){
 for(let j of [-1,0,1]){
 let x=i*(6.62+j*1.68),h=12.23-Math.abs(j)*2.75,w=j<0?sky:j>0?blue:teal
 gem(p,w,x,0,j*2.45,2.82,h,-i*(j*.35+.045))
 let k=child(p,x,1.3,j-.3,0,-i*(j*.42+.09))
 curve(k,coral,[[0,1,0],[i*1.57,4,0],[i*.61,8.44,0],[i*3.42,h+2,0]],.52,12)
 curve(k,pink,[[i,7,0],[i*3,9,0],[i*3.9,h-.4,.35]],.44,8)
 bead(k,coral,i*3.42,h+2,0,.63)
 }
 }
 for(let i=-5;i<=5;i++){
 let a=i*pi*.1
 gem(p,i%2?blue:sky,6.52*sin(a),8.53+6.52*cos(a),.06,1.81,i%2?4.51:6.34,-a)
 }
 let h=pivot(0,8.5,1.75,'bob')
 gem(h,mint,0,-4,0,2.66,8)
 rim(h,gold,0,0,0,4.66,.23,true,40)
 }else{
 let b=child(p,0,.3,0)
 rod(b,bark,[0,0,0],[0,13,0],2.37,1.29,9)
 for(let j=0;j<7;j++){
 let a=tau*j/7,x=sin(a)*6,Z=cos(a)*5.8,h=(j%2?11.44:8.32)+cos(4*a)
 curve(p,bark,[[0,5.44,0],[x*.74,6.83,Z*.43],[x,h,Z]],.74,9)
 gem(p,[green,teal,mint,lemon,teal,green,mint][j],x,h-.66,Z,2.94,7.33+(j%2)*1.31,-.42*sin(a))
 leaf(p,0,1,.2,sin(a)*.97,7.8,green,a)
 }
 let q=pivot(0,12.83,0,'bob')
 gem(q,teal,0,0,0,3.46,7.19)
 for(let i of sides)leaf(q,0,6,0,-i*.94,7.22,i<0?green:mint)
 for(let i of sides)star(p,gold,i*7.22,18.4,.13,1.9,4)
 }
 }else if(f===5){
 if(z===1){
 const drum=child(p,0,11.77,0,-.21,.08,.04)
 disk(drum,red,0,0,0,8.24,7.92)
 for(let i of sides){
 disk(drum,gold,0,0,i*3.92,8.6,.86)
 clock(drum,0,0,i*4.41,8.13,coral)
 rod(p,nav,[i*7,0,-.5],[i*4.04,6,-.4],.77,.86)
 ball(p,orange,i*5.78,19.03,-.07,4.02,2.38,3.31,16).rotation.z=-i*.5
 }
 wheel(drum,16,(k,i)=>rod(k,cream,[0,8.22,-3.72],[i%2?3.17:-3.17,7.74,3.72],.11))
 let h=pivot(0,12.86,5.72,'bob')
 for(let i of sides){
 rod(h,bark,[-i*3.4,-6.04,1],[i*4,3.59,1.22],.27,.43)
 bead(h,cream,i*4,3.59,1.22,1.21)
 }
 }else if(z===2){
 facade(p,grape,white,0,8.21,4.32)
 const t=pivot(0,5.1,0,'ring')
 cyl(t,ink,0,.2,0,10.83,10.41,.83,48)
 for(let j=0;j<8;j++)rim(t,j%2?nav:lilac,0,.645,0,9.9-j*.78,.049,false,42)
 cyl(t,pink,0,.71,0,3.48,3.48,.23)
 round(t,4,8.72,1.2,k=>star(k,white,0,.12,0,.8))
 let orb=pivot(0,14.85,0,'bob')
 bead(orb,orange,0,0,0,5.81);let h=child(orb,0,0,0,.07,.32,.24)
 for(let [r,c,w] of [[6.26,lemon,.57],[7.74,gold,.44],[8.6,white,.17],[9.45,sky,.36],[10.12,blue,.26]])rim(h,c,0,0,0,r,w,false,54)
 rod(p,nav,[8,1,-3.1],[8.61,11.27,-3.1],.46)
 rod(p,gold,[8.6,11.22,-3.13],[7.92,7.88,5.81],.42)
 box(p,red,7.91,7.34,5.81,1.32,1.23,1.81,.26)
 for(let i of sides)star(p,mint,i*6,20.8+i,0,1.82)
 }else if(z===3){
 wash(p,0,.26,0,8)
 let m=pivot(0,11.2,.24,'bob')
 // Flared conch, with a continuous spiral and a ringed horn.
 let v=[]
 for(let i=0;i<59;i++){let a=i*.226,r=.25+i*.116;v.push([-1+cos(a)*r,sin(a)*r,4.36-i*.024])}
 curve(m,coral,v,1.13,68)
 ball(m,cream,-1,0,-1,7.83,7.94,4.56,18)
 let mouth=child(m,4.24,2.04,0,.55,-.89)
 cyl(mouth,orange,0,4.23,0,4.83,1.53,9,24)
 rim(mouth,gold,0,8.76,0,4.9,.61,false,36)
 cyl(mouth,ink,0,8.81,0,4.51,4,.22,24)
 rim(mouth,cream,0,8.95,0,3.73,.18,false,32)
 for(let i=0;i<4;i++)rim(mouth,white,0,1.2+i*1.2,0,2.03+.45*i,.18,false,22)
 curve(p,blue,[[-6,3,0],[-7,1,1],[2,1,1],[5,4,1]],.78)
 for(let i=0;i<3;i++){
 let a=child(p,i*3.91-8.45,16+i*2,-.5,0,-.2)
 rod(a,nav,[0,0,0],[0,4.2,0],.19);bead(a,teal,-.53,.13,0,.91)
 plate(a,gold,[[0,4.2],[1.89,3.51],[1.49,2.26],[0,2.91]],-.24,.48)
 }
 }else{
 facade(p,pine,bark,0,7.8,3.47)
 for(let i=-4;i<=4;i++){
 let x=2.2*i,h=20.5-2.25*Math.abs(i)+(i%2)*1.53,o=child(p,x,2,-1.32,0,-i*.047)
 cyl(o,i%2?green:pine,0,h*.5,0,1.15,1.24,h,12)
 for(let j=0;j<h;j+=3.74)cyl(o,gold,0,j,0,1.29,1.29,.32,12)
 disk(o,nav,0,h-1.48,1.09,.78,.26,16);disk(o,cream,0,h-1.48,1.24,.47,.13,12)
 leaf(o,0,h-4.71,-.55,i>0?-1:1,4,green)
 }
 for(let i=-6;i<=6;i++){
 const x=i*1.05
 box(p,white,x,3.84,6.11,.98,.54,4.24,0,0,.31)
 if((i+6)%7!==2&&(i+6)%7!==6)box(p,ink,x+.52,4.36,5.42,.55,.55,2.41,0,0,.31)
 }
 let n=pivot(0,12,0,'drift')
 round(n,5,10.21,0,(k,i)=>{rod(k,nav,[0,-1.2,0],[0,2.11,0],.14);bead(k,gold,-.49,-1.04,0,.74);leaf(k,0,1,0,-.84,2.5,mint)})
 }

 }else if(f===6){
 if(z===0){
 facade(p,orange,teal,0,7.6,3.17)
 ball(p,orange,0,9.67,0,7.44,7.02,6.49,22)
 for(let i=0;i<9;i++){
 let a=i*tau/9
 let q=child(p,0,0,0,a)
 curve(q,gold,[[0,4.42,4.23],[0,7.63,6.85],[0,10.41,6.96],[0,14.33,5]],.087,11)
 }
 cyl(p,cream,0,15.4,0,4.9,5.7,1.08,24);rim(p,gold,0,15.92,0,4.98,.36,false,36)
 let h=pivot(0,16.6,0,'bob')
 ball(h,orange,0,.31,0,4.97,1.77,5.12,16)
 bead(h,pine,0,2.34,0,1.05)
 leaf(h,0,2.2,0,-1.17,5.87,green)
 rim(p,pine,6.74,10.3,0,4.62,.96,true,32,pi*1.3,-2.14)
 let sp=child(p,-5.42,9.2,0,0,.74)
 cyl(sp,orange,0,3.42,0,1.55,2.32,8.6,16)
 cyl(sp,gold,0,7.88,0,1.97,1.63,.67,16)
 cyl(sp,ink,0,8.22,0,1.45,1.41,.16,16)
 let drops=pivot(-11.65,12.51,.15,'float')
 for(let j=0;j<3;j++)dew(drops,-j*.38,-j*2.3,0,.68-j*.1,gold)
 clock(p,0,9.61,6.31,3.16,green)
 }else if(z===1){
 // Strawberry hot-air kettle with a woven basket and jam label.
 let h=pivot(0,1.76,0,'float')
 cyl(h,bark,0,2.05,0,4.11,3.1,4.05,12)
 for(let j=0;j<5;j++)rim(h,j%2?cream:orange,0,.37+.88*j,0,3.24+j*.23,.14,false,16)
 round(h,8,3.75,4,(q,i)=>rod(q,nav,[0,-1,0],[0,7.9,2.19],.101,.094))
 let b=child(h,0,15,0)
 ball(b,red,0,1.21,0,7.82,6.9,7.33,21)
 cyl(b,red,0,-2.41,0,7.78,2.7,7.53,22)
 for(let j=0;j<4;j++)round(b,12,[5,6.78,7.6,6.51][j],j*2.31-3.17,k=>ball(k,cream,0,0,0,.28,.55,.74,8),j*.23)
 round(b,7,0,7.3,k=>leaf(k,0,0,0,-1.47,6.44,green))
 rod(b,pine,[0,7,0],[1.41,10.44,0],.62,.38)
 disk(h,cream,0,2,4,1.67,.41,14);star(h,red,0,2,4.22,1.32)
 }else if(z===2){
 for(let j=0;j<6;j++){
 let a=tau*j/6,x=7.4*cos(a),Z=6.3*sin(a),h=14+2.79*sin(j*2)
 curve(p,nav,[[0,0,0],[-.63,6,0],[x*.62,10.51,Z*.56],[x,h,Z]],.83,12)
 leaf(p,x,h-1,Z,j%2?.8:-.96,5.52,j%2?mint:teal,a)
 rod(p,gold,[x,h,Z],[x,h-2.19,Z],.122)
 let q=pivot(x,h-5.06,Z,'bob')
 ball(q,j%2?lemon:gold,0,-.8,0,2.03,2.22,2.03,14)
 cyl(q,j%2?lemon:gold,0,.57,0,.88,1.97,2.88,12)
 bead(q,j%2?lemon:gold,0,1.85,0,.89)
 rim(q,cream,0,-.65,0,2.02,.12,false,24)
 }
 star(p,gold,0,19,-.43,4.61)
 rod(p,nav,[0,6.5,-1],[0,18.3,-1],1.02,.48)
 for(let i of sides)leaf(p,0,0,0,i*1.08,8.41,teal)
 }else if(z===3){
 facade(p,coral,lemon,0,7.31,3.37)
 cyl(p,sky,0,6.11,0,7.11,3.13,6.11,24)
 for(let j=0;j<3;j++)rim(p,[white,blue,white][j],0,5.83+j*1.68,0,5.22+j*1.04,.33,false,38)
 ball(p,white,0,9.4,0,7.45,3.41,7.5,18)
 let h=pivot(0,14.52,0,'bob')
 ball(h,gold,0,0,0,5.58,6.35,5.58,16)
 for(let j=-2;j<=2;j++)round(h,12,5.39-.38*j*j,j*1.93,q=>box(q,orange,0,0,0,1.38,1.38,.55,0,.78),j*.26)
 round(h,8,0,4.26,(m,j)=>leaf(m,0,0,0,j%2?-.67:-.21,7.67,j%2?pine:green))
 for(let i of sides){rod(p,coral,[i*3.41,8,1],[i*9.21,18,2],.26);bead(p,red,i*9.21,18,2,1.43)}
 }else{
 for(let i of [-1,0,1]){
 let k=child(p,i*6.32,i===0?0:.56,i===0?-1.72:3.5)
 if(i)k.scale.setScalar(.586)
 let h=i===0?8.33:6.81,c=i===0?red:i===-1?green:orange
 for(let j of sides)ball(k,c,j*1.71,h,0,5.04,6.88,6.08,18)
 rod(k,bark,[0,h+5,0],[1.04,h+10,0],.61,.42)
 leaf(k,.9,h+9,0,1.12,6.14,pine)
 let r=child(k,0,h,5.84);box(r,bark,0,-3,0,4.41,6.51,1.33)
 disk(r,bark,0,0,0,2.21,1.31);disk(r,cream,0,.16,.73,1.62,.2)
 for(let s of sides){box(r,sky,.59*s,.02,.88,.79,1.92,.22);box(r,orange,.82*s,-3,.82,1.42,3.49,.41)}
 bead(r,gold,.4,-3,1,.23)
 }
 let birds=pivot(0,18.5,0,'drift')
 round(birds,4,8.7,0,(k,i)=>{bead(k,gold,0,i*.43,0,.67);for(let j of sides)leaf(k,0,i*.43,0,j*1.1,2.08,i%2?white:mint)})
 }
 }else if(f===7){
 wash(p,0,.23,0,8.83)
 const h=pivot(0,z===2?10:7.21,0,'float')
 const hull=(k,c,size=1)=>{
 let q=child(k);q.scale.setScalar(size)
 plate(q,c,[[-11.29,1.27],[-10.32,-.54],[-6.41,-4.41],[5.95,-4.41],[10.42,-.08],[11.05,1.08]],-2.61,5.21)
 box(q,cream,0,1.11,0,22.43,.62,5.42)
 for(let i of sides){
 for(let j=-3;j<=3;j++){disk(q,white,j*2.44,-1.22,i*2.65,.68,.26,14);disk(q,nav,j*2.44,-1.22,i*2.82,.46,.29,12)}
 box(q,nav,0,-2.53,i*2.66,14.91,.26,.24)
 }}
 if(z===0){
 ball(h,red,0,-1.1,0,9.42,4.72,4.45,21)
 ball(h,cream,0,-2.31,0,8.73,3.68,4.22,16)
 const tail=child(h,-7.74,-1.86,0),tip=child(tail,7.74,1.86,0)
 tail.userData.joint={name:'tail',i:0}
 for(let j of sides){
 let k=child(h,7.05,-.36,j*2.83)
 bead(k,white,0,0,0,1.48);bead(k,ink,.55,.11,j*.86,.91);bead(k,white,1.03,.47,j*1.46,.27)
 plate(tip,orange,[[-7.5,-1.24],[-13.16,3.26*j],[-12.23,-1.29],[-13.45,-4.83],[-8.51,-3.84]],j*1.36,.52)
 const fin=child(h,.25,-.86,j*4.29)
 fin.userData.joint={name:'fin',i:j}
 plate(child(fin,-.25,.86,-j*4.29),coral,[[.68,-.56],[-4.37,-.21],[-3.84,-3.35],[-1.33,-2.21]],j*4.24,.63)
 }
 sails(h,-1.22,2.2,0,12.61,orange,.08)
 star(h,gold,-1.5,6.4,1.88,1.87)
 }else if(z===1){
 for(let i of sides){let k=child(h,0,0,i*3.42);hull(k,i>0?pink:orange,.87);sails(k,i*3.89,1.34,0,13.44-i*2.24,i>0?coral:blue,.08)}
 box(h,white,0,1.5,0,14.6,.52,9.54)
 for(let i of sides)spire(h,i*8,1.4,0,5.22,gold)
 jets(p,0,.49,0,8.48,white,6)
 }else if(z===2){
 ball(h,blue,.38,-.93,0,10.32,6.01,5.37,20)
 ball(h,ice,1.5,-2.56,0,9.04,4.58,5.26,18)
 for(let i of sides){
 let t=child(h,-9.51,.48,0,i*.58,-.44)
 ball(t,blue,-1.02,1.73,0,3.64,1.46,1.77,12).rotation.z=-.62
 plate(h,teal,[[-2.83,-.54],[-6.47,-4.51],[-4.31,-4.37],[1.05,-1.66]],5*i,.64)
 bead(h,nav,6.63,.38,i*4.07,.68);bead(h,white,6.93,.69,i*4.64,.22)
 curve(h,sky,[[3,3,0],[2.2,8,0],[4.15*i+2,10.44,0],[6.32*i+2,8.12,0]],.36,14)
 star(h,lemon,6.32*i+2,8.11,.43,1.47)
 }
 for(let j=-3;j<1;j++)star(h,white,j*1.87,1.44+.44*sin(j),4.91,.74,4)
 }else if(z===3){
 for(let i of sides){
 let q=child(h,0,0,i*4.24)
 hull(q,i>0?teal:blue,.83)
 plume(h,-4.34,1.44,i*4.3,1.11,10.24,i>0?white:ice)
 }
 box(h,gold,0,1.35,0,13.63,.66,9.66)
 sails(h,-.29,1.78,0,16.13,teal,.07)
 sails(h,5.91,1.6,-.73,9.73,gold,.07)
 box(h,coral,0,4,2.26,3.52,2.56,1.44)
 for(let i of sides)rod(h,white,[1.67*i,5.16,3.08],[0,3.43,3.08],.142)
 }else{
 hull(h,bark,.89)
 for(let i of sides){
 let q=child(h,0,-1.26,3.03*i)
 for(let j of sides)leaf(q,0,0,0,-j*1.29,11.64,i===1?green:pine)
 }
 for(let i=0;i<3;i++){
 let k=child(h,5*(i-1),1.51,-.44)
 bead(k,cream,0,1.13,0,1.84)
 for(let s of sides)leaf(k,0,2.51,0,s*1.12,3.67,green)
 }
 rod(h,bark,[0,1.35,-1.24],[0,16.52,-1.24],.45,.29)
 for(let i of sides)leaf(h,0,5.46,-1.24,-i*.59,12.6,i>0?pine:mint)
 spire(h,0,16.6,-1.24,3.19,orange)
 }

 }else if(f===8){
 const book=(g,x,y,z,w,h,c,a=0)=>{
 const k=child(g,x,y,z,a)
 box(k,cream,0,0,0,w*.94,h*.71,w*.73)
 box(k,c,0,0,w*.38,w,h,.156*w)
 for(let i of sides){
 box(k,c,0,i*h*.43,0,w,h*.14,w*.86)
 box(k,gold,w*.31*i,0,w*.469,w*.053,h*.93,.035)
 }
 return k
 }
 if(z===0){
 for(let i of sides){
 let k=child(p,.42*i,6.78,0,0,i*.34)
 box(k,red,i*5.24,0,-.24,10.61,14.27,3.54)
 box(k,cream,i*4.96,.04,.56,9.97,13.41,3.36)
 for(let n=0;n<4;n++){
 let y=4.78-n*.86
 box(k,nav,i*4.82,y,2.32,n===3?4.9:7.6,.22,.13)
 }
 box(k,blue,i*5.14,-1.91,2.4,4.03,4.12,.47)
 for(let j of sides){box(k,sky,i*5.14+j*.83,-1.95,2.71,1.3,3.52,.21)}
 }
 cyl(p,gold,0,6.84,0,.82,.82,13.83,12)
 book(p,0,1.07,3.13,9.23,1.71,teal)
 let m=pivot(0,13.5,3.24,'bob')
 plume(m,0,0,0,-.79,11.71,blue)
 }else if(z===1){
 for(let i=0;i<3;i++)book(p,0,1.04+i*2.03,0,13.38-(i%2)*1.12,1.98,[coral,sky,gold][i],[-.12,.19,.01][i])
 ball(p,nav,-1.92,8.23,0,5.02,3.62,4.84,18)
 cyl(p,ink,-1.92,11.21,0,3.18,3.32,2.18,16)
 rim(p,gold,-1.92,12.18,0,3.13,.34,false,22)
 box(p,white,-1.92,8.42,4.61,5.32,2.34,.49)
 star(p,blue,-1.92,8.42,4.93,1.02,4)
 let h=pivot(.11,12.41,0,'bob')
 plume(h,0,0,0,-.53,14.51,pink)
 for(let i=0;i<3;i++)dew(h,6.24+i*.87,-2.13-1.58*i,.7,.65-i*.11,blue)
 }else if(z===2){
 const m=pivot(0,.28,0,'ring')
 rod(p,nav,[0,.31,0],[0,22,0],1.44,.82,12)
 for(let i=0;i<29;i++){
 let a=i*.41,r=5.7-i*.035
 book(m,r*sin(a),.89+i*.66,r*cos(a),5.84,.82,[blue,plum,teal,coral,gold][i%5],a+pi/2)
 if(i%5===0)star(m,lemon,8.7*sin(a),2+i*.67,8.7*cos(a),1.12)
 }
 let h=pivot(0,22,.12,'bob')
 crescent(h,0,.67,0,3.79,lemon,.27)
 star(h,sky,1.25,.6,0,1.33)
 }else if(z===3){
 book(p,0,1.28,0,16.3,2.42,teal)
 book(p,-1,3.17,0,15.21,1.37,coral,.16)
 let h=child(p,0,11.88,0,0,-.28)
 for(let i of sides){
 curve(h,teal,[[i*4.6,-8,0],[i*6.76,-7,0],[i*6.8,1,0],[i*6,4.2,0],[i*2.36,7.31,0],[i*2.36,10,0]],.53)
 curve(h,sky,[[i*4.6,-8,.37],[i*6.76,-7,.37],[i*6.8,1,.37],[i*6,4.2,.37],[i*2.36,7.31,.37],[i*2.36,10,.37]],.21)
 }
 rod(h,teal,[-4.7,-8,0],[4.7,-8,0],.52)
 cyl(h,bark,0,10.21,0,2.11,2.13,3.23,12)
 rim(h,mint,0,10.1,0,2.63,.53,false,24)
 let scroll=child(h,0,-.42,0,0,.13)
 box(scroll,cream,0,0,0,10.34,8.03,.42)
 for(let i of sides)cyl(scroll,gold,i*5,0,0,.73,.73,9.11,14)
 curve(scroll,coral,[[-4,-2,.43],[-2.44,.25,.43],[1.3,-.4,.43],[3,1.74,.43]],.14,18)
 star(scroll,red,3,1.74,.54,1.26,4)
 for(let i of sides){let m=pivot(i*8.44,13,0,'float');bead(m,sky,0,0,0,1.44);bead(m,white,-.52,.51,1.21,.28)}
 }else{
 for(let i of sides){
 rod(p,bark,[0,.69,0],[7.33*i,10,0],2.17,1.34)
 rod(p,bark,[0,3,0],[5.25*i,15,-1.2],1.82,1.25)
 }
 rod(p,bark,[0,0,0],[0,17,0],2.91,1.66)
 round(p,8,5.43,14.22,(q,i)=>ball(q,i%2?green:pine,0,1.14*sin(i*3.6),0,4.61,4.42,4.19,12))
 ball(p,green,0,18,0,5.17,4.72,5.14,14)
 book(p,0,7.1,4.23,15.25,1.62,red)
 for(let i=-4;i<=4;i++){
 let h=3.41+(i+4)%3
 box(p,[gold,blue,cream,coral,teal][(i+4)%5],i*1.46,7.91+h*.5,6.12,1.39,h,2.27,0,i===-4?.08:0)
 box(p,white,i*1.46,8.63,7.27,1.42,.24,.06)
 }
 let k=pivot(0,18,0,'ring')
 round(k,4,9.23,0,(q,j)=>plume(q,0,2.31*sin(j*4),0,-.71,4.38,j%2?gold:white))
 }
 }else if(f===9){
 wash(p,0,.42,0,8.94,sky)
 if(z===0){
 let h=pivot(-2.01,10.46,0,'bob')
 let a=child(h,0,0,0,0,-.21)
 cyl(a,teal,0,0,0,5.41,6.18,10.72,24)
 for(let y of [-5.1,-4.6,4.68])rim(a,white,0,y,0,5.8-y*.071,.24,false,34)
 rim(a,gold,0,5.49,0,5.43,.47,false,34)
 rim(a,blue,-4.67,1.3,0,4.62,1.04,true,32,pi*1.21,1.16)
 rod(a,teal,[4.41,-3.6,0],[12.04,5.73,0],1.8,.88)
 rod(a,gold,[11.33,4.91,0],[12.74,6.27,0],1.07,2.19)
 disk(a,white,0,-.06,5.61,3.52,.57)
 dew(a,0,-.64,6.05,1.79,blue)
 for(let j=0;j<6;j++)dew(h,14.1-.47*j,2.11-2.06*j,0,.61-j*.046,j%2?teal:sky)
 jets(p,0,.53,0,8.4,sky,5)
 }else if(z===1){
 for(let i=0;i<4;i++){
 let y=4+i*3.33,r=8-i*1.28,x=(i%2?1:-1)*1.18,Z=1-i*1.52
 cyl(p,i%2?ice:white,x,y*.5,Z,r,r+.14,y,24)
 wash(p,x,y+.01,Z,r)
 for(let k=-3;k<=3;k++){
 let h=child(p,x,y,Z,.31*i-.43,.02)
 curve(h,k%2?sky:teal,[[k*.56,.02,r-.44],[k*.61,.08,r],[k*.58,-1,r+.63],[k*.61,-3.92,r+.89]],.36,12)
 }
 }
 rainbow(p,0,12.73,-3.81,10.86,[coral,orange,lemon,green,sky,blue,plum],.43)
 let k=pivot(0,17.4,-1.22)
 bead(k,gold,0,0,0,2.71);wheel(k,12,q=>box(q,lemon,0,3.5,0,.47,1.31,.53))
 }else if(z===2){
 rainbow(p,0,9.23,0,11.23,[grape,blue,sky,mint,white,gold],.56)
 for(let i of sides){
 for(let j=0;j<6;j++)rod(p,[grape,blue,sky,mint,white,gold][j],[i*(11.23-1.12*j),0,0],[i*(11.23-1.12*j),9.29,0],.56)
 jets(p,i*6.22,.42,0,3.86,sky,5)
 }
 let moon=pivot(0,9.41,.4,'float')
 crescent(moon,0,.31,0,5.22,lemon,1.16)
 star(moon,white,2.22,-.05,.45,1.62)
 for(let i=-2;i<=2;i++)dew(moon,i*1.34,-5.23+.41*(i%2),0,.4,mint)
 }else if(z===3){
 tower(p,0,0,5.51,18.31,coral,blue,false)
 let path=[]
 for(let j=0;j<81;j++){
 let a=j*.227,r=6.43-j*.021
 path.push([sin(a)*r,1.23+j*.174,cos(a)*r])
 }
 curve(p,coral,path,.88,91)
 curve(p,white,path.map(([x,y,z])=>[x,y+.89,z]),.13,87)
 cyl(p,teal,0,19.43,0,3.33,3.33,4,20)
 cyl(p,red,0,22.61,0,.39,4.97,3.51,18)
 spire(p,0,24.13,0,3.15,gold)
 const h=pivot(0,19.37,0,'ring')
 for(let i of sides){
 disk(h,lemon,0,0,i*3.34,1.64,1.45)
 for(let j=0;j<3;j++)star(h,gold,0,0,i*(4.44+2.23*j),1.09-j*.18,4)
 }
 }else{
 rainbow(p,0,10.01,-3.52,12.11,[coral,orange,lemon,green,mint,blue,plum],.37)
 for(let i of sides){
 rod(p,pine,[i*9.65,.1,-3.42],[i*9.65,10,-3.42],2.38,2.51,10)
 rod(p,bark,[i*6,.22,.64],[i*.8,10.59,.64],1.13,.63)
 jets(p,i*7.4,.48,2.23,4,sky,5)
 }
 let q=pivot(0,10.61,2.33)
 for(let z of [-.84,.85])rim(q,bark,0,0,z,8.71,.54,true,48)
 wheel(q,16,(k,i)=>{
 box(k,bark,0,4.2,0,.54,8.44,.6)
 box(k,i%2?pine:teal,0,8.87,0,2.24,1.92,2.74,0,.46)
 box(k,mint,0,9.36,1.45,1.64,.18,.16,0,.46)
 bead(k,gold,0,8.67,1.47,.31)
 })
 disk(q,nav,0,0,0,2.36,3.3)
 disk(q,gold,0,0,1.82,1.97,.41)
 star(q,white,0,0,2.13,1.61)
 for(let i of sides){leaf(p,i*7.41,.32,3.82,-i*.78,6,i>0?mint:green);leaf(p,i*7.01,.43,2.1,-i*.06,5,green)}
 }

 // END OF MODELS
 }
 return g
}
export const towerId=id=>'h_'+codex(id)
export const sculptures=stories.filter(s=>newTerrain(s.id)).map(s=>({id:towerId(s.id),name:s.landmark,category:'旅の建築',make:()=>makeMonument(s.id)}))
const editions=new WeakMap()
export function raiseMonument(root,id,lib,pack,x,y,z){
 let key=towerId(id),parts=editions.get(lib[key])
 if(!parts){
 const details=[],staticBody=makeMonument(id,details)
 parts=[{body:staticBody,x:0,y:0,z:0,motion:''},...details].map(({body,x,y,z,motion})=>{
 let m=pack({id:key,name:stories[id].landmark,category:'旅の建築',make:()=>body})
 m.position.set(x,y,z)
 if(motion)m.userData.motion=motion
 m.userData.sculpture=id
 return m
 })
 editions.set(lib[key],parts)
 }
 for(let m of parts){
 let q=m.clone()
 q.position.x+=x;q.position.y+=y;q.position.z+=z
 root.add(q)
 }
}

