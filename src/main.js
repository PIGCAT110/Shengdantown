import * as T from 'three';
import {makeTown} from './town.js';
import {makeMap} from './map.js';
import {rulers} from './rulers.js';
import {scale,routes,stops,distance,begin,advance,move,ground,clamp,random,boxes,boxDistance,discs} from './world.js';
const $=id=>document.getElementById(id);
const icons={
  ruler:'M3 15 15 3l6 6L9 21z M7 11l3 3m0-6 2 2m1-5 3 3',
  map:'m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15M15 6v15',
  help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9.4 9a2.7 2.7 0 0 1 5.4 0c0 2-2.8 2-2.8 4.3M12 16.5v.1',
  reset:'M4 11a8 8 0 1 1 2 6M4 4v7h7',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  drag:'M4 13V9a1.5 1.5 0 0 1 3 0V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v9l2-2q3-2 3 1l-5 8H8l-4-8Z',
  wheel:'M6 9a6 6 0 0 1 12 0v6a6 6 0 0 1-12 0zM12 7v3',
  down:'m6 9 6 6 6-6',close:'M6 6l12 12 M18 6 6 18', play:'M7 4v16l13-8z',
  pause:'M7 5h3v14H7zm7 0h3v14h-3z', check:'m4 12 5 5L20 6'
};
function icon(key){
  return '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" fill="'+(['play','pause'].includes(key)?'currentColor':'none')+'"><path d="'+icons[key]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const canvas=$('scene'),atlas=$('atlas'),guide=$('guide');
let toastHandle;
function note(text){
  $('toast').textContent=text;$('toast').hidden=false;
  clearTimeout(toastHandle);toastHandle=setTimeout(()=>$('toast').hidden=true,2550);
}
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+(s%60).toFixed(1).padStart(4,'0');
const yawTo=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1]);
const mixAngle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
function init(){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.065,480);
  const sky=document.createElement('canvas');sky.width=32;sky.height=512;
  const gc=sky.getContext('2d'),grad=gc.createLinearGradient(0,0,0,512);
  grad.addColorStop(0,'#8ba9ce');grad.addColorStop(.36,'#fadacd');grad.addColorStop(.64,'#f4e7e0');grad.addColorStop(1,'#ebf4ff');
  gc.fillStyle=grad;gc.fillRect(0,0,32,512);
  scene.background=new T.CanvasTexture(sky);scene.background.colorSpace=T.SRGBColorSpace;
  scene.fog=new T.FogExp2(0xe7e3e8,.0064);
  scene.add(new T.HemisphereLight(0xe8efff,0xb2bfd8,1.78));
  const sun=new T.DirectionalLight(0xffe0b5,2.32);
  sun.position.set(-102,137,-67);
  Object.assign(sun.shadow.camera,{left:-167,right:167,top:167,bottom:-167,near:.5,far:392});
  sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.00021;sun.shadow.normalBias=.032;
  sun.castShadow=true;scene.add(sun,sun.target);
  const {hero,lake,plaza,train}=makeTown(scene);
  hero.group.traverse(child=>child.castShadow=false);
  // Drifting flakes share a small field centered on the walker.
  const snow=new T.BufferGeometry();
  const positions=new Float32Array(590*3);
  for(let i=0;i<positions.length;i++)positions[i]=(random()-.5)*30;
  snow.setAttribute('position',new T.BufferAttribute(positions,3));
  const flakes=new T.Points(snow,new T.PointsMaterial({size:.041,color:0xfffdfa,opacity:.78,transparent:true,depthWrite:false}));
  scene.add(flakes);
  const map=makeMap($('mini'),$('map'),$('clear'),$('tape'));
  const lineMaterial=new T.MeshBasicMaterial({color:0xba452c,transparent:true,opacity:.81,depthWrite:false});
  const dash=new T.BoxGeometry(.115,.016,.48);
  let trail;
  function drawTrail(r){
    if(trail){scene.remove(trail);trail.dispose();}
    const data=[];
    for(let i=1;i<r.points.length;i++){
      const a=r.points[i-1],b=r.points[i],len=distance(a,b);
      const count=Math.ceil(len/1.38);
      for(let j=0;j<count;j++){
        const f=(j+.5)/count;
        const x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;
        const m=new T.Object3D();
        m.position.set(x,r.rail?.31:ground(x,z)+.071,z);
        m.rotation.set(Math.atan2(ground(...b)-ground(...a),len),-yawTo(a,b),0,'YXZ');
        m.updateMatrix();data.push(m.matrix);
      }
    }
    trail=new T.InstancedMesh(dash,lineMaterial,data.length);
    data.forEach((value,i)=>trail.setMatrixAt(i,value));scene.add(trail);
  }
  function resize(){
    const ratio=Math.min(devicePixelRatio,1.6);
    renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false);
    camera.aspect=innerWidth/innerHeight;
    camera.fov=innerWidth<660?57:48;camera.updateProjectionMatrix();
    $('measure').width=innerWidth*ratio;$('measure').height=innerHeight*ratio;
  }
  resize();window.addEventListener('resize',resize);
  let route,state,mode='ready',yaw=0,pitch=.175,arm=5.55,speed=1,step=0,face=0,follow=true,drag;
  let stickX=0,stickZ=0,previous=0,lastMap=0,frames=0,site='',zoom=1;
  // Survey framings are restricted to the measuring tool at a fixed point.
  const study={
    '尺度样板':[-7,1.18,108.7,6.5,.035],
    '广场':[0,5.5,0,57,.415],
    '湖畔长椅':[60,.05,-48,56,.64],
    '花园小巷':[-50,.2,82,11,.58],
    '北坡':[-2,2.4,-132,27,.46],
    '南站台':[-2,.9,132,19,.48],
    '松林':[-7,1,-104,10,.28]
  };
  const studyView=()=>!$('measure').hidden&&study[site];
  const keys=new Set();
  const isDialog=()=>atlas.open||guide.open;
  function clearKeys(){keys.clear();stickX=stickZ=0;$('stick').firstChild.style.transform='';}
  function closeRoutes(){ $('routeList').hidden=true;$('route').setAttribute('aria-expanded','false'); }
  function refresh(){
    $('name').textContent=mode==='free'?'自由漫游':route.name;
    $('number').textContent=mode==='free'?'✧':String(routes.indexOf(route)+1).padStart(2,'0');
    const action={ready:route.rail?'开始巡测':'开始步测',running:'暂停',paused:'继续',free:'回到路线',done:'重新测量',blocked:'返回起点'}[mode];
    const glyph=mode==='running'?'pause':mode==='done'||mode==='free'||mode==='blocked'?'reset':'play';
    $('play').innerHTML='<i>'+icon(glyph)+'</i>'+action;
    $('speed').textContent=mode==='free'?'定位':speed+'×';
    $('speed').title=mode==='free'?'打开地图定位':'切换模拟速度';
    document.querySelectorAll('.routeRow').forEach(el=>el.classList.toggle('active',el.dataset.route===route.id&&mode!=='free'));
    trail.visible=mode!=='free';
    hero.group.visible=!(route.rail&&mode!=='free');
    if(train.visible!==hero.group.visible){train.visible=hero.group.visible;renderer.shadowMap.needsUpdate=true;}
    lastMap=-1e5;
    updateStats();
  }
  function updateStats(){
    $('bar').style.width=mode==='free'?'0%':Math.min(state.metres/route.length*100,100)+'%';
    $('metres').textContent=state.metres.toFixed(1);
    $('total').textContent=mode==='free'?'m':' / '+route.length.toFixed(1)+' m';
    $('timer').textContent=fmt(Math.floor(state.seconds*10+.0001)/10);
    $('coords').textContent='X '+state.x.toFixed(1)+'   Z '+state.z.toFixed(1);
  }
  function reset(r){
    route=r;state=begin(route);mode='ready';speed=1;site='';zoom=1;
    $('toast').hidden=true;
    face=yaw=yawTo(...r.points);pitch=r.rail?.24:.175;arm=5.55;follow=true;step=0;
    drawTrail(r);closeRoutes();clearKeys();refresh();
  }
  function locate(stop){
    const [title,x,z,angle]=stop;
    mode='free';state={...begin(route),x,z};face=yaw=angle;pitch=.16;arm=5.55;step=0;site=title;zoom=1;
    if(title==='尺度样板'){arm=3.15;pitch=.115;}
    if(title==='北坡')pitch=.26;
    if(title==='南站台')yaw=face=-Math.PI*.54;
    if(title==='花园小巷')pitch=.24;
    closeRoutes();clearKeys();refresh();note('已抵达 · '+title);
  }
  function play(){
    closeRoutes();
    if(mode==='free'||mode==='blocked'){reset(route);return;}
    if(mode==='done')reset(route);
    if(mode==='running')mode='paused';
    else{mode='running';follow=true;clearKeys();}
    refresh();
  }
  function pause(){if(mode==='running')play();}
  function dialog(el){pause();clearKeys();closeRoutes();map(route,state,yaw,true);el.showModal();}
  function row(r,i){
    const el=document.createElement('button');el.className='routeRow';el.dataset.route=r.id;
    el.innerHTML='<em>0'+(i+1)+'</em><strong>'+r.name+'</strong><small>'+r.length.toFixed(1)+' m</small>';
    el.onclick=()=>{if(atlas.open)atlas.close();reset(r);};return el;
  }
  routes.forEach((r,i)=>{$('routeList').append(row(r,i));$('atlasRoutes').append(row(r,i));});
  stops.forEach(stop=>{
    const b=document.createElement('button');b.textContent=stop[0];b.onclick=()=>{atlas.close();locate(stop)};$('stops').append(b);
  });
  $('help').onclick=()=>dialog(guide);
  $('radar').onclick=$('mapOpen').onclick=()=>dialog(atlas);
  for(const el of [guide,atlas]){
    el.querySelector('.close').onclick=()=>el.close();
    el.addEventListener('click',e=>{if(e.target===el&&e.clientX<el.getBoundingClientRect().left)el.close()});
  }
  $('route').onclick=()=>{
    if(!$('routeList').hidden){closeRoutes();return;}
    pause();$('routeList').hidden=false;$('route').setAttribute('aria-expanded','true');
  };
  $('play').onclick=play;$('reset').onclick=()=>reset(route);
  $('speed').onclick=()=>{if(mode==='free')dialog(atlas);else{speed=speed===4?1:speed*2;refresh();}};
  $('ruler').onclick=()=>{
    const el=$('measure');el.hidden=!el.hidden;
    $('ruler').setAttribute('aria-pressed',String(!el.hidden));
    if(!el.hidden)note('量尺已打开 · 从地图可定位尺度样板');
  };
  window.addEventListener('keydown',e=>{
    if(e.code==='KeyM'&&atlas.open){atlas.close();return;}
    if(isDialog())return;
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)play();return;}
    if(e.code==='Escape'){closeRoutes();pause();}
    if(!e.repeat&&e.code==='KeyR')$('ruler').click();
    if(!e.repeat&&e.code==='KeyM')$('mapOpen').click();
    if(!e.repeat&&e.code==='KeyH')$('help').click();
    if(e.code.startsWith('Arrow'))e.preventDefault();
    keys.add(e.code);
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>{clearKeys();drag=null;});
  document.addEventListener('visibilitychange',()=>{previous=0;if(document.hidden){pause();clearKeys();}});
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e;closeRoutes();};
  canvas.onpointermove=e=>{
    if(!drag||drag.pointerId!==e.pointerId)return;
    yaw-=(e.clientX-drag.clientX)*.005;
    pitch=clamp(pitch+(e.clientY-drag.clientY)*.004,-.14,1.15);
    drag=e;follow=false;
  };
  canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
  canvas.onwheel=e=>{
    if(studyView())zoom=clamp(zoom*Math.exp(e.deltaY*.00085),.55,1.7);
    else arm=clamp(arm*Math.exp(e.deltaY*.00085),2.15,16);
  };
  const stick=$('stick');
  function steer(e){
    const rect=stick.getBoundingClientRect(),dx=e.clientX-rect.left-rect.width/2,dz=e.clientY-rect.top-rect.height/2;
    const radius=Math.max(27,Math.hypot(dx,dz));
    stickX=dx/radius;stickZ=dz/radius;
    stick.firstChild.style.transform='translate('+stickX*24+'px,'+stickZ*24+'px)';
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e);};
  stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)};
  stick.onpointerup=stick.onpointercancel=clearKeys;
  function walk(dt){
    const down=(a,b)=>Number(keys.has(a)||keys.has(b));
    const f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')-stickZ;
    const r=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+stickX;
    const before=[state.x,state.z];
    if(Math.abs(r)+Math.abs(f)>.02){
      site='';
      if(route.rail&&mode!=='free'){reset(routes[0]);note('离开铁路，已回到站前');return 0;}
      if(mode!=='free'){
        state={...begin(route),x:state.x,z:state.z};mode='free';refresh();
      }
      const norm=Math.max(1,Math.hypot(f,r));
      const step=(down('ShiftLeft','ShiftRight')?4.5:scale.speed)*dt/norm;
      const dx=(Math.sin(yaw)*f+Math.cos(yaw)*r)*step,dz=(Math.sin(yaw)*r-Math.cos(yaw)*f)*step;
      const hit=move(state,dx,dz,true);
      face=mixAngle(face,Math.atan2(dx,-dz),1-Math.exp(-16*dt));
      state.metres+=Math.hypot(state.x-before[0],state.z-before[1],ground(state.x,state.z)-ground(...before));
      state.seconds+=dt;
      if(hit==='rail'&&$('toast').hidden)note('铁轨禁止穿行 · 请走北侧跨线桥');
    }else if(mode==='running'){
      advance(state,route,dt*speed);
      if(state.hit){mode='blocked';note('路线受阻 · '+state.metres.toFixed(1)+' m');refresh();}
      else if(state.done){mode='done';note('已抵达 · '+route.to);refresh();}
      else{
        const angle=yawTo(route.points[state.index],route.points[state.index+1]);
        face=mixAngle(face,angle,1-Math.exp(-12*dt*speed));
        if(follow)yaw=mixAngle(yaw,angle,1-Math.exp(-4*dt*speed));
      }
    }
    return distance(before,[state.x,state.z]);
  }
  function frame(now){
    const dt=previous?Math.min((now-previous)/1000,.25):0;previous=now;
    const moved=walk(dt);step+=moved*6.1;
    const {x,z}=state;
    const onRail=route.rail&&mode!=='free',floor=ground(x,z);
    hero.group.position.set(x,floor+.058,z);hero.group.rotation.y=-face;
    hero.pose(step,moved>.0001?1:0);
    const radius=arm*Math.cos(pitch);
    const backX=-Math.sin(yaw),backZ=Math.cos(yaw);
    let reach=radius;
    if(!onRail){
      for(let d=.45;d<radius;d+=.18){
        const u=x+backX*d,v=z+backZ*d;
        if(boxes.some(b=>['house','station','kiosk','tower','boathouse'].includes(b.kind)&&boxDistance(u,v,b)<.23)){
          reach=Math.max(.5,d-.2);break;
        }
      }
    }
    const eye=floor+(onRail?2.95:scale.eye+.04);
    const height=Math.max(.29,eye+reach*Math.tan(pitch));
    camera.position.set(x+backX*reach,height,z+backZ*reach);
    camera.lookAt(x,eye,z);
    hero.group.visible=!onRail&&reach>.7;
    const focus=studyView();
    if(focus){
      const [u,v,q,dist,tilt]=focus;
      const angle=clamp(tilt+pitch-(site==='尺度样板'?.115:site==='北坡'?.26:.16),-.06,1.36);
      const length=dist*zoom*Math.max(1,1.38/camera.aspect);
      const azimuth=site==='南站台'?yaw+Math.PI/2:yaw;
      camera.position.set(u-Math.sin(azimuth)*length*Math.cos(angle),Math.max(.24,v+Math.sin(angle)*length),q+Math.cos(azimuth)*length*Math.cos(angle));
      camera.lookAt(u,v,q);
      hero.group.visible=site!=='尺度样板';
    }
    const snowPos=positions;
    flakes.position.set(x,5+floor,z);
    for(let i=0;i<snowPos.length;i+=3){
      snowPos[i]+=dt*.087;
      snowPos[i+1]-=dt*(.45+(i%11)*.05);
      if(snowPos[i+1]<-6)snowPos[i+1]+=19;
      if(snowPos[i]>15)snowPos[i]-=30;
    }
    snow.attributes.position.needsUpdate=true;
    renderer.render(scene,camera);
    if(!$('measure').hidden)rulers($('measure'),camera,state,route);
    if(now-lastMap>75||state.done&&lastMap<0){
      updateStats();map(route,state,yaw,atlas.open);lastMap=now;
    }
    if(moved>0||frames===0)updateStats();
    frames++;
    requestAnimationFrame(frame);
  }
  reset(routes[0]);
  // Check actual triangles, excluding the travelling avatar, its trail and snow.
  window.sightSurvey=()=>{
    const solids=scene.children.filter(m=>m.isMesh&&m!==trail&&m.material.depthWrite);
    const ray=new T.Raycaster();
    const check=(x,z,point)=>{
      const origin=new T.Vector3(x,ground(x,z)+.058+scale.eye,z);
      const target=new T.Vector3(...point);
      ray.set(origin,target.clone().sub(origin).normalize());
      ray.far=origin.distanceTo(target)-.48;
      const hit=ray.intersectObjects(solids,false)[0];
      return hit?{clear:false,at:hit.point.toArray().map(a=>+a.toFixed(2))}:{clear:true};
    };
    return [[0,116],[-9,65],[0,43],[0,23],[-8,-108],[-7.72,-107],[-7.44,-106]].map(([x,z])=>({
      x,z,star:check(x,z,[0,17.28,0]),partner:check(x,z,[0,1.18,8])
    }));
  };
  window.survey=()=>({
    route:route.id,mode,speed,frames,yaw,arm,pitch,position:[state.x,ground(state.x,state.z),state.z],
    metres:state.metres,seconds:state.seconds,hit:state.hit,splits:state.splits,
    camera:camera.position.toArray(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
    lakeSize:new T.Box3().setFromObject(lake).getSize(new T.Vector3()).toArray(),
    plazaSize:new T.Box3().setFromObject(plaza).getSize(new T.Vector3()).toArray(),
    avatarHeight:new T.Box3().setFromObject(hero.group).getSize(new T.Vector3()).y
  });
  requestAnimationFrame(frame);
}
try{init()}catch(err){
  $('error').hidden=false;$('error').textContent='雪松镇需要可用的 WebGL 2 环境。请开启浏览器硬件加速后重试。';throw err;
}
