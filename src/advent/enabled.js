// The previous entries and Node-based model tests use their original defaults.
export const recital=typeof __RECITAL__!=='undefined'&&__RECITAL__;
export const rink=typeof __RINK__!=='undefined'&&__RINK__;
export const ridge=typeof __RIDGE__!=='undefined'&&__RIDGE__;
export const frost=typeof __FROST__!=='undefined'&&__FROST__;
export const hearth=typeof __HEARTH__!=='undefined'&&__HEARTH__;
export const solstice=typeof __SOLSTICE__!=='undefined'&&__SOLSTICE__;
export const noel=typeof __NOEL__!=='undefined'&&__NOEL__;
export const clay=typeof __CLAY__!=='undefined'&&__CLAY__;
export const together=typeof __TOGETHER__!=='undefined'&&__TOGETHER__;
export const playing=typeof __PLAY__!=='undefined'&&__PLAY__;
export const life=typeof __LIFE__!=='undefined'&&__LIFE__;
export const advent=typeof __ADVENT__!=='undefined'&&__ADVENT__;

// Give texel generators a CPU backing store. Their pixels are read back
// by getImageData or uploaded to a different WebGL context when done.
// Leave the player canvas, live UI and previous editions on their defaults.
export function textureContext(canvas){
  return advent?canvas.getContext('2d',{willReadFrequently:true}):canvas.getContext('2d');
}
