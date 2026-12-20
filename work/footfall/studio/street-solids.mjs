// Geometry and collision share the openings of the short handrails.
// The intervals are in the local ten-metre pier, before pitch and scale.
export function railIntervals(mode,side){
 switch(mode){
 case 'spiral':return [[-5,.24]]
 case 'quay':if(side<0)return [[-5,-3.87],[-.529,5]];break
 case 'threshold':return [[-3.49,1.38]]
 case 'bend':return [[-4.371,4.188]]
 case 'market':return [[side>0?.22:-5,3.44]]
 case 'head':return [[-2.64,5]]
 case 'foot':return [[-5,3.6]]
 case 'rise':if(side<0)return [[-5,3.85]];break
 case 'branch':if(side<0)return [];break
 case 'drop':if(side<0)return [[-4.2,5]];break
 case 'cut':return [[-4.73,side<0?3.56:3.156]]
 }
 return [[-5,5]]
}
// The end posts sit outside the entrances to the two spiral stairs.
export const hallPost=(index,side)=>side*(Math.abs(index)===2&&side<0?1.94:1.37)
// Low masonry on the 46 different monuments. Only the body-height portion
// can block a footpath. Wide roofs, windmill sails and spires are excluded.
const profiles=new WeakMap(),bins=80
const sector=(x,z)=>Math.floor((Math.atan2(x,z)/(2*Math.PI)+1)*bins)%bins
export function footprint(g){
 if(profiles.has(g))return profiles.get(g)
 const r=new Float32Array(bins).fill(8.81),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  if(p.getY(i)<.218||p.getY(i)>2.33)continue
  const x=p.getX(i),z=p.getZ(i),v=Math.hypot(x,z)+.207
  if(v<8.81)continue
  const j=sector(x,z)
  for(let s=-1;s<=1;s++)r[(j+s+bins)%bins]=Math.max(r[(j+s+bins)%bins],v)
 }
 const outer=Math.max(...r)**2
 const has=(x,z)=>{
  const d=x*x+z*z
  return d<outer&&(d<8.81**2||d<r[sector(x,z)]**2)
 }
 profiles.set(g,has);return has
}
