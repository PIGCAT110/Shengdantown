import test from 'node:test';
import assert from 'node:assert/strict';
import {publicSite,cloudOptions} from '../server/railway.js';
import {serve} from '../server/t04.js';

const domain='cedar-town-production.up.railway.app';
test('Q51 线上站台同时限制 Host 和 HTTPS 来源',()=>{
  const site=publicSite(domain);
  const headers={host:domain,origin:'https://'+domain,'x-real-ip':'192.0.2.9'};
  assert.equal(site.socket({headers}),true);
  for(const origin of ['http://'+domain,'https://'+domain+'.invalid','null',undefined])
    assert.equal(site.socket({headers:{...headers,origin}}),false);
  assert.equal(site.socket({headers:{...headers,host:'other.up.railway.app'}}),false);
  assert.throws(()=>publicSite(domain+'/'));
  assert.throws(()=>publicSite('*.up.railway.app'));
});
test('Q51 频率预算按网络和用途隔离',()=>{
  const site=publicSite(domain),req={headers:{'x-real-ip':'192.0.2.10'}};
  for(let i=0;i<20;i++)assert.ok(site.create(req));
  assert.equal(site.create(req),false);
  assert.ok(site.page(req));
  assert.ok(site.create({headers:{'x-real-ip':'192.0.2.11'}}));
});
test('Q51 云端缺域名、端口或卷时停止，桌面入口拒绝全网监听',async()=>{
  assert.throws(()=>cloudOptions({PORT:'8080'}),/PORT/);
  assert.throws(()=>cloudOptions({PORT:'8080',RAILWAY_PUBLIC_DOMAIN:domain}),/持久卷/);
  await assert.rejects(serve({host:'0.0.0.0',port:0,path:':memory:'}),/IPv4/);
  await assert.rejects(serve({host:'0.0.0.0',port:0,recital:true,domain,path:':memory:'}),/存档/);
});
