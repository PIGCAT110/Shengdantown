import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {serve} from '../server/t04.js';
import {sample} from '../tests/device-room.js';

// Exercise the ordinary room and display controls without touching real tickets.
export function preview(html,db){
  const {data,seats}=sample(true);
  db.save(data);
  return html.toString().replace('</head>',()=>
    '<meta name="t13-preview" content="temporary">'+
    '<style>#begin{display:none!important}#returns{display:grid;max-height:none;gap:9px;margin-top:18px}'+
    '#returns a{background:#16483e;color:#ffefd1;padding:13px 20px;border-radius:30px;text-decoration:none;font-weight:bold}'+
    '#returns a:last-child{color:#16483e;background:#fff6dd;border:1px solid #b29058}</style>'+
    '<script>for(const seat of '+JSON.stringify(seats)+')localStorage.setItem("cedar.v1."+seat.handle,JSON.stringify(seat));'+
    'addEventListener("DOMContentLoaded",()=>{if(location.hash)return;'+
    'document.querySelector(".express").textContent="满街灯火 · 画质试玩";'+
    'document.getElementById("passType").textContent="临时样本";'+
    'document.getElementById("boardingNotice").textContent="打开两座，点「建造」看看东商街的 96 件布置。三印已齐，也可以直接去钟楼。停止试玩服务后清空。";'+
    'document.querySelectorAll("#returns a").forEach((a,i)=>{a.textContent=i?"另开乙座 · 阿岚":"打开甲座 · 小满";a.target="_blank";a.rel="noopener";});});</script></head>');
}
preview.polish=preview.fair=true;
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const url='http://127.0.0.1:4193/';
  try{
    const app=await serve({polish:true,path:':memory:',port:4193,preview});
    console.log('满街灯火 · 临时试玩  '+app.url+'  按 Ctrl+C 停止，改动随即清空。');
    process.once('SIGINT',()=>app.close());process.once('SIGTERM',()=>app.close());
  }catch(e){
    if(e.code!=='EADDRINUSE')throw e;
    const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(3000)});
    if(!response.ok||!(await response.text()).includes('<meta name="t13-preview" content="temporary">'))
      throw Error('试玩端口正在被其他程序使用');
  }
  if(process.platform==='win32'&&!process.argv.includes('--no-open'))
    spawn('explorer.exe',[url],{stdio:'ignore',windowsHide:true}).unref();
}
