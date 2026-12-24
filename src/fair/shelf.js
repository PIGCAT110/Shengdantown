import {pi,tau,group} from '../corner/craft.js';
import {part,red,green,gold,cream,ink,wood,sides,motif,bell,pineTrim,sparks} from './props.js';

function toy(b,k){
  const x=0,y=0,z=.102;
  if(k===0){
    b.put(bell,'copper',gold,x,y,z,.15,.153,.142);
    b.dot('enamel',red,0,-.105,z,.043,.042,.042);
    b.put('ring','knit',red,0,.113,z,.05,.049,.13);
  }else if(k===1||k===5){
    motif(b,k===1?1:2,k===1?0xffa71e:red,0,0,z,.165);
    b.dot('plain',cream,-.05,.055,.152,.021,.029,.016);
  }else if(k===2){
    for(let j=0;j<6;j++){
      const a=tau*j/6,ray=(d,e=0)=>[Math.sin(a)*d+Math.cos(a)*e,Math.cos(a)*d-Math.sin(a)*e,z];
      b.stick('plain',0x2988ad,ray(0),ray(.155),.017);
      for(const s of sides)b.stick('plain',0x2988ad,ray(.071),ray(.12,.039*s),.014);
    }
    b.dot('enamel',0x96edff,0,0,.117,.045,.046,.031);
  }else if(k===3){
    b.box('wood',wood,0,-.109,z,.074,.098,.069);
    for(let j=0;j<3;j++)b.put('cone','felt',[green,0x188859,0x57a967][j],0,-.039+j*.069,z,.143-j*.027,.175,.078);
    b.dot('copper',gold,0,.162,z,.029,.031,.026);
  }else{
    for(const s of sides){
      b.ball('felt',green,s*.055,.083,z,.089,.045,.039,0,0,.51*s);
      b.ball('enamel',0xd42e32,s*.065,-.033,z,.081,.089,.074);
      b.dot('plain',cream,s*.065-.019,-.005,z+.07,.016,.019,.011);
    }
  }
}

export function shelf(root,kit){
  const fx=sparks(root,kit);
  root.position.set(1,.058,69.32);
  part(root,kit,b=>{
    for(const s of sides){
      b.box('post',red,s*1.787,1.44,0,.157,2.88,.286);
      b.box('wood',wood,s*1.77,.11,0,.435,.169,.661);
      for(const y of [.334,2.48,2.64])b.box('copper',gold,s*1.787,y,0,.192,.069,.32);
      for(let j=0;j<6;j++)b.dot('glow',gold,s*1.79,.56+.334*j,.15,.024,.031,.021);
      b.dot('snow',cream,s*1.79,.127,.26,.37,.132,.252);
    }
    b.box('wood',wood,0,1.42,-.115,3.54,2.37,.171);
    b.box('knit',green,0,1.42,-.01,3.43,2.27,.046);
    for(const y of [.29,2.55])b.box('copper',gold,0,y,.036,3.61,.038,.055);
    b.box('wood',wood,0,.23,.044,3.81,.106,.53);
    for(let j=-9;j<=9;j++){
      const x=j*.209,c=j%2?red:cream;
      b.box('knit',c,x,2.811,.04,.208,.125,.853,.266);
      b.ball('knit',c,x,2.691,.412,.106,.087,.05);
      b.dot('snow',0xfffbf1,x,2.925,.062,.186,.117+j%3*.017,.382,.223);
    }
    pineTrim(b,3.77,2.694,.439);
    motif(b,1,gold,0,2.826,.491,.177,'glow');
  });
  const blank=part(root,kit,b=>{
    b.box('wood',0xa1542b,0,0,0,.434,.415,.118);
    b.box('leather',0xfbe4bb,0,0,.048,.414,.398,.069);
    b.dot('plain',0xe8bd89,0,0,.082,.163,.158,.003);
    for(const s of sides)for(const d of sides)b.dot('copper',gold,.168*s,.154*d,.087,.014,.014,.008);
  });
  const types=Array.from({length:6},(_,k)=>part(root,kit,b=>toy(b,k)));
  const marker=part(root,kit,b=>{
    for(const s of sides){
      b.box('glow',0xffb623,s*.22,0,.11,.024,.441,.028);
      b.box('glow',0xffb623,0,s*.211,.11,.442,.024,.028);
    }
    b.put('ring','glow',gold,0,0,.115,.173,.173,.06);
  });
  blank.visible=marker.visible=false;types.forEach(g=>g.visible=false);
  const tiles=Array.from({length:24},()=>{
    const node=group(root),back=blank.clone(),on=marker.clone();
    back.visible=true;node.add(back,on);
    return {node,on,kind:null};
  });
  const path=Array.from({length:3},()=>part(root,kit,b=>b.box('glow',0xffac12,0,0,0,1,.036,.035)));
  const jewels=Array.from({length:4},()=>part(root,kit,b=>b.dot('glow',cream,0,0,0,.047,.048,.038)));
  let previous,since=-9,line,cols;
  const center=(x,y)=>[(x-(cols-1)/2)*.497,1.43+((cols===6?1.5:1)-y)*.472];
  return {enter(state,r){previous=r;line=null;since=-9;cols=r.outdoor?6:4;},
    draw(r,f,t,mode,api){
      if(r.score>previous.score){
        since=t;line=r.path.map(([x,y])=>center(x,y));
        fx.burst(t,...line.at(-1),.27);
      }else if(!r.path)line=null;
      previous=r;
      const u=api.reduce?1:Math.min(1,(t-since)/.29);
      tiles.forEach(({node,on},j)=>{
        const k=r.tiles[j],item=tiles[j];
        if(k!==item.kind){
          item.model?.removeFromParent();item.kind=k;
          if(k!=null){item.model=types[k].clone();item.model.visible=true;node.add(item.model);}
        }
        const lit=f.pick?.includes(j)||j===r.first||f.cursor===j;
        node.visible=k!=null||f.cursor===j;
        const [x,y]=center(j%cols,Math.floor(j/cols));
        node.position.set(x,y+(1-u)*.085,lit?.201:.097);
        on.visible=lit;
        node.rotation.z=lit&&!api.reduce?.047*Math.sin(6*t):0;
        node.children[0].visible=k!=null;
        if(k!=null)api.points.push(['pad'+j,x,y,.173,.238]);
      });
      for(const [j,bead] of jewels.entries()){
        const a=t-since<1.45&&line?.[j],b=a&&line[j+1];
        bead.visible=!!a;if(a)bead.position.set(...a,.451);
        if(j===3)continue;
        const bar=path[j];bar.visible=!!b;
        if(!b)continue;
        const dx=b[0]-a[0],dy=b[1]-a[1];
        bar.position.set(a[0]+dx/2,a[1]+dy/2,.451);
        bar.scale.x=Math.hypot(dx,dy);bar.rotation.z=Math.atan2(dy,dx);
      }
      fx.draw(t,api.reduce);
      const poses=sides.map((s,i)=>api.person(i,s*2.204,0,.556,-s*1.91,r.first!=null&&r.by===i?.18:.014));
      return {poses,shot:api.shot(mode===1?[1.57,2.73,4.93]:mode===2?[0,1.42,4.12]:[.14,1.95,4.81],
        [0,1.412,.14],mode===2?40:43,3.8)};
    }};
}
