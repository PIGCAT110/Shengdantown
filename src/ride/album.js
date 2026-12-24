// Keep the actual WebGL frame, including the seat's personal look direction.
// This store never sees document text, a mail payload or an invitation.
export function album(game){
  let store,exposure=null;
  const dialog=document.createElement('dialog');
  dialog.id='landscapes';dialog.setAttribute('aria-label','沿途相册');
  dialog.innerHTML='<header>沿途相册<button>关闭</button></header><section></section>';
  dialog.querySelector('button').onclick=()=>dialog.close();
  document.body.append(dialog);
  function open(){
    return store??=new Promise((resolve,reject)=>{
      const req=indexedDB.open('cedar-window',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('pictures');
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
  }
  async function list(id,value){
    const db=await open();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('pictures',value?'readwrite':'readonly');
      const table=tx.objectStore('pictures'),req=table.get(id);
      let all;
      req.onsuccess=()=>{
        all=req.result||[];
        if(value){all.push(value);all=all.slice(-16);table.put(all,id);}
      };
      tx.oncomplete=()=>resolve(all);tx.onabort=()=>reject(tx.error);
    });
  }
  const fallback=new Map();
  game.signal.addEventListener('abort',()=>store?.then(db=>db.close(),()=>{}));
  game.gameBoard.expose=canvas=>{
    if(!exposure)return;
    const {id,name,done}=exposure;exposure=null;
    canvas.toBlob(async blob=>{
      if(!blob)return done('相机没有对上焦，请再试一次');
      try{await list(id,{name,blob});done('已存入沿途相册');}
      catch{
        fallback.set(id,[...fallback.get(id)||[],{name,blob}].slice(-16));
        done('存储不可用，照片仅保留到本页关闭');
      }
    },'image/jpeg',.94);
  };
  return {
    async list(id){return (await list(id).catch(()=>[])).concat(fallback.get(id)||[]);},
    shoot(id,name,done){if(!exposure)exposure={id,name,done};},
    async show(id){
      const grid=dialog.querySelector('section');grid.textContent='正在翻开相册…';
      dialog.showModal();
      const all=(await list(id).catch(()=>[])).concat(fallback.get(id)||[]);
      if(!dialog.open)return;
      const urls=[];
      grid.textContent=all.length?'':'这趟没有拍照。合影仍在「回忆」里。';
      for(const {name,blob} of all.reverse()){
        const url=URL.createObjectURL(blob),a=document.createElement('a'),im=new Image();
        urls.push(url);im.src=url;im.alt=name;
        a.download='雪松镇-'+name+'.jpg';a.href=url;
        a.append(im,name+'　↓ 保存');grid.append(a);
      }
      dialog.addEventListener('close',()=>{for(const url of urls)URL.revokeObjectURL(url);grid.replaceChildren();},{once:true});
    }
  };
}
