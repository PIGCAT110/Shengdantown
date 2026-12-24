import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {serve} from '../server/t04.js';
import {scoredScene} from '../src/corner/christmas.js';

test('圣诞曲通过本地车站提供原件和可定位的片段',async t=>{
  const app=await serve({port:0,path:':memory:',recital:true});
  t.after(()=>app.close());
  const file=readFileSync('assets/christmas.mp3'),url=app.url+'christmas.mp3';
  const res=await fetch(url);
  assert.equal(res.status,200);
  assert.match(res.headers.get('content-security-policy'),/media-src 'self'/);
  assert.equal(res.headers.get('content-type'),'audio/mpeg');
  assert.equal(res.headers.get('accept-ranges'),'bytes');
  assert.deepEqual(Buffer.from(await res.arrayBuffer()),file);
  const n=file.length;
  for(const [range,start,end] of [['0-1',0,1],['-8',n-8,n-1],[n-2+'-',n-2,n-1],[n-3+'-'+n,n-3,n-1]]){
    const r=await fetch(url,{headers:{range:'bytes='+range}});
    assert.equal(r.status,206);
    assert.equal(r.headers.get('content-range'),`bytes ${start}-${end}/${n}`);
    assert.deepEqual(Buffer.from(await r.arrayBuffer()),file.subarray(start,end+1));
  }
  for(const range of [n+'-','9-1','-0','-']){
    const r=await fetch(url,{headers:{range:'bytes='+range}});
    assert.equal(r.status,416);
    assert.equal(r.headers.get('content-range'),'bytes */'+n);
  }
});

test('旧车站不加载圣诞曲',async t=>{
  const app=await serve({port:0,path:':memory:'});
  t.after(()=>app.close());
  assert.equal((await fetch(app.url+'christmas.mp3')).status,404);
});

test('乐台、点灯、夜车和玻璃球留给本局的声音，回镇单独恢复',()=>{
  const town={ride:{step:-1},eve:{play:null}};
  assert.equal(scoredScene(town),false);
  assert.equal(scoredScene({town:{free:true}}),false);
  for(const kind of ['sled','bake','wire','stage']){
    assert.equal(scoredScene({...town,festival:{active:{kind}}}),kind==='stage');
  }
  assert.equal(scoredScene({...town,eve:{play:'bells'}}),true);
  assert.equal(scoredScene({ride:{step:0}}),true);
  const globe={ride:{step:12},reveal:{step:4}};
  assert.equal(scoredScene(globe),true);
  assert.equal(scoredScene({...globe,keepsake:{town:false,other:'town'}}),true);
  assert.equal(scoredScene({...globe,keepsake:{town:true,other:'globe'}}),false);
});
