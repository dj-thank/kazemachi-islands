// The balloon ensemble over the piano. A basket, its tether and its flame share
// one transform. The same key the player's feet strike reaches the band aloft.
import {T,Yard,draw,mat,glow,grp,S,C,PI,tau,pose,repeat,glowTex,min,max,abs,rng} from './primitives.mjs'
import {wave,mix,hump,clamp} from './route.mjs'
import {dyes} from './hanabi.mjs'
const milk=0xffefbe,gold=0xf7b243,blue=0x13334b,plum=0x762b42
const {pow,sqrt,exp}=Math
function balloon(){
 const b=new Yard(),m=new Yard(),l=new Yard()
 const point=(v,a,extra=.0)=>{
   const r=1.882*S(v*PI)*(.79+.348*v)+.436*(1-v)+.066*v
   const scallop=1-.029*C(12*a)
   return [(r*scallop+extra)*S(a),2.084+4.676*v,(r*scallop+extra)*C(a)]
 }
 for(let i=0;i<12;i++){
   const a=i*PI/6,side=PI/6
   const n=i%3
   const piece=(model,col,low,high,segments=4)=>model.sheet(col,segments,3,(u,v)=>point(low+u*(high-low),a+side*v))
   piece(b,n?blue:plum,0,.212,3)
   piece(m,0xfefefe,.212,.509,4)
   piece(n?b:m,n?milk:0xffefba,.509,.79,4)
   piece(m,n?0xffffff:milk,.79,1,3)
   const x=point(.5,a+.5*side,.014)
   b.in(...x,a+.5*side,()=>b.box(gold,0,0,0,.321,.328,.063,0,PI/4))
   const v0=point(.063,a)
   b.rod(gold,[.576*S(a),.414,.576*C(a)],v0,.025,4)
   for(let [v,k]of [[.207,.038],[.51,.044],[.796,.054]])l.rod(milk,point(v,a,.062),point(v,a+side,.062),k,5)
 }
 b.cyl(blue,0,2.024,0,.479,.431,.235,12)
 b.cyl(gold,0,1.867,0,.36,.502,.185,12)
 l.ball(0xffd56e,0,1.574,0,.274,.328,.274,8)
 b.cyl(0x8b4331,0,.249,0,.651,.523,.533,10)
 b.cyl(gold,0,.49,0,.694,.677,.096,10)
 m.cyl(0xffefdb,0,.381,0,.64,.603,.162,10)
 l.cyl(0xffd46e,0,.076,0,.585,.551,.064,10)
 b.cyl(blue,0,6.773,0,.078,.191,.439,8)
 l.ball(milk,0,7.057,0,.136,.14,.136,7)
 // A tiny bell-ringer sits in the basket. Eyes and hat turn with the craft.
 b.ball(milk,0,.677,-.052,.304,.271,.296,9)
 for(let s of [-1,1]){
  b.ball(blue,s*.133,.708,-.311,.044,.046,.057,6)
  b.ball(milk,s*.311,.507,-.287,.087,.092,.124,6)
 }
 m.cyl(0xfff7ec,0,.912,-.029,.174,.346,.194,9)
 l.ball(milk,0,.996,0,.066,.075,.066,7)
 return [b.mesh(mat()),m.mesh(mat()),l.mesh(glow())]
}
function eighthNote(){
 const b=new Yard()
 b.in(-.061,-.125,0,0,()=>b.ball(0xffffff,0,0,0,.16,.128,.082,9),.34)
 b.cyl(0xffffff,.069,.056,0,.028,.032,.424,7)
 b.sheet(milk,6,3,(u,v)=>[.041+.206*u,.266-.181*u+.079*v+.052*S(PI*u),.044*C(u*PI)])
 return b.mesh(glow())
}
export function airBand(parent){
 const root=grp(parent),cnt=37,rand=rng(314021)
 root.name='空の十二音'
 const [raft,silk,seams]=balloon().map(mesh=>repeat(root,mesh,cnt))
 const flame=repeat(root,new T.Mesh(new T.IcosahedronGeometry(.153,0),new T.MeshBasicMaterial({color:0xffdd87})),cnt)
 const beat=repeat(root,eighthNote(),12*4+19)
 const order=[0,1,3,4,2,7,5,8,9,0,3,1]
 const flotilla=Array.from({length:cnt},(_,i)=>{
   const far=i>=12,j=i%12,side=i%2?1:-1,bias=rand()
   const x=far?(rand()-.5)*76:side*(8.9+3.61*rand()+.415*j),height=far?9.34+rand()*12:3.147+rand()*3+.568*j,z=far?32+rand()*42:1.63+3.284*j,scale=far?.269+.219*rand():.716+.334*rand()
   // Reserve the open cylinder over the garden for its flower and seed
   // flight. Neither the keel, nor the silk, nor the answering notes can
   // drift into it at the maximum lateral sway.
   const offset=Math.hypot(x+9.7,z-29.72)
   const left=x<0&&offset<14
   const clearX=left?Math.min(x,-9.7-Math.sqrt(14*14-(z-29.72)**2)):x
   return {x:clearX,height,z,bias,scale,side,far}
 })
 let seen=''
 const harmonics=[.84,.63,.81,.95,.93,.73,1.05,1.27]
 function colour(song,home){
   const hash=home+'/'+song.join()
   if(hash===seen)return
   seen=hash
   for(let i=0;i<cnt;i++){
    const key=song[i%12],k=key>=0?key:order[i%12],colour=dyes[(k+home)%10][1]
    silk.setColorAt(i,new T.Color(colour))
    for(let j=0;j<4&&i<12;j++)beat.setColorAt(i*4+j,new T.Color(j===1?milk:colour))
   }
   for(let j=48;j<beat.count;j++)beat.setColorAt(j,new T.Color(dyes[(j+home)%10][3]))
   silk.instanceColor.needsUpdate=beat.instanceColor.needsUpdate=true
 }
 let pulse=Array(12).fill(-99),old=-1
 return ({d,t,path,frame,reduced})=>{
   const song=frame.data.song,home=frame.town
   const f=hump(-29,-16,22,34,d)
   root.visible=f>.001
   if(!root.visible)return
   colour(song,home)
   const chord=path.elapse('keys'),hit=path.active.off
   if(hit>=0&&hit!==old)pulse[hit]=t
   old=hit
   for(let i=0;i<cnt;i++){
     const {x,height,z,bias,scale,side,far}=flotilla[i]
     let j=i%12
     const delay=chord-.275*j
     const since=min(delay<0?99:delay,t-pulse[j])
     const note=song[j],lit=note<0?0:hump(0,.19,.376,1.587,since)
     const alpha=bias*9.13+t*.413,tempo=reduced?.169:1
     const drift=sinus(alpha,far,tempo)
     const u=x+tempo*1.654*C(alpha+j*.929),v=z+tempo*1.096*S(alpha*.852)
     const y=height+.846*S(alpha*1.84)+.81*(note<0?.3:harmonics[note])+.98*lit+(1-f)*21
     const tilt=.05*S(t*.84+j),ang=Math.atan2(u,v-clamp(d,-5,11))*.618+.41*S(alpha),k=scale*f
     for(const b of [raft,silk,seams])pose(b,i,u,y,v,ang,tilt,drift,k)
     pose(flame,i,u,y+1.46*k,v,ang,0,0,k*(1+lit*.846),k*(1.893+1.53*lit))
     if(i<12)for(let h=0;h<4;h++){
      const age=since-.125*h,arc=clamp(age/2.51)
      let hgt=.19+arc*(y+.92)+2.36*S(arc*PI)
      // Keep the east-hand answer beyond the toy's boots, face and
      // winding key. Here the music comes from the outer fountain.
      const q=side<0?-(4.19+.284*S(h*1.59)):6.138+.118*S(h*1.59)
      let uu=mix(q,u,arc*arc)+(side>0?.168:.496)*S(arc*tau+h)
      const zz=mix(j+.5,v,arc)
      // The answering notes go around the little conductor's disc, rather
      // than through his head. A smooth spatial field keeps the arc continuous.
      const avoid=exp(-(((uu+5.38)/2.5)**2)-((zz-6.43)/3.3)**2)
      uu-=2.6*avoid;hgt+=2.1*avoid
      const sc=f*hump(.004,.172,1.71,2.461,age)*(note>=0?1.28*harmonics[note]:.001)
      pose(beat,4*i+h,uu,hgt,zz,PI+.53*S(t+j),.37*C(arc*tau+h),.16*S(t),sc)
     }
   }
   for(let i=48;i<beat.count;i++){
     // Keep the decorative refrain beyond both small stages. At x ~= -5.4
     // the old notes repeatedly passed through the conductor's face.
     const j=i-48,u=(j%2?1:-1)*(8.95+.72*S(t*.584+j*.432))
     pose(beat,i,u,3.81+1.83*S(j*.417+t*.612),1.1+j*1.07+1.31*S(t*.983+j),PI+.371*C(t+j),.39*S(t+j*.853),0,(.66+.53*path.effect('keys',5))*f)
   }
   for(const b of [raft,silk,seams,flame,beat])b.instanceMatrix.needsUpdate=true
 }
}
const sinus=(a,distant,r)=>S(a*1.376)*r*(distant?.063:.119)

