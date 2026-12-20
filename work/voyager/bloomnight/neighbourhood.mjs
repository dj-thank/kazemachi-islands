// Details for the walls seen from trains, the Ferris wheel and the post boat.
// They belong to the homes' existing night-window batch and follow local time.
const indigo=0x122e46,brass=0xfabe64,bark=0x834031,lemon=0xffcf6e,ivory=0xfff3d4,sea=0x197c93,rose=0xf17761
const {PI}=Math
function wing(b,l,c,p,w,h,count,ix,town,service){
 const warm=[0xffd895,0xffdb7f,0xffb267,0xffe0ad,0xffde85,0xffb482,0xffe1b9,0xffdd9b]
 const trim=(d,y,f,t)=>b.box(d,0,y,p+t*.5,w+.028,f,t)
 trim(indigo,.47,.88,.102)
 trim(c,1.119,.168,.124)
 trim(brass,1.187,.052,.147)
 for(let j of [-1,1]){
   const u=(w/2-.109)*j
   b.box(c,u,h*.5,p+.033,.124,h,.087)
   b.box(brass,u,h-.75,p+.075,.17,.083,.102)
 }
 for(let tier=0;tier<=count;tier++){
  const y=tier?1.844+tier*2.6:1.884
  if(tier){
    trim(c,y-1.143,.109,.085)
    trim(0xffe2a6,y-1.054,.062,.084)
  }
  const panels=service?3:2
  for(let j=0;j<panels;j++){
   let u=(j-(panels-1)*.5)*w/(panels+.458)
   const radius=service?.931:1.226,combo=3*j+7*tier+ix*11+town*13
   const depth=service?.115:.062
   b.box(c,u,y,p+.037,radius+.205,1.588,.082)
   b.box(indigo,u,y,p+.081,radius,1.335,.023)
   b.box(combo%4?0x185b80:0x177e82,u,y,p+.094,radius-.063,1.266,.015)
   if(combo%5>0)l.box(warm[combo%8],u,y,p+.106,radius-.069,1.249,.013)
   b.box(ivory,u,y,p+.119,.041,1.289,.022)
   b.box(ivory,u,y+.252,p+.125,radius+.042,.049,.022)
   // Half-drawn blinds and a different sill at each apartment.
   b.box(combo%5===0?c:combo%3?0xefb264:0x137c7e,u,y+.526,p+.137,radius+.075,.146+(combo%6)*.053,.032)
   b.box(0xebd5b1,u,y-.706,p+.126,radius+.286,.104,depth+.154)
   if(combo%6===2&&tier){
    b.box(bark,u,y-.582,p+.164,radius*.85,.174,.157)
    for(let z of [-1,0,1])b.ball(z?0x3ea464:0x98c459,u+.275*z,y-.423,p+.154,.143,.162,.13,5)
   }
  }
 }
 trim(indigo,h-.216,.17,.125);trim(c,h-.338,.065,.115)
 if(!service){
   // The ornamental gable faces the end of the block, clear of other walls.
   b.box(indigo,0,1.221,p+.119,.54,.653,.098)
   b.box(brass,0,1.222,p+.176,.457,.52,.083)
   b.cyl(c,0,1.22,p+.238,.171,.171,.029,12,0,0,PI/2)
   for(let j of [-1,1]){
    b.box(indigo,j*(w/2-.356),1.36,p+.119,.078,2.731,.092)
    b.box(c,j*(w/2-.356),2.41,p+.21,.152,.507,.153)
    l.box(lemon,j*(w/2-.356),2.41,p+.227,.157,.425,.16)
   }
 }
}
export function otherWindows(b,lights,paint,x,z,side,storeys,w,i,kind){
 const h=3.22+storeys*2.6,j=i-(side>0?1:0)
 const place=(phi,p,width,out)=>{
   lights.in(x,0,z,phi-side*PI/2,()=>{
    b.in(0,0,0,phi,()=>wing(b,lights,paint,p,width,h,storeys,i+5*kind,kind+2,out))
   })
 }
 place(PI,2.31,w,true)
 if(j===3||!j)place((j?1:-1)*side*PI*.5,w*.5,4.62,false)
 // Window wells on the party-wall portions which may rise above a neighbour.
 for(let s of [-1,1]){
   if(j===3&&s===side||!j&&s===-side)continue
   for(let f=1;f<storeys;f++){
     const y=4.45+2.6*f
     b.box(paint,s*(w/2+.007),y-1.127,0,.024,.136,4.62)
     for(let q of [-.88,.88]){
       b.box(indigo,s*(w/2+.016),y,q,.011,1.341,1.128)
       if((f+i)%4)lights.box(lemon,x-side*q,y,z+side*s*(w/2+.027),1.038,1.235,.014)
       b.box(ivory,s*(w/2+.038),y,q,.01,1.262,.055)
     }
   }
 }
}
