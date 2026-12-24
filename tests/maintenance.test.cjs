'use strict';
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

// 仅在临时目录运行生成、故障注入和逐项确认。正式台账和比对基线只读。
test('T00 文档维护', async t => {
  const project = path.resolve(__dirname, '..');
  const scratch = path.join(project, 'tmp');
  fs.mkdirSync(scratch, {recursive:true});
  const root = fs.mkdtempSync(path.join(scratch, 'manual-test-'));
  t.after(() => {
    assert.equal(path.dirname(fs.realpathSync(root)), fs.realpathSync(scratch));
    fs.rmSync(root, {recursive:true});
  });
  const file = name => path.join(root, name);
  const read = name => fs.readFileSync(file(name),'utf8');
  const write = (name, text) => fs.writeFileSync(file(name), text);
  const run = (...args) => spawnSync(process.execPath, ['scripts/docs.cjs',...args], {cwd:root,encoding:'utf8'});
  const ok = (...args) => {
    const result = run(...args);
    assert.equal(result.status, 0, result.stderr);
  };
  const testFiles = ['tests/maintenance.test.cjs','tests/handbook.cjs'];
  for (const name of ['README.md','AGENTS.md','scripts/docs.cjs','scripts/handbook.html','docs','evidence/T00/README.md',...testFiles]) {
    fs.cpSync(path.join(project,name), file(name), {recursive:true});
  }
  // 这里只验证文件引用和命令行为。图片解码由离线浏览器测试负责，避免复制原图、PDF 或录像。
  for (const folder of ['evidence','output']) {
    for (const item of fs.readdirSync(path.join(project,folder),{recursive:true,withFileTypes:true})) {
      if (!item.isFile() || item.name==='雪松镇项目手册.html') continue;
      const dest=file(path.relative(project,path.join(item.parentPath,item.name)));
      if (!fs.existsSync(dest)) {
        fs.mkdirSync(path.dirname(dest), {recursive:true});
        fs.writeFileSync(dest,'fixture');
      }
    }
  }
  const plan = 'docs/PLAN.md', board = 'docs/PROGRESS.md', page = 'output/雪松镇项目手册.html';
  const original = read(plan);
  const initial = read(board).replace(/^\| (T\d+) \| ([^|]+) \| [^|]+ \|/gm,
    (_,id,name) => '| '+id+' | '+name+' | '+(id==='T00'?'进行中':'未开始')+' |');
  const complete = initial.replace(/^\| T00 .+$/m,
    '| T00 | 文档与维护机制 | 已完成 | 2026-12-15 | [核对](../evidence/T00/README.md) |');
  write(board,initial);
  ok('--ack','T00',...testFiles);
  await t.test('重开 T00 时首页定位进度，完成后定位下一项计划', () => {
    assert(read(page).includes('href="#progress/T00"><small>进行中'));
    write(board,complete);
    assert.match(run('--check').stderr,/手册与原稿不同/);
    ok();
    assert(read(page).includes('href="#plan/T01"><small>下一项（未开始）'));
    ok('--check');
  });
  const lastGood = fs.statSync(file(page)).mtimeMs;
  for (const [name, badPlan, badBoard, pattern] of [
    ['跨任务循环',original.replace(/^(\| T01 \|[^|]+\| )T00/m,'$1T02'),complete,/循环依赖 T01 → T02 → T01/],
    ['两表同时换号',original.replace('| T14 |','| T99 |'),complete.replace('| T14 |','| T99 |'),/缺少原有编号 T14/],
    ['完成证据缺失',original,complete.replace('evidence/T00/README.md','evidence/T00/不存在.md'),/T00 缺对应任务/],
    ['断开的本地链接',original+'\n[失效](missing.md)\n',complete,/引用缺失 docs\/missing.md/]
  ]) {
    await t.test(name+'时拒绝覆盖上一版', () => {
      write(plan,badPlan);
      write(board,badBoard);
      const result=run();
      assert.notEqual(result.status,0);
      assert.match(result.stderr,pattern);
      assert.equal(fs.statSync(file(page)).mtimeMs,lastGood);
    });
  }
  write(plan,original);
  write(board,complete);
  await t.test('新增、部分确认、修改、移除均不替任务改状态', () => {
    const a='src/one.ts', b='src/two.ts';
    fs.mkdirSync(file('src'));
    write(a,'1'); write(b,'2');
    ok();
    assert.match(read('docs/SYNC.md'),/待核对 2 项/);
    assert.match(run('--ack','T01',a).stderr,/先更新对应任务进度/);
    ok('--ack','T00',a);
    assert.match(read('docs/SYNC.md'),/新增\s+src\/two\.ts/);
    assert.match(run('--check').stderr,/存在待核对的游戏文件/);
    ok('--ack','T00',b);
    write(a,'3');
    fs.unlinkSync(file(b));
    ok();
    assert.match(read('docs/SYNC.md'),/修改\s+src\/one\.ts/);
    assert.match(read('docs/SYNC.md'),/移除\s+src\/two\.ts/);
    ok('--ack','T00',a,b);
    ok('--check');
    assert.equal(read(board),complete);
  });
});
