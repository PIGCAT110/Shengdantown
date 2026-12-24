import {icon} from '../visit/icons.js';
import {types,lands} from './sites.js';
const $=id=>document.getElementById(id);
import {decorIcons} from './decor-icons.js';
const motifs={...decorIcons,
  stage:'<path fill="#bb4430" d="M7 14h34v24Q24 46 7 38Z"/><path fill="none" stroke="#fac970" stroke-width="3" d="m8 18 7 20 9-20 9 20 7-20"/><ellipse fill="#ffe4b2" cx="24" cy="14" rx="18" ry="6"/><path d="M24 15 38 1" stroke-width="4"/>',
  cocoa:'<circle cx="36" cy="25" r="8" fill="none" stroke-width="5"/><path fill="#ae3a2c" d="M5 13h30v19Q23 50 5 32Z"/><ellipse fill="#754024" stroke="#fff4d9" stroke-width="3" cx="20" cy="14" rx="16" ry="5"/><path fill="#fff" d="m20 23 7 5-7 6-7-6Z"/>',
  lounger:'<path stroke-width="5" d="M8 14v25m31-25v25"/><path fill="#187264" d="M5 10h38v13H5zM5 23h38l3 12H2Z"/><path fill="#f2b054" d="M27 10h9l3 25H27Z"/>',
  hearth:'<path fill="#b76547" d="M4 14h40v28H4Z"/><path d="M2 12h44" stroke-width="6"/><path fill="#462d25" d="M12 40V23h24v17Z"/><path fill="#ffc55b" d="M16 38 23 21l9 17Z"/>',
  wreath:'<circle cx="24" cy="24" r="15" fill="none" stroke="#1c5943" stroke-width="10"/><path fill="#bb3521" d="M10 5 36 17V4L10 17Z"/>',
  fox:'<path fill="#df7928" d="M4 4 18 15h12L44 4l-2 26-18 13L6 30Z"/><path stroke-width="4" d="M13 24h6m10 0h6m-14 9h6"/>',
  shop:'<path fill="#bd733b" d="M7 42V20L24 6l17 14v22Z"/><path fill="#fff8e3" d="M2 20 20 4q4-4 8 0l18 16-4 4L24 9 6 24Z"/><path fill="#ffc35f" d="M11 28h9v9h-9zm17 0h9v9h-9z"/><path fill="#174839" d="M20 42V31a4 4 0 1 1 8 0v11Z"/><circle fill="#ffdc83" cx="24" cy="16" r="3.4"/><path fill="#bc352a" d="M6 21h36l3 6H3Z"/><path d="M13 22l-1 4m9-4v4m7-4v4m7-4 1 4" stroke="#ffebc0" stroke-width="4"/>',
  cabin:'<path fill="#b86630" d="M8 42V22L24 6l16 16v20Z"/><path fill="#a64529" d="M32 4h6v15h-6Z"/><path fill="#2c634e" d="M1 25 24 2l23 23-6 2-17-17L7 27Z"/><path d="M4 22 24 2l20 20" stroke="#fff7eb" stroke-width="5" fill="none"/><path fill="#6c361e" d="M14 42V31a5 5 0 0 1 10 0v11Z"/><path fill="#ffd777" d="M27 26h9v10h-9zm-7-10h8v6h-8Z"/>',
  fir:'<path fill="#7e4b29" d="M20 30h8v13h-8Z"/><path fill="#23523e" d="M24 2 11 20l5-1L6 31h7L3 39q21 5 42 0L35 30l7 1-10-12 5 1Z"/><path fill="#fff7eb" d="m24 2-11 14 5 1 6-3 8 3 3-1ZM19 20l-8 7 7 1 6-3 7 3 6-1-8-7-5 2ZM15 30 7 37l10-1 7-3 4 2 11 2-7-7-8 2Z" stroke="none"/>',
  lamp:'<path fill="#2a503e" d="M19 43h10l-3-6V21h-4v16zM12 12l12-9 12 9Z"/><path fill="#ffbd55" d="M14 13h20l-3 13H17z"/><path fill="#fff1a8" stroke="none" d="M21 14h6v10h-6Z"/><path d="M17 26h14M24 1v4M14 43h20" stroke-width="3"/><path fill="#c33628" d="m24 30-9-4v8l9-3 9 4v-9Z"/>',
  stand:'<path fill="#a2693f" d="M7 10h4v30H7zm30 0h4v30h-4Z"/><path fill="#214d3c" d="M4 28h40v14H4Z"/><path fill="#2d6950" d="M8 6h32l6 12q-6 5-11 0-6 5-11 0-6 5-11 0-5 5-11 0Z"/><path d="m14 7-3 11m14-11-1 11M35 7l2 11" stroke="#fff6da" stroke-width="5"/><path fill="#e85c39" d="M16 20h10v8H16Z"/><circle cx="24" cy="35" r="5" fill="#edc271"/>',
  bench:'<path stroke-width="4.5" d="M10 15v24m28-24v24"/><path fill="#2c6954" d="M4 12h40v11H4zM4 26h40l3 7H1Z"/><path fill="#b93830" d="M29 26h8v11h-8Z"/><path d="M6 12h36" stroke="#fff8ed" stroke-width="4"/>',
  den:'<path fill="#ad5a2d" d="M6 40V24L24 8l18 16v16Z"/><path fill="#b8362c" d="M1 24 24 4l23 20-5 3-18-14L6 27Z"/><path fill="#502b1d" d="M14 39V24l6 3q4-2 8 0l6-3v15Z"/><ellipse fill="#e39c45" cx="24" cy="39" rx="12" ry="3"/>',
  gifts:'<path fill="#bd382c" d="M8 18h32v24H8Z"/><path fill="#29614b" d="M5 14h38v9H5Z"/><path fill="#ffc364" d="M21 42V14C0 14 16-8 24 13c8-21 24 1 3 1v28Z"/>'
};
export function picture(kind){
  return '<svg class="toy" aria-hidden="true" viewBox="0 0 48 48"><g stroke="#6d391d" stroke-width="1.42" stroke-linejoin="round">'+motifs[kind]+'</g></svg>';
}
const button=(id,text,art='',extra='')=>'<button id="'+id+'" type="button" '+extra+'>'+(art?icon(art):'')+text+'</button>';
export function shelf(){
  $('ui').insertAdjacentHTML('beforeend',
    '<div id="startYard" class="pine">'+button('openBuild','建造','hammer')+button('seeOther','同伴提议','flag')+button('inviteMate','邀请同伴','person')+'</div>'+
    '<div id="workshop" hidden>'+
    '<div id="placesTab" class="paperCard">'+button('prevPlot','‹','','aria-label="上一个地块"')+
    '<button id="locate"><small id="address"></small><b id="landName"></b></button>'+button('nextPlot','›','','aria-label="下一个地块"')+'</div>'+
    '<div id="planTools" class="pine">'+button('spinMap','','right','aria-label="转动相机"')+button('zoomIn','','add','aria-label="放大街区"')+
    button('zoomOut','','sub','aria-label="缩小街区"')+button('finishBuild','收工','back')+'</div>'+
    '<div id="otherAction" class="pine" hidden>'+button('partnerPlan','')+'</div>'+
    '<div id="shelf"><div class="paperCard" id="box">'+
    '<div id="items">'+Object.entries(types).filter(([,t])=>(!t.decor||typeof __RECITAL__!=='undefined'&&__RECITAL__)&&(!t.fair||document.body.classList.contains('fair'))).map(([k,t])=>'<button data-kind="'+k+'" title="'+t.category+' · '+t.name+'">'+picture(k)+t.name+'</button>').join('')+'</div>'+
    '<div id="stockList" hidden></div></div>'+
    '<div id="toolRow" class="pine">'+button('stock','木箱','hammer')+button('bag','<span></span>','bag')+button('plant','插旗','flag')+button('undo','撤回','left')+'</div></div>'+
    '<div id="decide" hidden><div class="paperCard" id="proposal"><b id="itemName"></b><span id="hint"></span></div>'+
    '<div class="pine" id="editRow">'+button('drop','取消','close')+button('rotate','转向','right')+button('store','收起','bag')+
    button('visit','到跟前','eye')+button('decline','再看看')+button('commit','放好')+'</div></div>'+
    '<div id="notice" role="status" hidden></div><div id="tip"></div></div>'+
    [0,1].map(i=>'<div id="mark'+i+'" class="planMark seat'+i+'" hidden><svg><use href="#mitt"/></svg><span></span></div>'+
      '<button id="flag'+i+'" class="pinMark seat'+i+'" hidden>'+icon('flag')+'<span></span></button>').join(''));
  $('stub').insertAdjacentHTML('afterbegin',button('ticketBuild','打开建造木箱','hammer','class="primary" hidden'));
  if(typeof __RECITAL__!=='undefined'&&__RECITAL__){
    $('box').insertAdjacentHTML('afterbegin',button('pageLeft','‹','','aria-label="上一排物件"'));
    $('box').insertAdjacentHTML('beforeend',button('pageRight','›','','aria-label="下一排物件"'));
  }
  $('landName').textContent=lands[2].name;
}
