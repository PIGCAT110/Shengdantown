import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {serve} from '../server/t04.js';
import {spawn as position} from '../src/duet/positions.js';
import {nightRoom} from './try-t15.js';


export function neighboursNight(){
  const pair=nightRoom();
  pair.data.players.forEach((player,i)=>{player.pose=position(i,11,false,true,true,true,true);});
  return pair;
}

export function preview(html,db){
  const {data,seats}=neighboursNight();
  db.save(data);
  return html.toString().replace('</head>',()=>
    '<meta name="t26-preview" content="temporary">'+
    '<style>#begin{display:none!important}#returns{display:grid;max-height:none;gap:9px;margin-top:18px}'+
    '#returns a{background:#18463d;color:#ffefd1;padding:13px 20px;border-radius:30px;text-decoration:none;font-weight:bold}'+
    '#returns a:last-child{color:#16483e;background:#fff6dd;border:1px solid #b29058}body.night:not(.aloft) #tools #light{display:flex}body.night #tools #light [data-time]{pointer-events:auto}body.night #tools #light [data-time][aria-pressed=true]{cursor:pointer}</style>'+
    '<script>for(const [i,seat] of '+JSON.stringify(seats)+'.entries()){localStorage.setItem("cedar.v1."+seat.handle,JSON.stringify(seat));'+
    'document.querySelector("meta[name=t26-preview]").dataset["seat"+i]=seat.handle;}'+
    'addEventListener("DOMContentLoaded",()=>{if(location.hash)return;'+
    'document.querySelector(".express").textContent="雪松镇 · 星光冰场 · 双人花滑表演";'+
    'document.getElementById("passType").textContent="临时车票";'+
    'document.getElementById("boardingNotice").textContent="一台电脑只开甲座，点「双人花滑表演」跟着节拍共舞。两个窗口各开一座，邀请同伴一起出发。临时票随停服清空。";'+
    'document.querySelectorAll("#returns a").forEach((a,i)=>{a.textContent=i?"另开乙座 · 阿岚":"打开甲座 · 小满";a.target="_blank";a.rel="noopener";});});</script></head>');
}
preview.recital=preview.rink=preview.ridge=preview.frost=preview.hearth=preview.solstice=preview.noel=preview.clay=preview.together=preview.play=preview.life=preview.advent=preview.polish=preview.fair=true;
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const url='http://127.0.0.1:4206/';
  try{
    const app=await serve({recital:true,rink:true,ridge:true,frost:true,hearth:true,solstice:true,noel:true,clay:true,together:true,path:':memory:',port:4206,preview});
    console.log('雪松镇 · 星光冰场 · 双人花滑表演  '+app.url+'  按 Ctrl+C 停止，临时房间随即清空。');
    process.once('SIGINT',()=>app.close());process.once('SIGTERM',()=>app.close());
  }catch(e){
    if(e.code!=='EADDRINUSE')throw e;
    const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(3000)});
    if(!response.ok||!(await response.text()).includes('<meta name="t26-preview" content="temporary">'))
      throw Error('试玩端口正在被其他程序使用');
  }
  if(process.platform==='win32'&&!process.argv.includes('--no-open'))
    spawn('explorer.exe',[url],{stdio:'ignore',windowsHide:true}).unref();
}
