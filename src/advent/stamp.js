import {dendrite} from './snow.js';
import {textureContext} from './enabled.js';

// The last touch target is small on a phone. Rasterize the very same
// large crystal once at high resolution, retaining its six open branches.
let cache;
export function snowSeal(){
  if(cache)return cache;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=224;
  // The final window draws this stamp on a CPU canvas each frame. Keep
  // both surfaces there to avoid GPU readbacks while the crystal melts.
  const g=textureContext(canvas),ice=dendrite(true,true);
  const {position,cut,normal}=ice.attributes;
  g.translate(112,112);g.rotate(Math.PI/6);g.scale(110,110);
  g.lineWidth=.009;g.lineJoin='round';
  for(let i=0;i<position.count;i+=3){
    const light=Math.abs(normal.getX(i)*.62+normal.getY(i)*.48+normal.getZ(i)*.62);
    const q=cut.getX(i);
    g.fillStyle=q>.77?'#ffffff':q>.59?'#daf7ff':light>.66?'#8bceff':'#3e7bbb';
    g.strokeStyle=q>.77?'#f9ffff':'#acdeffcc';
    g.beginPath();
    for(let k=i;k<i+3;k++)g.lineTo(position.getX(k),position.getY(k));
    g.closePath();g.fill();g.stroke();
  }
  ice.dispose();cache=canvas;return canvas;
}

// Reuse the exact six-branch geometry at the start and at the final touch.
export function snowArrival(){
  const board=document.getElementById('loading'),crystal=snowSeal();
  crystal.setAttribute('aria-hidden','true');
  board.querySelector('svg')?.replaceWith(crystal);
  try{
    const pref=JSON.parse(sessionStorage.getItem('cedar.t15.display'));
    if(pref?.reduce)board.classList.add('still');
  }catch{/* Keep the system motion preference in private browsing. */}
  document.getElementById('phase').textContent='正在准备雪景和小镇居民';
  const hint=document.createElement('small');
  hint.textContent='点开左上角的车票，就能找到小狗和驯鹿。';
  board.append(hint);
}
