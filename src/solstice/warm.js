// Frame-end to frame-end, matching the existing meter. Submission includes
// driver waits, not a GPU timer. The gap before begin can contain event
// handlers, layout, GPU backpressure, compositor waits or browser scheduling.
const tenth=n=>Math.round(n*10)/10;
export function transitionSamples(){
  const events=[];
  let prior,place,g,t,p;
  return {
    events,
    record(stage,id,previous,begin,submit,submitted,end,info){
      const {geometries,textures}=info.memory,programs=info.programs.length;
      if(previous&&prior&&(stage!==prior||id!==place||end-previous>=50)){
        if(events.length===48)events.shift();
        events.push({at:Math.round(end),from:prior,to:stage,places:[place,id],
          ms:tenth(end-previous),gap:tenth(begin-previous),update:tenth(submit-begin),
          submit:tenth(submitted-submit),after:tenth(end-submitted),
          delta:{geometries:geometries-g,textures:textures-t,programs:programs-p}});
      }
      prior=stage;place=id;g=geometries;t=textures;p=programs;
    }
  };
}
