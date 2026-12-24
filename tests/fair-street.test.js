import test from 'node:test';
import assert from 'node:assert/strict';
import {make} from './winter-room.js';
import * as extension from '../server/polish.js';
import {hint,linkPath} from '../src/fair/rules.js';
import {refrain,jumpPlan,brew} from '../src/fair/challenge.js';

function pair(t){
  const w=make(t,extension);
  w.room().decor=true;w.music();
  w.put({kind:'stage',x:32,z:39,r:1});w.put({kind:'cocoa',x:-35,z:33,r:2});
  const f=()=>w.state().festival;
  const active=()=>f().rounds[w.snap(0).festival.active?.kind];
  const begin=(kind,trial=true)=>{w.game(0,'start',{kind,trial,street:true});w.game(1,'yes');};
  const stand=(mode,i,op,more={})=>{
    const r=f().fair[mode];
    w.game(i,op,{mode,outdoor:true,serialGame:r?.serial??0,revision:r?.revision,score:r?.score,...more});
  };
  return {...w,f,begin,active,stand};
}
test('T41 两段换手、节拍窗口、尾奏同拍和暂停续谱，成绩进入乐台',t=>{
  const w=pair(t);w.begin('stage');
  const ring=(i,value)=>w.game(i,'beat',{value,phrase:w.active().finale});
  assert.equal(w.active().trial,true);
  assert.ok(w.state().players[0].pose.x>32);
  ring(0,2);ring(0,0);ring(1,2);assert.equal(w.active().miss,true);
  ring(1,0);w.tick(1440);ring(1,2);
  ring(1,3);ring(1,1);w.tick(615);ring(0,1);w.tick(1230);ring(0,3);
  const notes=refrain(w.active());assert.equal(notes.length,8);
  w.tick(410);
  for(const [n,[who,value]] of notes.entries()){
    if(n===2){
      ring(0,value);w.tick(820);assert.equal(w.active().chord,null);
      w.game(1,'pause');w.begin('stage');w.tick(410);
      assert.equal(w.active().finale,2);
    }
    if(who!==1)ring(0,value);
    if(who!==0)ring(1,value);
    if(n<7){assert.equal(w.active().finale,n+1);w.tick(820);}
  }
  assert.deepEqual(w.f().stamps,['stage']);assert.equal(w.f().balance,1);
  assert.deepEqual(w.state().town.items[0].score,[[0,2],[1,3]]);
  assert.equal(w.f().ledger[0].stars,2);
  assert.equal(w.f().ledger[0].chain,6);
});
test('T41 倒壶与落糖分别判定，保留已装杯，错杯、失手、掉线均能续调',t=>{
  const w=pair(t);w.begin('cocoa');w.game(0,'rotate');
  assert.ok(w.state().players[0].pose.z<33);
  w.game(0,'cup',{value:0});assert.equal(w.active().cup,null);
  for(let n=0;n<3;n++){
    const i=n%2,value=(n+1)%3;
    w.game(i,'cup',{value});w.game(i,'pour',{held:26});
    assert.equal(w.active().level,null);
    w.game(i,'pour',{held:Math.round(brew(w.active(),0).target*(1970-190*n))});
    if(!n){w.leave(1);w.join(1);w.begin('cocoa');assert.ok(w.active().level>.71);}
    w.game(1-i,'sweet',{value});
    w.tick((530-60*n)*1.57);w.game(1-i,'drop');
    assert.equal(w.active().count,n);
    w.tick((530-60*n)*1.57);w.game(1-i,'drop');
  }
  assert.deepEqual(w.state().town.items[1].cups,[1,2,0]);
  assert.equal(w.f().balance,1);
  w.begin('stage');w.game(0,'pass',{option:0});w.game(1,'yes');
  assert.equal(w.f().balance,0);assert.equal(w.f().stamps.length,2);
});
test('T41 悠闲或宽拍可以完成，暂停后换悠闲不重置鼓点',t=>{
  const w=pair(t);w.begin('stage');
  w.game(0,'beat',{value:1});w.game(0,'pause');w.begin('stage',false);
  assert.deepEqual(w.active().beats,[1]);assert.equal(w.active().trial,false);
  w.game(0,'beat',{value:2});
  for(const i of [1,1,0])for(const value of [1,2])w.game(i,'beat',{value});
  for(const [phrase,[who,value]] of refrain(w.active()).entries()){
    for(const i of [0,1])if(i!==1-who)w.game(i,'beat',{value,phrase});
  }
  assert.equal(w.f().balance,1);assert.equal(w.f().ledger[0].stars,undefined);
});
test('T41 立体货架同局修订、外绕、接力加时、重排、超时，不改印章',t=>{
  const w=pair(t),play=(i,op,params)=>w.stand('match',i,op,params);
  const m=()=>w.f().fair.match;
  play(0,'play');assert.equal(m().tiles.length,24);
  const a=Array.from({length:24},(_,n)=>n%6);a[5]=0;
  assert.deepEqual(linkPath(a,0,5),[[0,0],[0,-1],[5,-1],[5,0]]);
  const start=m().end;
  for(let n=0;n<12;n++){
    const [x,y]=hint(m().tiles);play(0,'tile',{value:x});
    if(!n)assert.throws(()=>play(1,'tile',{value:y,revision:0}),/货架/);
    play(1,'tile',{value:y});assert.equal(m().score,n+1);
    assert.deepEqual(m().tiles,w.snap(1).festival.fair.match.tiles);
  }
  assert.equal(m().end-start,56000);assert.equal(m().best,12);
  play(0,'play');w.tick(106000);assert.throws(()=>play(0,'tile',{value:0}),/结束/);
  assert.deepEqual(w.f().fair.prizes,['wreath']);assert.equal(w.f().balance,0);
});
test('T41 九跳远近、慢蓄力、同伴挡风、接棒、掉落重试和终点单次解锁',t=>{
  const w=pair(t),play=(i,op,params)=>w.stand('roof',i,op,params);
  const r=()=>w.f().fair.roof;
  play(0,'play');play(0,'jump',{held:44});assert.equal(r().falls,1);
  assert.throws(()=>play(0,'jump',{held:88}),/落稳/);
  w.tick(1070);play(1,'baton');play(1,'pace');assert.equal(r().turn,1);
  for(let n=0;n<9;n++){
    if(n===2){play(1-r().turn,'shelter');assert.equal(jumpPlan(r(),0).wind,0);}
    const {speed,target}=jumpPlan(r(),0);
    play(r().turn,'jump',{held:Math.round(speed*target)});w.tick(1120);
    assert.equal(r().step,n+1);assert.equal(r().centres,n+1);
  }
  assert.deepEqual(w.f().fair.prizes,['fox']);assert.equal(w.f().balance,0);
  assert.equal(w.f().stamps.length,0);
});
