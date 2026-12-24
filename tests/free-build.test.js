import test from 'node:test';
import assert from 'node:assert/strict';
import {archive,station} from '../server/rooms.js';
import * as game from '../server/polish.js';
import {at,types} from '../src/yard/sites.js';
import {localInvites} from '../server/local-invites.js';
import {EventEmitter} from 'node:events';
import {mkdtempSync,unlinkSync,rmdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const key=n=>String(n).padStart(32,'0');
const east={x:32,z:39,r:0},west={x:-34,z:34,r:1};
function setup(t,free=true,file=':memory:'){
  const store=archive(file);
  let app=station(store,()=>825,game,true,true,true,true,true,true,true,true,true,true),n=50;
  t.after(()=>store.close());
  function board(seat,claimFree=free,back=false){
    const p={send(m){
      this.last=structuredClone(m);
      if(m.state)this.state=this.last.state;
      if(m.type==='yard')this.state.drafts=this.last.drafts;
    },close(){},get draft(){return this.state.drafts[seat];}};
    app.message(p,{type:'board',protocol:1,room:key(9),seat,secret:key(10+seat),
      claim:back?undefined:{name:seat?'好友':'房主',look:seat,free:claimFree}});
    app.message(p,{type:'ready'});return p;
  }
  function act(p,op,extra={}){
    app.message(p,{type:'yard',id:key(++n),op,key:p.draft?.key,...extra});return p.last;
  }
  const submit=p=>act(p,'submit',{...at(p.draft.o),step:p.draft.step,pack:p.draft.o.packed});
  return {store,app,board,act,submit,read:()=>store.read(key(9))};
}
test('Q35 单人新镇可独立建造木箱内每种物件，未补录剧情、集市或奖励',t=>{
  for(const kind of Object.keys(types)){
    const {board,act,submit,read}=setup(t);
    const a=board(0);assert.equal(a.state.phase,'free');assert.equal(a.state.players[1],null);
    act(a,'take',{kind,...east});assert.ok(a.draft,kind);submit(a);
    assert.equal(a.state.town.items[0].kind,kind);
    const d=read();assert.deepEqual(d.notes,[]);assert.equal(d.town.sample,false);
    assert.deepEqual(d.festival.stamps,[]);assert.deepEqual(d.festival.fair.prizes,[]);
    assert.equal(d.town.items[0].opened,false);
  }
});
test('Q35 重要建筑也能独自旋转、搬迁、收起、撤销，原址仍须可通行',t=>{
  for(const kind of ['shop','cocoa','stage']){
    const {board,act,submit}=setup(t),p=board(0),shop=()=>p.state.town.items[0];
    const pick=op=>act(p,op,{item:shop().id,v:shop().v});
    act(p,'take',{kind,...east});submit(p);pick('take');act(p,'move',west);submit(p);
    assert.deepEqual(at(shop()),west);
    pick('take');act(p,'pack',west);submit(p);assert.equal(shop().packed,true);
    pick('undo');submit(p);assert.equal(shop().packed,false);
    act(p,'take',{kind:'lamp',...west});assert.match(submit(p).error,/重叠/);
    assert.equal(p.state.town.version,4);
  }
});
test('Q35 同伴中途加入、同件占用、离开和再来，空闲者仍能完成',t=>{
  const {app,board,act,submit}=setup(t),a=board(0);
  act(a,'take',{kind:'shop',...east});submit(a);act(a,'take',{kind:'lamp',...west});
  const b=board(1,false);assert.deepEqual(a.state.town,b.state.town);
  assert.equal(b.state.drafts[0].o.kind,'lamp');
  submit(a);
  const o=a.state.town.items[0],pick={item:o.id,v:o.v};
  act(b,'take',pick);assert.match(act(a,'take',pick).error,/同伴/);
  app.leave(b);act(a,'take',pick);act(a,'move',{...east,r:1});submit(a);
  const back=board(1,false,true);assert.deepEqual(back.state.town,a.state.town);assert.equal(back.state.town.version,3);
  app.message(back,{type:'act',kind:'cat',pair:back.state.pair,after:0,id:key(800)});
  assert.equal(back.last.code,'paused');assert.deepEqual(back.state.notes,[]);
});
test('Q35 / Q38 剧情房允许提前试建，加入自由建造的请求不能跳过合奏或双签',t=>{
  const {board,act,app,submit}=setup(t,false),a=board(0),b=board(1,true);
  assert.equal(b.state.phase,'duet');
  act(a,'take',{kind:'shop',...east});submit(a);
  assert.ok(a.draft.offer);assert.equal(a.state.town.items.length,0);
  assert.equal(a.state.notes.length,0);
  act(a,'cancel');assert.equal(a.draft,null);
  app.message(a,{type:'festival',op:'start',kind:'sled',pair:a.state.pair,id:key(199),round:null,key:null,book:0,serial:0});
  assert.match(a.last.error,/六音/);
  for(let i=0;i<6;i++){
    const who=i<3?a:b;
    app.message(who,{type:'act',kind:'cat',pair:a.state.pair,id:key(200+i),after:i,east:true,bell:i%4});
  }
  assert.equal(a.state.notes.length,6);act(a,'take',{kind:'shop',...east});submit(a);
  assert.ok(a.draft.offer);assert.equal(a.state.town.items.length,0);
  act(b,'agree',{key:a.draft.key,offer:a.draft.offer});
  assert.equal(a.state.town.items.length,1);
});
test('Q35 关闭再打开 SQLite，自由镇与布置保留，试摆不写盘',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'cedar-free-')),file=join(dir,'room.sqlite');
  try{
    await t.test('保存',t=>{
      const {board,act,submit}=setup(t,true,file),p=board(0);
      act(p,'take',{kind:'stage',...east});submit(p);act(p,'take',{kind:'fir',...west});
    });
    await t.test('回访',t=>{
      const {board}=setup(t,false,file),p=board(0,false,true);
      assert.equal(p.state.phase,'free');assert.equal(p.draft,null);
      assert.equal(p.state.town.items.length,1);assert.equal(p.state.town.items[0].kind,'stage');
    });
  }finally{unlinkSync(file);rmdirSync(dir);}
});
test('Q35 局域网开关只接收指定自由镇乙座，关闭或房主离开时停止接待',()=>{
  let access,closed=0;
  const shares=localInvites(guard=>{
    access=guard;
    return Object.assign(new EventEmitter(),{listen(p,h,cb){cb();},address(){return {port:1234};},close(){closed++;},closeAllConnections(){}});
  },()=>1234,()=>'127.0.0.2');
  const owner={ready:true,send(m){this.reply=m;}},friend={...owner};
  owner.room=friend.room={peers:[owner,friend],data:{town:{free:true},id:key(44)}};
  shares.change(friend,true);assert.ok(friend.reply.error);assert.equal(access,undefined);
  shares.change(owner,true);
  const ws=Object.assign(new EventEmitter(),{close(){this.closed=true;}});
  access.attach(ws);
  assert.equal(access.allows({type:'board',room:key(44),seat:0},ws),false);
  assert.equal(access.allows({type:'check',room:key(45)},ws),false);
  assert.equal(access.allows({type:'board',room:key(44),seat:1},ws),true);
  shares.change(owner,false);assert.equal(closed,1);assert.ok(ws.closed);
  shares.change(owner,true);shares.leave(owner);assert.equal(closed,2);
});
