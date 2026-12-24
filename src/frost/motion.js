import {turn,clamp} from '../rink/course.js';

// Room steps stay authoritative. Sample the two surrounding poses one network
// tick behind the clock, retaining velocity for a single late packet only.
export function motionBuffer(){
  const queue=[];
  let time=0;
  function push(r){
    if(!r?.route)return;
    if(queue[0]?.id!==r.id){queue.length=0;time=0;}
    if(queue.at(-1)?.elapsed>=r.elapsed)return;
    queue.push(r);
    if(queue.length>8)queue.shift();
  }
  function sample(r,now){
    if(!r||queue.at(-1)?.id!==r.id)return r;
    time=Math.max(time,clamp(now-r.start-.044,0,r.elapsed+.045));
    while(queue.length>1&&queue[1].elapsed<=time)queue.shift();
    const [a,b]=queue,delta=time-a.elapsed;
    const f=b?clamp(delta/(b.elapsed-a.elapsed)):0;
    const people=a.people.map((p,i)=>{
      if(!p)return null;
      const q=b?.people[i],v={...p};
      if(q){
        const fields=a.kind==='ice'?['x','z','vx','vz']:['x','d','v','side','edging','brake'];
        for(const key of fields)v[key]+=(q[key]-p[key])*f;
        if(a.kind==='ice')v.face=turn(p.face,q.face,f);
      }else if(!p.done&&time>0){
        if(a.kind==='ice'){v.x+=delta*v.vx;v.z+=delta*v.vz;}
        else{v.d+=delta*v.v;v.x+=delta*v.side;}
      }
      return v;
    });
    return {...a,people,elapsed:time};
  }
  return {push,sample,clear(){queue.length=0;time=0;}};
}
