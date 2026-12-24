import {newFestival as standard} from './festival.js';
export {reveal,ride,keepsake,newEve,eve,newMemories,memories,newTown,festival,yard} from './keepsake.js';
export const version=9;
export const newFestival=()=>({...standard(),completed:[],fair:{prizes:[],match:null,roof:null}});
