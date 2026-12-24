import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,realpathSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {archive,station} from '../server/rooms.js';
import {spawn,listening} from '../src/duet/positions.js';
import {profile,protocol,turnOf,phrase} from '../src/duet/rules.js';
import {stand,route,collision} from '../src/corner/score.js';
import {move} from '../src/world.js';

const key=i=>i.toString(16).padStart(32,'0');
const board=(seat,claim=true)=>({type:'board',protocol,seat,room:key(9),secret:key(20+seat),
  claim:claim?{name:seat?'小松':'小雪',look:1-seat}:undefined});
function passenger(){
  const received=[];
  return {send(m){received.push(structuredClone(m));},close(){this.closed=true;},
    get last(){return received.at(-1);},get view(){return received.findLast(m=>m.state).state;},received};
}
function setup(t,store=archive(':memory:')){
  t.after(()=>store.close());
  let now=10000,id=100;
  const app=station(store,()=>now),a=passenger(),b=passenger();
  const send=(p,msg)=>{app.message(p,msg);return p.last;};
  const ready=p=>send(p,{type:'ready'});
  function join(){send(b,board(1));ready(b);}
  const act=(p,patch={})=>({type:'act',kind:'cat',east:true,pair:p.view.pair,after:p.view.notes.length,id:key(++id),...patch});
  function ring(p,i){
    const goal=stand(i,true),at=p.view.players[p.seat].pose;
    for(let j=1;j<=6;j++){
      now+=180;
      send(p,{type:'motion',x:at.x+(goal.x-at.x)*j/6,z:at.z+(goal.z-at.z)*j/6,face:1.57,place:10});
    }
    const cmd=act(p,{kind:'ring',bell:i});
    assert.equal(send(p,cmd).ack,cmd.id);return cmd;
  }
  send(a,board(0));ready(a);
  return {a,b,ready,send,join,act,ring,app,store};
}
test('车票昵称、同款和两座到两套铃架的走近路线',()=>{
  for(const name of ['','  ','<svg>','\u202e','太'.repeat(11)])assert.equal(profile({name,look:0}),null);
  for(const id of [0,1])for(const index of [1,10])for(const narrow of [true,false]){
    for(let i=0;i<4;i++)assert.ok(route(spawn(id,index,narrow),i));
  }
  assert.equal(profile({name:' 雪 ',look:0}).name,'雪');
});
test('试音与先手以同一铃结束，退让路线可走，两人站位分开',()=>{
  for(const east of [true,false])for(let i=0;i<4;i++){
    const [a,b]=[0,1].map(seat=>{
      const goal=listening(seat,east),p=stand(i,east);
      assert.equal(move(p,goal.x-p.x,goal.z-p.z,false,collision),null);
      return p;
    });
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>1.9);
  }
});
test('到站、等待、换装、满座、本人找回、旧页面让位和字段隔离',t=>{
  const {a,b,app,send,act,join,ready}=setup(t);
  assert.equal(a.view.phase,'wait');
  assert.equal(send(a,act(a)).code,'paused');
  send(a,act(a,{kind:'dress',name:'小松',look:0,secret:'private'}));
  join();
  assert.equal(a.view.phase,'duet');
  assert.deepEqual(a.view.players.map(p=>p.look),[0,0]);
  for(const text of [key(9),key(21),'hash','private','receipts'])assert.ok(!JSON.stringify(a.received).includes(text));
  const intruder=passenger();
  assert.equal(send(intruder,{...board(1),secret:key(32)}).code,'full');
  const stale=act(b);app.leave(a);
  assert.equal(b.view.phase,'pause');
  assert.equal(send(intruder,{...board(0,false),secret:key(37)}).code,'denied');
  const fresh=passenger();send(fresh,board(0,false));ready(fresh);
  assert.equal(send(b,stale).code,'paused');
  const copy=passenger();send(copy,board(1,false));ready(copy);app.leave(b);
  assert.equal(b.closed,true);
  send(b,act(b));assert.equal(copy.view.notes.length,0);
  assert.equal(copy.view.phase,'duet');
});
test('Q02 乙先敲 C E G，甲接 D D D，保留间隔，双击和同拍抢先只收一次',t=>{
  const {a,b,join,send,act,ring}=setup(t);
  join();
  const competing=act(a);
  const first=ring(b,0);
  assert.equal(send(a,competing).code,'changed');
  assert.equal(send(a,act(a)).code,'turn');
  assert.equal(send(b,first).ack,first.id);
  ring(b,2);ring(b,3);
  assert.equal(turnOf(a.view.notes),0);
  for(let j=0;j<3;j++)ring(a,1);
  assert.deepEqual(a.view,b.view);
  assert.deepEqual(b.view.notes.map(n=>n.bell),[0,2,3,1,1,1]);
  assert.deepEqual(b.view.notes.map(n=>n.gapMs),[0,1080,1080,1080,1080,1080]);
  assert.equal(phrase(b.view.notes)[1].delay,820);
  assert.equal(send(b,act(b)).code,'finished');
  assert.equal(a.view.phase,'ticket');
});
test('Q18 中途掉线不能越段，已提交丢确认后按原 ID 重试，猫只补本人的空缺',t=>{
  const {a,b,join,send,act,ring,app,ready}=setup(t);join();
  ring(a,1);const cmd=act(a);
  send(a,cmd);app.leave(a);
  assert.equal(send(b,act(b)).code,'paused');
  const again=passenger();send(again,board(0,false));ready(again);
  const v=b.view.revision;
  assert.equal(send(again,cmd).ack,cmd.id);
  assert.equal(again.view.revision,v);
  send(again,act(again));assert.equal(send(again,act(again)).code,'turn');
  for(let j=0;j<3;j++)send(b,act(b));
  assert.deepEqual(again.view.notes.map(n=>[n.seat,n.cat]),[[0,false],[0,true],[0,true],[1,true],[1,true],[1,true]]);
});
test('服务拒绝越界与远程敲铃，失联者不能靠旧动作提交',t=>{
  const {a,b,join,send,act}=setup(t);join();
  assert.equal(send(a,act(a,{kind:'ring',bell:0})).code,'range');
  assert.equal(send(a,{type:'motion',x:23.51,z:122.304,face:0,place:10}).type,'correct');
  send(a,{type:'place',...spawn(0,11)});
  assert.equal(send(a,act(a)).code,'range');
  assert.equal(b.view.notes.length,0);
  assert.equal(send(passenger(),{...board(0),protocol:0}).code,'version');
});
test('存储失败不广播、不改版本，恢复后只提交一次',t=>{
  const {a,b,join,act,send,store}=setup(t);join();const before=a.view,cmd=act(a);
  const save=store.save;
  store.save=()=>{throw Error('disk');};
  assert.equal(send(a,cmd).code,'save');
  assert.deepEqual(b.view,before);
  assert.equal(store.read(key(9)).notes.length,0);
  store.save=save;
  send(a,cmd);send(a,cmd);assert.equal(b.view.notes.length,1);
});
test('SQLite 重新开库恢复位置、序号与回执，连接和旧回合失效',t=>{
  mkdirSync('tmp',{recursive:true});
  const dir=mkdtempSync(resolve('tmp','duet-'));
  t.after(()=>{
    assert.equal(dirname(realpathSync(dir)),realpathSync('tmp'));
    rmSync(dir,{recursive:true});
  });
  const file=resolve(dir,'test.sqlite');
  const db=archive(file);
  const {a,b,join,ring,app}=setup(t,{...db,close(){}});
  join();const cmd=ring(b,2);
  app.leave(a);app.leave(b);db.close();
  const next=archive(file);
  try{
    const station2=station(next),p=passenger();
    station2.message(p,board(1,false));station2.message(p,{type:'ready'});
    assert.equal(p.view.phase,'pause');
    assert.equal(p.view.players[1].pose.x,stand(2,true).x);
    station2.message(p,cmd);
    assert.equal(p.last.ack,cmd.id);assert.equal(p.view.notes.length,1);
  }finally{next.close();}
});
