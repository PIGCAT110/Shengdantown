import {isIP} from 'node:net';
import {statSync,accessSync,constants} from 'node:fs';
import {join} from 'node:path';

export function cloudOptions(env){
  const {RAILWAY_VOLUME_MOUNT_PATH:mount,RAILWAY_PUBLIC_DOMAIN:domain}=env;
  const port=Number(env.PORT);
  if(!domain||!Number.isInteger(port)||port<1||port>65535)throw Error('缺少有效的公网域名或 PORT');
  if(mount!=='/data'||!statSync(mount).isDirectory())throw Error('需要将持久卷挂载到 /data');
  accessSync(mount,constants.R_OK|constants.W_OK);
  return {host:'0.0.0.0',port,recital:true,path:join(mount,'t43.sqlite'),domain};
}

// Railway terminates TLS. Never derive an allowed host from a request.
export function publicSite(domain){
  if(!/^[a-z0-9][a-z0-9-]*\.up\.railway\.app$/.test(domain))throw Error('无效的 Railway 域名');
  const clients=new Map();
  function allow(req,kind,limit){
    const now=Date.now();
    const ip=req.headers['x-real-ip'];
    const key=isIP(ip||'')?ip:req.socket.remoteAddress;
    let entry=clients.get(key);
    if(!entry||now>=entry.expires){
      if(clients.size>=4096){
        for(const [id,v] of clients)if(now>=v.expires)clients.delete(id);
        if(clients.size>=4096)return false;
      }
      clients.set(key,entry={expires:now+60000,open:0,create:0,page:0});
    }
    return ++entry[kind]<=limit;
  }
  return {
    domain,
    accepts:req=>req.headers.host===domain,
    socket:req=>req.headers.host===domain&&req.headers.origin==='https://'+domain&&allow(req,'open',90),
    create:req=>allow(req,'create',20),
    page:req=>allow(req,'page',90)
  };
}
