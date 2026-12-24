import {approach} from '../rink/bank.js';
import {spectator,stops} from '../life/stops.js';
import {places} from '../corner/score.js';
import {deerSeat,stopID} from '../advent/turn.js';

// Keep both approaches on the open side of the timber posts.
export function spawn(seat,place=10,narrow=false,festival=false,noel=false,frost=false,shore=false){
  if(shore&&place===11)return approach(seat);
  if(frost&&place===18)return {place,x:-46+(seat?-1.15:1.15),z:-48.3,face:Math.PI,ski:true};
  if(frost&&place===11)return {place,x:60+(seat?1:-1),z:-37,face:0};
  if(noel&&place===2)return {place,x:seat?.56:-.83,z:seat?105.84:105.56,face:seat?-1.04:-1.015};
  if(noel&&place===5)return {place,x:seat?-2.36:-3.26,z:seat?24.2:23.56,face:seat?-.031:-.052};
  if(stops[place-21])return spectator(seat,place,narrow);
  if(place===stopID)return deerSeat(seat,narrow);
  const a=places[place];
  if(festival&&place===17)return {place,x:seat?1.3:-2.6,z:11.8,face:seat?-.28:.51};
  if(festival&&place===11&&seat)return {place,x:61.5,z:-37.3,face:-.32};
  if(narrow&&place===10)return seat?{place,x:18.6,z:124.63,face:1.391}:{place,x:19.22,z:123.65,face:Math.PI/2};
  if(narrow&&place===1)return seat?{place,x:7.82,z:113.94,face:-.16}:{place,x:6.85,z:113.32,face:0};
  if(place===10&&seat)return {place,x:22.72,z:125.59,face:-.27};
  if(place===1&&seat)return {place,x:8.92,z:110.55,face:-.69};
  return {place,x:a.x,z:a.z,face:a.yaw};
}
export const arrival={place:10,x:23.48,z:126.5,face:-.696};
// Trial and relay can end on the same bell. Exit to separate listening spots.
export function listening(seat,east){
  if(!east)return spawn(seat,1);
  return seat?{x:21.13,z:125.94}:{x:20.85,z:123.97};
}
