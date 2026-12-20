// Sora Line. Structure around the rounded forward observation cabin.
const {PI,sin,cos}=Math
export const brow=[[2.80,1.40,2.95,.62],[3.4,1.30,2.94,.66],[3.95,.96,2.88,.56],[4.22,.02,2.77,.16]]
function rim(side,a,j,offset=.031){
 const [z,w,cy,h]=brow[j]
 return [(w+offset)*side*cos(a),cy+(h+offset)*sin(a),z+offset*(j===3?1:.23)]
}
export function windbreak(fixed,trim,bulbs,C,rear){
 // Under the glass, the swept ivory dash closes the little gap above the nose.
 const row=[[3.043,1.423,1.894,2.441],[3.452,1.347,1.832,2.502],[3.941,1.125,1.803,2.467],[4.238,.582,1.812,2.638],[4.348,.028,1.75,2.58]]
 function point(u,side,level){
   let k=Math.min(3,Math.floor(u*4)),w=u*4-k
   const [z,x,lo,hi]=row[k].map((n,j)=>n+(row[k+1][j]-n)*w)
   return [x*side,lo+(hi-lo)*level,z]
 }
 for(const d of [-1,1]){
   fixed.sheet(0x038484,8,4,(u,v)=>point(u,d,v))
   fixed.sheet(0xffebbf,8,4,(u,v)=>point(u,d*(1-v),1))
   fixed.sheet(C.teal,8,4,(u,v)=>point(u,d*(1-v),0))
   for(let k=0;k<4;k++){
     trim.rod(C.gold,point(k/4,d,.43),point((k+1)/4,d,.43),.045,10)
     fixed.rod(C.ivory,point(k/4,d,.86),point((k+1)/4,d,.86),.079,12)
     bulbs.rod(0x8aeadd,point(k/4,d,.59),point((k+1)/4,d,.59),.015,8)
   }
   for(let j=0;j<3;j++){
     const r=d
     for(const a of [.991,-.94]){
       trim.rod(C.gold,rim(r,a,j),rim(r,a,j+1),.042,11)
     }
     if(j>0){
      bulbs.rod(0x48959f,rim(r,.692,j,.012),rim(r,.692,j+1,.012),.012,7)
      trim.rod(0x327c94,rim(r,.522,j,.01),rim(r,.522,j+1,.01),.019,9)
     }
   }
   // Each section follows the contour of the windscreen, attached on
   // both edges. A slender ridge divides the wraparound front panels.
   for(const j of [1,2]){
     const points=Array.from({length:12},(_,i)=>rim(d,-.947+i*.1772,j,.021))
     trim.path(C.gold,points,.033,19,7)
     for(const p of [points[0],points.at(-1)])fixed.ball(C.ivory,...p,.063,.063,.058,12)
   }
   trim.rod(C.gold,[.035*d,2.46,4.317],[0,3.073,4.233],.032,9)
   trim.rod(C.deep,[.056*d,3.015,4.228],[.3*d,3.343,4.031],.031,9)
   // Amber eyeline and marking lights on the cheeks of the leading car.
   const rearColour=rear?0xe17155:0xa6fff3
   for(let i=0;i<3;i++){
     const z=3.224+i*.187,x=d*(1.412-i*.039)
     fixed.ball(C.dark,x,2.167,z,.053,.067,.066,12)
     bulbs.ball(rearColour,x+.038*d,2.167,z,.042,.042,.041,10)
   }
   trim.tor(C.gold,d*.99,1.6,4.282,.292,.037,true,28)
   trim.tor(C.gold,d*.99,1.6,4.338,.253,.012,true,27)
   // Small framed cheek panels echo the split tail of the delivery birds.
   trim.rod(0xd3a354,[d*.648,1.197,4.511],[d*.024,1.383,4.9],.023,8)
   fixed.rod(0x095865,[d*.644,1.224,4.499],[d*.022,1.421,4.913],.026,7)
 }
 fixed.ball(C.deep,0,2.532,4.226,.19,.177,.117,19)
 trim.tor(C.gold,0,2.546,4.342,.12,.021,true,23,8)
 bulbs.ball(0xe1f3ea,0,2.546,4.337,.109,.107,.017,16)
 for(let d of [-1,1])fixed.rod(C.deep,[d*.075,2.592,4.36],[0,2.504,4.36],.014,9)
}
export function navStripe(b,sign){
 // Enamel wing tips. Keep all paint inset from the bevel.
 for(const [x,z,x2,z2,k,c] of [[5.44,-3.212,6.335,-1.917,.036,0xe4523c],[5.25,-3.161,6.16,-1.798,.026,0xf6b92f],[4.966,-3.067,5.891,-1.621,.022,0x048f91]]){
   b.rod(c,[sign*x,.014,z],[sign*x2,.014,z2],k,9)
 }
 const x=5.16*sign,z=-2.065
 b.tor(0xe28b38,x,.019,z,.275,.036,false,26,7)
 for(let j=0;j<4;j++){
    const a=j*PI*.5
    b.rod(0xcd4936,[x,.018,z],[x+.218*cos(a),.018,z+.218*sin(a)],.04,9)
 }
 b.ball(0xf6ac4a,x,.055,z,.085,.042,.085,10)
}

