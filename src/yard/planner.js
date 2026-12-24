import {lands,types} from './sites.js';
import {picture} from './shelf.js';
import {families,scenes,overview,suggestedSpot,preview,lampLinks} from './streets.js';

const $=id=>document.getElementById(id);
const tabs=['全部',...Object.keys(families)];
export function planner({stage,people,place,focus,visit,note,signal}){
  const drawer=$('items');
  let town,report,area=2,category='全部',stamp='',repeat=false;
  $('box').insertAdjacentHTML('beforebegin','<nav id="families" class="pine" aria-label="物件分类">'+
    tabs.map(s=>'<button type="button">'+s+'</button>').join('')+'</nav>');
  $('workshop').insertAdjacentHTML('beforeend',
    '<button id="journal" class="pine">街景册</button><button id="tryNight" class="pine">看夜景</button>');
  $('toolRow').insertAdjacentHTML('beforeend','<button id="repeatProp" aria-pressed="false" title="沿当前方向继续试摆同款，每件单独确认">连放</button>');
  document.body.insertAdjacentHTML('beforeend','<dialog id="townBook" aria-labelledby="townBookName">'+
    '<header><div><small id="townBookCount"></small><h2 id="townBookName">街景册</h2></div>'+
    '<button id="bookClose" aria-label="关闭街景册">×</button></header><p>在主物件周围 7 米内摆齐两种搭配。花丛、灯条和路灯都能换款。移开后可以重搭。</p>'+
    '<div id="projects"></div><p>小窍门　相隔 3～8 米的路灯遇到彼此，会自动牵起灯串。中间要留空。</p></dialog>');
  const panel=$('townBook');
  panel.addEventListener('keydown',e=>e.stopPropagation());
  panel.addEventListener('click',e=>{if(e.target===panel)panel.close();});
  signal.addEventListener('abort',()=>panel.remove(),{once:true});
  $('bookClose').onclick=()=>panel.close();
  $('journal').onclick=()=>{render();panel.showModal();panel.scrollTop=0;};
  $('tryNight').onclick=()=>{
    const night=document.querySelector('[data-time="2"]').getAttribute('aria-pressed')==='true';
    document.querySelector(night?'[data-time="0"]':'[data-time="2"]').click();
    $('tryNight').textContent=night?'看夜景':'看白天';
  };
  function toggle(v){
    repeat=v;$('repeatProp').setAttribute('aria-pressed',String(v));
  }
  $('repeatProp').onclick=()=>{
    toggle(!repeat);
    note(repeat?'连放已开 · 放好后试摆下一件，取消即停':'已关闭连放');
  };
  const buttons=[...$('families').children];
  function select(name,reset=true){
    category=name;
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.textContent===name));
    for(const b of drawer.children){
      const k=b.dataset.kind;
      b.hidden=(name!=='全部'&&!families[name].includes(k))||
        (types[k].prize&&!town.free&&!town.prizes?.includes(k));
    }
    if(reset){drawer.scrollLeft=0;drawer.scrollTop=0;}
  }
  for(const b of buttons)b.onclick=()=>select(b.textContent);
  function render(){
    $('townBookCount').textContent=lands[area].name+'　'+report.completed[area]+' / 6　·　全镇 '+report.total+' / 18';
    $('projects').replaceChildren();
    report.areas[area].forEach(s=>{
      const card=document.createElement('button');
      card.type='button';card.dataset.scene=s.anchor;
      const goals=[[s.anchor],...s.needs];
      const missing=goals.findIndex((group,k)=>k?!s.found[k-1]:!s.center);
      const next=goals[missing]?.[0];
      card.classList.toggle('achieved',s.done);
      card.innerHTML=picture(s.anchor)+'<span><b>'+s.name+'</b><small>'+s.reward+'</small></span>'+
        '<strong>'+(s.done?'✓ 去看看':s.count+' / 3')+'</strong><span class="parts">'+
        goals.map((g,k)=>{
          const found=k?s.found[k-1]:s.center;
          const text=found?'✓ '+types[found.kind].name:types[g[0]].name;
          return '<i class="'+(found?'got':'')+'" title="'+g.map(v=>types[v].name).join(' 或 ')+'">'+text+'</i>';
        }).join('')+'</span><em>'+(s.done?'到跟前看看':'试摆'+types[next].name)+'　→</em>';
      card.onclick=()=>{
        panel.close();
        if(s.done){focus(s.center);visit(s.center);return;}
        const anchor=s.center||lands[area];
        const point=suggestedSpot(town.items,next,anchor,people());
        toggle(false);
        focus(s.center||point||anchor);
        if(!point){note('附近没有空位，挪一下布置再试吧');return;}
        place(point);
      };
      $('projects').append(card);
    });
  }
  function update(next,prizes){
    const key=next.version+'|'+(prizes||[]).join();
    if(key===stamp)return;
    if(!town&&next.free){
      // Keep favourite buildings in reach and show new street pieces without scrolling.
      const front=['shop','snowman','festoon','roses','avenue','bench','starTree','sled',
        'fir','cocoa','stage','cabin','bunny','gifts'];
      drawer.prepend(...front.map(k=>drawer.querySelector('[data-kind="'+k+'"]')));
    }
    stamp=key;town={...next,prizes};
    select(category,false);
    if(!town.free)return;
    const old=report;report=overview(town.items);
    if(panel.open)render();
    if(old)for(const [i,row] of report.areas.entries()){
      const fresh=row.find((s,n)=>s.done&&!old.areas[i][n].done);
      if(fresh)return lands[i].name+' · '+fresh.reward;
    }
  }
  function draw(plot,tool,draft,available,whole){
    area=plot;const free=!!town?.free;
    $('families').hidden=tool!=='stock';
    $('journal').hidden=!free||!!draft||tool!=='stock';
    $('tryNight').hidden=!free;
    $('repeatProp').hidden=!free||tool!=='stock';
    $('journal').disabled=!available;
    if(free){
      $('journal').textContent='街景册 '+report.completed[plot]+'/6';
      $('tryNight').textContent=document.querySelector('[data-time="2"]').getAttribute('aria-pressed')==='true'?'看白天':'看夜景';
    }
    stage.guide(null);
    if(!draft||!free||!draft.kind||whole)return;
    const change=preview(town.items,draft,plot);
    if(['lamp','avenue'].includes(draft.kind)&&!draft.packed&&!change?.done){
      const candidates=town.items.filter(o=>o.id!==draft.id).concat(draft);
      const count=lampLinks(candidates).filter(({a,b})=>a===draft||b===draft).length;
      if(count&&!change?.removed)return '放好后会连起 '+count+' 段灯串';
      if(!change)return '路灯间距 3～8 米，自动连灯';
    }
    if(change){stage.guide(change.center,change.done);return change.text;}
    if(scenes.some(s=>s.needs.some(g=>g.includes(draft.kind)))&&!draft.packed){
      const s=scenes.find(s=>s.needs.some(g=>g.includes(draft.kind)));
      return '试试放在'+types[s.anchor].name+'附近 · '+s.name;
    }
  }
  function close(){panel.close();stage.guide(null);toggle(false);}
  return {draw,update,close,stop:()=>toggle(false),get repeat(){return repeat;},get summary(){return report?.completed;}};
}
