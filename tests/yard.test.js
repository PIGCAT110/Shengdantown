import test from 'node:test';
import assert from 'node:assert/strict';
import {archive,station} from '../server/rooms.js';
import * as zone from '../server/yard.js';
import {anchors,assess,approaches,paths,types,lands,at,bounds,tour} from '../src/yard/sites.js';

const key=n=>n.toString(16).padStart(32,'0');
const west={x:-34,z:34,r:1},east={x:32,z:39,r:0};
const demo=()=>zone.newTown(true).items;
function testRoom(t,sample=true){
  const store=archive(':memory:');
  t.after(()=>store.close());
  let now=300,i=100,app=station(store,()=>now,zone);
  function board(seat,first=true){
    const p={send(m){
      m=structuredClone(m);this.last=m;
      if(m.state)this.state=m.state;
      if(m.type==='yard'){this.state.drafts=m.drafts;this.state.flags=m.flags;}
    },close(){this.closed=true;},get d(){return this.state.drafts[seat];}};
    app.message(p,{type:'board',room:key(9),secret:key(seat+10),seat,protocol:1,
      claim:first?{name:'旅客',look:seat,sample}:undefined});
    app.message(p,{type:'ready'});return p;
  }
  const a=board(0),b=board(1);
  function post(p,op,patch={}){
    const m={type:'yard',id:key(++i),op,key:p.d?.key,...patch};
    app.message(p,m);return p.last;
  }
  const submit=(p,patch={})=>post(p,'submit',{step:p.d.step,pack:p.d.o.packed,...at(p.d.o),...patch});
  const agree=(p,d,patch={})=>post(p,'agree',{key:d.key,offer:d.offer,...patch});
  const take=(p,o)=>post(p,'take',{item:o.id,v:o.v});
  const home=()=>a.state.town.items[0];
  return {a,b,store,post,submit,agree,home,take,board,
    tick(){now+=zone.lifetime+1;app.flush();},leave:p=>app.leave(p),
    restart(){app=station(store,()=>now,zone);return board(0,false);}};
}
test('Q06 预留区、主街、取景带、树根、钟楼和上岸点不能放，旋转后重算底座',()=>{
  const shop={kind:'shop',...east};
  for(const [x,z,msg] of [[0,116,/车站/],[0,132,/铁轨/],[1,-110,/北桥/],[81,84,/溪桥/],[60,-31,/冰/],
    [0,0,/星光树/],[-14,-37,/钟楼/],[-46,-40,/雪坡/],[0,70,/街道/],[26,16,/金线/]]){
      assert.match(assess([],{...shop,x,z}),msg);
  }
  assert.match(assess([],{...shop,r:4}),/格点/);
  assert.match(assess([],shop,[east]),/旅客/);
  assert.equal(bounds(shop).w,8);assert.equal(bounds({...shop,r:1}).w,6);
  for(const p of lands)for(const kind of Object.keys(types))assert.equal(assess([],{kind,x:p.x,z:p.z,r:0}),'');
  for(const o of demo()){
    assert.equal(assess(demo(),o),'',o.id);assert.ok(tour(demo(),o.id,0));
  }
  assert.deepEqual(paths(demo()).missing,[]);assert.ok(approaches(demo()));
  assert.match(assess(demo(),{kind:'bench',x:32,z:43,r:0}),/门口/);
  assert.ok(paths([{id:'block',kind:'shop',x:0,z:116,r:1}]).missing.length);
});
test('T05 普通票等六音到齐，试建样本不产生合奏与奖励',t=>{
  const {a,post}=testRoom(t,false);
  assert.match(post(a,'take',{kind:'bench',...east}).error,/六音/);
  assert.equal(a.state.town.items.length,0);assert.equal(a.state.town.sample,false);
  const x=testRoom(t);assert.equal(x.a.state.notes.length,0);assert.equal(x.a.state.phase,'practice');
});
test('Q06 换址重签，双端同版，搬店保留招牌、照片、灯钩、信和印章，重复回执和重新开房只记一次',t=>{
  const {a,b,store,post,submit,agree,take,home,restart}=testRoom(t);
  const old=home();take(a,old);
  post(b,'flag',west);assert.deepEqual(at(a.state.flags[1]),west);
  post(a,'move',west);submit(a);const stale=a.d;
  post(a,'move',{...west,r:2});assert.equal(a.d.offer,null);
  submit(a);assert.match(agree(b,stale).error,/改过/);assert.equal(home().v,1);
  const d=a.d;
  const reply=agree(b,d,{id:key(300),stamp:'星光',sign:'更改'});
  assert.equal(reply.ack,key(300));assert.equal(home().v,2);
  agree(b,d,{id:key(300)});assert.equal(home().v,2);
  assert.deepEqual(a.state.town,b.state.town);
  for(const k of ['id','stamp','opened','sign','moments','mail','hooks'])assert.deepEqual(old[k],home()[k]);
  assert.notDeepEqual(anchors(old),anchors(home()));
  assert.equal(home().r,2);assert.equal(home().x,west.x);
  assert.ok(!JSON.stringify(b.state).includes('sample-post'));
  assert.deepEqual(store.read(key(9)).town.items[0].gifts,['sample-post']);
  const back=restart();assert.deepEqual(back.state.town,a.state.town);assert.equal(back.d,null);
});
test('Q07 同一长椅单人占用，异物并发，原作者不能撤回对方的改动',t=>{
  const {a,b,post,submit,take}=testRoom(t);
  const bench=a.state.town.items[1];take(a,bench);
  assert.match(take(b,bench).error,/同伴正在/);
  post(a,'move',west);post(b,'take',{kind:'lamp',x:-42,z:32,r:0});submit(b);submit(a);
  assert.equal(a.state.town.version,2);
  assert.match(take(b,bench).error,/改过/);
  const cur=a.state.town.items[1];take(b,cur);post(b,'move',{...west,r:3});submit(b);
  assert.match(post(a,'undo',{item:cur.id,v:cur.v}).error,/改过/);
  assert.equal(b.state.town.items[1].r,3);
  post(b,'undo',{item:cur.id,v:cur.v+1});submit(b);
  assert.equal(a.state.town.items[1].r,1);assert.equal(a.state.town.last[1],null);
});
test('Q07 两人不同物件放在同一处，后到者保留预览并可改放，写盘失败不广播',t=>{
  const {a,b,post,submit,store}=testRoom(t);
  for(const p of [a,b])post(p,'take',{kind:'lamp',...west});
  submit(a);assert.match(submit(b).error,/重叠/);assert.ok(b.d);
  post(b,'move',{...west,x:-41});const save=store.save;store.save=()=>{throw Error('disk');};
  assert.match(submit(b).error,/保存/);assert.equal(a.state.town.version,1);assert.ok(b.d);
  store.save=save;submit(b);assert.equal(a.state.town.version,2);
});
test('Q07/Q18 取消、拒绝、到期、断线、换页都清掉旧确认，重返后释放占用',t=>{
  const {a,b,post,take,tick,submit,agree,home,leave,board}=testRoom(t);
  take(a,home());post(a,'cancel');assert.equal(a.d,null);
  take(b,home());tick();assert.equal(b.d,null);
  take(a,home());post(a,'move',west);submit(a);
  const d=a.d;post(b,'decline',{key:d.key,offer:d.offer});assert.equal(a.d.offer,null);
  submit(a);const stale=a.d;leave(b);assert.equal(a.d.offer,null);
  assert.match(submit(a).error,/到站/);const other=board(1,false);assert.match(agree(other,stale).error,/改过/);
  submit(a);const owner=board(0,false);assert.ok(a.closed);assert.equal(owner.d,null);
  take(other,home());leave(other);assert.equal(owner.state.drafts[1],null);
  take(owner,home());assert.equal(owner.d.o.id,'home');
});
test('Q06 收起共同店铺要双签，再摆与撤回都能拿回同一店招和印章',t=>{
  const {a,b,post,submit,take,agree,home}=testRoom(t);
  take(a,home());post(a,'pack',east);submit(a);assert.ok(a.d.offer);agree(b,a.d);
  assert.ok(home().packed);assert.equal(home().stamp,'温暖');assert.equal(home().mailbox,true);
  take(b,home());post(b,'move',west);submit(b);agree(a,b.d);
  assert.equal(home().packed,false);assert.equal(home().sign,'糖霜小熊');assert.equal(home().mailbox,false);
  post(b,'undo',{item:home().id,v:home().v});submit(b);agree(a,b.d);
  assert.ok(home().packed);assert.equal(home().v,4);
});
