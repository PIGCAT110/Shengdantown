import os from 'node:os';

// Pick a private interface only on request. Prefer a physical adapter over
// a virtual switch. Never expose the station on a wildcard address.
function address(){
  return Object.entries(os.networkInterfaces())
    .sort(([a],[b])=>Number(/virtual|vEthernet|VMware|VPN|WSL/i.test(a))-Number(/virtual|vEthernet|VMware|VPN|WSL/i.test(b)))
    .flatMap(([,entries])=>entries||[])
    .find(e=>!e.internal&&e.family==='IPv4'&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(e.address))?.address;
}

export function localInvites(endpoint,port,choose=address){
  const owners=new Map(),connections=new Set();
  let server,origin='';
  const reply=(peer,error)=>peer.send({type:'sharing',origin:owners.has(peer)?origin:'',error});
  function stop(){
    const current=server;
    server=null;origin='';
    current?.close();current?.closeAllConnections();
  }
  function leave(peer){
    if(!owners.delete(peer))return;
    for(const ws of connections)if(!owners.size||ws.owner===peer)ws.close(4002);
    if(!owners.size)stop();
  }
  function change(peer,enabled){
    const room=peer.room;
    if(!peer.ready||!room?.data.town?.free||room.peers[0]!==peer)return reply(peer,'仅自由镇的房主可以开启邀请。');
    if(!enabled){leave(peer);reply(peer);return;}
    if(server){
      owners.set(peer,room.data.id);
      if(origin)reply(peer);
      return;
    }
    const ip=choose();
    if(!ip)return reply(peer,'未找到局域网地址，请连接家里的 Wi-Fi 后重试。也可在本机另开一窗。');
    owners.set(peer,room.data.id);
    const next=endpoint({
      attach(ws){connections.add(ws);ws.once('close',()=>connections.delete(ws));},
      allows(msg,ws){
        if(server!==next||!(msg?.type==='check'||msg?.type==='board'&&msg.seat===1))return false;
        for(const [host,id] of owners)if(id===msg.room&&host.room.peers[0]===host){
          ws.owner=host;return true;
        }
        return false;
      }
    });
    server=next;
    next.once('error',()=>{
      if(server!==next)return;
      const waiting=[...owners.keys()];
      owners.clear();stop();
      for(const p of waiting)reply(p,'当前网络无法开启邀请，请检查本机网络，或在同一台电脑上另开一窗。');
    });
    next.listen(port(),ip,()=>{
      if(server!==next){next.close();return;}
      origin='http://'+ip+':'+next.address().port;
      for(const p of owners.keys())reply(p);
    });
  }
  return {change,leave,close(){owners.clear();stop();}};
}
