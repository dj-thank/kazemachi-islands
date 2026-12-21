// Kazemachi private homes. No imports, materials, textures, timers or draw calls.
// Call inside the existing house Yard.in(..., scale=k). Units are house-local.
// Keep the existing window panels, doors, foundations and collision envelopes.
const PI=Math.PI,TAU=PI*2,cream=0xffefd1,brass=0xf3bb55,ink=0x315469;
const mix=(a,b,t)=>{
 const r=Math.round((a>>16)*(1-t)+(b>>16)*t);
 const g=Math.round((a>>8&255)*(1-t)+(b>>8&255)*t);
 const c=Math.round((a&255)*(1-t)+(b&255)*t);
 return r<<16|g<<8|c;
};
function gable(b,H,c,edge,rise=1.15,w=3.76,d=3.39){
 const a=Math.atan2(rise,w/2),length=Math.hypot(w/2,rise);
 for(const sign of [-1,1]){
  b.box(c,sign*w/4,H+rise/2,0,length+.08,.13,d,0,-sign*a);
  b.sheet(edge,1,1,(u,v)=>[(u*2-1)*(1-v)*w/2,H+v*rise,sign*(d/2-.05)]);
 }
 b.rod(edge,[0,H+rise+.045,-d/2],[0,H+rise+.045,d/2],.065,5);
}
function hip(b,H,c,edge,rise=1.1){
 b.cyl(c,0,H+rise/2,0,.28,2.57,rise,4,PI/4);
 b.box(edge,0,H+.025,0,3.79,.13,3.4);
}
function dome(b,c,x,y,z,r,h){
 const profile=[];
 for(let j=0;j<=5;j++){
  const a=j*PI/10;profile.push([Math.max(.015,r*Math.cos(a)),y+h*Math.sin(a)]);
 }
 b.in(x,0,z,0,()=>b.lathe(c,profile,12));
}
function triangle(b,c,a,d,e){
 // sheet has a collapsed upper edge, making one exact triangular silhouette.
 b.sheet(c,1,1,(u,v)=>a.map((n,i)=>(n+(d[i]-n)*u)*(1-v)+e[i]*v));
}
function petals(b,c,x,y,z,r,count=6){
 for(let j=0;j<count;j++){
  const a=TAU*j/count;
  b.in(x,y,z,a,()=>b.ball(j%2?c:mix(c,cream,.28),0,.045,r*.65,r*.44,.13,r*.63,6));
 }
 b.ball(brass,x,y+.13,z,r*.22,r*.18,r*.22,6);
}
function mill(b,x,y,z,c,v){
 b.cyl(cream,x,y,z,.19,.26,.55,8);
 b.ball(c,x,y+.18,z+.3,.16,.16,.11,6);
 for(let j=0;j<4;j++){
  const a=PI/4+j*PI/2+v*.09;
  const dx=Math.cos(a),dy=Math.sin(a);
  b.rod(brass,[x,y+.18,z+.28],[x+dx*.87,y+.18+dy*.87,z+.28],.035,4);
  b.box(cream,x+dx*.58,y+.18+dy*.58,z+.3,.62,.22,.055,0,a);
 }
}
function canopy(b,kind,v,c,accent){
 // Existing doors remain readable. Projection is within the old balcony depth.
 for(const sign of [-1,1])b.in(0,0,0,sign<0?PI:0,()=>{
  const y=1.64,z=1.7;
  if(kind===4){
   for(let j=0;j<5;j++)b.ball(j%2?accent:c,(j-2)*.34,y,z,.24,.1,.34,6);
  }else if(kind===5||kind===9){
   b.sheet(c,6,1,(u,t)=>[(u-.5)*2.18,y+.21*Math.sin(u*PI)-t*.16,z-.18+t*.46]);
   b.rod(accent,[-1.09,y-.1,z+.28],[1.09,y-.1,z+.28],.033,4);
  }else if(kind===7){
   b.box(c,0,y+.07,z,2.24,.09,.54);
   for(const x of [-.97,.97])b.rod(accent,[x,1.2,1.565],[x,y+.04,1.94],.033,4);
  }else if(kind===8){
   for(const x of [-.54,.54])b.cyl(c,x,y+.13,z,.03,.38,.33,4,PI/4);
  }else{
   b.box(c,0,y,z,2.12,.1,.51,0,0,.18);
   b.box(accent,0,y-.07,z+.255,2.13,.14,.045);
   if(kind===0||kind===3)for(const x of [-.67,0,.67])b.box(cream,x,y+.034,z,.27,.025,.51,0,0,.18);
  }
  // Small trade-coloured keystone above the doorway, clear of its glazing.
  b.box(accent,0,1.48,1.587,.18,.14,.065);
 });
}

/**
 * town: 1..500; index: existing cnt. `detail` only enables a few larger accents.
 * All ten families have complete roofs, including closed gable ends.
 * Old roof(), old triangular sheets and the generic door awning must be removed.
 */
export function localRoof(b,m,s,paint,shade,accent,detail,town,index){
 const kind=((town-1)*7)%10;
 const seed=(Math.imul(town,73856093)^Math.imul(index+1,19349663)^Math.imul(s+1,83492791))>>>0;
 const v=seed%3,flip=(seed&8)?-1:1;
 const H=1.384*m.stories+.283;
 const warm=mix(paint,cream,.24+v*.08),light=mix(accent,cream,.34),cool=mix(shade,cream,.17);
 const tower=!!m.tower;
 b.box(cool,0,H-.006,0,3.77,.18,3.31);
 b.box(cream,0,H-.1,0,3.69,.07,3.23);
 canopy(b,kind,v,warm,accent);
 if(kind===0){
  // Wind harbour: steep folded terracotta roofs, cream working windwheels.
  const rise=1.05+v*.19;
  gable(b,H+.06,warm,light,rise);
  for(const sign of [-1,1])b.rod(cream,[sign*1.83,H+.16,-1.45],[0,H+rise+.13,-1.45],.045,4);
  const x=tower?0:flip*(v===2?.54:0),y=H+rise+(tower?.78:.45);
  b.cyl(cool,x,y-.22,.18,.38,.46,.74,8);
  mill(b,x,y,.45,accent,v);
  if(detail)b.box(cool,-flip*1.1,H+.78,-.65,.35,.74,.43);
 }else if(kind===1){
  // Observatory: drum houses with gently faceted copper domes and telescopes.
  const drum=tower?.92:.38,r=1.48-v*.1;
  b.cyl(warm,0,H+drum/2,0,1.65,1.77,drum,12);
  b.cyl(cream,0,H+drum,0,1.76,1.76,.12,12);
  dome(b,cool,0,H+drum+.05,0,r,.94+v*.16);
  b.tor(accent,0,H+drum+.08,0,r+.035,.048,false,16,4);
  const y=H+drum+.91+v*.12;
  b.rod(cream,[-.19,y-.11,0],[.62,y+.38,.14],.16,8);
  b.rod(accent,[.52,y+.32,.12],[.78,y+.48,.18],.2,8);
  b.ball(ink,.8,y+.49,.18,.115,.115,.115,6);
  if(detail)b.cyl(brass,-1.15,H+.52,-.6,.035,.1,.8,6);
 }else if(kind===2){
  // Orchard: planted roof terraces, white pergolas and fruit-bearing trees.
  b.box(cool,0,H+.24,0,3.53,.4,3.1);
  b.box(0x90ad6a,0,H+.465,0,3.37,.06,2.95);
  const tx=flip*(.57+v*.13),level=tower?.66:.34;
  b.box(warm,-flip*.52,H+.47+level/2,-.38,1.9,level,1.9);
  b.box(0xa7bf7a,-flip*.52,H+.49+level,-.38,1.97,.08,1.97);
  b.box(cream,tx,H+.57,.55,1.17,.2,1.09);
  b.rod(0x987458,[tx,H+.59,.55],[tx,H+1.51,.55],.09,5);
  b.ball(0x76a66b,tx,H+1.56,.55,.63,.56,.59,8);
  b.ball(0xb3c47a,tx-.25,H+1.79,.43,.42,.38,.39,7);
  for(let j=0;j<3;j++)b.ball(j===v?0xf29c51:0xf7c766,tx+Math.cos(j*2.3)*.43,H+1.52+Math.sin(j*1.4)*.24,.98,.12,.13,.12,6);
  for(const x of [-1.36,-.34])b.rod(cream,[x,H+.51,-.91],[x,H+1.34,-.91],.043,4);
  for(let j=0;j<3;j++)b.box(cream,-.85,H+1.35,-1.2+j*.3,1.34,.065,.07);
 }else if(kind===3){
  // Water lighthouse: blue hipped roofs with little balcony lantern houses.
  hip(b,H+.08,cool,cream,.87);
  const x=v===1?flip*.49:0,base=H+.92,h=tower?1.3:.74;
  b.cyl(warm,x,base+h/2,0,.46,.62,h,8);
  b.cyl(cream,x,base+h*.42,0,.57,.61,.16,8);
  b.cyl(cool,x,base+h+.05,0,.86,.86,.15,10);
  b.cyl(0xb9e2db,x,base+h+.42,0,.46,.46,.64,8);
  for(let j=0;j<4;j++){
   const a=j*PI/2+PI/4;
   b.rod(cream,[x+Math.sin(a)*.45,base+h+.1,Math.cos(a)*.45],[x+Math.sin(a)*.45,base+h+.77,Math.cos(a)*.45],.04,4);
  }
  b.cyl(accent,x,base+h+.94,0,0,.72,.43,8);
  b.cyl(cream,x,base+h+1.2,0,.03,.06,.22,6);
 }else if(kind===4){
  // Flower market: broad roof blossoms, not generic cones with flowers added.
  hip(b,H+.04,cool,light,.65);
  const y=H+.38+(tower?.36:0),n=6+v;
  for(let j=0;j<n;j++){
   const a=j*TAU/n;
   b.in(0,y,0,a,()=>b.sheet(j%2?warm:light,3,3,(u,t)=>{
    const r=.13+t*1.62,width=Math.sin(t*PI*.9)*.83;
    return [(u-.5)*width*2,.7*(1-t)+.35*Math.sin(t*PI)-.12*Math.abs(u-.5),r];
   }));
  }
  b.cyl(accent,0,y+.73,0,.21,.57,.34,8);
  if(detail||tower)petals(b,mix(paint,cream,.15),0,y+1.03,0,.43,5);
 }else if(kind===5){
  // Music hall: vaulted shell roofs, a cream stave and clustered organ flues.
  const rise=.88+v*.18;
  b.sheet(warm,10,1,(u,t)=>[(u-.5)*3.7,H+.12+Math.sin(u*PI)*rise,(t-.5)*3.35]);
  for(const z of [-1.66,1.66])b.sheet(light,10,1,(u,t)=>[(u-.5)*3.7,H+.12+t*Math.sin(u*PI)*rise,z]);
  for(const z of [-1.15,-.58,0,.58,1.15]){
   b.sheet(cream,10,1,(u,t)=>[(u-.5)*3.7,H+.15+Math.sin(u*PI)*rise,z+t*.035]);
  }
  const base=H+.85;
  for(let j=0;j<3;j++){
   const h=.52+(j===1?.6:0)+(tower?.38:0);
   b.cyl(j%2?light:cool,flip*(.8+j*.24),base+h/2,-.68,.095,.095,h,6);
   b.cyl(brass,flip*(.8+j*.24),base+h,-.68,.13,.13,.09,6);
  }
 }else if(kind===6){
  // Library: stepped bookbinder gables, with book-spine chimney clusters.
  const rise=1.4+v*.16;
  gable(b,H+.08,cool,warm,rise,3.7,3.24);
  for(const sign of [-1,1]){
   for(let j=0;j<4;j++){
    const width=3.73-j*.81,top=H+.43+j*.38;
    b.box(j%2?warm:light,0,top,sign*1.66,width,.4,.17);
    b.box(cream,0,top+.22,sign*1.66,width+.1,.07,.26);
   }
  }
  const base=H+rise*.55;
  for(let j=0;j<3;j++){
   const h=.9+(j===v?.35:0)+(tower?.34:0);
   b.box(j===1?light:warm,(j-1)*.27,base+h/2,-.57,.21,h,.48,0,0,(j-1)*.08);
   b.box(cream,(j-1)*.27,base+h-.16,-.31,.16,.055,.04);
  }
 }else if(kind===7){
  // Ring station: oval loop skylights on terraced roofs, railway rhythm eaves.
  b.box(warm,0,H+.25,0,3.56,.42,3.12);
  b.box(cream,0,H+.48,0,3.69,.12,3.25);
  const y=H+1.01+(tower?.45:0);
  b.cyl(0xa0bfae,0,H+.7,0,1.19,1.19,.45,12);
  for(let j=0;j<8;j++){
   const a=j*TAU/8;
   b.rod(cream,[Math.sin(a)*1.2,H+.49,Math.cos(a)*1.2],[Math.sin(a)*1.2,y+.04,Math.cos(a)*1.2],.04,4);
  }
  b.in(0,0,0,v===1?PI/2:0,()=>{
   b.sheet(cool,16,1,(u,t)=>{
    const a=u*TAU,r=.62+t*.81;
    return [Math.cos(a)*r,y+.35*Math.sin(t*PI),Math.sin(a)*r*.83];
   });
   b.cyl(0xb7d9c7,0,y+.05,0,.67,.67,.13,12);
   b.tor(accent,0,y+.13,0,.67,.055,false,16,4);
  });
  for(const sign of [-1,1])for(let j=0;j<4;j++)b.box(accent,(j-1.5)*.72,H+.17,sign*1.69,.29,.27,.1);
  if(detail||tower){
   b.box(cream,flip*1.15,H+.94,-.72,.46,.76,.48);
   b.cyl(cool,flip*1.15,H+1.42,-.72,0,.43,.27,4,PI/4);
  }
 }else if(kind===8){
  // Crystal district: interlocking low-poly mineral roof facets.
  hip(b,H+.03,light,cool,.48);
  const specs=[[flip*.15,.0,.78,1.55],[flip*-.92,.44,.51,.98],[flip*.85,-.57,.48,1.13]];
  specs.forEach(([x,z,r,h],j)=>{
   const base=H+.36,extra=j===v?.24:0,raise=tower&&j===0?.52:0;
   b.cyl(j===1?warm:cool,x,base+.21,z,r*.82,r,.42,5,j*.35);
   b.cyl(j===2?light:mix(accent,cream,.45),x,base+.42+(h+extra+raise)/2,z,.015,r*.82,h+extra+raise,5,j*.35);
   b.cyl(cream,x,base+.42,z,r*.85,r*.85,.055,5,j*.35);
  });
 }else{
  // Sail harbour: overturned boat roofs, wooden ribs and wide triangular sails.
  const rise=.65+v*.13;
  b.sheet(warm,8,1,(u,t)=>[(u-.5)*3.73,H+.13+Math.sin(u*PI)*rise,(t-.5)*3.3]);
  for(const z of [-1.65,1.65])b.sheet(light,8,1,(u,t)=>[(u-.5)*3.73,H+.13+t*Math.sin(u*PI)*rise,z]);
  for(const z of [-1.45,-.5,.5,1.45])b.sheet(cool,8,1,(u,t)=>[(u-.5)*3.73,H+.16+Math.sin(u*PI)*rise,z+t*.06]);
  const x=flip*.12,base=H+.53,top=base+1.8+(tower?.65:0),bow=x+flip*1.37;
  b.rod(brass,[x,base,.0],[x,top+.14,0],.055,5);
  triangle(b,cream,[x,base+.2,.025],[bow,base+.43,.025],[x,top,.025]);
  triangle(b,light,[x,base+.4,-.03],[x-flip*.77,base+.56,-.03],[x,top-.25,-.03]);
  b.rod(cool,[bow,base+.43,.025],[x,top,.025],.026,4);
  b.rod(cool,[x-flip*.77,base+.56,-.03],[x,top-.25,-.03],.025,4);
  if(detail)b.box(accent,x+flip*.23,top+.06,0,.48,.17,.045);
 }
}
