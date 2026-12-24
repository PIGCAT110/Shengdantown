import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {traveller} from '../src/corner/friends.js';
import {surface,thigh,shin} from '../src/corner/locomotion.js';
import {formation,standing,posesAt,contact,releaseSpan,throwOrigin,aim} from '../src/pair/path.js';
import {pairPose} from '../src/pair/pose.js';

// Pose the actual two costumed rigs. The unlit materials only stand in for
// textures of props such as the ski poles, which stay hidden in these scenes.
const scene=new T.Scene(),view={reduce:false,showBody:true,camera:new T.PerspectiveCamera()};
const kit={coloured:{},radial:new T.Texture(),mats:new Proxy({},{get:()=>new T.MeshBasicMaterial()})};
const actors=[0,1].map(i=>traveller(scene,kit,i,false,true));
const v=q=>new T.Vector3(q.x,q.y,q.z);
const pos=(i,name)=>actors[i].root.getObjectByName(name).getWorldPosition(new T.Vector3());
const delta=(a,b)=>new T.Vector3(...a).distanceTo(new T.Vector3(...b));
const close=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<=e,`${a} / ${b}`);
const wrist=(i,hand)=>pos(i,hand.arm?'R.Wrist':'L.Wrist');
const handGap=pair=>wrist(0,pair[0].hand).distanceTo(wrist(1,pair[1].hand));
const lowest=i=>Math.min(...actors[i].report().legs.flatMap(l=>l.ground.map(p=>p[1])))-surface(0,14);
let epoch=0;
function meeting(kind,lead,side){
  epoch++;
  const meet=formation(kind,lead,side,{x:0,z:14},.48,[{},{}]);
  const ready=standing(kind,lead,meet),release=kind==='five'?1.16:2.42;
  return {kind,lead,side,ready,from:ready,approach:-.5,start:0,meet,poses:meet,landing:ready,
    release,end:release+releaseSpan(kind)};
}
function frame(state,t){
  const players=posesAt(state,t);
  const records=pairPose(state,t,players);
  records.forEach(({pose,hand},i)=>{
    const a=actors[i];
    a.pose({...pose,epoch},surface(pose.x,pose.z),t,1/60,view,false,hand);
    const r=a.report();
    for(const l of r.legs){
      close(delta(l.a,l.joint),thigh);close(delta(l.end,l.joint),shin);
      assert.ok(l.error<.001);
    }
    r.arms.forEach((l,j)=>{
      close(delta(l.a,l.joint),.232);close(delta(l.end,l.joint),.252);
      if(hand?.targets[j]?.weight>.999)assert.ok(l.error<.005,`${state.kind} @ ${t}: ${l.error}`);
    });
  });
  return records;
}
function walk(state,check){
  const {kind,lead,side}=state;
  const c={x:0,z:14},speed=kind==='carry'?1.185:1.72;
  state.release=state.end=null;
  let yaw=.48;
  for(let n=0;n<=285;n++){
    if(n>60){
      yaw+=n<=142?.033:n<=221?-.029:0;
      c.x+=Math.sin(yaw)*speed/60;c.z-=Math.cos(yaw)*speed/60;
      state.poses=formation(kind,lead,side,c,yaw,[{},{}]);
    }
    const q=frame(state,n/60);
    if(n>=60)check(q);
  }
}

test('T18 · 两席分别带路、左右换边并转弯，全程两只内侧手套相接',()=>{
  for(const lead of [0,1])for(const side of [-1,1]){
    walk(meeting('hold',lead,side),q=>{
      assert.equal(q[lead].hand.arm,side>0?1:0);
      close(handGap(q),.142);
      for(let i=0;i<2;i++)close(wrist(i,q[i].hand).distanceTo(v(q[i].hand)),0);
    });
  }
});

test('T18 · 正面拥抱的四只手分层环绕，击掌时抬脚，接触后两席平稳放开',()=>{
  for(const kind of ['hug','five'])for(const lead of [0,1]){
    const state=meeting(kind,lead,1);
    let prev;
    for(let n=0;n<=Math.ceil(state.end*60);n++){
      const t=n/60,q=frame(state,t);
      const wrists=[0,1].flatMap(i=>[pos(i,'L.Wrist'),pos(i,'R.Wrist')]);
      if(prev)wrists.forEach((w,j)=>assert.ok(w.distanceTo(prev[j])<.079));
      prev=wrists;
      if(t>=state.end){assert.ok(q.every(p=>p.hand===null));continue;}
      if(t<contact[kind]||t>=state.release)continue;
      if(kind==='hug'){
        const heads=pos(0,'Skull').distanceTo(pos(1,'Skull'));
        assert.ok(heads>.5&&heads<.59);
        assert.ok(q.every(({pose})=>pose.expression==='soft'));
        assert.ok(Math.min(wrists[0].y,wrists[1].y)>Math.max(wrists[2].y,wrists[3].y)+.18);
      }else if(t<.766){
        close(handGap(q),.116);
        assert.ok(pos(0,'R.Ankle').y-pos(0,'L.Ankle').y>.14);
      }
    }
  }
});

test('T18 · 互换背负者，转弯时双膝有托、两手搭肩，骑者鞋底离地',()=>{
  for(const lead of [0,1])walk(meeting('carry',lead,1),q=>{
    const rider=1-lead;
    assert.ok(q[rider].pose.pair.rider&&q[rider].pose.pair.lift>.27);
    assert.ok(lowest(rider)>.32);
    for(const tag of ['L.','R.']){
      assert.ok(pos(lead,tag+'Wrist').distanceTo(pos(rider,tag+'Knee'))<.18);
      assert.ok(pos(rider,tag+'Wrist').distanceTo(pos(lead,tag+'Shoulder'))<.17);
    }
  });
});

test('T18 · 双人雪仗手套和出手点连续，命中与擦身而过的表情有区别',()=>{
  const state=meeting('snow',0,1);
  state.shots=state.meet.map((actor,seat)=>{
    const shot={seat,actor,start:0,release:.55,from:throwOrigin(actor)};
    aim(shot,state.meet[1-seat]);
    shot.hit=!seat;shot.impact=shot.hit?shot.at:shot.land;
    return shot;
  });
  const before=frame(state,.549),release=frame(state,.55);
  for(const [i,shot] of state.shots.entries()){
    close(v(before[i].ball).distanceTo(v(shot.from)),0,.001);
    close(wrist(i,release[i].hand).distanceTo(v(shot.from)),Math.hypot(.095,.085));
  }
  const at=state.shots[0].impact+.16,hit=frame(state,at);
  assert.equal(hit[1].pose.expression,'blink');
  assert.notEqual(hit[0].pose.expression,'blink');
  assert.deepEqual(pairPose(structuredClone(state),at,posesAt(state,at)),hit);
});
