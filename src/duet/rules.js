// Seats are permanent. Presence belongs to the current connection only.
export const protocol=1;
export const token=value=>typeof value==='string'&&/^[a-f0-9]{32}$/.test(value);
export const looks=['红莓 · 单肩包','松针 · 双肩包'];
export function profile(value){
  const name=typeof value?.name==='string'?value.name.trim().normalize('NFC'):'';
  if(!name||Array.from(name).length>10||/[\p{Cc}\p{Cf}<>]/u.test(name)||![0,1].includes(value.look))return null;
  return {name,look:value.look};
}
export function turnOf(notes){
  if(!notes.length)return null;
  return notes.length<3?notes[0].seat:notes.length<6?1-notes[0].seat:-1;
}
export function phrase(notes){
  return [0,1,2,3,4,5].map(i=>{
    const note=notes[i];
    return note&&{...note,delay:i?Math.max(360,Math.min(820,note.gapMs)):0};
  }).filter(Boolean);
}
export function strike(state,seat,command,now){
  const {notes}=state;
  if(notes.length===6)return {error:'finished'};
  if(command.after!==notes.length)return {error:'changed'};
  const turn=turnOf(notes);
  if(turn!==null&&turn!==seat)return {error:'turn'};
  const cat=command.kind==='cat';
  const bell=cat?[0,2,3,2,1,0][notes.length]:command.bell;
  if(![0,1,2,3].includes(bell)||typeof command.east!=='boolean')return {error:'invalid'};
  const gapMs=notes.length?Math.max(0,now-state.lastMs):0;
  const note={seq:notes.length+1,seat,bell,east:command.east,cat,gapMs};
  return {notes:[...notes,note],lastMs:now};
}
