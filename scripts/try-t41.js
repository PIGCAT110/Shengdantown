import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {serve} from '../server/t04.js';
import {make,key} from '../tests/winter-room.js';
import * as extension from '../server/polish.js';

const latest=process.argv.includes('--t42');
const marker=latest?'t42-preview':'t41-preview';
const port=latest?4243:4241;

// A disposable pair of fictional travellers. This launcher never opens the
// player database. The normal station does not accept a skip or load a sample.
export function preview(html,db){
  const x=make({after(){}},extension);
  const seats=['小满','阿岚'].map((name,seat)=>({name,seat,room:key(1),secret:key(3+seat),handle:key(30+seat),used:2-seat}));
  try{
    x.music();
    x.put({kind:'stage',x:32,z:39,r:0});
    x.put({kind:'cocoa',x:-35,z:33,r:0});
    const room=x.state();seats.forEach(s=>room.players[s.seat].name=s.name);
    db.save(room);
  }finally{x.db.close();}
  return html.toString().replace('</head>',()=>
    '<meta name="'+marker+'" content="temporary"><meta name="t26-preview" content="temporary">'+
    '<style>#begin{display:none!important}#returns{display:grid;max-height:none;gap:9px;margin-top:18px}'+
    '#returns a{background:#16483e;color:#ffefd1;padding:13px 20px;border-radius:30px;text-decoration:none;font-weight:bold}'+
    '#returns a:last-child{color:#16483e;background:#fff6dd;border:1px solid #b29058}</style>'+
    '<script>for(const seat of '+JSON.stringify(seats)+')localStorage.setItem("cedar.v1."+seat.handle,JSON.stringify(seat));'+
    'addEventListener("DOMContentLoaded",()=>{if(location.hash)return;'+
    'document.querySelector(".express").textContent="雪松镇 · 冬夜集市";'+
    'document.getElementById("passType").textContent="临时样本";'+
    'document.getElementById("boardingNotice").textContent="单人打开甲座，点「小游戏」。合作请分别打开甲、乙座并点「筹备」。已合奏、已选址，停服清空。";'+
    'document.querySelectorAll("#returns a").forEach((a,i)=>{a.textContent=i?"另开乙座 · 阿岚":"打开甲座 · 小满";a.target="_blank";a.rel="noopener";});});</script></head>');
}
preview.recital=preview.rink=preview.ridge=preview.frost=preview.hearth=preview.solstice=preview.noel=preview.clay=preview.together=preview.play=preview.life=preview.advent=preview.polish=preview.fair=true;
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const url='http://127.0.0.1:'+port+'/';
  try{
    const app=await serve({recital:true,path:':memory:',port,preview});
    console.log('冬夜集市 · 临时试玩  '+app.url+'  按 Ctrl+C 停止，改动随即清空。');
    process.once('SIGINT',()=>app.close());process.once('SIGTERM',()=>app.close());
  }catch(e){
    if(e.code!=='EADDRINUSE')throw e;
    const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(3000)});
    if(!response.ok||!(await response.text()).includes('<meta name="'+marker+'" content="temporary">'))
      throw Error('试玩端口正在被其他程序使用');
  }
  if(process.platform==='win32'&&!process.argv.includes('--no-open'))
    spawn('explorer.exe',[url],{stdio:'ignore',windowsHide:true}).unref();
}

