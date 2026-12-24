// Segment boundaries also serve as the persistent rewind points.
export const cues=[0,3000,7000,12000,15000];
export const night=cues.length-1;
export const titles=['沿街的灯','店铺和冰湖','树下的灯串','树顶的星'];
export const length=i=>cues[i+1]-cues[i];
export const smooth=(x,a,b)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
};
// +Z towards the plaza. The left cord is on the east side of the balcony.
export const yaw=Math.PI-.344;
export const balcony=i=>({place:16,x:-13.68+(i?-1:1)*.91,z:-37.61+(i?1:-1)*.326,face:yaw+(i?.732:-.732)});
export function knot(i){
  const {x,z,face}=balcony(i),s=i?1:-1;
  return {x:x+Math.cos(face)*s*.364+Math.sin(face)*.395,z:z+Math.sin(face)*s*.364-Math.cos(face)*.395};
}
export const plaza=i=>({place:5,x:i?1.27:-1.27,z:22.75,face:i?-.065:.065});
export const stairs=i=>({place:13,x:-13.67+(i?-.75:.75),z:-36,face:0});
