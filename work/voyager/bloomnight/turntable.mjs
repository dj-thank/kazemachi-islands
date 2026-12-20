// All platforms are served by the same rotating cabin. Keep the rail heads
// level over the rotating platform, and ease all switches into the same gauge.
// Only the pedestrian boarding point sits down at the walkway sill.
export function turntable(key,patch){
 if(key==='high-street'){
  // The platform slides through a square collar. Its moving upper plate
  // has 12 mm of play, the four ceramic panels sit behind the lip, and
  // the beams and circular frame clear even the broadest diagonal.
  patch('const l=front-2.12-(z-d*.5),r=z+d*.5-front-2.12',`const u=2.245+(y<0?.041:0),v=2.12+(y<0?.041:0)
  const l=front-v-(z-d*.5),r=z+d*.5-front-v`)
  patch('a*(w*.25+1.1225),y,z,w*.5-2.245','a*(w*.25+u*.5),y,z,w*.5-u')
  patch('front-2.12-l*.5,4.49,h,l','front-v-l*.5,2*u,h,l')
  patch('front+2.12+r*.5,4.49,h,r','front+v+r*.5,2*u,h,r')
  patch('0,-.105,front,4.49,.279,4.24','0,-.105,front,4.466,.279,4.216')
  patch('0,.039,front,4.49,.074,4.24','0,.039,front,4.466,.074,4.216')
  patch('color,2.28*s,.027,21.211','color,2.351*s,.027,21.211')
  patch('x=sin(a)*2.949,z=front+cos(a)*2.949','x=sin(a)*3.372,z=front+cos(a)*3.372')
  patch('front,2.985,.155,false,22,5)','front,3.386,.122,false,32,6)')
  patch('[side*4.24,-drop,34.5],.219)','[side*4.24,-drop+5.33,34.5],.219)\n  b.rod(ink,[side*4.24,-drop+5.33,34.5],[side*2.95,-drop+5.33,34.5],.174)\n  b.cyl(brass,side*4.24,-drop+5.38,34.5,.332,.316,.33,12)')
  patch('-(drop+.028)*options.journey.depth','-(drop+(options.journey.walking?.028:-.447))*options.journey.depth')
 }
 if(key==='travel')patch('(drop+.028)*j.depth','(drop+(walking?.028:-.447))*j.depth')
 if(key==='railway'){
  patch('path.arcLengthDivisions=control*4',`// Measure from the platform hinge in metres at each end. The former
 // control spacing depended on the length of the entire intercity line.
 const sample=path.getPoint.bind(path)
 path.getPoint=(v,target)=>{
    const p=sample(v,target),st=v<.5?a:b
    const z=hypot(p.x-st.pos.x,p.z-st.pos.z)/st.s
    const run=min(21,.42*span/st.s),flat=min(7.25,run*.54)
    if(z<run)p.y=mix(st.pos.y,p.y,soften((z-flat)/(run-flat)))
    return p
 }
 path.arcLengthDivisions=control*4`)
  patch('return {center,tangent,side,s,yaw,pitch,pt,t}',`const rail=-1.57*soften(min(t,1-t)*length/(6*s))
  return {center,tangent,side,s,yaw,pitch,pt,t,rail}`)
  patch('const floor=walking?walkPoint(hop.line,f,offset):pt(offset,.065+along*.475)',`let trackYaw=basis.yaw,trackPitch=basis.pitch
  let floor
  if(walking)floor=walkPoint(hop.line,f,offset)
  else{
   // Follow the rail head, including its lateral switch into the platform.
   // The old heading followed the pedestrian bridge centre, so wheels skated
   // sideways on points. The body is supported along its own slope normal.
   const d=min(.002,1/hop.line.length)
   const left=hop.line.frame(max(0,f-d)),right=hop.line.frame(min(1,f+d))
   const tangent=right.pt(right.rail,.207).sub(left.pt(left.rail,.207)).normalize()
   trackYaw=heading(tangent.x,tangent.z)
   trackPitch=atan2(tangent.y,hypot(tangent.x,tangent.z))
   const n=V(-sin(trackYaw)*sin(trackPitch),cos(trackPitch),cos(trackYaw)*sin(trackPitch))
   floor=pt(basis.rail,.207).addScaledVector(n,.334*s)
  }`)
  patch('yaw:arc(basis.yaw+(hop.reverse?pi:0)),pitch:direction*basis.pitch','yaw:arc(trackYaw+(hop.reverse?pi:0)),pitch:direction*trackPitch')
 }
 if(key==='rail-art'){
  // The four flared brass feet used to sit outside the lift's clear width.
  patch('x=2.124*a,z=2.023*d','x=1.997*a,z=1.897*d')
  patch('a*2.112,1.077,-2.022],[a*2.112,1.077,2.022','a*1.997,1.077,-1.897],[a*1.997,1.077,1.897')
  patch('[-2.112,1.077,a*2.022],[2.112,1.077,a*2.022','[-1.997,1.077,a*1.897],[1.997,1.077,a*1.897')
  patch('2.12*a,.198,0,.148,.389,4.052','2.034*a,.198,0,.148,.389,3.817')
  patch('0,.198,2.02*a,4.252,.389,.148','0,.198,1.935*a,4.218,.389,.148')
  patch('4.378,.164,4.207','4.332,.164,4.109')
  patch('4.256,.076,4.09','4.226,.076,4.054')
  // Replace the fixed handles with hangers that pivot from the same rail.
  patch('   paint.rod(brass,[.741*x,2.165,z],[.741*x,2.389,z],.021,6)','')
  patch('   paint.tor(ivory,.741*x,2.059,z,.108,.022,true,13,5)','')
  patch('  // Select the same polyline',`  // Apply the active pose before traffic clearances are evaluated.
  cab.node.visible=cabOn
  if(cabOn){
   const {foot,heading,pitch,s}=j.pose
   cab.node.position.copy(foot);cab.node.scale.setScalar(s)
   cab.node.rotation.set(pitch,-heading,0,'YXZ')
   cab.node.updateMatrixWorld(true)
   cab.node.userData.railInverse ||= cab.node.matrixWorld.clone()
   cab.node.userData.railInverse.copy(cab.node.matrixWorld).invert()
  }
  // Select the same polyline`)
  patch(' const render=[]',' const render=[],dispatch=stationDispatch()')
  patch('   render.push(l)','   if(dispatch(l,j))render.push(l)')
  patch('    if((a[12]-eye.x)**2+(a[13]+1.38*s-eye.y)**2+(a[14]-eye.z)**2<(1.27*s)**2)return','    if(!coachClear(matrix,cab.node,eye,s))return')

  // Lifts finish flush with the chosen deck. Full geometry and LOD carriages
  // agree about where the rail actually is in each section of the junction.
  patch('(drop+.028)*j.depth','(drop+(j.walking?.028:-.447))*j.depth')
  patch('const d=s*(j?right:left)','const edge=j?right:left,d=s*(typeof edge==="function"?edge(frames[i]):edge)')
  patch('const normal=V().crossVectors(a,V(v.x*(right-left),high-low,v.z*(right-left)))',`const across=(typeof right==='function'?right(frames[i]):right)-(typeof left==='function'?left(frames[i]):left)
  const normal=V().crossVectors(a,V(v.x*across,high-low,v.z*across))`)
  patch('const rail=-1.57+side*.828','const lo=f=>f.rail+side*.828-.081,hi=f=>f.rail+side*.828+.081')
  patch('rail-.081','lo',true);patch('rail+.081','hi',true)
 }
 if(key==='rolling-stock')patch('f.pt(-1.57,.207)','f.pt(f.rail,.207)')
}

