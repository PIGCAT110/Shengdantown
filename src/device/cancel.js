// After a drag followed by an orientation change, a browser may deliver
// both pointer events to Cancel without synthesising the click. Only the
// traveller's own temporary draft may use this fallback, never a purchase,
// proposal, placement, deletion or approval.
export function protectCancel(button,signal,draft,cancel){
  let touch,timer;
  const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal,capture:true});
  function clear(){touch=null;clearTimeout(timer);}
  function same(e){
    return touch&&touch.id===e.pointerId&&Math.hypot(touch.x-e.clientX,touch.y-e.clientY)<10;
  }
  listen(window,'pointerdown',e=>{
    clear();
    if(!e.isPrimary||e.pointerType!=='touch'||!button.contains(e.target))return;
    const key=draft();
    if(key)touch={key,id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp};
  });
  listen(button,'pointermove',e=>{if(!same(e))clear();});
  listen(button,'pointerup',e=>{
    if(!same(e)||e.timeStamp-touch.at>800)return clear();
    const {key}=touch;
    touch=null;
    const over=()=>button.contains(document.elementFromPoint(e.clientX,e.clientY));
    if(!over())return;
    timer=setTimeout(()=>{
      if(!document.hidden&&!button.disabled&&draft()===key&&over())cancel();
    },180);
  });
  listen(button,'click',clear);
  for(const name of ['blur','resize','pointercancel','keydown'])listen(window,name,clear);
  listen(document,'visibilitychange',clear);
  signal.addEventListener('abort',clear,{once:true});
}
