// Tiny glazed ceramics for two. A cup of tea is about one palm across.
// Saucer, foot, handle and the lip have separate cross sections. Tea is
// inset under the gold rim and the two vapours rise from the surface.
import {T,Yard,PI,S,C,tau,mat,glow,draw,grp} from './primitives.mjs'
import {wave} from './route.mjs'
const gold=0xecaa53,brass=0xaa6828,cream=0xffedce,rose=0xdc5d53,sea=0x118b90,deep=0x132c48,lemon=0xffdd86,red=0xb73a39
const circle=(b,c,x,y,z,r,d,q=10)=>b.cyl(c,x,y,z,r,r,d,q,0,0,PI*.5)
function rim(b,c,x,y,z,profile,n=34){
 for(let j=1;j<profile.length;j++){
   const [r0,y0]=profile[j-1],[r1,y1]=profile[j]
   b.sheet(c,n,1,(u,v)=>{
      const a=u*tau,r=r0+(r1-r0)*v
      return [x+r*S(a),y+y0+(y1-y0)*v,z+r*C(a)]
   })
 }
}
export function porcelain(room,x,z,a){
 const table=grp(room,x,0,z)
 table.rotation.y=-a
 const b=new Yard(),candy=new Yard(),coast=new Yard(),l=new Yard()
 b.tor(brass,0,.516,-.105,.264,.0065,false,56,5)
 b.tor(gold,0,.537,-.105,.264,.0045,false,57,5)
 b.cyl(0x22515c,0,.556,-.105,.236,.236,.002,68)
 b.tor(0x68b997,0,.557,-.105,.228,.0017,false,56,5)
 for(let j=0;j<40;j++){
   const r=.216,k=j*tau/40
   b.box(j%5?cream:gold,r*S(k),.557,r*C(k)-.105,j%5?.0026:.0061,.0015,j%5?.0052:.012,k)
 }
 // Pearl glaze outside the cup, golden saucers, a portrait of sun / moon.
 for(let s of [-1,1]){
  const X=s*.109,Y=.558,Z=-.102,m=s<0?sea:rose
  const ring=(c,r,y,d)=>b.tor(c,X,Y+y,Z,r,d,false,34,6)
  rim(b,m,X,Y,Z,[[.0002,0],[.048,0],[.062,.004],[.0702,.012],[.07,.0155],[.06,.014],[.047,.006],[.001,.006]])
  ring(cream,.065,.013,.0019);ring(gold,.0702,.0143,.0014)
  b.cyl(cream,X,Y+.008,Z,.029,.027,.004,22)
  ring(gold,.027,.0101,.002)
  rim(b,cream,X,Y,Z,[[.026,.008],[.03,.0155],[.037,.024],[.042,.037],[.045,.056],[.045,.066],[.046,.075],[.046,.082],[.044,.083],[.0425,.081],[.042,.066]],44)
  ring(m,.0384,.027,.00145);ring(gold,.0395,.0297,.0011)
  ring(m,.0458,.073,.0014);ring(gold,.045,.0824,.0015)
  b.cyl(0x79412a,X,Y+.0749,Z,.0425,.0425,.0016,44)
  b.tor(0xae642e,X,Y+.0759,Z,.0391,.0013,false,36,5)
  for(let j=0;j<16;j++){
    let a=j*tau/16
    b.ball(m,X+.045*S(a),Y+.066,Z+.045*C(a),.00164,.0015,.0016,6)
  }
  const loop=Array.from({length:22},(_,j)=>{
     const t=j/21
     return [X+s*(.0425+.027*S(t*PI)**.88-.006*t),Y+.051+.02*C(PI*t),Z]
  })
  b.path(m,loop,.0059,33,7)
  for(let y of [.034,.07])b.ball(gold,X+s*(y>.039?.044:.04),Y+y,Z,.006,.004,.009,7)
  const face=Z+.0449,mid=Y+.0485
  circle(b,m,X,mid,face,.0158,.0031,23)
  b.tor(gold,X,mid,face+.0021,.0155,.00145,true,21,5)
  if(s>0){
    circle(b,lemon,X,mid,face+.00271,.0064,.0021,17)
    for(let j=0;j<8;j++)b.box(cream,X+.0097*S(j*PI/4),mid+.0097*C(j*PI/4),face+.003,.00126,.004,.00113,0,-j*PI/4)
  }else{
    circle(b,lemon,X-.0012,mid,face+.0025,.0102,.001,19)
    circle(b,m,X+.002,mid+.0032,face+.00342,.00865,.001,22)
    b.box(cream,X+.0055,mid+.0038,face+.0044,.00232,.00493,.00066,0,.55)
  }
  // The two reflections are real curved facets just above the liquid.
  const gleam=t=>[X+.032*S(.421+t*1.13),Y+.07585,Z+.032*C(.421+t*1.13)]
  candy.path(0xf7bd64,Array.from({length:9},(_,i)=>gleam(i/8)),.00088,9,5)
  candy.ball(0xffe4a6,X+.023,Y+.07585,Z+.028,.0017,.0004,.0024,7)
  b.rod(gold,[s*.044,.562,-.022],[s*.163,.562,.009],.0026,9)
  b.ball(gold,s*.159,.5619,.0074,.017,.0027,.011,11)
  b.ball(0xe19d37,s*.159,.564,.0074,.012,.0018,.008,9)
  b.ball(m,s*.049,.5623,-.0202,.00783,.00419,.0062,8)
 }
 // A small sky-blue teapot. Spout and lid are swept rather than stuck
 // to the side, and fit between the note and the handles of both cups.
 const potY=.558,potZ=-.193
 b.cyl(cream,0,potY+.0017,potZ,.027,.028,.003,25)
 rim(b,0x13918d,0,potY,potZ,[[.026,.002],[.034,.006],[.044,.022],[.048,.042],[.046,.057],[.034,.073],[.03,.077],[.03,.082]],40)
 for(let [y,r]of [[.007,.035],[.069,.037],[.073,.034],[.081,.032]])b.tor(gold,0,potY+y,potZ,r,.00165,false,32,6)
 b.cyl(cream,0,potY+.086,potZ,.015,.033,.009,36)
 b.ball(gold,0,potY+.096,potZ,.0085,.009,.0085,12)
 b.cyl(0x935236,0,potY+.094,potZ,.013,.007,.004,18)
 const arc=f=>[.046*C(PI*f),potY+.061+.069*S(PI*f),potZ]
 b.path(brass,Array.from({length:33},(_,i)=>arc(i/32)),.0033,32,7)
 b.path(cream,Array.from({length:16},(_,i)=>arc(.29+.42*i/15)),.0051,16,7)
 for(let s of [-1,1])b.ball(gold,.043*s,potY+.061,potZ,.006,.006,.006,9)
 b.sheet(0x26aea4,25,9,(f,u)=>{
   const a=tau*f,r=.0165-.0098*u+.003*u**4
   return [-.037-.039*Math.sin(u*1.481)+r*S(a)*u,potY+.029+.057*u*u+r*S(a)*(1-u),potZ+r*C(a)]
 })
 b.tor(gold,-.07586,potY+.0861,potZ,.0097,.00127,false,22,5)
 b.cyl(0x633041,-.07591,potY+.083,potZ,.0091,.007,.002,24)
 for(let j=0;j<8;j++){
    let u=tau*j/8
    b.ball(j%2?gold:cream,.0102*S(u),potY+.043+.0103*C(u),potZ+.0481,.0041,.0049,.0021,8)
 }
 b.ball(0xffcc67,0,potY+.043,potZ+.0481,.006,.006,.005,7)
 // A folded note left between the two cups, with a single pressed flower.
 coast.in(.006,.558,-.282,.071,b=>{
   b.box(cream,0,.002,0,.131,.003,.081)
   for(let s of [-1,1]){
     b.rod(0xe7ad76,[.065*s,.00384,-.04],[0,.00384,.009],.00072,5)
     b.rod(0xe7ad76,[.065*s,.00384,.04],[.014*s,.00384,-.002],.00072,5)
   }
   b.cyl(red,0,.0047,.009,.0111,.0111,.0025,13)
   for(let j=0;j<5;j++)b.ball(lemon,.004*S(j*tau/5),.0064,.009+.004*C(j*tau/5),.002,.0011,.00245,6)
 })
 draw(table,b,mat({metalness:.133,roughness:.327}),'朝焼けの茶器　ふたりぶん')
 draw(table,coast,mat(),'おかえりの花封筒')
 draw(table,candy,glow(),'お茶に映る灯')
 const vapour=new T.ShaderMaterial({
   uniforms:{t:{value:0}},side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,
   vertexShader:`varying vec2 st;
     uniform float t;varying float seed;void main(){
       vec3 p=position; st=uv;seed=(p.z+.102)*187.+p.x*12.;
       float k=uv.y;float w=uv.x-.5;
       p.x+=sin(k*7.-t*1.711+seed)*(.0029+.015*k)+w*k*.027;
       p.z+=cos(k*5.+seed-t*.87)*.009*k;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
   fragmentShader:`varying vec2 st;varying float seed;uniform float t;void main(){
     float y=st.y,x=(st.x-.5)*2.;
     float r=1.-smoothstep(.43,1.,y);
     float a=exp(-x*x*5.3)*r*(.68+.25*sin(12.*y-t*2.3+seed))*(1.-pow(y,.42));
     gl_FragColor=vec4(1.,.955,.854,.306*a);
   }`
 })
 let mesh=new T.PlaneGeometry(.017,.174,4,15)
 for(let i=0;i<4;i++){
  const g=mesh.clone()
  g.translate((i<2?-1:1)*.109+.0086*(i%2?1:-1),.7214,-.102+(i%2?.011:-.011))
  const p=new T.Mesh(g,vapour);p.name='朝の湯気';p.frustumCulled=false
  table.add(p)
 }
 mesh.dispose()
 return t=>vapour.uniforms.t.value=t
}
// Build a starburst from separate miniature brass wires and jewel beads,
// keeping the light inside the edge of the porthole.
export function twilight(center){
 const b=new Yard(),lit=new Yard(),ink=0x113145
 for(let i=0;i<48;i++){
   const a=tau*i/48
   const h=1.071
   b.ball(i%3?gold:cream,h*S(a),h*C(a),.058,.0103,.0103,.019,7)
 }
 const w=(x,dy)=>[x,-.137-.299*x*x+dy,.181]
 for(let j=0;j<51;j++){
   const x=.89*(j/25-1)
   b.rod(0x1b4e60,w(x,-.018),w(x,.021),.009,6)
 }
 b.path(cream,Array.from({length:40},(_,j)=>w(.9*(2*j/39-1),.032)),.005,60,6)
 draw(center,b,mat({roughness:.318,metalness:.425}),'橋げたと窓の真鍮鋲')
 // Embroidered rays on the miniature sky are animated independently:
 // the yellow one launches first, the green and coral answer in turn.
 const bursts=[]
 for(let [j,[x,y,r,ink]]of [[.206,.136,.148,0x75ffe7],[-.544,.136,.141,0xffaab6],[.041,.507,.118,0xffd781],[.633,.352,.124,0xffeabe]].entries()){
   const q=grp(center,x,y,.036+j*.003)
   const shell=new Yard()
   for(let i=0;i<22;i++){
    const a=(i+.131*j)*tau/22,rr=r*(i%2?.711:1),s=S(a),c=C(a)
    for(let k=0;k<6;k++){
     const m=.32+k*.14,p=rr*m,h=.0014+.00273*(k===5?1:k/6)
     shell.ball(i%4?ink:cream,s*p,c*p-.022*m*m,0,h,h,h,5)
    }
    shell.rod(ink,[s*rr*.623,c*rr*.623-.009,0],[s*rr*.918,c*rr*.918-.018,0],.0012,5)
   }
   const light=draw(q,shell,glow({transparent:true,depthWrite:false,blending:T.AdditiveBlending}),'夜の散り菊')
   light.renderOrder=5
   bursts.push({q,light,y,j})
 }
 return function(t,power){
   for(const {j,q,light,y}of bursts){
    let f=(t*.343+j*.728+3.589)%1
    const a=wave(.0,.067,f)*(1-wave(.265,.698,f))
    q.visible=a*power>.011
    if(!q.visible)continue
    q.position.y=y-.105*f*f
    q.rotation.z=f*.32+j
    q.scale.setScalar(.1+.917*(1-Math.pow(1-Math.min(1,f*1.723),4)))
    light.material.opacity=a*power
   }
 }
}
export function cabin(shell,lit,i){
 const iron=0x113347,gilt=0xf6c26f
 for(let x of [-.068,.068])shell.box(iron,x,.054,.036,.005,.083,.005)
 for(let y of [.032,.076])shell.box(gilt,0,y,.038,.138,.006,.004)
 shell.box(iron,0,.013,.001,.139,.008,.065)
 shell.box(gold,0,.097,-.003,.149,.003,.079)
 for(let j=-1;j<=1;j++){
   shell.box(0x30334a,j*.041-.009,.046,.038,.008,.011,.002)
   shell.ball(i%2?0x1d4864:0x633849,j*.041-.009,.052,.038,.0066,.0066,.002,6)
   shell.box(brass,.041*j+.003,.054,.038,.002,.032,.001)
 }
 if(!i){
   shell.box(iron,.069,.053,.001,.007,.042,.046)
   lit.box(cream,.073,.056,.002,.002,.027,.034)
   for(let x of [-.031,.037])shell.rod(gilt,[x,.096,.007],[x+.031,.122,.007],.003)
   shell.rod(iron,[.004,.122,.007],[.069,.122,.007],.0026)
 }
}

