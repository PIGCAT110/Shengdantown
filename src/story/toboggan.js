import * as T from 'three';
import {workshop,group,pi} from '../corner/craft.js';
import {point,curvature,grade,clamp} from '../ridge/track.js';
import {landscapeView} from '../frost/outdoors.js';
import {length,laneWidth,hazards,lateral,flagAt,gates} from './descent.js';

const red=0xb92528,gold=0xffc25a,green=0x117058,ivory=0xfff0cc;
const sizes=[-1,1];
function carriage(root,kit){
  const rig=group(root),b=workshop(rig,kit,false,true);
  // Runner bows bend upward around the nose. The two bench positions and
  // footrests share the chassis frame, including the grade of the hill.
  for(const s of sizes){
    const x=s*.434;
    for(const z of [-.87,0,.87]){
      b.stick('wood',0x853d1d,[x,.044,z],[x*.89,.42,z+.04],.054);
      b.dot('copper',gold,x,.265,z+.018,.064,.05,.064);
    }
    b.box('enamel',red,x,.08,0,.105,.126,2.41);
    b.box('copper',gold,x,.022,0,.094,.046,2.43);
    for(let i=0;i<13;i++){
      const p=a=>[x,.331-.25*Math.cos(a),1.195+.29*Math.sin(a)];
      b.stick('enamel',red,p(i*.24),p((i+1)*.24),.061);
      b.stick('copper',gold,p(i*.24).map((v,k)=>k===0?v+.059*s:v),p((i+1)*.24).map((v,k)=>k===0?v+.059*s:v),.016);
    }
    b.stick('wood',0x73301a,[x,.33,-1.12],[x,.84,-1.2],.044);
    b.stick('copper',gold,[x,.41,1.08],[x,.857,1.11],.036);
    b.ball('enamel',green,x,.86,1.11,.082,.094,.082);
  }
  for(let j=0;j<6;j++)b.box('wood',j%2?0xa64e1e:0xc77834,(j-2.5)*.159,.365,0,.157,.095,2.32);
  for(const z of [-.49,.461]){
    b.box('knit',green,0,.452,z,.91,.13,.597);
    b.box('knit',red,0,.54,z,.87,.065,.57);
    for(let j=-3;j<=3;j++)b.dot('copper',gold,j*.118,.453,z-.301,.023,.021,.018);
  }
  for(const y of [.53,.72])b.box('wood',red,0,y,-1.19,.926,.195,.084,-.124);
  for(let j=-3;j<=3;j++)b.box('enamel',ivory,j*.113,.637,-1.241,.058,.058,.026,0,0,pi/4);
  b.stick('copper',gold,[-.452,.81,1.11],[.452,.81,1.11],.035);
  b.put('disk','shadow',0x402238,0,.028,0,2.4,1,3.46);
  b.finish();
  return rig;
}

function courseArt(root,kit){
  const green=0x087061;
  const frame=group(root),b=workshop(frame,kit);
  for(const s of sizes){
    const x=s*2.21;
    b.stick('post',ivory,[x,0,0],[x,4.52,0],.082);
    for(let j=0;j<10;j++)b.put('pole','enamel',red,x,.15+j*.45,0,.088,.226,.088);
    b.ball('copper',gold,x,4.55,0,.154,.185,.154);
    b.box('knit',green,s*2.58,3.73,0,.76,1.16,.088,0,0,s*.096);
    b.box('enamel',ivory,s*2.58,3.73,.06,.373,.373,.025,0,0,pi/4);
    for(let j=0;j<4;j++)b.dot('glow',gold,x,.76+j*.77,.088,.047,.073,.048);
    b.ball('snow',ivory,x,.04,0,.48,.26,.41);
  }
  for(let j=-10;j<=10;j++){
    const x=j*.21,y=3.93+j*j*.0044;
    b.stick('post',green,[x-.11,y-.0044*j,0],[x+.11,y+.0044*j,0],.022);
    b.ball('glow',j%2?gold:ivory,x,y-.088,0,.063,.101,.058);
  }
  // Open lane markers are painted flush with the slope.
  for(let j=0;j<3;j++)for(const s of sizes){
    b.box('glow',j===1?0xffaf26:ivory,s*.41,.032,1.04+j*1.56,1.08,.031,.196,0,-s*.655,0);
  }
  b.finish();
  const flags=Array.from({length:5},()=>{const g=frame.clone();root.add(g);return g;});
  frame.removeFromParent();
  const models={};
  for(const kind of ['ball','parcel','crate']){
    const node=new T.Group(),w=workshop(node,kit);
    if(kind==='ball'){
      w.ball('snow',0xf2fbff,0,0,0,1,1,1);
      for(let k=0;k<67;k++){
        const a=k*2.4,u=(k+.5)/33.5-1,v=Math.sqrt(1-u*u),x=Math.cos(a)*v,z=Math.sin(a)*v;
        const r=.079+.103*(k%5)/4;
        w.ball('snow',[0xd4e8f8,0xb4d3ed,ivory,0xdceeff][k%4],x*.89,u*.89,z*.89,r,r,r);
      }
    }else if(kind==='parcel'){
      for(const s of sizes){
        w.stick('copper',gold,[-1.21,.13,.41*s],[1.21,.13,.41*s],.094);
        w.stick('copper',gold,[s*1.19,.13,.41],[s*1.42,.42,.41],.08);
        w.box('wood',0x834322,0,.31,0,2.32,.24,1.05);
        const x=s*.547,y=s<0?.98:.84;
        w.box('felt',s<0?red:green,x,y,0,1,2*y-.86,1);
        w.box('enamel',s<0?0xcf2c37:0x108975,x,2*y-.521,0,1.066,.216,1.06);
        w.box('copper',gold,x,y,0,.178,y*2-.821,1.09);
        w.box('copper',gold,x,2*y-.396,0,1.03,.043,.188);
        for(const side of sizes)w.put('ring','copper',gold,x+side*.153,2*y-.294,0,.199,.099,.21,0,0,side*.498);
      }
    }else{
      w.box('wood',0x7a3921,0,.63,0,1.62,1.26,1.39);
      for(let j=-3;j<=3;j++)w.box('wood',j%2?0xd89f56:0xb17141,j*.213,.64,.701,.204,1.17,.029);
      for(const s of sizes){
        w.box('post',0x85381b,s*.727,.62,.732,.141,1.199,.064);
        w.box('wood',0xf3b968,0,.625+s*.54,.75,1.59,.14,.05);
        w.box('enamel',red,0,.64,.79,1.07,.205,.052,0,0,s*pi/4);
      }
      w.ball('snow',ivory,0,1.22,0,.949,.228,.859);
    }
    w.finish();models[kind]=node;
  }
  const cross=group(root),paint=workshop(cross,kit);
  for(const s of sizes){
    paint.stick('wood',0x713e1e,[s*6.14,0,0],[s*6.14,1.64,0],.076);
    paint.box('enamel',red,s*6.14,1.56,0,.944,.944,.085,0,0,pi/4);
    paint.box('glow',ivory,s*6.14,1.714,.061,.104,.506,.025);
    paint.dot('glow',gold,s*6.14,1.28,.061,.084,.084,.05);
  }
  for(let i=-9;i<=9;i++)paint.box('plain',0xffa91c,i*.644,.035,0,.377,.028,.161);
  paint.finish();
  const obstacles=hazards.map(o=>{
    const group=new T.Group(),wheel=models[o.kind].clone(),a=point(o.d);
    group.add(wheel);root.add(group);
    const w=workshop(group,kit);
    w.put('disk','shadow',0x23253a,0,.021,0,2.66,1,1.76);w.finish();
    const warn=cross.clone();root.add(warn);
    warn.position.set(a.x,a.y,a.z);warn.rotation.set(-Math.atan(grade(o.d)),-a.a,0,'YXZ');
    if(o.kind==='ball'){wheel.position.y=o.r;wheel.scale.setScalar(o.r);}
    return {o,group,wheel,warn};
  });
  cross.removeFromParent();
  return function update(r,m,ms){
    for(const [i,g] of flags.entries()){
      const d=flagAt(r,i),a=point(d,gates(r)[i]*3.015);
      g.visible=i<gates(r).length&&d>m-11&&d<m+95;
      if(!g.visible)continue;
      g.position.set(a.x,a.y,a.z);g.rotation.set(-Math.atan(grade(d)),-a.a,0,'YXZ');
    }
    for(const {o,group,wheel,warn} of obstacles){
      group.visible=warn.visible=!!r.trial&&o.d>m-8&&o.d<m+82;
      if(!group.visible)continue;
      const x=lateral(o,ms),a=point(o.d,x);
      const hit=r.lastHit===o.d,age=hit?Math.min(1,(m-o.d+2)/5):0;
      group.position.set(a.x,a.y,a.z);group.rotation.set(-Math.atan(grade(o.d)),-a.a,0,'YXZ');
      if(o.kind==='ball')wheel.rotation.z=-x/o.r;
      else wheel.rotation.z=0;
      if(hit){
        wheel.position.y=(o.kind==='ball'?o.r:0)+Math.sin(pi*age)*.72;
        wheel.rotation.z+=age*1.21;
        wheel.position.x=(x>0?1:-1)*age*3.3;
      }else{
        wheel.position.y=o.kind==='ball'?o.r:0;wheel.position.x=0;
      }
    }
  };
}

export function toboggan(game,seat){
  const {scene,kit,view,actors}=game,root=group(scene),rig=carriage(root,kit);
  const art=courseArt(root,kit),camera=new T.PerspectiveCamera(60,1,.043,540);
  const powder=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),kit.mats.plain,122);
  const white=new T.Color(0xfffbf4),toy=new T.Object3D();
  const goldDust=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),kit.mats.glow,50);
  const spark=new T.Color(0xffda52);
  for(let j=0;j<goldDust.count;j++)goldDust.setColorAt(j,j%3?white:spark);
  goldDust.frustumCulled=false;rig.add(goldDust);
  const tracks=new T.InstancedMesh(new T.BoxGeometry(),kit.mats.plain,144);
  const frost=new T.Color(0xb6cde2);
  for(let j=0;j<tracks.count;j++)tracks.setColorAt(j,frost);
  tracks.frustumCulled=false;root.add(tracks);
  let trace=0,previous=null,recorded=0;
  const direction=new T.Vector3(),forward=new T.Vector3(0,0,1);
  function trail(){
    if(m-recorded<.153&&previous)return;
    const next=sizes.map(s=>rig.localToWorld(new T.Vector3(s*.429,0,-.82)));
    if(previous)for(let j=0;j<2;j++){
      const a=previous[j],b=next[j];
      toy.position.lerpVectors(a,b,.5);
      direction.subVectors(b,a);
      toy.scale.set(.068,.016,direction.length()+.038);
      toy.quaternion.setFromUnitVectors(forward,direction.normalize());
      toy.updateMatrix();tracks.setMatrixAt(trace,toy.matrix);
      trace=(trace+1)%tracks.instanceMatrix.count;
      tracks.count=Math.min(tracks.instanceMatrix.count,tracks.count+1);
    }
    previous=next;recorded=m;tracks.instanceMatrix.needsUpdate=true;
    toy.quaternion.identity();
  }
  for(let j=0;j<powder.count;j++)powder.setColorAt(j,white);
  powder.frustumCulled=false;rig.add(powder);
  let hill,parents,m,lane,turn,v,ms,impactAt,hits,mode,high,side,focus,t;
  function enter(state,r){
    hill=game.gameBoard.sport.slope();hill.leave();
    parents=actors.map(a=>a.root.parent);
    tracks.count=trace=recorded=0;previous=null;
    hill.environment.ski.visible=false;
    hill.set.add(root);root.visible=true;
    m=r.metres||0;ms=r.runMs||0;lane=r.bank||0;
    v=turn=mode=high=side=t=0;hits=r.crashes;impactAt=-5;
  }
  function stop(){
    if(!hill)return;
    for(const [i,a] of actors.entries()){
      parents[i].add(a.root);a.root.visible=true;a.gait.reset();
    }
    hill.environment.ski.visible=true;scene.add(root);hill=null;
  }
  game.signal.addEventListener('abort',stop,{once:true});
  function draw(r,f,age,dt,angle,low,present){
    t+=dt;mode=angle;
    if(r.crashes!==hits){hits=r.crashes;impactAt=t;}
    // Integrate between room samples, with bounded prediction. Never use
    // the gate number as an animation epoch, position or camera cut.
    const delay=clamp(age/1000,0,.45),k=1-Math.exp(-dt*18);
    const speed=f.speed||0,dtNet=Math.min(.103,delay);
    // Coast through brief checkpoint writes. Longer silences exhaust the
    // prediction budget. Ease out any residual error instead of snapping.
    if(f.running&&age<450){
      const target=f.metres+delay*speed;
      const correction=clamp((target-m-speed*dt)*7,-speed*.32,speed*.32);
      m=Math.min(length+5,m+(speed+correction)*dt);
      const clockError=f.runMs+delay*1000-ms-dt*1000;
      ms+=dt*(1000+clamp(clockError*8,-260,260));
    }
    v+=(speed-v)*k;turn+=((f.spin||0)-turn)*k;
    lane+=(clamp((f.lane??r.bank??0)+dtNet*(f.spin||0),-1,1)-lane)*k;
    const shock=view.reduce?0:Math.sin(Math.min(1,(t-impactAt)/.48)*pi);
    const offset=lane*laneWidth,a=point(m,offset);
    const yaw=a.a+turn*.203,pitch=Math.atan(grade(m)/(1-curvature(m)*offset));
    rig.position.set(a.x,a.y+.02+.135*shock,a.z);
    rig.rotation.set(pitch+shock*.067,pi-yaw,-turn*.059+shock*.072,'YXZ');
    rig.updateMatrixWorld();
    art(r,m,ms);trail();
    goldDust.visible=!view.reduce&&!!f.boost;
    if(goldDust.visible){
      for(let j=0;j<goldDust.count;j++){
        const u=(t*1.71+j*.113)%1;
        toy.position.set((j%2?1:-1)*(.49+u*(.74+.35*Math.sin(j))),.17+u*(1-u)*(1.12+j%6),-.53-3.2*u);
        toy.scale.setScalar((1-u)*(.026+.011*(j%4)));toy.updateMatrix();goldDust.setMatrixAt(j,toy.matrix);
      }
      goldDust.instanceMatrix.needsUpdate=true;
    }
    for(const [j,actor] of actors.entries()){
      const helm=(j?1-seat:seat)===r.switcher;
      const pos=rig.localToWorld(new T.Vector3(0,-.066,helm?.425:-.538));
      const at=rig.localToWorld(new T.Vector3(-.29,.84,helm?.892:-.158));
      if(actor.root.parent!==hill.set)hill.set.add(actor.root);
      actor.root.visible=true;
      actor.pose({...pos,face:yaw,epoch:'sled-'+r.id,seated:true,skates:false,
        pair:{weight:0,bow:.079+v*.009+shock*.18,twist:turn*.054,tilt:turn*.091}},
        pos.y,t,dt,{camera,showBody:true,reduce:view.reduce},low,{...at,weight:.96,greeting:true});
    }
    powder.visible=!view.reduce&&v>.25;
    if(powder.visible){
      for(let j=0;j<powder.count;j++){
        const burst=j>=77;
        const u=burst?Math.min(1,(t-impactAt)/.72):(t*1.96+j*.1319)%1;
        const h=burst?1.8:1;
        toy.position.set((j%2?1:-1)*(.41+u*(.42+.35*Math.sin(j*2.3))*h),
          .069+u*(1-u)*(1.2+.51*Math.sin(j))*h*h,burst?1-u*3:-.71-u*(.78+v*.146));
        toy.scale.setScalar((1-u)*(.031+.018*Math.cos(j))*h);toy.updateMatrix();
        powder.setMatrixAt(j,toy.matrix);
      }
      powder.instanceMatrix.needsUpdate=true;
    }
    // Follow the road tangent independently of the sleigh's steering yaw.
    const smooth=view.reduce?1:1-Math.exp(-dt*5);
    high+=((mode===1?1:0)-high)*smooth;side+=((mode===2?1:0)-side)*smooth;
    const aspect=view.camera.aspect,narrow=Math.max(0,1.31-aspect);
    const arm=5.41+2.41*narrow+2.4*high-.83*side;
    const eye=point(m-arm,offset*.73+.68+side*1.93,3.38+high*6.1+.96*narrow-.86*side);
    const aim=point(m+4.68-2.57*side,offset*.64,.56+1.21*narrow);
    camera.position.set(eye.x,eye.y,eye.z);camera.lookAt(aim.x,aim.y,aim.z);
    camera.aspect=aspect;camera.fov=56+17*narrow+(view.reduce?0:v*.47);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    hill.environment(camera,m);focus=a;
    present(landscapeView(hill.set,camera,a,arm,mode===1,view.reduce,hill.environment.lamps,a.y,t));
  }
  function sample(){
    return {metres:m,ms,lane,v,mode,hits,eye:camera.position.toArray(),yaw:focus?.a};
  }
  return {root,enter,stop,draw,sample};
}
