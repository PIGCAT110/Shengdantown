import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {scale,roads,routes,stops,plots,fixtures,boxes,discs,buildings,obstacle,boxDistance,
  distance,move,ground,begin,advance,bridgeX,railPoint,lengthOf} from '../src/world.js';

const svg=fs.readFileSync(new URL('../docs/assets/town-plan.svg',import.meta.url),'utf8');
const points=id=>svg.match(new RegExp('<polyline id="'+id+'" points="([^"]+)'))[1].split(' ')
  .map(p=>p.split(',').map(v=>(Number(v)-540)/3));
const near=(a,b,delta=.0001)=>assert(Math.abs(a-b)<delta,a+' vs '+b);
test('灰盒与米制原图共用坐标，入口计时在广场南缘截断',()=>{
  assert.deepEqual(routes[1].points,points('walk'));
  const path=points('entry');
  path[path.length-1]=[0,scale.plaza/2];
  assert.deepEqual(routes[0].points,path);
  assert.deepEqual(plots.map(p=>p.slice(2)),[[47,48],[40,38],[39,34]]);
  assert.equal(buildings.length+1,30);
  assert.deepEqual(scale.lake,[60,-48,50,35]);
  assert.equal(scale.tree,18);
  assert.equal(scale.door,2.25);
  assert.equal(scale.height,1.55);
  const [entry,walk,lake,forest,rail]=routes;
  near(entry.length,96.61705);near(walk.length,678.35899);
  near(lake.length,70.22316);near(forest.length,123.95758);
  assert(forest.length>lengthOf(forest.points));
  near(rail.length,2*Math.PI*132,.006);
  assert.equal(rail.points.length,513);
  for(const [x,z] of rail.points)near(Math.hypot(x,z),132);
});
for(const r of routes){
  test(r.name+' 在三种时间步长下都沿折线抵达，无阻挡或漏点',()=>{
    for(const dt of [1/60,1/21,.25]){
      const s=begin(r);
      for(let i=0;i<Math.ceil(r.length/r.speed/dt)+1&&!s.done&&!s.hit;i++)advance(s,r,dt);
      assert.equal(s.hit,null);assert(s.done);
      near(s.metres,r.length);near(s.seconds,r.length/r.speed);
      assert.deepEqual(s.splits.map(p=>p.slice(0,2)),r.points.slice(1));
      if(r.id==='loop')assert(s.seconds>=240&&s.seconds<=360);
    }
  });
}
function checkClearance(points,excludePlaza=false){
  let min=Infinity;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i];
    const count=Math.ceil(distance(points[i-1],points[i])/.05);
    for(let j=0;j<=count;j++){
      const px=x+(u-x)*j/count,pz=z+(v-z)*j/count;
      if(excludePlaza&&Math.hypot(px,pz)<23)continue;
      for(const b of boxes)min=Math.min(min,boxDistance(px,pz,b));
      for(const b of discs)if(Math.abs(px-b.x)<b.r+min)min=Math.min(min,Math.hypot(px-b.x,pz-b.z)-b.r);
      assert.equal(obstacle(px,pz),null,'阻挡 '+px+','+pz);
    }
  }
  // The greatest distance to a sample is 0.025 m. Include it as a margin.
  assert(min>=1.225,'中线单侧余量不足 '+min);
  return min;
}
test('四条步测中线及广场外道路距静态占地边界单侧至少 1.2 m',t=>{
  for(const route of routes.slice(0,4))t.diagnostic(route.name+' '+checkClearance(route.points).toFixed(4)+' m');
  for(const [,line] of roads)checkClearance(line,true);
  for(const [name,x,z] of stops)assert.equal(obstacle(x,z),null,name);
});
test('站口、树根、样板、建筑和铁轨限制，北桥上行和回程',()=>{
  const p={x:0,z:116};
  assert.equal(move(p,0,40),'rail');assert(p.z<129);
  assert.equal(move({x:0,z:23},0,-25),'figure');
  assert.equal(move({x:0,z:4},0,-6),'spruce');
  assert.equal(move({x:-4,z:110.8},-10,0),'unit');
  assert.equal(move({x:0,z:98},19,0),'house');
  assert.equal(obstacle(bridgeX(-131),-131),null);
  assert(obstacle(bridgeX(-131)+2.4,-131));
  near(ground(0,-144),5.6);
  const bridge=routes.find(r=>r.id==='forest').points.toReversed();
  const walker={x:0,z:-144};
  for(const [x,z] of bridge.slice(1))assert.equal(move(walker,x-walker.x,z-walker.z),null);
  near(walker.z,-23);
  for(let i=0;i<360;i++){
    const [x,z]=railPoint(i*Math.PI/180);
    if(z<-129&&Math.abs(x-bridgeX(z))<2)continue;
    assert.equal(obstacle(x,z),'rail');
  }
});
test('入口沿树冠外环绕灯后，可分别到达湖岸与北坡',()=>{
  assert.equal(move({x:0,z:23},-10,-8),'lamp');
  for(const route of [routes[2],routes[3]]){
    const p={x:0,z:23};
    for(const [x,z] of [[0,14],[-10,11],[-11,0],[-10,-11],[0,-14],...route.points])
      assert.equal(move(p,x-p.x,z-p.z),null);
  }
  assert(fixtures.some(f=>f.kind==='unit'));
});
