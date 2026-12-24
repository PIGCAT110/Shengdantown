import test from 'node:test';
import assert from 'node:assert/strict';
import {soloRound,soloResult} from '../src/fair/solo.js';
import {melody,brew,recipe,jumpPlan,refrain} from '../src/fair/challenge.js';
import {linkPath} from '../src/fair/rules.js';

for(const seat of [0,1]){
  test('T42 单人 '+seat+' 领鼓接铃、变速十二音，错音可重试，同拍不重复记分',()=>{
    let t=0;
    const s=soloRound('stage',seat,true,3,t);
    function play(value){return s.act('beat',{value,phrase:s.state.finale},t);}
    for(const [a,b] of [[0,2],[1,3]]){
      play(a);assert.match(play(a),/不同/);play(b);
      const at=t;
      for(const n of [a,b]){
        const beat=melody(s.state,0);
        assert.equal(beat.who,seat);assert.equal(beat.note,n);
        t=at+(n+.5)*beat.duration;
        play((n+1)%4);play(n);
      }
    }
    const notes=refrain(s.state);assert.equal(notes.length,12);
    for(const [j,[i,n]] of notes.entries()){
      assert.equal(i,seat);
      const beat=melody(s.state,s.elapsed(t));assert.equal(beat.duration,[820,720,630][Math.floor(j/4)]);
      t+=beat.duration*.5;
      play(n);assert.equal(s.state.finale,j+1);
      if(j<11)assert.match(play(notes[j+1][1]),/下一拍/);
      t+=beat.duration*.5;
    }
    assert.ok(s.state.done);assert.equal(s.state.misses,4);
    assert.equal(s.state.precise,16);assert.ok(soloResult(s.state).ok);
  });
  test('T42 单人 '+seat+' 独自调齐三杯，异形糖、摆动失误与双层留杯',()=>{
    const s=soloRound('cocoa',seat,true,5,0);let t=0;
    const act=(op,value)=>s.act(op,{value},t);
    act('rotate');
    for(let i=0;i<3;i++){
      const r=s.state,k=r.order[i];
      act('cup',k);s.act('pour',{held:33},t);assert.equal(s.state.level,null);
      s.act('pour',{held:brew(r,0).target*(1970-190*i)},t);
      for(const v of recipe(r)){
        if(i)assert.notEqual(v,k);
        act('sweet',(v+1)%3);assert.equal(s.state.sugar,null);
        act('sweet',v);act('drop');assert.equal(s.state.sugar,v);
        t+=(530-60*i)*Math.PI/2;act('drop');
      }
      assert.deepEqual(s.state.toppings[i],recipe(r));assert.equal(s.state.count,i+1);
    }
    assert.ok(s.state.done);assert.equal(s.state.precise,7);assert.equal(s.state.cups.length,3);
  });
}
test('T42 货架随机订单始终可达，连续交单、下移与超时；悠闲不计时',()=>{
  const stale=soloRound('match',0,true,1,0);
  stale.act('hint',{},500);
  assert.equal(stale.state.end,82000);
  stale.act('tile',{value:0,score:0,serialGame:1,revision:0},82500);
  assert.equal(stale.state.first,null);
  for(let j=1;j<=15;j++){
    const s=soloRound('match',1,j!==1,j,0);
    if(j===1)assert.equal(s.state.end,Infinity);
    for(let n=0;n<12;n++){
      const {tiles,wanted}=s.state,ids=tiles.map((v,k)=>v===wanted?k:-1).filter(k=>k>=0);
      const pair=ids.flatMap(a=>ids.map(b=>[a,b])).find(([a,b])=>linkPath(tiles,a,b));
      assert.ok(pair);
      for(const value of pair)s.act('tile',{value,score:n,serialGame:j,revision:s.state.revision},n*1100);
    }
    assert.ok(s.state.done);assert.equal(s.state.orders,12);assert.equal(soloResult(s.state).medal,3);
  }
});
test('T42 九跳三处摘星，所有屋距可达，不靠自动接棒；慢速回到悠闲榜',()=>{
  for(let j=1;j<=3;j++){
    const s=soloRound('roof',1,true,j,0);
    if(j===1)s.act('pace',{serialGame:j,revision:0},0);
    for(let n=0;n<9;n++){
      const r=s.state,plan=jumpPlan(r,0);
      assert.equal(r.turn,1);assert.ok(plan.starAt>0&&plan.starAt<1);
      s.act('jump',{held:plan.speed*plan.starAt,serialGame:j,revision:r.revision},n*1500);
      assert.equal(s.state.step,n+1);
    }
    assert.equal(s.state.stars,3);assert.equal(s.state.centres,6);assert.ok(s.state.done);
    assert.equal(soloResult(s.state).easy,j===1);
  }
});
test('T42 悠闲及辅助仍需亲自完成每音，独立游戏互不影响',()=>{
  const a=soloRound('stage',1,true,1,0),b=soloRound('stage',0,false,1,0);
  a.act('wide',{},0);
  for(const s of [a,b]){
    for(const value of [0,2,0,2,1,3,1,3])s.act('beat',{value},0);
    assert.equal(s.state.finale,0);assert.ok(!s.state.done);
    for(const [phrase,[,value]] of refrain(s.state).entries())s.act('beat',{value,phrase},0);
    assert.equal(s.state.finale,12);assert.ok(soloResult(s.state).easy);
    if(s===a)assert.deepEqual(b.state.beats,[]);
  }
});
