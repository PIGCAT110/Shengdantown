import {clamp,ease,liftPose,spread} from './course.js';

// Four beats per bar. A lift is a call and response, one beat apart.
export const beat=.6, bars=20, duration=beat*bars*4, tolerance=.34;
export const title='雪落时的约定';
export const phrases=['初雪','月影','星河','谢幕'];
export const motionNames={join:'牵手',turn:'旋转',lift:'托举',steady:'稳住',bow:'谢幕'};
const script=[
  [4,'join'],[8,'turn'],[16,'lift',0],[20,'steady'],
  [28,'join'],[32,'lift',1],[36,'steady'],[44,'turn'],
  [52,'join'],[56,'turn'],[64,'lift',0],[68,'steady'],[76,'bow']
];
export function program(variant=0){
  return script.map(([n,kind,leader])=>{
    const base=leader==null?null:leader^variant;
    const at=n*beat,targets=[0,1].map(i=>at+(base!=null&&i!==base?beat:0));
    return {n,kind,base,at,targets,until:Math.max(...targets)+tolerance,
      key:kind==='turn'?'turn':kind==='lift'?'alt':'tap'};
  });
}
export const routine=[program(),program(1)];
export const soloRoutine=program().map(q=>({...q,base:null,targets:[q.at],until:q.at+tolerance}));
export const soloMoves={join:'展臂',turn:'旋转',lift:'跳跃',steady:'稳住',bow:'谢幕'};
export function grade(q,hits){
  const done=hits.every(v=>typeof v==='number');
  if(!done)return {done,tech:0,harmony:0,points:0,label:'错过'};
  const delta=hits.map((t,i)=>t-q.targets[i]);
  const gap=Math.abs(delta.length===1?delta[0]:delta[0]-delta[1]);
  const worst=Math.max(...delta.map(Math.abs));
  // Technical marks reward completing both roles on the musical accent.
  // Harmony measures relative timing after subtracting the intended canon.
  const tech=30+Math.round(30*clamp(1-(worst-.09)/(tolerance-.09)));
  const harmony=Math.round(40*clamp(1-(gap-.075)/.36));
  const points=tech+harmony;
  return {done,tech,harmony,points,gap:Math.round(gap*1000),label:points===100?'完美':points>=80?'合拍':'接上了'};
}

// Two broad arcs and a final glide into the footlights. The room selects
// the steps. Every camera can evaluate the same path between snapshots.
export function skatePhrase(r,t){
  const m=r.move,age=m?t-m.at:0;
  const phase=2*Math.PI*t/duration,k=r.variant?-1:1;
  const x=12*Math.sin(phase)*k,z=-10*Math.cos(phase*2);
  if(r.duo===false)return r.people.map((p,i)=>i===r.ids[0]?{...p,x,z,face:Math.PI+.34*Math.sin(3*phase)*k,
    vx:k*Math.PI*.5*Math.cos(phase),vz:Math.PI*5/6*Math.sin(phase*2)}:null);
  const open=r.linked?0:ease((t-(r.openAt??-2))/.9);
  const close=m&&(m.kind==='join'||m.approach)?1-ease(age/(m.kind==='join'?.82:.5)):0;
  const tuck=m?.kind==='lift'?liftPose(age).tuck:0;
  const half=.579+.57*Math.max(open,close)-.249*tuck;
  // Finish most of the lift turn before the steady beat, then hold
  // a three-quarter profile until the lowering knee takes the weight.
  const rotary=m?.kind==='lift'?2*Math.PI*m.sign*(.889*ease((age-.05)/1.91)+.111*ease((age-2.5)/1.56)):
    m?spread(m,age):0;
  const face=Math.PI+.34*Math.sin(phase*3)*k*(1-.94*tuck)+rotary;
  const angle=face-(m?.base?-1:1)*tuck*Math.PI/2;
  return r.people.map((a,i)=>{
    const side=i?1:-1;
    return {...a,x:x+side*half*Math.cos(angle),z:z+side*half*Math.sin(angle),face,
      vx:k*Math.PI*.5*Math.cos(phase),vz:Math.PI*5/6*Math.sin(phase*2)};
  });
}
