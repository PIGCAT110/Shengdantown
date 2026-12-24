import {gzipSync} from 'node:zlib';
import {createServer} from 'node:http';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isIPv4} from 'node:net';
import {WebSocketServer,WebSocket} from 'ws';
import {localInvites} from './local-invites.js';
import {station,archive} from './rooms.js';
import {publicSite} from './railway.js';

const root=fileURLToPath(new URL('../',import.meta.url));

// The browser may ask for the tail of the MP3 when seeking or looping.
function christmasTrack(){
  let track;
  return (req,res)=>{
    try{track??=readFileSync(resolve(root,'assets/christmas.mp3'));}
    catch{return res.writeHead(404).end();}
    const size=track.length,range=req.headers.range;
    res.setHeader('Content-Type','audio/mpeg');
    res.setHeader('Accept-Ranges','bytes');
    if(!range)return res.writeHead(200,{'Content-Length':size}).end(track);
    const parts=/^bytes=(\d*)-(\d*)$/i.exec(range);
    if(!parts||(!parts[1]&&!parts[2]))return res.writeHead(416,{'Content-Range':'bytes */'+size}).end();
    const start=parts[1]?Number(parts[1]):Math.max(0,size-Number(parts[2]));
    const end=parts[1]&&parts[2]?Math.min(size-1,Number(parts[2])):size-1;
    if(start>end)return res.writeHead(416,{'Content-Range':'bytes */'+size}).end();
    res.writeHead(206,{'Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1});
    res.end(track.subarray(start,end+1));
  };
}
export async function serve({host='127.0.0.1',domain='',build=false,recital=false,rink=recital,ridge=rink,frost=ridge,hearth=frost,solstice=hearth,noel=solstice,clay=noel,together=clay,play=together,life=play,advent=life,polish=advent,fair=polish,keepsake=fair,preview=null,reveal=keepsake,ride=reveal,eve=ride,memories=eve,festival=memories,port=recital?4216:rink?4215:ridge?4214:frost?4213:hearth?4212:solstice?4211:noel?4210:clay?4189:together?4188:play?4187:life?4186:advent?4185:polish?4183:fair?4182:keepsake?4181:reveal?4180:ride?4179:eve?4178:memories?4177:festival?4176:build?4175:4174,
  localInviteTest=false,path=resolve(root,recital?'data/t26.sqlite':rink?'data/t25.sqlite':ridge?'data/t24.sqlite':frost?'data/t23.sqlite':hearth?'data/t22.sqlite':solstice?'data/t21.sqlite':noel?'data/t20.sqlite':clay?'data/t19.sqlite':together?'data/t18.sqlite':play?'data/t17.sqlite':life?'data/t16.sqlite':advent?'data/t15.sqlite':polish?'data/t13.sqlite':fair?'data/t12.sqlite':keepsake?'data/t11.sqlite':reveal?'data/t10.sqlite':ride?'data/t09.sqlite':eve?'data/t08.sqlite':memories?'data/t07.sqlite':festival?'data/t06.sqlite':build?'data/t05.sqlite':'data/t04.sqlite'),delay=0}={}){
  const site=domain?publicSite(domain):null;
  if(!isIPv4(host)||(host==='0.0.0.0')!==!!site)throw Error('请指定本机的一个 IPv4 地址');
  if(site&&(!recital||preview||path===':memory:'))throw Error('线上版需要独立持久存档');
  if(preview&&(fair!==!!preview.fair||!keepsake||host!=='127.0.0.1'||path!==':memory:'||port===4181||port===4182||port===4183||port===4185||port===4186||port===4187||port===4188||port===4189||port===4190||port===4210||port===4211||port===4212||port===4213||port===4214||port===4215||port===4216||recital!==!!preview.recital||rink!==!!preview.rink||ridge!==!!preview.ridge||frost!==!!preview.frost||hearth!==!!preview.hearth||solstice!==!!preview.solstice||noel!==!!preview.noel||clay!==!!preview.clay||together!==!!preview.together||play!==!!preview.play||life!==!!preview.life||advent!==!!preview.advent||polish!==!!preview.polish))
    throw Error('样本只在独立的本机内存库中打开');
  if(recital&&!rink)throw Error('T26 需要 T25 冰场');
  if(rink&&!ridge)throw Error('T25 需要 T24 冰雪玩法');
  if(ridge&&!frost)throw Error('T24 需要 T23 冰雪玩法');
  if(frost&&!hearth)throw Error('T23 需要 T22 角色与场景');
  if(hearth&&!solstice)throw Error('T22 需要 T21 灯光与材质');
  if(solstice&&!noel)throw Error('T21 需要日夜场景');
  if(noel&&!clay)throw Error('T20 需要黏土街坊房间');
  if(clay&&!together)throw Error('T19 需要双人互动房间');
  if(together&&!play)throw Error('T18 需要互动房间');
  if(play&&!life)throw Error('T17 需要街坊同步房间');
  if(life&&!advent)throw Error('T16 需要圣诞雪景版房间');
  if(advent&&!polish)throw Error('T15 需要双端打磨版房间');
  if(polish&&!fair)throw Error('T13 需要集市房间');
  const html=readFileSync(resolve(root,recital?'output/雪松镇-T26.html':rink?'output/雪松镇-T25.html':ridge?'output/雪松镇-T24.html':frost?'output/雪松镇-T23.html':hearth?'output/雪松镇-T22.html':solstice?'output/雪松镇-T21.html':noel?'output/雪松镇-T20.html':clay?'output/雪松镇-T19.html':together?'output/雪松镇-T18.html':play?'output/雪松镇-T17.html':life?'output/雪松镇-T16.html':advent?'output/雪松镇-T15.html':polish?'output/雪松镇-T13.html':fair?'output/雪松镇-T12.html':keepsake?'output/雪松镇-T11.html':reveal?'output/雪松镇-T10.html':ride?'output/雪松镇-T09.html':eve?'output/雪松镇-T08.html':memories?'output/雪松镇-T07.html':festival?'output/雪松镇-T06.html':build?'output/雪松镇-T05.html':'output/雪松镇-T04.html'));
  const cover=readFileSync(resolve(root,advent?'assets/advent-platform.webp':polish?'assets/platform.webp':'evidence/T03-rig/photo-platform-dusk.png'));
  if(path!==':memory:')mkdirSync(dirname(path),{recursive:true});
  const extension=fair?await import('./fair.js'):keepsake?await import('./keepsake.js'):reveal?await import('./reveal.js'):ride?await import('./ride.js'):eve?await import('./eve.js'):memories?await import('./memories.js'):festival?await import('./festival.js'):build?await import('./yard.js'):null;
  const module=polish?await import('./polish.js'):extension;
  const db=archive(path),rooms=station(db,Date.now,module,advent,life,play,together,clay,noel,frost,ridge,rink,recital);
  const page=preview?preview(html,db):html;
  const compressed=polish?gzipSync(page):null;
  const music=recital&&christmasTrack();
  let authority;
  const sockets=new WebSocketServer({noServer:true,maxPayload:4096,perMessageDeflate:false});
  function endpoint(guestAccess=null){
    const body=guestAccess?page.toString().replace('</head>','<meta name="guest-only"></head>'):page;
    const zipped=guestAccess?gzipSync(body):compressed;
    const http=createServer((req,res)=>{
      const authority=site?.domain??(req.socket.localAddress+':'+req.socket.localPort);
      const method=req.method==='GET'||(site&&req.method==='HEAD');
      if(site&&method&&req.url==='/healthz'&&(site.accepts(req)||req.headers.host==='healthcheck.railway.app'))
        return res.writeHead(200,{'Content-Type':'text/plain','Cache-Control':'no-store'}).end('ok');
      if(!method||req.headers.host!==authority)return res.writeHead(403).end();
      const socketURL=(site?'wss://':'ws://')+authority;
      res.setHeader('Cache-Control','no-store');
      res.setHeader('Referrer-Policy','no-referrer');
      res.setHeader('X-Content-Type-Options','nosniff');
      res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' "+socketURL+"; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"+(memories?"; worker-src blob:":"")+(music?"; media-src 'self'":""));
      if(site){
        if(req.url.startsWith('/?'))req.url='/';
        if(req.url==='/'&&!site.page(req))return res.writeHead(429,{'Retry-After':'60'}).end();
        if(req.url==='/platform.png'||req.url==='/christmas.mp3')res.setHeader('Cache-Control','public, max-age=86400');
      }
      if(req.url==='/favicon.ico')return res.writeHead(204).end();
      if(music&&req.url==='/christmas.mp3')return music(req,res);
      if(req.url==='/platform.png')return res.writeHead(200,{'Content-Type':polish?'image/webp':'image/png'}).end(cover);
      if(req.url!=='/')return res.writeHead(404).end();
      if(compressed)res.setHeader('Vary','Accept-Encoding');
      const gzip=compressed&&/(?:^|,)\s*gzip\s*(?:,|$)/i.test(req.headers['accept-encoding']||'');
      if(gzip)res.setHeader('Content-Encoding','gzip');
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(gzip?zipped:body);
    });
    http.on('upgrade',(req,socket,head)=>{
      const authority=socket.localAddress+':'+socket.localPort;
      if(req.url!=='/station'||(site?!site.socket(req)||sockets.clients.size>=160:
          req.headers.host!==authority||req.headers.origin!=='http://'+authority)){
        socket.destroy();return;
      }
      sockets.handleUpgrade(req,socket,head,ws=>sockets.emit('connection',ws,guestAccess,req));
    });
    return http;
  }
  const http=endpoint();
  const invites=recital&&!preview&&host==='127.0.0.1'?localInvites(endpoint,()=>http.address().port,localInviteTest?()=>'127.0.0.2':undefined):null;
  sockets.on('connection',(ws,guestAccess,req)=>{
    if(guestAccess)guestAccess.attach(ws);
    let active=true,budget=100,then=Date.now();
    const peer={send(obj){
      if(ws.readyState!==WebSocket.OPEN)return;
      if(ws.bufferedAmount>131072)return ws.terminate();
      ws.send(JSON.stringify(obj));
    },close(){ws.close(4001);}};
    ws.alive=true;
    ws.on('pong',()=>{ws.alive=true;});
    ws.on('message',(data,binary)=>{
      const now=Date.now();
      budget=Math.min(100,budget+(now-then)*.06)-1;then=now;
      if(binary||budget<0)return ws.close(1008);
      let msg;
      try{msg=JSON.parse(data);}catch{return ws.close(1007);}
      const deliver=()=>{
        if(!active)return;
        if(guestAccess&&!peer.room&&!guestAccess.allows(msg,ws))return peer.send({type:'error',code:'missing'});
        if(msg?.type==='sharing'){
          if(invites&&!guestAccess)return invites.change(peer,msg.enabled===true);
          return peer.send({type:'sharing',error:'请在开镇的电脑上开启邀请。'});
        }
        if(site&&!peer.room&&msg?.type==='board'&&msg.seat===0&&msg.claim&&!site.create(req))
          return peer.send({type:'error',code:'busy'});
        if(!site)return rooms.message(peer,msg);
        try{rooms.message(peer,msg);}
        catch{console.warn('Rejected a game message');ws.close(1008);}
      };
      if(delay)setTimeout(deliver,delay);else deliver();
    });
    ws.on('error',()=>ws.terminate());
    ws.on('close',()=>{active=false;invites?.leave(peer);rooms.leave(peer);});
  });
  await new Promise((ok,no)=>{
    http.once('error',no);
    http.listen(port,host,()=>{authority=host+':'+http.address().port;ok();});
  }).catch(e=>{db.close();throw e;});
  const games=festival?setInterval(rooms.tick,40):null;
  const ticker=setInterval(()=>{
    rooms.flush();
    for(const ws of sockets.clients){
      if(!ws.alive){ws.terminate();continue;}
      ws.alive=false;
      if(ws.readyState===WebSocket.OPEN){ws.ping();ws.send('{"type":"pulse"}');}
    }
  },2500);
  return {url:'http://'+authority+'/',disconnect(){for(const ws of sockets.clients)ws.terminate();},
    async close(){
      clearInterval(ticker);clearInterval(games);
      invites?.close();
      // Stop accepting upgrades before draining peers. A browser can leave
      // an extra HTTP preconnect open without ever sending its first request.
      const drained=new Promise(ok=>http.close(ok));
      http.closeAllConnections();
      for(const ws of sockets.clients)ws.terminate();
      await new Promise(ok=>sockets.close(ok));
      await drained;
      rooms.flush();db.close();
    }};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const arg=key=>process.argv.find(a=>a.startsWith('--'+key+'='))?.split('=')[1];
  const build=process.argv.includes('--t05'),festival=process.argv.includes('--t06');
  const recital=process.argv.includes('--t26'),rink=recital||process.argv.includes('--t25'),ridge=rink||process.argv.includes('--t24'),frost=ridge||process.argv.includes('--t23'),hearth=frost||process.argv.includes('--t22'),solstice=hearth||process.argv.includes('--t21'),noel=solstice||process.argv.includes('--t20'),clay=noel||process.argv.includes('--t19'),together=clay||process.argv.includes('--t18'),play=together||process.argv.includes('--t17'),life=play||process.argv.includes('--t16'),advent=life||process.argv.includes('--t15'),polish=advent||process.argv.includes('--t13'),fair=polish||process.argv.includes('--t12'),keepsake=fair||process.argv.includes('--t11'),reveal=keepsake||process.argv.includes('--t10'),ride=reveal||process.argv.includes('--t09'),eve=ride||process.argv.includes('--t08'),memories=eve||process.argv.includes('--t07');
  const app=await serve({recital,rink,ridge,frost,hearth,solstice,noel,clay,together,play,life,advent,polish,fair,path:process.argv.includes('--temporary')?':memory:':undefined,host:arg('host'),build,eve,ride,reveal,keepsake,festival:festival||memories,memories,port:arg('port')?Number(arg('port')):undefined});
  console.log('雪松镇 · 平安夜末班车  '+app.url+'  按 Ctrl+C 停车');
  process.once('SIGINT',()=>app.close());
  process.once('SIGTERM',()=>app.close());
}
