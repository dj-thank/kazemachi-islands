// Original district assets. A common enamel edge, brass fasteners and coloured glazing
// link the three places. All parts are genuine 3D geometry with baked vertex colour.
import {C,group,cyl,ball,rim,arc,rod,place,box,curve,plate,tau,pi,cos,sin} from './structures.mjs'
import {hallPost} from './street-solids.mjs'
import {ringPlans,flowerNames} from './places.mjs'
const {ink,nav,ice,pearl,white,gold,lemon,red,orange,teal,green,blue,mint,pink,coral,plum}=C
const tealInk=0x00647a,tide=0x04b5b0,lagoon=0x6ce2db,brass=0xe99531,snow=0xfff5d3,rose=0xe7396f,lilac=0x956aea,cherry=0xda405e,berry=0x9c2855
const stem=0x108674,leaf=0x7fc644,fern=0x27b587,jade=0x035558
const night=0x383273,magenta=0xd13b83,orangeRed=0xed562d
export const flowerInk=[rose,0xffaa15,0x178ed7]
export const craftBook=[]
const asset=(id,name,chapter,draw)=>craftBook.push({id,name,category:chapter,make:()=>{let p=group();draw(p);return p}})
const oval=(p,c,x,y,z,a,b,d,n=10,tilt=0)=>{let v=ball(p,c,x,y,z,a,b,d,n);v.rotation.z=tilt;return v}
const spoke=(p,i,n,r=0,h=0,off=0)=>{let a=i*tau/n+off;return place(p,group(),sin(a)*r,h,cos(a)*r,a)}
const bars=(p,c,coords,r,n=7)=>{for(let i=1;i<coords.length;i++)rod(p,c,coords[i-1],coords[i],r,r,n)}
function star(p,c,x,y,z,r,points=5){
 const v=[];for(let k=0;k<points*2;k++){let t=k*pi/points,s=r*(k%2?.48:1);v.push([s*sin(t),s*cos(t)])}
 return place(p,plate(group(),c,v,0,r*.13),x,y,z)
}
function clock(p,x,y,z,s=1){
 const f=place(p,group(),x,y,z);f.scale.setScalar(s)
 for(let [r,c,z0] of [[1.12,ink,0],[1.03,gold,.128],[.93,snow,.21]])cyl(f,c,0,0,z0,r,r,.13,48,0,0,pi/2)
 for(let k=0;k<24;k++){let a=k*pi/12;box(f,k%2?brass:tealInk,.81*sin(a),.81*cos(a),.306,k%6?.048:.115,k%2?.085:.177,.053,0,-a)}
 rod(f,tealInk,[0,0,.36],[.57,.34,.36],.052);rod(f,ink,[0,0,.388],[-.31,.27,.388],.068)
 rod(f,orangeRed,[-.069,.13,.412],[.29,-.61,.412],.018)
 ball(f,red,0,0,.436,.095)
 return f
}
function post(p,x,y,z,c,scale=1){
 let q=place(p,group(),x,y,z);q.scale.setScalar(scale)
 cyl(q,ink,0,.185,0,.16,.22,.37,12)
 cyl(q,c,0,.93,0,.058,.071,1.58,12)
 cyl(q,gold,0,1.62,0,.24,.095,.18,12)
 ball(q,snow,0,1.96,0,.26,.345,.26,12)
 cyl(q,c,0,2.25,0,.06,.29,.17,10);ball(q,gold,0,2.38,0,.067,.1,.067,8)
}
function railVehicle(g,c,front){
 // +X runs tangentially to the track. Each car uses an independent bogie pose.
 for(let [z,w] of [[-.47,.178],[.47,.178]])for(let x of [-1.26,1.26]){
 cyl(g,ink,x,-.71,z,.214,.214,w,12,0,0,pi/2)
 cyl(g,brass,x,-.71,z*1.19,.099,.099,.056,12,0,0,pi/2)}
 const rig=place(g,group(),0,0,0);if(front<0)rig.rotation.y=pi
 box(rig,tealInk,0,-.51,0,3.7,.34,1.37);box(rig,white,0,.04,0,3.72,1.35,1.47)
 const cabin=front?1.46:1.73
 if(front){
 oval(rig,c,1.58,-.22,0,.51,.48,.724,16)
 oval(rig,ink,1.56,.22,0,.49,.48,.718,18)
 oval(rig,0x4287a0,1.62,.27,0,.461,.355,.66,16)
 box(rig,c,1.73,.612,0,.361,.168,1.24);box(rig,c,2.03,.18,0,.061,.7,.047)
 for(let z of [-.4,.4])oval(rig,lemon,1.978,-.258,z,.075,.089,.104,10)
 }
 for(let k of [-1,1]){
 let q=place(rig,group(),0,0,0,k>0?0:pi)
 box(q,c,0,-.378,.748,3.72,.316,.07);box(q,gold,0,-.48,.793,3.68,.041,.018)
 for(let j=0;j<4;j++){let x=(j-1.5)*.866
 box(q,ink,x,.18,.748,.74,.723,.05);box(q,0x69c7d9,x,.196,.784,.601,.575,.033)
 box(q,0x2b7295,x,.044,.802,.6,.219,.02);box(q,white,x-.14,.318,.811,.062,.284,.02,0,-.41)
 if(!((j+(front||0))%2)){ball(q,gold,x+.097,.112,.82,.102,.11,.038,8);box(q,tealInk,x+.097,-.018,.82,.211,.089,.056)}
 }
 box(q,c,0,.6,.746,3.73,.092,.072)
 for(let j of [-1,1]){box(q,white,j*.01,.14,.824,.045,.88,.035);box(q,gold,j*.075,.094,.83,.022,.133,.011)}
 }
 box(rig,c,0,.752,0,3.78,.2,1.55);box(rig,white,0,.89,0,3.54,.13,1.389)
 for(let x of [-1.1,.02,1.1])box(rig,c,x,1,0,.72,.13,.81)
 if(!front)bars(rig,nav,[[-.43,.97,0],[0,1.48,0],[.43,1,0]],.046)
 else{
 star(rig,white,-1.2,-.35,.79,.15);star(rig,white,-1.2,-.35,-.83,.15)
 // Route pictograms on both faces of the cab roof stay readable from either platform.
 for(let k of [-1,1]){
 const tab=place(rig,group(),.66,1.35,k*.02,k===1?0:pi)
 cyl(tab,ink,0,0,0,.536,.536,.071,22,0,0,pi/2)
 cyl(tab,snow,0,0,.056,.47,.47,.068,22,0,0,pi/2)
 if(front>0)floret(tab,0,0,0,.108,.342,0,true)
 else{
 oval(tab,night,-.101,-.196,.123,.154,.103,.061,9,.33)
 rod(tab,night,[.025,-.17,.123],[.025,.316,.123],.048)
 rod(tab,magenta,[.021,.285,.131],[.241,.156,.13],.073)
 }
 }
 }
}
for(let i=0;i<2;i++){
 const {r,paint:c}=ringPlans[i]
 asset('p_track'+i,i?'朱の内回り軌道':'翡翠の外回り軌道','環状駅',g=>{
 const count=i?120:168
 for(let [dr,h,w,k] of [[0,-.61,.328,ink],[0,-.45,.414,c],[0,-.106,.12,ice],[.48,-.09,.113,nav],[-.48,-.09,.113,nav],[.85,-.25,.082,gold],[-.85,-.25,.082,gold]])rim(g,k,0,h,0,r+dr,w,false,count)
 for(let j=0;j<count;j++){let q=spoke(g,j,count,r,-.22)
 box(q,j%7?white:gold,0,0,0,.28,.18,1.746);if(j%4===0)box(q,c,0,-.313,.53,.342,.457,.184)}
 for(let j=0;j<12;j++){
 let q=spoke(g,j,12,r,0,pi/12)
 let h=i?3.775:1.547
 for(let k of [-1,1]){
 rod(q,k>0?white:c,[0,-h,-1],[k*1.54,-.69,0],.19,.09)
 rod(q,gold,[0,-h,-1],[k*.86,-1.02,.08],.05,.05)
 }
 cyl(q,nav,0,-h,-1,.76,.32,.55,10);ball(q,c,0,-h-.44,-1,.32,.56,.32,10)
 }
 })
 for(let j=0;j<2;j++)asset('p_car'+i+j,(i?'あかね':'みなも')+(j?'・客車':'・先頭車'),'環状駅',g=>railVehicle(g,c,j?0:i?-1:1))
}
asset('p_hall','旅時計の大屋根','環状駅',p=>{
 // Raised observation canopy. Supports stay clear of the train path.
 for(let k=-2;k<=2;k++){
 let x=k*3.4
 if(k===0)box(p,tealInk,0,3.715,0,7.124,.221,.284)
 else for(let s of [-1,1]){
 cyl(p,ink,x,.28,hallPost(k,s),.263,.34,.56,8)
 cyl(p,tealInk,x,2,hallPost(k,s),.101,.152,3.58,12)
 for(let y of [.63,2.6,3.29])cyl(p,gold,x,y,hallPost(k,s),.16,.16,.11,8)
 for(let j of [-1,1])rod(p,tealInk,[x,2.81,hallPost(k,s)],[x+j*1.47,4,hallPost(k,s)],.07)
 }
 curve(p,tide,[[x,3.72,2.44],[x,4.29,1.22],[x,4.56,0],[x,4.29,-1.22],[x,3.72,-2.44]],.105,12)
 }
 for(let j=0;j<14;j++){
 let x=j*1.03-6.695
 for(let k=-4;k<=4;k++){
 let q=k*.51
 box(p,k===0?gold:j%2?0x87d6db:white,x,4.6-q*q*.16,q,1.03,.112,.57,0,0,Math.atan(q*.32))
 }
 for(let s of [-1,1])box(p,j%2?teal:white,x,3.71,s*2.34,1.02,.27,.16)
 }
 for(let d of [-1,1]){
 box(p,tealInk,0,3.852,d*2.32,14.79,.19,.199)
 box(p,gold,0,3.943,d*2.33,14.87,.075,.2)
 for(let i=-2;i<=2;i++){let x=3.41*i
 for(let dx of [-1,1])rod(p,brass,[x+dx*.828,3.86,d*2.07],[x+dx*.828,3.15,d*2.07],.042)
 box(p,nav,x,2.98,d*2.07,2.24,.58,.168)
 for(let u=-3;u<=3;u++)box(p,u===-3?gold:mint,x+u*.253,2.98,d*2.165,u===-3?.188:.146,u===-3?.345:.17,.042)
 }}
 clock(p,0,4.28,2.39,1.15)
 for(let k of [-1,1]){let q=place(p,group(),k*6.83,3.87,0)
 cyl(q,tealInk,0,.97,0,.14,.217,2.01,10);ball(q,gold,0,2.07,0,.196)
 plate(q,coral,[[0,1.92],[k*1.64,1.54],[0,1.03]],0,.04)}
})
asset('p_face','空路の双翼時計','環状駅',p=>{
 clock(p,0,0,0,2.23)
 for(let i of [-1,1])for(let j=0;j<3;j++){
 let m=place(p,group(),2.18*i,1.1-j*.74,0)
 plate(m,[tealInk,tide,brass][j],[[0,0],[i*(4-j*.86),.71],[i*(3.23-j*.76),-.15],[0,-.54]],-.15,.33,.036)
 }
})
asset('p_signal','真鍮の信号灯','環状駅',p=>{
 cyl(p,nav,0,.3,0,.27,.385,.6,12)
 cyl(p,tealInk,0,2,0,.093,.132,3.52,12)
 for(let i of [0,1,2]){let y=2.54+i*.56
 box(p,ink,0,y,0,.58,.59,.39)
 cyl(p,gold,0,y,.224,.234,.234,.064,16,0,0,pi/2)
 ball(p,[mint,gold,red][i],0,y,.262,.188,.188,.081,12)
 box(p,nav,0,y+.251,.303,.541,.061,.299,0,0,.15)}
 ball(p,gold,0,4,0,.14)
})
asset('p_board','発着ホーム','環状駅',g=>{
 for(let [h,s,c] of [[-.45,.36,nav],[-.25,.19,teal],[-.105,.22,pearl]])box(g,c,0,h,0,16.8,s,4.85)
 for(let j of [-1,1]){
 box(g,gold,0,.014,j*2.09,16.33,.028,.13)
 for(let i=-18;i<=18;i++)box(g,i%4?ice:tide,i*.442,.021,j*1.838,.2,.038,.11)
 }
 for(let k of [-1,1])for(let j of [-1,1])post(g,k*8,0,j*1.76,tide,.95)
})
asset('p_lift','白いらせん階段','環状駅',g=>{
 cyl(g,tealInk,0,3.51,0,.5,.73,7.02,20)
 let rail=[]
 for(let i=0;i<36;i++){
 let a=tau*i/36,q=spoke(g,i,36,2.18,.194*i)
 // Taper the tread to the spindle so adjacent steps share an edge.
 // A row of constant-width boards left slots outside and doubled back
 // on itself on the inside of the turn.
 const lo=.472,hi=3.833,cut=Math.tan(pi/36)
 const tread=plate(q,i%3?pearl:tide,[[-lo*cut,lo-2.18],[lo*cut,lo-2.18],[hi*cut,hi-2.18],[-hi*cut,hi-2.18]],0,.194)
 tread.rotation.x=pi/2;tread.position.y=.095
 box(q,gold,0,.10,1.522,.54,.037,.087)
 cyl(q,tealInk,0,.54,1.5,.036,.036,.94,6)
 rail.push([3.68*sin(a),1.02+i*.194,3.68*cos(a)])
 }
 // One extra landing above the first step meets the upper bridge.
 const cap=plate(g,pearl,[[-.11,.61],[.11,.61],[.39,3.72],[-.39,3.72]],0,.148)
 cap.rotation.x=pi/2;cap.position.y=6.959
 curve(g,brass,rail,.064,62)
})
export function floret(g,k,x,y,z,s=1,a=0,low=false){
 const p=place(g,group(),x,y,z,0,a);p.scale.setScalar(s)
 const count=[9,12,5][k],tint=[0xff86ac,lemon,0x6ee5ee][k],c=flowerInk[k]
 for(let i=0;i<count;i++){
 let t=i*tau/count,q=place(p,group(),0,0,0,0,-t)
 oval(q,i%2?c:tint,0,.65,0,[.32,.197,.415][k],.552,.146,low?6:10)
 if(!low){oval(q,c,0,.48,.09,.164,.312,.113,8,.08)
 if(!k)oval(q,tint,.148,.36,.171,.183,.33,.126,8,.4)}
 }
 ball(p,k===1?0x994824:gold,0,0,.189,.361,.361,.191,low?7:12)
 if(!low)for(let j=0;j<8;j++)ball(p,j%2?snow:lemon,.234*sin(j*pi/4),.234*cos(j*pi/4),.338,.059,.059,.047,6)
 return p
}
function sprig(p,k,x,y,z,h,s=.45,a=0,low=false){
 let g=place(p,group(),x,y,z,a)
 let dx=.23*sin(x*7+z)
 rod(g,stem,[0,0,0],[dx,h,0],.042,.027,6)
 for(let j of [-1,1])oval(g,j===1?leaf:fern,dx*.38+j*.179,h*(j>0?.4:.62),0,.116,h*.268,.104,7,-j*.65)
 let f=floret(g,k,dx,h,.035,s,dx,low);f.rotation.x=-.28
}
for(let k=0;k<3;k++){
 const c=flowerInk[k]
 asset('p_bloom'+k,flowerNames[k],'花市場',g=>floret(g,k,0,0,0,1,0))
 asset('p_bed'+k,flowerNames[k]+'の鉢','花市場',p=>{
 cyl(p,ice,0,.33,0,.816,.56,.66,12);cyl(p,white,0,.49,0,.8,.707,.391,12)
 rim(p,c,0,.58,0,.778,.074,false,18);rim(p,gold,0,.25,0,.669,.039,false,16)
 cyl(p,stem,0,.694,0,.75,.75,.05,16)
 for(let i=0;i<7;i++){let a=tau*i/7;oval(p,i%2?leaf:fern,.55*sin(a),.883,.5*cos(a),.3,.51,.185,7,-sin(a)*.76)}
 sprig(p,k,0,.73,-.13,1.76,.603)
 for(let i=0;i<4;i++){let a=tau*i/4+.43;sprig(p,k,.5*sin(a),.699,.48*cos(a),1.09+sin(a)*.22,.32,.362*sin(a),true)}
 })
 asset('p_stall'+k,flowerNames[k]+'の花店','花市場',p=>{
 const dark=[berry,0xaa5413,tealInk][k],soft=[0xffafbe,0xffe97a,0x8decf3][k]
 box(p,dark,0,.161,0,6.53,.32,3.5)
 box(p,snow,0,1.746,-1.45,6.2,3.2,.256)
 for(let i of [-1,1])for(let j of [-1,1]){let x=i*2.87,z=j*1.22
 cyl(p,white,x,2,z,.122,.184,4,12);for(let y of [.41,3.15,3.69])cyl(p,gold,x,y,z,.181,.19,.136,10)}
 for(let j=0;j<11;j++){
 let x=(j-5)*.62,col=j%2?white:c
 box(p,col,x,4.027,0,.62,.18,4.392,0,0,.29)
 oval(p,col,x,3.416,2.123,.313,.385,.115,9)
 box(p,col,x,3.475,2.087,.62,.276,.21)
 }
 box(p,dark,0,3.912,.17,6.97,.18,.179);box(p,white,0,1.046,.92,5.89,.199,1.405)
 box(p,c,0,.66,.896,5.7,.611,1.15);box(p,gold,0,.895,1.539,5.73,.076,.042)
 for(let j=0;j<9;j++){
 let x=(j-4)*.58
 cyl(p,j%2?soft:white,x,1.427,1.12,.247,.173,.54,10)
 sprig(p,k,x,1.69,1.12,.41+(j%3)*.148,.266,.26*sin(j),true)
 for(let h of [1.1,2.12]){
 cyl(p,j%3?soft:c,x,h,-.957,.178,.129,.384,8)
 oval(p,j%2?leaf:stem,x,h+.268,-.964,.168,.327,.19,7,.3)}
 }
 for(let y of [.882,1.91])box(p,dark,0,y,-.855,5.61,.086,.721)
 floret(p,k,0,4.33,.93,1.041);for(let j of [-1,1])oval(p,leaf,j,4.046,.962,.237,.76,.139,8,-j*1.12)
 })
}
asset('p_arch','花のリース門','花市場',g=>{
 for(let [r,w,c] of [[3.86,.235,jade],[3.55,.096,brass],[4.14,.136,fern]])rim(g,c,0,4.29,0,r,w,true,54,pi+.739,-.3695)
 for(let i=0;i<36;i++){
 let a=tau*i/36;if(cos(a)<-.36)continue;let q=place(g,group(),3.95*sin(a),4.29+3.95*cos(a),.112,0,-a)
 oval(q,i%2?leaf:fern,0,.42,.04,.211,.56,.15,8,.9)
 oval(q,i%2?stem:mint,0,-.338,.084,.195,.482,.13,8,-.97)
 ball(q,white,.27,0,.241,.11,.126,.12,8)
 }
 for(let k of [-1,1]){
 cyl(g,white,3.87*k,1.986,0,.169,.277,3.97,12)
 for(let y of [.32,.61,2.99])cyl(g,brass,k*3.87,y,0,.278,.278,.146,12)
 box(g,tealInk,k*3.87,.19,0,1.17,.38,1.53)
 }
 for(let i of [-1,1]){
 let q=place(g,group(),0,8.146,.224)
 oval(q,rose,i*.558,.062,0,.663,.38,.169,14,.245*i)
 plate(q,cherry,[[0,0],[i*.47,-.08],[i*1.46,-1.54],[i*.95,-1.36],[i*.61,-1.682]],-.041,.132)
 }ball(g,brass,0,8.123,.551,.296)
})
asset('p_fountain','花しずくの泉','花市場',g=>{
 for(let [y,r,c] of [[.152,3.45,jade],[.33,3.39,white],[.56,3.16,ice],[.718,2.868,0x50d8e9]]){
 cyl(g,c,0,y,0,r,r+.08,.244,48)
 }
 rim(g,white,0,.82,0,3.1,.187);rim(g,gold,0,.621,0,3.245,.045)
 for(let i=0;i<12;i++){
 let q=spoke(g,i,12)
 curve(q,0x7be7fa,[[0,2.41,.3],[0,3.11,1],[0,2.61,1.82],[0,.881,2.52]],.063,10)
 oval(q,0xc9f6ff,0,.844,2.52,.23,.067,.172,8)
 oval(q,i%2?fern:leaf,0,1.041,1.094,.42,.29,.663,8)
 }
 cyl(g,jade,0,1.592,0,.38,.697,1.636,12)
 for(let i=0;i<6;i++){
 let q=spoke(g,i,6,0,2.527)
 floret(q,i%3,0,.12,.628,.56)
 }
 ball(g,gold,0,3.31,0,.34)
})
asset('p_bee','風配りのみつばち','花市場',g=>{
 oval(g,gold,0,0,0,.65,.53,.843,14)
 for(let z of [-.354,.127])rim(g,ink,0,0,z,z<0?.516:.57,.088,true,18)
 for(let s of [-1,1]){
 oval(g,0xb9f3fc,s*.588,.506,-.212,.328,.749,.147,13,-s*.756)
 ball(g,ink,s*.198,.036,.794,.083)
 ball(g,white,s*.198-.018,.071,.856,.027,.027,.027,8)
 rod(g,nav,[s*.09,.304,.542],[s*.281,.701,.4],.035);ball(g,ink,s*.28,.71,.4,.069)
 }})

const musicPaint=[0xf25645,orange,teal,blue,plum]
asset('p_bowl','半月の段床','音楽堂',g=>{
 // Floor levels and seating positions are generated from the same radii.
 for(let j=0;j<4;j++){
 let r=13.06+j*2.91,h=1.73+j*.758
 for(let [a,b] of [[-2.49,-1.69],[-1.451,-.119],[.119,1.451],[1.69,2.49]]){
 const trim=(radius,y,w,thick,c)=>arc(g,c,y,radius,w,pi/2-b,pi/2-a,thick,120)
 trim(r,h-1.216,2.964,2.42,j%2?nav:night)
 trim(r,h-.14,2.979,.28,white)
 trim(r-1.46,h-.348,.132,.214,j%2?gold:orangeRed)
 trim(r-1.44,h-.073,.136,.13,snow)
 trim(r+.876,h+.22,.981,.39,j%2?magenta:0x723f92)
 trim(r+.876,h+.45,.998,.081,j%2?coral:0xb589e4)
 for(let i=0;i<7;i++){
 let t=a+(b-a)*(i+.5)/7
 cyl(g,i%2?gold:teal,(r-1.047)*sin(t),h+.023,(r-1.047)*cos(t),.09,.09,.045,8)
 }}
 }
 for(let i=0;i<3;i++){
 let yaw=[0,pi/2,-pi/2][i],q=place(g,group(),0,0,0,yaw)
 for(let j=-1;j<18;j++){
 let h=1.572+j*.16
 box(q,j%3?white:ice,0,h-.112,11.47+j*.667,2.71+.122*j,.215,j===17?.823:.682)
 box(q,j%3?gold:coral,0,h-.05,11.143+j*.667,2.73+.122*j,.075,.044)
 }}
 for(let i=-25;i<=25;i++){
 if(i%16===0)continue
 let q=spoke(g,i,64,23.24,0)
 cyl(q,ink,0,.72,0,.17,.27,6.58,8)
 cyl(q,gold,0,4.38,0,.238,.161,.786,10)
 ball(q,musicPaint[(i+25)%5],0,4.89,0,.29,.43,.29,9)
 }
 for(let [r,y,w,c] of [[23.25,.3,.184,night],[23.25,1.18,.166,gold],[23.25,1.97,.144,coral],[23.25,2.85,.135,gold],[23.25,3.68,.21,white]]){
 let m=rim(g,c,0,y,0,r,w,false,128,4.97);m.rotation.z=pi/2-2.485
 }
})
asset('p_pavilion','夕空の反響板','音楽堂',p=>{
 // A connected plinth under every outer pipe. The outermost pipes reach
 // beyond the little island; carry their weight back to the soundboard.
 for(const s of [-1,1]){
  const base=i=>[s*(9.4+1.65*i),-.417,11*(i/7)**2]
  const spine=[[s*8.79,-1.816,0],[s*13.25,-1.765,1.962],[s*17.52,-1.765,9.13],[s*20.95,-.94,11]]
  // Meet the actual beams even where the truss changes angle.
  const brace=i=>{
   const j=i<4?0:i<7?1:2,t=i<4?i/3:i<7?(i-3)/3:.61
   return spine[j].map((x,k)=>x+(spine[j+1][k]-x)*t)
  }
  for(let i=0;i<=7;i++){
   const [x,y,z]=base(i)
   cyl(p,night,x,y,z,1.082,.854,1.022,14)
   cyl(p,brass,x,y-.126,z,1.096,1.083,.137,14)
   if(i){rod(p,night,base(i-1),base(i),.865,.901,12);rod(p,brass,[x,y-.34,z],brace(i),.16,.227,8)}
  }
  for(let j=0;j<3;j++)rod(p,nav,spine[j],spine[j+1],[.407,.33,.32][j],[.33,.321,.26][j],9)
  const reach=5.61*Math.tan(.15+.26*2/7),pipe=[s*(12.7+reach*cos(.81*2/7)),5.61,11*(2/7)**2+reach*sin(.81*2/7)]
  for(let j=0;j<3;j++){
   const u=17.74+1.5*j
   rod(p,brass,[u*s,5.01,-1.8],pipe,.211,.283,10)
  }
 }
 // Two ascending fans of copper, gold and coloured glass around the harp.
 for(let s of [-1,1])for(let i=0;i<8;i++){
 let t=i/7,h=19-13*t+2*sin(t*3*pi),x=9.4+i*1.65
 let q=place(p,group(),x*s,0,t*t*11,.81*t*-s,-s*(.15+.26*t))
 let c=[night,magenta,orangeRed,brass,0x9f4094,0xce4d68,0xfe864c,0xe05551][i]
 cyl(q,ink,0,h/2,0,.768,.821,h,14)
 cyl(q,c,0,h/2,.074,.79,.793,h,14)
 for(let j of [.24,.47,.84])cyl(q,gold,0,h*j,.06,.841,.842,.16,14)
 cyl(q,snow,0,h,0,1.057,.78,.68,14);cyl(q,c,0,h+.43,0,1.011,1.011,.18,14)
 cyl(q,night,0,h+.539,0,.811,.811,.05,14)
 box(q,white,0,h*.51,.86,.345,h*.518,.075)
 star(q,gold,0,h*.898,.856,.43)
 }
 for(let j=0;j<3;j++){
 let m=rim(p,j===1?orangeRed:gold,0,5,-1.8,17.74+j*1.5,j===1?.31:.162,true,92,pi);m.rotation.z=0
 }
 for(let k=0;k<17;k++){
 let a=(k+1)*pi/18
 let q=place(p,group(),19.3*cos(a),5+19.3*sin(a),-1.765)
 ball(q,k%2?white:gold,0,0,0,.462,.462,.462,9)
 star(q,orangeRed,0,0,.41,.273)
 }
})
asset('p_keys','音階の歩道橋','音楽堂',p=>{
 for(let i=0;i<12;i++){
 let y=4.31-i*.151,z=i*.722
 box(p,night,0,y-.245,z,5.09,.45,.739);box(p,i%3?white:snow,0,y,z,4.87,.112,.744)
 if(![1,5,8].includes(i))box(p,ink,-1.02,y+.116,z+.308,2.89,.205,.27)
 for(let j of [-1,1]){box(p,musicPaint[(i+2)%5],j*2.546,y-.15,z,.23,.43,.738)
 cyl(p,brass,j*2.51,y+.474,z,.046,.046,.956,8)}
 }
 for(let j of [-1,1])rod(p,night,[j*2.515,5.32,-.3],[j*2.515,3.533,8.36],.088)
})
asset('p_quaver','宙に浮く連符','音楽堂',g=>{
 for(let j of [-1,1]){
 oval(g,night,j*.553,j*.129,0,.393,.244,.19,12,.355)
 rod(g,gold,[j*.553+.315,j*.129,0],[j*.553+.315,j*.141+1.77,0],.066)}
 box(g,magenta,.313,1.66,0,1.281,.352,.186,0,.238)
})
for(let k=0;k<5;k++){
 const c=musicPaint[k]
 asset('p_disc'+k,['木琴','小太鼓','ピアノ','ハープ','風鈴'][k]+'の音盤','音楽堂',p=>{
 cyl(p,night,0,.079,0,1.487,1.522,.16,48)
 cyl(p,c,0,.2,0,1.49,1.49,.144,48)
 cyl(p,snow,0,.297,0,1.459,1.491,.067,48)
 rim(p,gold,0,.332,0,1.442,.029,false,48)
 for(let i=0;i<18;i++){let q=spoke(p,i,18,1.353,.331);box(q,c,0,0,0,.052,.005,i%3?.073:.102)}
 })
}
asset('p_foot','星の道しるべ','三つの街',p=>{
 post(p,0,0,0,tealInk,1.13)
 star(p,brass,0,1.333,.121,.298)
})

