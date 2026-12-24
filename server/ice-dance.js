import {rx,rz,rings,skater,skaters,turn,goal,centre,distance,radius,tapWindow,length,liftPose,spread,
  readyAt,landAt,jumpReady,jumpLand,ease} from '../src/rink/course.js';

const dt=1/60;
function constrain(a,pad){
  const w=rx-pad,h=rz-pad,q=Math.hypot(a.x/w,a.z/h);
  if(q<=1)return;
  a.x/=q;a.z/=q;
  // Keep tangential momentum when a blade reaches the bank.
  const nx=a.x/(w*w),nz=a.z/(h*h),d=Math.max(0,a.vx*nx+a.vz*nz)/(nx*nx+nz*nz);
  a.vx-=nx*d;a.vz-=nz*d;
}
function glide(a,x,z,pace,pad){
  const mag=Math.hypot(x,z),k=pace/Math.max(1,mag);
  const decay=1-Math.exp(-dt*(mag>.04?3.21:pace===0?7.8:2.17));
  a.vx+=(x*k-a.vx)*decay;a.vz+=(z*k-a.vz)*decay;
  a.x+=dt*a.vx;a.z+=dt*a.vz;
  constrain(a,pad);
  if(Math.hypot(a.vx,a.vz)>.29)a.face=turn(a.face,Math.atan2(a.vx,-a.vz),1-Math.exp(-dt*5.65));
}
const control=()=>({last:-1,seq:-1,x:0,z:0,act:null,since:-1,previous:null,active:-1});
export function iceDance(r,route,records,variant){
  const skill=route==='skill',test=route==='suite'||skill,solo=skill||route==='practice';
  const player=r.ids[0],cast=skaters(r);
  const c=[control(),control()],key=solo?route+player:route;
  const seat=['甲座','乙座'];
  Object.assign(r,{route,variant,elapsed:0,limit:test?150:null,people:[skater(0),skater(1)],
    total:route==='dance'?0:rings.length,index:0,linked:false,pending:null,move:null,serial:0,
    best:records.get(key)||0,turns:0,jumps:0,lifts:0,perfect:0,sync:0,mirrors:0,score:0,history:[]});
  const [a,b]=r.people;
  if(solo)r.people[player].x=0;
  if(skill)r.people[1-player]=null;
  let frame=0,last=-1,t=0,team,ending;
  function cue(note,sound='pass'){
    r.note=note;r.sound=sound;r.at=t;r.serial++;
  }
  function input(i,msg,now){
    if(now<0||msg.round!==r.id||!r.ids.includes(i))return;
    const f=c[i];
    if(!Number.isSafeInteger(msg.seq)||msg.seq<=f.seq||
        ![msg.gas,msg.edge].every(v=>Number.isFinite(v)&&Math.abs(v)<=1))return;
    f.x=msg.edge;f.z=-msg.gas;f.seq=msg.seq;f.last=now;
    if(!f.act&&(f.previous!==msg.action||now-f.since>=.135)&&['tap','alt','release'].includes(msg.action)){
      f.act=f.previous=msg.action;f.since=now;
    }
  }
  function score(q,points,label){
    r.score+=points;
    if(q){
      r.history.push({kind:q.kind,t:+t.toFixed(2),base:q.base,points});
      r.index++;
      if(r.index===r.total)ending=t+.78;
    }
    cue(label+'  +'+points,'sync');
  }
  const onMark=q=>q&&distance(centre(r),q)<=radius(q.kind);
  function start(kind,first,elapsed,q){
    const m=r.move={kind,base:first,at:t,duration:length[kind],sign:first?-1:1,
      tight:elapsed<=.65,match:q?.kind===kind,steady:[false,false]};
    if(kind==='join'){
      team={...centre(r),vx:0,vz:0,face:Math.atan2(b.z-a.z,b.x-a.x)};
      m.from=r.people.map(v=>({x:v.x,z:v.z,face:v.face}));
      r.linked=true;cue('牵起手了','sync');
    }else{
      team.vx*=.1;team.vz*=.1;
      m.angle=team.face;
      cue(kind==='turn'?'双人圆舞':seat[first]+'托起 · '+seat[1-first]+'展翅','turn');
    }
  }
  function press(i,act){
    const p=r.people[i],q=goal(r);
    if(ending)return;
    if(skill){
      const m=r.move;
      if(m){
        const age=t-m.at;
        if(m.kind==='jump'&&act==='tap'&&age>=jumpReady&&age<=jumpLand&&!m.landed){
          m.landed=true;cue('稳住了！');
        }
        return;
      }
      if(act==='release'||!q)return;
      if(q.kind==='gate'){cue('滑过灯门即可','pass');return;}
      if(!onMark(q)){cue('先滑进金色冰花','miss');return;}
      const jump=q.kind==='jump';
      if(act!==(jump?'alt':'tap')){cue(jump?'在这里起跳':'在这里旋转','miss');return;}
      r.move={kind:q.kind,at:t,sign:i?-1:1,duration:jump?length.jump:length.solo,landed:false};
      p.vx*=.12;p.vz*=.12;
      cue(jump?'起跳 · 等待金色提示':'燕式旋转','turn');return;
    }
    if(act==='release'){
      if(solo)return;
      if(r.pending){r.pending=null;cue('已取消，随时再试');return;}
      if(r.move?.kind==='lift'){
        // Never leave a lifted partner suspended. Lower them before releasing.
        r.move.drop=true;r.pending=null;cue('落冰后松手');return;
      }
      r.linked=false;r.move=null;r.pending=null;team=null;
      for(const v of r.people)v.vx=v.vz=0;
      cue('已松手 · 可以各自滑行');return;
    }
    if(r.move){
      const m=r.move,age=t-m.at;
      if(m.kind==='lift'&&!m.drop&&act==='tap'&&age>=readyAt&&age<=landAt&&!m.steady[i]){
        m.steady[i]=true;
        cue(m.steady.every(Boolean)?'双人稳住！':seat[i]+'已稳住','pass');
      }
      return;
    }
    if(solo||!r.linked&&act==='alt'){
      if(p.spin)return;
      p.spin={at:t,sign:c[i].x?Math.sign(c[i].x):i?1:-1,match:solo&&onMark(q)};
      p.vx*=.15;p.vz*=.15;
      const peer=r.people[1-i]?.spin;
      if(!solo&&peer&&t-peer.at<=.65&&peer.sign!==p.spin.sign){
        r.mirrors++;r.score+=190;cue('镜像独旋  +190','sync');
      }else cue('燕式旋转','turn');
      return;
    }
    if(r.people.some(v=>v.spin))return;
    const kind=!r.linked?'join':act==='tap'?'turn':'lift';
    if(kind==='join'&&distance(a,b)>5.5){cue('再靠近一些，5.5 米内可以牵手','miss');return;}
    if(test&&kind!=='join'){
      if(!q||q.kind!==kind||!onMark(q)){
        cue(q?.kind==='gate'?'牵手一起滑过灯门':'先到亮起的花环里','miss');return;
      }
      if(kind==='lift'&&q.base!==i&&!r.pending){
        cue('这次由'+seat[q.base]+'先托起','miss');return;
      }
    }
    const ask=r.pending;
    if(!ask){
      r.pending={kind,i,at:t,until:t+tapWindow[kind]};
      cue(seat[i]+'已准备','count');return;
    }
    if(ask.kind!==kind||ask.i===i)return;
    r.pending=null;
    start(kind,ask.i,t-ask.at,q);
  }
  function paired(){
    const m=r.move,age=m?t-m.at:0;
    const u=c[0],v=c[1],x=u.x+v.x,z=u.z+v.z;
    const aligned=u.x*v.x+u.z*v.z>.36;
    const q=goal(r);
    const near=test&&q?.kind!=='gate'&&onMark(q);
    const pace=m||r.pending?0:near?3.1:aligned?7.6:5.75;
    glide(team,.66*x,.66*z,pace,1.38);
    if(m&&m.kind!=='join')team.face=m.angle+spread(m,age);
    const step=m?.kind==='join'?ease(age/m.duration):1;
    const lift=m?.kind==='lift'?liftPose(age).tuck:0;
    const half=.579-.249*lift;
    const angle=team.face-(m?.base?-1:1)*lift*Math.PI/2;
    for(const [i,p] of r.people.entries()){
      const side=i?1:-1,from=m?.from?.[i];
      const dx=side*half*Math.cos(angle),dz=side*half*Math.sin(angle);
      p.x=(from?.x||0)*(1-step)+(team.x+dx)*step;
      p.z=(from?.z||0)*(1-step)+(team.z+dz)*step;
      p.face=from?turn(from.face,team.face,step):team.face;
      p.vx=team.vx;p.vz=team.vz;
    }
    if(m&&age>=m.duration){
      r.move=null;
      if(m.kind==='turn'){
        r.turns++;if(m.tight)r.sync++;
        score(m.match?q:null,m.tight?320:240,m.tight?'完美双旋':'双人旋转');
      }else if(m.kind==='lift'){
        if(m.drop){press(0,'release');return;}
        const perfect=m.steady.every(Boolean);
        r.lifts++;r.people[m.base].leads++;r.people[1-m.base].flights++;
        if(perfect)r.perfect++;
        score(m.match?q:null,perfect?500:300,perfect?'星光稳落':'托举落冰');
      }
    }else if(!m&&test&&q?.kind==='gate'&&onMark(q)){
      if(c.every(v=>t-v.active<.62)&&Math.hypot(team.vx,team.vz)>.45){
        score(q,180,'点亮灯门');
      }
    }
  }
  function single(i){
    const p=r.people[i],f=c[i],q=goal(r);
    const near=solo&&onMark(q);
    glide(p,f.x,f.z,p.spin||r.pending||r.move?0:near?3.8:6.35,1.12);
    if(skill){
      const m=r.move;
      if(m&&t-m.at>=m.duration){
        r.move=null;
        if(m.kind==='turn'){r.turns++;score(q,300,'燕式旋转');}
        else {
          r.jumps++;if(m.landed)r.perfect++;
          score(q,m.landed?500:300,m.landed?'完美落冰':'跳跃落冰');
        }
      }else if(near&&q.kind==='gate'&&t-f.active<.62&&Math.hypot(p.vx,p.vz)>.45)score(q,180,'点亮灯门');
      return;
    }
    if(p.spin&&t-p.spin.at>=length.solo){
      p.solos++;
      if(p.spin.match)score(q,180,'点亮冰花');
      p.spin=null;
    }
  }
  function simulate(){
    r.elapsed=t;
    if(r.pending&&t>r.pending.until){r.pending=null;cue('错过一拍 · 可以再试','miss');}
    for(const i of cast){
      const v=c[i];
      if(t-v.last>.48||ending)v.x=v.z=0;
      if(Math.hypot(v.x,v.z)>.13)v.active=t;
    }
    for(const i of r.ids)if(c[i].act){press(i,c[i].act);c[i].act=null;}
    if(r.linked)paired();
    else {
      for(const i of cast)single(i);
      if(!solo){
        const d=distance(a,b);
        if(d<.85){
          const x=d?(b.x-a.x)/d:1,z=d?(b.z-a.z)/d:0;
          for(const [i,p] of r.people.entries()){
            const k=(i?1:-1)*(.85-d)/2;
            p.x+=k*x;p.z+=k*z;constrain(p,1);
          }
        }
      }
    }
  }
  function update(now){
    if(now<0)return;
    const end=Math.floor(60*Math.min(now,r.limit??Infinity));
    while(frame<end){
      t=++frame/60;
      simulate();
      if(ending&&t>=ending)break;
    }
    if(ending&&t>=ending||r.limit&&t>=r.limit){
      r.complete=r.index===r.total;
      r.stars=r.complete?skill?1+r.perfect:test?1+Number(r.sync>0)+Number(r.perfect===2):3:0;
      r.elapsed=+t.toFixed(2);
      r.move=null;r.pending=null;
      r.record=r.complete&&r.score>r.best;
      if(r.record){r.best=r.score;records.set(key,r.best);}
      return 'finish';
    }
    if(frame-last>=2){last=frame;return 'progress';}
  }
  return {input,update};
}
