import {randomBytes} from 'node:crypto';
export * from './fair.js';

// No saved pose, currency or account data. A station greeting belongs to
// one live pair and one offer. Accepting an old invitation cannot restart it.
export function greeting(room,clock){
  let offer=null;
  function publish(){
    const snapshot=offer&&{kind:offer.kind,key:offer.key,from:offer.from,playing:offer.playing};
    for(const p of room.peers)if(p?.ready)p.send({type:'greeting',offer:snapshot});
  }
  function clear(){if(offer){offer=null;publish();}}
  function allowed(){
    return !room.data.town?.free&&room.pair&&room.data.notes.length<6&&room.data.players.every(p=>p?.pose.place===10);
  }
  function tick(){
    if(offer&&(clock()>=offer.until||room.pair!==offer.pair||!allowed()))clear();
  }
  function act(peer,msg){
    tick();
    if(allowed()&&msg.pair===room.pair){
      if(msg.op==='ask'&&!offer&&['cocoa','hug'].includes(msg.kind)){
        offer={kind:msg.kind,key:randomBytes(12).toString('hex'),from:peer.seat,
          pair:room.pair,playing:false,until:clock()+25000};
      }else if(offer&&offer.key===msg.key){
        if(msg.op==='cancel')offer=null;
        else if(msg.op==='accept'&&offer.from!==peer.seat&&!offer.playing){
          offer.playing=true;offer.until=clock()+5400;
        }
      }
    }
    publish();
  }
  return {act,tick,clear,get playing(){return !!offer?.playing;}};
}
