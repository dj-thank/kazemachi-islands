// The reverse of the rainbow stand faces Hotaru's greenhouse. It is an
// inhabited block of music rooms rather than a flat black wall. Two pairs
// of trusses carry the load back under the walk and out to the upper seats.
import {T,PI,tau,S,C,grp,Yard,draw,halos,mat,glow,pose,repeat,rng} from './primitives.mjs'
const brass=0xf8b947,milk=0xffe7b1,blue=0x17486a,black=0x08243f,verm=0xd95738,cream=0xffebba
export function bandRooms(g,side,rainbow){
 const b=new Yard(),p=new Yard(),stars=[]
 const z=10.37,s=side
 for(let j=1;j<9;j++){
   const x=5.142+j*1.146,h=.435+.739*j
   for(let o of [-1,1]){
     const d=z+o*8.493
     b.box(j%2===0?0x1a5f76:0x1e5367,x*s,h*.5-.28,d,1.147,h+.54,.054)
     b.box(brass,(x-.494)*s,h*.5-.31,d+.04*o,.065,h+.381,.087)
     b.box(rainbow[j],x*s,h-.208,d+.051*o,1.09,.33,.146)
     b.box(milk,x*s,h-.043,d+.093*o,1.183,.076,.122)
     for(let i=0;i<j;i++){
       const yd=.243+.729*i
       const zz=d+.04*o
       p.box((i+3*j)%8>2?0xffc871:0x74dbec,x*s,yd,zz,.777,.438,.1)
       b.box(blue,x*s,yd,zz+.068*o,.036,.49,.041)
       b.box(blue,x*s,yd+.076,zz+.068*o,.79,.033,.041)
       b.box(j%3===0?verm:brass,x*s,yd-.239,zz+.124*o,.834,.053,.177)
     }
   }
 }
 for(let i=0;i<6;i++){
   const dz=z+(i-2.5)*2.926
   b.rod(blue,[2.724*s,-1.176,dz],[13.96*s,-.96,dz],.217,6)
   b.rod(black,[2.814*s,-.882,dz],[(6.12+1.361*(i%2))*s,-2.32,dz],.143,6)
   b.rod(0x9e6023,[(6.12+1.361*(i%2))*s,-2.32,dz],[14.143*s,-.613,dz],.126,7)
   b.rod(brass,[2.882*s,-.639,dz],[8*s,-1.861,dz],.088,6)
   b.cyl(0x12345a,14.186*s,-.849,dz,.243,.132,1.088,12)
   p.ball(0xffb851,14.177*s,-1.415,dz,.12,.23,.12,8)
   stars.push([14.182*s,-1.61,dz,0xff923a,3.28])
   b.box(0x09495b,14.888*s,3.164,dz,.126,7.035,2.85)
   for(let j=0;j<4;j++){
    let y=.359+j*1.415
    b.box(blue,14.978*s,y,dz,.107,1.366,2.316)
    for(let k=-1;k<=1;k++){
     p.box((i+j+k)%3===0?0xeba775:milk,15.045*s,y,dz+k*.744,.089,.938,.63)
     b.box(0x5e3d35,15.105*s,y+.244,dz+k*.744,.059,.046,.646)
     b.box(0x5e3d35,15.1*s,y,dz+k*.744,.04,.94,.038)
    }
    b.box(verm,15.174*s,y-.53,dz,.45,.121,2.464)
    b.box(brass,15.366*s,y-.528,dz,.12,.05,2.48)
   }
   b.box(brass,15.016*s,3.089,dz-1.36,.269,7.126,.074)
 }
 for(let j of [-1,1]){
  const end=z+j*8.65
  b.box(0x9d4936,9.874*s,-.574,end,10.61,.179,.146)
  b.box(brass,9.874*s,-.44,end,10.737,.042,.136)
  b.box(black,9.874*s,-.984,end-.061*j,10.64,.427,.237)
  b.box(0x077573,8.67*s,-1.323,end-.026*j,9.319,.236,.321)
  for(let i=0;i<24;i++){
   p.ball(rainbow[i%9],(4.851+i*.427)*s,-1.03,end+.079*j,.065,.066,.068,5)
  }
 }
 b.box(0xd45231,14.947*s,6.101,z,.631,.177,17.76)
 b.box(brass,15.251*s,6.121,z,.091,.052,17.786)
 b.box(0x102f53,14.975*s,-.524,z,.656,.467,17.882)
 draw(g,b,mat(),'虹の楽屋　衣裳と楽譜の窓')
 draw(g,p,glow(),'虹の楽屋の灯')
 halos(g,stars,.51)
}
// Draw a separate wave on the lip of every row. There is no hand-held
// cylinder that can drift through the owner, a neighbour, or the camera.
export function rowLights(g,seats,colors){
 const geo=new T.SphereGeometry(1,10,6)
 const bulbs=new T.InstancedMesh(geo,new T.MeshBasicMaterial(),seats.length)
 g.add(bulbs);bulbs.frustumCulled=false
 const ring=new T.InstancedMesh(new T.CylinderGeometry(.422,.422,.005,16),new T.MeshBasicMaterial({color:0x071c34}),seats.length)
 g.add(ring)
 const c=new T.Color(),a=seats.map((v,i)=>{
    pose(ring,i,v.x,v.y+.001,v.z,0,0)
    const d=new T.Color(colors[v.j])
    const on=d.clone().lerp(new T.Color(0xfffbcb),.61)
    return {d,on}
 })
 function illuminate(i,beat,flare,t){
    const v=seats[i],light=.36+.135*C(v.a+t*2.86)+.63*beat
    c.copy(a[i].d).lerp(a[i].on,light)
    bulbs.setColorAt(i,c)
    const w=.128+.032*flare+.179*beat
    pose(bulbs,i,v.x-.623*v.s,v.y-.324,v.z,0,0,0,.068,.063+.075*beat,w)
 }
 return {illuminate,finish(){bulbs.instanceMatrix.needsUpdate=true;bulbs.instanceColor.needsUpdate=true}}
}

