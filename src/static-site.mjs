import {mkdir,readFile,writeFile,cp,rm} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {snapshot,appearanceData} from './analytics.mjs';
import {RSL} from './metrics.mjs';
import {sha,rows} from './db.mjs';

export const STATIC_SCHEMA=1;
const ASSETS=['index.html','styles.css','app.js','data-client.js','icon.svg','manifest.webmanifest','sw.js'];
export async function prepareSite(db,{team=RSL,generatedAt=new Date().toISOString(),pipeline='local',budget=0}={}){
  if(budget!==0)throw new Error('This publishing profile has a zero-dollar budget');
  const seasons=await rows(db,'SELECT id FROM seasons ORDER BY start_date DESC');
  const packets=[];
  for(const {id:season} of seasons)for(const competition of ['regular','playoffs','combined']){
    const filters={team,season,competition};
    const summary=await snapshot(db,filters),appearances=await appearanceData(db,filters);
    const availableKeys=new Set(appearances.flatMap(a=>Object.entries(a.stats).filter(([,s])=>s?.value!=null).map(([key])=>key)));
    // The archive keeps missing fields; everyday browsing shows usable statistics.
    summary.metrics=summary.metrics.filter(m=>availableKeys.has(m.key));
    summary.sources=summary.sources.map(({id,name,url,license,license_url,notes})=>({id,name,url,license,license_url,notes}));
    summary.updates=summary.updates.map(({source_id,resource,started_at,finished_at,status,records})=>({source_id,resource,started_at,finished_at,status,records}));
    const key=[team,season,competition].join('|');
    const path='data/scopes/'+(await sha(key)).slice(0,24)+'.json';
    packets.push({key,path,payload:{schemaVersion:STATIC_SCHEMA,snapshot:summary,appearances}});
  }
  const revision=await sha(JSON.stringify(packets));
  for(const packet of packets)packet.payload.revision=revision;
  const manifest={schemaVersion:STATIC_SCHEMA,revision,generatedAt,team,seasons:seasons.map(s=>s.id),pipeline,budget:0,capabilities:{readOnly:true,admin:false,paidServices:false},scopes:packets.map(({key,path})=>({key,path}))};
  return {manifest,packets};
}
export async function writeSite(site,{output,publicDirectory}={}){
  const out=resolve(output),assets=resolve(publicDirectory);
  if(out===resolve(out,'..')||out===assets||assets.startsWith(out+'/'))throw new Error('Output directory must be separate from source assets and filesystem root');
  await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
  for(const name of ASSETS){
    if(name==='index.html'){
      const html=(await readFile(join(assets,name),'utf8')).replace('<head>','<head>\n  <meta name="rsl-app-mode" content="static">');
      await writeFile(join(out,name),html);
    }else await cp(join(assets,name),join(out,name));
  }
  await writeFile(join(out,'.nojekyll'),'');
  await mkdir(join(out,'data'),{recursive:true});
  for(const packet of site.packets){const target=join(out,packet.path);await mkdir(resolve(target,'..'),{recursive:true});await writeFile(target,JSON.stringify(packet.payload)+'\n');}
  await writeFile(join(out,'data/manifest.json'),JSON.stringify(site.manifest)+'\n');
  const bytes=(await Promise.all(site.packets.map(p=>readFile(join(out,p.path))))).reduce((n,b)=>n+b.length,0);
  return {output:out,scopes:site.packets.length,dataBytes:bytes,revision:site.manifest.revision};
}
