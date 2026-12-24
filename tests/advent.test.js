import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {finishing} from '../src/advent/surfaces.js';
import {shower} from '../src/advent/sky.js';
import {dendrite} from '../src/advent/snow.js';
import {residents,pathAt} from '../src/advent/routes.js';
import {puppyVisit} from '../src/advent/visit.js';
import {puppy} from '../src/advent/puppy.js';
import {resident} from '../src/advent/people.js';
import {wildlife,wildlifePath} from '../src/advent/wildlife.js';
import {spawn} from '../src/duet/positions.js';
import {obstacle,plots,boxDistance,roads,lineDistance} from '../src/world.js';
import {deer,deerSeat,roadside,stopID} from '../src/advent/turn.js';
import {reindeer} from '../src/advent/reindeer.js';
import {station,archive} from '../server/rooms.js';
import * as polish from '../server/polish.js';
import {key} from './winter-room.js';
import {collision} from '../src/corner/score.js';
import {iceAt} from '../src/corner/locomotion.js';
import {cap} from '../src/corner/joinery.js';
import {nightRoom} from '../scripts/try-t15.js';
import {night} from '../src/eve/score.js';
import {barriers} from '../src/visit/obstructions.js';

const {hypot,abs}=Math;
test('T15 · 点击小鸟按当前装饰的真实网格检测，保留墙体遮挡和相机余量',()=>{
  const scene=new T.Scene(),m=new T.MeshBasicMaterial(),matrix=new T.Matrix4();
  function add(w,x,z){
    const g=new T.BufferGeometry().copy(new T.BoxGeometry(w,1,.2));
    const batch=new T.InstancedMesh(g,m,1);
    batch.setMatrixAt(0,matrix.makeTranslation(x,1,z));scene.add(batch);
  }
  add(1.6,8,0);add(.21,0,0);add(1.3,0,-2);
  const b=barriers(scene);
  const eye=x=>new T.Vector3(x,1,1),bird=x=>new T.Vector3(x,1,-1);
  assert.ok(b.visible(eye(.18),bird(.18),true));
  assert.ok(!b.visible(eye(0),bird(0),true));
  assert.ok(!b.visible(eye(.18),new T.Vector3(.18,1,-3),true));
  assert.ok(b.visible(eye(0),new T.Vector3(0,1,.4),true));
  const walls=new T.Scene();
  const box=new T.InstancedMesh(new T.BoxGeometry(.21,1,.2),m,1);
  box.setMatrixAt(0,matrix.makeTranslation(0,1,0));walls.add(box);
  const wall=barriers(walls);
  assert.ok(wall.limit(eye(.18),bird(.18))<2);
  assert.ok(wall.visible(eye(.18),bird(.18),true));
  assert.ok(!wall.visible(eye(0),bird(0),true));
});

test('T15 · 相同 GLSL 才复用程序，立柱、横木参数独立，地面的灯光与积雪分开',()=>{
  const finish=finishing();
  try{
    const compile=name=>{
      const shader={uniforms:{},fragmentShader:'#include <color_fragment>\n#include <normal_fragment_maps>\n#include <opaque_fragment>'};
      finish.fit(name,shader);return shader;
    };
    const families=[['post','wood','siding'],['felt','knit','leather'],['snow','shore'],['powder','square']];
    const keys=new Set();
    for(const group of families){
      const reference=compile(group[0]);
      keys.add(finish.key(group[0]));
      for(const name of group){
        const s=compile(name);
        assert.equal(finish.key(name),finish.key(group[0]));
        assert.equal(s.fragmentShader,reference.fragmentShader);
        assert.deepEqual(Object.keys(s.uniforms),Object.keys(reference.uniforms));
      }
    }
    assert.equal(keys.size,4);assert.equal(finish.key('glass'),'');
    const column=compile('post'),beam=compile('wood');
    assert.equal(column.uniforms.grainAxis.value,1);assert.equal(beam.uniforms.grainAxis.value,0);
    assert.ok(!column.fragmentShader.includes('WOOD_AXES'));
    assert.equal(compile('snow').uniforms.snowLamps,undefined);
    assert.ok(compile('square').uniforms.snowLamps.value.isTexture);
  }finally{finish.dispose();}
});

test('T15 · 三种六枝雪晶逐顶点旋转对称，棱面有厚度与不同透光度',()=>{
  const counts=new Set();
  for(const [fern,macro] of [[true,true],[true,false],[false,false]]){
    const g=dendrite(fern,macro),{position:p,cut}=g.attributes,n=p.count/6;
    counts.add(n);assert.equal(n%3,0);assert.ok(n>360);
    assert.equal(p.count,cut.count);assert.ok(new Set(cut.array).size>=5);
    g.computeBoundingBox();assert.ok(g.boundingBox.max.z-g.boundingBox.min.z>.035);
    for(let i=0;i<p.count-n;i++){
      const x=p.getX(i),y=p.getY(i);
      assert.ok(abs(.5*x-Math.sqrt(.75)*y-p.getX(i+n))<1e-6);
      assert.ok(abs(.5*y+Math.sqrt(.75)*x-p.getY(i+n))<1e-6);
      assert.equal(p.getZ(i),p.getZ(i+n));assert.equal(cut.getX(i),cut.getX(i+n));
    }
    g.dispose();
  }
  assert.equal(counts.size,3);
});

test('T15 · 流星沿固定天球方向划过，关闭或重入不会挂住尾迹',()=>{
  const u={age:{value:-1},travel:{value:0},origin:{value:new T.Vector3()},
    sweep:{value:new T.Vector3()},along:{value:new T.Vector3()}};
  for(const aspect of [390/844,16/9]){
    const next=shower(),cam=new T.PerspectiveCamera(61,aspect);
    next(u,50,false,cam);next(u,1,true,cam);assert.equal(u.age.value,-1);
    next(u,.16,true,cam);assert.equal(u.age.value,0);
    const p=u.origin.value.clone(),v=u.along.value.clone();
    assert.ok(abs(p.dot(v))<1e-6&&p.y>.2&&v.y<0);
    cam.rotation.y+=2.5;next(u,.29,true,cam);
    assert.ok(u.age.value>0&&u.age.value<.5);
    assert.deepEqual(p,u.origin.value);assert.deepEqual(v,u.along.value);
    next(u,1.4,true,cam);assert.equal(u.age.value,-1);
    next(u,11,true,cam);assert.equal(u.age.value,0);
    next(u,0,false,cam);assert.equal(u.age.value,-1);
    next(u,.01,true,cam);assert.equal(u.age.value,-1);
  }
});

test('T15 · 驯鹿、雪橇与两席机位不占主路或玩家地块，驯鹿点头时四蹄落地',()=>{
  for(const o of roadside){
    const radius=hypot(o.w,o.d)*.5;
    for(const [w,pts] of roads)assert.ok(lineDistance([o.x,o.z],pts)-w/2-radius>.6);
    for(const [x,z,w,d] of plots)assert.ok(boxDistance(o.x,o.z,{x,z,w,d})-radius>2);
    assert.ok(!obstacle(o.x,o.z,radius,collision));
  }
  for(const a of [false,true])for(const b of [false,true]){
    const p=deerSeat(0,a),q=deerSeat(1,b);
    assert.ok(hypot(p.x-q.x,p.z-q.z)>1.58);
    for(const s of [p,q]){
      assert.ok(!obstacle(s.x,s.z,.42,collision.concat(roadside)));
      assert.ok(hypot(s.x-deer.start[0],s.z-deer.start[1])<7);
    }
  }
  const kit={coloured:{},mats:new Proxy({},{get:()=>new T.MeshBasicMaterial()})};
  const pet=reindeer(kit),v=new T.Vector3();
  pet.pose(0,0,0,0,0,0,true);
  const y0=pet.head.getWorldPosition(v).y;
  pet.pose(0,0,0,0,1,1,false);
  assert.ok(pet.head.getWorldPosition(v).y<y0-.02);
  assert.equal(pet.feet.length,4);
  for(const f of pet.feet)assert.equal(f.getWorldPosition(v).y,0);
});
test('T15 · 驯鹿地点只给新版开放，服务端校验不同入座坐标和雪橇占地',()=>{
  for(const enabled of [false,true]){
    const db=archive(':memory:');let now=54300;
    try{
      const app=station(db,()=>now,polish,enabled);
      const peer={send(m){this.last=m},close(){}};
      const send=m=>app.message(peer,m);
      send({type:'board',protocol:1,room:key(1),seat:0,secret:key(3),claim:{name:'冬雪',look:0}});
      send({type:'ready'});
      const pos=()=>peer.room.data.players[0].pose;
      send({type:'place',...deerSeat(0,false)});
      if(!enabled){assert.equal(pos().place,10);continue;}
      assert.deepEqual(pos(),deerSeat(0,false));
      send({type:'place',...deerSeat(1,false)});
      assert.equal(peer.last.type,'correct');assert.deepEqual(pos(),deerSeat(0,false));
      send({type:'place',narrow:true,...deerSeat(0,true)});
      assert.deepEqual(pos(),deerSeat(0,true));
      send({type:'place',...deerSeat(0,false)});
      const target=roadside[1],from={...pos()};
      for(let i=1;i<=10;i++){
        now+=121;
        send({type:'motion',place:stopID,x:from.x+(target.x-from.x)*i/10,z:from.z+(target.z-from.z)*i/10,face:from.face});
      }
      assert.equal(peer.last.type,'correct');assert.ok(hypot(pos().x-from.x,pos().z-from.z)>.8);
      assert.ok(!obstacle(pos().x,pos().z,.32,roadside));
    }finally{db.close();}
  }
});
test('T15 · 9 位镇民、2 只狗、松果、雪兔和 4 只鸟，路线避开障碍及可用地块',()=>{
  assert.equal(residents.filter(r=>!r.dog).length,9);
  assert.equal(residents.filter(r=>r.dog).length,2);
  assert.equal(new Set([...residents,...wildlife,deer].map(r=>r.role)).size,17);
  assert.equal(wildlife.filter(r=>r.role==='hare').length,1);
  for(const r of residents){
    for(let i=0;i<=512;i++){
      const t=i*r.duration/512,{x,z,yaw,distance,walk}=pathAt(r,t);
      assert.ok([x,z,yaw,distance,walk].every(Number.isFinite));
      assert.ok(!obstacle(x,z,.38,collision),r.role);
      for(const [u,v,w,d] of plots)assert.ok(boxDistance(x,z,{x:u,z:v,w,d})>1,r.role);
      if(r.circle)assert.ok(iceAt(x,z)>.999);
      const end=pathAt(r,t+r.duration);
      assert.ok(hypot(end.x-x,end.z-z)<1e-6);
    }
  }
  for(const r of wildlife){
    const heights=new Set();
    for(let i=0;i<400;i++)heights.add(wildlifePath(r,i*.071,false).lift);
    assert.ok(heights.size>20,r.role);
  }
});

test('T15 · 四只红胸鸟落脚在积雪网格上，往返途中避开靠背、座面和扶手',()=>{
  const material=new T.MeshBasicMaterial({side:T.DoubleSide});
  const perches={
    'robin-station':[23.55,1.186,120.88,2.519,.174,.211],
    'robin-bakery':[-5.7,1.228,104.697,2.661,.153,.221],
    'robin-plaza':[9,1.228,15.697,2.661,.153,.221],
    'robin-lake':[55.6,1.228,-28.803,2.661,.153,.221]
  };
  const snow=new T.Mesh(cap,material);
  for(const [role,[cx,cy,cz,w,h,d]] of Object.entries(perches)){
    const r=wildlife.find(v=>v.role===role);
    snow.position.set(cx,cy,cz);snow.scale.set(w,h,d);snow.updateMatrixWorld(true);
    const rest=wildlifePath(r,0,true),feet=.058+rest.lift;
    for(const dx of [-.047,0,.047])for(const dz of [-.032,0,.032]){
      const ray=new T.Raycaster(new T.Vector3(rest.x+dx,2,rest.z+dz),new T.Vector3(0,-1,0));
      const hit=ray.intersectObject(snow)[0];
      assert.ok(hit,role+' misses the cap');
      const offset=feet-hit.point.y;
      assert.ok(offset>=-.019&&offset<.013,role+' height error '+offset);
    }
    const station=role==='robin-station',seatZ=cz+(station?.19:.303),overRail=station?.81:.77;
    let peak=0,landed=false;
    for(let i=0;i<=2400;i++){
      const p=wildlifePath(r,i/120),y=.058+p.lift;
      peak=Math.max(y,peak);
      if(y<.059)landed=true;
      if(Math.abs(p.z-cz)<.167)assert.ok(y>=feet-.001,role+' backrest');
      if(Math.abs(p.z-seatZ)<.416&&Math.abs(p.x-cx)<1.34){
        assert.ok(y>=.662,role+' seat');
        if(Math.abs(Math.abs(p.x-cx)-.93)<.174)assert.ok(y>overRail,role+' arm');
      }
    }
    assert.ok(peak>1.49&&landed,role);
  }
  material.dispose();
});

test('T15 · 11 个骨架走路、看向玩家和打招呼时足端不沉到地面下',()=>{
  const kit={coloured:{},mats:new Proxy({},{get:()=>new T.MeshBasicMaterial()})};
  for(const r of residents){
    const toy=r.dog?puppy(kit,r.role==='spaniel'):resident(kit,r.role);
    assert.equal(toy.feet.length,r.dog?4:2);assert.ok(toy.rig.summary().bones>=19);
    const min=r.dog?.035:r.circle?.105:.071;
    for(let i=0;i<200;i++){
      const t=i/20;
      toy.pose(t,t,1,Math.sin(t),.5,.5,false);
      for(const {leg} of toy.feet){
        assert.ok(leg.error<.001,r.role);assert.ok(leg.end.y>min-.001,r.role);
      }
    }
  }
});

test('T15 · 两席、两种画幅、两只狗和 17 种出发相位共 136 次往返',()=>{
  for(const r of residents.filter(q=>q.dog)){
    const place=r.role==='corgi'?10:5;
    for(const seat of [0,1])for(const narrow of [true,false]){
      const p=spawn(seat,place,narrow,true),other=spawn(1-seat,place,narrow,true);
      for(let i=0;i<17;i++){
        const t=1000+r.duration*i/17;
        let last=pathAt(r,t),rest=0,home=false;
        const visit=puppyVisit(r,last,p,p.face,other,t,true);
        assert.ok(visit&&visit.duration<9);
        for(let j=0;j<=650;j++){
          const u=t+.06*j,walk=visit.point(u,p,false,true);
          const a=walk||pathAt(r,u);
          if(!walk)home=true;
          if(a.rest){
            rest++;assert.ok(abs(a.yaw+p.face)<.001);
            assert.ok(abs(hypot(a.x-p.x,a.z-p.z)-1.483)<.001);
          }
          assert.ok(!obstacle(a.x,a.z,.285,collision));
          assert.ok(hypot(a.x-last.x,a.z-last.z)<.105,r.role);
          last=a;
        }
        assert.ok(home&&rest>=295);
      }
    }
  }
});

test('T15 · 减少动态时找狗直接停在手边，退出后放开镜头',()=>{
  for(const r of residents.filter(r=>r.dog)){
    const p=spawn(0,r.role==='corgi'?10:5,false,true);
    const visit=puppyVisit(r,pathAt(r,42),p,p.face,null,42,true);
    const at=visit.point(42,p,true,true);
    assert.equal(at.walk,0);assert.equal(at.rest,true);
    assert.equal(visit.point(42,p,true,false),null);
    assert.equal(visit.renew(58,p,p.face),true);
    assert.equal(visit.point(72,p,false,true).rest,true);
    assert.equal(visit.renew(72,{...p,x:p.x+2},p.face),false);
  }
});

test('T15 · 临时票独立构造两席，均在广场夜景，未写入镇民及天气',()=>{
  const {data,seats}=nightRoom();
  assert.equal(data.eve.step,night);assert.equal(seats.length,2);
  assert.deepEqual(data.players.map(p=>p.pose.place),[5,5]);
  for(const key of ['weather','residents','puppy'])assert.equal(key in data,false);
  data.players[0].name='试改';assert.equal(nightRoom().data.players[0].name,'小满');
});
