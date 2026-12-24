import {make,key} from './winter-room.js';
import * as fair from '../server/fair.js';
import {assess,paths} from '../src/yard/sites.js';
import {beside} from '../src/fair/rules.js';
import assert from 'node:assert/strict';

// Synthetic travellers only. Run the actual catalogue, signatures, collision
// and connectivity rules even in the full-crate stress fixture.
export function sample(dense=false){
  const w=make({after(){}},fair);
  try{
    w.music();
    w.put({kind:'stage',x:32,z:39,r:0});
    w.put({kind:'cocoa',x:-35,z:33,r:0});
    const begin=kind=>{w.game(0,'start',{kind});w.game(1,'yes');};
    begin('stage');
    for(const n of [0,1]){
      if(n)w.game(n,'wide');
      for(const value of [n+2,n])w.game(n,'beat',{value});
      for(const value of [n,n+2]){w.game(1-n,'beat',{value});w.tick(1300);}
    }
    begin('cocoa');w.game(0,'rotate');w.game(0,'pass',{option:0});w.game(1,'yes');
    for(const kind of ['lamp','hearth','lounger'])w.put(beside(w.state().town.items,[],kind));
    begin('wire');
    w.game(0,'slack');w.game(0,'walk',{hook:'band'});w.game(0,'hang',{hook:'band'});
    for(const i of [0,1]){w.game(i,'assist');w.game(i,'plug',{hook:'join'});}
    if(dense){
      w.sled();
      const kinds=['fir','bench','lamp','gifts','den','hearth','stand','lamp'];
      for(const gap of [3,2,1.5]){
        for(let z=23;z<56&&w.state().town.items.length<96;z+=gap){
          for(let x=13;x<51&&w.state().town.items.length<96;x+=gap){
            const items=w.state().town.items,k=items.length;
            const o={x,z,kind:gap===3?kinds[k%kinds.length]:'lamp',r:k%4};
            if(!assess(items,o))w.put(o);
          }
        }
      }
      assert.equal(w.state().town.items.length,96);
    }
    const data=w.state();
    assert.deepEqual(paths(data.town.items).missing,[]);
    const seats=['小满','阿岚'].map((name,seat)=>{
      data.players[seat].name=name;
      return {name,seat,room:key(1),secret:key(3+seat),handle:key(30+seat),used:2-seat};
    });
    return {data,seats};
  }finally{w.db.close();}
}
