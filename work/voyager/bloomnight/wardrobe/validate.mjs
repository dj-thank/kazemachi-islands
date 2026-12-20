// Only self-contained, uncompressed GLB 2.0 is admitted. No decoder runs here.
export const LIMITS=Object.freeze({file:20*1024*1024,json:1024*1024,nodes:256,depth:24,vertices:180000,triangles:180000,accessors:512,images:8,dimension:2048,pixels:12*1024*1024,expanded:48*1024*1024});
const fail=code=>{throw new Error(code)};
const allowed=new Set(['VRM','VRMC_vrm','VRMC_springBone','VRMC_materials_mtoon','VRMC_node_constraint','KHR_materials_unlit','KHR_texture_transform','KHR_materials_emissive_strength']);
const bytes={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16};
const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
function dimensions(data,mime){
 const v=new DataView(data.buffer,data.byteOffset,data.byteLength),n=data.length;
 if(mime==='image/png'){
  if(n<33||v.getUint32(0)!==0x89504e47||v.getUint32(4)!==0x0d0a1a0a||v.getUint32(12)!==0x49484452)fail('image-format');
  for(let p=8;p+12<=n;){const size=v.getUint32(p);if(size>n-p-12)fail('image-format');if(v.getUint32(p+4)===0x6163544c)fail('animated-image');p+=12+size;}
  return [v.getUint32(16),v.getUint32(20)];
 }
 if(mime==='image/jpeg'){
  if(n<4||v.getUint16(0)!==0xffd8)fail('image-format');
  let shape=null;
  for(let p=2;p+4<n;){if(data[p++]!==255)fail('image-format');let marker=data[p++];while(marker===255&&p<n)marker=data[p++];if(marker===0xda){if(shape)return shape;fail('image-format');}if(marker===0xd9||marker===0xdc)fail('image-format');if(marker===0x01||(marker>=0xd0&&marker<=0xd7))continue;const len=v.getUint16(p);if(len<2||p+len>n)fail('image-format');if([0xc0,0xc1,0xc2].includes(marker)){if(len<8||shape)fail('image-format');shape=[v.getUint16(p+5),v.getUint16(p+3)];}else if(marker>=0xc0&&marker<=0xcf&&![0xc4,0xc8,0xcc].includes(marker))fail('image-format');p+=len;}
 }
 fail('image-format');
}
export function validateGLB(buffer){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<28||buffer.byteLength>LIMITS.file)fail('file-size');
 const v=new DataView(buffer);if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==buffer.byteLength)fail('glb-format');
 let json=null,bin=null;
 for(let p=12;p<buffer.byteLength;){if(p+8>buffer.byteLength)fail('glb-format');const n=v.getUint32(p,true),type=v.getUint32(p+4,true);p+=8;if(n%4||n>buffer.byteLength-p)fail('glb-format');if(type===0x4e4f534a&&json===null&&bin===null){if(n>LIMITS.json)fail('json-size');try{json=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(buffer,p,n)))}catch{fail('json-format')}}else if(type===0x004e4942&&json&&bin===null)bin=new Uint8Array(buffer,p,n);else fail('glb-chunk');p+=n;}
 if(!json||json.asset?.version!=='2.0')fail('gltf-version');
 // Reject every URI, including data:, before the loader can fetch or decode it.
 function inspect(x,depth=0){if(depth>48)fail('json-depth');if(!x||typeof x!=='object')return;for(const [k,val]of Object.entries(x)){if(k==='uri')fail('external-reference');if(k==='__proto__'||k==='constructor'||k==='prototype')fail('json-key');if(k==='extensions')for(const ext of Object.keys(val||{}))if(!allowed.has(ext))fail('extension');if(typeof val==='number'&&!Number.isFinite(val))fail('nonfinite');inspect(val,depth+1);}}
 inspect(json);for(const e of [...json.extensionsUsed||[],...json.extensionsRequired||[]])if(!allowed.has(e))fail('extension');
 // Only the humanoid joint mapping is used. VRM expressions, MToon and constraints are not executed.
 const list=(name,max)=>{const a=json[name]||[];if(!Array.isArray(a)||a.length>max)fail(name+'-limit');return a};
 const buffers=list('buffers',1),views=list('bufferViews',1024),accessors=list('accessors',LIMITS.accessors),nodes=list('nodes',LIMITS.nodes),meshes=list('meshes',128),images=list('images',LIMITS.images),skins=list('skins',8),textures=list('textures',16),materials=list('materials',32),animations=list('animations',16),scenes=list('scenes',8);
 if(!scenes.length||json.scene!==undefined&&!int(json.scene,scenes.length-1)||!meshes.length||!nodes.length)fail('scene-missing');
 if(buffers.length&&(!bin||!int(buffers[0].byteLength,bin.length)||bin.length-buffers[0].byteLength>3))fail('buffer-size');
 for(const b of views){if(b.buffer!==0||!int(b.byteOffset??0,bin?.length??0)||!int(b.byteLength,bin?.length??0)||(b.byteOffset??0)+b.byteLength>buffers[0]?.byteLength||b.byteStride!==undefined&&(!int(b.byteStride,252)||b.byteStride<4||b.byteStride%4))fail('buffer-view');}
 let expanded=0;
 for(const a of accessors){const unit=bytes[a.componentType]*width[a.type];if(!unit||!int(a.count,500000)||a.sparse||!int(a.bufferView,views.length-1)||!int(a.byteOffset??0,LIMITS.file))fail('accessor');const b=views[a.bufferView],stride=b.byteStride??unit;if(stride<unit||(a.byteOffset??0)+(a.count?stride*(a.count-1)+unit:0)>b.byteLength)fail('accessor-range');expanded+=a.count*unit;if(expanded>LIMITS.expanded)fail('expanded-size');}
 let vertices=0,triangles=0,primitives=0;
 for(const m of meshes){if(!Array.isArray(m.primitives)||m.primitives.length>32)fail('mesh');for(const p of m.primitives){if(++primitives>256||p.mode!==undefined&&p.mode!==4||!p.attributes||!int(p.attributes.POSITION,accessors.length-1))fail('primitive');for(const a of Object.values(p.attributes))if(!int(a,accessors.length-1))fail('attribute');const pos=accessors[p.attributes.POSITION];if(pos.type!=='VEC3'||pos.componentType!==5126)fail('position');vertices+=pos.count;let count=pos.count;if(p.indices!==undefined){if(!int(p.indices,accessors.length-1))fail('indices');const ix=accessors[p.indices];if(ix.type!=='SCALAR'||![5121,5123,5125].includes(ix.componentType))fail('indices');count=ix.count;}triangles+=Math.ceil(count/3);if(p.targets?.length>8)fail('morph-targets');for(const target of p.targets||[])for(const a of Object.values(target))if(!int(a,accessors.length-1))fail('morph-targets');if(p.material!==undefined&&!int(p.material,materials.length-1))fail('material');}}
 if(vertices>LIMITS.vertices||triangles>LIMITS.triangles)fail('geometry-limit');
 const parents=new Set();let instances=0,instanceTriangles=0;
 for(const n of nodes){if(n.mesh!==undefined){if(!int(n.mesh,meshes.length-1))fail('node-mesh');for(const p of meshes[n.mesh].primitives){instances+=accessors[p.attributes.POSITION].count;instanceTriangles+=Math.ceil(accessors[p.indices??p.attributes.POSITION].count/3);}}if(n.skin!==undefined&&!int(n.skin,skins.length-1))fail('node-skin');if(n.children?.length>LIMITS.nodes)fail('node-children');for(const c of n.children||[]){if(!int(c,nodes.length-1)||parents.has(c))fail('node-tree');parents.add(c);}for(const [k,len]of [['matrix',16],['translation',3],['rotation',4],['scale',3]])if(n[k]!==undefined&&(!Array.isArray(n[k])||n[k].length!==len||n[k].some(x=>!Number.isFinite(x)||Math.abs(x)>10000)))fail('node-transform');}
 if(instances>LIMITS.vertices||instanceTriangles>LIMITS.triangles)fail('instance-limit');
 const visit=(i,path=new Set())=>{if(path.size>LIMITS.depth||path.has(i))fail('node-cycle');const next=new Set(path).add(i);for(const c of nodes[i].children||[])visit(c,next)};nodes.forEach((_,i)=>visit(i));
 for(const s of scenes){if(!Array.isArray(s.nodes)||s.nodes.length>LIMITS.nodes||new Set(s.nodes).size!==s.nodes.length)fail('scene-root');for(const i of s.nodes)if(!int(i,nodes.length-1)||parents.has(i))fail('scene-root');}
 for(const s of skins){if(!Array.isArray(s.joints)||!s.joints.length||s.joints.length>128||new Set(s.joints).size!==s.joints.length||s.joints.some(j=>!int(j,nodes.length-1))||s.inverseBindMatrices!==undefined&&(!int(s.inverseBindMatrices,accessors.length-1)||accessors[s.inverseBindMatrices].type!=='MAT4'||accessors[s.inverseBindMatrices].componentType!==5126||accessors[s.inverseBindMatrices].count<s.joints.length))fail('skin');}
 for(const t of textures)if(!int(t.source,images.length-1))fail('texture-source');
 let pixels=0;for(const im of images){if(!int(im.bufferView,views.length-1)||!['image/png','image/jpeg'].includes(im.mimeType))fail('image-format');const b=views[im.bufferView],data=bin.subarray(b.byteOffset||0,(b.byteOffset||0)+b.byteLength),[w,h]=dimensions(data,im.mimeType);if(!w||!h||w>LIMITS.dimension||h>LIMITS.dimension||(pixels+=w*h)>LIMITS.pixels)fail('image-dimensions');}
 if(expanded+pixels*4>LIMITS.expanded)fail('expanded-size');
 for(const a of animations){if(!Array.isArray(a.samplers)||a.samplers.length>128||!Array.isArray(a.channels)||a.channels.length>128)fail('animation');for(const s of a.samplers)if(!int(s.input,accessors.length-1)||!int(s.output,accessors.length-1)||!['LINEAR','STEP','CUBICSPLINE',undefined].includes(s.interpolation))fail('animation');for(const c of a.channels)if(!int(c.sampler,a.samplers.length-1)||!int(c.target?.node,nodes.length-1)||!['translation','rotation','scale','weights'].includes(c.target.path))fail('animation');}
 // Scan geometry and animation floats before GPU upload; invalid floats must never pollute bounds.
 const binary=bin&&new DataView(bin.buffer,bin.byteOffset,bin.byteLength);
 for(const a of accessors)if(a.componentType===5126){const b=views[a.bufferView],size=width[a.type],stride=b.byteStride||size*4,start=(b.byteOffset||0)+(a.byteOffset||0);for(let i=0;i<a.count;i++)for(let k=0;k<size;k++){const x=binary.getFloat32(start+i*stride+k*4,true);if(!Number.isFinite(x)||Math.abs(x)>1e7)fail('float-range');}}
 for(const m of meshes)for(const p of m.primitives)if(p.indices!==undefined){const a=accessors[p.indices],b=views[a.bufferView],unit=bytes[a.componentType],start=(b.byteOffset||0)+(a.byteOffset||0),read=unit===1?'getUint8':unit===2?'getUint16':'getUint32',count=accessors[p.attributes.POSITION].count;for(let i=0;i<a.count;i++)if(binary[read](start+i*(b.byteStride||unit),true)>=count)fail('index-range');}
 return {json,vertices,triangles,pixels,bytes:buffer.byteLength,vrm:!!(json.extensions?.VRM||json.extensions?.VRMC_vrm)};
}
