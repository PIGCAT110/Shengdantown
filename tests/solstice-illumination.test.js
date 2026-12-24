import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {firLight} from '../src/solstice/lamplight.js';
import {serve} from '../server/t04.js';
import {preview} from '../scripts/try-t21.js';

test('T21 · 环绕树灯体积光按实际灯珠坐标写入，六段点灯与底座独立，不向相邻通道漏色',()=>{
  const lights=Array.from({length:6},(_,i)=>[new T.Vector3(.1,2.4+i*2.54,.1)]);
  const tex=firLight(lights);
  const {data,width:w,height:h,depth}=tex.image;
  assert.ok(tex.isData3DTexture&&data.byteLength<6*1024*1024);
  assert.equal(w,h);assert.equal(depth,w*2);
  const probe=(x,y,z,lane)=>data[4*(Math.floor((x/18+.5)*w)+w*(Math.floor((z/18+.5)*h)+
    h*(Math.floor(y/18*w)+(lane>=4?w:0))))+lane%4];
  for(const [i,[p]] of lights.entries()){
    const energy=probe(p.x,p.y,p.z,i);
    assert.ok(energy>164);
    assert.ok(energy>probe(.9,p.y,p.z,i));
    for(let j=0;j<8;j++)if(j!==i)assert.equal(probe(p.x,p.y,p.z,j),0);
  }
  assert.ok(probe(0,.72,6.28,6)>50);
  assert.equal(probe(0,17.28,0,7),0);
  tex.dispose();
});

test('T21 · 新试玩与 T20 和 T21 的正式端口独立，拒绝非内存存档与旧版页面',async()=>{
  for(const config of [{path:'data/t21.sqlite'},{port:4210},{port:4211},{host:'0.0.0.0'},{solstice:false,noel:true}]){
    await assert.rejects(serve({solstice:true,preview,path:':memory:',port:0,...config}),/试玩|临时|本机/);
  }
});
