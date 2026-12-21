import {cameraImage} from '../bloomnight/display-area.mjs'
import {DAYS} from './timetable.mjs'
// A printed memento made at the exact camera position. It is never sent anywhere.
export function paperPhoto(ctx,n,owner){
 const {state:S,env,W,minute,book}=ctx
 const view=cameraImage(env.state().canvas),z=W.profile(n),place=W.townInfo(S.t)
 const cv=document.createElement('canvas'),g=cv.getContext('2d'),ratio=view.width/view.height
 const w=cv.width=ratio>1?1920:1220,pad=Math.round(w*.031),picture=w-2*pad
 const hPhoto=Math.round(picture/ratio),h=cv.height=hPhoto+Math.round(w*.199)
 const ink='#173e45',teal='#156d67',red='#bc4b31'
 g.fillStyle='#fff9e9';g.fillRect(0,0,w,h)
 g.drawImage(view,pad,pad,picture,hPhoto)
 const line=(s,x,y,size,c=ink,weight=700,align='left',wid=w-2*pad)=>{
  g.font=weight+' '+size+'px "Yu Gothic UI",Meiryo,system-ui,sans-serif';g.fillStyle=c;g.textAlign=align;g.fillText(s,x,y,wid)
 }
 const tail=Number.isInteger(owner)?W.profile(owner).quest[9]:(book.visitCircle(n).result||z.words)
 const yy=pad+hPhoto
 line('K A Z E M A C H I     /     '+DAYS[S.mode]+'    '+W.time(minute()),pad,yy+w*.036,w*.014,teal)
 line(place.title+'、'+z.name+'と。',pad,yy+w*.082,w*.032,ink,700,'left',w*.731)
 line(tail,pad,yy+w*.125,w*.017,ink,500,'left',w*.78)
 g.save();g.translate(w*.904,yy+w*.077);g.rotate(-.137)
 for(let r of [.047,.054]){g.beginPath();g.strokeStyle=red;g.lineWidth=w*.0012;g.arc(0,0,w*r,0,Math.PI*2);g.stroke()}
 line('風 待 ち',0,-w*.015,w*.012,red,700,'center');line(String(S.t).padStart(3,'0'),0,w*.013,w*.025,red,800,'center')
 line(z.id,0,w*.031,w*.0098,red,700,'center');g.restore()
 return cv
}
