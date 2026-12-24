import {CanvasTexture,SpriteMaterial,Sprite,Vector3,SRGBColorSpace} from 'three';
import {textureContext} from '../advent/enabled.js';
import {surface} from '../corner/locomotion.js';
import {clamp} from '../world.js';

const speakers={
  post:{name:'冬青',ink:'#116054',top:1.46},
  lantern:{name:'阿澈',ink:'#21546d',top:1.68},
  baker:{name:'榛果师傅',ink:'#963c29',top:1.61}
};
const cream='#fff4db',gold='#d59953';
const font=' "Microsoft YaHei UI", "PingFang SC", sans-serif';
const w=214,h=70;
function label(scene,width,height){
  const canvas=document.createElement('canvas');
  canvas.width=width*3;canvas.height=height*3;
  const g=textureContext(canvas);
  g.scale(3,3);
  const map=new CanvasTexture(canvas);
  map.colorSpace=SRGBColorSpace;
  const sprite=new Sprite(new SpriteMaterial({map,toneMapped:false,fog:false,depthWrite:false}));
  sprite.name='站前街 · 对话';
  sprite.visible=false;
  scene.add(sprite);
  return {sprite,g};
}
function paint(g,who,text){
  const cx=w/2;
  g.clearRect(0,0,w,h);
  g.font='bold 16px'+font;
  g.textAlign='center';g.textBaseline='middle';
  const width=g.measureText(text).width+34;
  g.beginPath();g.roundRect((w-width)/2,20,width,42,18);
  g.fillStyle=cream;g.strokeStyle=gold;g.lineWidth=1.6;
  g.shadowColor='#310e2c66';g.shadowBlur=12;g.shadowOffsetY=6;
  g.fill();g.shadowColor='transparent';g.stroke();
  g.fillStyle='#442728';g.fillText(text,cx,43);
  g.font='bold 12px'+font;
  const badge=g.measureText(who.name).width+39;
  g.beginPath();g.roundRect((w-badge)/2,5,badge,21,11);
  g.fillStyle=who.ink;g.fill();
  g.strokeStyle='#f6cc86';g.lineWidth=1.25;g.stroke();
  g.fillStyle='#fff9e7';g.fillText(who.name,cx,15.7);
  for(const sign of [-1,1]){
    const x=cx+sign*(badge/2-10);
    g.beginPath();g.moveTo(x,11);g.lineTo(x+2.8,15.5);g.lineTo(x,20);
    g.lineTo(x-2.8,15.5);g.fillStyle='#ffcf81';g.fill();
  }
  return width;
}

// Two coplanar sprites share a world point. Sliding only the paper keeps
// the tip over the speaker when the text approaches a portrait edge.
export function chatter(scene,kit,view){
  const {sprite:paper,g}=label(scene,w,h),{sprite:tip,g:q}=label(scene,24,16);
  paper.renderOrder=13;tip.renderOrder=14;
  paper.center.y=-3/h;tip.center.y=0;
  q.beginPath();q.moveTo(2,2);q.quadraticCurveTo(10,15,12,15);q.quadraticCurveTo(14,15,22,2);
  q.fillStyle=cream;q.strokeStyle=gold;q.lineWidth=1.5;q.fill();q.stroke();
  const eye=new Vector3(),projected=new Vector3();
  let previous='',lastName='',lastInk='',width=0;
  return (state,visible,reduce,low)=>{
    paper.visible=tip.visible=false;
    const line=state.lines[0];
    if(!visible||!line||view.high||view.cinema||line.opacity<=0)return false;
    const {speaker,text,opacity}=line,who=line.style??speakers[speaker];
    const {x,z}=state.points[line.anchor??speaker],y=surface(x,z),{camera,barriers}=view;
    const range=camera.position.distanceTo(eye.set(x,y+1.09,z));
    const far=low?10.4:13;
    if(range<=.71||range>=far)return false;
    const anchor=paper.position.set(x,y+who.top+(reduce?0:.027*opacity),z);
    projected.copy(anchor).applyMatrix4(camera.matrixWorldInverse);
    const depth=-projected.z;
    if(depth<=0)return false;
    projected.applyMatrix4(camera.projectionMatrix);
    const screenX=(projected.x+1)*innerWidth/2,screenY=(1-projected.y)*innerHeight/2;
    const margin=Math.min(screenX,innerWidth-screenX);
    if(margin<20||screenY<66||screenY>innerHeight-30||!barriers.visible(camera.position,eye,true))return false;
    if(previous!==text||lastName!==who.name||lastInk!==who.ink){
      width=paint(g,who,text);
      paper.material.map.needsUpdate=true;
      previous=text;lastName=who.name;lastInk=who.ink;
    }
    const px=clamp(innerHeight/800,.94,1.24)*(1-.1*clamp((range-4)/5,0,1));
    const meters=2*depth/(camera.projectionMatrix.elements[5]*innerHeight)*px;
    const fade=clamp(Math.min((range-.71)*3,(far-range)*.4,(margin-20)/20,
      (screenY-66*px)/20,(innerHeight-30-screenY)/25),0,1);
    if(fade===0)return false;
    const edge=(width/2+6)*px;
    const shift=clamp(screenX,edge,innerWidth-edge)-screenX;
    paper.center.x=.5-shift/(px*w);
    tip.position.copy(anchor);
    tip.scale.set(24*meters,16*meters,1);
    paper.scale.set(w*meters,h*meters,1);
    paper.material.opacity=tip.material.opacity=opacity*fade;
    paper.visible=tip.visible=true;
    return true;
  };
}
