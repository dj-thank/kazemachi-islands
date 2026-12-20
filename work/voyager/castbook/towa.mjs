/* Towa. +Y up, looks at +Z. Her left is +X. Time is continuous seconds.
   Every pose is a function of time & input; you can cut backwards safely. */
import {T, group, built, velvet, brass, mesh, material, unlit, V, lock, pi, tau, S,C, sat, wheel} from '../night/art.mjs'
const {abs,sqrt,max,min}=Math
export const swatches=[
 {shell:0xd6a356,tuft:0xffdda1,ear:0xa85c27,pina:0x657334,hem:0x485127,wing:0xffe7bd,lining:0xffc978,band:0xfff5dd,iris:0x359578},
 {shell:0x682e43,tuft:0x53273c,ear:0x802f32,pina:0xf28a19,hem:0xa8441a,wing:0x3995b9,lining:0x25607d,band:0xffe5b7,iris:0x289588},
 {shell:0xc65423,tuft:0x9c3f27,ear:0xb64e24,pina:0x087a76,hem:0x0b5056,wing:0x472b48,lining:0xba3b39,band:0xffb176,iris:0x1f8a66}]
const soot=0x301831,ink=0x191124,bronze=0xb1581a,saffron=0xffbb42,wool=0xffe1ae,coral=0xff7762,ivory=0xffecce,stitch=0xffdda0
const curve=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)))
const named=(p,name,...args)=>{let g=group(p,...args);g.name=name;return g}
function wing(p,s,pal,rev){
 const g=named(p,s>0?'wing.L • darn':'wing.R',s*.128,.493,-.064)
 // A continuous corrugated pair of fabric shells. Both ocelli adhere to the cloth.
 function at(u,v,h=0,layer=0){
  const ang=rev===1?-1.535+2.49*u:-1.593+2.562*u
  const edge=(rev>1?.553:.513)+layer*.106+.019*C(ang*4)+.023*Math.sqrt(.5-.5*C(u*tau*7))
  const r=(rev>=2?.15:.175)+(rev>=2?.478:.491)*Math.sin(v*1.23)-layer*.041+.009*C(u*tau*7)*v+h*.84
  const x=r*C(ang)+(rev===1?.009:.004)
  const z=(r*.748)*S(ang)-.041+v*.031+h*.12*S(ang)
  return [s*(x-.128),.019-edge*v-h*.45,z+.064]
 }
 built(g,b=>{
  for(let l of [1,0]){
   const intervals=l?[[0,.87,pal.lining],[.87,1,0x6cabac]]:[[0,.61,pal.wing],[.61,.73,0x60b0bc],[.73,.781,pal.wing],[.781,1,pal.band]]
   for(const [a,z,c]of intervals)b.sheet(c,84,Math.ceil(30*(z-a)),(u,v)=>at(u,a+(z-a)*v,0,l))
   b.path(l?pal.lining:pal.band,curve(99,u=>at(u,1,0,l)),.009,147)
   for(const u of [0,1])b.path(l?pal.lining:pal.wing,curve(16,k=>at(u,k,0,l)),.011,20)
   if(l===0){
    for(let i=1;i<7;i++){
     const u=i/7
     b.path(0x70b7c6,curve(19,t=>at(u,t*.68+.056,.002)),.0026,24,5)
     if(rev>1)for(let n=0;n<7;n++){
      const v=.147+n*.113
      b.rod(0xffe9bb,at(u+.011,v,.003),at(u+.011,v+.044,.003),.0019,5)
     }
    }
    for(const a of [.316,.777]){
     const oval=(r,j,h)=>at(a+C(j*tau)*r*.131,.494+S(j*tau)*r*.197,h)
     for(const [r,inner,col] of [[1,.84,0x80353b],[.84,.591,0xffda83],[.591,.409,0xc05629],[.409,.005,0x86342e]])b.sheet(col,42,5,(u,v)=>oval(r+(inner-r)*v,u,.008))
     b.path(0xffca67,curve(38,k=>oval(.848,k,.011)),.0032,45,6)
     if(rev>=2)b.path(0xffb546,curve(8,k=>oval(.309,.48+.23*k,.012)),.007,11)
    }
   }else if(s>0){
    for(const slope of [-1,1]){
     b.path(0xfcd192,curve(8,x=>at(.574+.048*x,.855+.09*(slope===1?x:1-x),.013,1)),.0063,11)
    }
   }
  }
 },velvet(),'Sky-blue mantle • brass eyes')
 return {g,s}
}
function antenna(p,s,pal,variant){
 const g=named(p,'antenna.'+(s>0?'L':'R'),s*.085,variant===2?.232:.218,.085)
 const a=t=>variant===2?[s*(.167+.14*S(t*5.46-1.54)),.07+.189*t+.09*S(t*5.46-1.54)+.024,.042*t]:[s*(.141*t+.317*t*t),.52*t-.183*t*t-.029*t*t*t,.077*t-.042*t*t]
 built(g,b=>{
  b.path(0x552338,curve(25,a),.013,38,9)
  for(let i=0;i<9;i++){
   const t=(i+.74)/10.35,[x,y,z]=a(t),k=1.041-i*.035
   let dx=s*(.141+.634*t),dy=.52-.366*t-.087*t*t
   const tilt=-Math.atan2(dx,dy)
   for(let j of [-1,1]){
    b.in(x,y,z,0,()=>b.ball(i%3?pal.ear:pal.tuft,0,.055*k,0,.027*k,.067*k,.017*k,16),tilt+j*.894,.16)
   }
  }
  b.in(...a(.95),0,()=>b.ball(pal.ear,0,.023,0,.022,.056,.016,16),-1.27*s)
 },velvet(),'Frond')
 return {s,g}
}
// Non-intersecting radial front decals on the eye. The second layer pivots for focus.
function eyes(head,s,pal,rev){
 const site=named(head,'eye.'+(s>0?'L':'R'),s*.154,.032,rev===1?.307:.293);site.rotation.y=s*.367
 const brow=named(site,'brow',0,.155,-.01)
 built(brow,b=>b.ball(wool,0,0,0,.06,.034,.032,23),velvet(),'Brow')
 const lid=named(site,'open')
 const pup=named(lid,'iris',0,0,0)
 built(lid,b=>{
  b.ball(soot,0,0,0,.111,.143,.049,43)
  b.ball(ivory,0,-.005,.003,.103,.134,.048,40)
  b.path(soot,[[.063*s,.084,.016],[.112*s,.061,.013],[.15*s,.071,.005]],.009,17)
  if(rev>1)b.path(soot,[[.071*s,.083,.016],[.099*s,.084,.014],[.129*s,.103,.001]],.0064,15)
 },velvet(),'Eye ring')
 built(pup,b=>{
  b.ball(0x172039,0,.004,.024,.095,.125,.047,42)
  b.ball(pal.iris,0,-.027,.034,.091,.091,.042,37)
  b.ball(0x55baa0,0,-.05,.041,.077,.059,.033,31)
  b.ball(ink,-s*.008,.023,.043,.072,.095,.042,39)
  for(let k=-2;k<=2;k++){
   const a=.44*k
   b.in(.076*S(a),-.018-.076*C(a),.063-.007*abs(k),0,()=>b.ball(k%2?0xffe1a7:0xe9ac5c,0,0,0,.0038,.008,.005,10),a)
  }
 },{roughness:.24,metalness:.04},'Lagoon')
 built(pup,b=>{
  b.ball(0xfff9df,-.036,.069,.075,.031,.034,.018,24)
  b.ball(0xfff7dd,.048,-.039,.067,.011,.011,.009,18)
 },unlit(0xffffff,{vertexColors:true}),'Window in eye')
 const shut=built(site,b=>b.path(soot,curve(17,k=>[(k-.5)*.201,.041*S(k*pi)-.021,.036-.015*abs(2*k-1)]),.0117,27,9),velvet(),'Smile')
 return (blink,look,down,feel,say,smile)=>{
  brow.position.y=(rev===1?.173:.18)+.018*feel+.009*say-.012*smile;brow.position.z=rev===1?-.01:-.119-.026*feel+.014*smile;brow.rotation.z=s*(.21*feel-.172-.14*smile)
  lid.visible=blink<.74;shut.visible=!lid.visible;lid.scale.y=max(.1,1-.94*blink+.058*feel)
  pup.position.set(.022*look-s*.003,-.016*down,.003)
 }
}
function brassCounter(p,s=1){
 const g=named(p,'counter • five sliders',.229*s,.138,.252)
 built(g,b=>{
  b.tor(saffron,0,0,0,.088,.011,true,59,11)
  b.rod(bronze,[-.085,-.027,0],[.085,-.027,0],.006,10)
  b.in(0,.086,0,pi/2,()=>b.tor(0xcb6827,0,0,0,.023,.008,true,24,7))
  b.box(bronze,0,.104,-.035,.024,.019,.065)
 },brass,'Counter')
 const beads=[]
 for(let i=0;i<5;i++){
  const q=named(g,'bead.'+(i+1),0,-.027,0)
  built(q,b=>b.ball(i===4?0xffedb7:saffron,0,0,0,.0115,.019,.018,17),brass,'brass')
  beads.push(q)
 }
 return {g,beads,tick(t,n){
  g.rotation.z=.058*S(4.14*t);g.rotation.y=.43*s+.023*C(t*3.851)
  for(let i=0;i<5;i++)beads[i].position.x=-.067+.024*i+.038*sat(i+1-n)
 }}
}



export function towa(parent,{variant=1,rev=2}={}){
 const pal=swatches[variant]
 const g=named(parent,'023 • トワ'),body=named(g,'torso',0,.264,0),head=named(body,'head',0,.803,.013)
 const boots=[],arms=[],gaze=[],feelers=[],wings=[]
 for(let s of [-1,1]){
  const boot=named(g,'boot.'+(s>0?'L':'R'),s*.136,0,.037)
  built(boot,b=>{
   b.ball(pal.tuft,0,.207,-.019,.097,.139,.112,22)
   b.ball(0x803327,0,.088,.022,.118,.083,.15,23)
   b.cyl(0x8f3b20,0,.128,-.015,.11,.1,.104,20)
   b.cyl(0xb86420,0,.144,-.016,.115,.112,.053,31)
   b.ball(saffron,s*.088,.144,.051,.031,.029,.023,16)
   b.in(0,.029,.023,0,()=>b.ball(0x4c2324,0,0,0,.124,.029,.155,26))
  },velvet(),'Leather • boot')
  boots.push({s,boot})
  const a=named(body,s>0?'sleeve.L':'sleeve.R',.212*s,.378,.084)
  built(a,b=>{
   b.ball(pal.shell,0,-.085,0,.099,.175,.103,28)
   b.cyl(pal.tuft,0,-.19,0,.102,.1,.084,29)
   b.ring(0xc5754c,.099,-.185,.0064,33)
   b.ball(ivory,0,-.267,.004,.079,.088,.083,24)
   b.ball(wool,-s*.057,-.25,.051,.043,.052,.039,18)
   for(let i=-1;i<=1;i++)b.ball(ivory,.043*i,-.317,.011,.032,.036,.044,14)
  },velvet(),'Sleeve')
  const tip=named(a,'palm',0,-.316,0)
  arms.push({s,shoulder:a,tip})
 }
 built(body,b=>{
  b.ball(pal.shell,0,.182,-.012,.298,.252,.277,37)
  b.cyl(pal.pina,0,.197,0,.228,.347,.365,48)
  b.ring(pal.hem,.346,.018,.012,51)
  b.ring(0xffb045,.282,.226,.012,51)
  for(let k=0;k<42;k++){
   const a=tau*k/42
   b.rod(stitch,[.34*S(a),.042,.34*C(a)],[.34*S(a+.081),.042,.34*C(a+.081)],.0027,6)
  }
  for(let s of [-1,1]){
   b.in(.104*s,.139,.295,s*.316,()=>{
    b.box(0xbf581e,0,0,-.003,.151,.139,.022,0,0,-.269)
    b.box(pal.pina,0,.003,.004,.141,.13,.022,0,0,-.269)
    b.rod(stitch,[-.066,.06,.004],[.066,.06,.004],.0036)
    for(let j=0;j<5;j++)b.rod(stitch,[-.058+.025*j,-.046,.034],[-.045+.025*j,-.046,.034],.0023)
    if(s>0)b.in(-.024,-.007,.026,0,()=>b.ball(ivory,0,0,0,.016,.027,.005,12),.62)
   })
   b.rod(pal.pina,[.155*s,.259,.211],[.178*s,.462,.123],.032)
   b.ball(saffron,.159*s,.277,.218,.028,.029,.016,19)
  }
  b.ball(pal.tuft,0,.374,0,.253,.156,.239,28)
  for(let i=0;i<19;i++){
   const a=tau*i/19
   b.in(.317*S(a),.449-.054*C(a),.295*C(a),a,()=>{
    b.ball(0xffdda7,0,0,0,.084,.086,.088,21)
    b.in(-.017,.035,.014,0,()=>b.ball(ivory,0,0,.01,.065,.083,.074,18),.489)
   })
  }
 },velvet(),'Work apron • ruff')
 built(head,b=>{
  b.ball(pal.shell,0,0,-.024,.398,.295,.344,52)
  for(let s of [-1,1]){
   b.in(s*.342,.046,-.086,0,()=>b.ball(pal.tuft,0,0,0,.084,.057,.109,22),-.34*s)
   b.in(s*.174,.001,.163,.353*s,()=>b.ball(ivory,0,0,0,.182,.198,.174,40))
   b.in(s*.287,-.071,.279,s*.442,()=>{
    b.ball(coral,0,0,0,.065,.045,.024,24)
    for(let j=-1;j<=1;j++)b.ball(0xfff6e4,.021*j,.001,.022,.0043,.0053,.0042,10)
    b.ball(pal.tuft,.014*s,.148,-.016,.011,.009,.011,13)
    b.ball(pal.tuft,.029*s,.124,-.009,.005,.005,.008,9)
   },s*.202)
   b.in(s*.046,.169,.249,.084*s,()=>b.ball(wool,0,0,0,.0053,.012,.008,10),-.256*s)
  }
  b.ball(0xffe6bd,0,-.113,.203,.232,.135,.143,43)
  b.ball(0xd95b20,0,-.028,.344,.029,.022,.024,24)
 },velvet(),'Plum mask')
 const mouth=named(head,'mouth',0,-.086,.346)
 mouth.rotation.x=.193
 const grin=built(mouth,b=>b.path(soot,curve(13,t=>[(t-.5)*.097,-.021*S(pi*t),-.004*((t-.5)*2)**2]),.0049,21),velvet(),'Closed')
 const lips=built(mouth,b=>{
  b.ball(0x4e1727,0,-.009,.001,.051,.05,.009,24)
  b.ball(0xff7661,.001,-.037,.006,.032,.018,.007,19)
 },velvet(),'Open')
 for(let s of [-1,1]){
  gaze.push(eyes(head,s,pal,rev))
  feelers.push(antenna(head,s,pal,variant))
  wings.push(wing(body,s,pal,rev))
 }
 // Seed vial is on the wearer's RIGHT side. Transparent glass encloses seven opaque seeds.
 const jar=named(body,'seed vial.R',-.224,.131,.254);jar.rotation.y=-.47
 built(jar,b=>{
  b.cyl(bronze,0,.082,0,.049,.05,.032,24)
  b.ring(saffron,.049,.082,.0054,25)
  b.rod(bronze,[0,.081,0],[0,.128,-.057],.0114)
  for(let i=0;i<7;i++)b.ball(i%2?0xffd06a:ivory,.032*C(i*2.18),-.048+.031*Math.floor(i/3),.032*S(i*2.18),.016,.019,.017,13)
 },velvet(),'Seeds')
 const glass=mesh(jar,new T.CylinderGeometry(.059,.064,.142,32),material(0x91cedc,{transparent:true,opacity:.259,roughness:.19,metalness:.13,depthWrite:false}));glass.name='glass'
 built(jar,b=>{
  b.ring(0xffeec0,.061,-.07,.0043,25)
  b.path(0xffefd9,[[-.034,-.037,.053],[-.032,-.023,.055],[-.031,.04,.052]],.003,18)
 },{roughness:.18},'Glass rim')
 const counter=brassCounter(body)
 function act(t,o={}){
  const {yaw=0,pan=0,pitch=0,tilt=0,step=0,stride=0,say=0,bow=0,hello=0,point=0,smile=0,look=0,down=0,feel=0,spread=0,listen=0,count=0,lift=0}=o
  g.position.set(o.x??0,o.y??0,o.z??0);g.rotation.y=yaw
  const sw=step*S(stride),hop=abs(sw),blink=o.blink??Math.max(smile,Math.exp(-((((t+.37)%4.33-2.139)/.081)**2)))
  for(const {s,boot}of boots){
   const up=max(0,step*s*C(stride))
   boot.position.y=.087*up;boot.position.z=.037+.169*s*sw;boot.rotation.x=.284*up
  }
  body.position.y=.264+.009*S(3.216*t)+.012*say+.042*hop+lift
  body.rotation.set(.021*S(2.36*t)+bow+.108*step,.031*C(t*3.226)+.078*sw,.019*C(t*2.406)+.046*sw)
  head.rotation.set(pitch+.019*C(3.18*t)+say*.05,pan+.04*S(t*2.562),tilt+.029*S(t*3.93)+.06*sw)
  head.position.y=.803+.005*C(3.577*t)
  for(const f of gaze)f(blink,look,down,feel,say,smile)
  for(const {s,g:a}of feelers)a.rotation.set(.17*S(4.9*t+.13*s)+.14*bow+.15*say+.082*sw,0,s*(-.037*C(4.731*t+.6*s)+(s===1?-.49:-.06)*listen+.101*feel))
  for(const {s,g:w}of wings){
   w.rotation.set(.038*S(t*3.74)+.147*step,s*.039*C(t*3.46),s*((rev===1?.06:.015)+.027*S(4.2*t)+.094*hop+.572*spread+.088*hello))
  }
  for(const {s,shoulder:q}of arms){
   const reach=(s>0?o.reachL:o.reachR)??1.201,invite=s<0?hello:point
   q.rotation.set(-reach-.06*C(3.96*t+s)-.483*sw*s-.251*invite,-s*(.39-.64*invite+.05*S(t*4.7)),s*(.022+.04*C(t*4.73)+invite*(s>0?.622:1.77+.29*S(12*t))),'YXZ')
  }
  grin.visible=say<.059;lips.visible=!grin.visible;grin.scale.x=1+.209*smile
  lips.scale.set(.62+.43*say+.309*smile,.27+.856*say,1)
  counter.tick(t,count);jar.rotation.z=.105*S(t*3.21)+.191*sw
  return lock(head,[0,.026,.227])
 }
 act(0)
 return {g,body,head,pivot:head,arms,boots,wings,feelers,counter,jar,mouth,act}
}