import {test} from 'node:test';
import assert from 'node:assert/strict';
import {places,collision,bells,stand,route,grasp,swing,knot,keys,pitch,Rehearsal,contactS} from '../src/corner/score.js';
import {obstacle,routes,move} from '../src/world.js';
import {spots,solids,cabin} from '../src/visit/layout.js';

test('站前脚点、视角与入口不变，原有与新增取景和同伴都落在可走区',()=>{
  assert.equal(places.length,20);
  for(const key of ['x','z','yaw','tilt'])assert.equal(places[0][key],spots[0][key]);
  for(const p of places){
    assert.equal(obstacle(p.x,p.z,.32,collision),null,p.name);
    assert.equal(obstacle(...p.friend,.32,collision),null,p.name);
  }
  const p={...places[0]};
  for(const [x,z] of routes[0].points.slice(1))assert.equal(move(p,x-p.x,z-p.z,false,collision),null);
  assert.equal(obstacle(-7.08,102.25,.32,collision),'snowman');
  assert.equal(obstacle(-7.08,102.25,.32,solids),null);
});
test('室内南门通向工作台，溪桥护栏保留中轴通行，广场不穿过雪人',()=>{
  const kitchen=places[15],door={x:cabin.x,z:87};
  const walk=(p,x,z)=>assert.equal(move(p,x-p.x,z-p.z,false,collision),null);
  walk(door,cabin.x,85);walk(door,kitchen.x,85);walk(door,kitchen.x,kitchen.z);
  assert.equal(obstacle(cabin.x+.47,cabin.z,.32,collision),'worktop');
  walk(door,kitchen.x,85);walk(door,cabin.x,85);walk(door,cabin.x,87);
  const bridge={x:77,z:79};
  for(let i=1;i<=80;i++)walk(bridge,77+9*i/80,79+14*i/80);
  assert.equal(obstacle(0,8,.32,collision),'square-snowman');
});
test('两处铃架均可走近，脚点不跳跃、接触只触发一次',()=>{
  assert.deepEqual(keys,['C','D','E','G']);assert.equal(new Set(pitch).size,4);
  for(const start of [places[0],places[1],places[10]])for(let i=0;i<4;i++)for(const dt of [1/144,1/60,1/21,.1,.42]){
    const s=new Rehearsal(),p={...start},out=[];
    assert(s.start(p,i));assert(!s.start(p,(i+1)%4));
    for(let t=0;s.active&&t<10;t+=dt){
      const {x,z}=p;
      s.update(p,dt,n=>{out.push(n);assert.equal(s.elapsed,contactS);assert.equal(grasp(s.elapsed),1);});
      assert(Math.hypot(p.x-x,p.z-z)<=dt*2.5+1e-8);
      assert.equal(obstacle(p.x,p.z,.32,collision),null);
    }
    const q=stand(i,start===places[10]);
    assert(Math.hypot(q.x-p.x,q.z-p.z)<1e-6);assert(!s.active);assert.deepEqual(out,[i]);
  }
});
test('背面阻隔，按下后取消和命中后中断，重复相同的铃仍可单独再奏',()=>{
  for(const p of [{x:6.25,z:107.3},places[2],places[5]])assert.equal(route(p,0),null);
  const p={...stand(1)},s=new Rehearsal(),out=[];
  for(const time of [.2,.41,1,1]){
    s.start(p,1);s.update(p,time,n=>out.push(n));s.cancel();s.update(p,2,n=>out.push(n));
  }
  assert.deepEqual(out,[1,1,1]);assert.equal(s.strikes,3);
});
test('摆轴到绳结恒为 0.8 m，接触段在两节手臂可达半径内',()=>{
  for(const reduced of [false,true])for(const [i,b] of bells.entries())for(let ms=0;ms<1700;ms++){
    const t=ms/1000,angle=-swing(t,reduced),q=knot(i,angle);
    assert(Math.abs(Math.hypot(q.y-b.y,q.z-b.z)-.8)<1e-8);
    if(grasp(t+contactS)===1)assert(Math.hypot(q.y-.058-.889,q.z-stand(i).z+.036+.082)<.5);
  }
  assert(Math.abs(swing(.11,true))<Math.abs(swing(.11,false)));
});
