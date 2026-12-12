import {openDatabase} from '../src/local-db.mjs';
import {prepareSite,writeSite} from '../src/static-site.mjs';
import {fileURLToPath} from 'node:url';
const args=process.argv.slice(2),arg=(key,fallback)=>args.includes(key)?args[args.indexOf(key)+1]:fallback;
const db=openDatabase(arg('--db','data/rsl.sqlite'));
try{
  const site=await prepareSite(db,{pipeline:process.env.GITHUB_ACTIONS==='true'?'github-actions':'local',budget:0});
  console.log(JSON.stringify(await writeSite(site,{output:arg('--out','dist'),publicDirectory:fileURLToPath(new URL('../public',import.meta.url))}),null,2));
}finally{db.close();}
