// This entry is copied to the root of the isolated deployment bundle.
import {serve,cloudOptions} from './server/game.mjs';
const options=cloudOptions(process.env);
const app=await serve(options);
console.log('Cedar Town T44 ready',options.port,options.path);
let closing=false;
async function shutdown(){
  if(closing)return;
  closing=true;
  await app.close();
}
process.once('SIGTERM',shutdown);
process.once('SIGINT',shutdown);
