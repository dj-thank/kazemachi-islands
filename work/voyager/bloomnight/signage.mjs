// Enamel signboards, hand-inked stall symbols and backlit noren.
import {texture,board,PI} from './primitives.mjs'
import {hex} from './hanabi.mjs'
export const subtitle={shell:'HANABI ATELIER',fish:'GOLDFISH POND',music:'WIND CHIMES',ice:'SHAVED ICE',post:'AIR MAIL',lantern:'LANTERN HOUSE',show:'FIREWORKS',ride:'SKY WHEEL',light:'SUMMER ARCADE',walk:'STORY WALK'}
const cache=new Map()
function cached(k,cb){if(!cache.has(k)){let a=cb();a.userData.sharedNight=true;cache.set(k,a)}return cache.get(k)}
function medal(c,key,accent){
 c.save()
 c.fillStyle='#fff5de';c.strokeStyle='#fff5de';c.lineWidth=3;c.lineCap='round';c.lineJoin='round'
 function stroke(p){c.stroke(new Path2D(p))}
 function round(x,y,r,f=false){c.beginPath();c.arc(x,y,r,0,Math.PI*2);f?c.fill():c.stroke()}
 const dots=(l,r=2.35,n=8)=>{for(let i=0;i<n;i++){c.rotate(2*PI/n);round(l,0,r,true)}}
 switch(key){
 case 'show':case 'shell':
   round(0,0,5,true)
   for(let i=0;i<12;i++){c.rotate(PI/6);stroke('M10 0H'+(i%2?21:25));round(i%2?26:32,0,2,true)}
   break
 case 'fish':
   c.rotate(-.24);stroke('M-31 0Q-7 -29 18 0Q-6 28 -31 0ZM17 0L28 -13Q24 0 29 12Z M-11 -11Q-3 -1 -9 11');round(-19,0,2.7,true)
   c.lineWidth=2;round(-29,-16,3);round(-23,-25,2);break
 case 'music':
   stroke('M-22 3Q-20 -23 0 -23Q20 -23 22 3ZM0 -24V-30M0 4V16M-4 15L5 14L8 30L-1 32Z M-13 -7Q-11 -12 -6 -14 M-28 6H-33 M26 1L31 -2')
   round(0,5,4,true);break
 case 'ice':
   stroke('M-24 -1H24Q19 15 0 15Q-18 15 -24 -1ZM-23 -2Q-27 -13 -17 -15Q-17 -22 -8 -22Q-1 -30 8 -22Q18 -22 18 -14Q28 -13 22 -2 M-14 -10Q-9 -9 -7 -14 M0 15V24 M-12 24H12 M12 -19L24 -31')
   break
 case 'post':
   stroke('M-27 -15H27V18H-27Z M-27 -13L0 5L27 -13M-26 17L-7 1M26 17L7 1 M-26 -24H-7 M12 26H27');break
 case 'lantern':
   stroke('M-12 -22Q-33 0 -12 22H12Q33 0 12 -22Z M-12 -27H12 M-12 27H12 M-18 -12H18 M-22 -4H22 M-22 4H22 M-18 12H18')
   break
 case 'ride':
   round(0,-5,20);round(0,-5,4);stroke('M-14 26L0 -2L14 26M-21 26H21');c.translate(0,-5);dots(22,3,8);break
 default:
   const a=new Path2D('M0 -2Q0 -25 -23 -15Q-14 -24 0 -30Q20 -20 0 -2')
   for(let i=0;i<6;i++){c.fill(a);c.rotate(PI/3)}
   round(0,0,4,true)
 }
 c.restore()
}
export function seal(id,c){
 return cached('seal:'+id+c,()=>texture(128,128,(x,w,h)=>{
   x.translate(w/2,h/2);x.scale(1.36,1.36)
   x.strokeStyle='#ffe4a6';x.lineWidth=1.45;x.beginPath();x.arc(0,0,42,0,2*PI);x.stroke();medal(x,id,c)
 }))
}
export function enamel(id,title,color,sub=subtitle[id]){
 return cached(id+title+color+sub,()=>texture(864,224,(x,w,h)=>{
   const c=hex(color)
   function plate(r,y,s,fill){
      x.fillStyle=fill;x.beginPath();x.roundRect(s,y,w-2*s,h-y*2,r);x.fill()
   }
   plate(34,4,5,'#5f3328');plate(31,9,10,'#ffa842');plate(27,15,16,'#162440')
   const grad=x.createLinearGradient(0,12,0,216)
   grad.addColorStop(0,c);grad.addColorStop(1,'#181e38')
   plate(25,21,24,grad)
   x.fillStyle='#ffe6b7';x.strokeStyle='#ffe6b7';x.lineWidth=2
   x.beginPath();x.arc(112,113,68,0,PI*2);x.stroke()
   x.save();x.translate(114,112);x.scale(1.67,1.67);medal(x,id,c);x.restore()
   x.textAlign='center';x.textBaseline='middle'
   x.fillStyle='#ffffea';x.font='700 107px "Yu Mincho","YuMincho","Hiragino Mincho ProN","Meiryo",serif'
   x.shadowColor='#101a33';x.shadowBlur=8;x.shadowOffsetY=6
   x.fillText([...title].join(' '),489,91,561)
   x.shadowBlur=x.shadowOffsetY=0
   x.font='700 25px "Segoe UI",system-ui';x.fillStyle='#ffdfa3'
   x.fillText([...sub].join(' '),497,169,484)
   for(let i=0;i<3;i++){
    x.save();x.translate(804,70+i*42);x.rotate(PI/4);let f=i===1?10:5;x.fillRect(-f,-f,2*f,2*f);x.restore()
   }
 }))
}
export function pennant(id,color,opposite=false){
 return cached('drape'+id+color+opposite,()=>texture(420,224,(x,w,h)=>{
   let c=hex(color)
   x.fillStyle=c;x.fillRect(0,0,w,h);const fs=x.createLinearGradient(0,0,0,218)
   fs.addColorStop(0,'#270f235c');fs.addColorStop(.38,'#270f2300');fs.addColorStop(1,'#34042838')
   x.fillStyle=fs;x.fillRect(0,0,w,h)
   x.strokeStyle='#ffeecc6e';x.lineWidth=1.47
   for(let j=0;j<14;j++){
     for(let t=0;t<14;t++){
       let i=42*(t-1)+j%2*21,z=22*j
       for(let r of [18,13,8]){
        x.beginPath();x.arc(i,z+13,r,PI,2*PI);x.stroke()
       }
     }
   }
   x.fillStyle=c;x.beginPath();x.arc(w/2,104,71,0,PI*2);x.fill()
   x.save();x.translate(w/2,104);x.scale(1.83,1.83);medal(x,id,c);x.restore()
   x.fillStyle='#ffe7c1';x.fillRect(0,198,w,5);x.fillRect(0,208,w,2)
   x.fillStyle='#3f1b2d35';for(let t=0;t<8;t++)x.fillRect(t*w/8,0,2,h)
 }))
}
