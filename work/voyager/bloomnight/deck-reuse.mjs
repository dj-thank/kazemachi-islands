// Maps and physics use the same original upper faces. Some town views share
// the stadium shell, but can rotate and rescale it differently. Reuse only
// the identical local transform and attribute versions. No city number,
// approximated height or rounded transform participates in this comparison.
export function installPaving(patch){
  patch('export function walkingDeck(city,deck){',`
  const kept=new Map()
  let volume=0
  function cachedFloor(mesh){
    mesh.updateMatrix()
    const g=mesh.geometry,p=g.attributes.position,i=g.index,m=mesh.matrix
    const ix=i?.version,px=p.version,count=i?.count??p.count
    // Multiple outlying platforms share one geometry but not a pose.
    const pose=g.id+'@'+m.elements.join(',')
    const entry=kept.get(pose)
    if(entry){
       const at=entry.matrix.equals(m)&&entry.p===p&&entry.i===i&&entry.ix===ix&&entry.px===px
       kept.delete(pose);volume-=entry.count
       if(at){kept.set(pose,entry);volume+=entry.count;return entry.read}
    }
    const read=paveFaces({children:[]},mesh)
    if(count<=2200000){
       const key={read,count,i,p,ix,px,matrix:m.clone()}
       kept.set(pose,key);volume+=count
       while(volume>2400000||kept.size>54){
         const oldest=kept.keys().next().value
         volume-=kept.get(oldest).count;kept.delete(oldest)
       }
    }
    return read
  }
  export function walkingDeck(city,deck){
    const readings=[],rest=[]
    for(const m of city.children){
      if(!supported.test(m.name))continue
      const g=m.geometry
      if((g.index?.count??g.attributes.position.count)<2100||g.attributes.position.isInterleavedBufferAttribute){rest.push(m);continue}
      readings.push(cachedFloor(m))
    }
    if(!readings.length)return paveFaces(city,deck)
    if(rest.length||deck)readings.push(paveFaces({children:rest},deck))
    if(readings.length===1)return readings[0]
    return function highestFooting(x,z,y){
      let best=null
      for(let r=0;r<readings.length;r++){
         const h=readings[r](x,z,y)
         if(h!==null&&(best===null||h>best))best=h
      }
      return best
    }
  }
  function paveFaces(city,deck){`)
}
