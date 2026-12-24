import {createHash,randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {obstacle,move} from '../src/world.js';
import {places,collision,stand,route,nearPlatform} from '../src/corner/score.js';
import {profile,protocol,strike,token} from '../src/duet/rules.js';
import {arrival,spawn} from '../src/duet/positions.js';
import {neighbourhood} from './neighbourhood.js';
import {winterSports} from './sports.js';
import {stops} from '../src/life/stops.js';
import {booth} from '../src/rink/bank.js';
import {stopID,roadside} from '../src/advent/turn.js';

const digest=raw=>createHash('sha256').update(raw).digest('hex');
const nonce=()=>randomBytes(16).toString('hex');
const version=1;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angle=v=>Number.isFinite(v)&&Math.abs(v)<100;
export function archive(path){
  const db=new DatabaseSync(path);
  db.exec('CREATE TABLE IF NOT EXISTS rooms (id TEXT PRIMARY KEY, snapshot TEXT NOT NULL)');
  const load=db.prepare('SELECT snapshot FROM rooms WHERE id=?');
  const write=db.prepare('INSERT INTO rooms VALUES (?,?) ON CONFLICT(id) DO UPDATE SET snapshot=excluded.snapshot');
  return {
    read(id){const row=load.get(id);return row?JSON.parse(row.snapshot):null;},
    // One SQLite commit contains the checkpoint, the new revision and its receipt.
    save(state){write.run(state.id,JSON.stringify(state));},
    close(){db.close();}
  };
}
function roomView(room,seat){
  const {players,notes,revision}=room.data;
  const live=room.peers.map(p=>!!p?.ready);
  const state={revision,notes,pair:room.pair,...room.yard?.view(),...room.festival?.view(),...room.memories?.view(seat),phase:room.data.town?.free?'free':room.data.town?.sample?'practice':notes.length===6?'ticket':room.pair?'duet':players[1]?'pause':'wait',
    ...room.eve?.view(seat),...room.ride?.view(seat),...room.reveal?.view(seat),
    players:players.map((p,i)=>p&&({name:p.name,look:p.look,pose:room.eve?.pose(i)??p.pose,live:live[i]}))};
  return room.keepsake?.project(state,seat)??state;
}
function commit(room,data){
  if(room.memories)data=room.memories.prepare(data);
  try{room.store.save(room.life?.duo?.snapshot(data)??data);}
  catch{return false;}
  room.data=data;room.dirty=false;
  return true;
}
function broadcast(room,ack){
  for(const peer of room.peers)if(peer)peer.send({type:'state',state:roomView(room,peer.seat),ack:ack?.peer===peer?ack.id:undefined});
}
function presence(room){
  room.life?.changed();
  room.pair=room.peers.every(p=>p?.ready)&&!room.keepsake?.split()?nonce():null;
  broadcast(room);
}
function fail(peer,code,id){peer.send({type:'error',code,id});}
function change(room,peer,cmd,now){
  const seat=peer.seat,data=room.data,player=data.players[seat];
  if(!token(cmd.id))return fail(peer,'invalid');
  if(data.receipts.some(r=>r.id===cmd.id&&r.seat===seat)){
    peer.send({type:'state',state:roomView(room,seat),ack:cmd.id});return;
  }
  let delta;
  if(cmd.kind==='dress'){
    const next=profile(cmd);
    if(!next)return fail(peer,'profile',cmd.id);
    const players=data.players.slice();players[seat]={...player,...next};delta={players};
  }else{
    if(data.town?.sample||data.town?.free)return fail(peer,'paused',cmd.id);
    if(!room.pair||cmd.pair!==room.pair)return fail(peer,'paused',cmd.id);
    delta=strike(data,seat,cmd,now);
    if(delta.error)return fail(peer,delta.error,cmd.id);
    const p=player.pose,goal=stand(delta.notes.at(-1).bell,cmd.east);
    if(cmd.east!==nearPlatform(p)||(cmd.kind==='cat'?!route(p,0):distance(p,goal)>.075))
      return fail(peer,'range',cmd.id);
  }
  const receipts=[...data.receipts,{id:cmd.id,seat,kind:cmd.kind}];
  // Keep all six music receipts even if someone tries on many coats.
  if(receipts.length>38)receipts.splice(receipts.findIndex(r=>r.kind==='dress'),1);
  if(!commit(room,{...data,...delta,revision:data.revision+1,receipts}))return fail(peer,'save',cmd.id);
  if(delta.notes)room.life?.hearBell?.(delta.notes.at(-1),now);
  broadcast(room,{peer,id:cmd.id});
}
function motion(room,peer,msg,now){
  const actor=room.data.players[peer.seat],prev=actor.pose;
  const {x,z,face,place}=msg;
  if(!Number.isInteger(place)||(!places[place]&&!(room.advent&&place===stopID)&&!(room.life&&stops[place-21]))||place===16||!angle(face)||!Number.isFinite(x)||!Number.isFinite(z))return;
  const jump=msg.type==='place',from=jump?spawn(peer.seat,place,msg.narrow===true,!!room.festival,room.noel,!!room.sport,room.decor):prev;
  const budget=Math.min(2,peer.budget+Math.max(0,now-peer.movedAt)*.007);
  const d=distance(from,msg),point={x:from.x,z:from.z};
  const walls=room.yard?room.walls.concat(room.yard.solids()):room.walls;
  if(place!==from.place||d>(jump?.02:budget)||obstacle(x,z,.32,walls)||
      (d>.001&&move(point,x-from.x,z-from.z,true,walls)&&distance(point,msg)>.075)){
    peer.send({type:'correct',pose:prev});return;
  }
  if(room.sport?.hold(peer.seat,now,jump))return;
  if(jump)room.life?.duo?.finish('place',peer.seat);
  peer.budget=jump?.65:budget-d;peer.movedAt=now;
  const pose={x,z,face,place};
  if(place===18&&msg.ski)pose.ski=true;
  actor.pose=pose;room.dirty=true;room.life?.changed();
  room.memories?.skate(peer.seat,pose,jump);
  room.sport?.move(peer.seat,prev,pose,now,jump);
  const transient={};
  if(Number.isInteger(msg.bell)&&msg.bell>=0&&msg.bell<4&&msg.t>=0&&msg.t<1&&Number.isFinite(msg.t)
      &&distance(pose,stand(msg.bell,nearPlatform(pose)))<.08){
    transient.bell=msg.bell;transient.t=msg.t;
  }
  if(place===19&&Number.isFinite(msg.watch))transient.watch=Math.max(0,Math.min(1,msg.watch));
  if(!room.keepsake?.split())room.peers[1-peer.seat]?.send({type:'motion',pose,...transient,jump});
}
function print(room,peer,msg,now){
  const p=room.data.players[peer.seat].pose;
  if(!angle(msg.yaw)||!Number.isFinite(msg.x)||!Number.isFinite(msg.z)||distance(p,msg)>1.3||now-peer.printAt<75)return;
  peer.printAt=now;
  const mark={x:msg.x,z:msg.z,yaw:msg.yaw};
  room.trails.push({seat:peer.seat,mark,now});
  if(room.trails.length>64)room.trails.shift();
  if(!room.keepsake?.split())room.peers[1-peer.seat]?.send({type:'print',mark});
}

export function station(store,clock=Date.now,extension=null,advent=false,life=false,play=false,together=false,clay=false,noel=false,frost=false,ridge=false,rink=false,recital=false){
  const walls=advent?collision.concat(roadside,recital?[booth]:[]):collision;
  const rooms=new Map();
  const format=extension?.version??(extension?2:version);
  function find(id){
    if(rooms.has(id))return rooms.get(id);
    const data=store.read(id);
    if(!data)return null;
    if(data.version!==format)throw Error('version');
    return make(data);
  }
  function make(data){
    const room={data,store,pair:null,peers:[null,null],dirty:false,trails:[],advent,walls,decor:recital};
    room.noel=noel;
    if(life)room.life=neighbourhood(room,clock,play,together,clay);
    if(frost)room.sport=winterSports(room,clock,ridge,rink,recital);
    if(extension?.greeting)room.greeting=extension.greeting(room,clock);
    if(extension)room.yard=extension.yard(room,commit,broadcast);
    if(extension?.festival)room.festival=extension.festival(room,commit,broadcast);
    if(extension?.memories)room.memories=extension.memories(room,commit,broadcast);
    if(extension?.eve)room.eve=extension.eve(room,commit,broadcast,clock);
    if(extension?.reveal)room.reveal=extension.reveal(room,commit,broadcast,clock);
    if(extension?.ride)room.ride=extension.ride(room,commit,broadcast,clock);
    if(extension?.keepsake)room.keepsake=extension.keepsake(room,commit,broadcast,presence);
    return room;
  }
  function board(peer,msg,now){
    if(msg.protocol!==protocol)return fail(peer,'version');
    if(!token(msg.room))return fail(peer,'missing');
    let room;
    try{room=find(msg.room);}catch(e){return fail(peer,e.message==='version'?'version':'save');}
    if(msg.type==='check'){
      if(!room||room.data.players[1])return fail(peer,room?'full':'missing');
      peer.send({type:'open',...(room.data.town?.free&&{free:true})});return;
    }
    if(msg.type!=='board'||!token(msg.secret)||![0,1].includes(msg.seat))return fail(peer,'invalid');
    const seat=msg.seat,hash=digest(msg.secret);
    if(!room){
      if(seat!==0||!msg.claim)return fail(peer,'missing');
      // Only the creator of a new room chooses its rules. Rejoining or
      // accepting a second seat never upgrades a story ticket.
      const free=recital&&extension?.newTown&&msg.claim.free===true;
      room=make({version:format,id:msg.room,revision:0,players:[null,null],notes:[],receipts:[],
        ...(extension?.newFestival?{festival:extension.newFestival()}:{}),
        ...(extension?.newMemories?{memories:extension.newMemories()}:{}),
        ...(extension?.newEve?{eve:extension.newEve()}:{}),
        ...(extension?{town:free?{...extension.newTown(false),free:true}:extension.newTown(msg.claim.sample===true)}:{})});
    }
    const previous=room.data.players[seat];
    if(msg.vacantOnly&&room.peers[seat])return fail(peer,'full');
    if(previous){
      if(previous.hash!==hash)return fail(peer,msg.claim?'full':'denied');
      // A preview ticket may be opened on a different aspect ratio. Adjust
      // only untouched viewing spots, never an explorer's saved position.
      const {pose}=previous;
      if(room.life&&stops[pose.place-21]){
        const narrow=msg.narrow===true,opposite=spawn(seat,pose.place,!narrow);
        if(distance(pose,opposite)<.001&&Math.abs(pose.face-opposite.face)<.001){
          previous.pose=spawn(seat,pose.place,narrow);room.dirty=true;
        }
      }
    }else{
      if(!msg.claim)return fail(peer,'denied');
      const look=profile(msg.claim);
      if(!look)return fail(peer,'profile');
      const players=room.data.players.slice();
      const pose=room.data.town?.free?spawn(seat,5,false,true,noel):msg.narrow===true?spawn(seat,10,true):seat?arrival:spawn(seat);
      players[seat]={...look,hash,pose};
      if(!commit(room,{...room.data,players,revision:room.data.revision+1}))return fail(peer,'save');
    }
    rooms.set(msg.room,room);
    const old=room.peers[seat];
    if(old)room.sport?.leave(seat);
    if(old)room.life?.duo?.finish('replaced');
    Object.assign(peer,{room,seat,ready:false,movedAt:now,budget:.65,printAt:-Infinity});
    if(room.keepsake&&room.data.firstNight)peer.inTown=msg.inTown===true;
    room.peers[seat]=peer;room.emptySince=null;
    if(old){room.keepsake?.leave();room.reveal?.leave();room.ride?.leave();room.eve?.leave(seat);room.memories?.leave(seat);room.festival?.leave(now);room.yard?.leave(seat);old.send({type:'replaced'});old.close();}
    room.greeting?.clear();
    room.pair=null;
    peer.send({type:'boarded',state:roomView(room,seat),seat,first:!previous});
    broadcast(room);
  }
  function message(peer,msg){
    if(!msg||typeof msg!=='object')return fail(peer,'invalid');
    const now=clock(),room=peer.room;
    if(!room)return board(peer,msg,now);
    if(room.peers[peer.seat]!==peer)return;
    if(msg.type==='ready'&&!peer.ready){
      peer.ready=true;
      for(const entry of room.trails)if(entry.seat!==peer.seat&&now-entry.now<18000)
        peer.send({type:'print',mark:entry.mark,age:(now-entry.now)/1000});
      presence(room);return;
    }
    if(!peer.ready)return;
    room.sport?.interrupt(peer.seat,msg);
    if(room.life&&msg.type==='chime')return room.life.chime(peer,msg,now);
    if(room.life?.duo?.block(peer,msg,now))return;
    if(room.greeting){
      if(msg.type==='greeting')return room.greeting.act(peer,msg);
      if(msg.type==='act'||msg.type==='place')room.greeting.clear();
    }
    if(room.keepsake){
      if(msg.type==='keepsake')return room.keepsake.act(peer,msg,now);
      if(room.keepsake.block(peer,msg))return;
    }
    if(room.reveal?.block(peer,msg)||room.ride?.block(peer,msg)||room.eve?.block(peer,msg))return;
    if(room.sport&&msg.type==='sport')return room.sport.act(peer,msg,now);
    if(recital&&room.life&&msg.type==='spark'){
      const kind=msg.kind,seat=peer.seat,hand=kind==='off'||kind==='wand';
      if(!hand&&(!Number.isInteger(kind)||kind<0||kind>5))return;
      const pos=room.data.players[seat].pose;
      if(!hand&&Math.hypot(pos.x,pos.z)>=35)return;
      const stamp=hand?'wandAt':'bloomAt';
      if(now-(peer[stamp]??-Infinity)<(hand?220:4500))return;
      peer[stamp]=now;
      const event={type:'spark',kind,seat,start:room.life.seconds(now)+.12};
      for(const q of room.peers)if(q?.ready)q.send(event);
      return;
    }
    if(room.life?.duo&&msg.type==='pair')return room.life.duo.act(peer,msg,now);
    if(play&&room.life&&msg.type==='interact')return room.life.interact(peer,msg,now);
    if(room.life&&msg.type==='neighbour')return room.life.act(peer,msg,now);
    switch(msg.type){
      case 'reveal':if(room.reveal)return room.reveal.act(peer,msg,now);break;
      case 'ride':if(room.ride)return room.ride.act(peer,msg,now);break;
      case 'eve':if(room.eve)return room.eve.act(peer,msg,now);break;
      case 'memories':if(room.memories)return room.memories.act(peer,msg,now);break;
      case 'festival':if(room.festival)return room.festival.act(peer,msg,now);break;
      case 'yard':
        if(room.festival?.locks())return peer.send({type:'yard',...room.yard.view(),ack:msg.id,error:'先暂停挑战再建造'});
        if(room.yard)return room.yard.act(peer,msg,now);break;
      case 'place':case 'motion':return motion(room,peer,msg,now);
      case 'print':return print(room,peer,msg,now);
      case 'act':
        if(['ring','cat','dress'].includes(msg.kind))return change(room,peer,msg,now);
        break;
      case 'sync':return peer.send({type:'state',state:roomView(room,peer.seat)});
    }
    fail(peer,'invalid');
  }
  function checkpoint(room){
    room.yard?.expire(clock());
    if(room.dirty&&!commit(room,room.data)){
      if(!room.failed)for(const p of room.peers)if(p)fail(p,'checkpoint');
      room.failed=true;return;
    }
    if(room.failed){
      room.failed=false;
      for(const p of room.peers)p?.send({type:'saved'});
    }
    if(room.peers.some(Boolean))room.emptySince=null;
    else {
      room.emptySince??=clock();
      if(!room.life||clock()-room.emptySince>60000)rooms.delete(room.data.id);
    }
  }
  function leave(peer){
    const room=peer.room;
    if(!room||room.peers[peer.seat]!==peer)return;
    room.peers[peer.seat]=null;
    room.sport?.leave(peer.seat);
    room.life?.duo?.finish('left');
    room.greeting?.clear();
    room.keepsake?.leave();
    room.reveal?.leave();room.ride?.leave();room.eve?.leave(peer.seat);
    room.memories?.leave(peer.seat);
    room.festival?.leave(clock());
    room.yard?.leave(peer.seat);
    presence(room);checkpoint(room);
  }
  return {message,leave,tick(){for(const room of rooms.values()){
    room.life?.tick();room.greeting?.tick();room.sport?.tick(clock());
    room.festival?.tick(clock());room.eve?.tick(clock());room.ride?.tick(clock());room.reveal?.tick(clock());
  }},
    flush(){for(const room of rooms.values())checkpoint(room);}};
}
