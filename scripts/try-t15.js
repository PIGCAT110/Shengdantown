import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {serve} from '../server/t04.js';
import * as polish from '../server/polish.js';
import {make,key} from '../tests/winter-room.js';
import {length,night} from '../src/eve/score.js';

// Build a fictional pair via the actual rules. A fresh, isolated in-memory
// room starts after the four cues, so one visitor can go straight to the snow.
export function nightRoom(){
  const w=make({after(){}},polish);
  try{
    w.setup();w.wire();
    let seq=15000;
    function both(op){
      for(let i=0;i<2;i++){
        const {play,turn,step}=w.snap(i).eve;
        const r=w.send(i,{type:'eve',op,pair:w.room().pair,turn,play,step,id:key(++seq)});
        assert.ok(!r.error,r.error);
      }
    }
    both('up');both('pull');
    for(let n=0;n<night;n++){
      const {elapsed,step}=w.snap(0).eve;
      assert.equal(step,n);
      w.tick(length(step)-elapsed-100);both('seen');w.tick(100);
    }
    const data=w.state();
    assert.equal(data.eve.step,night);
    const seats=['小满','阿岚'].map((name,seat)=>{
      data.players[seat].name=name;
      return {name,seat,room:key(1),secret:key(3+seat),handle:key(30+seat),used:2-seat};
    });
    return {data,seats};
  }finally{w.db.close();}
}

export function preview(html,db){
  const {data,seats}=nightRoom();
  db.save(data);
  return html.toString().replace('</head>',()=>
    '<meta name="t15-preview" content="temporary">'+
    '<style>#begin{display:none!important}#returns{display:grid;max-height:none;gap:9px;margin-top:18px}'+
    '#returns a{background:#18463d;color:#ffefd1;padding:13px 20px;border-radius:30px;text-decoration:none;font-weight:bold}'+
    '#returns a:last-child{color:#16483e;background:#fff6dd;border:1px solid #b29058}</style>'+
    '<script>for(const seat of '+JSON.stringify(seats)+')localStorage.setItem("cedar.v1."+seat.handle,JSON.stringify(seat));'+
    'addEventListener("DOMContentLoaded",()=>{if(location.hash)return;'+
    'document.querySelector(".express").textContent="平安夜 · 星光广场";'+
    'document.getElementById("passType").textContent="临时车票";'+
    'document.getElementById("boardingNotice").textContent="一人就能出发。抬头等一颗流星，走近试着点点小狗。点左上角车票找小栗或可可。关掉试玩服务后，本次布置会清空。";'+
    'document.querySelectorAll("#returns a").forEach((a,i)=>{a.textContent=i?"另开乙座 · 阿岚":"去看雪 · 小满";a.target="_blank";a.rel="noopener";});});</script></head>');
}
preview.advent=preview.polish=preview.fair=true;
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const url='http://127.0.0.1:4195/';
  try{
    const app=await serve({advent:true,path:':memory:',port:4195,preview});
    console.log('平安夜 · 星光广场  '+app.url+'  按 Ctrl+C 停止，临时房间随即清空。');
    process.once('SIGINT',()=>app.close());process.once('SIGTERM',()=>app.close());
  }catch(e){
    if(e.code!=='EADDRINUSE')throw e;
    const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(3000)});
    if(!response.ok||!(await response.text()).includes('<meta name="t15-preview" content="temporary">'))
      throw Error('试玩端口正在被其他程序使用');
  }
  if(process.platform==='win32'&&!process.argv.includes('--no-open'))
    spawn('explorer.exe',[url],{stdio:'ignore',windowsHide:true}).unref();
}
