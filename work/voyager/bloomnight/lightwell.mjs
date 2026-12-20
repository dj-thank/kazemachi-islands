// A four-sided panel in the recess under each platform. The same enamel
// frieze is visible from the train lift, a pedestrian lift and below the pier.
// One batched mesh, no HUD or cutaway. Its lamp is part of the station.
import * as T from 'three'
export function starFerry(root,z,number){
 const width=1024,height=480,canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const pen=canvas.getContext('2d')
 if(!pen)return
 const ink='#103c5a',gold='#ffd284',paper='#fff4b8',aqua='#9fefe6',rose='#ff9260'
 const rect=(x,y,w,h,c)=>{pen.fillStyle=c;pen.fillRect(x,y,w,h)}
 const ball=(x,y,r,c)=>{pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fillStyle=c;pen.fill()}
 const style=(line,c,m=3,fill='')=>{
   let p=new Path2D(line)
   if(fill){pen.fillStyle=fill;pen.fill(p)}
   if(c){pen.strokeStyle=c;pen.lineWidth=m;pen.stroke(p)}
 }
 pen.lineJoin='round'
 const field=pen.createLinearGradient(0,0,0,height)
 field.addColorStop(0,'#0a2748');field.addColorStop(.5,['#126281','#3d507c','#104d61','#1a6273'][number%4]);field.addColorStop(1,'#172c55')
 rect(0,0,width,height,field)
 // A brass moon, two peaks, and the stars threaded through a school of koi.
 const disk=pen.createRadialGradient(533,206,85,533,206,297)
 disk.addColorStop(0,'#fac67353');disk.addColorStop(1,'#f6ca7900');rect(0,0,width,height,disk)
 let seed=2581
 function r(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<138;i++){
   let x=17+990*r(),y=32+330*r(),d=.5+2.4*r()
   ball(x,y,d,i%3?paper:aqua)
   if(i%8===0){rect(x-.84,y-4*d,1.68,8*d,paper);rect(x-3*d,y-1,6*d,2,paper)}
 }
 for(const [x,y,size,c]of [[512,204,154,gold],[512,204,151,ink],[512,204,147,paper],[512,204,141,'#ffc061']])ball(x,y,size,c)
 for(let y of [127,157,186]){
   const w=Math.sqrt(141*141-(y-204)*(y-204))
   rect(512-w,y,w*2,3,paper)
 }
 for(let i=0;i<3;i++){
   const base=289+i*43
   const wave=new Path2D()
   wave.moveTo(-1,485);wave.lineTo(-1,base)
   for(let a=-1;a<1024;a+=128){
     const y=base+25*Math.sin(a*.008),lobe=(i===2?12:43)
     wave.bezierCurveTo(a+51,y-lobe,a+77,y+lobe,a+128,base+25*Math.sin((a+128)*.008))
   }
   wave.lineTo(1025,485);wave.closePath()
   pen.fillStyle=['#11999a','#167a8e','#124362'][i];pen.fill(wave)
   pen.strokeStyle=i===1?gold:aqua;pen.lineWidth=4;pen.stroke(wave)
 }
 function fish(x,y,s,turn,facing,coat,eye){
   pen.save();pen.translate(x,y);pen.rotate(turn);pen.scale(s*facing,s)
   style('M-98 3Q-143 -50 -184 -43Q-170 -24 -160 -7Q-176 -3 -191 28Q-144 31 -98 3Z',paper,3,coat)
   style('M-55 -21L-87 -55Q-30 -57 8 -22',paper,2,coat)
   style('M-119 0C-11 -41 60 -59 113 -1C73 48 -20 54 -119 0Z',paper,4,coat)
   style('M111 1Q68 57 -81 15Q10 33 111 1Z','',0,paper)
   style('M46 -33Q14 -10 42 30M34 -34Q2 -10 31 33M21 -35Q-7 -12 20 34',gold,2.4)
   style('M30 6Q-11 35 -37 10Q-11 -9 30 6',paper,2.3,rose)
   ball(71,-9,10,paper);ball(72,-9,7,eye);ball(74,-11,2.6,paper)
   pen.restore()
 }
 fish(570,211,1.48,-.22,1,'#dc583a',ink)
 fish(298,178,.71,-.16,1,'#53bdb9',ink)
 fish(825,281,.52,.32,-1,'#aa4651',ink)
 for(let a of [-1,1]){
   pen.save()
   pen.translate(a===1?0:width,0);pen.scale(a,1)
   for(const [d,w,c] of [[4,7,gold],[19,2,aqua],[31,3,gold]]){
     rect(0,d,width,w,c)
     rect(0,height-d-w,width,w,c)
     rect(d,0,w,height,c)
   }
   for(const y of [58,height-58]){
     const sign=y<200?1:-1
     pen.save();pen.translate(58,y);pen.scale(1,sign)
     style('M1 86V22Q1 1 22 1H126M1 60Q52 60 52 1M8 36Q31 31 31 8M41 76Q48 43 85 43',gold,3.5)
     ball(0,0,11,paper);ball(0,0,7,rose);ball(41,76,5,paper);ball(85,43,4.6,paper)
     pen.restore()
   }
   for(let i=0;i<23;i++)ball(50+19*i,15,2.7,paper)
   pen.restore()
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const geo=new T.BufferGeometry(),v=[],uv=[],ix=[]
 const x=2.267,d=2.142,top=-.008,bottom=-2.088
 for(const [x0,a,x1,b] of [[-x,-d,x,-d],[x,-d,x,d],[x,d,-x,d],[-x,d,-x,-d]]){
   const n=v.length/3
   v.push(x0,bottom,z+a,x1,bottom,z+b,x1,top,z+b,x0,top,z+a)
   uv.push(0,0,1,0,1,1,0,1);ix.push(n,n+1,n+2,n,n+2,n+3)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix)
 const panel=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,toneMapped:false}))
 panel.name='昇降ホームの七宝絵・朝を運ぶ金魚'
 panel.userData.privateSign=true;root.add(panel)
 return panel
}

