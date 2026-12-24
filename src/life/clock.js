// Server elapsed time is independent of both browsers' wall clocks. Pick
// the lowest RTT from recent replies to reject stalls while compiling shaders.
export function townClock(send,now=()=>performance.now()){
  let samples=[],offset=null,events={},seat,connected=false,next=0,burst=0;
  function reset(id){
    seat=id;samples=[];connected=false;next=0;burst=3;
  }
  function receive(msg){
    const end=now();
    if(msg.type==='chime'){
      connected=true;
      const rtt=end-msg.sent;
      if(rtt>=0&&rtt<10000){
        samples=samples.filter(s=>end-s.end<18000);
        samples.push({end,rtt,offset:msg.at-(msg.sent+end)*.5});
        offset=samples.reduce((a,b)=>a.rtt<b.rtt?a:b).offset;
      }
    }
    // A render can fall between the end packet and the next scene snapshot.
    // Retire this ticket immediately so it cannot restart a pose or its sounds.
    if(msg.type==='pairEnd'&&events.pair?.ticket===msg.ticket)events.pair=null;
    if(msg.scene)events=msg.scene;
    if(msg.actors)events.actors=msg.actors;
    if(Object.hasOwn(msg,'pair'))events.pair=msg.pair;
  }
  function time(){
    const current=now();
    if(current>=next&&send({type:'chime',sent:current})){
      next=current+(burst>0?450:4000);
      if(burst>0)burst--;
    }
    return offset==null?0:Math.max(0,(current+offset)*.001);
  }
  return {time,receive,reset,
    wake(){reset(seat);time();},
    get seat(){return seat;},get events(){return events;},
    get synced(){return connected&&samples.length>0;},
    act(role,op='wave'){return connected&&send({type:'neighbour',role,op});}
  };
}
