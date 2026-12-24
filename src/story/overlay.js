import {gateAt} from './trials.js';
import {hooks} from '../festival/rules.js';

export function trialOverlay(b,r,f,i){
  const {box,word,ball,oval}=b;
  if(r.kind==='wire'){
    box(15,12,770,54,16,'#122c36f2','#dfbd80',2);
    for(const [n,[side,hook]] of r.pattern.entries()){
      const done=n<r.path.length,next=n===r.path.length;
      const x=25+151*n;
      box(x,20,143,38,10,next?'#ffd780':done?'#1c7258':'#243f4a');
      word((done?'✓ ':side?'乙 ':'甲 ')+hooks[hook].name,x+71,39,19,next?'#462914':done?'#d1ffe8':'#f7edda');
    }
    return;
  }
  if(r.count===3&&r.kind==='bake')return;
  const bake=r.kind==='bake',t=f.tempo;
  if(bake&&!t)return;
  const [lo,hi]=bake?[.5-t.radius,.5+t.radius]:gateAt(r);
  const v=bake?t.bar:f.dist||0,yes=bake?f.beats[i]===t.cycle:f.braked;
  const x=195,y=bake?463:21,w=410;
  box(x-121,y-17,w+242,48,16,'#142838f5','#ddbd85',2);
  box(x,y,w,14,7,'#071722');
  box(x+w*lo,y-3,(hi-lo)*w,20,8,yes?'#63ecc5':'#ffb533');
  oval(x+w*v,y+7,16,16,'#fff9da66');ball(x+w*v,y+7,11,'#fffce7','#e78223');
  word(bake?'合拍':'制动',x-62,y+7,20);
  word(bake?(yes?'已按':'压模'):(yes?'再加速':'刹车'),x+w+61,y+7,20);
}
