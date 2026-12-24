// The WebGL driver may serialize shader linking across an adapter shared
// by several tabs. Give other contexts time between small batches. Compile
// with the real scene's lights, fog and render target, without reparenting.
export async function preparePrograms(renderer,world,camera,target,signal){
  const now=()=>performance.now(),start=now();
  const work=[],seen=new Map();
  world.traverse(o=>{
    if(!o.material||!(o.isMesh||o.isLine||o.isPoints||o.isSprite))return;
    const kind=(o.isSkinnedMesh?1:0)|(o.isInstancedMesh?2:0)|(o.isPoints?4:0)|
      (o.instanceColor?8:0)|(o.isLine?16:0)|(o.isSprite?32:0)|(o.geometry?.attributes?.color?64:0);
    const key=o.material;
    if(!seen.has(key))seen.set(key,new Set());
    if(seen.get(key).has(kind))return;
    seen.get(key).add(kind);work.push(o);
  });
  const delay=ms=>new Promise(done=>setTimeout(done,ms));
  const info={materials:work.length,groups:0,maxBatch:0};
  const programs=renderer.info.programs,queue=[];
  let parallel=renderer.extensions.has('KHR_parallel_shader_compile');
  info.parallel=parallel;
  for(let i=0;i<work.length&&!signal.aborted;){
    const begin=now(),old=renderer.getRenderTarget(),count=programs.length;
    // Renderer asks for visible lights first. These are supplied by world.
    const subset={traverseVisible(){},traverse(visit){
      let n=0;
      do{visit(work[i++]);n++;}
      while(i<work.length&&programs.length-count<3&&n<80&&now()-begin<10);
    }};
    try{
      renderer.setRenderTarget(target);
      renderer.compile(subset,camera,world);
    }finally{renderer.setRenderTarget(old);}
    info.groups++;
    if(programs.length>count){
      const gl=renderer.getContext();
      gl.flush();
      // A single outstanding batch serializes the compiler. Keep a few
      // groups in flight, without queuing the entire town at once.
      if(parallel)queue.push(...programs.slice(count));
      await delay(parallel?12:26);
      if(parallel)while(!signal.aborted&&queue.length>=14){
        let done=0;
        for(const task of queue){if(!task.isReady())break;done++;}
        if(done)queue.splice(0,done);
        // On a lost or stalled driver fall back to spaced submissions.
        // The normal one-pixel render still visits every actual mesh.
        else if(now()-begin>1200){parallel=false;info.timedOut=true;break;}
        else await delay(8);
      }
    }else await delay(1);
    info.maxBatch=Math.max(info.maxBatch,Math.round(now()-begin));
  }
  info.compile=Math.round(now()-start);
  return info;
}
