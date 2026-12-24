import {$} from '../memories/book.js';

const icons={
  turn:'<path d="M3 11a9 5 0 1 1 2 4m-2 4 1-5 5 1M8 8a6 6 0 0 1 9 0"/>',
  shake:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10l3-1V6m10 12v-3l3-1m-16 0 3 1v3M17 6v3l3 1"/>',
  wind:'<path d="M9 14 4 19l-2-2m5-1-2-2m6-2a4.5 4.5 0 1 1 4-6 4.5 4.5 0 1 1-4 6Z"/><circle cx="10" cy="7" r="1"/><circle cx="17" cy="13" r="1"/>',
  makeCard:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 7 9 6 9-6M3 17l6-6m12 6-6-6"/>',
  enterTown:'<path d="M2 11 12 3l10 8m-17-2v12h14V9M9 21v-7h6v7M16 6V3h3v6"/>',
  inspect:'<circle cx="10" cy="10" r="7"/><path d="M10 7v6M7 10h6m-1 0h1m2 2 6 6"/>',
  pen:'<path d="m4 16-1 5 5-1L21 7l-4-4ZM14 6l4 4"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>';
const tool=(id,text)=>'<button id="'+id+'">'+icon(id)+'<span>'+text+'</span></button>';
export function mount(){
  $('lastSnow').insertAdjacentHTML('beforeend',
    '<section id="case" hidden aria-label="首夜留影">'+
    '<button id="townName" aria-label="一起取名"><span><small id="sealStatus"></small><b id="townLabel"></b></span>'+icon('pen')+'</button>'+
    '<button id="keyHotspot" aria-label="转动黄铜钥匙" title="再听六个音"></button>'+
    '<div id="footing"><div id="whisper" role="status"></div>'+
    '<div id="winterTools" class="pine" role="group" aria-label="水晶球操作">'+
    tool('turn','旋转')+tool('inspect','看近些')+tool('shake','摇雪')+tool('wind','上发条')+tool('makeCard','明信片')+tool('enterTown','回镇续建')+
    '</div><button id="retrySeal" hidden>重试保存</button></div></section>');
  $('returnRack').insertAdjacentHTML('beforebegin',
    '<button class="primary" id="backNight" hidden>看首夜留影</button>'+
    '<section id="icing" hidden><b></b><div><button>圆眼</button><button>眯眼</button><button>星眼</button></div></section>');
  document.body.insertAdjacentHTML('beforeend',
    '<dialog id="naming" class="winterPaper" aria-label="一起取名"><header>给小镇取个名字<button aria-label="收起题签">×</button></header>'+
    '<p id="currentTown"></p><div id="proposed"><small></small><b></b>'+
    '<section><button id="declineName"></button><button id="agreeName">同意这个名字</button></section></div>'+
    '<form><input id="proposedName" maxlength="20" required autocomplete="off" aria-label="新镇名" placeholder="写下镇名，最多 10 个字">'+
    '<button id="sendName">提议</button></form><p id="nameStatus" role="status"></p></dialog>');
}
