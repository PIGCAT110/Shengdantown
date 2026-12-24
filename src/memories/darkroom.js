import {studio} from './studio.js';

// A single offscreen context per active album. If WebGL is unavailable
// in workers, use the game's renderer between frames.
export function darkroom(game){
  let worker,local,url,serial=0,idle,disabled=false;
  const pending=new Map(),cache=new Map();
  function stop(){
    clearTimeout(idle);
    if(worker){worker.onmessage=worker.onerror=null;worker.terminate();worker=null;}
    if(url)URL.revokeObjectURL(url);
    url=null;
  }
  function fallback(){
    disabled=true;
    stop();
    for(const job of pending.values()){
      clearTimeout(job.timer);
      runLocal(job.photo).then(job.resolve,job.reject);
    }
    pending.clear();
  }
  async function runLocal(photo){
    local??=studio(game);
    return local(photo);
  }
  function order(photo){
    if(disabled||!globalThis.OffscreenCanvas||!globalThis.Worker)return runLocal(photo);
    clearTimeout(idle);
    if(!worker){
      try{
        url=URL.createObjectURL(new Blob([__PHOTO_WORKER__],{type:'text/javascript'}));
        worker=new Worker(url,{name:'雪松镇相馆'});
        worker.onerror=fallback;
        worker.onmessage=({data})=>{
          const job=pending.get(data.id);if(!job)return;
          if(data.error)return fallback();
          clearTimeout(job.timer);pending.delete(data.id);
          job.resolve(data.jpeg);
          // The cached JPEGs remain available after the offscreen renderer
          // and its actor, shadow and postprocessing buffers are released.
          if(!pending.size)idle=setTimeout(stop,20000);
        };
      }catch{fallback();return runLocal(photo);}
    }
    return new Promise((resolve,reject)=>{
      const id=++serial;
      pending.set(id,{resolve,reject,photo,timer:setTimeout(fallback,20000)});
      try{worker.postMessage({id,photo});}catch{fallback();}
    });
  }
  game.signal.addEventListener('abort',()=>{
    stop();cache.clear();
    for(const job of pending.values()){
      clearTimeout(job.timer);job.reject(game.signal.reason);
    }
    pending.clear();
  },{once:true});
  return photo=>{
    if(game.signal.aborted)return Promise.reject(game.signal.reason);
    const key=photo.id||JSON.stringify(photo);
    if(!cache.has(key)){
      const job=order(photo).catch(e=>{if(cache.get(key)===job)cache.delete(key);throw e;});
      cache.set(key,job);
      if(cache.size>10)cache.delete(cache.keys().next().value);
    }
    return cache.get(key);
  };
}
