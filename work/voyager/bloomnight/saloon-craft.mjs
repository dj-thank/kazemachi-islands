import {carriageLamps} from './carriage-lamps.mjs'
import {windowSeat} from './window-seat.mjs'
import {company} from './saloon-company.mjs'
import {Yard,T,PI,S,C,tau,draw,glow,grp,texture,board,mat,tint} from './primitives.mjs'
// All surfaces are in saloon metres. Nothing is attached to the movie camera.
export function saloonCraft(cab,ctx){
 const g=grp(cab.node),wood=new Yard(),brass=new Yard(),cloth=new Yard(),light=new Yard()
 g.name='宵便の展望室・旅のしつらえ'
 const gold=0xd6a65a,ink=0x103943,cream=0xf9e6b6
 // Mahogany panelling, inset cushions and a woven runner leave the aisle clear.
 for(const side of [-1,1]){
  for(let j=0;j<14;j++){
   const z=.94+j*.295
   cloth.box(j%2?0xb8493e:0xa63b37,side*1.025,.619,z,.502,.018,.281)
   cloth.box(j%2?0xca6250:0xb85043,side*1.188,.95,z,.024,.45,.28,0,.049*side)
   brass.box(gold,side*1.177,1.192,z,.026,.017,.24)
   for(const y of [.79,1.06])brass.ball(gold,side*1.166,y,z,.012,.012,.012,6)
  }
  for(const z of [.84,5.00]){
   wood.box(0x693b2b,side*1.04,.75,z,.52,.075,.083)
   brass.box(gold,side*1.04,.795,z,.55,.018,.087)
  }
  // Open lattice luggage shelves sit above the window sightline.
  for(const z of [1.1,2.9,4.7]){
   brass.rod(gold,[side*1.29,2.27,z],[side*.91,2.27,z],.015,6)
   brass.rod(gold,[side*1.29,2.39,z],[side*.91,2.27,z],.014,6)
  }
  for(let j=0;j<4;j++)brass.rod(gold,[side*(.93+j*.104),2.27,.91],[side*(.93+j*.104),2.27,4.87],.012,6)
  for(let j=0;j<17;j++)wood.box(j%3?0x9e6542:0xb0794d,side*1.292,.34,-1.7+j*.396,.032,.56,.375)
  for(const y of [.065,.652])brass.box(gold,side*1.27,y,1.58,.029,.024,7.18)
 }
 for(let z=-1.3;z<4.5;z+=.2){
  cloth.box(0x316469,0,.041,z,.91,.007,.017)
  for(const side of [-1,1])cloth.box(0xc5a06a,side*.478,.044,z,.022,.009,.052)
 }
 for(let x=-1.15;x<1.2;x+=.23)for(let j=0;j<4;j++){
  const z=-1.6+j*1.68+(Math.round(x*100)%2)*.22
  wood.box(0x9c663f,x,.020,z,.213,.002,.008)
  for(let k=0;k<2;k++)wood.box(0xd19a5b,x+.027*k,.0202,z+.7,.002,.001,.52)
 }
 // A framed constellation chart, postcard pocket and little reading lamps.
 wood.box(0x61382f,0,1.71,5.102,2.28,1.17,.037)
 brass.box(gold,0,1.71,5.073,2.18,1.08,.016)
 const route=texture(1024,512,(c,w,h)=>{
  c.fillStyle='#123c49';c.fillRect(0,0,w,h)
  c.strokeStyle='#54797a';c.lineWidth=1
  for(let x=25;x<w;x+=56){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}
  for(let y=18;y<h;y+=56){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  c.fillStyle='#f2d79c';c.textAlign='center';c.font='30px serif';c.fillText('星 あ か り 号',w/2,58)
  c.font='13px sans-serif';c.fillStyle='#92c8c3';c.fillText('THE EVENING POST  /  ISLAND CONSTELLATIONS',w/2,88)
  const pts=[[90,312],[266,210],[432,287],[621,170],[790,265],[928,155]]
  c.strokeStyle='#e3b967';c.lineWidth=5;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
  const labels=['風の港','紙の町','音楽堂','灯台坂','星見台','朝の温室']
  pts.forEach(([x,y],i)=>{c.fillStyle='#eacb8e';c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.fill();c.fillStyle='#123c49';c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill();c.fillStyle='#f2d79c';c.font='20px serif';c.fillText(labels[i],x,y+41)})
  c.fillStyle='#d6b98b';c.font='21px serif';c.fillText('一通の手紙が、明日の空をつなぐ。',w/2,433)
  c.fillStyle='#7fa7a6';c.font='13px sans-serif';c.fillText('CAR No.07     •     PLEASE TAKE YOUR MEMORIES WITH YOU',w/2,471)
 })
 board(g,0,1.71,5.057,PI,2.1,.998,route)
 for(const x of [-1,1]){
  brass.rod(gold,[x*.98,2.41,4.99],[x*.98,2.23,4.88],.018,8)
  brass.cyl(gold,x*.98,2.235,4.88,.072,.13,.095,12)
  light.cyl(cream,x*.98,2.184,4.88,.106,.106,.008,12)
 }
 // Someone is bringing letters and a weathered suitcase to the next island.
 for(const [z,width,h,color] of [[2.814,.536,.39,0x466d66],[4.49,.63,.53,0x8d4d30]]){
  wood.box(color,-1.03,.628+h/2,z,.412,h,width)
  for(const d of [-1,1]){
   brass.box(gold,-.813,.619+h/2,z+d*width*.33,.014,h*.95,.035)
   brass.box(0x6b3428,-1.03,.622+h,z+d*width*.33,.42,.018,.035)
  }
  brass.rod(gold,[-1.03,.66+h,z-.09],[-1.03,.71+h,z-.09],.015,6)
  brass.rod(gold,[-1.03,.71+h,z-.09],[-1.03,.71+h,z+.09],.018,6)
  brass.rod(gold,[-1.03,.71+h,z+.09],[-1.03,.66+h,z+.09],.015,6)
  wood.box(cream,-.801,.73+h*.3,z,.016,.11,.16)
 }
 // Coach number, access panels, hinges and flush brass rivets are part of
 // the shell, with 6mm clearance above the existing paint to avoid shimmer.
 const number=texture(256,160,(c,w,h)=>{c.fillStyle='#163a44';c.fillRect(0,0,w,h);c.strokeStyle='#ddb77b';c.lineWidth=4;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#edd5a1';c.textAlign='center';c.font='18px serif';c.fillText('宵 便',w/2,42);c.font='bold 76px serif';c.fillText('07',w/2,122)})
 for(const side of [-1,1]){
  const plate=board(g,side*1.493,.515,2.72,side*PI/2,.28,.18,number)
  for(const z of [-1.82,-.18,1.46,3.10,4.74]){
   for(const y of [.46,.64])brass.ball(gold,side*1.49,y,z,.009,.009,.009,6)
  }
  for(const z of [-2.09,5.21])for(const y of [1.11,1.88]){
   brass.cyl(gold,side*1.483,y,z,.023,.023,.11,8)
   wood.box(ink,side*1.465,y,z,.014,.15,.067)
  }
 }
 // Depth separated dashboard furniture: a glazed bezel, toggle guards,
 // etched labels and a real clock replace the unmarked cyan rectangle.
 const screen=texture(768,160,(c,w,h)=>{
  c.fillStyle='#143d46';c.fillRect(0,0,w,h);c.strokeStyle='#699585';c.lineWidth=3;c.strokeRect(8,8,w-16,h-16)
  c.fillStyle='#e0d6aa';c.font='24px monospace';c.textAlign='left';c.fillText('07  •  STARLIGHT EXPRESS',27,43)
  c.fillStyle='#89e5cf';c.font='bold 43px monospace';c.fillText('NEXT  ISLAND',27,99)
  c.fillStyle='#e3bb74';c.font='19px monospace';c.fillText('EVENING POST     •     ALL CLEAR',27,135)
 })
 let destination=null
 const wind=windowSeat(g),riders=company(cab),clockwork=carriageLamps(g,ctx),tick=cab.tick
 cab.tick=(t,j)=>{
  tick(t,j);riders(t,j);clockwork(t,j);wind(t,j)
  const id=j.hop?.to?.id
  if(id!==destination){
   destination=id;const c=screen.image.getContext('2d')
   c.fillStyle='#143d46';c.fillRect(20,56,728,57)
   c.fillStyle='#89e5cf';c.font='bold 43px monospace';c.textAlign='left'
   c.fillText('NEXT  '+(id==null?'ISLAND':ctx.W.short(id+1)),27,99,711)
   screen.needsUpdate=true
  }
 }
 const face=board(g,0,.976,-1.493,0,.814,.146,screen);face.rotation.x=-.511
 for(const x of [-.48,.48])for(const z of [-1.69,-1.45])brass.cyl(gold,x,.978,z,.014,.014,.01,8)
 for(let i=0;i<5;i++){
  const x=(i-2)*.168
  brass.cyl(0x45595b,x,.881,-1.303,.022,.022,.035,9)
  light.ball(i===0?0xf6b263:0xa4c5ad,x,.904,-1.30,.013,.013,.013,6)
 }
 const plaque=texture(768,96,(c,w,h)=>{c.fillStyle='#183e47';c.fillRect(0,0,w,h);c.strokeStyle='#b28e54';c.strokeRect(3,3,w-6,h-6);c.fillStyle='#e6ca92';c.font='26px serif';c.textAlign='center';c.fillText('星 あ か り 号    ／    宵 便  ０７',w/2,59)})
 board(g,0,2.395,-1.939,0,1.77,.173,plaque)
 // Brass clock at the roof beam: legible hands, no transparent fake reflection.
 brass.cyl(gold,.0,2.237,-1.961,.105,.105,.019,24,0,0,PI/2)
 light.cyl(cream,0,2.237,-1.946,.088,.088,.014,24,0,0,PI/2)
 for(let i=0;i<12;i++){const a=tau*i/12;wood.box(ink,S(a)*.071,2.237+C(a)*.071,-1.935,.006,.013,.006,0,-a)}
 const woodFinish=mat({roughness:.69})
 woodFinish.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 saloonPosition;\n'+shader.vertexShader
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsaloonPosition=position;')
  shader.fragmentShader='varying vec3 saloonPosition;\n'+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   // Wide oil grain stays subpixel stable as the player walks past.
   float grain=sin(saloonPosition.z*47.+sin(saloonPosition.x*37.)*.7+sin(saloonPosition.y*13.)*.3);
   diffuseColor.rgb*=.95+.05*grain;`)
 }
 woodFinish.customProgramCacheKey=()=> 'saloon-oil-grain-1'
 draw(g,wood,woodFinish,'油を含んだ寄木と旅鞄')
 draw(g,cloth,mat({roughness:.96,metalness:0}),'織り布と鋲留めの座席')
 draw(g,brass,mat({roughness:.29,metalness:.61}),'磨かれた真鍮の手仕事')
 draw(g,light,glow(),'読書灯と琥珀の計器灯')
 tint(g,.28)
 return g
}
