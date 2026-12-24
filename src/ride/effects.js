import {outline,trainShow} from '../story/fireworks.js';
import {recital} from '../advent/enabled.js';
import * as T from 'three';
import {workshop,group,seeded,pi,tau} from '../corner/craft.js';
import {smooth} from '../eve/score.js';

// A pair of felt rink mascots. Their skates never write traveller tracks.
function skaters(game){
  const root=group(game.scene);
  const pair=[0,1].map(i=>{
    const doll=group(root),body=group(doll),b=workshop(body,game.kit);
    const red=i?0x257868:0xd43729,ink=0x20243a,white=0xfff1da;
    b.ball('felt',ink,0,.623,0,.394,.532,.325);
    b.ball('felt',white,0,.611,.127,.34,.431,.232);
    b.ball('felt',ink,0,1.104,0,.395,.367,.372);
    for(const s of [-1,1]){
      b.ball('felt',white,s*.132,1.071,.181,.222,.231,.191);
      b.dot('plain',0x25131a,s*.131,1.102,.365,.032,.044,.024);
      b.dot('glow',0xffefb5,s*.13,1.12,.389,.009,.011,.007);
    }
    b.ball('felt',0xf8a434,0,1.005,.39,.099,.059,.093);
    b.put('ring','knit',red,0,.858,0,.34,.328,.807,pi/2);
    b.ball('knit',red,0,1.356,0,.388,.249,.38);
    b.put('ring','knit',white,0,1.278,0,.362,.356,.63,pi/2);
    b.ball('felt',white,.008,1.629,-.046,.106,.111,.114);
    b.box('knit',red,.102,.826,-.411,.218,.081,.577,-.22,-.26);
    b.finish();
    const fins=[],feet=[];
    for(const s of [-1,1]){
      const fin=group(body,s*.316,.789,0),f=workshop(fin,game.kit);
      f.ball('felt',ink,s*.178,-.137,0,.254,.099,.136,0,0,-s*.56);f.finish();fins.push(fin);
      const foot=group(doll,s*.15,.131,0),g=workshop(foot,game.kit);
      g.ball('leather',0xe8963c,0,0,.04,.133,.088,.193);
      g.box('plain',0xb6cedb,0,-.089,0,.034,.074,.431);
      g.finish();feet.push(foot);
    }
    const shade=workshop(doll,game.kit);
    shade.put('disk','shadow',0x241934,0,.006,0,1.65,1,1.28);shade.finish();
    return {doll,body,fins,feet};
  });
  root.visible=false;
  return (active,t,reduce)=>{
    root.visible=!!active;
    if(!active)return;
    for(const [i,{doll,body,fins,feet}] of pair.entries()){
      const a=(reduce?.82:t*.645)+i*pi,u=Math.sin(6*a),v=Math.cos(6*a);
      doll.position.set(60+3.27*Math.sin(a),.058,-47+2.42*Math.cos(a));
      doll.rotation.y=Math.atan2(3.27*Math.cos(a),-2.42*Math.sin(a));
      body.position.y=.038*Math.abs(v);
      body.rotation.set(.127,.07*u,-.2+.116*u);
      for(let j=0;j<2;j++){
        const k=j?1:-1,w=Math.max(0,k*v);
        feet[j].position.set(k*(.153+w*.147),.131+.088*w,-.169*w);
        feet[j].rotation.y=k*w*.47;
        fins[j].rotation.z=k*(.61+.23*v);
      }
    }
  };
}
function display(game){
  const root=group(game.scene),rng=seeded(9048);
  const count=1250,g=new T.BufferGeometry();
  const position=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
  const color=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',position);g.setAttribute('color',color);
  for(const size of [1.23,3.72]){
    const mat=new T.PointsMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      map:game.kit.radial,size,opacity:size>2?.165:1});
    const plume=new T.Points(g,mat);plume.frustumCulled=false;root.add(plume);
  }
  const sparks=Array.from({length:count},(_,j)=>{
    const radiating=j>=840,u=j%420/420;
    return {u,w:rng(),h:rng(),shine:rng(),z:rng()-.5,delay:radiating?rng()*.47:j>=420?.034:0,
      shape:[-1,0,1,2].map(k=>outline(k,u))};
  });
  root.visible=false;
  return (t,plan,reduce)=>{
    const total=plan?.sparks.length||1;
    const n=Math.min(total-1,Math.floor((t-57)/8.54*total)),kind=plan?.sparks[n];
    const age=(t-57)*total-n*8.54;
    root.visible=t>=57&&t<66&&kind!=null;
    if(!root.visible)return;
    const launch=smooth(age,.39,2.07),opening=smooth(age,1.97,3.8);
    for(let j=0;j<count;j++){
      const p=sparks[j],burst=Math.max(0,age-1.98-p.delay);
      let [x,y]=p.shape[kind+1];
      const shower=j>=840;
      let power=smooth(age,.36,1.26)*(1-smooth(burst,2.87+p.w,5.13+p.w*1.43));
      if(!opening){
        x=(p.w-.5)*.22;
        y=-(1-launch)*19-p.h*4;
        power*=j<105?.58:0;
      }else if(shower){
        const spread=11*(1-Math.exp(-burst*1.86))*(.56+p.h*.59);
        x=Math.sin(p.u*tau)*spread;y=Math.cos(p.u*tau)*spread-.353*burst*burst;
        power*=.76*(1-smooth(burst,1.54,4.05));
      }else{
        const expand=(1-Math.exp(-burst*2.83))*7.82;
        x=x*expand+(p.w-.5)*(.157+.253*burst);
        y=y*expand+(p.h-.5)*.326-Math.max(0,burst-2.65)**2*.347;
        power*=.68+1.7*p.shine;
      }
      if(!reduce)power*=.86+.14*Math.cos(9.7*age+32*p.w);
      position.setXYZ(j,x+4.25,24.62+y,-7.15+p.z*(shower?9:1.51));
      const cool=kind===1,rose=kind===2;
      color.setXYZ(j,power*(cool?.47:2.36),power*(rose?.27:1.16),power*(cool?2.38:rose?.49:.16+.3*p.shine));
    }
    position.needsUpdate=color.needsUpdate=true;
  };
}
export function scenery(game){
  const fireworks=recital?trainShow(game):display(game),ice=skaters(game);
  return (scene,t,plan)=>{
    fireworks(t,plan,game.view.reduce);
    ice(scene?.skater,t,game.view.reduce);
  };
}
