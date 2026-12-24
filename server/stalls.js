import {randomInt} from 'node:crypto';
import {playStall} from '../src/fair/stalls.js';

export function stall(fair,i,c,now,paired){
  return playStall(fair,i,c,now,paired,randomInt);
}
