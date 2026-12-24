// Record the production meshes under a common studio light. This does
// not step the town's clock, send actions or touch either live room.
import {chromium} from 'playwright-core';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {buildSync} from 'esbuild';
import assert from 'node:assert/strict';
const record=process.argv.includes('--record'),dir=(record?'evidence/T19':'tmp/t19')+'/cast/';
mkdirSync(dir,{recursive:true});
const js=buildSync({entryPoints:['tests/clay-studio.js'],bundle:true,write:false,format:'iife',minify:true,target:'es2022',
  define:{__CLAY__:'true',__TOGETHER__:'true',__LIFE__:'true',__PLAY__:'true',__ADVENT__:'true'}}).outputFiles[0].text;
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
  const p=await browser.newPage({offline:true}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.addScriptTag({content:js});
  const roles=await p.evaluate(()=>window.roles);
  assert.equal(roles.length,20);
  const report={sha256:createHash('sha256').update(readFileSync('output/雪松镇-T19.html')).digest('hex'),errors,roles};
  for(const r of roles)for(const act of [false,true]){
    const {url,...info}=await p.evaluate(([role,active])=>window.pose(role,active),[r.role,act]);
    assert.ok(info.triangles>4500);
    const file=r.role+(act?'-hello':'')+'.jpg';
    const bytes=Buffer.from(url.split(',')[1],'base64');
    writeFileSync(dir+file,bytes);
    r[act?'hello':'idle']={file,...info};
  }
  assert.deepEqual(errors,[]);
  console.log(roles.map(r=>r.name).join(' · '));
  writeFileSync(dir+'cast.json',JSON.stringify(report,null,2));
}finally{await browser.close();}
