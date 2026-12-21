import {atTheSill} from './window-seat.mjs'
import {saloonCraft} from './saloon-craft.mjs'
import {Yard,T,PI,S,C,tau,draw,glow,grp,V,texture,board,mat,tint} from './primitives.mjs'
const navy=0x0b3045,trim=0xf7ae3e,coral=0xe34c40,tea=0x008783,paper=0xfff2cd,beam=0xffdd7e
const skin=new WeakSet()
function ornament(parent){
 if(skin.has(parent))return
 skin.add(parent)
 const g=grp(parent),p=new Yard(),l=new Yard()
 g.name='星あかり号・宵の特別仕立て'
 // The roof follows the outline of the original saloon. There is room
 // underneath for the passenger heads and the swinging straps.
 for(const s of [-1,1]){
   p.box(tea,1.415*s,.227,1.57,.065,.987,7.505)
   p.box(navy,1.435*s,-.149,1.57,.054,.244,7.515)
   p.box(coral,1.444*s,.191,1.57,.034,.328,7.52)
   l.box(trim,1.462*s,.371,1.57,.018,.034,7.52)
   l.box(beam,1.461*s,-.003,1.57,.023,.025,7.52)
   p.box(paper,1.441*s,.717,1.567,.052,.135,7.515)
   p.box(navy,1.433*s,2.393,1.559,.074,.218,7.551)
   p.box(coral,1.419*s,2.622,1.534,.075,.179,7.636)
   l.box(trim,1.462*s,2.703,1.534,.012,.04,7.636)
   p.box(navy,1.298*s,2.827,1.538,.336,.121,7.727,0,-s*.31)
   p.box(tea,1.03*s,2.906,1.538,.295,.086,7.674,0,-s*.218)
   for(const z of [-2.094,.236,2.744,5.212]){
     p.box(tea,1.44*s,1.566,z,.041,1.52,.137)
     l.box(trim,1.463*s,1.561,z,.012,1.615,.041)
     p.box(trim,1.442*s,.89,z,.071,.187,.139)
   }
   for(let i=0;i<30;i++){
     const a=i/30,h=a*tau*2,z=-2.067+a*7.521
     const y=.189+.081*S(h)
     l.box(i%5===0?paper:trim,1.47*s,y,z,.013,i%5===0?.088:.054,i%5===0?.088:.054,0,0,PI*.25)
     l.box(i%3===0?0xffdea1:0xf3a637,1.471*s,2.385,z,.025,.061,.094)
   }
   for(let z of [-1.046,4.203]){
     p.box(navy,.982*s,-.318,z,.754,.107,1.329)
     for(const a of [-1,1]){
       p.cyl(navy,.828*s,-.164,z+a*.381,.169,.169,.183,16,0,PI*.5)
       p.cyl(navy,1.119*s,-.164,z+a*.381,.111,.111,.663,12,0,PI*.5)
       p.cyl(trim,1.465*s,-.164,z+a*.381,.114,.114,.027,16,0,PI*.5)
       p.cyl(tea,1.482*s,-.164,z+a*.381,.082,.082,.028,16,0,PI*.5)
     }
   }
 }
 p.box(navy,0,2.937,1.538,1.945,.112,7.64)
 for(const z of [-.638,1.551,3.737]){
   p.box(tea,0,3.043,z,.938,.149,.927)
   for(let i=-3;i<=3;i++)p.box(trim,0,3.13,z+i*.121,.745,.031,.042)
 }
 for(const [z,d] of [[-2.225,-1],[5.383,1]]){
   const q=d<0?beam:0xff6940
   p.box(tea,0,.348,z,2.865,.963,.106)
   p.box(navy,0,-.195,z,2.951,.184,.212)
   p.box(coral,0,.197,z+.046*d,2.876,.324,.067)
   p.box(paper,0,.723,z+.044*d,2.887,.141,.06)
   p.box(navy,0,2.554,z+.019*d,2.881,.319,.102)
   l.box(trim,0,2.738,z+.062*d,2.917,.045,.069)
   p.box(trim,0,2.637,z+.112*d,1.294,.442,.09)
   p.box(navy,0,2.637,z+.158*d,1.24,.39,.061)
   for(const x of [-1,1]){
     p.box(tea,1.36*x,1.607,z,.129,1.658,.123)
     p.cyl(trim,x*.994,.37,z+d*.107,.18,.18,.133,22,0,0,PI*.5)
     p.cyl(navy,x*.994,.37,z+d*.171,.149,.149,.059,20,0,0,PI*.5)
     l.cyl(q,x*.994,.37,z+d*.201,.112,.112,.033,22,0,0,PI*.5)
     l.ball(d<0?0xfffbea:0xff7854,x*.994,.37,z+d*.227,.097,.097,.036)
     l.ball(q,x*1.127,2.569,z+d*.089,.092,.092,.059)
     for(let i=0;i<3;i++)l.box(beam,x*(.426+i*.045),.307+i*.116,z+.095*d,.333+i*.069,.053,.031,0,.158*x)
   }
   p.cyl(navy,0,.462,z+.141*d,.364,.364,.099,28,0,0,PI*.5)
   l.tor(trim,0,.462,z+.211*d,.314,.026,true,24)
   for(let i=0;i<8;i++){
     const a=tau*i/8,b=i%2===0?.184:.129
     l.box(i%2===0?paper:trim,S(a)*.143,.462+C(a)*.143,z+.211*d,.058,b,.02,0,-a)
   }
   l.ball(0xff7154,0,.462,z+.227*d,.079,.079,.027)
 }
 const name=texture(512,160,(c,w,h)=>{
   c.fillStyle='#fff3c4';c.font='bold 83px "Yu Mincho",serif';c.textAlign='center'
   c.fillText('星あかり',w*.5,87,410)
   c.font='bold 30px system-ui';c.fillStyle='#ffc458'
   c.fillText('S T A R L I G H T     •     0 7',w*.5,133)
 })
 board(g,0,2.637,-2.419,PI,1.211,.371,name)
 board(g,0,2.637,5.576,0,1.211,.371,name)
 // A paper globe and route line are visible from the front bench.
 for(const x of [-1,1])for(let i=0;i<4;i++){
   const z=.016+i*1.531
   p.rod(trim,[x*.959,2.119,z],[x*.959,2.521,z],.014)
   l.ball([0xff9960,0x64efe2,0xffde87,0xff8c7d][i],x*.959,2.261,z,.104,.128,.104)
   p.cyl(navy,x*.959,2.133,z,.053,.061,.034,9)
   p.cyl(navy,x*.959,2.387,z,.054,.053,.033,9)
 }
 draw(g,p,mat(),'七宝と朱の縁');tint(g,.46)
 draw(g,l,glow(),'ひかりの波模様')
}
// Switch lenses without changing speed, view angles or the actual route.
// Stations lie inside the town: use the saloon window until we are clear.
export function nightTrain(api,notice){
 const {env}=api.people.ctx
 let mode=0,forced=false,source=null,last=null
 let ticketRide=false,directed=false,heldLens=null
 let watchedYaw=0,watchedPitch=0
 function board(a){
  const j=a.journey
  if(source!==j){
   mode=0;source=j;heldLens=null
   ticketRide=!!(j&&!j.walking&&j.hops.length===1&&j.from.id===-1&&j.to.id===5&&a.options.night?.ticket?.isTrain)
   directed=ticketRide&&!a.reduced
   watchedYaw=j?.dir||0;watchedPitch=j?.tilt||0
  }
  if(!j||!ticketRide)return
  if(!a.options.night.ticket.isTrain){ticketRide=directed=false;mode=0;return}
  // Free look takes precedence, including touch drag. Never move the
  // character, the audio cue, the clock or the position along the line.
  if(directed&&(Math.abs(j.dir-watchedYaw)>.025||Math.abs(j.tilt-watchedPitch)>.025)){
    directed=false;mode=0
  }
  if(!directed)return
  // Follow distance, not wall time. The same landmark has the same framing
  // when a traveller pauses, uses the fast train or has a slower GPU.
  const t=j.travel
  mode=j.stage!=='enroute'?0:t<.042?0:t<.235?2:t<.403?1:t<.824?3:t<.954?1:0
 }
 function direct(){
  const j=env.state().journey
  if(!ticketRide||!j||source!==j||j.walking)return false
  heldLens=directed&&last?.ext?last.lens:null
  directed=!directed
  watchedYaw=j.dir;watchedPitch=j.tilt
  return true
 }
 function advance(){
  const j=env.state().journey
  if(!j||j.walking)return false
  source=j;directed=false;heldLens=null
  mode=(mode+1)%4
  return true
 }
 function pose(a){
  const j=a.journey
  board(a)
  if(!j?.pose?.cab||!mode){
   if(forced){api.resize();forced=false}
   last=null
   return false
  }
  const {s,pitch,heading,foot}=j.pose,rot=new T.Euler(pitch,-heading,0,'YXZ')
  const local=(x,y,z)=>V(x,y,z).applyEuler(rot).multiplyScalar(s).add(foot)
  const span=j.hop.line,clearance=Math.min(j.travel*span.length/j.hop.from.s,(1-j.travel)*span.length/j.hop.to.s)
  const cam=a.camera,portrait=cam.aspect<.84
  if(mode===3){
    atTheSill(j,local,cam,portrait,a.reduced)
    last={ext:false,clearance,view:'window',side:j.hop.viewSide}
    forced=true
    return true
  }
  const ext=mode===1&&j.stage==='enroute'&&clearance>11.4
  const side=j.hop.reverse?1:-1
  const f=1+.29*Math.max(0,.95/cam.aspect-1)
  const moving=!a.reduced?S((j.travel||0)*PI):0
  // The two tracking shots have opposite jobs. We come in level with the
  // carriage, look out through the koi chime, then rise behind the tail lamps.
  // Stopping the film camera holds its offset, even around a moving bend.
  let eye,center,fov,lens
  if(ext){
    const t=j.travel,back=t>.61
    const q=back?(t-.824)/.13:(t-.235)/.168
    const u=a.reduced?.5:Math.max(0,Math.min(1,q))
    const r=u*.61+.39*u*u*(3-2*u)
    const ratio=portrait?Math.min(1.855,1.36*Math.sqrt(.465/cam.aspect)):1
    if(directed){
      lens=back?
        [side*(5.6+2.68*r)*ratio,(2.64+3.86*r)*(portrait?1.12:1),(10.847+2.04*r)*ratio,0,portrait?1.779:1.527,2.038,portrait?65.7:46.4]:
        [side*(7.84-.34*r)*ratio,(5.22-2.691*r)*(portrait?1.12:1),(-9.24+6.5*r)*ratio,0,1.16+.211*r,1.61,portrait?64.2:46.9]
    }else lens=heldLens||[side*7.83*f,5.18*f,-8.82*f,0,1.04,1.857,portrait?60:45.5]
    eye=local(lens[0],lens[1],lens[2]);center=local(lens[3],lens[4],lens[5]);fov=lens[6]
    // The tracking camera travels outside the railway. Keep the whole car
    // (including the lamp at each end) but cut away columns beside the lens.
    // The base journey camera resets its near plane before every pose.
    cam.near=Math.max(.034*s,eye.distanceTo(center)-4.96*s)
  }else{
    eye=local(.015-.184*moving,1.326+.055*moving,portrait?-1.016:-.213+.275*moving)
    center=local(-.037-.056*moving,1.173,2.232);fov=portrait?97:66
  }
  cam.position.copy(eye);cam.lookAt(center)
  cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  last={ext,clearance,lens}
  forced=true
  return true
 }
 return {advance,direct,get ticketRide(){return ticketRide},get directed(){return directed},pose,install:a=>{const node=a.sky?.viaducts?.cab.node;if(node){ornament(node);if(!node.userData.saloonCraft){saloonCraft(a.sky.viaducts.cab,api.people.ctx);node.userData.saloonCraft=true}}},get mode(){return mode},get last(){return last}}
}
