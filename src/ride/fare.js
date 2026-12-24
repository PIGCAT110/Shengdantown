// The first raster of the ticket's shadows, disabled controls and stamped
// seats can block the GPU while the world itself has nothing new to upload.
// Prepare the idle and checked paints during the station loading card. The copy
// never enters the top layer or shares IDs, handlers or photos with the room.
export function prepareFare(blank,cover){
  if(!cover||cover.hidden||blank.open)return;
  const doc=cover.ownerDocument,style=doc.head.querySelector('style');
  if(!style)return;
  const sample=doc.createElement('div');
  sample.inert=true;
  sample.setAttribute('aria-hidden','true');
  sample.style.cssText='position:absolute;inset:0;margin:auto;contain:strict;pointer-events:none;opacity:.016;will-change:opacity;text-align:left;text-shadow:none';
  const shadow=sample.attachShadow({mode:'closed'});
  const desk=blank.cloneNode(true);
  desk.style.cssText='display:block;position:absolute;inset:0;margin:auto';
  const select=desk.querySelector('#preference'),button=desk.querySelector('#punchIn');
  select.add(new Option('随车看看',''));
  button.textContent='检票上车';
  const back=desk.querySelector('#backTown'),hint=desk.querySelector('#printHint');
  hint.textContent='两人都检票才出发，未拆的信送到各自座位。';
  const [a,b]=desk.querySelectorAll('#sockets span');
  a.textContent='甲座 · 你　待检';
  b.textContent='乙座　待检';
  shadow.append(style.cloneNode(true),desk);
  cover.append(sample);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    select.disabled=button.disabled=back.disabled=true;
    a.textContent='甲座 · 你　✓ 已检';a.classList.add('latched');
    button.textContent='请稍候';
    hint.textContent='等另一位旅客检票，出发前可收回。';
    requestAnimationFrame(()=>{
      button.disabled=false;button.textContent='收回车票';
      requestAnimationFrame(()=>sample.remove());
    });
  }));
}
