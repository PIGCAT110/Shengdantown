import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareFare} from '../src/ride/fare.js';

globalThis.__HEARTH__=true;
const {ticket,reflect}=await import('../src/ride/panel.js');

test('T22 · 仅在加载时准备检票样板，真票不打开、不改动，样板随后释放',t=>{
  const frames=[],nodes=[];
  globalThis.requestAnimationFrame=fn=>frames.push(fn);
  globalThis.Option=class {};
  t.after(()=>{delete globalThis.requestAnimationFrame;delete globalThis.Option;});
  const sample={
    style:{},setAttribute(k,v){this[k]=v;},
    attachShadow({mode}){assert.equal(mode,'closed');return {append(...els){nodes.push(...els);}};},
    remove(){nodes.length=0;}
  };
  const cover={
    ownerDocument:{
      head:{querySelector:()=>({cloneNode:()=>({})})},
      createElement:()=>sample
    },
    append(node){assert.equal(node,sample);}
  };
  const fields={},stamps=[{classList:{add(k){this.stamp=k;}}},{}];
  const desk={
    style:{},querySelectorAll:()=>stamps,
    querySelector:id=>fields[id]={
      add(){}
    }
  };
  const blank=Object.freeze({open:false,cloneNode:()=>desk});
  prepareFare(blank,{hidden:true});prepareFare({open:true},cover);
  assert.equal(frames.length,0);
  prepareFare(blank,cover);
  assert.ok(sample.inert);
  assert.equal(sample['aria-hidden'],'true');
  assert.match(sample.style.cssText,/pointer-events:none/);
  assert.equal(nodes[1],desk);
  assert.equal(stamps[0].classList.stamp,undefined);
  frames.shift()();
  assert.equal(nodes.length,2);
  frames.shift()();
  assert.equal(stamps[0].classList.stamp,'latched');
  for(const id of ['#punchIn','#preference'])assert.ok(fields[id].disabled);
  frames.shift()();
  assert.equal(fields['#punchIn'].disabled,false);
  frames.shift()();
  assert.equal(nodes.length,0);
  assert.equal(frames.length,0);
});

test('T22 · 开窗前填票，只有房间回执可改变两座签票，重复状态不重写控件',t=>{
  let writes=0;
  const field=()=>new Proxy({textContent:'',disabled:false},{set(el,k,v){
    if(k==='textContent'||k==='disabled'||k==='value')writes++;
    el[k]=v;return true;
  }});
  const seat=()=>Object.assign(field(),{classList:{toggle(k,on){this.stamp=on;}}});
  const stamps=[seat(),seat()],small=field();
  const ui={way:{dataset:{train:'yes'}},dispatch:{open:false},ticket:{querySelector:()=>small},
    sockets:{children:stamps},preference:Object.assign(field(),{value:'',options:[{}]})};
  globalThis.document={getElementById:k=>ui[k]??=field()};
  t.after(()=>{delete globalThis.document;});
  const s={pair:'pair',ride:{step:-1,checked:[false,false]},pocket:{phase:'night'},
    memories:{photos:[]},festival:{sparks:[]}};
  ticket(s,0,null,null,false,true);
  assert.equal(ui.dispatch.open,false);
  assert.equal(ui.punchIn.textContent,'检票上车');
  ui.dispatch.open=true;
  ticket(s,0,'pending',null,false);
  assert.ok(ui.punchIn.disabled&&ui.preference.disabled);
  assert.ok(stamps.every(el=>!el.classList.stamp));
  s.ride.checked[0]=true;
  ticket(s,0,null,null,false);
  assert.equal(ui.punchIn.textContent,'收回车票');
  assert.ok(!ui.punchIn.disabled&&ui.backTown.disabled);
  assert.deepEqual(stamps.map(el=>el.classList.stamp),[true,false]);
  writes=0;
  ticket(s,0,null,null,false);
  reflect(ui.punchIn,'disabled',false);
  assert.equal(writes,0);
  ticket(s,1,null,null,false);
  assert.equal(ui.punchIn.textContent,'检票上车');
  assert.ok(!ui.punchIn.disabled&&!ui.preference.disabled);
  s.ride.checked[1]=true;s.ride.step=0;s.ride.loading='serial';s.ride.ready=[true,false];
  ticket(s,1,null,null,false);
  assert.ok(ui.punchIn.disabled&&ui.preference.disabled&&ui.backTown.disabled);
  assert.deepEqual(stamps.map(el=>el.classList.stamp),[true,true]);
  ticket(s,1,null,null,true);
  assert.match(ui.printHint.textContent,/找回车票/);
});
