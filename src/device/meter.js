import {advent,life,playing,together,clay,noel,solstice,hearth} from '../advent/enabled.js';
import {historyBin,qualityName} from './budget.js';
import {transitionSamples} from '../solstice/warm.js';

const $=id=>document.getElementById(id);
const choices=['low','fine','reduce','largePrint'];
import {frost,ridge,rink,recital} from '../advent/enabled.js';
const prefs=recital?'cedar.t26.display':rink?'cedar.t25.display':ridge?'cedar.t24.display':frost?'cedar.t23.display':hearth?'cedar.t22.display':solstice?'cedar.t21.display':noel?'cedar.t20.display':clay?'cedar.t19.display':together?'cedar.t18.display':playing?'cedar.t17.display':life?'cedar.t16.display':advent?'cedar.t15.display':'cedar.t13.display';
export function preferences(hdr,view){
  const coarse=matchMedia('(pointer:coarse)').matches;
  $('settings').insertAdjacentHTML('afterbegin','<label>放大正文<input id="largePrint" type="checkbox"></label>');
  $('settings').insertAdjacentHTML('beforeend',
    '<details id="meter"><summary>查看本机性能</summary><output id="readout"></output>'+
    '<p>按场景记录本页帧间隔。切到后台会暂停。记录只留在本页，不含昵称、邀请和信件。</p>'+
    '<button id="saveStats" class="primary">保存本机记录</button></details>');
  $('low').checked=coarse;
  $('fine').checked=hdr&&!coarse;
  try{
    const saved=JSON.parse(sessionStorage.getItem(prefs));
    for(const id of choices)if(typeof saved?.[id]==='boolean')$(id).checked=saved[id];
  }catch{/* Private windows may not allow session storage. */}
  function apply(){
    view.reduce=$('reduce').checked;
    document.body.classList.toggle('largePrint',$('largePrint').checked);
    $('fine').disabled=$('low').checked||!hdr;
    if(!hdr)$('fine').checked=false;
  }
  for(const id of choices)$(id).addEventListener('change',()=>{
    apply();
    try{sessionStorage.setItem(prefs,JSON.stringify(Object.fromEntries(choices.map(k=>[k,$(k).checked]))));}catch{}
  });
  apply();
  return coarse;
}

// Fixed histogram per pass and quality. Never store the room snapshot,
// identity, strokes, camera images or a URL in the exported data.
export function meter({renderer,sound,scene,signal,gameBoard},getStats){
  const rows=new Map(),peak={};
  const spans=solstice?transitionSamples():null;
  const current=()=>qualityName($('low').checked,$('fine').checked);
  let previous=0,paintAt=0,hidden=0,loaded=0;
  // Track the scene roots submitted to this renderer without retaining them.
  const roots=new WeakSet([scene]);
  let sceneCount=1;
  const render=renderer.render;
  renderer.render=function(world,camera){
    if(world.isScene&&!roots.has(world)){roots.add(world);sceneCount++;}
    return render.call(this,world,camera);
  };
  const changes=[];
  function change(){
    previous=0;
    if(changes.length===24)changes.shift();
    changes.push({ms:Math.round(performance.now()),width:innerWidth,height:innerHeight,quality:current()});
  }
  function report(){
    const {size,sampling,low,memory,shadowSize}=getStats();
    return {version:recital?26:rink?25:ridge?24:frost?23:hearth?22:solstice?21:advent?15:13,firstFrameMs:loaded,quality:current(),size,sampling,shadowSize,low,
      ...(spans?{warmMs:gameBoard.warmMs,transitions:spans.events}:{}),
      touch:matchMedia('(pointer:coarse)').matches,dpr:devicePixelRatio,changes,hidden,scenes:sceneCount,
      memory:{...memory,voices:sound.state.live},peak,
      samples:Object.fromEntries(Array.from(rows,([k,v])=>[k,v.summary()]))};
  }
  function save(){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(report(),null,2)],{type:'application/json'}));
    a.download=recital?'雪松镇-T26-本机记录.json':rink?'雪松镇-T25-本机记录.json':ridge?'雪松镇-T24-本机记录.json':frost?'雪松镇-T23-本机记录.json':hearth?'雪松镇-T22-本机记录.json':solstice?'雪松镇-T21-本机记录.json':noel?'雪松镇-T20-本机记录.json':clay?'雪松镇-T19-本机记录.json':together?'雪松镇-T18-本机记录.json':playing?'雪松镇-T17-本机记录.json':life?'雪松镇-T16-本机记录.json':advent?'雪松镇-T15-本机记录.json':'雪松镇-T13-本机记录.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  $('saveStats').onclick=save;
  window.townMeter=report;
  change();
  for(const id of ['low','fine'])$(id).addEventListener('change',change,{signal});
  window.addEventListener('resize',change,{signal});
  document.addEventListener('visibilitychange',()=>{
    previous=0;if(document.hidden)hidden++;
  },{signal});
  return (begin,submit,submitted,place)=>{
    const t=performance.now();
    if(!loaded)loaded=Math.round(t);
    if(document.hidden){previous=0;return;}
    const classes=document.body.classList;
    const stage=classes.contains('riding')?(gameBoard.rideStep===4?'林间夜行':'夜车'):
      classes.contains('displayNight')?'首夜':classes.contains('unfold')?'揭晓':
      classes.contains('rink')?'星光冰场':classes.contains('ridge')?'林间雪道':
      classes.contains('aloft')?'钟楼':classes.contains('building')?'建造':'街区';
    const key=stage+' · '+current();
    if(!rows.has(key))rows.set(key,historyBin());
    if(previous)rows.get(key).push(t-previous);
    if(spans)spans.record($('dispatch')?.open?'检票':stage,place,previous,begin,submit,submitted,t,renderer.info);
    previous=t;
    const {memory,render,programs}=renderer.info;
    peak.calls=Math.max(peak.calls||0,render.calls);
    peak.triangles=Math.max(peak.triangles||0,render.triangles);
    peak.geometries=Math.max(peak.geometries||0,memory.geometries);
    peak.textures=Math.max(peak.textures||0,memory.textures);
    peak.programs=Math.max(peak.programs||0,programs.length);
    if(t-paintAt>500&&$('meter').open&&$('panel').open){
      paintAt=t;
      $('readout').textContent=Array.from(rows,([k,v])=>{
        const q=v.summary();return k+'　P95 '+q.p95+' ms　最长 '+Math.round(q.max)+' ms';
      }).join('\n');
    }
  };
}
