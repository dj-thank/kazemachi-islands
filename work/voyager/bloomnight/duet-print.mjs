// SPDX-License-Identifier: MIT
// Draw one card on demand from the actual ledger portrait and the eight
// played pitches. Never put the pixels or an object URL in the diary.
export function songPrint({row,who,portrait,seal,town,code,text,en}){
 const paper=document.createElement('canvas'),w=1120,h=740
 paper.width=w;paper.height=h
 paper.className='lane-partners'
 paper.setAttribute('role','img');paper.setAttribute('aria-label',town+' · '+who+' · '+text)
 const g=paper.getContext('2d'),bg='#fbf6e8',teal='#09575a',rust='#bd4633',gold='#efb946',ink='#143849'
 const fill=(color,x,y,W,H)=>{g.fillStyle=color;g.fillRect(x,y,W,H)}
 const circle=(color,x,y,r)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()}
 const label=(v,x,y,font,color=ink,main='sans-serif',limit=922)=>{
  g.font='bold '+font+'px '+main;g.fillStyle=color;g.fillText(v,x,y,limit)
 }
 const date=String(row[0])
 fill(teal,0,0,w,h);fill(bg,15,15,w-30,h-30)
 for(let i=0;i<44;i++)for(const y of [15,h-15])circle(teal,22+i*25,y,6)
 label('K A Z E M A C H I    /    S O U N D   W A L K',62,87,23,teal)
 label('№ '+code+'   •   '+date.slice(0,4)+'.'+date.slice(4,6)+'.'+date.slice(6),711,87,25,rust,'monospace',347)
 fill(teal,60,112,1000,3)
 circle(gold,190,274,126);circle(teal,190,274,120);circle(bg,190,274,115)
 label(town,362,208,53,ink,'serif',522)
 label(en?'A duet with '+who:who+' と音さんぽ',364,276,35,teal,'sans-serif',542)
 label(text,365,341,25,ink,'sans-serif',656)
 for(let k=0;k<5;k++)fill('#bcae91',82,444+31*k,954,2)
 const col=i=>row[2]&(1<<i)?rust:teal
 const melody=row.slice(3)
 for(let i=0;i<8;i++){
  const x=140+i*118,y=574-(melody[i]-53)*4.35,c=col(i>>1)
  if(!(i%2)){
   const other=574-(melody[i+1]-53)*4.35
   fill(c,x+14,Math.min(y,other)-62,124,11)
   fill(c,x+14,Math.min(y,other)-62,6,62+Math.max(0,y-other))
   fill(c,x+132,Math.min(y,other)-62,6,62+Math.max(0,other-y))
  }
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,22,16,-.35,0,Math.PI*2);g.fill()
 }
 for(let i=0;i<4;i++){
  const right=(row[2]>>i)&1,x=166+i*236
  label(right?(en?'HIGH  ↗':'高い音  ↗'):(en?'LOW   ↙':'低い音  ↙'),x-24,660,25,col(i))
 }
 const paint=(url,draw)=>new Promise(resolve=>{
   const img=new Image()
   img.onload=()=>{draw(img);resolve()}
   img.onerror=()=>resolve()
   img.src=url
 })
 const ready=Promise.all([
  paint(portrait,img=>{
   g.save();g.beginPath();g.arc(190,274,114,0,Math.PI*2);g.clip()
   const w=Math.min(img.width,img.height)
   g.drawImage(img,(img.width-w)/2,(img.height-w)/2,w,w,76,160,228,228);g.restore()
  }),
  paint(seal,img=>{
   g.save();g.translate(985,214);g.rotate(.137)
   fill('#fff',-70,-70,140,140);g.imageSmoothingEnabled=false;g.drawImage(img,-59,-59,118,118)
   g.restore()
  })
 ])
 return {paper,ready}
}
