import {rng} from './primitives.mjs'
import {hex,dyes,forms,makeStarStream} from './hanabi.mjs'
import {say,english} from './language.mjs'
import {clamp,wave} from './route.mjs'
import {pigment} from './pond.mjs'
const {PI,sin:S,cos:C,min,max,pow,atan2,hypot}=Math,tau=PI*2
export const flavor=[
 ['いちご','Strawberry','#ff596a'],['レモン','Lemon','#ffce4d'],['ラムネ','Ramune','#36cbe7'],['抹茶','Matcha','#82c36b'],['ぶどう','Grape','#ba76df'],['白桃','Peach','#ffa572']
]
export const shapeEn=['Peony','Willow','Orbits','Pinwheel','Two hearts','Bouquet','Sunflower','Milky Way']
export const dyeEn=['Citrus','Blue tide','Amber','Petals','Violet','Apple','Pearl','Iris','Ember','Aster']
export const shapeName=i=>say(forms[i],shapeEn[i])
export const flavorName=i=>flavor[i][english?1:0]
export const colorName=i=>say(dyes[i][0],dyeEn[i])
const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function cut(c,p,color){c.fillStyle=color;c.fill(new Path2D(p))}
function outline(c,p,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(p))}
function sky(c,w,h,t,dusk=false){
 const g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,dusk?'#11355a':'#06142e');g.addColorStop(.62,dusk?'#69548a':'#152d58');g.addColorStop(1,dusk?'#f29c75':'#764171')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 const r=rng(764153)
 for(let j=0;j<116;j++){
   const x=r()*w,y=r()*h,q=r()
   c.globalAlpha=.48+.31*C(t*1.96+j)
   dot(c,x,y,.42+1.416*q,q>.7?'#ffd383':'#c2f5ff')
 }
 c.globalAlpha=1
 for(let i=0;i<2;i++){
  for(let k=0;k<47;k++){
     const l=8+r()*33,q=17+r()*(i?23:44),z=k*w/43-11
     c.fillStyle=i?'#06182d':'#213352';c.fillRect(z,h-q,l,q)
     for(let j=0;j<4;j++){
      c.fillStyle=r()>.5?'#ffcf6e':'#78c7ff';c.fillRect(z+3+(j%2)*5,h-q+8+9*(j>>1),2.8,3.9)
     }
  }
 }
}
// The workbench uses the same rays, stream delay, spin and third accent
// as the full shell (hanabi.mjs). A compressed time scale lets the pattern
// open in under half a second. Projection stays inside the sample glass.
const sampleBox=new Map()
function project(kind,x,y,z,spin,s){
 const f=1.02*(1-Math.exp(-2.16*s)),r=spin*s,k=1+.081*z
 return [k*((x*C(r)-y*S(r))*f+z*.033*s+.017*s*s-.016),
         k*(-(y*C(r)+x*S(r))*f-.083*s+s*s*(kind===1?.13:.061))]
}
function bounds(kind,w,h,a,b){
 const key=kind+'-'+w+'-'+h
 if(sampleBox.has(key))return sampleBox.get(key)
 // Measure the projected paths once, including the last falling tips and
 // the accents. This keeps the tallest willow inside the pane at all ages.
 let l=0,r=0,u=0,v=0
 for(let i=0;i<a.count;i++)for(let k=1;k<=37;k++){
   const [x,y]=project(kind,a.getX(i),a.getY(i),a.getZ(i),b.getX(i),2.14*k/37)
   l=min(l,x);r=max(r,x);u=min(u,y);v=max(v,y)
 }
 const scale=min((w-46)/(r-l),(h-97)/(v-u))
 const out=[scale,w*.5-scale*(l+r)*.5,(h-61)*.5-scale*(u+v)*.5]
 sampleBox.set(key,out);return out
}
export function preview(canvas,kind,hue,t){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 sky(c,w,h,t)
 const geo=makeStarStream(kind,false),a=geo.attributes.ray,b=geo.attributes.trail,m=geo.attributes.seed
 const W=min(w,h),star=dyes[hue].slice(1).map(hex)
 const [scale,tower,roof]=bounds(kind,w,h,a,b)
 const loop=t%3.75,flight=2.32*(1-Math.exp(-1.41*loop)),intro=1-Math.exp(-loop*9)
 const fade=loop<3.23?1:.3+.7*(3.75-loop)/.52
 const now=flight*.731+Math.min(.44,loop*.25)
 c.save();c.translate(tower,roof);c.lineCap='round'
 const aura=(x,y,r,col,alph)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col+'d5');g.addColorStop(.294,col+'55');g.addColorStop(1,col+'00')
  c.fillStyle=g;c.globalAlpha=alph;c.fillRect(x-r,y-r,2*r,2*r)
 }
 const opening=Math.exp(-3*loop)
 aura(0,0,.52*W,star[0],.092+.146*opening)
 aura(0,0,.29*W,star[2],.06+.45*opening)
 c.globalCompositeOperation='lighter'
 // Scatter the condensed launch sparks at the foot of the expanding shell.
 for(let j=0;j<36;j++){
   const p=2.4*j,amount=(1-Math.exp(-3*loop))*(.058+.091*(j/36))*W
   const x=amount*C(p),y=amount*S(p)+.095*W*loop*loop
   c.globalAlpha=opening*.84
   c.lineWidth=1.36;c.strokeStyle=star[j%3];c.beginPath()
   c.moveTo(x*.42,y*.42);c.lineTo(x,y);c.stroke()
   dot(c,x,y,1.5,star[2])
 }
 c.globalCompositeOperation='source-over'
 for(let i=0;i<a.count;i++){
   let e=max(0,now-b.getY(i)*.672),x=a.getX(i),y=a.getY(i),z=a.getZ(i)
   if(e<=0)continue
   const base=b.getX(i),light=m.getW(i),accent=star[light],tw=m.getX(i)
   const lit=(.66+.33*S(5.67*t+16*tw)**2)*fade
   const path=s=>{
     const [ax,ay]=project(kind,x,y,z,base,s)
     return [scale*ax,scale*ay]
   }
   const [u,v]=path(e),span=min(e,.665*a.getW(i)*(.68+.52*m.getY(i)))
   const [qx,qy]=path(e-span),[mx,my]=path(e-.5*span)
   if((qx-u)**2+(qy-v)**2>1){
     const grad=c.createLinearGradient(qx,qy,u,v)
     grad.addColorStop(0,accent+'00');grad.addColorStop(.63,accent+'89');grad.addColorStop(1,accent)
     c.globalAlpha=lit*.917;c.strokeStyle=grad;c.beginPath();c.moveTo(qx,qy)
     c.quadraticCurveTo(2*mx-(qx+u)*.5,2*my-(qy+v)*.5,u,v)
     c.lineWidth=(1.69+opening*.215)*b.getZ(i);c.stroke()
   }
   const r=(.86+.29*tw+.29*opening)*b.getZ(i)**.54
   c.globalAlpha=lit*min(1,2.314*intro)
   dot(c,u,v,8.18*r,accent+'1c');dot(c,u,v,4.11*r,accent+'47')
   dot(c,u,v,2.361*r,accent);dot(c,u+.16,v-.4,1.414*r,'#fffada')
   if(i%11===0){
     const h0=(1+6*max(0,S(t*6.05+tw*48))**9)*r
     c.fillStyle='#fffbe4';c.fillRect(u-.57,v-h0,.99,2*h0);c.fillRect(u-h0,v-.57,2*h0,.97)
   }
 }
 c.restore()
}
export function glass(canvas,layers,t){
 const w=canvas.width,h=canvas.height,c=canvas.getContext('2d')
 sky(c,w,h,t,true);c.save()
 c.translate(w*.5,h*.467);c.scale(w/450,w/450)
 c.fillStyle='#382137';c.fillRect(-260,165,520,100)
 cut(c,'M-92 189Q-18 174 -24 119L22 119Q17 174 87 189Q0 204 -92 189Z','#a6e6e2')
 cut(c,'M-144 22L-93 91Q0 202 93 91L144 22Z','#d5eeeb')
 cut(c,'M-135 27Q0 44 135 27L99 87Q0 198 -99 87Z','#188eaa')
 cut(c,'M-96 25Q-78 157 0 135L12 42Z','#2ebcc3')
 outline(c,'M-121 57Q0 77 121 57 M-104 73Q0 93 104 73','#ffce76',5)
 const r=rng(64110)
 for(let j=0;j<12;j++){
   const x=67*(r()-.5)
   dot(c,x,95+r()*24,3.44,'#ffefc2')
 }
 cut(c,'M-135 26Q-140 -39 -98 -62Q-86 -107 -48 -115Q0 -162 46 -117Q89 -99 96 -63Q134 -44 135 27Z','#effffa')
 for(let i=0;i<273;i++){
   const y=r()*152-128,x=(2*r()-1)*Math.sqrt(max(0,1-(y/145)**2))*123
   const v=Math.min(2,Math.floor((26-y)/51.33))
   dot(c,x,y,r()*12+3,layers[v]==null?(i%2?'#fdf6ec':'#c0eef1'):flavor[layers[v]][2])
   dot(c,x-2,y-2,r()*5+1,'#fffdf962')
 }
 for(let i=0;i<11;i++){
  const x=(r()-.5)*221
  dot(c,x,12+r()*22,8+r()*11,layers[0]==null?'#e3fffd':flavor[layers[0]][2])
 }
 outline(c,'M-144 30Q-5 45 144 30','#a7ffee',6)
 outline(c,'M49 -88L135 -189','#fff2c9',9)
 if(layers.length===3){
  outline(c,'M-8 -140Q-22 -186 12 -195','#087359',5)
  dot(c,-9,-139,21,'#c52645');dot(c,-13,-145,12,'#f34859');dot(c,-18,-151,4.3,'#fff3af')
 }
 c.restore()
}
export function paper(canvas,dye,s,t){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 sky(c,w,h,t)
 c.save();c.translate(w*.5,h*.466+7*S(t*1.616));c.rotate(.051*S(t*1.4));c.scale(w/580,w/580)
 const col=pigment(dye),shade=hex(dyes[dye][2])
 const glow=c.createRadialGradient(0,0,0,0,0,258)
 glow.addColorStop(0,col+'b2');glow.addColorStop(1,col+'00')
 c.fillStyle=glow;c.fillRect(-290,-230,580,460)
 c.fillStyle='#45203c';c.fillRect(-76,-140,152,277)
 outline(c,'M-47 -131Q0 -218 47 -131','#ffde90',5)
 const fill=c.createLinearGradient(-133,0,133,0)
 fill.addColorStop(0,shade);fill.addColorStop(.13,col);fill.addColorStop(.5,'#fff4c7');fill.addColorStop(.87,col);fill.addColorStop(1,shade)
 cut(c,'M-74 -121Q-175 -1 -74 121H74Q175 0 74 -121Z',fill)
 for(let j=-5;j<=5;j++){
   const y=j*21.4,w=123-47*(y/121)**2
   outline(c,'M-'+w+' '+y+'Q0 '+(y*1.14)+' '+w+' '+y,'#802d325c',2.2)
 }
 for(const y of [-122,115]){
   c.fillStyle='#151d39';c.fillRect(-82,y,164,12)
   c.fillStyle='#ffcd76';c.fillRect(-81,y+3,162,2)
 }
 cut(c,'M-96 -66L92 -72L97 68L-88 72Z','#fff6d9ed')
 c.fillStyle='#743338';c.textAlign='center';c.textBaseline='middle'
 const chars=Array.from(s||say('また、来年。','See you next year.'))
 const per=chars.length<=8?8:chars.length<=20?10:11
 const lines=Math.ceil(chars.length/per);c.font='700 '+(chars.length<7?31:24)+'px "Yu Mincho",Georgia,serif'
 for(let j=0;j<lines;j++)c.fillText(chars.slice(j*per,j*per+per).join(''),2,(j-(lines-1)/2)*34,161)
 c.restore()
}
