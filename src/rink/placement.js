import {centre,distance,ease} from './course.js';
import {skatePhrase} from './recital.js';

// Fit the course inside the existing shore. Keep the separation of nearby
// skaters in metres so hands and hips still meet on the ordinary town rigs.
export const lakeScale=.54;
export function lakePeople(r){
  const people=r.route==='recital'?skatePhrase(r,r.elapsed):r.people;
  const mid=centre({...r,people});
  const spread=r.duo?(1-lakeScale)*(1-ease((distance(...people)-2.4)/3.1)):0;
  return people.map(a=>a&&({...a,linked:r.linked,
    x:60+a.x*lakeScale+(a.x-mid.x)*spread,z:-48+a.z*lakeScale+(a.z-mid.z)*spread,
    vx:a.vx*lakeScale,vz:a.vz*lakeScale}));
}
