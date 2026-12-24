// Rebuild only when editing the source recordings. The regular game build
// uses the prepared bank, and needs neither FFmpeg nor the original files.
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const rate=44100,frames=t=>Math.round(t*rate),db=x=>10**(x/20);
function decode(file,filters){
  const bytes=execFileSync('ffmpeg',['-v','error','-i',file,'-af',filters,'-ar',String(rate),'-ac','2','-f','f32le','-'],{maxBuffer:8*1024*1024});
  return new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
}
const snow=decode('踩雪.mp3','highpass=f=72,equalizer=f=240:t=q:w=0.86:g=3,equalizer=f=3400:t=q:w=0.8:g=-5,highshelf=f=5400:g=-4,lowpass=f=9800');
const body=decode('踩雪.mp3','highpass=f=83,lowpass=f=640');
const sky=decode('烟花.mp3','highpass=f=55,lowshelf=f=95:g=-3,equalizer=f=210:t=q:w=1.1:g=2.1,equalizer=f=2630:t=q:w=1.1:g=-4.8,highshelf=f=5200:g=-4,lowpass=f=10000');
const glitter=decode('烟花.mp3','highpass=f=540,equalizer=f=3000:t=q:w=0.9:g=-3,lowpass=f=7900');
const crackles=decode('踩雪.mp3','highpass=f=1450,lowpass=f=9200');

const bank=[],cues={};
let offset=0;
const silence=()=>{const gap=frames(.064);bank.push(Buffer.alloc(gap*8));offset+=gap;};
const smooth=x=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,x)));
function clip(id,len,target,layers){
  const n=frames(len),mix=new Float32Array(n*2);
  // Source, in point, out point, fade in/out, level, delay, playback rate.
  for(const [src,from,to,attack,tail,gain=1,delay=0,speed=1] of layers){
    const start=frames(from),at=frames(delay),span=Math.min(n-at,frames((to-from)/speed));
    for(let j=0;j<span;j++){
      const pos=start+j*speed,k=Math.floor(pos),u=pos-k;
      const level=gain*smooth(j/(attack*rate))*smooth((span-1-j)/(tail*rate));
      for(let c=0;c<2;c++){
        const i=k*2+c;
        mix[(at+j)*2+c]+=level*(src[i]*(1-u)+src[i+2]*u);
      }
    }
  }
  // Tame individual ice clicks before matching the loudest 90 ms of each
  // step. A shared envelope preserves stereo position and quiet tails.
  const window=frames(.09)*2;
  let sum=0,peak=0;
  for(let i=0;i<mix.length;i++){
    sum+=mix[i]*mix[i];
    if(i>=window)sum-=mix[i-window]*mix[i-window];
    peak=Math.max(peak,sum/window);
  }
  if(!(peak>0))throw Error(id);
  const gain=db(target)/Math.sqrt(peak);
  const limit=id.startsWith('boot')||id.startsWith('wand')?.49:.68;
  for(let i=0;i<mix.length;i++)mix[i]=limit*Math.tanh(gain*mix[i]/limit);
  silence();cues[id]=[offset/rate,n/rate];
  bank.push(Buffer.from(mix.buffer));offset+=n;
}
// Retain sole contact, the rolling granular sound and the last bits of snow.
// Source transients are staggered so the steps do not share a loop period.
clip('boot0',.38,-17,[[snow,.304,.684,.016,.12],[body,3.895,4.082,.037,.083,1.7,.011,.84],[snow,2.118,2.377,.08,.11,.51,.063]]);
clip('boot1',.35,-17.3,[[snow,1.448,1.798,.021,.112],[snow,3.8,4.1,.032,.08,.75,.016],[body,4.192,4.36,.022,.049,.45,.01,.79]]);
clip('boot2',.34,-17.7,[[snow,1.923,2.263,.011,.085],[snow,.184,.364,.025,.058,.64,.018,.88]]);
clip('boot3',.37,-18.1,[[snow,2.696,3.066,.017,.097],[body,4.201,4.34,.021,.064,.58,.026,.88]]);
clip('boot4',.34,-17.3,[[snow,4.185,4.373,.012,.044],[snow,2.059,2.392,.042,.11,.83]]);
clip('boot5',.35,-18,[[snow,3.823,4.173,.024,.07],[body,1.916,2.053,.019,.069,.77,.01,.91]]);
clip('scuff',.25,-19,[[snow,.155,.381,.027,.064,1,0,.93]]);
clip('scuff2',.26,-19,[[snow,2.08,2.34,.022,.082]]);
// A launch thump and a quieter, descending whistle on the same 940 ms
// flight as the particles. No pitch-doubling to fit the original 3 s rise.
clip('lift',1.01,-15.5,[[sky,.28,1.275,.048,.27],[sky,2.48,3.294,.194,.16,.605,.114,.92]]);
clip('bloom',2.8,-13.5,[[sky,3.28,6.08,.018,.34],[glitter,3.335,4.91,.035,.37,.35,.049,.92]]);
clip('rose',1.28,-14.5,[[sky,3.275,4.555,.025,.64],[glitter,4.23,4.94,.036,.26,.59,.14]]);
clip('fan',1.66,-14.5,[[sky,4.226,5.886,.051,.29],[glitter,3.294,4.57,.019,.43,.88,.021]]);
clip('trail',1.12,-17.5,[[glitter,3.732,4.852,.042,.29],[sky,3.826,4.687,.058,.41,.11]]);
clip('wand0',.64,-20,[[glitter,3.57,4.21,.095,.14,.55],[crackles,2.389,2.936,.023,.12,.72,.021]]);
clip('wand1',.64,-20,[[glitter,3.79,4.43,.087,.11,.54],[crackles,1.355,1.821,.031,.14,.75,.065,.92]]);
clip('wand2',.59,-21,[[glitter,4.181,4.771,.046,.16,.53],[crackles,2.841,3.33,.075,.064,1.3,.013,.89]]);
silence();
execFileSync('ffmpeg',['-v','error','-f','f32le','-ac','2','-ar',String(rate),'-i','-','-c:a','libmp3lame','-b:a','160k','-map_metadata','-1','-y','assets/winter43.mp3'],{input:Buffer.concat(bank)});
fs.writeFileSync('assets/winter43.json',JSON.stringify(cues,null,2)+'\n');
console.log(Object.keys(cues).length+' clips · '+(offset/rate).toFixed(3)+' s · '+fs.statSync('assets/winter43.mp3').size+' bytes');
