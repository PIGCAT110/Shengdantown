// Numerical motion audit using the bound meshes. Offline browser is only
// needed for canvas materials. There is no replacement animation or mock IK.
const {launch,fs,root,file,hash,assert}=require('./corner-env.cjs');
const esbuild=require('esbuild');
const bundle=esbuild.buildSync({bundle:true,format:'iife',write:false,stdin:{resolveDir:process.cwd(),contents:`
  import * as T from 'three';
  import {textileKit} from './src/corner/craft.js';
  import {traveller} from './src/corner/friends.js';
  import {cat} from './src/corner/tabby.js';
  import {drive,surface,summit,groomed} from './src/corner/locomotion.js';
  import {collision,stand,platformBells,bells} from './src/corner/score.js';
  const scene=new T.Scene(),kit=textileKit(),camera=new T.PerspectiveCamera();
  const a=traveller(scene,kit,0),b=traveller(scene,kit,1),animal=cat(scene,kit);
  let epoch=0;
  const {abs,hypot,min,max,PI}=Math;
  const view={yaw:0,reduce:false,showBody:true,camera,look:{yaw:0}};
  const gap=(a,b)=>hypot(...a.map((v,j)=>v-b[j]));
  const bases=new Map();
  function vertices(foot){
    if(!bases.has(foot)){
      const pts=foot.getObjectByName('piste-board').getObjectByName('enamel').geometry.attributes.position;
      const unique=new Map();
      for(let i=0;i<pts.count;i++){
        const p=new T.Vector3().fromBufferAttribute(pts,i);
        if(p.y>-.034)continue;
        unique.set(p.toArray().join(','),p);
      }
      bases.set(foot,[...unique.values()]);
    }
    return bases.get(foot);
  }
  const compact=x=>JSON.parse(JSON.stringify(x,(_,v)=>typeof v==='number'?Number(v.toFixed(7)):v));
  function run(actor,mode,hz){
    const ski=mode==='ski',ice=mode==='ice',run=mode==='run',turn=mode==='turn';
    const p={x:ski?summit.x:ice?60:0,z:ski?summit.z:ice?-37:116,face:ski?PI:0,epoch:++epoch,ski};
    view.look.yaw=view.yaw=p.face;
    const count=hz*(ski?5:3),dt=1/hz;
    let prev,prior=null,total=0,phase=0;
    const limits={plants:0,air:0,footSlip:0,ankleLimit:0,knee:[180,0],y:[100,-100],error:0,
      armErr:0,minElbow:180,maxElbow:0,opposed:0,together:0,maxHipChange:0,lockedPairs:0,contact:0,boardBase:0,poleMin:1,poleMax:0};
    const peaks={},bdSet=new Map(),shoe=new T.Vector3();
    const range={};
    function sample(k,x){
      const pair=range[k]??=[Infinity,-Infinity];
      pair[0]=min(x,pair[0]);pair[1]=max(x,pair[1]);
    }
    for(let i=0;i<=count+hz;i++){
      const t=i/hz,active=i>0&&i<=count,r=turn?(t<.7?0:t<1.56?1:t<2.24?0:-1):ski?.67*Math.sin(t*2.17):0;
      if(i)drive(p,view,active&&(turn?r===0:true)?1:0,active?r:0,run,dt,collision);
      const y=surface(p.x,p.z);
      actor.pose(p,y,t,i?dt:0,view,false,null);
      if(hz===60&&i%3===0)fabricTest(actor);
      const s=actor.report(),legs=s.legs;total+=actor.gait.events.length;
      const test=(name,d)=>{
        if(d>limits[name]){limits[name]=d;peaks[name]=[i,t,s.phase];}
      };
      if(![...s.pelvis,...legs.flatMap(l=>l.joint),...s.arms.flatMap(l=>l.end)].every(Number.isFinite))throw Error('Nonfinite transform');
      if(i>0)test('maxHipChange',abs(s.pelvis[1]-prev.pelvis[1]));
      limits.y=[min(limits.y[0],s.pelvis[1]),max(limits.y[1],s.pelvis[1])];
      if(!legs[0].plant&&!legs[1].plant)limits.air++;
      if(ski){
        if(s.poles.length!==2)throw Error('Missing poles');
        for(const pole of s.poles){
          limits.poleMin=min(limits.poleMin,pole.height);limits.poleMax=max(limits.poleMax,pole.height);
        }
      }
      for(const [j,l] of legs.entries()){
        const old=prev?.legs[j],arm=s.arms[j];
        const low=min(...l.ground.map(q=>q[1]-surface(q[0],q[2])));
        const f=actor.gait.feet[j];
        const shin=Math.atan2(l.joint[2]-l.end[2],l.joint[1]-l.end[1]);
        if(t>1.05&&active){
          sample('ankleDegrees',(shin-f.pitch-f.slope)*180/PI);
          sample('kneeDegrees',l.flex);
          sample('bootClearance',low);
          sample('swingHeight',f.lift);
        }
        test('ankleLimit',l.error);test('armErr',arm.error);
        limits.knee=[min(limits.knee[0],l.flex),max(limits.knee[1],l.flex)];
        limits.minElbow=min(limits.minElbow,arm.flex);limits.maxElbow=max(limits.maxElbow,arm.flex);
        if(l.plant&&!ice&&!ski){
          limits.plants++;test('contact',abs(low));
          if(old?.plant&&old.step===l.step){
            const anchorSlip=gap(l.anchor,old.anchor);
            test('footSlip',anchorSlip);limits.lockedPairs++;
          }
        }
        if(ski){
          if(!l.board||l.blade)throw Error('Missing double boards');
          test('boardBase',abs(low-.051));
          // Re-read the merged, bound ski in world space independently
          // of the contact solver. Check the two running areas separately.
          let rear=Infinity,front=Infinity,contact=Infinity;
          for(const point of vertices(actor.boots[j])){
            shoe.copy(point).applyMatrix4(actor.boots[j].matrixWorld);
            const clearance=shoe.y-groomed(shoe.x,shoe.z);
            if(point.z<-.26)front=min(front,clearance);
            if(point.z>.26)rear=min(rear,clearance);
            contact=min(contact,clearance);
          }
          sample('skiContact',contact);
          sample('frontSnowGap',front);sample('rearSnowGap',rear);
          if(active&&abs(s.bank)>.115){
            const load=(s.bank<0?1:0);
            sample('outsideExtension',legs[1-load].flex-legs[load].flex);
          }
        }
        if(ice&&(!l.blade||l.board))throw Error('Bad skate mount');
      }
      for(const [j,l] of [...legs,...s.arms].entries()){
        const lengths=[gap(l.a,l.joint),gap(l.joint,l.end)];
        if(!bdSet.has(j))bdSet.set(j,lengths);
        test('error',gap(lengths,bdSet.get(j)));
      }
      const feet=legs[0].end[2]-legs[1].end[2],hands=s.arms[0].end[2]-s.arms[1].end[2];
      if(t>.6&&i<count&&abs(feet)>.141&&abs(hands)>.104){
        if(hands*feet<0)limits.opposed++;else limits.together++;
      }
      if(i===count)phase=s.phase;
      prev=s;
    }
    return compact({id:actor.root.name,mode,hz,steps:total,phase,limits,range,peaks,end:[p.x,p.z]});
  }
  // Compare actual deformed cross-sections with the bind rings. A basic
  // two-transform blend would flatten the fabric at a 100 degree bend.
  const cloth={};
  const sections=new Map([[a,[]],[b,[]]]);
  for(const actor of [a,b])for(const mesh of actor.rig.meshes){
    if(mesh.name!=='coat-sleeve'&&mesh.name!=='ribbed-tights')continue;
    const {position:p,skinIndex:id,skinWeight:w}=mesh.geometry.attributes;
    let i=0,weight=0;
    for(let k=0;k<p.count;k++){
      if(w.getY(k)>weight&&mesh.skeleton.bones[id.getY(k)].name.endsWith('.Fold')){
        i=k;weight=w.getY(k);
      }
    }
    if(weight<.84)throw Error('Missing deform ring '+mesh.name);
    const n=mesh.name==='coat-sleeve'?88:84,first=i-i%(n+1);
    const points=Array.from({length:n},(_,j)=>new T.Vector3().fromBufferAttribute(p,first+j));
    const name=actor.root.name+'.'+mesh.skeleton.bones[id.getY(i)].name;
    const stats=cloth[name]={min:1,max:1,samples:0,peak:0};
    sections.get(actor).push({mesh,n,first,points,stats,hinge:mesh.skeleton.bones[id.getZ(i)]});
  }
  function fabricTest(actor=a){
    actor.root.updateMatrixWorld(true);actor.rig.skeleton.update();
    for(const {mesh,n,first,points,stats,hinge} of sections.get(actor)){
      const pose=points.map((p,i)=>mesh.applyBoneTransform(first+i,p.clone()));
      stats.peak=max(stats.peak,360/PI*Math.acos(min(1,abs(hinge.quaternion.w))));
      for(let j=0;j<n/2;j++){
        const k=j+n/2,ratio=pose[j].distanceTo(pose[k])/points[j].distanceTo(points[k]);
        stats.min=min(stats.min,ratio);stats.max=max(stats.max,ratio);stats.samples++;
      }
    }
  }
  const tests=[];
  for(const actor of [a,b])for(const mode of ['walk','turn','run','ice','ski'])for(const hz of [30,60,144])tests.push(run(actor,mode,hz));
  // Measure the deformed sole and pads as well as the animated anchors.
  // Bone matrices here map bind-pose vertices directly into world space.
  const paws=[],soles={samples:0,lowest:1,highestPlant:-1,lowestPlant:1,legs:{}};
  const socks=animal.nodes.root.children.filter(o=>o.isSkinnedMesh&&/^(L|R)[.](Fore|Hind)Fur$/.test(o.name));
  if(socks.length!==4)throw Error('Four skinned kitten legs required');
  const pads=animal.nodes.paws.map(bone=>{
    const pieces=[];bone.traverse(o=>{if(o.isMesh)pieces.push(o);});return pieces;
  });
  function soleAudit(state){
    const sk=socks[0].skeleton;
    animal.nodes.root.updateWorldMatrix(true,true);sk.update();
    for(const [j,sock] of socks.entries()){
      const {position:p,skinIndex:id,skinWeight:w}=sock.geometry.attributes;
      const b=sk.boneMatrices;
      let h=1;
      for(let i=0;i<p.count;i++){
        let y=0;
        for(let k=i*4;k<i*4+4;k++){
          if(!w.array[k])continue;
          const n=id.array[k]*16;
          y+=w.array[k]*(b[n+1]*p.getX(i)+b[n+5]*p.getY(i)+b[n+9]*p.getZ(i)+b[n+13]);
        }
        h=min(h,y);
      }
      // The sole pads are rigid children of the paw and digit joints.
      for(const mesh of pads[j]){
        const t=mesh.geometry.attributes.position,e=mesh.matrixWorld.elements;
        for(let i=0;i<t.count;i++)h=min(h,e[1]*t.getX(i)+e[5]*t.getY(i)+e[9]*t.getZ(i)+e[13]);
      }
      h-=surface(state.position[0],state.position[2]);
      soles.lowest=min(soles.lowest,h);soles.samples++;
      const pair=soles.legs[sock.name]??=[1,-1];
      if(state.paws[j].plant){
        soles.lowestPlant=min(soles.lowestPlant,h);soles.highestPlant=max(soles.highestPlant,h);
        pair[0]=min(pair[0],h);pair[1]=max(pair[1],h);
      }
    }
  }
  for(const seated of [false,true]){
    let error=0,floor=0,peak=0,flex=[999,0],slip=0,prev=null,frames=0;
    const viewer={x:seated?22.65:0,z:seated?122.861:116,epoch:++epoch,cat:seated};
    for(let i=0;i<600;i++){
      animal(i/60,false,seated,1/60,viewer,view,false);
      const state=animal.report();
      if(i%5===0)soleAudit(state);
      for(const [j,l] of state.paws.entries()){
        if(l.plant||seated){
          const at=abs(l.point[1]-.058-.042);
          if(at>floor){floor=at;peak=i;}
          if(prev?.paws[j].plant){slip=max(slip,gap(prev.paws[j].point,l.point));frames++;}
        }
        error=max(error,l.error);flex=[min(flex[0],l.flex),max(flex[1],l.flex)];
      }
      prev=state;
    }
    paws.push(compact({seated,error,floor,peak,flex,slip,frames,paws:prev.paws.map(q=>q.point)}));
  }
  const orbit=[];
  for(const hz of [30,60,144]){
    const viewer={x:22.65,z:122.861,epoch:++epoch,cat:true,playAt:.4};
    let prev,limit=0,lost=0,jump=0,drift=0,maxAir=0,frame,above=0,range=0;
    const support=[0,0,0,0];let jumpAt,placeAt;
    for(let k=0;k<10*hz;k++){
      const t=k/hz;
      animal(t,false,true,k?1/hz:0,viewer,view,false);
      const q=animal.report();let air=0;
      if(hz===60&&k%3===0)soleAudit(q);
      for(const [j,f] of q.paws.entries()){
        if(f.error>limit){limit=f.error;frame=[t,j,q.seat];}
        const old=prev?.paws[j];
        if(old&&gap(f.point,old.point)>jump){jump=gap(f.point,old.point);jumpAt=[t,j,q.seat];placeAt=[prev.phase,q.phase];}
        if(f.plant){
          above=max(above,abs(f.point[1]-.1));
          if(old?.plant&&q.seat===0&&prev.seat===0)drift=max(drift,gap(old.point,f.point));
          if(old&&!old.plant)support[j]++;
        }else air++;
        if(q.seat>.999&&!f.plant)lost++;
      }
      if(q.seat===0)maxAir=max(maxAir,air);
      range=max(range,hypot(q.position[0]-23.194,q.position[2]-122.018));
      prev=q;
    }
    orbit.push(compact({hz,limit,frame,lost,above,jump,jumpAt,placeAt,drift,maxAir,support,range,end:prev.seat}));
  }
  const greeting=[];
  for(const hz of [30,60,144]){
    const p={x:22.65,z:122.861,face:.541,cat:true,playAt:1,epoch:++epoch};
    let reach=0,ankle=0,planted=0,top=0,knee=0,shift=0,prev;
    const glove=[1,0],pelvis=[1,0];let idle;
    for(let i=0;i<5*hz;i++){
      const t=i/hz;
      p.watch=min(1,max(0,t-.21)*1.97,max(0,4.36-t)*2.49);
      a.pose(p,.058,t,i?1/hz:0,view,false,null);
      if(hz===60&&i%3===0)fabricTest();
      const s=a.report(),y=s.pelvis[1],h=s.arms[1].end[1];
      pelvis[0]=min(pelvis[0],y);pelvis[1]=max(pelvis[1],y);
      if(p.watch===1){glove[0]=min(glove[0],h);glove[1]=max(glove[1],h);}
      if(prev)shift=max(shift,abs(y-prev));
      prev=y;idle??=s;
      for(const [j,l] of s.legs.entries()){
        reach=max(reach,s.arms[j].error);ankle=max(ankle,l.error);
        knee=max(knee,l.flex);
        if(!l.plant)top++;
        planted=max(planted,gap(l.ground[1],idle.legs[j].ground[1]));
      }
    }
    greeting.push(compact({hz,pelvis,knee,glove,reach,ankle,planted,top,shift,end:prev}));
  }
  const grips=[];
  for(const east of [false,true])for(let i=0;i<4;i++){
    const p={...stand(i,east),face:east?PI/2:0,epoch:++epoch};
    const target=(east?platformBells:bells)[i];
    const grip={x:target.x,y:1.24,z:target.z,t:.39};
    a.pose(p,.058,.39,1/60,view,false,grip);
    fabricTest();
    const palm=a.palm.getWorldPosition(new T.Vector3());
    grips.push(compact({east,i,gap:palm.distanceTo(new T.Vector3(grip.x,grip.y,grip.z))}));
  }
  const releases=[];
  // Vary the release time and initial heading independently. Jog-to-idle
  // used to re-lock an airborne foot at an obsolete world coordinate.
  for(const run of [false,true])for(const hz of [30,60,144]){
    const dt=1/hz;
    let error=0,dy=0,floor=0,n=0,peak,lowest=1,highStep=0;
    for(let j=0;j<22;j++){
      const p={x:0,z:116,face:0,epoch:++epoch},count=Math.round(hz*(.716+j*.039));
      let prev;
      const dir=j%3===0?PI/2:0;
      view.yaw=view.look.yaw=dir;
      for(let i=0;i<count+hz;i++){
        if(i)drive(p,view,i<count?1:0,0,run,dt,collision);
        a.pose(p,.058,i*dt,i?dt:0,view,false,null);
        const q=a.report();n++;
        if(prev&&abs(q.pelvis[1]-prev)>dy){
          dy=abs(q.pelvis[1]-prev);highStep=[j,i,count,q.phase];
        }
        prev=q.pelvis[1];lowest=min(lowest,prev);
        for(const leg of q.legs){
          if(leg.error>error){error=leg.error;peak=[j,i,count,q.phase];}
          if(leg.plant)floor=max(floor,abs(min(...leg.ground.map(pt=>pt[1]-.058))));
        }
      }
    }
    releases.push(compact({run,hz,n,error,peak,dy,highStep,lowest,floor}));
  }
  const pivots=[];
  for(const hz of [30,60,144])for(const run of [false,true]){
    const dt=1/hz;let err=0,low=1,floor=0,height=0,travel=0,at,jump,atFeet,minGap=1,atGap;
    for(const yaw of [0,PI/2,PI]){
      const p={x:0,z:116,face:yaw,epoch:++epoch};let prev;
      view.look.yaw=view.yaw=0;
      for(let i=0;i<5*hz;i++){
        const t=i*dt;
        if(i)drive(p,view,t<.86?1:t<1.62?-1:t<2.3?1:t<2.8?-1:t<3.86?1:0,0,run,dt,collision);
        a.pose(p,surface(p.x,p.z),t,i?dt:0,view,false,null);
        const q=a.report();low=min(low,q.pelvis[1]);
        if(prev&&height<abs(prev.pelvis[1]-q.pelvis[1])){
          height=abs(prev.pelvis[1]-q.pelvis[1]);jump=[t,yaw];
        }
        const d=gap(q.legs[0].ground[1],q.legs[1].ground[1]);
        if(d<minGap){minGap=d;atGap=[t,yaw];}
        for(const [j,f] of q.legs.entries()){
          if(err<f.error){err=f.error;at=[t,j,yaw,f.plant];}
          if(f.plant)floor=max(floor,abs(min(...f.ground.map(p=>p[1]-.058))));
          if(prev){
            const dx=gap(prev.legs[j].ground[1],f.ground[1]);
            if(dx>travel){travel=dx;atFeet=[t,j,yaw];}
          }
        }
        prev=q;
      }
    }
    pivots.push(compact({hz,run,err,at,low,floor,height,jump,travel,atFeet,minGap,atGap}));
  }
  import {bakeSpot,biscuit,tray} from './src/corner/bakery.js';
  import {cabin} from './src/visit/layout.js';
  // Send short vertical rays through the cutter's upper roll and the pan
  // rim toward the two posed mitts. A wrist coordinate alone misses the
  // finger padding, and it cannot reveal a floating glove.
  function counterTest(){
    const [x,z]=bakeSpot.friend;
    const p={x,z,face:-PI/2,workshop:true,epoch:++epoch};
    const mitts=['L.Wrist','R.Wrist'].map(id=>b.root.getObjectByName(id).getObjectByName('knit'));
    const ring=biscuit().rim.attributes.position;
    const left=[],right=[],heights={left:[],right:[]};
    for(let i=-20;i<=20;i++)left.push([cabin.x-tray.center+tray.edge-.001,tray.lip,cabin.z+.45+i*.004]);
    for(let i=0;i<ring.count;i+=15){
      let highest=i;
      for(let j=1;j<14;j++)if(ring.getY(i+j)>ring.getY(highest))highest=i+j;
      const k=highest;
      if(ring.getZ(k)<-.081)right.push([cabin.x-tray.cutter-ring.getZ(k),tray.rim+ring.getY(k)-.0625,cabin.z+tray.u+ring.getX(k)]);
    }
    const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0));
    let error=0;
    for(let j=0;j<25;j++){
      const t=j*2*PI/(2.07*24);
      b.pose(p,surface(x,z),t,j?2*PI/(2.07*24):0,view,false,null);
      b.root.updateMatrixWorld(true);
      const s=b.report();error=max(error,...s.arms.map(a=>a.error));
      for(const [index,samples] of [left,right].entries()){
        let dy=1;
        for(const [u,y,v] of samples){
          ray.ray.origin.set(u,.74,v);
          const q=ray.intersectObject(mitts[index],false)[0];
          if(q)dy=min(dy,q.point.y-y);
        }
        heights[index?'right':'left'].push(dy);
      }
    }
    return compact({error,...heights});
  }
  const baking=counterTest();
  window.stats=compact({tests,paws,soles,orbit,greeting,cloth,baking,grips,releases,pivots});
`}}).outputFiles[0].text;
(async()=>{
  const browser=await launch();
  try{
    const page=await browser.newPage({offline:true});
    page.on('pageerror',e=>console.error(e.message));
    await page.addScriptTag({content:bundle});
    const result=await page.evaluate(()=>window.stats);
    for(const s of result.tests.filter(t=>t.hz===60&&t.id==='小满'))console.log(s.mode,s.steps,s.limits);
    console.log(result.paws,result.grips[0],result.grips.at(-1));
    fs.writeFileSync(root+'/rig-motion.json',JSON.stringify({sha256:hash(file),edge:browser.version(),...result},null,2));
    for(const s of result.tests){
      assert(s.limits.error<1e-6);
      assert(s.limits.footSlip<1e-6);
      assert(s.limits.ankleLimit<.001&&s.limits.armErr<.001);
      assert(s.limits.contact<.001);
      if(s.mode==='ski'){
        assert(s.limits.poleMin>-.001&&s.limits.poleMax<.132);
        assert(s.range.outsideExtension[0]>5);
        assert(s.range.skiContact.every(x=>Math.abs(x)<.001));
        assert(s.range.frontSnowGap[1]<.002&&s.range.rearSnowGap[1]<.002);
        assert(s.range.ankleDegrees[0]>-24&&s.range.ankleDegrees[1]<0);
      }
      if(s.mode==='walk'){
        assert(s.limits.opposed>s.limits.together*5&&s.limits.air===0);
        assert(s.limits.knee[1]<74&&s.limits.knee[1]>56);
        assert(s.range.swingHeight[1]<.035&&s.range.swingHeight[1]>.015);
      }
      if(s.mode==='run')assert(s.limits.knee[1]<118&&s.limits.air>0);
    }
    for(const q of result.grips)assert(Math.abs(q.gap-.036)<.001);
    console.log('garment cross sections',result.cloth);
    assert.equal(Object.keys(result.cloth).length,8);
    for(const q of Object.values(result.cloth)){
      assert(q.min>.90&&q.max<1.04&&q.samples>=18500);
    }
    for(const g of result.greeting){
      assert(g.ankle<.001&&g.reach<.001&&g.top===0&&g.planted<.001);
      assert(g.pelvis[0]<.38&&g.end>.54&&g.shift<.019);
      assert(g.knee>90&&g.knee<127&&g.glove[1]-g.glove[0]>.109);
    }
    const bake=result.baking;
    assert(bake.error<.001);
    assert(bake.left.length===25&&bake.left.every(d=>Math.abs(d)<.001));
    assert(bake.right.length===25&&Math.abs(Math.min(...bake.right))<.001);
    assert(Math.max(...bake.right)>.02&&Math.max(...bake.right)<.053);
    console.log(result.releases);
    for(const q of result.paws)assert(q.error<.001&&q.floor<.001&&q.slip<.001);
    console.log('kitten soles',result.soles);
    assert(result.soles.samples===1760&&result.soles.lowest>-.001&&result.soles.highestPlant<.001);
    for(const [lo,hi] of Object.values(result.soles.legs))assert(lo>-.001&&hi<.001&&hi>=lo);
    for(const q of result.orbit){
      assert(q.limit<.001&&q.lost===0&&q.above<.001&&q.drift<.001);
      assert(q.maxAir<=2&&q.jump*q.hz<1.65&&q.end===1);
      assert(q.support.every(n=>n>=5)&&q.range>.4);
    }
    for(const q of result.pivots){
      assert(q.err<.001&&q.floor<.001&&q.low>.46);
      assert(q.height<=.026&&q.travel*q.hz<8.1&&q.minGap>.175);
    }
    for(const q of result.releases)assert(q.error<.001&&q.floor<.001&&q.lowest>.46);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
