// Observatory express. Twenty different travellers and two cabin crews.
// The skin is rigid at each tiny joint. Each car draws all the faces,
// blinking eyes, scarves and paws together, on one shared skeleton.
import {T,Yard,PI,S,C,tau,mat,draw,grp} from './primitives.mjs'
const cream=0xffefd2,ink=0x12203c,gold=0xf7aa39,ruby=0xdb3756,green=0x009594,coal=0x291e35,pink=0xff8290,pale=0xf9ffff
const pelts=[0xf18a34,0x78e2d8,0xfdf2d0,0x673453,0xe0ae68,0xffa6be,0xe44b4c,0x5552b1,0x66aaff,0x2b4b9d]
const coats=[0x10837a,0x4280ca,0xc92b56,0xe1a046,0x227c9b,0xb83f53,0x129489,0x9c4e8d,0xb83765,0xb97c21]
const seats=[0x114573,0xa23c3e,0x045667,0x085164]
const n=(x,t)=>x-Math.floor(x/t)*t
function burst(b,x,y,z,r,c){
  for(let i=0;i<5;i++)b.rod(c,[x,y,z],[x+r*S(tau*i/5),y+r*C(tau*i/5),z],r*.169,6)
  b.ball(c,x,y,z,r*.478,r*.478,.013,8)
}
export function cabinCast(host,fixed,lamps,frame,rear){
 const g=new Yard(),crew=[],bones=[],mapping=[]
 const base=new T.Bone()
 bones.push(base)
 // Create a bone in local rest coordinates. Only its own additions to the
 // vertex stream are tagged. This permits eyes to move with the head.
 function childOf(parent,x,y,z,yaw=0){
    const a=new T.Bone()
    a.position.set(x,y,z);a.rotation.order='YXZ';a.rotation.y=yaw
    a.userData.id=bones.length
    bones.push(a);parent.add(a)
    return a
 }
 function rigid(bone,fn){
   const m=g.xyz.length/3
   g.in(bone.position.x,bone.position.y,bone.position.z,bone.rotation.y,fn)
   for(let i=m;i<g.xyz.length/3;i++)if(mapping[i]===undefined)mapping[i]=bone.userData.id
 }
 for(let s of [-1,1]){
   for(let j=0;j<5;j++){
     const z=-2.9+1.39*j,X=s*.914,id=j+(s>0?5:0)+(rear?10:0)
     const idx=(id*7+(rear?6:0))%10
     const hat=id%6,m=seats[(id+(rear?1:0))%4],coat=coats[(idx+(rear?3:0))%10]
     const pelt=pelts[idx],rabbit=idx===2||idx===5,bird=idx===9||idx===6
     const pivot=childOf(base,X,2.39,z,s*PI*.5)
     pivot.name='Seat '+(rear?'B':'A')+'-'+String(id%10+1).padStart(2,'0')
     // Side-facing velvet upholstery with safety bars, brass finials and
     // a small reading light through the upper part of the window.
     fixed.in(X,2.39,z,s*PI*.5,b=>{
       b.box(m,0,-.116,-.025,.69,.198,.609)
       b.box(m,0,.177,-.256,.624,.546,.119)
       b.ball(m,0,.435,-.255,.33,.16,.058,10)
       b.box(coat,0,.467,-.19,.389,.174,.021)
       b.box(gold,0,.418,-.174,.376,.016,.016)
       for(let d of [-1,1]){
         b.box(m,d*.316,.054,-.014,.096,.194,.596)
         b.box(0xbb6335,d*.316,.15,-.022,.091,.033,.566)
         b.rod(ink,[d*.295,.148,.219],[d*.295,.278,.223],.019)
       }
       b.box(cream,0,-.023,0,.597,.061,.538)
     })
     frame.in(X,2.39,z,s*PI*.5,b=>{
       b.rod(gold,[-.302,.274,.231],[.302,.274,.231],.018,8)
       b.rod(gold,[-.481,1.011,.367],[-.481,.919,.367],.022,8)
       b.cyl(ink,-.481,.975,.367,.056,.098,.066,12)
     })
     lamps.ball(0xffcb7d,s*1.28,3.312,z+s*.48,.075,.068,.075,8)
     // Shoulder axes sit inside the two spherical sleeves. The whole cast
     // faces the window to greet the passing whale harbour.
     const head=childOf(pivot,0,.532,.029)
     const blink=childOf(head,0,.017,0)
     const chirp=childOf(head,0,-.078,.23)
     const limbs=[]
     rigid(pivot,b=>{
       b.cyl(coat,0,.204,-.009,.134,.206,.326,13)
       b.ball(coat,0,.076,-.007,.211,.093,.162,10)
       b.tor(cream,0,.309,-.009,.158,.029,false,16,7)
       for(let j=0;j<3;j++)b.ball(gold,.025,.127+.059*j,.181-.012*j,.015,.015,.012,6)
       for(let d of [-1,1]){
          b.ball(ink,d*.107,.078,.146,.09,.074,.126,10)
          b.ball(id%3?cream:gold,d*.107,.04,.257,.091,.054,.071,10)
          b.ball(d>0?gold:cream,.063*d,.287,.156,.065,.044,.036,9)
       }
       b.ball(ruby,0,.284,.181,.035,.041,.03,7)
       for(let side of [-1,1]){
         const arm=childOf(pivot,side*.159,.269,.042)
         rigid(arm,b=>{
            b.ball(coat,side*.043,.013,.043,.076,.086,.095,10)
            b.rod(coat,[.031*side,0,.033],[.129*side,.119,.128],.062)
            b.ball(cream,.117*side,.105,.126,.077,.083,.071,9)
            b.ball(pelt,.154*side,.161,.146,.083,.092,.074,10)
            b.ball(cream,.139*side,.166,.204,.061,.057,.027,7)
         })
         limbs.push(arm)
       }
       rigid(head,b=>{
          b.ball(pelt,0,0,0,.263,.242,.207,14)
          b.ball(bird?cream:0xffe6c6,0,-.067,.125,.209,.139,.091,12)
          b.ball(bird?gold:coal,0,-.025,.214,bird?.071:.032,bird?.033:.022,bird?.045:.019,10)
          for(let d of [-1,1]){
            if(rabbit){
              b.ball(pelt,d*.125,.229,-.009,.069,.149,.06,9)
              b.ball(pink,d*.125,.239,.035,.037,.116,.028,9)
            }else if([4,1,7].includes(idx)){
              b.ball(pelt,.183*d,.17,.013,.096,.099,.07,9)
              b.ball(pink,.181*d,.179,.076,.054,.057,.027,9)
            }else if(!bird){
              b.cyl(pelt,.162*d,.184,0,.006,.112,.23,6,PI/6,-d*.22)
              b.ball(pink,.166*d,.196,.048,.042,.052,.035,8)
            }
            b.ball(0xf58b86,d*.153,-.055,.179,.047,.024,.012,9)
            if(idx===4||idx===5||id===11){
              b.tor(0x7f3331,d*.105,.015,.214,.086,.011,true,18,6)
              b.rod(0xd69339,[0,.018,.223],[d*.026,.018,.22],.009)
            }
          }
          if(hat===1||hat===3||bird){
             b.cyl(ink,0,.232,-.003,.17,.148,.087,16)
             b.cyl(gold,0,.211,-.003,.16,.16,.017,16)
             b.ball(ink,0,.214,.126,.156,.016,.094,10)
             burst(b,0,.242,.159,.031,lemon)
          }else if(hat===4||hat===0){
             for(let j=0;j<5;j++)b.ball(j%2?0xf27a57:ruby,-.147+.042*S(j*tau/5),.192+.042*C(j*tau/5),.132,.038,.042,.037,7)
             b.ball(lemon,-.147,.19,.157,.032,.035,.028,7)
          }
          rigid(blink,b=>{
            for(let d of [-1,1]){
              b.ball(cream,d*.101,.008,.181,.067,.079,.03,10)
              b.ball(0x242040,d*.101,0,.204,.05,.067,.022,9)
              b.ball(pale,d*.097-.014,.027,.226,.018,.024,.011,8)
              b.ball(0x678abd,d*.101+.008,-.033,.225,.022,.012,.008,8)
            }
          })
          rigid(chirp,b=>{
            b.ball(coal,0,0,-.016,.052,.031,.008,10)
            b.ball(pink,.0,-.013,-.009,.03,.011,.005,8)
          })
       })
     })
     crew.push({id,head,blink,limbs,chirp})
   }
 }
 // Lamps, ribbed sides, articulated steps, a small enamel letter on each side.
 for(let s of [-1,1]){
   const x=1.534*s
   for(let i=0;i<4;i++){
     frame.rod(i%2?teal:gold,[x,1.164+.083*i,-2.801],[x,1.164+.083*i,2.49],.014)
   }
   for(let k=-3;k<=3;k++){
     const z=k*.938-.210
     if(k===-1||k===0||k===1){
       lamps.ball(0x99fef0,x,2.012,z,.023,.023,.023,7)
       continue
     }
     frame.box(0xf9e6ac,x,1.863,z,.032,.251,.397)
     for(let d of [-1,1]){
       frame.rod(gold,[s*1.56,1.984,z+d*.198],[s*1.56,1.817,z],.015)
       frame.rod(gold,[s*1.56,1.739,z+d*.198],[s*1.56,1.836,z+.029*d],.011)
     }
     lamps.ball(k===2?0xff6f78:teal,s*1.571,1.845,z,.028,.043,.043,7)
     if(k!==3&&k!==-2)lamps.ball(0xffedb8,x,1.856,z+.469,.034,.042,.042,7)
   }
 }
 // Notched crest and two meridians carried by the brass locomotive nose.
 frame.tor(0xd99c32,0,1.841,4.934,.273,.031,true,25,6)
 for(let j=0;j<12;j++){
   const a=tau*j/12
   lamps.ball(0xffca59,.254*S(a),1.841+.254*C(a),4.958,.022,.022,.032,7)
 }
 const geometry=g.mesh(null).geometry
 if(mapping.length!==geometry.attributes.position.count||mapping.some(i=>!i))throw Error('seating weights')
 const indices=new Uint16Array(mapping.length*4),weights=new Float32Array(mapping.length*4)
 for(let j=0;j<mapping.length;j++){indices[4*j]=mapping[j];weights[4*j]=1}
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
 geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 const painting=mat({roughness:.657,metalness:.051,emissive:0x1e1226,emissiveIntensity:.214})
 const guests=new T.SkinnedMesh(geometry,painting)
 guests.name='窓ぎわの十人・'+(rear?'二両目':'一両目')
 guests.frustumCulled=false
 guests.add(base);host.add(guests)
 guests.bind(new T.Skeleton(bones))
 return (t,u)=>{
   const lift=Math.sin(PI*Math.min(1,Math.max(0,(u-.13)/.647)))**2
   for(let {id,head,blink,limbs,chirp}of crew){
     let q=id*2.39996,breath=S(t*(1.227+(id%5)*.152)+q)
     head.rotation.set(-.096-.069*breath-.1*lift,.244*S(t*1.551+q)+.109*S(t*.96+3*id),.088*C(t*1.997+q),'YXZ')
     blink.scale.y=.026+.974*Math.min(1,Math.abs(n(t+.276*id,2.66+.19*(id%6))-.191)/.083)
     chirp.scale.y=.236+(.17+.43*lift)*(1+S(t*(7.117+.37*(id%4))+q))
     for(let [j,p]of limbs.entries()){
       const side=j*2-1,swivel=S(t*(5.497+.281*(id%4))+q+2*j)
       let hello=lift+(1-lift)*(.5+.5*S(t*1.967+j*2.112+q))
       let a=hello*hello
       p.rotation.z=side*(-.91+a*(1.459+.354*swivel))
       p.rotation.x=.08+.087*S(t*3.23+id*1.73)
     }
   }
 }
}
const teal=0x019597,lemon=0xffdc6b

