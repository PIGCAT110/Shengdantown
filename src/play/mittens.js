import * as T from 'three';
import {handPoint} from './gesture.js';
import {shape} from '../corner/craft.js';

const smooth=T.MathUtils.smoothstep;
const {sin,cos,hypot}=Math;
export function motion(h,t,reduce=false){
  if(!h||t<h.start||t>=h.end)return;
  const u=t-h.start,d=h.end-h.start;
  const wave=h.op==='hello',talk=h.op==='talk',ball=!wave&&!talk;
  const weight=smooth(u,0,.22)*(1-smooth(u,d-.34,d));
  const small=reduce?.36:1;
  const lift=smooth(u,.06,.38),send=smooth(u,.35,.562),drop=smooth(u,.552,.79);
  const side=ball?.226+.137*small*(1-send):wave?.37+small*.106*sin(u*14):.274;
  const up=ball?.68+.504*lift-.242*drop:wave?1.239+.034*small*sin(u*14):.912+.055*small*cos(u*6);
  const reach=ball?.197+.261*send-.085*drop:wave?.218:.359+.079*small*sin(u*6);
  const position=handPoint(h.actor,side,up,reach);
  const radius=(h.op==='fetch'?.111:h.op==='build'?.10:.086)*smooth(u,.036,.185);
  return {u,op:h.op,position,weight,radius:ball&&u<.55?radius:0,send,lift,drop,
    grip:{...position,y:position.y-(ball?.098:0),greeting:true,arm:1,weight}};
}

export function mittenPlay(scene,kit,view,town){
  const hands=[null,null];
  const balls=[0,1].map(()=>{
    const ball=new T.Mesh(shape.sphere,kit.mats.snow);
    ball.visible=false;ball.name='旅客手里的雪团';scene.add(ball);
    return ball;
  });
  const scratch=new T.Vector3();
  return {
    before(t,a,b,enabled){
      for(const [i,p] of [a,b].entries()){
        const seat=i?1-town.seat:town.seat;
        const h=enabled&&town.events.play?.hands[seat].find(v=>v.start<=t&&v.end>t);
        hands[i]=h&&hypot(p.x-h.actor.x,p.z-h.actor.z)<.82?motion(h,t,view.reduce):null;
        balls[i].visible=false;
      }
    },
    grip(i){return i||view.mode!=='first'?hands[i]?.grip:null;},
    after(gloves,friend){
      for(let i=0;i<2;i++){
        const g=hands[i],orb=balls[i];
        if(!g||i&&!friend.root.visible)continue;
        const {position,weight,u,radius,send,lift,drop}=g;
        const first=i===0&&view.mode==='first'&&view.showGloves;
        orb.visible=radius>.001;
        orb.scale.setScalar(radius);
        orb.position.set(position.x,position.y,position.z);
        if(!first)continue;
        const camera=view.camera,mitten=gloves.right;
        const a=Math.min(1.5,camera.aspect),f=Math.tan(camera.fov*Math.PI/360),amp=view.reduce?.33:1;
        const wave=g.op==='hello',talk=g.op==='talk';
        const z=.68+.135*send;
        const x=(wave?.56+.1*amp*sin(u*14):talk?.48:.57-.224*send)*a*f*z;
        const y=(wave?-.19:talk?-.55+.08*amp*sin(u*6):-.636+.227*lift+.143*send-.368*drop)*f*z;
        mitten.position.lerp(scratch.set(x,y,-z),weight);
        mitten.rotation.z+=weight*(wave?-.56+.21*amp*sin(u*14):-.36+.42*send);
        mitten.rotation.x-=weight*(.31-.34*send);
        if(orb.visible){
          const r=Math.min(radius,.086*Math.min(1,a*1.34));
          const fade=smooth(u,.495,.55);
          orb.scale.setScalar(r+(radius-r)*fade);
          scratch.copy(mitten.position);scratch.y+=r*.93;scratch.x-=r*.34;scratch.z-=.031;
          camera.localToWorld(scratch);
          orb.position.lerp(scratch,1-fade);
        }
      }
    }
  };
}
