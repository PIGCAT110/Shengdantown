// Only steering and one-shot action edges travel to the room. A held key
// expires at the server if a tab sleeps. The next run has its own sequence.
export function controller(send){
  let id,seq=0,last=-1,prev='',button=false;
  return {
    tap(action='tap'){button=action;},
    clear(){button=false;last=-1;prev='';},
    drive(run,t,f,r){
      if(!run?.route||t<run.start){button=false;return;}
      if(run.id!==id){id=run.id;last=-1;prev='';seq=0;}
      const trim=x=>Math.round(Math.max(-1,Math.min(1,x))*25)/25;
      const gas=trim(f),edge=trim(r),signature=gas+'/'+edge;
      if(!button&&t-last<(signature===prev?.14:.032))return;
      const action=run.kind==='ice'?{op:'iceInput',action:button||null}:{op:'skiInput',tap:!!button};
      send({...action,round:id,gas,edge,seq:++seq});
      last=t;prev=signature;button=false;
    }
  };
}
