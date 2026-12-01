'use strict';
// Photos are too big for localStorage, so they live in this browser's IndexedDB.
// The planner only stores their ids. Remote save does not copy photos; JSON backups do.
const Photos=(()=>{
  const temp=new Map(); // test mode keeps photos in memory only
  let opening;
  const db=()=>opening||(opening=new Promise((resolve,reject)=>{
    const r=indexedDB.open('vayro-photos',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('photos');
    r.onsuccess=()=>resolve(r.result);r.onerror=()=>{opening=null;reject(r.error)};
  }));
  async function run(mode,action){
    const d=await db();
    return new Promise((resolve,reject)=>{
      const tx=d.transaction('photos',mode), req=action(tx.objectStore('photos'));
      tx.oncomplete=()=>resolve(req.result);tx.onerror=tx.onabort=()=>reject(tx.error);
    });
  }
  const safe=url=>typeof url==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url);
  return {
    safe,
    async put(id,url){if(sandbox)temp.set(id,url);else await run('readwrite',s=>s.put(url,id))},
    async get(id){if(sandbox&&temp.has(id))return temp.get(id);return run('readonly',s=>s.get(id))},
    async remove(ids){if(sandbox)ids.forEach(i=>temp.delete(i));else for(const id of ids)await run('readwrite',s=>s.delete(id))},
    async clear(){if(!sandbox)await run('readwrite',s=>s.clear())},
    forgetTemp:()=>temp.clear(),
    // Shrinks a picked image so it doesn't fill up storage.
    async shrink(file,max=1200){
      const bitmap=await createImageBitmap(file);
      const scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height));
      const canvas=el('canvas',{width:Math.round(bitmap.width*scale),height:Math.round(bitmap.height*scale)});
      const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(bitmap,0,0,canvas.width,canvas.height);
      bitmap.close();return canvas.toDataURL('image/jpeg',.8);
    }
  };
})();

// A taped-in snapshot. onRemove is only given while a page is still being written.
function snapshot(id,onRemove){
  const img=el('img',{alt:'Photo from this day'}), frame=el('figure',{className:'snap'},img);
  Photos.get(id).then(url=>{if(Photos.safe(url))img.src=url;else frame.replaceChildren(el('figcaption',{textContent:'This photo isn\'t saved in this browser.'}),...(onRemove?[btn('Remove',onRemove)]:[]))})
    .catch(()=>frame.replaceChildren(el('figcaption',{textContent:'Photos can\'t be opened in this browser.'})));
  if(onRemove)frame.append(iconBtn('close','Remove photo',onRemove,{className:'unpin'}));
  return frame;
}
