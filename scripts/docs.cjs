'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {createRequire} = require('node:module');
const assert = require('node:assert/strict');
const base = path.resolve(__dirname, '..');
const file = p => path.resolve(base, p);
const read = p => fs.readFileSync(file(p), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
const exists = p => fs.existsSync(file(p));
const slash = p => p.split(path.sep).join('/');
const rel = p => slash(path.relative(base,p));
const target = 'output/雪松镇项目手册.html';
const syncFile = 'docs/SYNC.md';
const baseline = 'logs/docs-baseline.json';
const template = 'scripts/handbook.html';
const roots = ['scripts','apps','client','server','src','assets','content','public','packages','tests','test','game','shaders','config','resources','models','audio','shared','tools','web'];
const rootFiles = ['index.html','index.js','index.ts','main.js','main.ts','package.json','package-lock.json','pnpm-lock.yaml','yarn.lock','tsconfig.json','vite.config.ts','vite.config.js','vitest.config.ts','playwright.config.ts'];
const skip = new Set(['build','dist','node_modules','coverage','tmp','logs','out','target','cache','__pycache__','secrets']);
const chapters = [
  ['项目','home','手册首页','README.md'],
  ['项目','progress','开发进度','docs/PROGRESS.md'],
  ['项目','plan','开发计划','docs/PLAN.md'],
  ['项目','decisions','决策与变更','docs/DECISIONS.md'],
  ['设计','prd','产品需求','docs/PRD.md'],
  ['设计','design','总体体验','docs/DESIGN.md'],
  ['设计','gameplay','玩法与双人合作','docs/GAMEPLAY.md'],
  ['设计','world','地图与尺度','docs/WORLD.md'],
  ['设计','art','画面、打光与材质','docs/ART.md'],
  ['设计','ui','三视角与界面','docs/UI.md'],
  ['设计','animation','动画与声音','docs/ANIMATION.md'],
  ['工程','architecture','系统架构','docs/ARCHITECTURE.md'],
  ['工程','code','代码与资产规范','docs/CODE_STYLE.md'],
  ['工程','qa','验收与试玩','docs/QA.md'],
  ['维护','workflow','更新流程','docs/WORKFLOW.md'],
  ['维护','sync','变更核对','docs/SYNC.md'],
  ['维护','agents','协作约定','AGENTS.md'],
  ['维护','evidence','文档核对记录','evidence/T00/README.md'],
];
const chapterByFile = new Map(chapters.map(c=>[c[3],c[1]]));
const htmlEscape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function markedModule() {
  try { return require('marked'); }
  catch { try { return createRequire(process.execPath)('marked'); }
    catch { throw new Error('未找到 marked。请使用含 marked 的 Node 运行环境，或直接编辑 Markdown 源文件。'); } }
}
function write(p, txt) {
  if (exists(p) && read(p) === txt) return;
  fs.mkdirSync(path.dirname(file(p)), {recursive:true});
  const tmp = file(p)+'.'+process.pid+'.writing';
  fs.writeFileSync(tmp,txt,'utf8');
  fs.renameSync(tmp,file(p));
}
function walk(p) {
  if (!exists(p)) return [];
  const st=fs.lstatSync(file(p));
  if (st.isSymbolicLink()) return [];
  if (st.isFile()) return [p];
  if (!st.isDirectory()) return [];
  return fs.readdirSync(file(p)).sort()
    .filter(n=>!n.startsWith('.') && !skip.has(n) && !/\.(pem|key|pfx|log|tmp|writing|env)$/i.test(n))
    .flatMap(n=>walk(p+'/'+n));
}
const codeFiles = () => [...roots,...rootFiles].flatMap(walk).filter(p=> !['scripts/docs.cjs',template].includes(p)).sort();
function signature() {
  const list = [...new Set([...chapters.map(x=>x[3]),template,baseline,
    ...walk('docs/assets'),...walk('output/art'),...codeFiles(),...walk('evidence')])];
  return list.map(p=>{
    if(!exists(p)) return p+'-';
    const st=fs.statSync(file(p));return [p,st.mtimeMs,st.ctimeMs,st.size].join(':');
  }).join('\n');
}
const cache = new Map();
function digest(p) {
  const stat=fs.statSync(file(p));
  const tag=[stat.size,stat.mtimeMs,stat.ctimeMs].join(':');
  if(cache.get(p)?.tag === tag) return cache.get(p).value;
  const hash=crypto.createHash('sha256');
  const fd=fs.openSync(file(p),'r'),buf=Buffer.alloc(256*1024);
  try { let size;while((size=fs.readSync(fd,buf,0,buf.length,null))) hash.update(buf.subarray(0,size)); }
  finally { fs.closeSync(fd); }
  const value=hash.digest('hex'); cache.set(p,{tag,value});return value;
}
function listChanges(old,current) {
  return [...new Set([...Object.keys(old),...Object.keys(current)])].sort()
    .filter(k=>old[k]!==current[k])
    .map(k=>[k,!old[k]?'新增':!current[k]?'移除':'修改']);
}
function changeDoc(delta) {
  const details=delta.length?delta.map(([p,action])=>'- '+action+'　'+htmlEscape(p).replace(/[\\\[\]*_()~]/g, m=>'\\'+m)).join('\n'):'本次扫描未发现与记录基线不同的游戏文件。';
  return '# 游戏文件变更核对\n\n**待核对 '+delta.length+' 项**　｜　自动生成\n\n'+details+
  '\n\n这里只比较已纳入监测的文件内容和路径。空清单不能证明功能通过，也不代表后台正在运行。文件修改后核对实际影响，手工同步[开发进度](PROGRESS.md)、规则、测试或证据，再按[更新流程](WORKFLOW.md)确认对应文件。\n';
}
function rows(src,prefix) {
  const result=new Map();
  for(const line of src.split('\n')) {
    if(!line.startsWith('|'))continue;
    const cells=line.slice(1,-1).split('|').map(s=>s.trim());
    const id=cells[0];
    if(!new RegExp('^'+prefix+'\\d{2,}$').test(id))continue;
    assert(!result.has(id),'重复编号 '+id);
    result.set(id,cells);
  }
  return result;
}
function verifyTables(docs) {
  const req=rows(docs['docs/PRD.md'],'R'), qa=rows(docs['docs/QA.md'],'Q'), plan=rows(docs['docs/PLAN.md'],'T'), board=rows(docs['docs/PROGRESS.md'],'T');
  // 新编号可以追加，原有的每个编号都应可查。
  for(const [table,prefix,first,last] of [[req,'R',1,14],[qa,'Q',1,22],[plan,'T',0,14]]) {
    for(let i=first;i<=last;i++) {
      const id=prefix+String(i).padStart(2,'0');
      assert(table.has(id),'缺少原有编号 '+id);
    }
  }
  assert.deepEqual([...board.keys()].sort(),[...plan.keys()].sort(),'PLAN 和 PROGRESS 编号不一致');
  const usedQ=new Set(),usedR=new Set();
  for(const [id,row] of req) {
    assert(row.length===4 && /Q\d+/.test(row[3]),id+' 未映射验收');
    for(const q of row[3].match(/Q\d+/g)){ assert(qa.has(q),id+' 未知用例 '+q); usedQ.add(q); }
  }
  for(const id of qa.keys()) assert(usedQ.has(id),'未在 PRD 引用 '+id);
  const dependencies=new Map();
  for(const [id,row] of plan) {
    assert(row.length===6,'计划列数错误 '+id);
    const deps=row[2].match(/T\d+/g)||[];
    for(const dep of deps) assert(plan.has(dep)&&dep!==id,id+' 依赖错误 '+dep);
    dependencies.set(id,deps);
    for(const r of row[4].match(/R\d+/g)||[]){assert(req.has(r),id+' 未知需求 '+r);usedR.add(r);}
    for(const q of row[5].match(/Q\d+/g)||[])assert(qa.has(q),id+' 未知用例 '+q);
    const t=board.get(id);
    assert(t.length===5 && ['已完成','进行中','阻塞','待验证','未开始'].includes(t[2]) && /^\d{4}-\d{2}-\d{2}$/.test(t[3]),'进度行错误 '+id);
    if(t[2]==='已完成'){
      const proof=t[4].match(/\]\(\.\.\/(evidence\/[^)]+)\)/);
      assert(proof && proof[1].startsWith('evidence/'+id+'/') && exists(proof[1]) && fs.statSync(file(proof[1])).isFile(),id+' 缺对应任务的本地证据文件');
    }
  }
  const verified=new Set();
  function checkDependencies(id,chain) {
    if(verified.has(id))return;
    assert(!chain.includes(id),'任务循环依赖 '+[...chain,id].join(' → '));
    for(const dep of dependencies.get(id))checkDependencies(dep,[...chain,id]);
    verified.add(id);
  }
  for(const id of plan.keys())checkDependencies(id,[]);
  for(const id of req.keys()) assert(usedR.has(id),'计划中没有 '+id);
  return {board, nr:req.size,nq:qa.size};
}
function resolveRef(src,link) {
  if(/^(?:https?:|mailto:|#)/i.test(link))return null;
  const clean=decodeURIComponent(link.split('#')[0].replaceAll('&amp;','&'));
  const dst=rel(path.resolve(path.dirname(file(src)),clean));
  assert(!dst.startsWith('..') && !path.isAbsolute(dst),'链接超出项目 '+link);
  return dst;
}
function buildDocs(delta) {
  const docs=Object.fromEntries(chapters.map(c=>[c[3],c[3]===syncFile?changeDoc(delta):read(c[3])]));
  const {board,nr,nq}=verifyTables(docs);
  const tasks=[...board.values()];
  const games=tasks.filter(r=>r[0]!=='T00');
  const complete=games.filter(r=>r[2]==='已完成').length;
  const next=['进行中','阻塞','待验证','未开始'].map(s=>tasks.find(t=>t[2]===s)).find(Boolean);
  const focusLabel=!next?'进度':next[2]==='未开始'?'下一项（未开始）':next[2];
  const focusLink=!next?'#progress':(next[2]==='未开始'?'#plan/':'#progress/')+next[0];
  const {Marked} = markedModule();
  const md = new Marked({gfm:true,async:false});
  let lastGroup='',nav='',html='',links=0;
  for(const [group,id,name,src] of chapters) {
    if(group!==lastGroup)nav+='<h2>'+group+'</h2>';
    lastGroup=group;
    nav+='<a href="#'+id+'">'+name+'</a>';
    const index=chapters.findIndex(c=>c[1]===id);
    const heading=docs[src].split('\n')[0].replace(/^# /,'');
    let body=md.parse(docs[src].replace(/^# [^\n]*\n/,''));
    body=body.replace(/\b(src|href)="([^"]+)"/g,(whole,attr,raw)=>{
      const dest=resolveRef(src,raw);
      if(dest===null)return whole;
      assert(dest===target || dest in docs || exists(dest),src+' 引用缺失 '+dest);
      links++;
      if(attr==='src') {
        const mime=dest.endsWith('.svg')?'image/svg+xml':'image/png';
        return 'loading="lazy" src="data:'+mime+';base64,'+fs.readFileSync(file(dest)).toString('base64')+'"';
      }
      if(chapterByFile.has(dest))return 'href="#'+chapterByFile.get(dest)+'"';
      if(dest===target)return 'href="#home"';
      return 'href="'+htmlEscape(encodeURI(slash(path.relative(path.dirname(file(target)),file(dest)))))+'"';
    }).replaceAll('<table>','<div class="hscroll" tabindex="0"><table>').replaceAll('</table>','</table></div>');
    if(id==='home'){
      body=body.replace(/^<p>[\s\S]*?<\/p>\s*<p>[\s\S]*?<\/p>\s*<p>[\s\S]*?<\/p>/,'');
      html+='<article id="home"><div class="cover"><div><small>雪松镇　 /　项目手册</small><h1>两个人的水晶球</h1><p>从站台的六个音，到玻璃球里的一场雪。</p><a href="#design">阅读双人旅程　→</a></div></div><div class="stats"><a href="#progress"><small>游戏任务已完成</small><b>'+complete+' / '+games.length+'</b></a>';
      html+='<a href="'+focusLink+'"><small>'+focusLabel+'</small><b>'+(next?htmlEscape(next[0]+' · '+next[1]):'任务已完成')+'</b></a><a href="#sync"><small>文件待核对</small><b>'+delta.length+' 项</b></a></div>';
    }else{
      html+='<article hidden id="'+id+'"><div class="eyebrow">'+group+'　/　'+String(index).padStart(2,'0')+'</div><h1>'+htmlEscape(heading)+'</h1>';
    }
    const nextEntry=chapters[(index+1)%chapters.length];
    html+=body+'<footer><a href="'+encodeURI(slash(path.relative(path.dirname(file(target)),file(src))))+'">查看原稿 ↗</a><a href="#'+nextEntry[1]+'">'+nextEntry[2]+'　→</a></footer></article>';
  }
  const cover=fs.readFileSync(file('output/art/01-站台上的四只铃.png')).toString('base64');
  const lastDate=[...board.values()].map(row=>row[3]).sort().at(-1);
  const page=read(template).replace('@@DATE@@',lastDate).replace('@@NAV@@',()=>nav).replace('@@COVER@@',()=>cover).replace('@@BODY@@',()=>html);
  return {docs,page,board,msg:chapters.length+' 章 / '+nr+' 项需求 / '+board.size+' 项任务 / '+nq+' 个用例 / '+links+' 处链接及插图'};
}

function run(mode,args=[]) {
  const old=exists(baseline)?JSON.parse(read(baseline)):{};
  const current=Object.fromEntries(codeFiles().map(p=>[p,digest(p)]));
  let delta=listChanges(old,current);
  if(mode==='--ack'){
    const [task,...requested]=args;
    const board=rows(read('docs/PROGRESS.md'),'T');
    assert(board.has(task)&&board.get(task)[2]!=='未开始','先更新对应任务进度及实际结果');
    const paths=requested.map(p=>rel(file(p)));
    assert(paths.length && paths.every(p=>delta.some(row=>row[0]===p)),'请逐项指定待核对清单中的项目相对路径');
    for(const p of paths){if(Object.hasOwn(current,p))old[p]=current[p];else delete old[p];}
    delta=listChanges(old,current);
  }
  const data=buildDocs(delta);
  if(mode==='--check'){
    assert(exists(syncFile)&&read(syncFile)===data.docs[syncFile],'核对清单过期，请运行文档生成命令');
    assert(exists(target)&&read(target)===data.page,'手册与原稿不同，请重新生成');
    assert(!delta.length,'存在待核对的游戏文件：'+delta.map(r=>r[0]).join(', '));
  }else{
    if(!exists(baseline)||mode==='--ack')write(baseline,JSON.stringify(old,null,2)+'\n');
    write(syncFile,data.docs[syncFile]);
    write(target,data.page);
  }
  console.log((mode==='--check'?'检查通过':'手册已更新')+' · '+data.msg+' · 待核对 '+delta.length);
}
const [op='',...args]=process.argv.slice(2);
if(!['','--watch','--ack','--check'].includes(op))throw new Error('可用参数 --check / --watch / --ack 任务编号 文件...');
if(op==='--watch'){
  console.log('文档监听 · PID '+process.pid+' · '+base);
  let previous='';
  const tick=()=>{try{
    const sig=signature();if(previous===sig)return;
    run('');previous=signature();
  }catch(err){console.error('保留上一版。'+err.message);}};
  tick();setInterval(tick,2000);
}else{run(op,args);}

