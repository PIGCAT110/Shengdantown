import {surface} from '../corner/locomotion.js';

// Player yaw zero faces north. Match the right mitten in the traveller rig.
export function handPoint(actor,side,up,forward){
  const {x,z,face}=actor,c=Math.cos(face),s=Math.sin(face);
  return {x:x+side*c+forward*s,y:surface(x,z)+up,z:z+side*s-forward*c};
}
export const release=actor=>handPoint(actor,.226,1.184,.458);
