// Windows desktop entry. Reuse the same local room process when double-clicked twice.
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {serve} from './t04.js';

const townVersion=[43,42,41].find(n=>process.argv.includes('--t'+n));
const fairStreet=townVersion!=null;
const fairPort=({41:4242,42:4244,43:4245})[townVersion];
const story=process.argv.includes('--t31'),check=process.argv.includes('--check');
const recital=fairStreet||story||process.argv.includes('--t26'),rink=recital||process.argv.includes('--t25'),ridge=rink||process.argv.includes('--t24'),frost=ridge||process.argv.includes('--t23'),hearth=frost||process.argv.includes('--t22'),solstice=hearth||process.argv.includes('--t21'),noel=solstice||process.argv.includes('--t20'),clay=noel||process.argv.includes('--t19'),together=clay||process.argv.includes('--t18'),play=together||process.argv.includes('--t17'),life=play||process.argv.includes('--t16'),advent=life||process.argv.includes('--t15'),polish=advent||process.argv.includes('--t13'),fair=polish||process.argv.includes('--t12'),keepsake=fair||process.argv.includes('--t11'),reveal=keepsake||process.argv.includes('--t10');
const build=process.argv.includes('--t05'),ride=reveal||process.argv.includes('--t09'),eve=ride||process.argv.includes('--t08');
const memories=eve||process.argv.includes('--t07'),festival=memories||process.argv.includes('--t06');
const version=recital?26:rink?25:ridge?24:frost?23:hearth?22:solstice?21:noel?20:clay?19:together?18:play?17:life?16:advent?15:polish?13:fair?12:keepsake?11:reveal?10:ride?9:eve?8:memories?7:festival?6:build?5:4;
const url='http://127.0.0.1:'+(fairStreet?fairPort:story?4231:recital?4216:rink?4215:ridge?4214:frost?4213:hearth?4212:solstice?4211:noel?4210:4170+version)+'/';
async function checkPage(){
  const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(3500)});
  const page='../output/雪松镇-T'+String(version).padStart(2,'0')+'.html';
  if(!res.ok||!readFileSync(new URL(page,import.meta.url)).equals(Buffer.from(await res.arrayBuffer())))
    throw Error('车站端口已被其他程序或其他版本占用。');
}
try{
  const app=await serve({...(story&&{port:4231,path:'data/t31.sqlite'}),...(fairStreet&&{port:fairPort,path:'data/t'+townVersion+'.sqlite'}),...(check&&{path:':memory:'}),recital,rink,ridge,frost,hearth,solstice,noel,clay,together,play,life,advent,polish,fair,build,festival,memories,eve,ride,reveal,keepsake});
  if(check){
    try{await checkPage();console.log('已核对 '+url);}
    finally{await app.close();}
  }else{
    console.log('雪松镇 · '+url+'  保持此窗口开启。按 Ctrl+C 停止本机服务。');
    process.once('SIGINT',()=>app.close());
  }
}catch(error){
  if(error.code!=='EADDRINUSE')throw error;
  await checkPage();
}
if(!check&&process.platform==='win32'&&!process.argv.includes('--no-open')){
  spawn('explorer.exe',[url],{stdio:'ignore',windowsHide:true}).unref();
}
