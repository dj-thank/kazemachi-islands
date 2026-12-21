import {cameraImage} from './display-area.mjs'
import {say,hhmm,$} from './language.mjs'
import {enTown} from './postmarks.mjs'
import {issued} from './editions.mjs'
import {icon} from './symbols.mjs'
const code=t=>String(t).padStart(3,'0')
const PI=Math.PI,S=Math.sin,C=Math.cos
const papers=[
 ['#fffaec','#172e48','#ae4d34','#ebbd51','#216d74','#ebe2cb'],
 ['#0d2743','#fff4cf','#ffb066','#df9c51','#80ddcf','#183c57'],
 ['#f9e8e1','#4a2841','#ac3d55','#be9350','#633c61','#efd8d6']
]
function cardCanvas(W,t,capture,holder,profile,image,minute,colour){
 const vertical=capture.height>capture.width
 const w=holder.width=vertical?1320:1920,h=holder.height=vertical?1920:1344
 const g=holder.getContext('2d',{alpha:false}),[paper,ink,dye,gold,teal,rim]=papers[colour],b=vertical?52:56
 const fill=(x,y,l,a,c)=>{g.fillStyle=c;g.fillRect(x,y,l,a)}
 const rule=(x,y,a,m,c,l=1)=>{g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(x,y);g.lineTo(a,m);g.stroke()}
 const ring=(x,y,r,c,l=2)=>{g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.arc(x,y,r,0,PI*2);g.stroke()}
 const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()}
 const text=(q,x,y,font,col=ink,align='left',max=w)=>{g.fillStyle=col;g.font=font;g.textAlign=align;g.textBaseline='alphabetic';g.fillText(q,x,y,max)}
 const pinwheel=(x,y,r,c,c2)=>{
   g.save();g.translate(x,y)
   for(let j=0;j<8;j++){
     g.rotate(PI/4)
     g.beginPath();g.moveTo(-.062*r,-.169*r)
     g.bezierCurveTo(-r*.61,-.59*r,-.13*r,-1.02*r,.18*r,-r)
     g.quadraticCurveTo(-.186*r,-r*.769,.091*r,-.226*r);g.fillStyle=j%2?c2:c;g.fill()
   }
   disk(0,0,.124*r,c);g.restore()
 }
 const head=96,foot=h-(vertical?368:293),pw=w-b*2,ph=foot-head
 const serif='"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif',sans='"Yu Gothic UI", system-ui, sans-serif'
 fill(0,0,w,h,paper)
 g.strokeStyle=teal;g.lineWidth=2;g.strokeRect(17,17,w-34,h-34)
 g.strokeStyle=gold;g.lineWidth=1;g.strokeRect(25,25,w-50,h-50)
 pinwheel(b+31,60,27,teal,dye)
 text('K A Z E M A C H I   I S L A N D S',b+81,70,'bold 28px Georgia',ink)
 text('S U M M E R   M A I L',w-b-205,69,'700 22px Georgia',teal,'right')
 rule(w-b-171,59,w-b-122,59,gold,3)
 text('Nº '+code(t),w-b,71,'bold 31px Georgia',ink,'right')
 const sw=capture.width,sh=capture.height,fit=Math.max(pw/sw,ph/sh),cx=(sw-pw/fit)*.5,cy=(sh-ph/fit)*.5
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 g.drawImage(capture,cx,cy,pw/fit,ph/fit,b,head,pw,ph)
 g.strokeStyle=ink;g.lineWidth=1.7;g.strokeRect(b,head,pw,ph)
 g.strokeStyle='#fff4d248';g.lineWidth=1.3;g.strokeRect(b+8,head+8,pw-16,ph-16)
 // Alternating air-mail teeth and a separate, slightly skew postage stamp.
 for(let i=0;i<32;i++){
   const x=b+11+i*31
   g.beginPath();g.moveTo(x,foot+28);g.lineTo(x+20,foot+28);g.lineTo(x+13,foot+37);g.lineTo(x-7,foot+37);g.closePath()
   g.fillStyle=i%2===0?dye:teal;g.fill()
 }
 const left=b+9
 text(W.short(t),left,foot+132,'bold '+(vertical?'73':'79')+'px '+serif,ink,'left',vertical?761:980)
 text(enTown(t),left+3,foot+185,'italic 43px Georgia',teal,'left',vertical?759:970)
 if(!vertical)rule(1052,foot+63,1052,h-75,gold,2)
 const size=vertical?205:215,sx=w-b-27-size*.5,sy=foot+100
 g.save();g.translate(sx,sy);g.rotate(.084)
 g.shadowBlur=8;g.shadowOffsetY=4;g.shadowColor='#050e2d44'
 fill(-size*.5,-size*.609,size,size*1.214,paper)
 g.shadowBlur=0;g.shadowColor='transparent'
 const tw=size*.5,th=size*.606
 for(let i=0;i<13;i++){disk(-tw+(i+.5)*size/13,-th,5.7,paper);disk(-tw+(i+.5)*size/13,th,5.7,paper)}
 for(let i=0;i<16;i++){disk(-tw,-th+(i+.5)*(th*2/16),5.7,paper);disk(tw,-th+(i+.5)*(th*2/16),5.7,paper)}
 fill(-tw+6,-th+6,size-12,2*th-12,teal)
 fill(-tw+15,-th+15,size-30,2*th-53,'#fff8e6')
 if(image)g.drawImage(image,-tw+18,-th+17,size-36,2*th-58)
 else pinwheel(0,-9,73,teal,dye)
 text('風 待  '+code(profile?.t??t),0,th-15,'bold 23px '+sans,paper,'center')
 g.restore()
 const dx=sx-size*.723,dy=sy+44
 g.save();g.translate(dx,dy);g.rotate(-.173);g.globalAlpha=.875
 for(const r of [87,80,53])ring(0,0,r,dye,r===87?5:2)
 for(let j=0;j<4;j++){
   g.beginPath();g.moveTo(-254,2+j*15)
   for(let i=0;i<=90;i++)g.lineTo(-254+i*2.035,S(i*.16+.21)*6+j*15)
   g.strokeStyle=dye;g.lineWidth=3;g.stroke()
 }
 text('AIR MAIL',0,-58,'bold 20px Georgia',dye,'center')
 text(hhmm(minute),0,11,'bold 33px Georgia',dye,'center')
 text('夏の夜市',0,70,'bold 20px '+serif,dye,'center');g.restore()
 const origin=vertical?left+1:1112
 const rise=vertical?h-115:foot+111
 text(profile?profile.name:'風待ち群島',origin,rise,'bold 39px '+serif,ink,'left',vertical?900:303)
 text(profile?profile.job:'空に咲く夜',origin,rise+43,'600 25px '+sans,dye,'left',vertical?900:291)
}
const option=(k,d,text)=>'<button type="button" class="yo-mini" data-yo="'+k+'">'+icon(d,18)+'<span>'+text+'</span></button>'
export function cardDesk({page,ctx,book,notes}){
 const {W,state,env}=ctx,t=state.t,minute=ctx.minute()
 const fallback=t>0?issued[t][0]:W.allOf[0][25]
 const collection=[...new Set([...(book.data.reunions.includes(t)?[fallback]:[]),state.face,...state.visited.slice().reverse(),...book.data.friends.slice().reverse(),...book.data.reunions.slice().reverse().map(n=>issued[n][0]),fallback,...W.allOf[t].slice(0,3)].filter(n=>ctx.C.valid(n)))].slice(0,11)
 let index=0,edition=0,grab=null,updated=0,open=true
 page.innerHTML='<div class="yo-stationer"><canvas id="yo-photo-card" aria-label="'+say('旅の絵はがき','Travel postcard')+'"></canvas></div>'+
   '<div class="yo-open-row yo-card-row">'+option('card-ph','card',say('切手を替える','Change stamp'))+option('card-dye','star',say('紙を替える','Change paper'))+
   '<button type="button" data-yo="card-save" class="yo-gold" disabled>'+icon('download',18)+say('写真に保存','Save postcard')+'</button></div>'+
   '<p class="yo-card-note" role="status">'+say('いま見ている景色を一枚の絵はがきに。','A postcard of the view in front of you.')+'</p>'
 const output=$('yo-photo-card'),save=page.querySelector('[data-yo=card-save]'),note=page.querySelector('.yo-card-note')
 async function render(){
   if(!grab)return
   const n=collection[index],stamp=n?W.profile(n):null,seq=++updated
   save.disabled=true
   let port
   if(stamp){
    const pic=new Image()
    try{pic.src=ctx.photo(n);await pic.decode();port=pic}catch{}
   }
   if(seq!==updated||!open)return
   cardCanvas(W,t,grab,output,stamp,port,minute,edition)
   save.disabled=false
   note.textContent=say('この端末にだけ保存します。','Saved to this device only.')+'　'+output.width+' × '+output.height
 }
 function capture(source){
    if(grab)return
    source=cameraImage(source)
    grab=document.createElement('canvas');grab.width=source.width;grab.height=source.height
    grab.getContext('2d').drawImage(source,0,0)
    render()
 }
 function action(k){
  if(k==='card-dye'||k==='card-ph'){
   notes.hit('tap')
   if(k==='card-dye')edition=(edition+1)%papers.length
   else index=(index+1)%collection.length
   render();return true
  }
  if(k==='card-save'&&!save.disabled){
   output.toBlob(b=>{
     if(!b||!open)return
     const a=document.createElement('a'),url=URL.createObjectURL(b)
     a.download='Kazemachi-'+code(t)+'-'+hhmm(minute).replace(':','')+'-'+edition+'-'+String(index).padStart(2,'0')+'.jpg'
     a.href=url;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
     notes.hit('good')
     note.textContent=say('絵はがきを書き出しました。','Postcard exported.')
   },'image/jpeg',.972)
   return true
  }
  return false
 }
 return {capture,action,close(){open=false;grab=null;output.width=output.height=1}}
}
