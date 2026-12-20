const DB='kazemachi-local-wardrobe',STORE='closet';
export async function wardrobeStore(){
 if(!globalThis.indexedDB)throw new Error('storage-unavailable');
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('storage-blocked'));});
 const run=(mode,method,value)=>new Promise((resolve,reject)=>{const t=db.transaction(STORE,mode),s=t.objectStore(STORE);let result;const r=method==='put'?s.put(value,'self'):s[method]('self');r.onsuccess=()=>{result=r.result};t.oncomplete=()=>resolve(result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||new Error('storage-aborted'));});
 return {read:()=>run('readonly','get'),write:v=>run('readwrite','put',v),forget:()=>run('readwrite','delete'),close:()=>db.close()};
}
