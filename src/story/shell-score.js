// Time relative to the start of a show, not to receipt of a network packet.
// A shell starts rising .94 s before the visible flash.
export const plazaShells=[
  [1.09,3,-14,20,-10,4.8,[1.65,.08,.25]],
  [1.53,4,15,22,-11,5.7],
  [2.16,null,1.4,23,-6,7.2],
  [3,5,-12,21,-9,5.3],
  [3.28,6,12,20,-9,5,[.15,.45,1.92]]
];
// The first and centre shells carry the rising sound. The other launches
// are masked by the blooms. Leave room for one long rolling tail.
const plazaVoices=[['rose',.274],['trail',.165],['bloom',.417],['fan',.23],['rose',.18]];
export const plazaScore=plazaShells.map(([at,,x],i)=>[at,...plazaVoices[i],x/47])
  .concat([[plazaShells[0][0]-.94,'lift',.235,-.09],[plazaShells[2][0]-.94,'lift',.106,.04]])
  .sort((a,b)=>a[0]-b[0]);
// Select seven groups out of the seventeen shells, including the three
// player choices at 2.27, 3.95 and 5.63 s. The train is farther away.
export const trainScore=[
  [.09,'lift',.21,-.09],[1.03,'rose',.33,-.22],[2.27,'bloom',.43,.06],
  [3.32,'trail',.24,-.2],[3.95,'fan',.37,-.03],[4.84,'rose',.28,-.22],
  [5.63,'bloom',.39,.04],[6.93,'fan',.4,.18]
];
export function shellTrack(score){
  let next=0;
  return (age,emit)=>{
    // Advance even while muted, away from the square or hidden. Do not
    // pile all missed explosions onto the first frame after a long pause.
    let cue;
    while(next<score.length&&score[next][0]<=age)cue=score[next++];
    if(!cue||age-cue[0]>.18||!emit)return;
    const [at,name,volume,pan]=cue;
    emit(name,volume,pan,age-at);
  };
}
