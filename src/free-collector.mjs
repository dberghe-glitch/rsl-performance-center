import {planJobs,runNextJob} from './jobs.mjs';
import {first,rows} from './db.mjs';
import {RSL} from './metrics.mjs';
import {bootstrap} from './bootstrap.mjs';
export async function collectFree(db,{maxRequests=8,fetcher=fetch,sleep=ms=>new Promise(r=>setTimeout(r,ms)),now=()=>new Date(),team=RSL}={}){
  if(!Number.isInteger(maxRequests)||maxRequests<0||maxRequests>12)throw new Error('Free collection allows at most 12 requests per run');
  await bootstrap(db);
  const enabled=await rows(db,"SELECT id FROM data_sources WHERE enabled=1 AND id NOT IN ('asa','manual')");
  if(enabled.length)throw new Error('Free collection refuses additional enabled providers until their zero-cost policy is implemented');
  await planJobs(db,now(),team);
  const results=[];
  for(let n=0;n<maxRequests;n++){
    const result=await runNextJob(db,{now:now(),fetcher});results.push(result);
    if(['idle','provider-throttled','claimed-elsewhere'].includes(result.status))break;
    if(result.resource==='games'&&result.status==='complete')await planJobs(db,now(),team);
    await sleep(2100);
  }
  const pending=await first(db,"SELECT COUNT(*) AS total FROM collection_jobs WHERE status='pending'");
  return {budget:0,provider:'asa',attempts:results.filter(r=>!['idle','provider-throttled','claimed-elsewhere'].includes(r.status)).length,pending:pending.total,results};
}
