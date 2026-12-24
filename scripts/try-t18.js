import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {serve} from '../server/t04.js';
import {nightRoom} from './try-t15.js';


export function togetherNight(){
  const pair=nightRoom();
  pair.data.players.forEach((player,i)=>{player.pose={place:5,x:i?.68:-.68,z:26,face:i?-2.92:2.92};});
  return pair;
}

export function preview(html,db){
  const {data,seats}=togetherNight();
  db.save(data);
  return html.toString().replace('</head>',()=>
    '<meta name="t18-preview" content="temporary">'+
    '<style>#begin{display:none!important}#returns{display:grid;max-height:none;gap:9px;margin-top:18px}'+
    '#returns a{background:#18463d;color:#ffefd1;padding:13px 20px;border-radius:30px;text-decoration:none;font-weight:bold}'+
    '#returns a:last-child{color:#16483e;background:#fff6dd;border:1px solid #b29058}</style>'+
    '<script>for(const [i,seat] of '+JSON.stringify(seats)+'.entries()){localStorage.setItem("cedar.v1."+seat.handle,JSON.stringify(seat));'+
    'document.querySelector("meta[name=t18-preview]").dataset["seat"+i]=seat.handle;}'+
    'addEventListener("DOMContentLoaded",()=>{if(location.hash)return;'+
    'document.querySelector(".express").textContent="平安夜 · 两人同行";'+
    'document.getElementById("passType").textContent="临时车票";'+
    'document.getElementById("boardingNotice").textContent="分别打开下面两张车票，两个窗口可以并排放。点「双人互动」邀请同伴，另一边点「好呀」。两张票共用临时房间，停服后清空。";'+
    'document.querySelectorAll("#returns a").forEach((a,i)=>{a.textContent=i?"另开乙座 · 阿岚":"打开甲座 · 小满";a.target="_blank";a.rel="noopener";});});</script></head>');
}
preview.together=preview.play=preview.life=preview.advent=preview.polish=preview.fair=true;
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const url='http://127.0.0.1:4198/';
  try{
    const app=await serve({together:true,path:':memory:',port:4198,preview});
    console.log('平安夜 · 两人同行  '+app.url+'  按 Ctrl+C 停止，临时房间随即清空。');
    process.once('SIGINT',()=>app.close());process.once('SIGTERM',()=>app.close());
  }catch(e){
    if(e.code!=='EADDRINUSE')throw e;
    const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(3000)});
    if(!response.ok||!(await response.text()).includes('<meta name="t18-preview" content="temporary">'))
      throw Error('试玩端口正在被其他程序使用');
  }
  if(process.platform==='win32'&&!process.argv.includes('--no-open'))
    spawn('explorer.exe',[url],{stdio:'ignore',windowsHide:true}).unref();
}
