import {recordFor} from './solo.js';

const games=[
  ['stage','乐台接拍','选鼓点，接两段铃声，再跟上十二音加速尾奏','<path d="M14 31V12l20-5v20M14 18l20-5"/><ellipse cx="9" cy="32" rx="5" ry="4"/><ellipse cx="29" cy="28" rx="5" ry="4"/>'],
  ['cocoa','可可亭配杯','照单选杯、倒壶、落糖，最后一杯叠两层','<path d="M5 17h25v9a10 10 0 0 1-10 10h-5A10 10 0 0 1 5 26ZM31 19q12 0 4 8l-6 2M12 12c4-3-3-4 1-8m8 8c4-3-3-4 1-8"/>'],
  ['match','集市连连看','两拐内连满十二对，按订单送货冲连击','<path d="M9 20v-9h22v9M9 24l7 7-7 7-7-7Zm22 0 7 7-7 7-7-7Z"/><circle cx="20" cy="11" r="3"/>'],
  ['roof','屋顶跳一跳','迎风飞越九段屋脊，挑战三颗屋檐星','<path d="m2 22 11-9 10 9M6 21v15h14V21m8 9 5-4 6 4M30 7l2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z"/>']
];

export function fairMenu(start,cooperate){
  const d=document.createElement('dialog');
  d.id='menu42';d.setAttribute('aria-labelledby','title42');
  d.innerHTML='<header><small>雪松镇　 /　冬夜集市</small><h2 id="title42">单人小游戏</h2><button data-close aria-label="回镇">×</button></header>'+
    '<div class="mode42"><button data-level="1">星光挑战</button><button data-level="0">悠闲练习</button></div>'+
    '<div class="list42">'+games.map(([key,name,desc,svg])=>'<button data-solo="'+key+'"><svg viewBox="0 0 42 42" aria-hidden="true">'+svg+'</svg><b>'+name+'</b><span>'+desc+'</span><small></small></button>').join('')+'</div>'+
    '<footer><span></span><button data-together>双人筹备</button></footer>';
  document.body.append(d);
  let trial=true;
  function refresh(){
    for(const b of d.querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',String(!!+b.dataset.level===trial));
    for(const b of d.querySelectorAll('[data-solo]')){
      const info=games.find(g=>g[0]===b.dataset.solo);
      const easy={stage:'按亮起的音符自由敲击，完整演奏十二音尾曲',cocoa:'选杯选糖，轻点倒壶和落糖，叠好双层糖',match:'不限时找齐十二对，练习绕外圈和接订单',roof:'慢速蓄力，练习九次跳跃和三次摘星'};
      b.querySelector('span').textContent=trial?info[2]:easy[b.dataset.solo];
      const best=recordFor(b.dataset.solo,!trial);
      b.querySelector('small').textContent=best?.points?'★'.repeat(best.medal)+'　最佳 '+best.points+' 分':'开始游玩　›';
    }
    d.querySelector('footer span').textContent=trial?'成绩记在本机，双人印章由两人一起收集。':'放宽节拍和落点，自动定量，货架不限时。';
  }
  function open(together){
    refresh();
    d.querySelector('[data-together]').hidden=!together;
    if(!d.open)d.showModal();
  }
  d.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-level')){trial=!!+b.dataset.level;refresh();return;}
    d.close();
    if(b.dataset.solo)start(b.dataset.solo,trial);
    else if(b.hasAttribute('data-together'))cooperate();
  };
  return {open,close:()=>d.close()};
}
