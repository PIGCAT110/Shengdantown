import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cast,schedule} from '../src/life/schedule.js';
import {planChat,choices} from '../src/play/chat.js';
import {angle} from '../src/advent/routes.js';
import {collision} from '../src/corner/score.js';
import {obstacle} from '../src/world.js';

const evaluate=schedule();
const people=cast.filter(npc=>!npc.dog&&!npc.height);
const sample=(play,t)=>evaluate(t,{play});
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function ask(play,role,t,seat=0,id='hello'){
  const frame=sample(play,t),p=frame.points[role];
  const actor={x:p.x+(seat?-1:1),z:p.z+3,face:0};
  return planChat(play,{frame,t,start:t+.12,seat,actor,role,op:id==='hello'?'hello':'talk',choice:id,
    name:seat?'雪松':'小满'});
}

test('T17 · 十位街坊的问候、两个话题与各自追问，两位旅客都能接话',()=>{
  assert.equal(people.length,10);
  for(const {role} of people){
    const play={},hello=ask(play,role,1);
    assert.ok(!hello.error,role);
    const p=sample(play,hello.start+.81),r=sample(play,hello.start+2);
    assert.equal(p.chat.speaker,'player');
    assert.equal(p.chat.name,'小满');
    assert.ok(p.points[role].action.wave>.95);
    assert.equal(r.chat.speaker,role);
    assert.ok(r.points[role].action.talk>.95);
    assert.ok(r.chat.line.opacity>.95);
    const replies=new Set();
    for(const {id,label} of choices(role,play,9,0)){
      const branch={},a=ask(branch,role,10,0,id);
      assert.equal(sample(branch,a.start+.86).chat.text,label);
      const reply=sample(branch,a.start+2.4).chat;
      const [follow]=choices(role,branch,13,1);
      assert.equal(follow.id,id+'1');
      const b=ask(branch,role,13,1,follow.id);
      assert.equal(b.start,reply.end);
      assert.deepEqual(sample(branch,13.5).chat.participants,[0,1]);
      const second=sample(branch,b.start+.78).chat;
      assert.equal(second.text,follow.label);
      assert.equal(second.name,'雪松');
      replies.add(reply.text);replies.add(sample(branch,b.start+2.6).chat.text);
    }
    assert.equal(replies.size,4,role);
    for(const text of replies)assert.ok(text.length<=11);
  }
});

test('T17 · 同时开口按顺序回答，不同地点的两场对话互不打断，重进重建相同画面',()=>{
  const play={};
  const a=ask(play,'post',5,0,'a'),b=ask(play,'post',5,1,'a');
  assert.equal(b.start,a.start+4.55);
  assert.ok(ask(play,'post',5.2,0,'b').error);
  const waiting=sample(play,6);
  assert.ok(waiting.chat.queued);assert.equal(waiting.street.lines.length,0);
  const copy=JSON.parse(JSON.stringify(play));
  const reconnect=schedule();
  for(const t of [12,5.4,6.9,10.3,13.8,7.2,11.57,30]){
    const p=sample(play,t),q=reconnect(t,{play:copy});
    assert.deepEqual(p.chats,q.chats);
    assert.deepEqual(p.points.post,q.points.post);
  }
  const separate={};
  ask(separate,'station',8,0,'b');ask(separate,'bridge',8.2,1,'a');
  const current=sample(separate,10.9);
  assert.deepEqual(current.chats.map(c=>c.role),['station','bridge']);
  assert.ok(current.chats.every(c=>c.reply));
});

test('T17 · 路人停步转头，交谈后沿原路恢复，追赶途中可再次驻足',()=>{
  for(const role of ['post','lantern','gift','skate']){
    const play={};
    const {start}=ask(play,role,33.7);
    const a=sample(play,start+.87).points[role],b=sample(play,start+2.41).points[role];
    assert.equal(a.walk,0);assert.equal(gap(a,b),0);
    const [who]=play.chat[role].turns;
    assert.ok(Math.abs(angle(a.yaw+a.action.look,Math.atan2(who.x-a.x,who.z-a.z)))<.04);
    let last=sample(play,33.75).points[role];
    for(let i=0;i<=1200;i++){
      const t=33.75+i/40;
      if(i===210)ask(play,role,t,1,'b');
      const p=sample(play,t).points[role];
      assert.ok(!obstacle(p.x,p.z,.38,collision),role);
      assert.ok(gap(last,p)<.1,role+' teleports at '+t);
      last=p;
    }
    assert.deepEqual(last,evaluate(63.75,{}).points[role]);
  }
});

test('T17 · 未解锁的追问、无效角色、伪造台词与抢话不会改写共享对话',()=>{
  const play={};
  for(const invalid of ['a1','b1','toString','任意输入','__proto__'])assert.ok(ask(play,'station',2,0,invalid).error);
  for(const role of ['__proto__','husky','deer','constructor'])assert.ok(ask(play,role,2).error);
  assert.deepEqual(play,{});
  ask(play,'post',4);
  const before=structuredClone(play);
  assert.ok(ask(play,'post',4.7,0,'a').error);
  assert.deepEqual(play,before);
  assert.equal(ask(play,'post',5.5,0,'a').start,before.chat.post.end);
});
