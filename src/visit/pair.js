// A pair of local windows share only pose, gesture and invitation messages.
// No room creation, persistent store, remote transport or camera replication.
export function pair({second,player,friend,signal,receive}){
  let peer=second?window.opener:null,port=null,previous='',last=-Infinity,invitation=0;
  const send=data=>port?.postMessage(data);
  function disconnect(){
    if(!port)return;
    port.close();port=null;friend.moving=false;previous='';
    receive('left');
  }
  function tick(now){
    if(peer?.closed){disconnect();peer=null;}
    if(!port||now-last<50)return;
    const {x,z,face,step,moving}=player;
    const id=[x,z,face,step,moving].join('/');
    if(id!==previous){
      send({kind:'pose',x,z,face,step,moving});
      previous=id;last=now;
    }
  }
  function connect(channel){
    port?.close();
    port=channel;previous='';last=-Infinity;
    port.onmessage=({data})=>{
      if(!data)return;
      switch(data.kind){
        case 'pose': {
          const {x,z,face,step,moving}=data;
          if(![x,z,face,step].every(Number.isFinite)||Math.max(Math.abs(x),Math.abs(z))>150)return;
          Object.assign(friend,{x,z,face,step,moving:!!moving});
          break;
        }
        case 'wave':
          if(Number.isInteger(data.index)&&data.index>=0&&data.index<4)receive('wave',data.index);
          break;
        case 'invite':
          if(Number.isSafeInteger(data.id))receive('invite',data.id);
          break;
        case 'reply':
          if(data.id===invitation)receive('reply',!!data.yes);
          break;
        case 'bye':disconnect();break;
      }
    };
    receive('connected');tick(performance.now());
  }
  window.addEventListener('message',event=>{
    // Chromium serializes an opaque file: sender as "null". Always require
    // the exact opener or the one popup we created, including in file mode.
    if(!peer||event.source!==peer)return;
    if(event.origin!==location.origin&&!(location.protocol==='file:'&&event.origin==='null'))return;
    if(!second&&event.data==='cedar-ready'){
      const channel=new MessageChannel();
      peer.postMessage('cedar-join','*',[channel.port2]);
      connect(channel.port1);
    }else if(second&&event.data==='cedar-join'&&event.ports.length===1){
      connect(event.ports[0]);
    }
  },{signal});
  signal.addEventListener('abort',()=>{send({kind:'bye'});port?.close();});
  if(second)peer?.postMessage('cedar-ready','*');
  return {
    get live(){return !!port;},
    open(){
      if(second)return false;
      if(peer&&!peer.closed){peer.focus();return true;}
      peer=window.open(location.href.split('#')[0]+'#aran','_blank');
      return !!peer;
    },
    invite(){send({kind:'invite',id:++invitation});},
    reply(id,yes){send({kind:'reply',id,yes});},
    wave(index){send({kind:'wave',index});},
    tick
  };
}
