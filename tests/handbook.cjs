'use strict';
// 在断网的浏览器上下文中读取现有手册，结果写到标准输出。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {createRequire} = require('node:module');
const local = name => path.resolve(__dirname, '..', name);
const url = name => pathToFileURL(local(name)).href;
let chromium;
try { ({chromium}=require('playwright-core')); }
catch {
  try { ({chromium}=require('playwright')); }
  catch { ({chromium}=createRequire(process.execPath)('playwright')); }
}

// 两轴上同时处在矩形范围内的线段参数有交集，才算经过建筑色块。
function intersects(a,b,box) {
  let from=0, to=1;
  for (const axis of [0,1]) {
    const lo=box[axis], hi=lo+box[axis+2], delta=b[axis]-a[axis];
    if (!delta) {
      if (a[axis]<lo || a[axis]>hi) return false;
      continue;
    }
    const t1=(lo-a[axis])/delta, t2=(hi-a[axis])/delta;
    from=Math.max(from,Math.min(t1,t2));
    to=Math.min(to,Math.max(t1,t2));
  }
  return from<=to;
}

async function checkMap(page) {
  await page.goto(url('docs/assets/town-plan.svg'));
  const data=await page.evaluate(() => {
    const get=selector => document.querySelector(selector);
    const points=el => Array.from(el.points,p=>[p.x,p.y]);
    const box=el => ['x','y','width','height'].map(k=>el[k].baseVal.value);
    const center=el => [el.cx.baseVal.value,el.cy.baseVal.value];
    return {
      world:box(get('#world')), core:box(get('#core')), grid:get('#grid').width.baseVal.value,
      center:center(get('#plaza')), plaza:get('#plaza').r.baseVal.value,
      railCenter:center(get('#rail circle')), rail:get('#rail circle').r.baseVal.value,
      start:center(get('#start')), walk:points(get('#walk')), entry:points(get('#entry')),
      roads:Array.from(document.querySelectorAll('#roads polyline'),points),
      buildings:Array.from(document.querySelectorAll('#buildings rect'),box)
    };
  });
  const scale=data.grid/30;
  const meters=([x,y])=>[(x-data.center[0])/scale,(y-data.center[1])/scale];
  const bounds=([x,y,w,h])=>[...meters([x,y]),w/scale,h/scale];
  assert.deepEqual(bounds(data.world),[-150,-150,300,300]);
  assert.deepEqual(bounds(data.core),[-90,-90,180,180]);
  assert.deepEqual(data.railCenter,data.center);
  assert.equal(data.rail/scale,132);
  assert.equal(data.plaza*2/scale,46);
  assert.deepEqual(data.start,data.walk[0]);
  assert.deepEqual(data.start,data.walk.at(-1));
  assert.deepEqual(data.start,data.entry[0]);
  assert(data.roads.length && data.buildings.length);
  for (const line of [data.walk,...data.roads]) {
    for (let i=1;i<line.length;i++) {
      for (const box of data.buildings) {
        assert(!intersects(line[i-1],line[i],box),'路线经过示意建筑 '+box.join(','));
      }
    }
  }
  const walk=data.walk.map(meters), entry=data.entry.map(meters);
  // 中线最后一段南北向穿越广场，入口计时只到南缘。
  const edge=data.plaza/scale;
  assert(entry.at(-2)[0]===0 && entry.at(-2)[1]>edge && entry.at(-1)[0]===0 && entry.at(-1)[1]<edge);
  entry[entry.length-1]=[0,edge];
  const length=points=>points.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-points[i][0],z-points[i][1]),0);
  const walkM=length(walk), entryM=length(entry), railM=2*Math.PI*data.rail/scale;
  const world=fs.readFileSync(local('docs/WORLD.md'),'utf8');
  for (const points of [entry,walk]) assert(world.includes(points.map(p=>'('+p.join(',')+')').join(' → ')),'WORLD 路线坐标与图面不同');
  for (const n of [entryM,walkM,railM]) assert(world.includes(n.toFixed(1)+' m'),'WORLD 缺少量距 '+n.toFixed(1));
  return {entryM,walkM,railM,at2_5mps:{entrySeconds:entryM/2.5,walkSeconds:walkM/2.5},
    buildingCount:data.buildings.length,roadCount:data.roads.length,centerlineIntersections:0};
}

async function checkBook(page,width,height) {
  await page.setViewportSize({width,height});
  await page.goto(url('output/雪松镇项目手册.html'));
  const chapters=await page.locator('nav a').evaluateAll(links=>links.map(a=>a.hash.slice(1)));
  assert(chapters.length>=18);
  assert.deepEqual(await page.locator('article').evaluateAll(nodes=>nodes.map(n=>n.id)),chapters);
  let images=0;
  for (const id of chapters) {
    await page.evaluate(key=>{ location.hash=key; },id);
    const article=page.locator('article#'+id);
    await article.waitFor({state:'visible'});
    images+=await article.locator('img').evaluateAll(async imgs=>{
      for (const img of imgs) { img.loading='eager'; await img.decode(); }
      return imgs.length;
    });
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,width+' 溢出 '+id);
  }
  assert(images>=5);
  const click=selector=>page.locator(selector).click();
  const jump=async (selector,target)=>{
    await click(selector);
    await page.locator('#'+target+'.chosen').waitFor({state:'visible'});
  };
  await click('#evidence footer a[href="#home"]');
  const focus=page.locator('.stats a').nth(1);
  const href=await focus.getAttribute('href');
  await focus.click();
  if(href.includes('/'))await page.locator(href.replace('/','-')+'.chosen').waitFor({state:'visible'});
  const menu=async()=>{ if(await page.locator('#menu').isVisible()) await click('#menu'); };
  await menu();
  await page.fill('#search','没有这个章节_00');
  assert(await page.isVisible('#noResults'));
  await page.fill('#search','米制');
  await click('nav a[href="#world"]');
  await click('#world img');
  await click('#preview');
  assert(await page.isVisible('#preview.large'));
  await click('#close');
  assert(!(await page.isVisible('#zoom')));
  await menu();
  await page.fill('#search','');
  await click('nav a[href="#progress"]');
  await jump('#progress-T06 a[href="#plan/T06"]','plan-T06');
  await jump('#plan-T06 a[href="#prd/R06"]','prd-R06');
  await jump('#prd-R06 a[href="#qa/Q10"]','qa-Q10');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T07 a[href="#plan/T07"]','plan-T07');
  await jump('#plan-T07 a[href="#prd/R08"]','prd-R08');
  await jump('#prd-R08 a[href="#qa/Q12"]','qa-Q12');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T08 a[href="#plan/T08"]','plan-T08');
  await jump('#plan-T08 a[href="#prd/R09"]','prd-R09');
  await jump('#prd-R09 a[href="#qa/Q13"]','qa-Q13');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T09 a[href="#plan/T09"]','plan-T09');
  await jump('#plan-T09 a[href="#prd/R10"]','prd-R10');
  await jump('#prd-R10 a[href="#qa/Q14"]','qa-Q14');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T10 a[href="#plan/T10"]','plan-T10');
  await jump('#plan-T10 a[href="#prd/R11"]','prd-R11');
  await jump('#prd-R11 a[href="#qa/Q15"]','qa-Q15');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T11 a[href="#plan/T11"]','plan-T11');
  await jump('#plan-T11 a[href="#prd/R12"]','prd-R12');
  await jump('#prd-R12 a[href="#qa/Q17"]','qa-Q17');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T12 a[href="#plan/T12"]','plan-T12');
  await jump('#plan-T12 a[href="#prd/R06"]','prd-R06');
  await jump('#prd-R06 a[href="#qa/Q08"]','qa-Q08');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T13 a[href="#plan/T13"]','plan-T13');
  await jump('#plan-T13 a[href="#prd/R14"]','prd-R14');
  await jump('#prd-R14 a[href="#qa/Q21"]','qa-Q21');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T15 a[href="#plan/T15"]','plan-T15');
  await jump('#plan-T15 a[href="#prd/R13"]','prd-R13');
  await jump('#prd-R13 a[href="#qa/Q23"]','qa-Q23');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T16 a[href="#plan/T16"]','plan-T16');
  await jump('#plan-T16 a[href="#prd/R14"]','prd-R14');
  await jump('#prd-R14 a[href="#qa/Q24"]','qa-Q24');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T17 a[href="#plan/T17"]','plan-T17');
  await jump('#plan-T17 a[href="#prd/R13"]','prd-R13');
  await jump('#prd-R13 a[href="#qa/Q25"]','qa-Q25');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T18 a[href="#plan/T18"]','plan-T18');
  await jump('#plan-T18 a[href="#prd/R13"]','prd-R13');
  await jump('#prd-R13 a[href="#qa/Q26"]','qa-Q26');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T19 a[href="#plan/T19"]','plan-T19');
  await jump('#plan-T19 a[href="#prd/R13"]','prd-R13');
  await jump('#prd-R13 a[href="#qa/Q27"]','qa-Q27');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T20 a[href="#plan/T20"]','plan-T20');
  await jump('#plan-T20 a[href="#prd/R13"]','prd-R13');
  await jump('#prd-R13 a[href="#qa/Q28"]','qa-Q28');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T21 a[href="#plan/T21"]','plan-T21');
  await jump('#plan-T21 a[href="#prd/R13"]','prd-R13');
  await jump('#prd-R13 a[href="#qa/Q29"]','qa-Q29');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T22 a[href="#plan/T22"]','plan-T22');
  await jump('#plan-T22 a[href="#prd/R13"]','prd-R13');
  await jump('#prd-R13 a[href="#qa/Q30"]','qa-Q30');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T23 a[href="#plan/T23"]','plan-T23');
  await jump('#plan-T23 a[href="#prd/R15"]','prd-R15');
  await jump('#prd-R15 a[href="#qa/Q31"]','qa-Q31');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T24 a[href="#plan/T24"]','plan-T24');
  await jump('#plan-T24 a[href="#prd/R16"]','prd-R16');
  await jump('#prd-R16 a[href="#qa/Q32"]','qa-Q32');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T25 a[href="#plan/T25"]','plan-T25');
  await jump('#plan-T25 a[href="#prd/R17"]','prd-R17');
  await jump('#prd-R17 a[href="#qa/Q33"]','qa-Q33');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T26 a[href="#plan/T26"]','plan-T26');
  await jump('#plan-T26 a[href="#prd/R18"]','prd-R18');
  await jump('#prd-R18 a[href="#qa/Q34"]','qa-Q34');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T27 a[href="#plan/T27"]','plan-T27');
  await jump('#plan-T27 a[href="#prd/R19"]','prd-R19');
  await jump('#prd-R19 a[href="#qa/Q35"]','qa-Q35');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T28 a[href="#plan/T28"]','plan-T28');
  await jump('#plan-T28 a[href="#prd/R20"]','prd-R20');
  await jump('#prd-R20 a[href="#qa/Q36"]','qa-Q36');
  await menu();
  await click('nav a[href="#progress"]');
  await jump('#progress-T29 a[href="#plan/T29"]','plan-T29');
  await jump('#plan-T29 a[href="#prd/R21"]','prd-R21');
  await jump('#prd-R21 a[href="#qa/Q37"]','qa-Q37');
  return {width,height,chapters:chapters.length,images,overflow:0,focus:href,search:true,zoom:true,trace:'T06 → R06 → Q10 / T07 → R08 → Q12 / T08 → R09 → Q13 / T09 → R10 → Q14 / T10 → R11 → Q15 / T11 → R12 → Q17 / T12 → R06 → Q08 / T13 → R14 → Q21 / T15 → R13 → Q23 / T16 → R14 → Q24 / T17 → R13 → Q25 / T18 → R13 → Q26 / T19 → R13 → Q27 / T20 → R13 → Q28 / T21 → R13 → Q29 / T22 → R13 → Q30 / T23 → R15 → Q31 / T24 → R16 → Q32 / T25 → R17 → Q33 / T26 → R18 → Q34 / T27 → R19 → Q35 / T28 → R20 → Q36 / T29 → R21 → Q37'};
}

async function main() {
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try {
    const page=await browser.newPage({offline:true});
    page.setDefaultTimeout(5000);
    const errors=[], network=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    const map=await checkMap(page);
    const views=[];
    for (const [w,h] of [[1440,950],[844,390],[390,844]]) views.push(await checkBook(page,w,h));
    assert.deepEqual(errors,[]);
    assert.deepEqual(network,[]);
    console.log(JSON.stringify({edge:browser.version(),offline:true,map,views,errors,network},null,2));
  } finally { await browser.close(); }
}
main().catch(err=>{console.error(err);process.exitCode=1;});
