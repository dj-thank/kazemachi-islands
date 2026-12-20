import * as T from 'three'
export const tau=Math.PI*2,cos=Math.cos,sin=Math.sin,pi=Math.PI
export const C={ink:0x183452,nav:0x334677,white:0xfffefa,pearl:0xeef7ff,ice:0xc4e3ff,lilac:0x9db1ef,red:0xff4039,coral:0xff6660,orange:0xff8626,gold:0xffbb11,lemon:0xffeb4a,blue:0x3187f2,teal:0x08bcbe,mint:0x45edca,green:0x66c64e,pink:0xfa5296,plum:0x8a55e8}
const {ink,nav,white,pearl,ice,lilac,red,coral,orange,gold,lemon,blue,teal,mint,green,pink,plum}=C
export const hues=[red,orange,gold,teal,blue,pink,green,plum],inks=[ink,nav,blue]
export const group=()=>new T.Group(),V=(...a)=>new T.Vector3(...a)
const mats=new Map()
export function place(p,m,x=0,y=0,z=0,ry=0,rz=0,rx=0){m.position.set(x,y,z);m.rotation.set(rx,ry,rz,'YXZ');p.add(m);return m}
function mesh(p,g,c,...a){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.74}));return place(p,new T.Mesh(g,mats.get(c)),...a)}
const unit=new T.BoxGeometry()
export function box(p,c,x,y,z,w,h,d,...r){let m=mesh(p,unit,c,x,y,z,...r);m.scale.set(w,h,d);return m}
export function ball(p,c,x,y,z,w,h=w,d=w,n=16){let m=mesh(p,new T.SphereGeometry(1,n,Math.round(n*.625)),c,x,y,z);m.scale.set(w,h,d);return m}
export function cyl(p,c,x,y,z,t,b,h,n=32,...r){return mesh(p,new T.CylinderGeometry(t,b,h,n),c,x,y,z,...r)}
export function rim(p,c,x,y,z,r,w,vert=false,n=64,len=tau,angle=0){let m=mesh(p,new T.TorusGeometry(r,w,7,n,len),c,x,y,z);m.rotation.set(vert?0:pi/2,0,angle);return m}
export function arc(p,c,y,r,w,a,b,h=.09,n=56){let s=new T.Shape();s.absarc(0,0,r+w/2,a,b,false);s.absarc(0,0,r-w/2,b,a,true);s.closePath();return mesh(p,new T.ExtrudeGeometry(s,{depth:h,curveSegments:Math.max(3,Math.ceil(n*(b-a)/tau)),bevelEnabled:false}),c,0,y+h/2,0,0,0,pi/2)}
export function rod(p,c,a,b,r,t=r,n=8){let u=V(...a),v=V(...b),d=v.clone().sub(u),m=cyl(p,c,...u.add(v).multiplyScalar(.5).toArray(),t,r,d.length(),n);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}
export function curve(p,c,points,w,n=22){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(t=>V(...t))),n,w,6,false),c)}
export function plate(p,c,pts,z,d=.08,bevel=0){let s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));s.closePath();return mesh(p,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2}),c,0,0,z)}
function radial(p,n,r,y,fn,offset=0){for(let i=0;i<n;i++){let a=i*tau/n+offset;fn(place(p,group(),r*sin(a),y,r*cos(a),a),i,a)}}
export const architecture=[]
function asset(id,name,fn,category='街と建築'){architecture.push({id,name,category,make:()=>{let p=group();fn(p);return p}})}
asset('atoll','真珠貝の浮島',p=>{
 // Unit island. Upper surface at y=0.
 cyl(p,white,0,-.034,0,1,.99,.068,96);cyl(p,ice,0,-.114,0,.978,.88,.105,96)
 let profile=[[.001,-.81],[.15,-.785],[.33,-.704],[.55,-.58],[.72,-.414],[.86,-.25],[.94,-.10]].map(a=>new T.Vector2(...a))
 mesh(p,new T.LatheGeometry(profile,72),pearl)
 for(let [y,r,w,c] of [[-.064,.99,.008,nav],[-.08,.98,.012,white],[-.15,.91,.031,lilac],[-.18,.91,.009,ink],[-.42,.714,.012,white],[-.71,.325,.017,blue],[-.765,.196,.025,white]])rim(p,c,0,y,0,r,w,false,88)
 rim(p,ice,0,.001,0,.925,.007,false,96);rim(p,nav,0,.003,0,.898,.002,false,96)
 radial(p,64,.862,.00028,(g,i)=>{box(g,i%8?ice:teal,0,0,0,.009,.00046,i%8?.021:.047)});radial(p,72,.951,-.111,(g,i)=>box(g,i%6?nav:red,0,0,0,.027,.035,.017))
 radial(p,32,.71,-.385,(g,i)=>{let m=ball(g,i%4?ice:lilac,0,0,0,.032,.065,.016,8);m.rotation.x=.7})
 radial(p,16,.417,-.634,(g,i)=>{box(g,ice,0,0,0,.023,.006,.155,0,0,-.54);ball(g,teal,0,.013,.088,.022,.022,.022,7)})
 cyl(p,ice,0,-.818,0,.17,.07,.1);cyl(p,nav,0,-.877,0,.075,.075,.018);ball(p,teal,0,-.893,0,.048,.065,.048)
})
asset('crown','琺瑯の回廊',p=>{
 cyl(p,white,0,1.88,0,11.7,12,3.76,96);cyl(p,nav,0,2.04,0,11.9,11.9,2.3,96)
 for(let [y,r,c,w] of [[.03,12.36,ink,.14],[.23,12.4,white,.2],[.48,12.18,red,.135],[.75,12.1,ice,.115],[3.25,12.03,ice,.18],[3.42,12.24,gold,.13],[3.73,12.38,white,.2],[3.94,12.32,ink,.049]])rim(p,c,0,y,0,r,w,false,96)
 radial(p,40,11.95,0,(q,i)=>{
 let c=hues[(i*5+1)%8];box(q,white,.935,2,0,.26,2.54,.43)
 box(q,c,0,1.91,0,1.47,1.96,.18);box(q,ink,0,1.69,.16,1.1,1.65,.15)
 box(q,teal,0,1.55,.26,.92,1.37,.07);box(q,white,0,1.55,.31,.055,1.36,.04);box(q,white,0,2.2,.31,.95,.06,.04)
 for(let k=-2;k<=2;k++)box(q,k%2?white:c,k*.31,2.75,.39,.31,.14,.91,0,0,.32)
 ball(q,white,0,3.11,.27,.15,.15,.09,8)
 for(let j of [-1,1]){box(q,gold,j*.121,1.58,.367,.042,.193,.041);box(q,white,j*.64,1.37,.23,.046,.83,.058)}
 box(q,ice,0,.897,.373,1.32,.073,.52);box(q,nav,0,.946,.492,.896,.044,.249)
 for(let k=-2;k<=2;k++)box(q,k%2?white:c,k*.31,2.516,.816,.303,.193,.053)
 })
 cyl(p,pearl,0,4.03,0,12.49,12.49,.17,96);rim(p,teal,0,4.13,0,11.74,.044)
})
asset('organ','雲のパイプオルガン',p=>{
 cyl(p,ice,0,.69,0,8.8,9.4,1.38,72);cyl(p,white,0,1.43,0,9.46,9.46,.19,72);rim(p,nav,0,1.25,0,9.31,.13)
 radial(p,30,7.44,1.46,(q,i,a)=>{
 const h=2.4+Math.sin(a)**2*5.7+(1-Math.cos(a))*4.3+1.7*Math.sin(a*8)**2,c=[teal,ice,blue,nav,ice][i%5]
 cyl(q,white,0,h*.5,0,.56,.67,h,14)
 for(let d of [.52,.81])cyl(q,c,0,h-d,0,.596,.596,.18,14)
 cyl(q,c,0,h,0,.762,.56,.38,14);cyl(q,ink,0,h+.2,0,.6,.6,.02,14);rim(q,white,0,h+.2,0,.716,.068,false,16)
 for(let j of [-1,1]){box(q,ice,j*.23,h/2,.53,.053,Math.max(.26,h-2.4),.071);box(q,gold,j*.213,h-1.44,.606,.048,.581,.064)}
 cyl(q,nav,0,.24,0,.694,.724,.22,14);cyl(q,gold,0,.48,0,.69,.69,.099,14)
 box(q,nav,0,h-1.42,.556,.47,.47,.06);box(q,gold,0,h-1.58,.62,.47,.094,.1)
 if(i%2==0){cyl(q,gold,0,h+1,0,.04,.04,1.8,6);ball(q,red,0,h+1.98,0,.17,.24,.17,8)}
 })
 cyl(p,nav,0,6.7,0,2.54,5.8,11,36);cyl(p,white,0,6.73,0,2.83,5.1,11.2,12)
 for(let i=0;i<6;i++)rim(p,i%2?gold:red,0,2.9+i*1.45,0,4.69-i*.3,.15,false,48)
})
asset('rose','八色の風読み車',p=>{
 // swept, scalloped wind turbine. Origin at axle.
 for(let [r,w,c,z] of [[8.3,.11,nav,-.78],[8.72,.066,gold,-.77],[6.9,.24,white,-.7],[6.8,.089,teal,-.45],[3.38,.2,nav,-.49]])rim(p,c,0,0,z,r,w,true,96)
 for(let i=0;i<8;i++){
 let q=place(p,group(),0,0,0,0,i*pi/4),c=[red,orange,gold,teal,blue,plum,pink,coral][i]
 let s=new T.Shape();s.moveTo(-.58,1.55);s.bezierCurveTo(-1,4.4,-.96,7.15,2.8,9.35);s.bezierCurveTo(2.22,7.11,4.7,6.62,3.32,5.46);s.quadraticCurveTo(1,4.33,.46,1.55);s.closePath()
 mesh(q,new T.ExtrudeGeometry(s,{depth:.39,bevelEnabled:true,bevelSize:.085,bevelThickness:.08,bevelSegments:2,curveSegments:14}),c)
 plate(q,white,[[-.54,3.25],[-.36,5.78],[.65,7.47],[2.21,8.86],[.69,6.7]],.421,.02)
 plate(q,lemon,[[.4,4.45],[1.51,5.53],[3.12,5.86],[2.33,6.68],[1.4,6.19]],.426,.025)
 for(let j=0;j<4;j++)ball(q,white,.835+j*.214,4.534+.294*j,.476,.073,.073,.034,9)
 curve(q,white,[[0,1.8,.56],[.37,4.7,.55],[1.69,7.72,.56]],.06,11)
 ball(q,ink,0,8.28,-.77,.23,.23,.19,10);ball(q,white,0,8.28,-.54,.12,.12,.08,8)
 for(let k=0;k<6;k++){let a=k*pi/24;box(q,k===0?red:nav,8.99*sin(a),8.99*cos(a),-.71,.08,k==0?.63:.21,.18,0,-a)}
 }
 for(let i=0;i<32;i++){let a=i*pi/16;ball(p,i%2?gold:ink,2.076*sin(a),2.076*cos(a),.901,.073,.073,.066,9)}
 for(let [r,z,c] of [[2.42,.56,ink],[2.21,.73,white],[1.94,.88,gold],[1.52,1,nav]])cyl(p,c,0,0,z,r,r,.24,64,0,0,pi/2)
 let st=[];for(let i=0;i<16;i++){let a=i*pi/8,r=i%2?.46:i%4?.99:1.43;st.push([r*sin(a),r*cos(a)])}plate(p,white,st,1.12,.114,.02)
 ball(p,teal,0,0,1.25,.43,.43,.27,20);rim(p,orange,0,0,1.1,1.63,.066,true)
})
asset('spire','ひばりの鐘楼',p=>{
 cyl(p,white,0,3.57,0,.93,1.32,7.14,12);cyl(p,nav,0,6.94,0,1.11,1.19,1.73,12)
 radial(p,8,1.09,7,(q,i)=>{box(q,white,0,0,0,.18,1.75,.26);box(q,gold,.35,0,-.15,.11,1,.18)})
 for(let y of [1.2,5.92,7.83]){rim(p,red,0,y,0,1.29,.14,false,16);rim(p,gold,0,y-.24,0,1.27,.069,false,16)}
 cyl(p,teal,0,9.15,0,.1,1.47,2.57,16);cyl(p,nav,0,10.88,0,.039,.049,1.87,8);ball(p,gold,0,10.46,0,.29)
 radial(p,12,1.35,0,(q,i)=>{box(q,white,0,5.51,0,.17,.45,.31);box(q,teal,0,.76,-.061,.316,.53,.102);rod(q,gold,[0,7.9,.049],[0,10.47,-1.27],.039,.019,6)})
 cyl(p,gold,0,6.82,0,.35,.694,1.03,18);ball(p,gold,0,6.26,0,.181)
 plate(p,coral,[[0,11.12],[0,11.97],[1.68,11.53]],0,.045)
 radial(p,6,1.1,3.92,(q,i)=>{box(q,blue,0,0,0,.3,1.7,.13);box(q,white,0,0,.1,.07,1.7,.06)})
})
asset('schooner','風切りの大帆',p=>{
 rod(p,nav,[0,0,0],[3,17,0],.24,.095,9)
 for(let j=0;j<2;j++){
 let pts=[],ix=[],co=[]
 for(let v=0;v<=12;v++)for(let u=0;u<=10;u++){
 let s=u/10,t=v/12,b=j?1-t:1-Math.pow(t,2.8),x=3*t+(j?-4:7)*b*s
 pts.push(x,1+15*t+1.25*sin(pi*s)*(1-t),1.9*sin(pi*s)*b)
 if(v&&u){let i=v*11+u;ix.push(i-12,i-1,i,i-12,i,i-11)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(j?ix:ix.reverse());g.computeVertexNormals()
 mesh(p,g,j?gold:white);let h=g.clone();h.setIndex([...g.index.array].reverse());h.computeVertexNormals();mesh(p,h,j?orange:ice)
 for(let k=0;k<3;k++){let arr=[];for(let i=0;i<=10;i++){let t=i/10,b=j?1-t:1-t**2.8,s=[1,.91,.68][k];arr.push([3*t+(j?-4:7)*b*s,1+15*t+1.25*sin(pi*s)*(1-t),1.9*sin(pi*s)*b])}curve(p,[nav,coral,teal][k],arr,[.075,.16,.057][k])}
 }
 for(let i=0;i<12;i++){let y=1+15*i/12,x=3*i/12;rim(p,gold,x,y,0,.21,.044,false,10)}
 curve(p,ink,[[3,17,0],[5.69,9.22,-.112],[7,1,0]],.035)
 curve(p,teal,[[3,17,0],[-1.91,6.4,-.12],[-4,1,0]],.037)
 ball(p,gold,3,17,0,.32);plate(p,red,[[3,16.98],[6,16.38],[3.9,16.21],[3,16.02]],0,.05)
})
asset('terrazzo','彩釉の港町',p=>{
 for(let i=0;i<11;i++){
 let a=i*2.4,r=Math.sqrt(i)*.63,x=r*sin(a),z=r*cos(a),h=1.8+1.54*cos(i*5)**2+(i<3?1.8:0),c=hues[i%8]
 let g=place(p,group(),x,0,z,a)
 cyl(g,white,0,h*.5,0,.52,.6,h,10);cyl(g,c,0,h,0,.68,.68,.24,10)
 if(i%2)ball(g,c,0,h+.187,0,.59,.66,.59,12);else cyl(g,c,0,h+.49,0,.1,.65,.8,10)
 for(let j=0;j<3;j++)cyl(g,j==2?c:nav,0,h-.4-.56*j,0,.556+.015*j,.556+.015*j,.21,10)
 for(let d=0;d<8;d++){let a=d*pi/4;box(g,white,.567*sin(a),h-.927,.567*cos(a),.072,1.53,.083,a)}
 cyl(g,ice,0,.209,0,.636,.664,.378,10)
 if(i%3===0){cyl(g,ink,0,h+.99,0,.026,.028,1.3,5);ball(g,gold,0,h+1.63,0,.11,.14,.11,6)}
 }
})
asset('ribbon','音階環状線',p=>{
 for(let j=0;j<4;j++){let n=[17,29,39,65][j],r=16+j*2.64
 for(let i=0;i<n;i++){let a=i*tau/n,b=a+tau/n*(.53+.402*Math.abs(sin(i*17+j)));if(i%7===4&&j%2)continue
 arc(p,[teal,blue,plum,pink,coral,orange,gold,mint][Math.floor(i*8/n+j)%8],.8*j,r,[1.44,.87,.49,.26][j],a,b,.29,92);if(j<2)for(let k=0;k<8;k++){let q=a+(b-a)*(k+.5)/8;box(p,k%4?white:nav,r*cos(q),.8*j+.154,r*sin(q),k%4?.43:.73,.028,.049,-q)}
 }
 rim(p,j%2?teal:nav,0,.8*j-.21,0,r-.46,.029,false,128)
 }
},'空と航路')
asset('meridian','世界時の水平線',p=>{
 for(let i=0;i<108;i++){
 let a=tau*i/108;arc(p,i%13==6?ink:i%7==0?orange:red,0,132,1.45,a,a+.057,1.72,164)
 let g=place(p,group(),132*cos(a),0,132*sin(a),-a)
 for(let j=0;j<5;j++){let h=1+((i*19+j*23)%37)**1.2*.142;box(g,[ice,pearl,lilac,white,blue,teal][(i+j)%6],0,h/2+.92,j*1.43-2.73,1.6,h,1.32)}
 if(i%3===0){box(g,white,-.796,.03,0,.174,.84,4.52);box(g,orange,-.911,.08,0,.078,.484,3.44)}box(g,ink,0,-1.45,0,1.5,i%6===0?2:.65,.34)
 }
 rim(p,nav,0,-2.17,0,132,.153,false,260);rim(p,teal,0,3.25,0,130,.061,false,270)
},'空と航路')
