import * as T from 'three';
import {group,workshop,paint} from '../corner/craft.js';
import {surface} from '../corner/locomotion.js';

import {booth,atCounter} from './bank.js';

// Open serving window, skates for hire and a snow-loaded gable facing the path.
export function checkpoint(game,enter,spin){
  const {x,z}=booth,root=group(game.scene,x,surface(x,z),z),b=workshop(root,game.kit);
  root.name='冰湖检查站';
  const snow=0xfff9ea,red=0xba332b,pine=0x145046,gold=0xffc571,oak=0x994724,walnut=0x592c20;
  b.box('wood',walnut,0,.12,0,3.14,.244,2.02);
  for(let j=0;j<11;j++){
    const h=.18+j*.18;
    b.box('wood',j%2?oak:0xb1572b,0,h,-.86,2.94,.194,.17);
    if(j<4)b.box('wood',j%2?pine:0x1c6053,0,h,.84,2.94,.194,.16);
    for(const s of [-1,1])b.box('wood',j%2?0xa6582d:oak,s*1.37,h,0,.19,.19,1.86);
  }
  b.box('wood',walnut,0,.87,.94,3.19,.135,.52);
  b.box('wood',0xd08c50,0,.946,.94,3.19,.045,.52);
  b.box('glow',0xffb360,0,1.41,-.75,1.45,.81,.05);
  for(const i of [-1,0,1])b.box('wood',walnut,i*.71,1.41,-.7,.053,.89,.072);
  for(const i of [-1,0,1])b.box('wood',walnut,0,1.41+i*.41,-.7,1.52,.061,.073);
  for(const s of [-1,1]){
    const dx=s*1.36;
    b.box('post',walnut,dx,1.15,.865,.2,2.3,.22);
    for(let j=0;j<8;j++)b.box('knit',j%2?red:snow,dx,1.07+.123*j,.872,.212,.107,.227);
    b.stick('post',walnut,[dx,1.75,.83],[s*.91,2.17,.83],.066);
    b.box('copper',gold,dx,1.68,1.11,.28,.058,.28);
    b.box('glow',0xffb75a,dx,1.86,1.11,.19,.32,.19);
    b.put('cone','enamel',pine,dx,2.1,1.11,.2,.24,.2);
    b.dot('snow',snow,dx,.18,1,.48,.21,.31);
    for(let j=0;j<3;j++)b.dot('snow',snow,dx,.972,j*.126+.82,.29,.064,.14);
    b.box('wood',walnut,s*.85,2.62,0,1.98,.19,2.53,0,0,-s*.39);
    b.box('snow',snow,s*.875,2.75,0,2.04,.238,2.59,0,0,-s*.39);
    for(let j=0;j<8;j++){
      const u=s*(.1+j*.23),h=3.112-Math.abs(u)*.41;
      b.dot('snow',snow,u,h,1.22,.186,.137+.042*Math.sin(5*j),.16);
      b.dot('glow',[gold,red,0xffe8a1,0x51c69b][j%4],u,h-.32,1.238,.053,.073,.053);
    }
    b.box('wood',0x23736b,dx*.64,.47,.97,.068,.66,.047,0,0,s*.6);
  }
  for(let j=0;j<6;j++)b.box('wood',pine,0,2.16+j*.149,0,3.37-j*.54,.165,1.92);
  b.box('wood',walnut,0,2.288,1.13,2.56,.806,.16);
  // Steel runners, heels, boot shafts, laces and a brass counter bell.
  for(let j=0;j<2;j++){
    const u=.68+j*.296;
    b.box('copper',0xb6d5df,u,1.007,1.005,.309,.026,.035);
    for(const s of [-1,1])b.box('copper',gold,u+s*.085,1.044,1.005,.019,.064,.034);
    b.box('enamel',snow,u,1.117,1.005,.279,.112,.133);
    b.box('enamel',snow,u+.054,1.211,1.005,.162,.199,.149);
    b.box('knit',red,u+.054,1.294,1.005,.171,.046,.152);
    for(let k=0;k<3;k++)b.stick('plain',red,[u-.043,1.16+.036*k,1.079],[u+.022,1.166+.036*k,1.079],.009);
  }
  b.dot('copper',gold,-.625,1,1.03,.142,.101,.138);
  b.dot('copper',gold,-.625,1.109,1.03,.04,.04,.04);
  b.finish();
  const map=paint(512,g=>{
    g.fillStyle='#104940';g.fillRect(0,0,512,512);
    g.lineWidth=5;g.strokeStyle='#e8b867';g.strokeRect(7,17,498,478);
    g.textAlign='center';g.textBaseline='middle';
    g.scale(1,3.35);g.fillStyle='#fff3cd';
    g.font='bold 76px "Microsoft YaHei",sans-serif';g.fillText('冰湖检查站',256,79);
    g.fillStyle='#ffcf76';g.font='40px sans-serif';g.fillText('✦',40,79);g.fillText('✦',472,79);
  });
  const front=new T.Mesh(new T.PlaneGeometry(2.4,.705),new T.MeshBasicMaterial({map}));
  front.position.set(0,2.288,1.216);
  const back=front.clone();back.rotation.y=Math.PI;back.position.z=-.976;
  root.add(front,back);
  const btn=document.createElement('button');
  btn.id='lakeStop';btn.className='pine';btn.type='button';btn.hidden=true;
  btn.innerHTML='冰湖检查站 <span>选择玩法 ›</span>';
  const turn=document.createElement('button');
  turn.id='lakeSpin';turn.className='pine';turn.type='button';turn.hidden=true;turn.textContent='旋转';
  turn.addEventListener('click',spin,{signal:game.signal});
  document.getElementById('ui').append(btn,turn);
  btn.addEventListener('click',enter,{signal:game.signal});
  game.signal.addEventListener('abort',()=>{map.dispose();btn.remove();turn.remove();},{once:true});
  const windowBox=new T.Box3(new T.Vector3(x-1.55,.15,z-.95),new T.Vector3(x+1.55,2.98,z+1.22));
  return {
    frameDesk(){
      // Frame the attendant beside the traveller, above the ticket choices.
      const wide=game.view.camera.aspect>.88;
      game.view.sportShot={x:x+(game.p.x<x-.24?.52:-.74),z:z+.41,y:.79,
        arm:wide?6.48:8.24,yaw:0,tilt:.15,fov:wide?53:63,high:0};
    },
    hit:ray=>!btn.hidden&&ray.intersectsBox(windowBox),
    get available(){return !btn.hidden;},
    tick(visible,onIce){
      btn.hidden=!visible||onIce||!atCounter(game.p);
      turn.hidden=!visible||!onIce;
    }
  };
}
