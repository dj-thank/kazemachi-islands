import * as T from 'three'
import {railIntervals} from './street-solids.mjs'
import {tau,sin,cos,pi,group,V,C,hues,place,box,ball,cyl,rim,arc,rod,curve,plate} from './structures.mjs'
const {ink,nav,white,pearl,ice,lilac,red,coral,orange,gold,lemon,blue,teal,mint,green,pink,plum}=C
export const air=[]
const def=(id,name,fn,category='空と航路')=>air.push({id,name,category,make:()=>{let p=group();fn(p);return p}})
def('liner','蜜柑色の飛行船',p=>{
 let r=place(p,group(),0,0,0,0,pi/2)
 for(let j of [-1,1]){for(let k=-4;k<=4;k++)box(p,white,k*.314,-2.92,j*.57,.036,.214,.031)
 rod(p,white,[-1.35,-2.826,j*.57],[1.35,-2.826,j*.57],.023)
 for(let x of [-2.67,0,2.67])rod(p,nav,[x,-1.17,j*.87],[x*.36,-2.12,j*.45],.031)
 box(p,red,1.18,-2.476,j*.576,.368,.699,.071)
 ball(p,lemon,1.218,-2.362,j*.628,.101,.101,.042,10)}
 for(let i=0;i<6;i++){let q=place(p,group(),4.791,0,0,0,0,i*pi/3);ball(q,nav,0,.48,0,.075,.55,.146,11)}
 ball(p,white,4.86,0,0,.191)

 ball(r,white,0,0,0,1.82,4.6,1.82,36)
 for(let i=0;i<16;i++){
 let g=new T.SphereGeometry(1,7,28,i*pi/8,pi/8-.004),m=new T.Mesh(g,new T.MeshStandardMaterial({color:i%2?orange:lemon}));m.scale.set(1.833,4.63,1.833);r.add(m)
 }
 for(let y of [-3.85,-2.67,2.7,3.85])rim(r,white,0,y,0,1.84*Math.sqrt(1-(y/4.61)**2),.072,false,40)
 rim(r,red,0,0,0,1.839,.166,false,48);ball(p,red,-4.55,0,0,.35,.5,.5)
 for(let k=0;k<4;k++)plate(place(p,group(),0,0,0,0,0,k*pi/2),[teal,red,ink,red][k],[[2.53,.81],[4.1,2.37],[5.2,2.35],[4.67,.26]],-.075,.15,.055)
 for(let x of [-1.35,1.26])for(let z of [-.39,.39])rod(p,ink,[x,-1.4,z*2],[x*.8,-2.46,z],.035)
 box(p,nav,0,-2.49,0,2.83,.75,1);ball(p,red,0,-2.89,0,1.41,.29,.54);box(p,white,0,-2.12,0,3,.12,1.2)
 for(let x=-1;x<=1;x+=.5)for(let z of [-.52,.52])box(p,mint,x,-2.48,z,.34,.41,.064)
})
def('tram','海鳥の二両便',p=>{
 for(let i of [-1,1]){
 let g=place(p,group(),i*1.55,0,0);box(g,white,0,0,0,2.95,1.4,1.6);box(g,red,0,-.39,0,2.96,.3,1.66)
 box(g,nav,0,-.76,0,2.55,.19,1.3);
 for(let d of [-1,1]){for(let k of [-1,1]){
 box(g,nav,k*.48,.034,d*.838,.047,1.217,.034)
 cyl(g,ink,k*.91,-.78,d*.58,.226,.226,.26,16,0,0,pi/2)
 cyl(g,ice,k*.91,-.78,d*.727,.118,.118,.056,16,0,0,pi/2)}
 box(g,gold,0,-.41,d*.866,.38,.145,.035);for(let k=-1;k<=1;k++)box(g,white,k*.95,.41,d*.871,.679,.032,.042)
 }
box(g,teal,0,.67,0,2.99,.17,1.68)
 for(let j of [-1,0,1])for(let d of [-1,1])box(g,ink,j*.95,.17,d*.83,.78,.61,.069)
 box(g,nav,i*1.5,.16,0,.11,.61,1.48)
 for(let j of [-1,1])ball(g,lemon,i*1.51,-.32,j*.48,.058,.119,.119,9)
 rod(g,ink,[-.55,.7,0],[0,1.4,0],.052);rod(g,ink,[.55,.7,0],[0,1.4,0],.052);box(g,nav,0,1.4,0,.89,.12,.4)
 }
})
def('glider','燕の紙飛行機',p=>{
 for(let i of [-1,1]){let g=place(p,group(),0,0,0,0,0,-i*.24);plate(g,i>0?teal:blue,[[-1.54,0],[.7,1.24],[.38,.36],[1.38,0]],0,.038).rotation.x=i*pi/2;let inlay=plate(g,white,[[-1.24,.109],[.535,.972],[.26,.529]],0,.012);inlay.rotation.x=i*pi/2;inlay.position.y=i>0?.019:.047}
 for(let j of [-1,1]){rod(p,ink,[-1.52,0,0],[.699,.295,j*1.204],.028,.017,6);rod(p,gold,[-1.43,0,0],[.377,.086,j*.356],.026,.011,6)}
 plate(p,coral,[[-1.48,0],[.94,-.34],[1.3,0]],0,.056)
 rod(p,nav,[-1.54,.012,0],[1.358,.012,0],.023,.036)
})
def('aerostat','虹縞の気球',p=>{
 for(let i=0;i<12;i++){let m=new T.Mesh(new T.SphereGeometry(1,4,16,i*tau/12,tau/12),new T.MeshStandardMaterial({color:i%2?white:hues[(i/2)%8]}));m.scale.set(1.06,1.26,1.06);p.add(m)}
 for(let k=0;k<12;k++){let a=tau*k/12,points=[];for(let i=1;i<14;i++){let b=pi*i/14;points.push([-1.06*sin(b)*cos(a),1.26*cos(b),1.06*sin(b)*sin(a)])}curve(p,white,points,.017,12)}
 for(let y of [-2.213,-2.086,-1.97])rim(p,orange,0,y,0,.298+.22*(y+2.13),.029,false,8)
 rim(p,red,0,-.41,0,1.014,.037,false,32)
 cyl(p,orange,0,-1.21,0,.4,.32,.24,16);cyl(p,gold,0,-2.04,0,.37,.26,.51,8);rim(p,ink,0,-1.81,0,.36,.046,false,12)
 for(let x of [-.24,.24])for(let z of [-.24,.24])rod(p,nav,[x,-1.26,z],[x,-1.9,z],.019)
})
export function pierGeometry(p,mode='closed'){
 box(p,white,0,-.19,0,3.4,.38,10);box(p,ice,0,-.44,0,2.8,.2,10)
 for(let j of [-1,1]){
  box(p,teal,j*1.46,.006,0,.12,.026,10)
  const ranges=railIntervals(mode,j)
  for(const [lo,hi] of ranges){
   const middle=(lo+hi)*.5,n=Math.ceil((hi-lo)/2)
   box(p,nav,j*1.7,.79,middle,.047,.047,hi-lo)
   box(p,gold,j*1.7,.99,middle,.082,.082,hi-lo)
   for(let k=0;k<=n;k++)box(p,white,j*1.67,.46,lo+(hi-lo)*k/n,.105,1.09,.11)
  }
 }
 // Keep the meeting of the two paths clear of crossing paint and stripes.
 const marked=t=>mode==='threshold'?false:mode==='quay'?t< -3.92||t>-.32:mode==='cut'?t<3.31:true
 for(let k=-9;k<=9;k++)if(marked(k*.5))box(p,ice,0,.005,k*.5,3.393,.012,.025)
 for(let k=-4;k<=4;k+=2)if(marked(k))for(let j of [-1,1])box(p,orange,.23*j,.009,k,.66,.028,.13,j*.53)
 return p
}
def('slip','五線譜の桟橋',p=>pierGeometry(p))
def('gate','星図の転送門',p=>{
 for(let [r,w,c] of [[2.61,.15,ink],[2.45,.16,white],[2.21,.087,teal],[2.02,.037,blue]])rim(p,c,0,2.2,0,r,w,true,56,pi+1.45,-.725)
 for(let i=0;i<60;i++){let a=tau*i/60;if(cos(a)<-.643)continue;let m=place(p,group(),2.44*sin(a),2.2+2.44*cos(a),.18,0,-a);box(m,i%5?blue:red,0,0,0,i%5?.043:.147,i%5?.12:.32,.085);if(!(i%10))ball(m,hues[i/10],0,.33,0,.179)}
 for(let x of [-2.082,2.082]){cyl(p,white,x,.466,0,.369,.58,.94);cyl(p,red,x,.45,0,.48,.48,.09);box(p,ink,x,.872,0,.637,.136,.464)}
 for(let j of [-1,1]){for(let k=0;k<4;k++)box(p,k%2?teal:ice,j*2.082,.014,.49+k*.147,.235,.033,.072)
 let a=place(p,group(),j*2.578,2.18,0);cyl(a,nav,0,0,0,.26,.26,.68,16,0,0,pi/2);cyl(a,lemon,0,0,.36,.197,.197,.065,16,0,0,pi/2)}
 for(let i=0;i<14;i++)arc(p,blue,.042,1.367,.084,i*tau/14,i*tau/14+.24,.012)
 cyl(p,ice,0,.018,0,2.07,2.23,.043,48);rim(p,teal,0,.041,0,1.73,.019)
},'案内と装置')
def('clock','時報と通信の樹',p=>{
 cyl(p,nav,0,1.71,0,.097,.2,3.42);cyl(p,ice,0,.17,0,.36,.71,.34)
 for(let i=0;i<12;i++){
 let a=tau*i/12,x=1.84*sin(a),y=3.3+1.84*cos(a),g=place(p,group(),x,y,0)
 rod(p,nav,[0,3.3,0],[x,y,0],.034)
 cyl(g,hues[i%8],0,0,.02,.336,.336,.16,24,0,0,pi/2)
 ball(g,white,0,.075,.12,.083);ball(g,white,0,-.11,.12,.151,.088,.063,9)
 }
 cyl(p,white,0,3.3,.16,1.09,1.09,.3,48,0,0,pi/2);rim(p,nav,0,3.3,.32,1.07,.068,true)
 for(let i=0;i<60;i++)box(p,blue,.802*sin(i*pi/30),3.3+.802*cos(i*pi/30),.322,.017,.056,.022,0,-i*pi/30);for(let i=0;i<12;i++)box(p,i%3?nav:orange,.911*sin(i*pi/6),3.3+.911*cos(i*pi/6),.33,.045,.142,.034,0,-i*pi/6)
 rod(p,red,[0,3.3,.4],[-.53,3.66,.4],.055);rod(p,ink,[0,3.3,.412],[.31,4.08,.41],.041);ball(p,gold,0,3.3,.45,.098)
},'案内と装置')
def('pointer','行き先の矢羽根',p=>{
 cyl(p,nav,0,1.37,0,.066,.082,2.74);cyl(p,white,0,.14,0,.27,.43,.28);ball(p,gold,0,2.88,0,.14)
 for(let i=0;i<3;i++){let g=place(p,group(),0,2.45-.51*i,0,i%2?pi:0);plate(g,[red,teal,orange][i],[[-.27,-.2],[1.25,-.2],[1.53,0],[1.25,.2],[-.27,.2]],.115,.104);for(let z of [.104,.234]){box(g,white,.54,0,z,.93,.085,.032);for(let j of [-1,1])box(g,white,1.066,.065*j,z,.196,.06,.037,0,-j*.69);ball(g,ink,-.116,0,z,.044)}}
},'案内と装置')
def('fanlight','楽譜の譜面灯',p=>{
 cyl(p,ink,0,1.42,0,.047,.098,2.87);cyl(p,pearl,0,.19,0,.19,.31,.38);curve(p,ink,[[0,2.83,0],[.077,3.17,0],[.48,3.29,0],[.76,3.03,0]],.063);for(let i=0;i<6;i++){let a=tau*i/6;rod(p,nav,[.76+.179*sin(a),2.39,.179*cos(a)],[.76+.31*sin(a),2.91,.31*cos(a)],.016)}
 for(let y of [.46,.53,2.24])cyl(p,gold,0,y,0,.119,.119,.053,12)
 ball(p,lemon,.76,2.7,0,.27,.38,.27);cyl(p,teal,.76,2.96,0,.127,.38,.25);cyl(p,nav,.76,2.39,0,.22,.09,.12)
},'案内と装置')
def('buoy','航路ブイ',p=>{
 cyl(p,nav,0,.27,0,.21,.31,.54,12);rim(p,orange,0,.41,0,.27,.084,false,12);for(let i=0;i<8;i++){let a=i*pi/4;box(p,white,.27*sin(a),.21,.27*cos(a),.074,.188,.048,a,.24)}
 rim(p,gold,0,.54,0,.227,.036,false,16);rim(p,ink,0,.77,0,.196,.021,false,16)
 ball(p,teal,0,.68,0,.198,.234,.198,12)
},'案内と装置')
def('pennants','港の連旗',p=>{
 let fn=t=>[10*t-5,4.24-1.09*sin(t*pi),0]
 for(let x of [-5,5]){cyl(p,nav,x,2.115,0,.047,.07,4.25,8);ball(p,gold,x,4.34,0,.14)}
 curve(p,ink,Array.from({length:11},(_,i)=>fn(i/10)),.031)
 for(let i=0;i<15;i++){let [x,y]=fn((i+.5)/15);ball(p,white,x+.035,y-.233,.061,.084,.084,.022,8);ball(p,gold,x,y,.034,.045,.057,.055,7);plate(p,hues[i%8],[fn((i+.08)/15).slice(0,2),fn((i+.92)/15).slice(0,2),[x+.125,y-.78]],0,.041)}
},'案内と装置')
def('stage','水紋のステージ',p=>{
 cyl(p,ice,0,.17,0,4.64,4.91,.34,72);cyl(p,white,0,.39,0,4.42,4.53,.13,72)
 for(let i=0;i<12;i++)arc(p,hues[i%8],.462,4.12,.48,i*pi/6+.016,(i+1)*pi/6-.016,.028)
 for(let i=0;i<72;i++){let a=tau*i/72;box(p,i%3?ice:blue,3.52*sin(a),.458,3.52*cos(a),.088,.008,i%3?.22:.49,a)}
 for(let r of [1.65,1.85,3.19])rim(p,r===1.85?gold:teal,0,.463,0,r,.048)
},'街と建築')
def('kiosk','海図の掲示板',p=>{
 box(p,nav,0,1.54,0,2.44,1.67,.23);box(p,white,0,1.54,.135,2.28,1.52,.06)
 for(let x of [-.91,.91]){box(p,teal,x,.38,0,.109,.76,.13);box(p,ink,x,.06,0,.41,.115,.69)}
 let pts=[[-.88,1.21,.207],[-.55,1.84,.207],[.04,1.59,.207],[.74,2.02,.207],[.83,1.22,.207],[.04,1.59,.207]]
 for(let i=0;i<5;i++){rod(p,nav,pts[i],pts[i+1],.026);ball(p,hues[i],...pts[i],.126,.126,.043,12)}
 for(let i=0;i<5;i++)box(p,hues[i],-.99+i*.49,.839,.183,.419,.064,.046)
 box(p,teal,0,1.54,-.143,2.25,1.47,.088);for(let j=0;j<4;j++)box(p,white,0,1.187+j*.236,-.203,1.741-.122*j,.053,.055)
 box(p,red,-.49,2.13,.18,.98,.093,.033);box(p,ice,.43,1.01,.18,.98,.095,.033)
},'案内と装置')
def('totem','レター端末',p=>{
 cyl(p,nav,0,.14,0,.47,.52,.28,12);box(p,teal,0,.63,0,.68,.86,.5);box(p,white,0,1.32,0,1.27,1.04,.65);box(p,ink,0,1.34,.34,1.02,.7,.09);box(p,red,0,1.35,.397,.72,.43,.042)
 for(let j of [-1,1])rod(p,white,[0,1.31,.43],[.34*j,1.53,.43],.022)
 for(let k=0;k<6;k++)box(p,k==0?red:ice,.057*k-.15,.693,.261,.037,.033,.019)
 box(p,nav,0,.467,.261,.49,.166,.044);box(p,white,0,.471,.286,.387,.037,.016)
 box(p,nav,0,.84,.43,1.15,.096,.57);box(p,gold,0,.91,.5,.44,.045,.2)
},'案内と装置')
def('canopy','渦巻きパラソル',p=>{
 cyl(p,white,0,1.58,0,.04,.062,3.2);cyl(p,nav,0,.077,0,.38,.43,.16)
 for(let i=0;i<14;i++){
 let m=new T.Mesh(new T.CylinderGeometry(.084,1.96,.8,4,1,false,tau*i/14,tau/14),new T.MeshStandardMaterial({color:i%2?white:coral}));place(p,m,0,2.87,0)
 }
 for(let i=0;i<14;i++){let a=tau*i/14;rod(p,nav,[0,3.141,0],[1.95*sin(a),2.44,1.95*cos(a)],.024,.017);ball(p,gold,1.96*sin(a),2.46,1.96*cos(a),.056)}
 rim(p,red,0,2.47,0,1.955,.044,false,56);ball(p,gold,0,3.28,0,.146)
},'市と暮らし')
def('palm','鈴なりの椰子',p=>{
 for(let k=0;k<10;k++){let y=.27+.291*k;rim(p,gold,Math.min(.416,.232*y),y,0,.167,.021,false,12)}
 curve(p,orange,[[0,0,0],[.22,1,0],[.42,2.6,0],[.28,3.53,0]],.157)
 for(let i=0;i<9;i++){let g=place(p,group(),.28,3.44,0,i*.698,0,i%2?.21:0)
 let a=ball(g,i%2?green:teal,0,.29,1,.36,.145,1.16,12);a.rotation.x=i%2?-.32:.18
 rod(g,lemon,[0,.404,.034],[0,.438-Math.sin(a.rotation.x)*2,1.97],.021,.01);ball(g,gold,0,-.079,.26,.18,.24,.21,9)}
},'市と暮らし')
def('cascade','流星のすだれ',p=>{
 for(let i=0;i<36;i++){
 let x=(i%12-5.5)*.56,z=(i%3-1)*.62,t=.6+5*(sin(29*i)**2);rod(p,i%2?ice:lilac,[x,0,z],[x,-t,z],.014);ball(p,hues[i%8],x,-t,z,.096,.16,.096,7);cyl(p,gold,x,-t+.156,z,.037,.07,.085,7);if(!(i%3))rim(p,teal,x,-t,z,.214,.019,true,14)
 }
})
def('prism','浮遊する方位晶',p=>{
 for(let j of [-1,1])cyl(p,j>0?mint:blue,0,j*.55,0,j>0?0:.67,j>0?.67:0,1.1,6)
 for(let j=0;j<6;j++){let a=j*pi/3;for(let d of [-1,1])rod(p,white,[.67*sin(a),0,.67*cos(a)],[0,d*1.089,0],.021,.012);ball(p,gold,.87*sin(a),0,.87*cos(a),.105)}
 rim(p,orange,0,0,0,.87,.071);rim(p,white,0,0,0,.993,.047,true).rotation.x=.53
})
def('kite','揺れる尾の凧',p=>{
 for(let j of [-1,1]){plate(p,j>0?red:orange,[[0,1],[j*.8,.25],[0,-1.13]],0,.052);rod(p,nav,[0,0,.072],[j*.81,.25,.072],.022)}
 for(let j of [-1,1]){plate(p,white,[[j*.07,.56],[j*.454,.242],[j*.07,-.54]],.064,.014);ball(p,gold,j*.796,.241,.066,.066)}
 for(let k=0;k<3;k++)for(let d of [-1,1])plate(p,k%2?red:gold,[[0,-1.384-k*.81],[d*.266,-1.26-k*.81],[d*.27,-1.539-k*.81]],.11,.046).position.x=[.096,-.445,.081][k]
 rod(p,white,[0,-1.13,.088],[0,1,.088],.034);curve(p,teal,[[0,-1,0],[.13,-1.52,.1],[-.47,-2.25,.23],[.4,-3.35,.17]],.049)
})
