import assert from 'node:assert/strict';
import {key,make} from './winter-room.js';
import * as extension from '../server/reveal.js';
import {length,night} from '../src/eve/score.js';
import {duration as laps,end} from '../src/ride/route.js';
import {spawn} from '../src/duet/positions.js';
import {duration} from '../src/reveal/score.js';

// Run the preceding gates on a controllable clock. Only the isolated
// browser fixture imports this snapshot, never the local player service.
export function home(t,west=false,module=extension,beforeTower){
  const x=make(t,module);
  let serial=6000;
  x.setup();x.wire();
  if(west)x.put(x.state().town.items[0],{x:-35,z:33,r:1});
  else {x.add();x.add();}
  function post(type,i,op,args={}){
    const s=x.snap(i),{play,turn,step,loading}=s[type];
    return x.send(i,{id:key(++serial),type,pair:s.pair,op,play,step,turn,loading,photo:null,revision:s.revision,...args});
  }
  const both=(op,type='reveal')=>{
    for(const i of [0,1]){
      const m=post(type,i,op);
      assert.ok(!m.error,m.error);
    }
  };
  function pass(type='reveal',span=duration){
    const {step,elapsed}=x.snap(0)[type];
    x.tick(span(step)-elapsed-92);both('seen',type);x.tick(92);
  }
  beforeTower?.(x);
  both('up','eve');both('pull','eve');
  for(let k=0;k<night;k++)pass('eve',length);
  for(const i of [0,1])x.send(i,{type:'place',...spawn(i)});
  both('check','ride');both('ready','ride');
  for(let k=0;k<end;k++)pass('ride',laps);
  assert.equal(x.state().ride.step,end);
  return {...x,both,pass,act:(...args)=>post('reveal',...args),r:(i=0)=>x.snap(i).reveal};
}
