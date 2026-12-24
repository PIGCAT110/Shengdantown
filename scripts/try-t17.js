import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {serve} from '../server/t04.js';
import {nightRoom} from './try-t15.js';
import {spectator} from '../src/life/stops.js';

export function snowDay(){
  const pair=nightRoom();
  pair.data.players.forEach((player,i)=>{player.pose=spectator(i,21,false);});
  return pair;
}

export function preview(html,db){
  const {data,seats}=snowDay();
  db.save(data);
  return html.toString().replace('</head>',()=>
    '<meta name="t17-preview" content="temporary">'+
    '<style>#begin{display:none!important}#returns{display:grid;max-height:none;gap:9px;margin-top:18px}'+
    '#returns a{background:#18463d;color:#ffefd1;padding:13px 20px;border-radius:30px;text-decoration:none;font-weight:bold}'+
    '#returns a:last-child{color:#16483e;background:#fff6dd;border:1px solid #b29058}</style>'+
    '<script>for(const seat of '+JSON.stringify(seats)+')localStorage.setItem("cedar.v1."+seat.handle,JSON.stringify(seat));'+
    'addEventListener("DOMContentLoaded",()=>{if(location.hash)return;'+
    'document.querySelector(".express").textContent="平安夜 · 一起玩雪";'+
    'document.getElementById("passType").textContent="临时车票";'+
    'document.getElementById("boardingNotice").textContent="点下方动作和孩子们堆雪人、打雪仗。点左上角车票找小狗或街坊。两人一起玩，请从本页再开乙座。停服后清空。";'+
    'document.querySelectorAll("#returns a").forEach((a,i)=>{a.textContent=i?"另开乙座 · 阿岚":"一起玩雪 · 小满";a.target="_blank";a.rel="noopener";});});</script></head>');
}
preview.play=preview.life=preview.advent=preview.polish=preview.fair=true;
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const url='http://127.0.0.1:4197/';
  try{
    const app=await serve({play:true,path:':memory:',port:4197,preview});
    console.log('平安夜 · 一起玩雪  '+app.url+'  按 Ctrl+C 停止，临时房间随即清空。');
    process.once('SIGINT',()=>app.close());process.once('SIGTERM',()=>app.close());
  }catch(e){
    if(e.code!=='EADDRINUSE')throw e;
    const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(3000)});
    if(!response.ok||!(await response.text()).includes('<meta name="t17-preview" content="temporary">'))
      throw Error('试玩端口正在被其他程序使用');
  }
  if(process.platform==='win32'&&!process.argv.includes('--no-open'))
    spawn('explorer.exe',[url],{stdio:'ignore',windowsHide:true}).unref();
}
