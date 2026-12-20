// The same station timber carries a town name on the street side and
// an illustrated departure board on the lift side. Coordinates are local to the square.
import * as T from 'three'
import {commuter} from './first-light.mjs'
import {starFerry} from './lightwell.mjs'
const {PI,sin,cos}=Math
const fmt=t=>String(t).padStart(3,'0')
function engrave(ctx,other,leaving,walk,english,title){
 const g=ctx,c=g.canvas,w=c.width,h=c.height,x=w*.5
 const cream='#fff5cb',gold='#f7cb71',ink='#123e50',paper='#fff7db'
 g.setTransform(1,0,0,1,0,0)
 g.globalAlpha=1
 const paint=g.createLinearGradient(0,0,0,h)
 paint.addColorStop(0,'#136479');paint.addColorStop(.28,'#09516a');paint.addColorStop(1,'#0e3450')
 g.fillStyle=paint;g.fillRect(0,0,w,h)
 g.strokeStyle=gold;g.lineWidth=3
 g.strokeRect(7,7,w-14,h-14)
 g.lineWidth=1.7;g.strokeRect(13,13,w-26,h-26)
 const rect=(l,t,a,b,color)=>{g.fillStyle=color;g.fillRect(l,t,a,b)}
 const circle=(a,b,r,color,hollow=false)=>{
   g.beginPath();g.arc(a,b,r,0,PI*2)
   if(!hollow){g.fillStyle=color;g.fill()}else{g.strokeStyle=color;g.stroke()}
 }
 function type(text,color,f,a,b,limit,bold=720){
   g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
   g.font=bold+' '+f+'px "Yu Gothic UI","Meiryo","Segoe UI",system-ui,sans-serif'
   g.fillText(text,a,b,limit)
 }
 for(const s of [-1,1]){
   g.save();g.translate(x+s*231,h*.5);g.scale(s,1)
   // A little winged brass wind wheel. The two frames mirror one another.
   for(let i=0;i<4;i++)rect(53,-25+i*14,174-18*i,5,i%2?gold:'#90dccf')
   for(let i=0;i<4;i++){
     g.save();g.translate(-51,0);g.rotate(PI*(i+.5)/2)
     g.beginPath();g.moveTo(11,0);g.lineTo(0,4);g.lineTo(-11,0);g.lineTo(0,-4);g.closePath()
     g.fillStyle=gold;g.fill();g.restore()
   }
   circle(0,0,50,'#123449');circle(0,0,47,gold,true)
   circle(0,0,41,'#247387')
   for(let j=0;j<8;j++){
     g.rotate(.25*PI);g.beginPath();g.moveTo(0,-8)
     g.bezierCurveTo(15,-20,15,-31,0,-38);g.quadraticCurveTo(6,-27,-6,-10);g.closePath()
     g.fillStyle=j%2?cream:gold;g.fill()
   }
   circle(0,0,6,'#fc9361')
   for(const t of [-1,1])for(let i=0;i<9;i++)circle(86+i*20,53*t,2.4,i%2?cream:gold)
   for(let i=0;i<7;i++){
     const tx=-22+i*7
     for(const t of [-1,1])circle(tx,t*(57+Math.abs(3-i)*2),1.9,cream)
   }
   g.restore()
 }
 const over=leaving?(walk?(english?'SKY WALK':'空の散歩道'):(english?'NEXT STOP':'つぎは')):(english?'YOU ARE AT':'ここは')
 type(over+'   '+fmt(other),gold,24,x,43,226)
 type(title,paper,english?49:50,x,100,316,800)
 for(const sign of [-1,1]){
   circle(x+sign*138,43,4.4,cream)
   rect(x+sign*123-5,41.7,10,2.6,gold)
 }
 rect(x-126,h-34,252,3,'#a9dbcb')
 for(let i=-2;i<=2;i++)circle(x+i*62,h-32.5,i===2&&leaving?8:5,i===-2||i===2&&leaving?gold:'#b7e7d7')
}
// Part of the static facade, including the underside seen in a tall phone view.
export function porticoFrame(b){
 const beam=0x7a4229,brass=0xe39d46,lit=0xffedac,trim=0x287489
 for(const a of [-1,1]){
   b.box(brass,0,3.877+a*.637,32.087,6.982,.049,.065)
   b.box(beam,0,3.877+a*.685,31.975,7.097,.069,.33)
   b.box(brass,3.476*a,3.877,32.092,.052,1.303,.054)
   if(a===1)b.box(trim,0,3.151,31.963,6.916,.032,.26)
   for(const u of [.3,1.18,2.73]){
     const dz=u-2.144,angle=-a*.287
     const x=a*(2.144+cos(angle)*dz)-sin(angle)*(-.116)
     const y=5.058+sin(angle)*dz*a+cos(angle)*(-.116)
     b.box(u===1.18?brass:beam,x,y,35.051,.135,.088,7.62,0,angle)
     b.box(u===1.18?lit:brass,x,y-.041,35.051,.063,.031,7.631,0,angle)
   }
 }
 for(const x of [-2.87,-1.91,-.96,0,.96,1.91,2.87])b.box(lit,x,3.132,31.967,.719,.014,.079)
}
export function portico(root,site,z){
 let mtx=null,canvas=null,paint=null,old='',tram=null
 function mount(){
   if(typeof document==='undefined')return
   canvas=document.createElement('canvas');canvas.width=1024;canvas.height=182
   paint=canvas.getContext('2d',{alpha:false})
   if(!paint)return
   mtx=new T.CanvasTexture(canvas);mtx.colorSpace=T.SRGBColorSpace;mtx.anisotropy=4
   const plate=new T.Mesh(new T.PlaneGeometry(6.854,1.217),new T.MeshBasicMaterial({map:mtx,toneMapped:false}))
   plate.name='そらいろ線・ホームの案内板'
   plate.position.set(0,3.877,32.095)
   // The parent high street owns the sign and releases texture, material and plane.
   plate.userData.privateSign=true;root.add(plate)
   starFerry(root,z,site.id+1)
   tram=commuter(root,site.id+1)
 }
 return (options,t=0)=>{
   const j=options.journey,h=j?.hop
   const current=site.id+1,leaving=h?.from.id===site.id,walk=leaving&&j?.walking
   const other=leaving?h.to.id+1:current
   const lang=options.night?.signage,eng=!!lang?.english
   const key=other+'-'+eng+'-'+!!walk
   if(!mtx)mount()
   tram?.(t,options.reduced||options.morningShop?.still)
   if(!mtx||old===key)return
   const title=lang?.label(other)??(leaving?h.to.site.title:site.title)
   engrave(paint,other,leaving,walk,eng,title)
   old=key;mtx.needsUpdate=true
 }
}

// Enamel inlay bonded to the rising platform. The entire design is part of
// the moving lift mesh. The backing reaches y=.093, the brass tip reaches .1255.
export function platformRose(p,z){
 const gold=0xf6b554,mint=0x65d9bf,cream=0xffeeb1,dark=0x0f4357,sea=0x14767a
 const band=(r,y,h,c)=>p.cyl(c,0,y,z,r,r,h,56)
 band(.954,.094,.006,gold)
 band(.924,.096,.006,dark)
 band(.767,.098,.006,mint)
 band(.742,.100,.006,sea)
 band(.541,.102,.006,gold)
 band(.516,.103,.006,dark)
 for(let i=0;i<32;i++){
   const a=i/32*PI*2,r=.841,d=i%4?.079:.143
   p.box(i%4?mint:cream,sin(a)*r,.101,z+cos(a)*r,i%4?.021:.049,.007,d,a)
   if(i%4===0){
     const b=a+PI/8
     p.box(cream,sin(b)*.645,.104,z+cos(b)*.645,.065,.007,.065,b+.785)
   }
 }
 for(let a of [-1,1]){
   for(let i=0;i<3;i++){
     p.box(i===1?cream:mint,a*1.474,.095,z+(i-1)*.113,i===1?.81:.595,.007,i===1?.049:.031)
   }
   p.box(gold,a*2.027,.096,z,.026,.009,3.87)
   p.box(mint,a*1.957,.096,z,.013,.009,3.73)
   p.box(gold,0,.096,z+a*1.922,4.04,.009,.026)
   p.box(mint,0,.096,z+a*1.849,3.9,.009,.013)
   for(let b of [-1,1]){
      p.box(gold,a*1.739,.098,z+b*1.622,.232,.009,.232,.785)
      p.box(sea,a*1.739,.101,z+b*1.622,.156,.009,.156,.785)
      p.box(gold,a*1.739,.104,z+b*1.622,.085,.009,.085,.785)
   }
 }
 p.box(gold,0,.115,z+.224,.121,.021,.121,.785)
}