// Station throats are a single occupancy block. The island network changes
// scale at its terminals; independent timetables must not spawn two services
// into the same full-size fan of points. Allocate once when a journey starts,
// before boarding, and retain that allocation through arrival. This is world
// traffic policy, independent of the movie camera or selected view.
export function stationDispatch(){
 let active=null,blocked=new Set()
 function allows(line,journey){
  const hop=journey&&!journey.walking?journey.hop:null
  if(hop!==active){
   active=hop;blocked=new Set()
   if(hop){
    for(const station of [hop.from,hop.to])for(const edge of station.edges){
     if(edge!==hop.line)blocked.add(edge)
    }
   }
  }
  return !blocked.has(line)
 }
 return allows
}
// An oriented coach occupies 4.46m, not a point at its centre. Keep a
// complete visiting coach outside the saloon loading gauge. The test uses
// the actual instance matrix, so slopes and changing island scales agree.
let clearanceMatrix
export function coachClear(matrix,cab,eye,scale){
 clearanceMatrix ||= matrix.clone()
 if(!cab.visible){
  // On foot the same full-length envelope protects the eye without
  // making a train disappear from the opposite platform.
  const a=clearanceMatrix.copy(matrix).invert().elements
  const x=a[0]*eye.x+a[4]*eye.y+a[8]*eye.z+a[12]
  const y=a[1]*eye.x+a[5]*eye.y+a[9]*eye.z+a[13]
  const z=a[2]*eye.x+a[6]*eye.y+a[10]*eye.z+a[14]
  return Math.abs(x)>1.65||y<-.15||y>3||Math.abs(z)>2.5
 }
 const inverse=cab.userData.railInverse||clearanceMatrix.copy(cab.matrixWorld).invert()
 const m=clearanceMatrix.copy(inverse).multiply(matrix),a=m.elements
 // Transform local coach centre (0,1.45,0) and projected half extents.
 const x=a[12]+1.45*a[4],y=a[13]+1.45*a[5],z=a[14]+1.45*a[6]
 const r=(i)=>Math.abs(a[i])*1.4+Math.abs(a[i+4])*1.3+Math.abs(a[i+8])*2.24
 return x-r(0)>1.7||x+r(0)<-1.7||y-r(1)>3.35||y+r(1)<-.55||z-r(2)>5.85||z+r(2)<-2.7
}
