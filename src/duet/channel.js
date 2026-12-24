import {protocol,token} from './rules.js';

export const randomKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
const prefix='cedar.v1.';
function keep(record){
  try{localStorage.setItem(prefix+record.handle,JSON.stringify(record));return true;}
  catch{return false;}
}
export function tickets(){
  const list=[];
  try{
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if(!k.startsWith(prefix))continue;
      // A single damaged entry must not hide later tickets in the same browser.
      let item;
      try{item=JSON.parse(localStorage.getItem(k));}catch{continue;}
      if(token(item?.room)&&token(item.secret)&&token(item.handle)&&item.name)list.push(item);
    }
  }catch{return list;}
  return list.sort((a,b)=>b.used-a.used);
}

// Only the invitation crosses browsers. A return fragment is an opaque
// lookup in this browser. A page never publishes its seat credential.
export function channel(events){
  const hash=location.hash.slice(1),invite=hash.startsWith('invite=')?hash.slice(7):null;
  const back=hash.startsWith('return=')?hash.slice(7):null;
  let identity=back?tickets().find(t=>t.handle===back):null;
  let socket,retry,watchdog,delay=450,closed=false,loading=false,seenAt=0,ready=false,joined=false,inTown=false;
  function send(msg){
    if(socket?.readyState!==WebSocket.OPEN)return false;
    socket.send(JSON.stringify(msg));return true;
  }
  function connect(){
    if(closed)return;
    if(socket)stopSocket();
    clearTimeout(retry);clearInterval(watchdog);
    const ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/station');
    socket=ws;seenAt=performance.now();
    watchdog=setInterval(()=>{
      if(performance.now()-seenAt>11000&&ws===socket)interrupt();
    },1500);
    ws.onopen=()=>{
      if(ws!==socket)return ws.close();
      send(identity?{type:'board',protocol,room:identity.room,seat:identity.seat,secret:identity.secret,claim:identity.claim,narrow:innerWidth<innerHeight*.9,...(inTown&&{inTown})}:
        {type:'check',protocol,room:invite});
    };
    ws.onmessage=e=>{
      if(ws!==socket||closed)return;
      seenAt=performance.now();
      const m=JSON.parse(e.data);
      // A socket reconnect resumes the current visit. Opening a saved ticket
      // in a fresh page always starts outside the glass.
      if(m.state?.keepsake)inTown=m.state.keepsake.town;
      if(m.type==='pulse')return;
      if(m.type==='open'){stopSocket();events.open(m.free===true);return;}
      if(m.type==='replaced'){stop();events.fail('replaced');return;}
      if(m.type==='error'&&!joined){
        stopSocket();
        // An invitation can also guide a returning builder to their own
        // reserved seat in this browser. Never borrow the host's ticket.
        if(!identity&&invite&&m.code==='full'){
          const saved=tickets().find(t=>t.free&&t.room===invite&&t.seat===1&&!t.claim);
          if(saved){identity=saved;connect();return;}
        }
        if(identity?.claim&&['denied','full','profile','missing'].includes(m.code)){
          try{localStorage.removeItem(prefix+identity.handle);}catch{}
          identity=null;
        }
        events.fail(m.code);return;
      }
      if(m.type==='boarded'){
        joined=true;delay=450;
        if(m.state.town?.free)identity.free=true;
        delete identity.claim;
        identity.used=Date.now();
        const kept=keep(identity);
        history.replaceState(null,'','#return='+identity.handle);
        events.boarded(m.state,m.seat,kept,m.first);
        if(ready)send({type:'ready'});
        loading=true;return;
      }
      if(joined)events.message(m);
    };
    ws.onclose=e=>{
      if(ws!==socket)return;
      if(e.code===4002){stop();events.fail('shareClosed');return;}
      interrupt();
    };
  }
  // A radio transition can leave the close handshake pending. Invalidate
  // that socket first so a delayed frame can never overwrite a resumed seat.
  function interrupt(){
    if(closed||!socket)return;
    stopSocket();
    events.lost(loading);
    retry=setTimeout(connect,delay);delay=Math.min(5000,delay*1.6);
  }
  function stopSocket(){
    const ws=socket;socket=null;joined=false;
    clearTimeout(retry);clearInterval(watchdog);ws?.close();
  }
  function stop(){closed=true;stopSocket();}
  window.addEventListener('offline',interrupt);
  window.addEventListener('online',()=>{if(!closed&&(identity||invite)&&!joined)connect();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden||closed||!identity||!loading)return;
    if(!joined||performance.now()-seenAt>11000){interrupt();connect();}
    else send({type:'sync'});
  });
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
  window.addEventListener('hashchange',()=>location.reload());
  return {
    guest:!!invite,
    get link(){return identity?.seat===0?location.origin+'/#invite='+identity.room:'';},
    start(){
      if(location.protocol==='file:')return events.fail('file');
      if(back!==null&&!identity)return events.fail('denied');
      if(invite!==null&&!token(invite))return events.fail('missing');
      if(identity||invite)connect();else events.open();
    },
    claim(claim){
      identity={room:invite||randomKey(),handle:randomKey(),secret:randomKey(),seat:invite?1:0,claim,name:claim.name,used:Date.now()};
      // Save the same credential before claiming. A lost first reply can be retried safely.
      if(keep(identity))history.replaceState(null,'','#return='+identity.handle);
      connect();
    },
    retry(){if(!closed){stopSocket();connect();}},
    ready(){ready=true;if(joined)send({type:'ready'});},
    send(msg){return joined&&ready&&send(msg);}
  };
}
