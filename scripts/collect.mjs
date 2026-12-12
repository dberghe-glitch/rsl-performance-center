import {openDatabase} from '../src/local-db.mjs';
import {bootstrap} from '../src/bootstrap.mjs';
import {importResource,refreshDerived,recordFetchFailure} from '../src/importer.mjs';
import {retrieve,ASA} from '../src/providers/asa.mjs';
import {RSL} from '../src/metrics.mjs';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
const args=process.argv.slice(2),arg=(name,fallback)=>args.includes(name)?args[args.indexOf(name)+1]:fallback;
const db=openDatabase(arg('--db','data/rsl.sqlite'));
await bootstrap(db);
const team=arg('--team',RSL),seasons=arg('--seasons','2026,2027,2027-28').split(',');
try{
  if(args.includes('--research-bootstrap')){
    const files={teams:'mls_teams.txt',games:'mls_games_season_name_2026.txt',xgoals:'sample_xg.json',xpass:'sample_pass.json',goalkeepers:'sample_gk.json',players:'players.json'};
    for(const [resource,file]of Object.entries(files)){
      const text=await readFile(new URL('../research/'+file,import.meta.url),'utf8');
      const params={team,season:'2026'};
      const {resourceUrl}=await import('../src/providers/asa.mjs');
      console.log(await importResource(db,resource,{text,records:JSON.parse(text),url:resourceUrl(resource,params),retrievedAt:new Date().toISOString()},params));
    }
  }else{
    const tasks=[['teams',{}],...seasons.flatMap(season=>['games','xgoals','xpass','goalkeepers','goals-added','goalkeeper-goals-added'].map(resource=>[resource,{team,season}])),['players',{}]];
    for(const [resource,params]of tasks){
      let payload;
      try{payload=await retrieve(resource,params);}catch(error){await recordFetchFailure(db,resource,error);console.error(resource,params,error.message);process.exitCode=1;if([401,403,429].includes(error.status))break;await new Promise(r=>setTimeout(r,ASA.minimumIntervalMs));continue;}
      try{console.log(await importResource(db,resource,payload,params));}catch(error){console.error(resource,params,error.message);process.exitCode=1;}
      await new Promise(r=>setTimeout(r,ASA.minimumIntervalMs));
    }
  }
  console.log('Derived:',await refreshDerived(db));
}finally{db.close();}
