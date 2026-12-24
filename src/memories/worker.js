import * as T from 'three';
import {studio} from './studio.js';

// The worker sees one public photograph at a time. No room connection,
// account, letter or page element is available to its rendering code.
let print;
self.onmessage=async e=>{
  try{
    if(!print){
      const canvas=new OffscreenCanvas(1,1);
      const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
      renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate=false;
      print=studio({renderer,signal:new AbortController().signal});
    }
    const jpeg=await print(e.data.photo);
    self.postMessage({id:e.data.id,jpeg});
  }catch{
    self.postMessage({id:e.data.id,error:true});
  }
};
