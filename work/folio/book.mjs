import * as T from 'three'
import {Yard} from '../footfall/studio/dockyard.mjs'

// An entirely constructed pop-up city: every moving element belongs to a page.
// Coordinates are metres, +Y up, +Z the fore-edge facing the audience.
const PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos
const col={paper:0xffefd1,edge:0xe5caa3,ink:0x183e65,leather:0x12304b,gold:0xeeb951,bright:0xffdb79,water:0x126883,foam:0x75ead6,teal:0x18a8a3,turq:0x4cd5be,coral:0xe86255,rose:0xc74862,blue:0x326dae,indigo:0x545185,ochre:0xe9a855,white:0xfff8e8,dark:0x163748,glass:0x284c6c,leaf:0x398b73}
const clamp=(v)=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)},V=(...p)=>new T.Vector3(...p)
const cache=new Map()
function cached(k,fn){if(!cache.has(k))cache.set(k,fn());return cache.get(k)}
function group(p,name,x=0,y=0,z=0){const g=new T.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g}
function arch(w,h){return cached(`arch${w},${h}`,()=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-w/2);s.absarc(0,h-w/2,w/2,0,PI,false);s.lineTo(-w/2,0);return new T.ShapeGeometry(s,16)})}
function rounded(w,h,d,r=.12){return cached(`round${w},${h},${d},${r}`,()=>{const s=new T.Shape(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,steps:1,curveSegments:4});g.rotateX(-PI/2);return g})}

export function createBook(parent,options={}){
 const root=group(parent,'The tidal folio / pop-up water city')
 const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.08,side:T.DoubleSide})
 const gold=new T.MeshStandardMaterial({vertexColors:true,roughness:.29,metalness:.72,side:T.DoubleSide})
 const waterMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.28,side:T.DoubleSide})
 const moving=[],pages=[],towns=[],boats=[],wheels=[],vanes=[],banners=[],lamps=[],fish=[]
 function mesh(p,name,fn,mat=paint){const b=new Yard();fn(b);const m=b.mesh(mat,name);m.castShadow=true;m.receiveShadow=true;p.add(m);return m}
 function round(b,c,x,y,z,w,h,d,r=.12){b.in(x,y,z,0,q=>q.push(rounded(w,h,d,r),c))}
 function archWindow(b,x,y,z,w,h,ry=0){b.in(x,y,z,ry,q=>{q.push(arch(w,h),col.gold);q.in(0,.09,.012,0,a=>a.push(arch(w*.74,h-.16),col.glass));q.rod(col.bright,[0,.1,.024],[0,h-.12,.024],.026);q.rod(col.bright,[-w*.31,h*.47,.024],[w*.31,h*.47,.024],.022)})}
 function dome(b,c,x,y,z,r,h){b.in(x,y,z,0,q=>{q.lathe(col.paper,[[r*1.08,0],[r*1.08,.13],[r,.18]],48);q.lathe(c,[[r,0],[r*.99,h*.2],[r*.91,h*.46],[r*.69,h*.72],[r*.35,h*.9],[.04,h]],64);for(let i=0;i<12;i++){const a=i*TAU/12;const coords=[];for(let j=0;j<=10;j++){const t=j/10,rr=r*Math.cos(t*PI/2);coords.push([S(a)*rr,h*S(t*PI/2),C(a)*rr])}q.path(col.gold,coords,.025,24,5)}q.cyl(col.gold,0,h+.2,0,.035,.08,.55,12);q.ball(col.bright,0,h+.5,0,.10)})}
 function roof(b,c,x,y,z,w,d,h){b.in(x,y,z,0,q=>{q.box(col.paper,0,.02,0,w+.2,.14,d+.2);const a=w/2+.07,zz=d/2+.07;const g=new T.BufferGeometry();const pts=[-a,0,-zz,a,0,-zz,0,h,-zz,-a,0,zz,0,h,zz,a,0,zz,-a,0,-zz,0,h,-zz,0,h,zz,-a,0,zz,a,0,-zz,a,0,zz,0,h,zz,0,h,-zz];g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex([0,1,2,3,4,5,6,7,8,6,8,9,10,11,12,10,12,13]);g.computeVertexNormals();q.push(g,c);q.rod(col.gold,[0,h,-zz],[0,h,zz],.055);for(const z0 of [-zz,zz]){q.rod(col.gold,[-a,0,z0],[0,h,z0],.045);q.rod(col.gold,[a,0,z0],[0,h,z0],.045)}for(let t=.22;t<1;t+=.22){const yy=h*t,xx=a*(1-t);q.rod(col.edge,[-xx,yy,-zz],[-xx,yy,zz],.025);q.rod(col.edge,[xx,yy,-zz],[xx,yy,zz],.025)}})}
 function house(p,x,z,w,d,h,c,seed,style=0){
  const g=group(p,'Folded canal house',x,0,z)
  mesh(g,'Cut-paper masonry and ornament',b=>{
   round(b,col.paper,0,0,0,w+.3,.22,d+.3,.08)
   round(b,c,0,.22,0,w,h,d,.12)
   for(const y of [.36,h*.48,h+.16]){round(b,col.paper,0,y,0,w+.15,.12,d+.15,.08);b.box(col.gold,0,y+.08,d/2+.04,w+.18,.035,.04)}
   for(const sx of [-1,1]){b.box(col.paper,sx*(w/2-.1),h/2+.2,d/2+.018,.12,h,.09);b.box(col.gold,sx*(w/2-.18),h/2+.2,d/2+.072,.028,h,.024)}
   for(let yy=.75;yy<h-.35;yy+=1.15)for(let xx=-w/2+.49;xx<w/2-.16;xx+=.9){if(yy<1.7&&Math.abs(xx)<.65)continue;archWindow(b,xx,yy,d/2+.07,.48,.83)}
   for(let yy=.75;yy<h-.4;yy+=1.25)for(const sx of [-1,1])archWindow(b,sx*(w/2+.015),yy,0,.47,.82,sx*PI/2)
   const doorX=0;archWindow(b,doorX,.27,d/2+.08,.7,1.2)
   b.box(col.paper,0,.29,d/2+.26,.96,.18,.5)
   // Shaded balcony, supported brackets and tasseled shop awning.
   if(h>3.6){b.box(col.ink,0,2.05,d/2+.28,w*.73,.12,.65);b.rod(col.gold,[-w*.36,2.55,d/2+.55],[w*.36,2.55,d/2+.55],.035);for(let k=0;k<=5;k++){const u=(k/5-.5)*w*.72;b.rod(col.gold,[u,2.1,d/2+.55],[u,2.55,d/2+.55],.023)}for(const sx of [-1,1])b.rod(col.paper,[sx*w*.27,1.6,d/2],[sx*w*.27,2,d/2+.5],.06)}
   if(style===1)dome(b,col.teal,0,h+.25,0,Math.min(w,d)*.55,1.1)
   else roof(b,[col.teal,col.coral,col.blue,col.ochre,col.rose][seed%5],0,h+.25,0,w,d,.7+w*.24)
   if(seed%3===0){b.cyl(col.paper,-w*.29,h+1.0,-d*.2,.16,.20,1.4,8);b.cyl(col.gold,-w*.29,h+1.76,-d*.2,.23,.25,.12,12)}
   // Triangular paper gussets: the vertical fold and the page tab share an edge.
   // Their foot stays on the printed leaf throughout the opening animation.
   for(const sx of [-1,1])for(const sz of [-1,1]){const a=sx*(w/2+.045),zz=sz*d*.28,hh=Math.min(1.3,h*.25);b.sheet(col.paper,1,1,(u,v)=>[a+sx*u*.48,v*hh*(1-u),zz]);b.rod(col.edge,[a,hh,zz],[a+sx*.48,0,zz],.025)}
  })
  return g
 }
 function bridge(p,s,u,z){
  const g=group(p,'Paper arched footbridge',s*u,0,z)
  mesh(g,'Arch, deck and open balustrades',b=>{
   b.sheet(col.paper,22,2,(a,v)=>[(a-.5)*4.1,.52+S(a*PI)*.95,(v-.5)*1.20])
   for(const zz of [-.62,.62]){const pts=[];for(let i=0;i<=24;i++){const a=i/24;pts.push([(a-.5)*4.1,.55+S(a*PI)*.95,zz])}b.path(col.gold,pts,.07,36,6);b.path(col.gold,pts.map(q=>[q[0],q[1]+.65,q[2]]),.045,36,6);for(let i=0;i<=14;i++){const a=i/14,x=(a-.5)*4.1,y=.55+S(a*PI)*.95;b.rod(col.gold,[x,y,zz],[x,y+.65,zz],.025)}}
   for(const sx of [-1,1]){round(b,col.paper,sx*1.95,0,0,.42,.55,1.4,.08);b.ball(col.gold,sx*1.95,1.28,.62,.11);b.ball(col.gold,sx*1.95,1.28,-.62,.11)}
   for(let i=0;i<19;i++){const a=i/18;b.box(col.edge,(a-.5)*3.9,.54+S(a*PI)*.95,0,.032,.035,1.18)}
  });return g
 }
 function tower(p,x,z,h,c){
  const g=group(p,'Astrolabe bell tower',x,0,z)
  mesh(g,'Tower stone and open belfry',b=>{
   round(b,col.paper,0,0,0,2.1,.32,2.1,.14);round(b,c,0,.3,0,1.65,h-2.0,1.65,.14)
   for(let y=1;y<h-2.4;y+=1.5){round(b,col.paper,0,y,0,1.8,.13,1.8,.08);for(const ry of [0,PI/2,PI,PI*1.5])b.in(0,y+.25,0,ry,q=>archWindow(q,0,0,.84,.6,.93))}
   round(b,col.paper,0,h-1.8,0,2,.22,2,.12)
   for(const xx of [-.7,.7])for(const zz of [-.7,.7]){b.cyl(col.paper,xx,h-.8,zz,.09,.13,1.9,12);b.cyl(col.gold,xx,h+.17,zz,.15,.15,.12,12)}
   b.cyl(col.gold,0,h-.55,0,.32,.46,.55,20);b.ball(col.gold,0,h-.25,0,.1)
   roof(b,col.teal,0,h+.2,0,2.1,2.1,1.4)
   b.cyl(col.gold,0,h+2.05,0,.04,.09,.9,12)
   // The front clock is a real face and hands rather than text.
   b.in(0,h-2.9,.87,0,q=>{q.cyl(col.ink,0,0,0,.48,.48,.07,40,0,0,PI/2);q.tor(col.gold,0,0,.07,.43,.045,true,48);q.rod(col.gold,[0,0,.1],[.27,.22,.1],.045);q.rod(col.gold,[0,0,.1],[-.17,.02,.1],.045);for(let k=0;k<12;k++){const a=k*TAU/12;q.ball(col.paper,S(a)*.34,C(a)*.34,.1,.035)}})
  })
  const vane=group(g,'Turning compass weather vane',0,h+2.55,0)
  mesh(vane,'Wind arrow and swallow',b=>{b.rod(col.gold,[-.8,0,0],[.8,0,0],.04);b.sheet(col.bright,1,1,(u,v)=>[.55+u*.45,(v-.5)*(1-u)*.6,0]);b.sheet(col.coral,1,1,(u,v)=>[-.55-u*.35,(v-.5)*.5,0]);b.ball(col.gold,0,0,0,.09);b.path(col.gold,[[-.2,.05,0],[0,.4,0],[.23,.3,0],[.32,.48,0]],.05,16,6)})
  vanes.push(vane);return g
 }
 function wheel(p,x,z,side){
  const rig=group(p,'Water mill',x,0,z)
  const wh=group(rig,'Turning paddle wheel',0,.92,0)
  mesh(wh,'Carved wheel, axle and wet paddles',b=>{for(const xx of [-.25,.25]){b.in(xx,0,0,PI/2,q=>{q.tor(col.ochre,0,0,0,.91,.085,true,48)});for(let k=0;k<12;k++){const a=k*TAU/12;b.rod(col.ochre,[xx,0,0],[xx,S(a)*.9,C(a)*.9],.055)}}for(let k=0;k<12;k++){const a=k*TAU/12;b.box(col.paper,0,S(a)*.93,C(a)*.93,.65,.16,.34,0,0,a)}b.rod(col.gold,[-.65,0,0],[.65,0,0],.11)})
  mesh(rig,'Mill support rooted on quay',b=>{for(const xx of [-.55,.55]){b.rod(col.ink,[xx,0,-.3],[xx,.92,0],.09);b.rod(col.ink,[xx,0,.3],[xx,.92,0],.09)}})
  wheels.push(wh)
 }
 function boat(p,s,i){
  const g=group(p,'Canal gondola')
  mesh(g,'Painted hull, passengers and canopy',b=>{
   // Stretched oval hull, with curling prows.
   b.in(0,0,0,0,q=>{q.ball(col.coral,0,.03,0,.36,.14,.98);q.ball(col.ink,0,.12,0,.29,.05,.84);q.path(col.gold,[[0,.04,-1.05],[0,.27,-1.18],[0,.4,-1.1]],.035,18,5);q.path(col.gold,[[0,.04,1.05],[0,.24,1.2],[0,.34,1.22]],.035,18,5)})
   for(const zz of [-.34,.34]){b.box(col.ochre,0,.18,zz,.57,.07,.17);b.ball(col.ink,0,.42,zz,.12,.2,.12);b.ball(col.paper,0,.68,zz,.11)}
   for(const xx of [-.29,.29])for(const zz of [-.32,.32])b.rod(col.gold,[xx,.17,zz],[xx,.95,zz],.02)
   b.sheet(i%2?col.teal:col.coral,10,4,(u,v)=>[(u-.5)*.83,.94+S(u*PI)*.13,(v-.5)*.9]);b.rod(col.gold,[.25,.35,.5],[.9,.08,1.2],.028)
  });boats.push({g,s,i});return g
 }
 // A heavy, gilt leather spine remains present at every opening angle.
 mesh(root,'Leather spine',b=>{round(b,col.leather,0,-.48,0,1.7,.7,23.4,.35);for(let z=-9;z<=9;z+=4.5){b.box(col.gold,0,-.10,z,1.65,.12,.23);b.box(col.gold,0,-.68,z,1.6,.08,.23)}},paint)
 mesh(root,'Silk bookmark ribbons',b=>{b.sheet(col.coral,2,18,(u,v)=>[(u-.5)*.48-.35,-.37-S(v*PI)*.23,9+v*4.8]);b.sheet(col.gold,2,18,(u,v)=>[(u-.5)*.2+.22,-.39-S(v*PI)*.28,9+v*4.0])})
 for(const side of [-1,1]){
  const page=group(root,side<0?'Left folio leaf':'Right folio leaf',side*.73,0,0);pages.push({g:page,side})
  const bookPlate=group(page,'Gilt page block')
  mesh(bookPlate,'Leather cover and rounded overhang',b=>{round(b,col.leather,side*9.7,-.45,0,19.7,.40,23.1,.32);round(b,col.gold,side*9.7,-.08,0,19.5,.085,22.9,.25);round(b,col.paper,side*9.7,0,0,19.05,.54,22.45,.18)})
  mesh(bookPlate,'Layered fore-edge and cover tooling',b=>{
   for(let y=.08;y<.53;y+=.052){b.box(col.edge,side*19.24,y,0,.018,.012,22);for(const z of [-11.18,11.18])b.box(col.edge,side*9.7,y,z,18.6,.012,.018)}
   // Raised gilt frame outside the book, legible when the folio is closed.
   for(const x of [side*.4,side*19.0])b.box(col.gold,x,-.465,0,.13,.08,21.8)
   for(const z of [-10.8,10.8])b.box(col.gold,side*9.7,-.465,z,18.7,.08,.13)
   for(const z of [-9.9,9.9])for(const x of [side*1.2,side*18.2]){b.in(x,-.47,z,0,q=>{q.tor(col.gold,0,0,0,.43,.055,false,32);q.ball(col.gold,0,0,0,.15,.05,.15)})}
   // Celestial compass medallion embossed on each exterior cover.
   const x=side*9.7;for(const r of [3.4,3.65,3.9])b.tor(col.gold,x,-.49,0,r,.035,false,80)
   for(let k=0;k<16;k++){const a=k*TAU/16,r=k%2?2.5:3.4;b.rod(col.gold,[x+S(a)*.75,-.51,C(a)*.75],[x+S(a)*r,-.51,C(a)*r],k%2?.035:.065)}
   b.tor(col.gold,x,-.50,0,.8,.10,false,48);b.ball(col.gold,x,-.53,0,.49,.055,.49)
   // Wide decorative spear petals give the closed cover a readable silhouette.
   for(let k=0;k<8;k++){const a=k*TAU/8;const r=2.95;const coords=[V(x+S(a)*1.0,-.545,C(a)*1.0),V(x+S(a-.15)*1.85,-.545,C(a-.15)*1.85),V(x+S(a)*r,-.545,C(a)*r),V(x+S(a+.15)*1.85,-.545,C(a+.15)*1.85)];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords.flatMap(q=>q.toArray()),3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();b.push(g,k%2?col.gold:col.bright)}
   // Symmetric scrollwork and gold leaves, embossed on the outer leather.
   for(const sx of [-1,1])for(const sz of [-1,1]){
    const cx=x+sx*5.8,cz=sz*7.6,pts=[];for(let k=0;k<=35;k++){const t=k/35,a=t*PI*2.35,r=1.35*(1-t)+.10;pts.push([cx+sx*C(a)*r,-.53,cz+sz*S(a)*r])}b.path(col.gold,pts,.045,42,5)
    b.path(col.gold,[[x+sx*3.05,-.53,sz*3],[x+sx*4.2,-.53,sz*4.3],[cx-sx*.6,-.53,cz-sz*1.1],[cx+sx*1.3,-.53,cz]],.045,32,5)
    for(let j=0;j<4;j++){const xx=x+sx*(3.7+j*.52),zz=sz*(4.1+j*.72);b.ball(col.gold,xx,-.535,zz,.18,.035,.43)}
    b.tor(col.gold,cx,-.53,cz,1.7,.025,false,48)
   }
  },gold)
  mesh(page,'Illustrated marbled paper and gold rule',b=>{
   for(const u of [.45,18.9])b.box(col.gold,side*u,.552,0,.035,.012,21.4)
   for(const z of [-10.68,10.68])b.box(col.gold,side*9.68,.552,z,18.45,.012,.035)
   // Ocean-chart swirls and compass roses are geometry inlaid in the paper.
   for(let i=0;i<20;i++){const u=.9+(i%5)*4.0,z=-9.6+Math.floor(i/5)*6.1;const coords=[];for(let k=0;k<=25;k++){const a=k/25*PI*1.6;coords.push([side*(u+.6*C(a)),.557,z+.6*S(a)])}b.path(i%3===0?col.gold:col.edge,coords,.018,28,4)}
   for(const z of [-9.5,8.8]){b.tor(col.gold,side*16.8,.563,z,.75,.018,false,48);for(let k=0;k<8;k++){const a=k*TAU/8;b.rod(col.gold,[side*16.8,.567,z],[side*16.8+S(a)*.65,.567,z+C(a)*.65],.014)}}
  })
  const town=group(page,'City rising from paper',0,.58,0);towns.push({g:town,side})
  mesh(town,'Inlaid turquoise canal',b=>{
   b.box(col.water,side*9.0,.025,0,3.6,.055,20.1)
   for(const u of [7.14,10.86]){b.box(col.gold,side*u,.08,0,.10,.12,20.2);b.box(col.paper,side*(u+(u<9?-.25:.25)),.12,0,.47,.24,20.2)}
   for(let z=-9.2;z<=9.2;z+=.8)for(const u of [6.84,11.16])b.box(col.edge,side*u,.252,z,.40,.012,.025)
   for(let j=0;j<31;j++){const z=-9.7+j*.64;b.box(col.foam,side*(8.0+(j%4)*.47),.06,z,.22+(j%3)*.12,.012,.025)}
  },waterMat)
  mesh(town,'Quay paving, stair landings and mooring rings',b=>{
   for(const u of [3.45,14.55])for(const z of [-7.8,-2.1,3.6,8.1]){round(b,col.ink,side*u,0,z,4.6,.12,4.8,.12);for(let k=0;k<6;k++)b.box(col.edge,side*u,.125,z-2.0+k*.8,4.3,.014,.028)}
   for(let z=-8.7;z<10;z+=2.6)for(const u of [6.85,11.15]){b.cyl(col.ink,side*u,.48,z,.09,.12,.6,12);b.tor(col.gold,side*u,.78,z,.14,.032,false,20)}
   for(let i=0;i<4;i++){b.box(col.paper,side*9,.12+i*.08,9.98+i*.15,3.5,.13,.30)}
  })
  const positions=[
   [3.8,7.3,2.4,2.4,3.3,0],[3.9,3.6,2.8,2.1,4.3,1],[3.9,-.3,2.6,2.5,5.6,0],[3.8,-4.0,2.8,2.5,6.4,0],
   [14.4,7.3,3.0,2.7,3.9,0],[14.7,3.2,2.8,2.4,4.8,0],[14.4,-.8,3.0,2.6,5.7,1],
   [17.5,5.7,1.8,1.9,3.4,0],[17.5,.8,1.8,2.0,4.3,0],[17.6,-4.0,1.8,2.5,5.9,0],
   [1.7,6.8,1.2,1.8,2.4,0],[1.7,1.8,1.2,1.8,3.0,0]
  ]
  positions.forEach(([u,z,w,d,h,style],i)=>{const c=[col.ochre,col.coral,col.teal,col.blue,col.rose,col.paper][(i+(side>0?2:0))%6];house(town,side*u,z,w,d,h,c,i+(side>0?5:0),style)})
  bridge(town,side,9,4.7);bridge(town,side,9,-2.6)
  wheel(town,side*11.0,1.1,side)
  for(let i=0;i<3;i++)boat(town,side,i)
  // The two halves of the high, perforated paper viaduct meet over the spine.
  mesh(town,'Half of the great folded skybridge',b=>{
   const x0=side*-.73,x1=side*6.7,z=-7.1
   b.box(col.paper,(x0+x1)/2,5.25,z,Math.abs(x1-x0),.28,1.65)
   for(const zz of [z-.85,z+.85]){b.rod(col.gold,[x0,5.9,zz],[x1,5.9,zz],.055);b.rod(col.gold,[x0,5.42,zz],[x1,5.42,zz],.035);for(let k=0;k<16;k++){const xx=x0+(x1-x0)*k/15;b.rod(col.gold,[xx,5.42,zz],[xx,5.9,zz],.025)}}
   const piers=[-.53,2,4.3,6.6]
   for(const u of piers){const x=side*u;round(b,col.paper,x,0,z,.42,5.1,.6,.08);round(b,col.gold,x,3.8,z,.60,.16,.86,.08)}
   for(let j=0;j<piers.length-1;j++)for(const zz of [z-.65,z+.65]){const aa=side*piers[j],bb=side*piers[j+1],pts=[];for(let k=0;k<=24;k++){const t=k/24;pts.push([aa+(bb-aa)*t,3.85+S(t*PI)*1.26,zz])}b.path(col.gold,pts,.11,28,7)}
  })
  if(side<0){tower(town,side*4.15,-9.4,11.5,col.coral);house(town,side*14.3,-6.5,3.9,3.3,7.0,col.ochre,13,1)}
  else{
   const palace=group(town,'Palace of the tidal observatory',13.7,0,-6.5)
   mesh(palace,'Sculpted palace, lantern dome and nested cupolas',b=>{
    round(b,col.paper,0,0,0,5.7,.4,4.7,.18);round(b,col.teal,0,.4,0,5.2,5.8,4.2,.22)
    for(const y of [1.0,3.25,5.9])round(b,col.paper,0,y,0,5.45,.18,4.45,.15)
    for(const x of [-1.8,-.9,0,.9,1.8]){if(x!==0)archWindow(b,x,1.2,2.14,.58,1.45);archWindow(b,x,3.7,2.14,.58,1.5)}archWindow(b,0,.4,2.16,1.23,2.45)
    for(const xx of [-2.05,2.05])for(const zz of [-1.5,1.5]){b.cyl(col.paper,xx,6.6,zz,.45,.54,2.5,20);dome(b,col.coral,xx,7.85,zz,.61,1.0)}
    b.cyl(col.paper,0,6.6,0,1.65,1.78,1.5,32);for(let k=0;k<12;k++){const a=k*TAU/12;b.in(S(a)*1.81,6.2,C(a)*1.81,a,q=>archWindow(q,0,0,0,.45,.82))}dome(b,col.teal,0,7.45,0,2.0,2.8)
    for(const x of [-2.2,2.2])b.rod(col.gold,[x,.4,2.13],[x,6.0,2.13],.055)
    for(let k=0;k<5;k++)b.box(col.paper,0,.08+k*.07,3.35-k*.20,2.3,.14,.5)
   })
   tower(town,3.9,-9.0,8.0,col.blue)
  }
  // Lamplit promenade, striped pavilions and flowers at human scale.
  mesh(town,'Promenade lamps and flower planters',b=>{
   for(const z of [-8.7,-5.1,-.7,2.9,7.9])for(const u of [6.1,11.9]){const x=side*u;b.cyl(col.ink,x,.10,z,.25,.3,.2,16);b.cyl(col.gold,x,1.1,z,.045,.075,2.0,12);b.path(col.gold,[[x,2,z],[x,2.3,z],[x+side*.3,2.35,z],[x+side*.5,2.15,z]],.035,16,5);b.ball(col.bright,x+side*.5,2.04,z,.14,.21,.14);b.cyl(col.ink,x+side*.5,2.27,z,.22,.03,.16,10)}
   for(const z of [6.2,1.4,-4.4])for(const u of [5.65,12.1]){const x=side*u;round(b,col.ochre,x,.12,z,.65,.5,.62,.08);for(let j=0;j<7;j++){const a=j*2.4;b.ball(col.leaf,x+S(a)*.24,.76+(j%3)*.04,z+C(a)*.24,.17,.24,.17);b.ball(j%2?col.coral:col.bright,x+S(a)*.21,1.0+(j%3)*.04,z+C(a)*.21,.105)}}
  })
  for(let i=0;i<5;i++){
   const flag=group(town,'Silk festival pennant',side*(i%2?6.1:11.9),2.8,-7.5+i*3.5)
   mesh(flag,'Pennant cloth',b=>{b.sheet(i%2?col.coral:col.teal,12,4,(u,v)=>[side*u*.9,.3-u*.45+(v-.5)*.52*(1-u*.35),S(u*PI)*.06]);b.rod(col.gold,[0,-.5,0],[0,.48,0],.025)});banners.push({g:flag,phase:i+side*2})
  }
 }
 // Tiny airborne paper gulls orbit above the full spread only after unfolding.
 const flock=group(root,'Living paper gulls')
 for(let i=0;i<6;i++){const g=group(flock,'Folded paper swallow');mesh(g,'Ivory origami wings',b=>{b.sheet(col.paper,1,1,(u,v)=>[(u-.5)*1.05,(1-Math.abs(u-.5)*2)*.15,(v-.5)*.27]);b.rod(col.gold,[0,-.03,-.2],[0,.03,.23],.025)});fish.push({g,i})}
 function tick(t,energy=.6,flare=0){
  const f=clamp(flare),e=clamp(energy)
  // Covers open first. The pleated city can rise only as the cavity permits.
  const a=(1-smooth(f/.88))*PI/2
  for(const p of pages)p.g.rotation.z=p.side*a
  for(const q of towns){const rise=smooth((f-.23)/.77);q.g.scale.y=.001+rise*.999}
  // Vane, waterwheel, gondola and cloth motion remain deterministic under seek.
  wheels.forEach((g,i)=>g.rotation.x=t*(.31+e*.37)*(i%2?-1:1))
  vanes.forEach((g,i)=>g.rotation.y=.4*S(t*.29+i*2.1)+t*.05)
  banners.forEach(({g,phase})=>g.rotation.y=.15*S(t*(2.3+e)+phase))
  boats.forEach(({g,s,i})=>{const phase=t*(.11+e*.035)+i*TAU/3+(s>0?1:0);g.position.set(s*(9+.56*S(phase)),.18,7.9*C(phase));g.rotation.y=Math.atan2(s*.56*C(phase),-7.9*S(phase));g.rotation.z=S(t*1.8+i)*.023})
  flock.visible=f>.72;flock.scale.setScalar(smooth((f-.72)/.28))
  fish.forEach(({g,i})=>{const a=t*.11+i*TAU/6;g.position.set(S(a)*13,12.3+S(t*.7+i)*.5+i*.15,C(a)*7);g.rotation.y=a+PI/2;g.rotation.z=S(t*3.6+i)*.11})
  root.userData.folio={flare:f,rise:smooth((f-.23)/.77),pageAngle:a}
 }
 tick(0,.6,0)
 root.userData.cameraHints={wide:{eye:[35,29,42],aim:[0,5,0],fov:42},canal:{eye:[-9.73,1.55,10.9],aim:[-9.73,3,-7.5],fov:59},palace:{eye:[22,13,14],aim:[12,5,-4],fov:44},clock:{eye:[-8,13,4],aim:[-4.88,9,-9.4],fov:45},closed:{eye:[30,23,37],aim:[0,9,0],fov:42}}
 return {root,tick}
}
