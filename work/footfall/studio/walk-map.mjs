// The radar uses the same walk surfaces and shop positions as movement.
// The player's nose is always at the top. The north tick turns around it.
export function radar(node){
 const c=node.getContext('2d')
 let last=0,previous=''
 const {PI:pi,cos,sin}=Math
 function dot(x,z,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,z,r,0,2*pi);c.fill()
 }
 function path(x,z,u,v,w,color){
  c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()
 }
 return function paint(level,p,quest){
  const now=performance.now(),s=level.id<0?1.67:3.51
  if(now-last<50&&previous===level.id)return
  last=now;previous=level.id
  c.resetTransform();c.clearRect(0,0,300,300)
  c.translate(150,150)
  dot(0,0,151,'#ceecf1')
  c.save();c.rotate(-p.yaw)
  c.scale(s,s);c.translate(-p.x,-p.z)
  c.lineCap='round'
  if(level.rings){
   for(const {c:cs,s:sn} of level.spokes)path(204*sn,204*cs,306*sn,306*cs,7.2,'#f9fbf3')
   for(const ring of level.rings){
    c.strokeStyle='#fff';c.lineWidth=ring.ext+4;c.beginPath()
    c.arc(0,0,ring.r+ring.ext/2,0,pi*2);c.stroke()
    c.strokeStyle='#68b9b9';c.lineWidth=1.1;c.stroke()
   }
   for(const r of [261,275]){
    c.strokeStyle='#82b0c4';c.lineWidth=1.9;c.beginPath();c.arc(0,0,r,0,pi*2);c.stroke()
   }
   for(const t of level.points)dot(t.x,t.z,3.54,t.color)
  }else{
   for(const t of level.paths){
    const {x,z,l,s:sn,c:cs}=t
    path(x-l*sn,z-l*cs,x+l*sn,z+l*cs,t.w*2,'#fff')
   }
   for(const t of level.pads){
    dot(t.x,t.z,t.r,'#fbfffb')
    dot(t.x,t.z,t.r*.81,'#e6f6ef')
   }
   for(const w of level.walls){
    if(w.r&&w.r>1.16)dot(w.x,w.z,w.r,'#91c6c4')
    if(w.w>1){
     c.save();c.translate(w.x,w.z);c.rotate(-Math.atan2(w.s,w.c))
     c.fillStyle='#91c6c4';c.fillRect(-w.w,-w.l,2*w.w,2*w.l);c.restore()
    }
   }
   for(const t of level.points)dot(t.x,t.z,1.44,'#ef7956')
  }
  if(level.q){
   const {q}=level
   c.save();c.translate(q.x,q.z);c.rotate(-q.a)
   c.fillStyle='#fbfff7';c.fillRect(-2.4,-.9,4.8,12.3);c.fillRect(-13.05,7.05,26.1,24.4)
   c.fillRect(-7.27,31.02,14.54,8.2)
   path(0,.3,0,34.5,1.8,'#fcd77c')
   for(const t of [-1,1]){
    c.fillStyle='#82bbb0'
    for(let i=0;i<4;i++)c.fillRect(t*9.72-2.59,8.55+5.2*i,5.18,4.48)
    dot(5.56*t,14.2,1.89,'#ed8357');dot(5.9*t,23.4,1.99,'#9272cf')
   }
   dot(0,34.5,20/s,'white');dot(0,34.5,16.5/s,'#007975')
   c.translate(0,34.5);c.rotate(q.a+p.yaw);c.scale(1/s,1/s)
   c.fillStyle='#fff';c.fillRect(-9,-10,18,18);dot(-5,9,2,'#fff');dot(5,9,2,'#fff')
   c.fillStyle='#007975';c.fillRect(-7,-6,14,6);dot(-5,4,1.7,'#007975');dot(5,4,1.7,'#007975')
   c.restore()
  }
  if(quest&&!quest.complete){
   const {path}=quest.plan,target=path[quest.next]
   c.beginPath();c.moveTo(p.x,p.z)
   for(let i=quest.cursor;i<=quest.next;i++)c.lineTo(path[i].x,path[i].z)
   c.lineJoin='round';c.lineWidth=6/s;c.strokeStyle='#f29813';c.stroke()
   dot(target.x,target.z,15/s,'#fff');dot(target.x,target.z,11/s,'#eb6628')
  }
  c.restore()
  const sector=c.createLinearGradient(0,0,0,-106)
  sector.addColorStop(0,'rgba(0,111,129,.40)');sector.addColorStop(1,'rgba(0,153,165,0)')
  c.fillStyle=sector;c.beginPath();c.moveTo(0,0);c.arc(0,0,115,-2.29,-.85);c.fill()
  dot(-128*sin(p.yaw),-128*cos(p.yaw),17,'#155166')
  c.font='700 20px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle='white'
  c.fillText('N',-128*sin(p.yaw),-128*cos(p.yaw))
  c.lineWidth=6;c.fillStyle='#fbb329';c.lineJoin='round';c.strokeStyle='#123e51'
  c.beginPath();c.moveTo(0,-22);c.lineTo(14,14);c.lineTo(0,8);c.lineTo(-14,14);c.closePath();c.stroke();c.fill()
 }
}
