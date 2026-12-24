import * as T from 'three';
import {castBell} from '../corner/belfry.js';
import {group,workshop,pi,tau} from '../corner/craft.js';
import {ledge} from '../corner/lookout.js';
import {knot,smooth,yaw} from './score.js';

function bell(parent,kit,i){
  const {x,z}=knot(i);
  const frame=group(parent,x,ledge,z,-yaw);
  const beam=workshop(frame,kit);
  beam.box('wood',0x87401c,0,3.71,0,.26,.32,2.1,0,yaw);
  beam.finish();
  const hinge=group(frame,0,3.63,0),shell=group(hinge,0,-3.63,0);
  const bell=workshop(shell,kit,true,true);
  castBell(bell,0,0,0,false);bell.finish();
  const cable=group(frame),cord=workshop(cable,kit);
  // Braided cord runs from the clapper to a sliding ferrule.
  for(let j=0;j<3;j++){
    const path=Array.from({length:141},(_,k)=>{
      const a=tau*(j/3+k*10/140);
      return new T.Vector3(.017*Math.cos(a),k/140,.017*Math.sin(a));
    });
    cord.put(new T.TubeGeometry(new T.CatmullRomCurve3(path),140,.016,7),'felt',
      [0xffd699,0xd19358,0xe6b56c][j],0,0,0,1,1,1);
  }
  cord.finish();
  const end=group(frame),k=workshop(end,kit);
  k.put('ring','knit',i?0x397645:0xc83224,0,-.094,0,.095,.126,.23);
  k.put('pole','copper',0xe29632,0,.102,0,.048,.112,.048);
  for(const h of [.055,.151])k.put('ring','copper',0xffce66,0,h,0,.051,.051,.14,pi/2);
  k.finish();
  const glow=new T.Sprite(new T.SpriteMaterial({color:0x67ffb9,depthWrite:false,map:kit.radial,
    transparent:true,blending:T.AdditiveBlending}));
  end.add(glow);glow.position.set(0,.114,.05);
  const collar=new T.Mesh(new T.TorusGeometry(.05,.013,10,28),new T.MeshBasicMaterial());
  collar.position.y=.102;collar.rotation.x=pi/2;end.add(collar);
  const hand={x,y:0,z,arm:i,weight:0};
  let u=0;
  return {hand,update(dt,down,time,reduce){
    u=reduce?+down:T.MathUtils.clamp(u+(down?1:-1)*dt/.69,0,1);
    hand.weight=smooth(u,0,.47);
    const pull=smooth(u,.47,1);
    const swing=Math.max(0,time);
    hinge.rotation.z=reduce?0:(i?1:-1)*(.086*pull-.166*Math.sin(swing*7.15)*Math.exp(-2.8*swing));
    end.position.y=1.265-.308*pull;
    hand.y=ledge+end.position.y;
    cable.position.y=end.position.y+.155;cable.scale.y=2.695-cable.position.y;
    cable.rotation.z=.52*hinge.rotation.z;
    glow.material.opacity=.88*pull;glow.scale.setScalar(.69+.18*pull);
    collar.material.color.setRGB(1-.84*pull,.46+2.84*pull,.08+1.1*pull);
  }};
}

export function rigging(game,seat){
  const root=group(game.scene),pair=[0,1].map(i=>bell(root,game.kit,i));
  const local=k=>k?1-seat:seat,point=new T.Vector3();
  root.visible=false;
  return {
    tick(dt,e,t,deck){
      root.visible=!!deck;
      for(const [i,o] of pair.entries())o.update(dt,deck&&e.held[i],t,game.view.reduce);
    },
    hand(k){
      const h=pair[local(k)].hand;
      return root.visible&&h.weight?h:null;
    },
    gaps(){
      return game.actors.map((a,k)=>{
        const grip=this.hand(k);
        if(!grip||grip.weight<1||!a.root.visible)return null;
        a.palms[grip.arm].getWorldPosition(point);
        return Math.hypot(grip.x-point.x,grip.y-point.y,grip.z-point.z);
      });
    }
  };
}
