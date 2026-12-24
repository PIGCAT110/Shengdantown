import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {shellRate} from '../src/corner/winter-audio.js';
import {plazaShells,plazaScore,trainScore,shellTrack} from '../src/story/shell-score.js';

const cues=JSON.parse(readFileSync('assets/winter43.json'));
function run(score,seconds,hz=30){
  const play=shellTrack(score),sounds=[];
  for(let j=0;j<=seconds*hz;j++)play(j/hz,(kind,volume,pan,late)=>{
    sounds.push({kind,volume,pan,at:j/hz-late});
  });
  return sounds;
}
test('T43 音频片段按连续区间解码，脚步与火星有独立变化',()=>{
  let end=0;
  for(const [from,len] of Object.values(cues)){
    assert.ok(from-end>.05);
    assert.ok(len>.1&&len<3);
    end=from+len;
  }
  assert.equal(Object.keys(cues).length,16);
  assert.equal(Object.keys(cues).filter(s=>s.startsWith('boot')).length,6);
  assert.ok(cues.wand0&&cues.wand1&&cues.wand2&&cues.scuff&&cues.scuff2);
  assert.ok(readFileSync('assets/winter43.mp3').length<300000);
});
test('T43 广场五束跟随画面，不重复升空，主爆鸣只保留一次长尾',()=>{
  for(const hz of [15,30,60,120]){
    const all=run(plazaScore,6,hz),blossoms=all.filter(s=>s.kind!=='lift');
    assert.equal(all.length,7);
    assert.equal(blossoms.length,5);
    assert.deepEqual(blossoms.map(s=>s.at),plazaShells.map(s=>s[0]));
    assert.equal(blossoms.filter(s=>s.kind==='bloom').length,1);
    assert.ok(Math.abs(all[0].at+.94-blossoms[0].at)<.001);
    assert.ok(blossoms[0].pan<0&&blossoms[1].pan>0);
    for(const s of all)assert.ok(cues[s.kind]&&s.volume<=.45);
  }
});
test('T43 两人同放分开计时，长帧和回前台不补过去的音',()=>{
  const first=shellTrack(plazaScore),next=shellTrack(plazaScore),history=[];
  const push=name=>history.push(name);
  first(.16,push);first(.16,push);next(.16,push);
  assert.deepEqual(history,['lift','lift']);
  first(2.65,push);next(2.18,null);next(2.19,push);
  assert.equal(history.length,2);
  first(3.05,push);first(3.01,push);first(6,push);
  assert.deepEqual(history,['lift','lift','fan']);
});
test('T43 夜车七组爆音包含三处主图案，终场余音在回站前收住',()=>{
  const all=run(trainScore,9,24),bursts=all.filter(s=>s.kind!=='lift');
  assert.equal(bursts.length,7);
  for(const t of [2.27,3.95,5.63])assert.ok(bursts.some(s=>s.at===t));
  for(const s of all)assert.ok(s.at+cues[s.kind][1]/shellRate(s.kind,true,0)+.18<9);
});
