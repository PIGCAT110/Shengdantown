import assert from 'node:assert/strict';
import {station,archive} from '../server/rooms.js';
import * as standard from '../server/memories.js';
import {advancePost} from '../server/post.js';
import {suggestion} from '../src/memories/rules.js';
import {at,types} from '../src/yard/sites.js';

export const key=n=>n.toString(16).padStart(32,'0');
export function make(t,ext=standard){
  let uid=75,now=45000,app;
  const db=archive(':memory:'),people=[];
  t.after(()=>db.close());
  function join(i){
    const p=people[i]={log:[],send(m){this.last=structuredClone(m);this.log.push(this.last);},close(){}};
    app.message(p,{type:'board',protocol:1,room:key(1),seat:i,secret:key(i+3),claim:{name:'测试'+i,look:i}});
    app.message(p,{type:'ready'});
  }
  function start(){app=station(db,()=>now,ext);join(0);join(1);}
  start();
  const room=()=>people[0].room,state=()=>room().data,mem=()=>state().memories;
  const send=(i,c)=>{app.message(people[i],c);return people[i].last;};
  const cmd=(i,op,args={})=>send(i,{type:'memories',op,id:key(++uid),pair:room().pair,...args});
  const snap=i=>send(i,{type:'sync'}).state;
  const yard=(i,op,args)=>send(i,{type:'yard',id:key(++uid),op,...args});
  function put(o,to,pack=false){
    const old=state().town.items.find(q=>q.id===o.id);
    yard(0,'take',old?{item:o.id,v:old.v}:{kind:o.kind,...at(o)});
    const d=()=>room().yard.view().drafts[0];
    assert.ok(d(),people[0].last.error);
    if(old)yard(0,pack?'pack':'move',{key:d().key,...at(to||old)});
    const id=d().o.id;
    yard(0,'submit',{key:d().key,step:d().step,pack,...at(d().o)});
    if(types[o.kind].joint)yard(1,'agree',{key:d().key,offer:d().offer});
    assert.ok(!d(),people[0].last.error);
    return state().town.items.find(q=>q.id===id);
  }
  function game(i,op,fields){
    const {festival:f}=snap(0),r=f.rounds[f.active?.kind];
    const result=send(i,{type:'festival',op,id:key(++uid),pair:room().pair,round:r?.id??null,key:f.active?.key??null,
      book:f.book,serial:f.serial,step:r?.count,offer:f.offer?.id,...fields});
    assert.ok(!result.error,result.error);
  }
  function music(){
    for(let i=0;i<6;i++)send(+(i>=3),{type:'act',kind:'cat',after:i,east:true,id:key(++uid),pair:room().pair});
  }
  function bake(){
    put({kind:'shop',x:32,z:39,r:0});
    game(0,'start',{kind:'bake'});game(1,'yes');
    for(let k=0;k<3;k++){
      for(const i of [0,1])game(i,'aim',{snap:true,value:0});
      now+=501;app.tick();
    }
    game(0,'eye',{option:1});game(1,'eye',{option:2});
    return state().town.items[0];
  }
  function sled(){game(0,'start',{kind:'sled'});game(1,'yes');game(1,'pass',{option:0});game(0,'yes');}
  function wire(){
    game(0,'start',{kind:'wire'});game(1,'yes');
    for(const i of [0,1]){game(i,'assist');game(i,'plug',{hook:'join'});}
  }
  function setup(){music();const shop=bake();sled();return shop;}
  const place=i=>send(i,{type:'place',place:11,x:i?61.5:60,z:i?-37.3:-37,face:0});
  function skate(i){
    place(i);
    for(let k=1;k<6;k++){now+=320;send(i,{type:'motion',place:11,x:i?61.5:60,z:(i?-37.3:-37)-k*.61,face:0});}
  }
  const stage=phase=>{db.save(advancePost(state(),phase));start();};
  return {room,state,game,cmd,snap,send,music,bake,wire,sled,setup,mem,put,people,db,start,tick:ms=>{now+=ms;app.tick();},skate,place,stage,
    add:()=>put(suggestion(state().town.items,[])),leave:i=>app.leave(people[i]),join};
}
