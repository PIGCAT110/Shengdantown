import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {serve} from '../server/t04.js';
import {home} from '../tests/reveal-room.js';
import {key} from '../tests/winter-room.js';
import {finale} from '../src/reveal/score.js';
import * as extension from '../server/keepsake.js';

// A disposable pair of fictional travellers. This launcher never opens the
// player database. The normal station does not accept a skip or load a sample.
export function preview(html,db){
  const x=home({after(){}},false,extension,x=>{
    x.cmd(0,'pot',{previous:null,choice:0});
    x.cmd(1,'invite',{kind:'snow',pose:0});
    x.cmd(0,'pose',{key:x.snap(0).memories.invite.key,pose:2});
  });
  const seats=['小满','阿岚'].map((name,seat)=>({name,seat,room:key(1),secret:key(3+seat),handle:key(30+seat),used:2-seat}));
  try{
    x.both('ready');x.act(0,'touch');
    for(let n=0;n<finale;n++)x.pass();
    const room=x.state();seats.forEach(s=>room.players[s.seat].name=s.name);
    db.save(room);
  }finally{x.db.close();}
  return html.toString().replace('</head>',()=>
    '<meta name="t11-preview" content="temporary">'+
    '<style>#begin{display:none!important}#returns{display:grid;max-height:none;gap:9px;margin-top:18px}'+
    '#returns a{background:#16483e;color:#ffefd1;padding:13px 20px;border-radius:30px;text-decoration:none;font-weight:bold}'+
    '#returns a:last-child{color:#16483e;background:#fff6dd;border:1px solid #b29058}</style>'+
    '<script>for(const seat of '+JSON.stringify(seats)+')localStorage.setItem("cedar.v1."+seat.handle,JSON.stringify(seat));'+
    'addEventListener("DOMContentLoaded",()=>{if(location.hash)return;'+
    'document.querySelector(".express").textContent="首夜留影 · 试玩";'+
    'document.getElementById("passType").textContent="临时样本";'+
    'document.getElementById("boardingNotice").textContent="打开一座就能转球、听歌和续建。两座都打开，就能一起取名。关闭试玩服务后清空改动。";'+
    'document.querySelectorAll("#returns a").forEach((a,i)=>{a.textContent=i?"另开乙座 · 阿岚":"打开甲座 · 小满";a.target="_blank";a.rel="noopener";});});</script></head>');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const url='http://127.0.0.1:4191/';
  try{
    const app=await serve({keepsake:true,path:':memory:',port:4191,preview});
    console.log('首夜留影 · 临时试玩  '+app.url+'  按 Ctrl+C 停止，改动随即清空。');
    process.once('SIGINT',()=>app.close());process.once('SIGTERM',()=>app.close());
  }catch(e){
    if(e.code!=='EADDRINUSE')throw e;
    const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(3000)});
    if(!response.ok||!(await response.text()).includes('<meta name="t11-preview" content="temporary">'))
      throw Error('试玩端口正在被其他程序使用');
  }
  if(process.platform==='win32'&&!process.argv.includes('--no-open'))
    spawn('explorer.exe',[url],{stdio:'ignore',windowsHide:true}).unref();
}
