// Enamel and brass on the planting beds. A tiny electric train runs the
// length of the actual wall. Both sides live outside the boarding envelope.
// Four enamel panels and one set of reliefs are shared by the entire line.
import {T,Yard,C,S,PI,texture,glow,rng,grp} from './primitives.mjs'
const enamels=[],brass=0xb47938,mint=0x71cfc1,gold=0xffcf79,honey=0xd9a95a,ink=0x162e43,cream=0xffedac
let moulding,train,panel
function panorama(season){
 const palette=[
 ['#0d3452','#1e728a','#d5815f','#53a69d','#15637a','#103d57'],
 ['#252d59','#6a5788','#eb925b','#9385b3','#4c477a','#223455'],
 ['#112e50','#166889','#edaa67','#399d97','#195276','#153451'],
 ['#103b46','#257a76','#f7a353','#71b396','#18595d','#153943']][season]
 const [roof,sky,rose,ridge,hill,shadow]=palette
 const paper='#ffe6a8',gold='#e6b864',mint='#97dfcf',seed=rng(91+season*37)
 const enamel=texture(1296,240,(p,w,h)=>{
   const rect=(x,y,k,f,c)=>{p.fillStyle=c;p.fillRect(x,y,k,f)}
   function dot(x,y,r,c,stroke=0){p.beginPath();p.arc(x,y,r,0,2*PI);if(stroke){p.lineWidth=stroke;p.strokeStyle=c;p.stroke()}else{p.fillStyle=c;p.fill()}}
   const path=(d,c,n=0)=>{const q=new Path2D(d);if(n){p.strokeStyle=c;p.lineWidth=n;p.stroke(q)}else{p.fillStyle=c;p.fill(q)}}
   const v=p.createLinearGradient(0,0,0,h)
   for(let [t,c]of [[0,roof],[.45,sky],[.72,rose],[1,roof]])v.addColorStop(t,c)
   rect(0,0,w,h,v)
   p.lineJoin='round';p.lineCap='round'
   for(let i=0;i<132;i++){
     const x=seed()*w,y=12+seed()*112,s=.55+1.24*seed()
     dot(x,y,s,i%3?paper:mint)
     if(i%9===3){
       p.save();p.translate(x,y);p.scale(s*.7,s*.7)
       path('M-6 0Q0 -1 0 -10Q0 -1 6 0Q0 1 0 10Q0 1 -6 0',paper);p.restore()
     }
   }
   const sun=w*.5+[-9,-102,81,24][season]
   const light=p.createRadialGradient(sun,110,60,sun,110,206)
   light.addColorStop(0,'#eda9666b');light.addColorStop(1,'#fcbf8600')
   rect(sun-210,0,420,h,light)
   for(let r of [70,76])dot(sun,110,r,gold,r===70?3:1.1)
   dot(sun,110,65,paper);dot(sun,110,62,'#efad50')
   for(let j=0;j<6;j++){
     const d=-32+14*j,r=Math.sqrt(62**2-d*d)
     rect(sun-r,110+d,r*2,1+j*.48,paper)
   }
   // Water lines, cloud ribbons, the far ridge, the buildings with lit windows.
   for(let i=0;i<8;i++){
     const x=44+i*169+seed()*43,y=41+seed()*61
     p.save();p.translate(x,y);p.scale(i%2?-1:1,1)
     path('M-95 0H-28Q-20 -14 -2 -8Q10 -33 40 -11Q52 -11 61 0H96',mint,2)
     rect(-54,6,102,2,mint);p.restore()
   }
   for(let k=0;k<3;k++){
     let d='M -8 180'
     for(let x=-8;x<1490;x+=9){
       const y=111+21*k+17*C(x*.018+k*2+season*.6)+6*S(x*.04-k)+3*S(x*.071+k)
       d+='L'+x+' '+y
     }
     path(d+'V260H-8Z',[ridge,hill,shadow][k]);path(d,k?gold:mint,1.74)
     if(k===1)for(let i=0;i<84;i++){
       const x=i*16+seed()*5,top=85+seed()*53+19*S(i*.29),width=10+seed()*14
       rect(x,top,width,161-top,hill)
       path('M'+(x-1)+' '+top+'l'+(width*.5+1)+' -8l'+(width*.5+1)+' 8Z',shadow)
       for(let row=top+4;row<141;row+=9)for(let j=2;j<width-3;j+=6)if(seed()<.58)rect(x+j,row,3,4,seed()>.33?paper:mint)
     }
   }
   for(let x of [164,1099]){
     p.save();p.translate(x,114)
     dot(0,0,57,gold,3);dot(0,0,51,mint,1.5)
     for(let i=0;i<16;i++){p.rotate(PI/8);rect(-.72,-54,1.44,54,gold);dot(0,-56,4.3,i%2?paper:rose)}
     dot(0,0,10,gold);dot(0,0,5,roof)
     path('M-28 47L0 0L28 47',shadow,6);p.restore()
   }
   // A viaduct crossing the tidal channel. Rail height is 158 px.
   for(let i=0;i<16;i++){
     p.save();p.translate(i*81,160)
     path('M0 59V5H81V59H77V45C77 6 4 6 4 45V59Z',sky)
     path('M4 59V45C4 6 77 6 77 45V59',gold,2.5)
     path('M12 45C12 13 69 13 69 45',mint,1.4)
     p.restore()
   }
   rect(0,158,w,10,roof);rect(0,158,w,3,paper);rect(0,166,w,2,gold)
   for(let i=0;i<64;i++){rect(5+i*20,162,5,3,mint)}
   rect(0,207,w,34,roof)
   for(let j=0;j<3;j++){
     let d='M 0 '+(211+7*j)
     for(let i=0;i<27;i++)d+='q12 -7 24 0t24 0'
     path(d,j===1?gold:mint,j===1?2.4:1.1)
   }
   for(let b of [0,1]){
     p.save();p.translate(b*w,0);p.scale(b?-1:1,1)
     path('M6 136V31Q6 7 27 7H171M9 75Q62 75 62 9M13 55Q43 52 43 14',gold,3)
     for(let i=0;i<4;i++)dot(83+i*23,16,3,paper)
     p.restore()
   }
   p.strokeStyle=gold;p.lineWidth=2;p.strokeRect(4,4,w-8,h-8)
 })
 enamel.userData.sharedNight=true
 const material=new T.MeshBasicMaterial({map:enamel,toneMapped:false})
 material.userData.sharedNight=true
 return material
}
function shared(b,title){
 const m=b.mesh(glow({side:T.FrontSide}),title)
 m.geometry.userData.sharedNight=m.material.userData.sharedNight=true
 return m
}
function miniature(){
 const t=new Yard()
 for(let car=-1;car<=1;car++){
   const x=car*.416
   t.box(ink,x,.071,.032,.415,.071,.039)
   t.box(cream,x,.128,.037,.394,.169,.052)
   t.box(car?0xcf6339:0xcc5440,x,.078,.064,.393,.045,.006)
   t.box(ink,x,.214,.039,.396,.021,.051)
   t.box(mint,x,.226,.041,.36,.013,.032)
   for(let k=-2;k<3;k++){
     t.box(ink,x+k*.074,.15,.065,.062,.078,.007)
     t.box(k===0?gold:cream,x+k*.074,.149,.071,.049,.064,.007)
   }
   for(let s of [-1,1]){
     t.cyl(ink,x+s*.114,.034,.043,.034,.034,.039,12,0,0,PI/2)
     t.cyl(honey,x+s*.114,.034,.064,.017,.017,.004,10,0,0,PI/2)
   }
 }
 for(let s of [-1,1])t.ball(cream,s*.604,.082,.07,.021,.022,.009,8)
 return shared(t,'植え込みの小さなそらいろ線')
}
function relief(){
 const b=new Yard()
 for(let h of [.105,1.353]){
   b.box(brass,0,h,.024,6.75,.045,.058)
   b.box(honey,0,h+.003,.053,6.74,.015,.011)
 }
 for(let s of [-1,1]){
   b.box(brass,s*3.359,.713,.026,.035,1.27,.061)
   b.box(gold,s*3.36,.713,.058,.008,1.26,.013)
   for(let d of [1.567,2.948]){
     b.box(brass,s*d,1.373,.042,.246,.064,.079)
     b.box(cream,s*d,1.346,.063,.192,.054,.077)
     b.box(brass,s*d,1.309,.052,.206,.022,.082)
   }
 }
 return shared(b,'七宝の枠と真鍮の笠')
}
export function commuter(root,town){
 panel??=new T.PlaneGeometry(6.696,1.228)
 panel.userData.sharedNight=true
 moulding??=relief();train??=miniature()
 const cars=[]
 const palette=town%4
 enamels[palette]??=panorama(palette)
 for(let s of [-1,1]){
   const g=grp(root,5.04*s,0,34.511)
   g.rotation.y=-s*PI/2
   const slab=new T.Mesh(panel,enamels[palette])
   slab.name='朝焼けの高架橋';slab.position.set(0,.729,.009)
   const engine=train.clone()
   engine.position.set(0,.729+1.228*(.5-158/240),.01)
   g.add(slab,moulding.clone(),engine)
   cars.push(engine)
 }
 return (t,still)=>{
   const x=still?-.32:2.62*S(.329*t+town*.521)
   cars[0].position.x=x;cars[1].position.x=-x
 }
}
