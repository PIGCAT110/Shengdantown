import * as T from 'three';
import {surface} from '../corner/locomotion.js';
import {ballAt,contact} from './path.js';
const {sin,cos,PI}=Math;
const clamp=x=>Math.min(1,Math.max(0,x));

export function pairEffects(game){
  const {scene,view,sound}=game;
  const ink=new T.MeshBasicMaterial({color:0xfff9dd});
  const flake=new T.MeshStandardMaterial({color:0xe8f8ff,roughness:.84,emissive:0x475878,emissiveIntensity:.55});
  const sphere=new T.SphereGeometry(1,16,12);
  const group=new T.Group();scene.add(group);group.visible=false;
  const balls=Array.from({length:4},()=>{
    const ball=new T.Mesh(sphere,flake);group.add(ball);return ball;
  });
  const burst=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),ink,4*22);
  burst.frustumCulled=false;group.add(burst);
  const q=new T.Object3D();
  const diamond=new T.Shape();
  for(let i=0;i<=8;i++){
    const a=i*PI/4,r=i%2?.26:1;
    diamond[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r);
  }
  const shimmer=new T.InstancedMesh(new T.ShapeGeometry(diamond),new T.MeshBasicMaterial({color:0xffdb85,side:T.DoubleSide}),12);
  shimmer.frustumCulled=false;group.add(shimmer);
  const put=(mesh,x,y,z,r,sy=r)=>{
    if(r<.001)return;
    q.position.set(x,y,z);q.scale.set(r,sy,r);q.updateMatrix();
    mesh.setMatrixAt(mesh.count++,q.matrix);
  };
  let ticket,played=new Set(),last,lastStep=0;
  function clear(){
    ticket=null;group.visible=false;played.clear();lastStep=0;
  }
  function update(s,t,records){
    group.visible=true;
    if(ticket!==s.ticket){clear();ticket=s.ticket;group.visible=true;last=t-.01;}
    const quiet=document.hidden||t-last>.32;
    function cue(at,id,kind){
      if(at==null||t<at||played.has(id))return;
      played.add(id);
      if(!quiet&&t-at<.18)sound.pair(kind);
    }
    balls.forEach(b=>b.visible=false);
    burst.count=shimmer.count=0;
    const tap=s.start+contact[s.kind];
    if(s.kind!=='snow'&&(s.release==null||s.release>=tap)){
      cue(tap,'touch',s.kind);
      if(s.kind==='carry'&&s.end!=null)cue(s.end-.14,'down','down');
      const age=t-tap;
      if(age>=0&&age<.62&&!view.reduce){
        const a=records[0],b=records[1];
        const hand=s.kind==='five'||s.kind==='hold';
        const h=hand&&a.hand?a.hand:a.pose,k=hand&&b.hand?b.hand:b.pose;
        const x=(h.x+k.x)/2,z=(h.z+k.z)/2;
        const y=hand?(h.y+k.y)/2:surface(x,z)+(s.kind==='hug'?1.65:2.29);
        q.quaternion.copy(view.camera.quaternion);
        const u=age/.62,rad=(.14+.28*u)*(hand?1:1.23);
        for(let i=0;i<7;i++){
          const a=i*2.399,r=.042*sin(PI*u)**.68*(.71+.28*cos(i*1.3)),side=cos(a)*rad;
          put(shimmer,x+cos(view.yaw)*side,y+sin(a)*rad*.75+u*.14,z+sin(view.yaw)*side,r,r*1.48);
        }
      }
      const pace=Math.floor((s.meters?.[s.lead]||0)/(s.kind==='carry'?.44:.48));
      if(pace>lastStep&&!quiet)sound.pair(s.kind==='carry'?'boot':'step');
      lastStep=pace;
    }
    q.rotation.set(0,0,0);
    for(const [i,shot] of (s.shots||[]).entries()){
      if(t<shot.start||shot.reason==='stop')continue;
      const key=shot.seat+'/'+shot.start;
      cue(shot.start,key+'p','pack');cue(shot.release,key+'f','fly');
      cue(shot.impact,key+'h',shot.hit?'hit':'down');
      const age=shot.impact==null?-1:t-shot.impact;
      const pos=t<shot.release?records[shot.seat].ball:ballAt(shot,t);
      if(!pos)continue;
      if(age<0){
        const ball=balls[i];ball.visible=true;ball.position.copy(pos);
        ball.scale.setScalar(.104*clamp((t-shot.start)/.153));
        if(!view.reduce&&t>=shot.release){
          for(let j=1;j<=7;j++){
            const at=t-j*.018;if(at<shot.release)break;
            const x=ballAt(shot,at);
            put(burst,x.x,x.y+.028*sin(j*42),x.z+.019*cos(j),.032-j*.003);
          }
        }
      }else if(age<.56){
        const f=view.reduce?.5:1;
        for(let j=0;j<18;j++){
          const a=j*2.4,r=f*age*(.48+j*.067);
          const x=pos.x+r*sin(a),z=pos.z+r*cos(a);
          const y=pos.y+age*f*(1.16+sin(1+j*8.13)*1.05-4.905*age);
          if(y>=surface(x,z))put(burst,x,y,z,(.043+.014*sin(a))*(1-age/.56));
        }
      }
    }
    for(const mesh of [burst,shimmer]){
      mesh.visible=mesh.count>0;
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=true;
    }
    last=t;
  }
  return {update,clear};
}
