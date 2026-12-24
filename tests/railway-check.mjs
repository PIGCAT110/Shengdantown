import {strict as assert} from 'node:assert';
import {randomBytes,createHash} from 'node:crypto';
import {once} from 'node:events';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {join as filePath} from 'node:path';
import {WebSocket} from 'ws';
import {serve} from '../output/railway-app/server/game.mjs';
import {nearPlatform} from '../src/corner/score.js';

const live=process.argv.includes('--live');
const waiting=process.argv.includes('--pause');
const key=()=>randomBytes(16).toString('hex');
const hash=b=>createHash('sha256').update(b).digest('hex');
const events=[];
function ok(s){console.log(s);events.push(s);}
const path=live?null:filePath(mkdtempSync('tmp/t44-'),'qa.sqlite');
const start=()=>serve({recital:true,port:0,path});
let app=live?null:await start();
const origin=()=>live?'https://cedar-town-production.up.railway.app':new URL(app.url).origin;
const url=()=>origin().replace(/^http/,'ws')+'/station';
const peers=new Set();
async function peer(){
  const ws=new WebSocket(url(),{origin:origin(),handshakeTimeout:18000});
  peers.add(ws);
  ws.on('error',()=>{});
  await once(ws,'open');
  function until(test,command){
    return new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>done(null,Error('Timeout: '+(command?.op||command?.type||'event'))),16000);
      function done(m,e){clearTimeout(timeout);ws.off('message',read);e?reject(e):resolve(m);}
      function read(raw){
        const m=JSON.parse(raw);
        if(test(m))done(m);
        else if(m.type==='error'||m.error)done(null,Error('Server rejected: '+(m.code||m.error)));
      }
      ws.on('message',read);
      if(command)ws.send(JSON.stringify(command));
    });
  }
  return {until,close:async()=>{const closed=once(ws,'close');ws.close();await closed;peers.delete(ws);}};
}
async function visit(ticket){
  const p=await peer();
  const {state}=await p.until(m=>m.type==='boarded',ticket);
  assert.ok(!JSON.stringify(state).includes(ticket.secret));
  const ready=await p.until(m=>m.type==='state'&&m.state.players[ticket.seat].live,{type:'ready'});
  return {...p,state:ready.state};
}
const room=key();
const tickets=[0,1].map(seat=>({type:'board',protocol:1,seat,room,secret:key()}));
const join=(ticket,free)=>({...ticket,claim:{name:ticket.seat?'试雪乙':'试雪甲',look:ticket.seat,free}});
try{
  const get=(file,headers={})=>fetch(origin()+file,{headers,signal:AbortSignal.timeout(30000)});
  const page=await get('/');
  assert.equal(page.status,200);
  assert.ok(page.headers.get('content-security-policy').includes(url().split('/station')[0]));
  const bytes=Buffer.from(await page.arrayBuffer());
  assert.equal(hash(bytes),hash(readFileSync('output/railway-app/output/雪松镇-T26.html')));
  assert.ok(bytes.includes('cedar-online'));
  ok('Homepage SHA-256 '+hash(bytes));
  const music=await get('/christmas.mp3',{Range:'bytes=0-99'});
  assert.equal(music.status,206);assert.equal((await music.arrayBuffer()).byteLength,100);
  assert.equal((await get('/platform.png')).status,200);
  if(live)assert.equal(await (await get('/healthz')).text(),'ok');
  ok('Cover 200, music range 206'+(live?', health ok':''));
  const foreign=new WebSocket(url(),{origin:'https://example.invalid',handshakeTimeout:15000});
  const rejected=await new Promise(resolve=>{
    foreign.once('open',()=>{foreign.close();resolve(false);});
    foreign.once('error',e=>resolve(!/timeout|timed out/i.test(e.message)));
  });
  assert.ok(rejected);ok('Foreign Origin rejected');
  const a=await visit(join(tickets[0],true));
  const b=await visit(join(tickets[1],true));
  assert.equal(b.state.phase,'free');assert.ok(b.state.players.every(p=>p.live));
  const third=await peer();
  const err=await third.until(m=>m.type==='error',join({...tickets[1],secret:key()},true));
  assert.equal(err.code,'full');await third.close();
  const take=key();
  const {drafts:[draft]}=await a.until(m=>m.ack===take,{type:'yard',id:take,op:'take',kind:'fir',x:32,z:39,r:0});
  const changed=b.until(m=>m.state?.town?.items[0]?.kind==='fir');
  const commit=key();
  await a.until(m=>m.ack===commit,{type:'yard',id:commit,op:'submit',key:draft.key,step:draft.step,
    x:draft.o.x,z:draft.o.z,r:draft.o.r,pack:draft.o.packed});
  const item=(await changed).state.town.items[0];
  await a.close();await b.close();ok('Two live seats, third declined, confirmed fir visible on second seat');
  const story=key();
  const pair=await Promise.all(tickets.map(t=>visit(join({...t,room:story,secret:key()},false))));
  const sync=await pair[0].until(m=>m.state?.pair,{type:'sync'});
  for(let i=0;i<6;i++){
    const seat=i<3?0:1,id=key();
    const note=pair[1-seat].until(m=>m.state?.notes?.length===i+1);
    await Promise.all([note,pair[seat].until(m=>m.ack===id,{type:'act',kind:'cat',after:i,id,pair:sync.state.pair,east:nearPlatform(sync.state.players[seat].pose)})]);
  }
  await Promise.all(pair.map(p=>p.close()));ok('Main ticket duet: 6/6 synchronized notes with cat assist');
  if(app){await app.close();app=await start();}
  if(live&&waiting){
    console.log('READY_TO_RESTART');
    process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();
  }
  const back=await visit(tickets[0]);
  assert.deepEqual(back.state.town.items[0],item);
  await back.close();ok('Original ticket restored with identical fir '+(app?'after local restart':waiting?'after remote redeployment':'after reconnect'));
  writeFileSync('evidence/T44/'+(live?'public':'local')+'.json',JSON.stringify({date:new Date(),events},null,2)+'\n');
}finally{
  for(const ws of peers)ws.terminate();
  if(app)await app.close();
}
